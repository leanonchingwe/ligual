/**
 * Lingua design system — color tokens from the brand theme.
 * @see prompt_material/01-design-system.png
 */

export const primaryColors = {
  purple: '#6C4EF5',
  deepPurple: '#5B3BF6',
  blue: '#4D8BFF',
  green: '#21C16B',
} as const;

export const semanticColors = {
  success: '#21C16B',
  warning: '#FFC800',
  streak: '#FF8A00',
  error: '#FF4D4F',
  info: '#4D8BFF',
} as const;

export const neutralColors = {
  textPrimary: '#0D132B',
  textSecondary: '#6B7280',
  border: '#E5E7EB',
  surface: '#F6F7FB',
  background: '#FFFFFF',
} as const;

export const colors = {
  primary: primaryColors,
  semantic: semanticColors,
  neutral: neutralColors,
} as const;

export type PrimaryColor = keyof typeof primaryColors;
export type SemanticColor = keyof typeof semanticColors;
export type NeutralColor = keyof typeof neutralColors;
