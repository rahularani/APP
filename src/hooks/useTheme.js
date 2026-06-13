// Custom hook for theme management
import { useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightTheme, darkTheme } from '../constants/theme';

const THEME_KEY = '@raksha_theme_preference';

export const useTheme = () => {
  const systemColorScheme = useColorScheme();
  const [themeMode, setThemeMode] = useState('auto'); // 'light', 'dark', 'auto'
  const [currentTheme, setCurrentTheme] = useState(
    systemColorScheme === 'dark' ? darkTheme : lightTheme
  );

  useEffect(() => {
    loadThemePreference();
  }, []);

  useEffect(() => {
    updateTheme();
  }, [themeMode, systemColorScheme]);

  const loadThemePreference = async () => {
    try {
      const saved = await AsyncStorage.getItem(THEME_KEY);
      if (saved) {
        setThemeMode(saved);
      }
    } catch (error) {
      console.error('Error loading theme preference:', error);
    }
  };

  const updateTheme = () => {
    let theme;
    
    if (themeMode === 'auto') {
      theme = systemColorScheme === 'dark' ? darkTheme : lightTheme;
    } else {
      theme = themeMode === 'dark' ? darkTheme : lightTheme;
    }
    
    setCurrentTheme(theme);
  };

  const setTheme = async (mode) => {
    try {
      setThemeMode(mode);
      await AsyncStorage.setItem(THEME_KEY, mode);
    } catch (error) {
      console.error('Error saving theme preference:', error);
    }
  };

  return {
    theme: currentTheme,
    themeMode,
    setTheme,
    isDark: currentTheme === darkTheme
  };
};
