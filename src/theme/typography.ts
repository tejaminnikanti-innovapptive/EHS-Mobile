/**
 * Innovapptive DS 2.0 — iOS typography scale (SF Pro).
 * Source: Human Interface Guidelines table captured in the vault.
 * Values are raw iOS point values — do NOT apply a rem conversion.
 */

import { TextStyle } from 'react-native';

const base = (
  size: number,
  lineHeight: number,
  letterSpacing: number,
  weight: TextStyle['fontWeight'] = '400',
  italic = false,
): TextStyle => ({
  fontSize: size,
  lineHeight,
  letterSpacing,
  fontWeight: weight,
  fontStyle: italic ? 'italic' : 'normal',
});

export const typography = {
  largeTitle: base(34, 41, 0.4),
  largeTitleEmphasized: base(34, 41, 0.4, '700'),

  title1: base(28, 34, 0.38),
  title1Emphasized: base(28, 34, 0.38, '700'),

  title2: base(22, 28, -0.26),
  title2Emphasized: base(22, 28, -0.26, '700'),

  title3: base(20, 25, -0.45),
  title3Emphasized: base(20, 25, -0.45, '600'),

  headline: base(17, 22, -0.43, '600'),
  headlineItalic: base(17, 22, -0.43, '400', true),

  body: base(17, 22, -0.43),
  bodyEmphasized: base(17, 22, -0.43, '600'),
  bodyItalic: base(17, 22, -0.43, '400', true),

  callout: base(16, 21, -0.31),
  calloutEmphasized: base(16, 21, -0.31, '600'),

  subheadline: base(15, 20, -0.23),
  subheadlineEmphasized: base(15, 20, -0.23, '600'),

  footnote: base(13, 18, -0.08),
  footnoteEmphasized: base(13, 18, -0.08, '500'),

  caption1: base(12, 16, 0),
  caption1Emphasized: base(12, 16, 0, '500'),

  caption2: base(11, 13, 0.06),
  caption2Emphasized: base(11, 13, 0.06, '600'),
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const radius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  pill: 999,
} as const;
