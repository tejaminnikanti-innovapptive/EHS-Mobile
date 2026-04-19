/**
 * Innovapptive DS 2.0 — iOS color tokens (Light mode)
 * Source: iOS Light.tokens.json, captured in the vault.
 * Three layers: Global (raw palette) → System (semantic) → Component.
 * Prefer the highest available layer when consuming in UI.
 */

export const global = {
  primaryBrand: {
    0: '#DEDAF8',
    100: '#C6BFF2',
    200: '#ADA3ED',
    300: '#9588E7',
    400: '#7463E0',
    500: '#5C48DA',
    600: '#4E3DB9',
    700: '#3C2F8E',
    800: '#2E246D',
    900: '#20194C',
  },
  lightGrey: {
    0: '#F9F9FA',
    100: '#F3F4F5',
    200: '#E8E9EB',
    300: '#DCDEE1',
    400: '#D1D3D7',
    500: '#C5C7CD',
    600: '#B9BCC4',
    700: '#AEB1BA',
    800: '#A2A6B0',
    900: '#979BA6',
  },
  darkGrey: {
    0: '#8B909C',
    100: '#7D828C',
    200: '#6F737D',
    300: '#61656D',
    400: '#53565E',
    500: '#46484E',
    600: '#383A3E',
    700: '#2A2B2F',
    800: '#1C1D1F',
    900: '#0E0F10',
  },
  red: { 0: '#FAD2D7', 500: '#E71D36', 700: '#961323' },
  green: { 0: '#D3E7D8', 500: '#22873E', 700: '#165828' },
  orange: { 0: '#F3DDCC', 500: '#C25700', 700: '#7E3900' },
  yellow: { 0: '#FFF1CE', 500: '#FFBA08', 900: '#594103' },
  whites: { 0: '#FFFFFF', 100: '#F2F2F2', 200: '#E5E5E5' },
  blacks: { 0: '#282828', 100: '#1E1E1E', 200: '#121212' },
} as const;

export const system = {
  primaryBrand: {
    base: global.primaryBrand[500],
    onBase: global.whites[0],
    container: global.primaryBrand[0],
    onContainer: global.primaryBrand[700],
  },
  success: {
    base: '#2EA877',
    onBase: global.whites[0],
    container: global.green[0],
  },
  error: {
    base: '#F5484C',
    onBase: global.whites[0],
    container: global.red[0],
  },
  warning: {
    base: global.orange[500],
    onBase: global.whites[0],
    container: global.orange[0],
  },
  text: {
    primary: global.darkGrey[900],
    secondary: global.darkGrey[700],
    tertiary: global.darkGrey[500],
    disabled: global.darkGrey[300],
    placeholder: global.darkGrey[300],
  },
  surface: {
    primary: global.whites[0],
    secondary: global.whites[100],
    tertiary: global.whites[200],
  },
  greys: {
    baseMuted: global.lightGrey[200],
    base: global.lightGrey[300],
    onBaseProminent: global.darkGrey[300],
    onBaseMuted: global.darkGrey[100],
    disabled: global.lightGrey[700],
    borderMuted: global.lightGrey[300],
    borderProminent: global.lightGrey[500],
  },
} as const;

export const shadow = {
  grey04: '#F0F0F0',
  grey10: '#E2E2E2',
  grey12: '#DDDDDD',
  grey30: '#B4B4B4',
} as const;
