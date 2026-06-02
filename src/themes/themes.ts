import type { RoomTheme } from '../types';

/** Room vibe (official video). `custom` = neutral glass UI over a user wallpaper. */
export type UiTheme = RoomTheme | 'custom';

export interface ThemeConfig {
  id: RoomTheme | 'custom';
  label: string;
  emoji: string;
  className: string;
  fontFamily: string;
}

export const CUSTOM_THEME: ThemeConfig = {
  id: 'custom',
  label: 'Custom wallpaper',
  emoji: '🖼️',
  className: 'theme-custom',
  fontFamily: "'DM Sans', sans-serif",
};

export const THEMES: ThemeConfig[] = [
  {
    id: 'rainy',
    label: 'Rainy Forest',
    emoji: '🌧️',
    className: 'theme-rainy',
    fontFamily: "'Lora', serif",
  },
  {
    id: 'cafe',
    label: 'Cozy Café',
    emoji: '☕',
    className: 'theme-cafe',
    fontFamily: "'Nunito', sans-serif",
  },
  {
    id: 'night',
    label: 'Night Sky',
    emoji: '🌙',
    className: 'theme-night',
    fontFamily: "'DM Sans', sans-serif",
  },
  {
    id: 'zen',
    label: 'Bamboo Grove',
    emoji: '🎋',
    className: 'theme-zen',
    fontFamily: "'Noto Serif', serif",
  },
];

export function getThemeConfig(id: UiTheme): ThemeConfig {
  if (id === 'custom') return CUSTOM_THEME;
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}
