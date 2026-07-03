'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type Theme =
  | 'midnight-navy'
  | 'obsidian-purple'
  | 'arctic-white'
  | 'warm-parchment'
  | 'forest-green'
  | 'rose-gold';

export const THEMES: { id: Theme; name: string; mode: 'dark' | 'light'; bg: string; surface: string; accent: string }[] = [
  { id: 'midnight-navy', name: 'Midnight Navy', mode: 'dark', bg: '#0D1B2A', surface: '#1A2B3C', accent: '#00C9A7' },
  { id: 'obsidian-purple', name: 'Obsidian Purple', mode: 'dark', bg: '#0F0A1E', surface: '#1C1333', accent: '#A855F7' },
  { id: 'arctic-white', name: 'Arctic White', mode: 'light', bg: '#F8FAFC', surface: '#FFFFFF', accent: '#0EA5E9' },
  { id: 'warm-parchment', name: 'Warm Parchment', mode: 'light', bg: '#FDFAF6', surface: '#FFFFFF', accent: '#D97706' },
  { id: 'forest-green', name: 'Forest Green', mode: 'dark', bg: '#0A1F0E', surface: '#132B18', accent: '#22C55E' },
  { id: 'rose-gold', name: 'Rose Gold', mode: 'light', bg: '#FFF5F7', surface: '#FFFFFF', accent: '#F43F5E' },
];

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const STORAGE_KEY = 'smart-campus-theme';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('midnight-navy');

  useEffect(() => {
    const saved = (typeof window !== 'undefined' && (localStorage.getItem(STORAGE_KEY) as Theme)) || 'midnight-navy';
    setThemeState(saved);
    document.documentElement.setAttribute('data-theme', saved);
  }, []);

  const setTheme = (t: Theme) => {
    setThemeState(t);
    document.documentElement.setAttribute('data-theme', t);
    try {
      localStorage.setItem(STORAGE_KEY, t);
    } catch {}
  };

  const isDark = ['midnight-navy', 'obsidian-purple', 'forest-green'].includes(theme);

  return <ThemeContext.Provider value={{ theme, setTheme, isDark }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}