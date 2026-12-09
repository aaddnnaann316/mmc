import { Platform, TextStyle } from 'react-native';

/**
 * Single source of truth for the visual language.
 * Direction A — "Quiet Premium", pista pastel + gold.
 *
 * Rule of the house: no screen may contain a raw hex value. Import from here.
 */

export const colors = {
  // surfaces
  surface: '#FAFBF4',
  card: '#FFFFFF',
  cardMuted: '#EDF0E5',

  // text
  ink: '#2F3A2E',
  body: '#3D4A38',
  muted: '#6E7A63',
  onPrimary: '#F7FAF0',

  // action
  primary: '#3E6448',
  primaryPressed: '#33533B',

  // greens
  pista: '#E9F0DA',
  pistaDeep: '#DDE5C9',
  border: '#DDE5C9',

  // gold — strokes only, never fills
  goldLine: '#D6C083',
  goldMid: '#C9AE64',
  goldText: '#9A7B2F',
  goldWash: '#F8F2DE',

  // states
  danger: '#8A4B3A',
  dangerWash: '#F4E7E2',
  locked: '#7C8871',
  lockedSurface: '#EDF0E5',
  transparent: 'transparent',
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 6,
  md: 12,
  lg: 15,
  xl: 20,
  pill: 999,
} as const;

/** Georgia is present on iOS; Android ships its own serif. Both carry the same tone. */
export const fonts = {
  serif: Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia' }) as string,
  sans: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: 'System',
  }) as string,
} as const;

export const type = {
  display: {
    fontFamily: fonts.serif,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: -0.2,
    color: colors.ink,
  } as TextStyle,

  title: {
    fontFamily: fonts.serif,
    fontSize: 17,
    lineHeight: 22,
    color: colors.ink,
  } as TextStyle,

  /** Small caps label. Gold is reserved for these. */
  label: {
    fontFamily: fonts.serif,
    fontSize: 9.5,
    lineHeight: 14,
    letterSpacing: 1.9,
    textTransform: 'uppercase',
    color: colors.goldText,
  } as TextStyle,

  chip: {
    fontFamily: fonts.serif,
    fontSize: 8.5,
    lineHeight: 12,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.primary,
  } as TextStyle,

  body: {
    fontFamily: fonts.sans,
    fontSize: 13.5,
    lineHeight: 21,
    color: colors.body,
  } as TextStyle,

  meta: {
    fontFamily: fonts.sans,
    fontSize: 11,
    lineHeight: 16,
    color: colors.muted,
  } as TextStyle,

  button: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  } as TextStyle,
} as const;

export const hairline = 1;
export const goldRuleHeight = 1;
export const goldEdgeHeight = 2;

export const shadow = {
  card: {
    shadowColor: '#2F3A2E',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
} as const;
