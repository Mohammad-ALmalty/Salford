/**
 * المحتوى الافتراضي للتطبيق (مطابق لتصميم Figma).
 * أي قيمة يعدّلها الأدمن من الداشبورد تُحفظ في MongoDB وتُدمج فوق هذه القيم.
 */
export const APP_CONFIG_DEFAULTS = {
  brand: { name: 'SALFORD', tagline: 'Best Education For You', logo: '' },
  colors: {
    primary: '#087E8B',
    primaryDark: '#0B3954',
    accent: '#FAAD3B',
    background: '#F8F1F1',
  },
  splash: { durationMs: 2000 },
  onboarding: [
    {
      title: 'Welcome to',
      highlight: 'SALFORD',
      subtitle: 'Unlock the best IT courses for your career growth.',
      image: 'local:onboarding0',
      buttonLabel: 'Get Started',
    },
    {
      title: 'Explore a wide range of',
      highlight: 'IT Courses',
      subtitle: 'From coding to cybersecurity, we have it all!',
      image: 'local:onboarding1',
      buttonLabel: '',
    },
    {
      title: 'Learn on your own',
      highlight: 'Schedule',
      subtitle: 'Access courses on the go, anytime, from anywhere.',
      image: 'local:onboarding2',
      buttonLabel: '',
    },
    {
      title: 'Ready to dive into',
      highlight: 'Learning?',
      subtitle: 'Access courses on the go, anytime, from anywhere.',
      image: 'local:onboarding3',
      buttonLabel: 'Start Learning',
    },
  ],
  auth: {
    loginTitle: 'Login',
    loginSubtitle: 'Enter your details to log in',
    signupTitle: 'Sign up',
    signupSubtitle: 'Enter your details to Sign up',
    showGoogle: true,
    showApple: true,
  },
  home: {
    greeting: 'Hello',
    heroLight: 'Let’s Learn',
    heroBold: 'Something New',
    searchPlaceholder: 'Search Course',
    showTrending: true,
    trendingTitle: 'Trending Courses',
    showPopular: true,
    popularTitle: 'Popular Courses',
    sectionLimit: 10,
  },
  subscription: {
    screenTitle: 'Subscription Plans',
    heading: 'Choose The Right Plan For Your Learning Journey.',
    buttonLabel: 'Subscribe Now',
  },
  payment: {
    screenTitle: 'Payment Method',
    title: 'Add Payment Method',
    subtitle: 'Provide Your Payment Method Details Below',
    buttonLabel: 'Proceed to Payment',
    successMessage: 'Your Subscription Is Successful! Enjoy Unlimited Access.',
    successButton: 'Go to Courses',
    methods: [
      { id: 'visa', label: 'Visa', enabled: true },
      { id: 'paypal', label: 'PayPal', enabled: true },
      { id: 'gpay', label: 'Google Pay', enabled: true },
    ],
  },
};

export type AppConfigContent = typeof APP_CONFIG_DEFAULTS;

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/** يدمج القيم المحفوظة فوق الافتراضية، ويتجاهل أي مفتاح أو نوع غير معروف */
export const mergeConfig = <T>(base: T, override: unknown): T => {
  if (Array.isArray(base)) return (Array.isArray(override) ? override : base) as T;
  if (!isPlainObject(base)) {
    return (typeof override === typeof base ? override : base) as T;
  }
  if (!isPlainObject(override)) return base;
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(base)) out[key] = mergeConfig(base[key], override[key]);
  return out as T;
};
