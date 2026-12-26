/**
 * RantWala design tokens — single source of truth for mobile, web and admin.
 * Web apps consume these via the Tailwind preset (`@rentwala/constants/tailwind`),
 * mobile consumes them directly through the theme provider.
 */

export const palette = {
  purple: {
    50: '#F5F1FF',
    100: '#EDE5FF',
    200: '#DCCDFE',
    300: '#C3A9FD',
    400: '#A78BFA', // accent violet
    500: '#8B5CF6',
    600: '#7C3AED', // primary
    700: '#6D28D9',
    800: '#5B21B6', // deep
    900: '#4C1D95',
    950: '#2E1065',
  },
  ink: {
    0: '#FFFFFF',
    50: '#F8F7FC', // light background
    100: '#F1EFF8',
    200: '#E4E0EF',
    300: '#CBC5DB',
    400: '#9A93AE',
    500: '#6E6783',
    600: '#4F4964',
    700: '#352F47',
    800: '#1B1627', // dark surface
    850: '#16121F',
    900: '#100D19', // dark background
  },
  success: { 500: '#16A34A', 100: '#DCFCE7', 900: '#14532D' },
  warning: { 500: '#F59E0B', 100: '#FEF3C7', 900: '#78350F' },
  error: { 500: '#EF4444', 100: '#FEE2E2', 900: '#7F1D1D' },
  info: { 500: '#3B82F6', 100: '#DBEAFE', 900: '#1E3A8A' },
} as const;

export type ThemeMode = 'light' | 'dark';
export type ThemePreference = ThemeMode | 'system';

/** Semantic color roles. Components must use these, never raw palette values. */
export interface SemanticColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceMuted: string;
  border: string;
  borderStrong: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  textOnPrimary: string;
  primary: string;
  primaryDark: string;
  primaryLight: string;
  primaryPressed: string;
  primarySoft: string;
  primaryText: string;
  secondary: string;
  accent: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  error: string;
  errorSoft: string;
  overlay: string;
  mapMarker: string;
  mapMarkerSelected: string;
  skeleton: string;
}

export const colors: Record<ThemeMode, SemanticColors> = {
  light: {
    background: palette.ink[50],
    surface: palette.ink[0],
    surfaceElevated: palette.ink[0],
    surfaceMuted: palette.ink[100],
    border: palette.ink[200],
    borderStrong: palette.ink[300],
    text: palette.ink[900],
    textMuted: palette.ink[600],
    textSubtle: palette.ink[500],
    textOnPrimary: palette.ink[0],
    primary: palette.purple[600],
    primaryDark: palette.purple[800],
    primaryLight: palette.purple[400],
    primaryPressed: palette.purple[800],
    primarySoft: palette.purple[100],
    primaryText: palette.purple[600],
    secondary: palette.purple[900],
    accent: palette.purple[400],
    success: palette.success[500],
    successSoft: palette.success[100],
    warning: palette.warning[500],
    warningSoft: palette.warning[100],
    error: palette.error[500],
    errorSoft: palette.error[100],
    overlay: 'rgba(16, 13, 25, 0.55)',
    mapMarker: palette.purple[600],
    mapMarkerSelected: palette.purple[800],
    skeleton: palette.ink[200],
  },
  dark: {
    background: palette.ink[900],
    surface: palette.ink[800],
    surfaceElevated: '#241E33',
    surfaceMuted: palette.ink[850],
    border: '#2C253C',
    borderStrong: '#3B3350',
    text: '#F4F2FA',
    textMuted: '#B9B2CC',
    textSubtle: '#8D86A3',
    textOnPrimary: palette.ink[0],
    primary: palette.purple[500],
    primaryDark: palette.purple[700],
    primaryLight: palette.purple[400],
    primaryPressed: palette.purple[700],
    primarySoft: 'rgba(124, 58, 237, 0.18)',
    primaryText: palette.purple[400],
    secondary: '#241E33',
    accent: palette.purple[400],
    success: '#22C55E',
    successSoft: 'rgba(22, 163, 74, 0.18)',
    warning: '#FBBF24',
    warningSoft: 'rgba(245, 158, 11, 0.18)',
    error: '#F87171',
    errorSoft: 'rgba(239, 68, 68, 0.18)',
    overlay: 'rgba(0, 0, 0, 0.6)',
    mapMarker: palette.purple[500],
    mapMarkerSelected: palette.purple[800],
    skeleton: '#2C253C',
  },
};

/** 4pt spacing scale. */
export const spacing = {
  0: 0,
  0.5: 2,
  1: 4,
  1.5: 6,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
  20: 80,
} as const;

export const radii = {
  none: 0,
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  sheet: 32,
  full: 9999,
} as const;

export const fontFamilies = {
  /** Display / headings — geometric with character. */
  display: 'Sora',
  /** Body / UI. */
  body: 'Manrope',
  mono: 'JetBrains Mono',
} as const;

export const typography = {
  display: { fontSize: 34, lineHeight: 40, fontWeight: '700', letterSpacing: -0.8 },
  h1: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.5 },
  h2: { fontSize: 22, lineHeight: 28, fontWeight: '700', letterSpacing: -0.3 },
  h3: { fontSize: 18, lineHeight: 24, fontWeight: '600', letterSpacing: -0.2 },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '500', letterSpacing: 0 },
  bodySm: { fontSize: 13, lineHeight: 18, fontWeight: '500', letterSpacing: 0 },
  label: { fontSize: 13, lineHeight: 16, fontWeight: '600', letterSpacing: 0.1 },
  caption: { fontSize: 11, lineHeight: 14, fontWeight: '600', letterSpacing: 0.3 },
  price: { fontSize: 20, lineHeight: 24, fontWeight: '700', letterSpacing: -0.4 },
} as const;

export type TypographyVariant = keyof typeof typography;

export const shadows = {
  light: {
    sm: { color: '#2E1065', opacity: 0.06, radius: 6, offsetY: 2, elevation: 2 },
    md: { color: '#2E1065', opacity: 0.1, radius: 16, offsetY: 6, elevation: 6 },
    lg: { color: '#2E1065', opacity: 0.16, radius: 32, offsetY: 12, elevation: 12 },
  },
  dark: {
    sm: { color: '#000000', opacity: 0.3, radius: 6, offsetY: 2, elevation: 2 },
    md: { color: '#000000', opacity: 0.4, radius: 16, offsetY: 6, elevation: 6 },
    lg: { color: '#000000', opacity: 0.5, radius: 32, offsetY: 12, elevation: 12 },
  },
} as const;

export const motion = {
  duration: { instant: 90, fast: 160, base: 240, slow: 380 },
  /** Cubic-bezier control points (web CSS + Reanimated Easing.bezier). */
  easing: {
    standard: [0.2, 0, 0, 1] as const,
    emphasized: [0.3, 0, 0, 1] as const,
    exit: [0.4, 0, 1, 1] as const,
  },
  spring: { damping: 18, stiffness: 220, mass: 0.9 },
} as const;

export const zIndex = { base: 0, map: 1, floating: 10, sheet: 20, header: 30, modal: 40, toast: 50 } as const;

export const breakpoints = { sm: 640, md: 768, lg: 1024, xl: 1280, '2xl': 1536 } as const;
