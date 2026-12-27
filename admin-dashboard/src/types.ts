export type Screen = 'overview' | 'courses' | 'add-course' | 'edit-course' | 'users' | 'add-user' | 'edit-user' | 'categories' | 'orders' | 'notifications' | 'chat' | 'app-content';

export interface Message {
  id: string;
  senderId: string;
  text: string;
  createdAt: any;
}

export interface Chat {
  id: string; // userId
  userName: string;
  lastMessage: string;
  lastMessageAt: any;
  unreadCount?: number;
}

export interface Category {
  id: string;
  name: string;
  emoji: string;
  order: number;
  isActive: boolean;
}

export interface Section {
  id: string;
  week: string;
  title: string;
  duration?: string;
  videoUrl?: string;
}

export interface PlanFeature {
  id: string;
  title: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  image?: string;
  badgeText?: string;
}

export interface Course {
  id: string;
  title: string;
  author: string;
  category: string;
  description: string;
  price: number;
  isFree: boolean;
  isNewCourse: boolean;
  isTrending: boolean;
  isPopular: boolean;
  sections: Section[];
  enrolledCount?: number;
  chaptersCount: number;
  lessonsCount: number;
  duration: string;
  image: string;
  videoUrl: string;
  rating: number;
  reviewsCount: number;
  planDescription?: string;
  plans: PlanFeature[];
  createdAt?: any;
  updatedAt?: any;
  status: 'Published' | 'Draft' | 'Archived';
}

export interface User {
  id: string;
  displayName: string;
  email: string;
  uid: string;
  profileStatus: 'active' | 'pending' | 'frozen';
  hasSubscription: boolean;
  plan: string;
  purchasedCourses: string[];
  createdAt?: any;
  lastPurchaseDate?: any;
}

export interface Order {
  id: string;
  userName: string;
  courseName: string;
  createdAt: string;
  amount: number;
  planName?: string;
  status: 'completed' | 'pending' | 'failed';
  paymentMethod: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
}

export interface Stats {
  totalStudents: number;
  newStudents: number;
  totalCourses: number;
  unpublishedCourses: number;
  totalOrders: number;
  totalRevenue: number;
  monthlyRevenue: { label: string; revenue: number }[];
}

export interface AppConfig {
  brand: { name: string; tagline: string; logo: string };
  colors: { primary: string; primaryDark: string; accent: string; background: string };
  splash: { durationMs: number };
  onboarding: { title: string; highlight: string; subtitle: string; image: string; buttonLabel: string }[];
  auth: {
    loginTitle: string; loginSubtitle: string; signupTitle: string; signupSubtitle: string;
    showGoogle: boolean; showApple: boolean;
  };
  home: {
    greeting: string; heroLight: string; heroBold: string; searchPlaceholder: string;
    showTrending: boolean; trendingTitle: string; showPopular: boolean; popularTitle: string; sectionLimit: number;
  };
  subscription: { screenTitle: string; heading: string; buttonLabel: string };
  payment: {
    screenTitle: string; title: string; subtitle: string; buttonLabel: string;
    successMessage: string; successButton: string;
    methods: { id: string; label: string; enabled: boolean }[];
  };
}
