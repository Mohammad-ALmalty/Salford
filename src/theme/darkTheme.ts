import { palette } from '../constants/colors';

// ─── Dark mode overrides فقط — باقي القيم تُرث من theme ──────────────────────

export const darkColors = {

  primary:      palette.teal600,          // #40DBD5 أفتح في الداكن

  background: {
    primary:    '#0D1117',                // خلفية الشاشات الداكنة
    secondary:  '#161B22',                // cards, inputs
    tertiary:   '#21262D',               // surface ثالثي
  },

  text: {
    primary:    '#F0F6FC',                // أبيض ناعم
    secondary:  '#8B949E',               // رمادي فاتح
    tertiary:   '#484F58',               // رمادي داكن
    inverse:    '#0D1117',
    price:      '#F0F6FC',
    rating:     '#F0F6FC',
    link:       palette.teal600,
  },

  border: {
    light:      '#30363D',
    medium:     '#484F58',
    focus:      palette.teal600,
  },

  button: {
    primary:      palette.teal600,
    primaryText:  '#0D1117',
    secondary:    '#161B22',
    secondaryText: palette.teal600,
    disabled:     '#21262D',
    disabledText: '#484F58',
  },

  input: {
    background:   '#161B22',
    border:       '#30363D',
    borderFocus:  palette.teal600,
    placeholder:  '#484F58',
    text:         '#F0F6FC',
  },

  nav: {
    background:    '#161B22',
    active:        palette.teal600,
    inactive:      '#8B949E',
    fab:           '#161B22',
    fabBackground: '#21262D',
    fabShadow:     'rgba(0,0,0,0.5)',
  },

  card: {
    background:   '#161B22',
    priceBadge:   '#21262D',
    priceText:    '#F0F6FC',
    bookmark:     '#21262D',
    bookmarkIcon: palette.teal600,
  },

  rating: {
    star:     palette.yellow,
    starDark: palette.yellowDark,
    text:     '#F0F6FC',
  },

  splash: {
    circleOuter:  'rgba(64, 219, 213, 0.3)',
    circleMiddle: 'rgba(64, 219, 213, 0.5)',
    circleInner:  palette.teal600,
  },

  onboarding: {
    mask: palette.teal800,
  },

  status: {
    success: '#3FB950',
    error:   '#F85149',
    warning: '#D29922',
    info:    '#58A6FF',
  },
};