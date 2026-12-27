export const AUTH_ROUTES = {
  ONBOARDING:    'Onboarding',
  LOGIN:         'Login',
  SIGN_UP:       'SignUp',
  SUBSCRIPTION:  'Subscription',
} as const;

// ─── Main Tab Stack ───────────────────────────────────────────────────────────

export const MAIN_ROUTES = {
  HOME:     'Home',
  SCHEDULE: 'Schedule',
  SAVED:    'Saved',
  PROFILE:  'Profile',
  COURSES:  'Courses',
} as const;

// ─── Nested / Modal Screens ───────────────────────────────────────────────────

export const STACK_ROUTES = {
  COURSE_DETAIL:    'CourseDetail',
  COURSE_PLAYER:    'CoursePlayer',
  INSTRUCTOR:       'Instructor',
  SEARCH_RESULTS:   'SearchResults',
  NOTIFICATIONS:    'Notifications',
  EDIT_PROFILE:     'EditProfile',
  CHANGE_PASSWORD:  'ChangePassword',
  SETTINGS:         'Settings',
  PAYMENT_METHOD:   'PaymentMethod',
  CHAT_ADMIN:       'ChatAdmin',
  HISTORY:          'History',
  CERTIFICATES:     'Certificates',
} as const;

// ─── Types ────────────────────────────────────────────────────────────────────

export type AuthRoute  = typeof AUTH_ROUTES[keyof typeof AUTH_ROUTES];
export type MainRoute  = typeof MAIN_ROUTES[keyof typeof MAIN_ROUTES];
export type StackRoute = typeof STACK_ROUTES[keyof typeof STACK_ROUTES];

// ParamList لكل navigator — تُستخدم مع TypeScript في كل شاشة
export type AuthStackParamList = {
  [AUTH_ROUTES.ONBOARDING]:    undefined;
  [AUTH_ROUTES.LOGIN]:         undefined;
  [AUTH_ROUTES.SIGN_UP]:       undefined;
};

export type MainTabParamList = {
  [MAIN_ROUTES.HOME]:     undefined;
  [MAIN_ROUTES.SCHEDULE]: undefined;
  [MAIN_ROUTES.SAVED]:    undefined;
  [MAIN_ROUTES.PROFILE]:  undefined;
  [MAIN_ROUTES.COURSES]:  undefined;
};

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  [STACK_ROUTES.COURSE_DETAIL]:   { courseId: string };
  [STACK_ROUTES.COURSE_PLAYER]:   { courseId: string };
  [STACK_ROUTES.INSTRUCTOR]:      { instructorName: string };
  [STACK_ROUTES.SEARCH_RESULTS]:  { query?: string; category?: string; sortBy?: 'rating' | 'popular' | 'newest' | 'price' };
  [STACK_ROUTES.NOTIFICATIONS]:   undefined;
  [STACK_ROUTES.EDIT_PROFILE]:    undefined;
  [STACK_ROUTES.CHANGE_PASSWORD]: undefined;
  [STACK_ROUTES.SETTINGS]:        undefined;
  [STACK_ROUTES.CHAT_ADMIN]:      undefined;
  [STACK_ROUTES.HISTORY]:         undefined;
  [STACK_ROUTES.CERTIFICATES]:    undefined;
  [STACK_ROUTES.PAYMENT_METHOD]:  { courseId: string; planId?: string };
  [AUTH_ROUTES.SUBSCRIPTION]:     { courseId: string };
};