import { createContext, useContext, useState, useCallback } from 'react';
import { getTheme, saveTheme } from '../utils/storage.js';

export const THEMES = [
  { id: 'galaxy', name: 'Galaxy Navy', swatch: ['#080D27', '#E8E2FB', '#B9A4FF', '#FFC9A3'] },
  { id: 'lavender', name: 'Lavender Dream', swatch: ['#F1ECFF', '#FFFFFF', '#8B6CF0', '#F4B8E6'] },
  { id: 'peach', name: 'Peach Sunset', swatch: ['#FFF1E6', '#FFF9F4', '#E9784A', '#FFC9A3'] },
  { id: 'sage', name: 'Sage Garden', swatch: ['#EAF0DE', '#F9FBF3', '#6F8F4E', '#BFDAFF'] },
];

const ThemeCtx = createContext(null);

function applyTheme(id) {
  document.documentElement.setAttribute('data-theme', id);
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => {
    const saved = getTheme();
    const valid = THEMES.some((t) => t.id === saved) ? saved : 'galaxy';
    applyTheme(valid);
    return valid;
  });

  const setTheme = useCallback((id) => {
    applyTheme(id);
    saveTheme(id);
    setThemeState(id);
  }, []);

  return <ThemeCtx.Provider value={{ theme, setTheme, themes: THEMES }}>{children}</ThemeCtx.Provider>;
}

export const useTheme = () => useContext(ThemeCtx);
