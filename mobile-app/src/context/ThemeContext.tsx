import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

import {
  DEFAULT_THEME_ID,
  getThemePreset,
  ThemeColors,
  ThemeId,
  ThemePreset,
} from '@/constants/theme';

const THEME_STORAGE_KEY = '@candlix_theme_v1';

interface ThemeContextValue {
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
  preset: ThemePreset;
  resolvedScheme: 'light' | 'dark';
  colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeId, setThemeIdState] = useState<ThemeId>(DEFAULT_THEME_ID);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(THEME_STORAGE_KEY)
      .then((saved) => {
        if (saved && active) {
          const matched = getThemePreset(saved);
          setThemeIdState(matched.id);
        }
      })
      .catch(() => {
        // Keep default B&W theme
      });
    return () => {
      active = false;
    };
  }, []);

  const setThemeId = (id: ThemeId) => {
    setThemeIdState(id);
    void AsyncStorage.setItem(THEME_STORAGE_KEY, id);
  };

  const value = useMemo<ThemeContextValue>(() => {
    const preset = getThemePreset(themeId);
    return {
      themeId: preset.id,
      setThemeId,
      preset,
      resolvedScheme: preset.isDark ? 'dark' : 'light',
      colors: preset.colors,
    };
  }, [themeId]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useAppTheme must be used within AppThemeProvider');
  }
  return ctx;
}
