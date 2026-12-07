/**
 * Clean monochrome Black & White editorial palette (Light-only).
 */
export const Palette = {
  light: {
    background: '#FAFAFA',
    surface: '#FFFFFF',
    surfaceSecondary: '#F2F2F2',
    surfaceElevated: '#FFFFFF',
    border: '#E5E5E5',
    text: '#0A0A0A',
    textSecondary: '#525252',
    textMuted: '#8A8A8A',
    primary: '#0A0A0A',
    primarySoft: '#F0F0F0',
    primaryText: '#FFFFFF',
    accent: '#262626',
    balut: '#0A0A0A',
    balutBg: '#EBEBEB',
    penoy: '#404040',
    penoyBg: '#F3F3F3',
    baog: '#171717',
    baogBg: '#E5E5E5',
    warning: '#525252',
    warningBg: '#F4F4F4',
    error: '#DC2626',
    errorBg: '#FEF2F2',
    errorBorder: '#FECACA',
    tabBar: '#FFFFFF',
    tabInactive: '#8A8A8A',
  },
} as const;

export type ThemeColors = {
  [K in keyof typeof Palette.light]: string;
};

export const FontFamily = {
  regular: 'SpaceGrotesk_400Regular',
  medium: 'SpaceGrotesk_500Medium',
  semiBold: 'SpaceGrotesk_600SemiBold',
  bold: 'SpaceGrotesk_700Bold',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const Radii = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  full: 999,
} as const;
