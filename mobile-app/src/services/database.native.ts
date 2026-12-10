import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SQLite from 'expo-sqlite';

import type { DatabaseStatus } from '@/services/database';
import { ClassProbabilities, EggClass, HistoryRecord } from '@/types/classification';

const DB_NAME = 'candlix.db';
const LEGACY_STORAGE_KEY = '@eggcandling_history_v1';

let dbInstance: SQLite.SQLiteDatabase | null = null;
let initialized = false;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbInstance) {
    dbInstance = await SQLite.openDatabaseAsync(DB_NAME);
  }

  if (!initialized) {
    await dbInstance.execAsync(`
      CREATE TABLE IF NOT EXISTS classifications (
        id TEXT PRIMARY KEY NOT NULL,
        image_uri TEXT NOT NULL,
        predicted_class TEXT NOT NULL,
        probabilities_json TEXT NOT NULL,
        confidence REAL NOT NULL,
        created_at TEXT NOT NULL,
        is_mock INTEGER NOT NULL DEFAULT 0,
        notes TEXT
      );
      CREATE INDEX IF NOT EXISTS idx_classifications_created_at
        ON classifications (created_at DESC);
    `);
    initialized = true;
    await migrateLegacyAsyncStorage(dbInstance);
  }

  return dbInstance;
}

async function migrateLegacyAsyncStorage(
  db: SQLite.SQLiteDatabase
): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return;
    const legacy = JSON.parse(raw) as HistoryRecord[];
    for (const item of legacy) {
      await db.runAsync(
        `INSERT OR IGNORE INTO classifications
          (id, image_uri, predicted_class, probabilities_json, confidence, created_at, is_mock, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          item.id,
          item.imageUri ?? '',
          item.predictedClass,
          JSON.stringify(item.probabilities),
          item.confidence,
          item.createdAt,
          item.isMock ? 1 : 0,
          item.notes ?? null,
        ]
      );
    }
    await AsyncStorage.removeItem(LEGACY_STORAGE_KEY);
  } catch {
    // Non-fatal migration error
  }
}

export async function checkDatabaseStatus(): Promise<DatabaseStatus> {
  try {
    const db = await getDb();
    const row = await db.getFirstAsync<{ ok: number }>('SELECT 1 AS ok');
    if (row?.ok === 1) {
      const countRow = await db.getFirstAsync<{ cnt: number }>(
        'SELECT COUNT(*) AS cnt FROM classifications'
      );
      return {
        available: true,
        label: 'Connected (SQLite)',
        detail: `${countRow?.cnt ?? 0} stored records`,
      };
    }
    return {
      available: false,
      label: 'Unavailable',
      detail: 'SQLite health query failed',
    };
  } catch (error) {
    return {
      available: false,
      label: 'Unavailable',
      detail:
        error instanceof Error ? error.message : 'Unable to open SQLite database',
    };
  }
}

interface SqliteRow {
  id: string;
  image_uri: string;
  predicted_class: string;
  probabilities_json: string;
  confidence: number;
  created_at: string;
  is_mock: number;
  notes: string | null;
}

export async function fetchAllRecordsFromDb(): Promise<HistoryRecord[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<SqliteRow>(
    'SELECT * FROM classifications ORDER BY created_at DESC'
  );
  return rows.map((row) => ({
    id: row.id,
    imageUri: row.image_uri,
    predictedClass: row.predicted_class as EggClass,
    probabilities: JSON.parse(row.probabilities_json) as ClassProbabilities,
    confidence: row.confidence,
    createdAt: row.created_at,
    isMock: row.is_mock === 1,
    savedToCloud: false,
    notes: row.notes ?? undefined,
  }));
}

export async function insertRecordIntoDb(record: HistoryRecord): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO classifications
      (id, image_uri, predicted_class, probabilities_json, confidence, created_at, is_mock, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      record.id,
      record.imageUri ?? '',
      record.predictedClass,
      JSON.stringify(record.probabilities),
      record.confidence,
      record.createdAt,
      record.isMock ? 1 : 0,
      record.notes ?? null,
    ]
  );
}

export async function deleteRecordFromDb(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM classifications WHERE id = ?', [id]);
}

export async function clearAllRecordsFromDb(): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM classifications');
}
