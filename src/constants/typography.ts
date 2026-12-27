export const fontFamilies = {
  clashDisplay: {
    regular: 'ClashDisplay-Regular',
    medium: 'ClashDisplay-Medium',
    semibold: 'ClashDisplay-Semibold',
    bold: 'ClashDisplay-Bold',
  },
  montserrat: {
    regular: 'Montserrat-Regular',
    medium: 'Montserrat-Medium',
    semibold: 'Montserrat-SemiBold',
    bold: 'Montserrat-Bold',
  },
  roboto: {
    regular: 'Montserrat-Regular',
    medium: 'Montserrat-Medium',
    bold: 'Montserrat-Bold',
  },
};

export const fontSizes = {
  xs: 10,
  sm: 12,
  md: 14,
  lg: 16,
  xl: 18,
  xxl: 22,
  xxxl: 28,
  display: 32,
};

export const lineHeights = {
  tight: 1.2,   // 120% — كما في Figma للعناوين
  normal: 1.4,
  relaxed: 1.6,
};

export const letterSpacings = {
  tight: -0.5,
  normal: 0,
  wide: 0.02,   // 0.02em — كما في Figma
  wider: 0.5,
};

export const typography = {

  // ─── Clash Display ───────────────────────────────

  h1: {
    fontFamily: fontFamilies.clashDisplay.bold,
    fontSize: fontSizes.display,
    lineHeight: fontSizes.display * lineHeights.tight,
    letterSpacing: letterSpacings.wide,
  },

  h2: {
    fontFamily: fontFamilies.clashDisplay.semibold,
    fontSize: fontSizes.xxxl,
    lineHeight: fontSizes.xxxl * lineHeights.tight,
    letterSpacing: letterSpacings.wide,
  },

  h3: {
    fontFamily: fontFamilies.clashDisplay.semibold,
    fontSize: fontSizes.xxl,
    lineHeight: fontSizes.xxl * lineHeights.tight,
    letterSpacing: letterSpacings.wide,
    textTransform: 'capitalize' as const,
  },

  h4: {
    fontFamily: fontFamilies.clashDisplay.medium,
    fontSize: fontSizes.xl,
    lineHeight: fontSizes.xl * lineHeights.tight,
    letterSpacing: letterSpacings.wide,
    textTransform: 'capitalize' as const,
  },

  // ─── Course card title (من Figma مباشرة) ─────────

  courseTitle: {
    fontFamily: fontFamilies.clashDisplay.semibold,
    fontSize: fontSizes.xl,       // 18px
    lineHeight: fontSizes.xl * lineHeights.tight,
    letterSpacing: letterSpacings.wide,
    textTransform: 'capitalize' as const,
  },

  courseAuthor: {
    fontFamily: fontFamilies.clashDisplay.regular,
    fontSize: fontSizes.sm,       // 12px
    lineHeight: fontSizes.sm * lineHeights.tight,
    letterSpacing: letterSpacings.wide,
    textTransform: 'capitalize' as const,
  },

  // ─── Montserrat ───────────────────────────────────

  price: {
    fontFamily: fontFamilies.montserrat.bold,
    fontSize: fontSizes.sm,       // 12px — من Figma
    lineHeight: fontSizes.sm,
  },

  priceLarge: {
    fontFamily: fontFamilies.montserrat.bold,
    fontSize: fontSizes.xl,
    lineHeight: fontSizes.xl,
  },

  buttonLabel: {
    fontFamily: fontFamilies.montserrat.semibold,
    fontSize: fontSizes.md,
    lineHeight: fontSizes.md * lineHeights.normal,
    letterSpacing: letterSpacings.wider,
  },

  // ─── Roboto ───────────────────────────────────────

  body: {
    fontFamily: fontFamilies.roboto.regular,
    fontSize: fontSizes.md,       // 14px
    lineHeight: fontSizes.md * lineHeights.relaxed,
  },

  bodySmall: {
    fontFamily: fontFamilies.roboto.regular,
    fontSize: fontSizes.sm,       // 12px
    lineHeight: fontSizes.sm * lineHeights.relaxed,
  },

  rating: {
    fontFamily: fontFamilies.roboto.bold,
    fontSize: fontSizes.sm,       // 12px — من Figma (4.2)
    lineHeight: fontSizes.sm,
  },

  caption: {
    fontFamily: fontFamilies.roboto.regular,
    fontSize: fontSizes.xs,
    lineHeight: fontSizes.xs * lineHeights.normal,
  },

  // ─── Navigation ──────────────────────────────────

  navLabel: {
    fontFamily: fontFamilies.roboto.medium,
    fontSize: fontSizes.xs,
    lineHeight: fontSizes.xs * lineHeights.normal,
  },
};