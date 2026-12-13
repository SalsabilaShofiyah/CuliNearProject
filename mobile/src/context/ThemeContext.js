import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { palettes, fonts, SKALA, radius } from '../theme';

const KEY = 'culinear_settings';
export const DEFAULT_SETTINGS = { mode: 'sistem', ukuran: 'sedang', notifikasi: true };

const fallback = {
  colors: palettes.terang, fonts, radius, fs: (n) => n, dark: false,
  settings: DEFAULT_SETTINGS, update: () => {}, reset: () => {},
};
const ThemeContext = createContext(fallback);
export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }) {
  const scheme = useColorScheme();
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
      } catch (e) {
        setSettings(DEFAULT_SETTINGS);
      }
    })();
  }, []);

  const update = useCallback((patch) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    AsyncStorage.removeItem(KEY).catch(() => {});
  }, []);

  const value = useMemo(() => {
    const dark = settings.mode === 'gelap' || (settings.mode === 'sistem' && scheme === 'dark');
    const scale = SKALA[settings.ukuran] || 1;
    return {
      colors: dark ? palettes.gelap : palettes.terang, fonts, radius, dark,
      fs: (n) => Math.round(n * scale), settings, update, reset,
    };
  }, [settings, scheme, update, reset]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useStyles(factory) {
  const theme = useTheme();
  return useMemo(() => factory(theme), [theme, factory]);
}
