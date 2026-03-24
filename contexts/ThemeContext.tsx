import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: 'light' | 'dark';
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  colors: typeof darkColors;
}

const darkColors = {
  background: '#09090b', // zinc-950
  surface: '#18181b', // zinc-900
  surfaceLight: '#27272a', // zinc-800
  primary: '#34d399', // emerald-400
  secondary: '#a78bfa', // violet-400
  text: '#fafafa', // zinc-50
  textSecondary: '#a1a1aa', // zinc-400
  border: '#3f3f46', // zinc-700
  error: '#f87171', // red-400
  success: '#34d399', // emerald-400
};

const lightColors = {
  background: '#ffffff',
  surface: '#f4f4f5', // zinc-100
  surfaceLight: '#e4e4e7', // zinc-200
  primary: '#10b981', // emerald-500
  secondary: '#8b5cf6', // violet-500
  text: '#18181b', // zinc-900
  textSecondary: '#71717a', // zinc-500
  border: '#d4d4d8', // zinc-300
  error: '#ef4444', // red-500
  success: '#10b981', // emerald-500
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>('system');

  useEffect(() => {
    loadThemePreference();
  }, []);

  const loadThemePreference = async () => {
    try {
      const stored = await AsyncStorage.getItem('themeMode');
      if (stored) {
        setThemeModeState(stored as ThemeMode);
      }
    } catch (error) {
      console.error('Failed to load theme preference:', error);
    }
  };

  const setThemeMode = async (mode: ThemeMode) => {
    try {
      await AsyncStorage.setItem('themeMode', mode);
      setThemeModeState(mode);
    } catch (error) {
      console.error('Failed to save theme preference:', error);
    }
  };

  const currentTheme = themeMode === 'system' 
    ? (systemColorScheme || 'dark')
    : themeMode;

  const colors = currentTheme === 'dark' ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ theme: currentTheme, themeMode, setThemeMode, colors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
