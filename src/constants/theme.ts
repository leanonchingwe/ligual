/**
 * Runtime theme values for hooks and StyleSheet usage.
 * Tailwind/NativeWind tokens live in /global.css; source of truth in /theme.
 */

import { Platform } from 'react-native';

import { colors, fontFamily, typography } from '@theme/index';

export { colors, fontFamily, typography };

export const Colors = {
  light: {
    text: colors.neutral.textPrimary,
    background: colors.neutral.background,
    backgroundElement: colors.neutral.surface,
    backgroundSelected: colors.neutral.border,
    textSecondary: colors.neutral.textSecondary,
    border: colors.neutral.border,
    surface: colors.neutral.surface,
    ...colors.primary,
    ...colors.semantic,
  },
  dark: {
    text: colors.neutral.background,
    background: colors.neutral.textPrimary,
    backgroundElement: '#1a2038',
    backgroundSelected: '#2a3149',
    textSecondary: colors.neutral.textSecondary,
    border: '#2a3149',
    surface: '#1a2038',
    ...colors.primary,
    ...colors.semantic,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = {
  sans: fontFamily.regular,
  regular: fontFamily.regular,
  medium: fontFamily.medium,
  semibold: fontFamily.semibold,
  bold: fontFamily.bold,
  mono: Platform.select({
    ios: 'Menlo',
    android: 'monospace',
    default: 'monospace',
  }),
} as const;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
