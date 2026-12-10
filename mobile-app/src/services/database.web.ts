import AsyncStorage from '@react-native-async-storage/async-storage';

import type { DatabaseStatus } from '@/services/database';
import { HistoryRecord } from '@/types/classification';

const WEB_STORAGE_KEY = '@eggcandling_history_v1';

export async function checkDatabaseStatus(): Promise<DatabaseStatus> {
  return {
    available: false,
    label: 'Unavailable on Web',
    detail: 'SQLite runs on Android APK; using browser storage',
  };
}

export async function fetchAllRecordsFromDb(): Promise<HistoryRecord[]> {
  try {
    const raw = await AsyncStorage.getItem(WEB_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as HistoryRecord[]) : [];
  } catch {
    return [];
  }
}

export async function insertRecordIntoDb(record: HistoryRecord): Promise<void> {
  const existing = await fetchAllRecordsFromDb();
  const next = [record, ...existing.filter((r) => r.id !== record.id)];
  await AsyncStorage.setItem(WEB_STORAGE_KEY, JSON.stringify(next));
}

export async function deleteRecordFromDb(id: string): Promise<void> {
  const existing = await fetchAllRecordsFromDb();
  const next = existing.filter((r) => r.id !== id);
  await AsyncStorage.setItem(WEB_STORAGE_KEY, JSON.stringify(next));
}

export async function clearAllRecordsFromDb(): Promise<void> {
  await AsyncStorage.removeItem(WEB_STORAGE_KEY);
}
