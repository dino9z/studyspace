import { createContext, useContext, useEffect, type ReactNode } from 'react';
import { getThemeConfig, type UiTheme } from '../themes/themes';

const ThemeContext = createContext<UiTheme>('cafe');

export function ThemeProvider({
  theme,
  children,
}: {
  theme: UiTheme;
  children: ReactNode;
}) {
  const config = getThemeConfig(theme);

  useEffect(() => {
    document.documentElement.className = config.className;
    document.documentElement.style.setProperty('--font-family', config.fontFamily);
    return () => {
      document.documentElement.className = '';
    };
  }, [config.className, config.fontFamily]);

  return (
    <ThemeContext.Provider value={theme}>
      <div className={`relative isolate min-h-screen theme-transition ${config.className}`}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useThemeId(): UiTheme {
  return useContext(ThemeContext);
}
