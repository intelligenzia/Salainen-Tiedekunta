// Theme colors for native navigation headers and other places that need a
// plain color string. Keep in sync with the tokens in global.css.

export const lightThemeColors = {
  background: '#f4f2ed',
  surface: '#ffffff',
  foreground: '#1a1815',
  muted: '#807a70',
  border: '#e4e0d8',
  accent: '#b42318',
};

export const darkThemeColors = {
  background: '#0f0e0c',
  surface: '#1c1a17',
  foreground: '#f1ece2',
  muted: '#968d7f',
  border: '#2d2a24',
  accent: '#ef5a48',
};

export type ThemeColors = typeof lightThemeColors;

export function getThemeColors(isDark: boolean): ThemeColors {
  return isDark ? darkThemeColors : lightThemeColors;
}

export const fonts = {
  serif: 'Fraunces_600SemiBold',
  serifRegular: 'Fraunces_400Regular',
  serifItalic: 'Fraunces_400Regular_Italic',
};
