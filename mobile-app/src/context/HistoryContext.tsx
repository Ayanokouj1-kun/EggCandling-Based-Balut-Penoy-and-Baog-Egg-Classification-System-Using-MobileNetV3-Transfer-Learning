import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  deleteAllSavedPhotos,
  deleteSavedPhoto,
  persistEggPhoto,
} from '@/services/localPhotos';
import { ClassificationResult, HistoryRecord } from '@/types/classification';

const STORAGE_KEY = '@eggcandling_history_v1';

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
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw && active) {
          setRecords(JSON.parse(raw) as HistoryRecord[]);
        }
      })
      .catch(() => {
        // Ignore local storage read errors
      });
    return () => {
      active = false;
    };
  }, []);

  const refreshRecords = async () => {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    setRecords(raw ? (JSON.parse(raw) as HistoryRecord[]) : []);
  };

  const addRecord = async (result: ClassificationResult) => {
    const savedPhotoUri = await persistEggPhoto(result.imageUri, result.id);

    const localRecord: HistoryRecord = {
      ...result,
      imageUri: savedPhotoUri,
      savedToCloud: false,
    };

    setRecords((prev) => {
      const next = [localRecord, ...prev];
      void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const deleteRecord = useCallback(
    async (id: string) => {
      const target = records.find((r) => r.id === id);
      if (target?.imageUri) {
        await deleteSavedPhoto(target.imageUri);
      }

      setRecords((prev) => {
        const next = prev.filter((r) => r.id !== id);
        void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
      });
    },
    [records]
  );

  const clearRecords = async () => {
    setRecords([]);
    await AsyncStorage.removeItem(STORAGE_KEY);
    await deleteAllSavedPhotos();
  };

  const value = useMemo(
    () => ({ records, addRecord, deleteRecord, refreshRecords, clearRecords }),
    [records, deleteRecord]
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
