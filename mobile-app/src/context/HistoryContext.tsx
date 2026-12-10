import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  clearAllRecordsFromDb,
  deleteRecordFromDb,
  fetchAllRecordsFromDb,
  insertRecordIntoDb,
} from '@/services/database';
import {
  deleteAllSavedPhotos,
  deleteSavedPhoto,
  persistEggPhoto,
} from '@/services/localPhotos';
import { ClassificationResult, HistoryRecord } from '@/types/classification';

interface HistoryContextValue {
  records: HistoryRecord[];
  addRecord: (result: ClassificationResult) => Promise<void>;
  deleteRecord: (id: string) => Promise<void>;
  refreshRecords: () => Promise<void>;
  clearRecords: () => Promise<void>;
}

const HistoryContext = createContext<HistoryContextValue | undefined>(undefined);

export function HistoryProvider({ children }: { children: React.ReactNode }) {
  const [records, setRecords] = useState<HistoryRecord[]>([]);

  useEffect(() => {
    let active = true;
    fetchAllRecordsFromDb()
      .then((rows) => {
        if (active) setRecords(rows);
      })
      .catch(() => {
        // Ignore initial load error
      });
    return () => {
      active = false;
    };
  }, []);

  const refreshRecords = useCallback(async () => {
    const rows = await fetchAllRecordsFromDb();
    setRecords(rows);
  }, []);

  const addRecord = useCallback(async (result: ClassificationResult) => {
    const savedPhotoUri = await persistEggPhoto(result.imageUri, result.id);
    const localRecord: HistoryRecord = {
      ...result,
      imageUri: savedPhotoUri,
      savedToCloud: false,
    };
    await insertRecordIntoDb(localRecord);
    setRecords((prev) => [localRecord, ...prev]);
  }, []);

  const deleteRecord = useCallback(
    async (id: string) => {
      const target = records.find((r) => r.id === id);
      if (target?.imageUri) {
        await deleteSavedPhoto(target.imageUri);
      }
      await deleteRecordFromDb(id);
      setRecords((prev) => prev.filter((r) => r.id !== id));
    },
    [records]
  );

  const clearRecords = useCallback(async () => {
    await clearAllRecordsFromDb();
    await deleteAllSavedPhotos();
    setRecords([]);
  }, []);

  const value = useMemo(
    () => ({ records, addRecord, deleteRecord, refreshRecords, clearRecords }),
    [records, addRecord, deleteRecord, refreshRecords, clearRecords]
  );

  return (
    <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>
  );
}

export function useHistory(): HistoryContextValue {
  const ctx = useContext(HistoryContext);
  if (!ctx) {
    throw new Error('useHistory must be used within HistoryProvider');
  }
  return ctx;
}
