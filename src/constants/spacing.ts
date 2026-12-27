import { Dimensions, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');

// ─── Base scale — مبني على عرض شاشة Figma (390px) ──────────────────────────

const BASE_WIDTH  = 390;
const BASE_HEIGHT = 844;

export const scaleW = (size: number) => (width  / BASE_WIDTH)  * size;
export const scaleH = (size: number) => (height / BASE_HEIGHT) * size;

// ─── Spacing scale ────────────────────────────────────────────────────────────

export const spacing = {
  xs:   4,
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  xxl:  24,
  xxxl: 32,
  huge: 40,
} as const;

// ─── Screen padding — من Figma ────────────────────────────────────────────────

export const screen = {
  paddingHorizontal: 20,   // الهامش الجانبي الموحد في كل الشاشات
  paddingVertical:   24,
  width,
  height,
} as const;

// ─── Component-specific spacing — مأخوذة من Figma مباشرة ────────────────────

export const layout = {

  // Header / Top Bar
  headerHeight:        90,
  headerPaddingTop:    Platform.OS === 'ios' ? 54 : 34,  // status bar

  // Bottom Navigation Bar — من Figma (y: 670–844)
  bottomNavHeight:     84,
  bottomNavPaddingBottom: Platform.OS === 'ios' ? 28 : 12,

  // FAB (الزر الوسطي في Footer) — من Figma (84px)
  fabSize:             84,
  fabIconSize:         34,

  // Nav items — من Figma (Ellipse 25343: 62px)
  navItemSize:         62,
  navIconSize:         24,

  // Cards
  cardBorderRadius:    30,   // من Figma: border-radius: 30px
  cardImageHeight:     201,  // من Figma: height: 201px
  cardWidth:           202,  // من Figma: width: 202px

  // Buttons
  buttonHeight:        52,
  buttonBorderRadius:  30,   // من Figma: border-radius: 30px
  buttonPaddingH:      16,
  buttonPaddingV:      8,

  // Input fields
  inputHeight:         52,
  inputBorderRadius:   12,
  inputPaddingH:       16,

  // Price badge — من Figma (Frame 1410117082)
  priceBadgeHeight:    31,
  priceBadgePaddingH:  16,
  priceBadgePaddingV:  8,
  priceBadgeRadius:    30,

  // Bookmark button (Ellipse 25338: 40px)
  bookmarkSize:        40,
  bookmarkIconSize:    20,

  // Search bar
  searchBarHeight:     48,
  searchBarRadius:     24,

  // Avatar / Profile pic
  avatarSm:            32,
  avatarMd:            48,
  avatarLg:            84,

  // Onboarding image
  onboardingImageW:    355,
  onboardingImageH:    431,
  onboardingRadius:    32,   // من Figma: border-radius: 32px

  // Splash circles — من Figma (Ellipse 25335/36/37)
  splashCircleOuter:   482,
  splashCircleMiddle:  402,
  splashCircleInner:   302,

} as const;

// ─── Border radius scale ──────────────────────────────────────────────────────

export const radius = {
  xs:   4,
  sm:   8,
  md:   12,
  lg:   16,
  xl:   24,
  xxl:  30,    // buttons, badges, cards
  full: 9999,  // circles
} as const;

// ─── Shadows ──────────────────────────────────────────────────────────────────

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.10,
    shadowRadius: 16,
    elevation: 8,
  },
} as const;