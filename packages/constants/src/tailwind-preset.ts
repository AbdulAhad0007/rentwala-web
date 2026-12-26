/**
 * Tailwind preset shared by apps/web and apps/admin.
 * Semantic colors are CSS variables (set in each app's globals.css from the same tokens)
 * so light/dark switch without re-rendering.
 */
import { palette, radii, fontFamilies } from './tokens';

const v = (name: string) => `rgb(var(--rw-${name}) / <alpha-value>)`;

export const rentwalaPreset = {
  darkMode: 'class' as const,
  theme: {
    extend: {
      colors: {
        purple: palette.purple,
        ink: palette.ink,
        background: v('background'),
        surface: { DEFAULT: v('surface'), elevated: v('surface-elevated'), muted: v('surface-muted') },
        border: { DEFAULT: v('border'), strong: v('border-strong') },
        fg: { DEFAULT: v('text'), muted: v('text-muted'), subtle: v('text-subtle') },
        primary: { DEFAULT: v('primary'), pressed: v('primary-pressed'), soft: v('primary-soft'), fg: v('text-on-primary') },
        accent: v('accent'),
        success: { DEFAULT: v('success'), soft: v('success-soft') },
        warning: { DEFAULT: v('warning'), soft: v('warning-soft') },
        danger: { DEFAULT: v('error'), soft: v('error-soft') },
      },
      borderRadius: {
        xs: `${radii.xs}px`,
        sm: `${radii.sm}px`,
        md: `${radii.md}px`,
        lg: `${radii.lg}px`,
        xl: `${radii.xl}px`,
        sheet: `${radii.sheet}px`,
      },
      fontFamily: {
        display: [`var(--font-display)`, fontFamilies.display, 'system-ui', 'sans-serif'],
        sans: [`var(--font-body)`, fontFamilies.body, 'system-ui', 'sans-serif'],
        mono: [fontFamilies.mono, 'ui-monospace', 'monospace'],
      },
      transitionTimingFunction: {
        standard: 'cubic-bezier(0.2, 0, 0, 1)',
        emphasized: 'cubic-bezier(0.3, 0, 0, 1)',
      },
    },
  },
};

export default rentwalaPreset;
