/**
 * Lingua design system — typography scale (Poppins).
 * @see prompt_material/01-design-system.png
 */

import { fontFamily } from './fonts';

export const typography = {
  h1: {
    usage: 'Page / Screen Title',
    fontSize: 32,
    fontWeight: '700' as const,
    lineHeight: 1.2,
    fontFamily: fontFamily.bold,
  },
  h2: {
    usage: 'Section Title',
    fontSize: 24,
    fontWeight: '600' as const,
    lineHeight: 1.3,
    fontFamily: fontFamily.semibold,
  },
  h3: {
    usage: 'Card / Module Title',
    fontSize: 20,
    fontWeight: '600' as const,
    lineHeight: 1.3,
    fontFamily: fontFamily.semibold,
  },
  h4: {
    usage: 'Subheading',
    fontSize: 16,
    fontWeight: '500' as const,
    lineHeight: 1.4,
    fontFamily: fontFamily.medium,
  },
  bodyLarge: {
    usage: 'Important content',
    fontSize: 16,
    fontWeight: '400' as const,
    lineHeight: 1.6,
    fontFamily: fontFamily.regular,
  },
  bodyMedium: {
    usage: 'Body text',
    fontSize: 14,
    fontWeight: '400' as const,
    lineHeight: 1.6,
    fontFamily: fontFamily.regular,
  },
  bodySmall: {
    usage: 'Supporting text',
    fontSize: 13,
    fontWeight: '400' as const,
    lineHeight: 1.6,
    fontFamily: fontFamily.regular,
  },
  caption: {
    usage: 'Labels, meta text',
    fontSize: 11,
    fontWeight: '400' as const,
    lineHeight: 1.4,
    fontFamily: fontFamily.regular,
  },
} as const;

export type TypographyStyle = keyof typeof typography;
