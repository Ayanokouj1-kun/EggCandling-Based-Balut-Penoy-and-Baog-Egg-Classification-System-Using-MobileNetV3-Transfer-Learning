import { HistoryRecord } from '@/types/classification';

export interface DatabaseStatus {
  available: boolean;
  label: string;
  detail: string;
}

export function checkDatabaseStatus(): Promise<DatabaseStatus>;
export function fetchAllRecordsFromDb(): Promise<HistoryRecord[]>;
export function insertRecordIntoDb(record: HistoryRecord): Promise<void>;
export function deleteRecordFromDb(id: string): Promise<void>;
export function clearAllRecordsFromDb(): Promise<void>;
