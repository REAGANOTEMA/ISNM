/**
 * ISNM official colour identity.
 * Cream · Chocolate · Nursing blue · Elegant green.
 *
 * These values mirror `styles/tokens.css`. Use the CSS custom properties in
 * components; use these constants when a colour is required in TS/JS
 * (charts, canvas, inline SVG, dynamic styles).
 */
export const colors = {
  cream: {
    50: '#FFFBF4',
    100: '#FFF5E4',
    200: '#F6EBDD',
    300: '#F1E0C6',
    400: '#E7D1AE',
    ivory: '#FFF9F0',
  },
  chocolate: {
    900: '#2B1913',
    800: '#38231D',
    700: '#4A2E22',
    600: '#593526',
    500: '#6B4632',
    300: '#8C6A57',
    soft: 'rgba(89, 53, 38, 0.09)',
  },
  blue: {
    700: '#164E73',
    600: '#1F6B92',
    500: '#287DA8',
    300: '#8FC0D8',
    soft: '#E5F1F7',
    mist: 'rgba(40, 125, 168, 0.12)',
  },
  green: {
    700: '#20583E',
    500: '#39865B',
    300: '#8FCFAE',
    soft: '#E7F4EC',
  },
  ink: {
    900: '#2A1A13',
    800: '#37251C',
    700: '#4A3328',
    600: '#5C4638',
    500: '#6E5A4E',
    400: '#8C7A6D',
  },
  line: '#EBDFD2',
  lineStrong: '#DECCB9',
  white: '#FFFFFF',
  danger: '#B14A34',
  warning: '#A8791F',
} as const;

export type Colors = typeof colors;

/** Semantic tone tokens used by dashboard cards, badges and buttons. */
export const tones = {
  chocolate: { fg: colors.chocolate[600], bg: colors.chocolate.soft },
  blue: { fg: colors.blue[500], bg: colors.blue.soft },
  green: { fg: colors.green[500], bg: colors.green.soft },
  cream: { fg: colors.chocolate[700], bg: colors.cream[200] },
  danger: { fg: colors.danger, bg: '#FBE9E3' },
  warning: { fg: colors.warning, bg: '#FBF0D8' },
} as const;
