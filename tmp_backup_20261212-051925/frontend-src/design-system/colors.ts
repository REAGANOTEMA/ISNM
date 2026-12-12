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
    50: '#FFFDF8',
    100: '#FBF4EA',
    200: '#F7F1E8',
    300: '#F3E9DA',
    400: '#EADCC9',
    ivory: '#F7F1E8',
  },
  chocolate: {
    900: '#241A15',
    800: '#2D211D',
    700: '#3A2820',
    600: '#493027',
    500: '#5C4638',
    300: '#8C6A57',
    soft: 'rgba(73, 48, 39, 0.09)',
  },
  blue: {
    700: '#16445F',
    600: '#1E5C7E',
    500: '#236B91',
    300: '#8FB9CF',
    soft: '#E3EFF5',
    mist: 'rgba(35, 107, 145, 0.12)',
  },
  green: {
    700: '#245139',
    500: '#39734F',
    300: '#8FC0A3',
    soft: '#E7F1EB',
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
