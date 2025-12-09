
import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeMode, ThemeColor } from '../types';

interface ThemeStyles {
  primaryBg: string;
  primaryText: string;
  hoverBg: string;
  borderColor: string;
  ringColor: string;
  sidebarBg: string;
}

const COLOR_MAPS: Record<ThemeColor, ThemeStyles> = {
  indigo: {
    primaryBg: 'bg-indigo-600',
    primaryText: 'text-indigo-600',
    hoverBg: 'hover:bg-indigo-50',
    borderColor: 'border-indigo-600',
    ringColor: 'focus:ring-indigo-500',
    sidebarBg: 'bg-slate-900'
  },
  blue: {
    primaryBg: 'bg-blue-600',
    primaryText: 'text-blue-600',
    hoverBg: 'hover:bg-blue-50',
    borderColor: 'border-blue-600',
    ringColor: 'focus:ring-blue-500',
    sidebarBg: 'bg-slate-900'
  },
  emerald: {
    primaryBg: 'bg-emerald-600',
    primaryText: 'text-emerald-600',
    hoverBg: 'hover:bg-emerald-50',
    borderColor: 'border-emerald-600',
    ringColor: 'focus:ring-emerald-500',
    sidebarBg: 'bg-green-950'
  },
  rose: {
    primaryBg: 'bg-rose-600',
    primaryText: 'text-rose-600',
    hoverBg: 'hover:bg-rose-50',
    borderColor: 'border-rose-600',
    ringColor: 'focus:ring-rose-500',
    sidebarBg: 'bg-slate-900'
  },
  violet: {
    primaryBg: 'bg-violet-600',
    primaryText: 'text-violet-600',
    hoverBg: 'hover:bg-violet-50',
    borderColor: 'border-violet-600',
    ringColor: 'focus:ring-violet-500',
    sidebarBg: 'bg-indigo-950'
  }
};

interface ThemeContextType {
  mode: ThemeMode;
  color: ThemeColor;
  setMode: (mode: ThemeMode) => void;
  setColor: (color: ThemeColor) => void;
  styles: ThemeStyles;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<ThemeMode>(() => {
    // 1. Check Persistent Storage
    const saved = localStorage.getItem('tb_theme_mode') as ThemeMode;
    if (saved) return saved;

    // 2. Check System Preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }

    // 3. Default
    return 'light';
  });
  
  const [color, setColor] = useState<ThemeColor>(() => {
    return (localStorage.getItem('tb_theme_color') as ThemeColor) || 'indigo';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(mode);
    localStorage.setItem('tb_theme_mode', mode);
  }, [mode]);

  useEffect(() => {
    localStorage.setItem('tb_theme_color', color);
  }, [color]);

  const styles = COLOR_MAPS[color];

  return (
    <ThemeContext.Provider value={{ mode, color, setMode, setColor, styles }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
