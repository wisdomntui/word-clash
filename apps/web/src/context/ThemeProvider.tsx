import {useCallback, useEffect, useMemo, useState, type ReactNode} from 'react';
import {
  applyThemeClass,
  persistTheme,
  resolveInitialTheme,
  type Theme,
} from '../config/theme.ts';
import {ThemeContext} from './ThemeContext.ts';

export function ThemeProvider({children}: {children: ReactNode}) {
  const [theme, setThemeState] = useState<Theme>(() => resolveInitialTheme());

  useEffect(() => {
    applyThemeClass(theme);
  }, [theme]);

  const setTheme = useCallback((next: Theme) => {
    persistTheme(next);
    setThemeState(next);
  }, []);

  const value = useMemo(
    () => ({theme, setTheme}),
    [theme, setTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}