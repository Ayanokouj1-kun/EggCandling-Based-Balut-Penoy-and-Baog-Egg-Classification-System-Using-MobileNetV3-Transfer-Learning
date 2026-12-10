import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

interface EasterEggContextValue {
  retakeCount: number;
  isActive: boolean;
  registerRetake: () => boolean;
  resetSequence: () => void;
}

const EasterEggContext = createContext<EasterEggContextValue | undefined>(
  undefined
);

export function EasterEggProvider({ children }: { children: React.ReactNode }) {
  const [retakeCount, setRetakeCount] = useState(0);
  const [isActive, setIsActive] = useState(false);

  const registerRetake = useCallback(() => {
    if (retakeCount + 1 >= 3) {
      setRetakeCount(0);
      setIsActive(true);
      return true;
    }
    setRetakeCount((prev) => prev + 1);
    return false;
  }, [retakeCount]);

  const resetSequence = useCallback(() => {
    setRetakeCount(0);
  }, []);

  const value = useMemo(
    () => ({ retakeCount, isActive, registerRetake, resetSequence }),
    [retakeCount, isActive, registerRetake, resetSequence]
  );

  return (
    <EasterEggContext.Provider value={value}>
      {children}
    </EasterEggContext.Provider>
  );
}

export function useEasterEgg(): EasterEggContextValue {
  const ctx = useContext(EasterEggContext);
  if (!ctx) {
    throw new Error('useEasterEgg must be used within EasterEggProvider');
  }
  return ctx;
}
