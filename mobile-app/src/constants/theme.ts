export type ThemeId = 'bw' | 'matcha' | 'arctic' | 'golden';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceSecondary: string;
  surfaceElevated: string;
  border: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  primaryText: string;
  accent: string;
  balut: string;
  balutBg: string;
  penoy: string;
  penoyBg: string;
  baog: string;
  baogBg: string;
  unclassified: string;
  unclassifiedBg: string;
  warning: string;
  warningBg: string;
  error: string;
  errorBg: string;
  errorBorder: string;
  tabBar: string;
  tabInactive: string;
}

export interface ThemePreset {
  id: ThemeId;
  name: string;
  isDark: boolean;
  colors: ThemeColors;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'bw',
    name: 'B&W',
    isDark: false,
    colors: {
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
      unclassified: '#525252',
      unclassifiedBg: '#F4F4F4',
      warning: '#525252',
      warningBg: '#F4F4F4',
      error: '#DC2626',
      errorBg: '#FEF2F2',
      errorBorder: '#FECACA',
      tabBar: '#FFFFFF',
      tabInactive: '#8A8A8A',
    },
  },
  {
    id: 'matcha',
    name: 'Matcha',
    isDark: false,
    colors: {
      background: '#F5F7F2',
      surface: '#FFFFFF',
      surfaceSecondary: '#EBF0E4',
      surfaceElevated: '#FFFFFF',
      border: '#D9E2CC',
      text: '#1A2112',
      textSecondary: '#526142',
      textMuted: '#839472',
      primary: '#4D7C0F',
      primarySoft: '#ECFCCB',
      primaryText: '#FFFFFF',
      accent: '#65A30D',
      balut: '#3F6212',
      balutBg: '#ECFCCB',
      penoy: '#B45309',
      penoyBg: '#FEF3C7',
      baog: '#B91C1C',
      baogBg: '#FEE2E2',
      unclassified: '#52525B',
      unclassifiedBg: '#F4F4F5',
      warning: '#B45309',
      warningBg: '#FEF3C7',
      error: '#B91C1C',
      errorBg: '#FEF2F2',
      errorBorder: '#FECACA',
      tabBar: '#FFFFFF',
      tabInactive: '#839472',
    },
  },
  {
    id: 'arctic',
    name: 'Arctic',
    isDark: false,
    colors: {
      background: '#F1F5F9',
      surface: '#FFFFFF',
      surfaceSecondary: '#E2E8F0',
      surfaceElevated: '#FFFFFF',
      border: '#CBD5E1',
      text: '#0F172A',
      textSecondary: '#475569',
      textMuted: '#64748B',
      primary: '#0284C7',
      primarySoft: '#E0F2FE',
      primaryText: '#FFFFFF',
      accent: '#0369A1',
      balut: '#0F766E',
      balutBg: '#CCFBF1',
      penoy: '#B45309',
      penoyBg: '#FEF3C7',
      baog: '#BE123C',
      baogBg: '#FFE4E6',
      unclassified: '#475569',
      unclassifiedBg: '#E2E8F0',
      warning: '#B45309',
      warningBg: '#FEF3C7',
      error: '#BE123C',
      errorBg: '#FFF1F2',
      errorBorder: '#FECDD3',
      tabBar: '#FFFFFF',
      tabInactive: '#64748B',
    },
  },
  {
    id: 'golden',
    name: 'Golden',
    isDark: false,
    colors: {
      background: '#FCF9F2',
      surface: '#FFFFFF',
      surfaceSecondary: '#F5EFE2',
      surfaceElevated: '#FFFFFF',
      border: '#E8DEC8',
      text: '#1F1A12',
      textSecondary: '#665A46',
      textMuted: '#998B73',
      primary: '#B45309',
      primarySoft: '#FEF3C7',
      primaryText: '#FFFFFF',
      accent: '#D97706',
      balut: '#1B4332',
      balutBg: '#E6F2EC',
      penoy: '#B45309',
      penoyBg: '#FEF3C7',
      baog: '#991B1B',
      baogBg: '#FEE2E2',
      unclassified: '#57534E',
      unclassifiedBg: '#F5F5F4',
      warning: '#B45309',
      warningBg: '#FEF3C7',
      error: '#B91C1C',
      errorBg: '#FEF2F2',
      errorBorder: '#FECACA',
      tabBar: '#FFFFFF',
      tabInactive: '#998B73',
    },
  },
];

export const DEFAULT_THEME_ID: ThemeId = 'bw';

export function getThemePreset(id: ThemeId | string): ThemePreset {
  return THEME_PRESETS.find((t) => t.id === id) ?? THEME_PRESETS[0];
}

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
