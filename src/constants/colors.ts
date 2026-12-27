// src/constants/colors.ts

// ─── Brand palette — من Figma مباشرة ────────────────────────────────────────

export const palette = {

  // Primary — اللون الأساسي للتطبيق
  teal900:  '#0B3954',
  teal800:  '#087E8B',   // primary الرئيسي
  teal700:  '#0A9BAA',
  teal600:  '#40DBD5',   // accent / mask

  // Background
  cream:    '#F8F1F1',   // خلفية كل الشاشات
  white:    '#FFFFFF',

  // Text
  dark900:  '#090D20',   // أ濃 غامق جداً — ratings
  dark800:  '#1B1B1B',   // عناوين الكورسات
  dark700:  '#1C1C1C',   // أسعار
  dark600:  '#303030',   // مؤلف الكورس
  dark500:  '#474747',

  // Accent — من Figma
  yellow:   '#FCCB40',   // rating star
  yellowDark: '#FAC025',

  // Neutrals
  gray100:  '#F5F5F5',
  gray200:  '#E0E0E0',
  gray300:  '#BDBDBD',
  gray400:  '#9E9E9E',
  gray500:  '#757575',

  // Illustration colors — من Figma vectors
  skinLight:   '#F47676',
  skinMid:     '#CC9281',
  skinDark:    '#A1665E',
  hairDark:    '#3D2326',
  hairBrown:   '#543439',
  purple:      '#8456CC',
  purpleDark:  '#6F45BF',
  blueTeal:    '#3DA6C0',
  pinkLight:   '#FF8888',

  // Status
  success:  '#4CAF50',
  error:    '#E53935',
  warning:  '#FFC107',
  info:     '#2196F3',

  // Transparent
  transparent:        'transparent',
  overlayLight:       'rgba(255,255,255,0.7)',
  overlayDark:        'rgba(0,0,0,0.4)',
  primaryTransparent70: 'rgba(8, 126, 139, 0.7)',
  primaryTransparent80: 'rgba(8, 126, 139, 0.8)',
  blurOverlay:          'rgba(195, 195, 195, 0.3)',

} as const;

// ─── Semantic tokens — ما يُستخدم فعلياً في المكونات ────────────────────────

export const colors = {

  // ── Brand ──────────────────────────────────────────
  primary:        palette.teal800,      // #087E8B
  primaryDark:    palette.teal900,      // #0B3954
  primaryLight:   palette.teal600,      // #40DBD5
  accent:         palette.yellow,       // #FCCB40

  // ── Backgrounds ────────────────────────────────────
  background: {
    primary:    palette.cream,          // #F8F1F1  — كل الشاشات
    secondary:  palette.white,          // #FFFFFF  — cards, inputs
    tertiary:   palette.gray100,        // #F5F5F5
  },

  // ── Text ───────────────────────────────────────────
  text: {
    primary:    palette.dark800,        // #1B1B1B  — عناوين
    secondary:  palette.dark600,        // #303030  — مؤلف، subtitle
    tertiary:   palette.gray400,        // #9E9E9E  — placeholder
    inverse:    palette.white,          // على خلفية داكنة
    price:      palette.dark700,        // #1C1C1C  — الأسعار
    rating:     palette.dark900,        // #090D20  — رقم التقييم
    link:       palette.teal800,        // #087E8B
  },

  // ── Border ─────────────────────────────────────────
  border: {
    light:    palette.gray200,          // inputs, cards
    medium:   palette.gray300,
    focus:    palette.teal800,          // input في حالة focus
  },

  // ── Components ─────────────────────────────────────
  button: {
    primary:      palette.teal800,      // #087E8B
    primaryText:  palette.white,
    secondary:    palette.white,
    secondaryText: palette.teal800,
    disabled:     palette.gray300,
    disabledText: palette.gray500,
  },

  input: {
    background:   palette.white,
    border:       palette.gray200,
    borderFocus:  palette.teal800,
    placeholder:  palette.gray400,
    text:         palette.dark800,
  },

  // ── Bottom Navigation ───────────────────────────────
  nav: {
    background:   palette.white,
    active:       palette.teal800,      // #087E8B — الأيقونة النشطة
    inactive:     palette.dark600,      // #303030
    fab:          palette.white,        // زر + الوسطي
    fabBackground: palette.white,
    fabShadow:    palette.blurOverlay,
  },

  // ── Cards ───────────────────────────────────────────
  card: {
    background:   palette.white,
    priceBadge:   palette.white,
    priceText:    palette.dark700,
    bookmark:     palette.white,
    bookmarkIcon: palette.teal800,
  },

  // ── Rating ──────────────────────────────────────────
  rating: {
    star:         palette.yellow,       // #FCCB40
    starDark:     palette.yellowDark,   // #FAC025
    text:         palette.dark900,      // #090D20
  },

  // ── Splash circles ──────────────────────────────────
  splash: {
    circleOuter:  palette.primaryTransparent70,
    circleMiddle: palette.primaryTransparent80,
    circleInner:  palette.teal800,
  },

  // ── Onboarding mask ─────────────────────────────────
  onboarding: {
    mask:         palette.teal600,      // #40DBD5
  },

  // ── Status ──────────────────────────────────────────
  status: {
    success:  palette.success,
    error:    palette.error,
    warning:  palette.warning,
    info:     palette.info,
  },

} as const;

export type Colors = typeof colors;