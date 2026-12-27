import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Course from '../models/course.model';
import connectDB from '../config/db';
dotenv.config();
const DEFAULT_PLANS = [
  {
    id: 'basic',
    title: 'Basic Plan',
    description: 'Unlock Essential Courses And Features.',
    price: '$9.99',
    period: 'Monthly',
    features: ['Access To All Courses', 'Basic Support'],
  },
  {
    id: 'pro',
    title: 'Pro Plan',
    description: 'Get Certificates And Offline Access.',
    price: '$19.99',
    period: 'Monthly',
    features: ['Access To All Courses', 'Certification On Completion', 'Offline Access'],
  },
  {
    id: 'premium',
    title: 'Premium Plan',
    description: 'Exclusive Content And VIP Support.',
    price: '$29.99',
    period: 'Monthly',
    features: [
      'Access To All Courses',
      'Certification On Completion',
      'Offline Access',
      'Premium Support',
      'Access To Exclusive Content'
    ],
  },
];
const SAMPLE_COURSES = [
  {
    title: 'Modern UI/UX Design Fundamentals',
    author: 'Sarah Johnson',
    price: 49.99,
    rating: 4.8,
    reviewsCount: 1250,
    image: 'https://images.unsplash.com/photo-1586717791821-3f44a563de4c?q=80&w=500&auto=format&fit=crop',
    category: 'design',
    isFree: false,
    isNewCourse: true,
    description: 'Learn the core principles of UI/UX design from scratch.',
    lessonsCount: 24,
    chaptersCount: 12,
    duration: '12h 30m',
    plans: DEFAULT_PLANS,
    videoUrl: 'local:videos1',
    sections: [
      { week: 'Week 1-2:', title: 'Introduction to UI/UX Design' },
      { week: 'Week 3-4:', title: 'User Research and analysis' },
      { week: 'Week 5-6:', title: 'Visual Design Principles' },
    ]
  },
  {
    title: 'React Native for Absolute Beginners',
    author: 'David Chen',
    price: 0,
    rating: 4.9,
    reviewsCount: 2100,
    image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=500&auto=format&fit=crop',
    category: 'development',
    isFree: true,
    isNewCourse: false,
    description: 'Build cross-platform mobile apps with React Native.',
    lessonsCount: 45,
    chaptersCount: 15,
    duration: '18h 45m',
    plans: DEFAULT_PLANS,
    videoUrl: 'local:videos2',
    sections: [
      { week: 'Week 1:', title: 'Setup and Fundamentals' },
      { week: 'Week 2:', title: 'Navigation and Routing' },
      { week: 'Week 3:', title: 'State Management' },
    ]
  },
  {
    title: 'Advanced UX Research Methods',
    author: 'Dr. Michael Brown',
    price: 89.99,
    rating: 4.7,
    reviewsCount: 850,
    image: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?q=80&w=500&auto=format&fit=crop',
    category: 'ux',
    isFree: false,
    isNewCourse: false,
    description: 'Master qualitative and quantitative research techniques.',
    lessonsCount: 32,
    chaptersCount: 10,
    duration: '15h 20m',
    plans: DEFAULT_PLANS,
    videoUrl: 'local:videos3',
    sections: [
      { week: 'Week 1-2:', title: 'Research Frameworks' },
      { week: 'Week 3-4:', title: 'Usability Testing' },
    ]
  },
  {
    title: 'Digital Marketing Masterclass 2024',
    author: 'Emily White',
    price: 29.99,
    rating: 4.6,
    reviewsCount: 3400,
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=500&auto=format&fit=crop',
    category: 'marketing',
    isFree: false,
    isNewCourse: true,
    description: 'Social media, SEO, and email marketing strategies.',
    lessonsCount: 60,
    chaptersCount: 20,
    duration: '22h 10m',
    plans: DEFAULT_PLANS,
    videoUrl: 'local:videos4',
    sections: [
      { week: 'Week 1:', title: 'Market Analysis' },
      { week: 'Week 2:', title: 'SEO Strategies' },
    ]
  },
  {
    title: 'Business Strategy for Entreprenuers',
    author: 'Robert Kiyosaki',
    price: 59.99,
    rating: 4.5,
    reviewsCount: 1800,
    image: 'https://images.unsplash.com/photo-1454165833762-d28f2c275940?q=80&w=500&auto=format&fit=crop',
    category: 'business',
    isFree: false,
    isNewCourse: false,
    description: 'Scale your business with proven strategic moves.',
    lessonsCount: 28,
    chaptersCount: 8,
    duration: '10h 00m',
    plans: DEFAULT_PLANS,
    videoUrl: 'local:videos5',
    sections: [
      { week: 'Week 1:', title: 'Business Models' },
      { week: 'Week 2:', title: 'Scaling Strategies' },
    ]
  },
  {
    title: 'Fullstack Web Development with Node.js',
    author: 'Alex River',
    price: 0,
    rating: 4.8,
    reviewsCount: 950,
    image: 'https://images.unsplash.com/photo-1587620962725-abab7fe55159?q=80&w=500&auto=format&fit=crop',
    category: 'development',
    isFree: true,
    isNewCourse: true,
    description: 'Learn the MERN stack and deploy your projects.',
    lessonsCount: 55,
    chaptersCount: 18,
    duration: '25h 00m',
    plans: DEFAULT_PLANS,
    videoUrl: 'local:videos6',
    sections: [
      { week: 'Week 1-3:', title: 'Node.js Core' },
      { week: 'Week 4-6:', title: 'MongoDB & Express' },
    ]
  },
  {
    title: 'AI & Machine Learning Foundations',
    author: 'Dr. Angela Yu',
    price: 39.99,
    rating: 4.9,
    reviewsCount: 1560,
    image: 'local:itman',
    category: 'AI',
    isFree: false,
    isNewCourse: true,
    description: 'Introduction to Artificial Intelligence.',
    lessonsCount: 40,
    chaptersCount: 12,
    duration: '20h 15m',
    plans: DEFAULT_PLANS,
    videoUrl: 'local:videos7',
    sections: [
      { week: 'Week 1-2:', title: 'Intro to ML' },
      { week: 'Week 3-4:', title: 'Neural Networks' },
    ]
  },
  {
    title: 'Advanced Web Design Patterns',
    author: 'Marco Rossi',
    price: 0,
    rating: 4.7,
    reviewsCount: 920,
    image: 'local:man',
    category: 'design',
    isFree: true,
    isNewCourse: false,
    description: 'Master CSS Grid and Flexbox layouts.',
    lessonsCount: 15,
    chaptersCount: 5,
    duration: '8h 45m',
    plans: DEFAULT_PLANS,
    videoUrl: 'local:videos1',
    sections: [
      { week: 'Week 1:', title: 'CSS Grid Masterclass' },
    ]
  },
  {
    title: 'Video Production Masterclass',
    author: 'Kevin Stratvert',
    price: 45.00,
    rating: 4.8,
    reviewsCount: 2100,
    image: 'local:itman',
    category: 'video',
    isFree: false,
    isNewCourse: true,
    description: 'How to film and edit professional videos.',
    lessonsCount: 30,
    chaptersCount: 10,
    duration: '14h 00m',
    plans: DEFAULT_PLANS,
    videoUrl: 'local:videos2',
    sections: []
  },
  {
    title: 'Cyber Security Essentials',
    author: 'John Smith',
    price: 99.99,
    rating: 4.9,
    reviewsCount: 5000,
    image: 'local:itman',
    category: 'security',
    isFree: false,
    isNewCourse: false,
    description: 'Protect your data and networks.',
    lessonsCount: 75,
    chaptersCount: 20,
    duration: '45h 30m',
    plans: DEFAULT_PLANS,
    videoUrl: 'local:videos3',
    sections: []
  },
  {
    title: 'Creative Illustration Workshop',
    author: 'Lindsay Marsh',
    price: 24.99,
    rating: 4.6,
    reviewsCount: 1100,
    image: 'local:man',
    category: 'creative',
    isFree: false,
    isNewCourse: false,
    description: 'Digital illustration techniques.',
    lessonsCount: 22,
    chaptersCount: 7,
    duration: '10h 20m',
    plans: DEFAULT_PLANS,
    videoUrl: 'local:videos4',
    sections: []
  },
  {
    title: 'YouTube Marketing Growth',
    author: 'Gary Vaynerchuk',
    price: 0,
    rating: 4.7,
    reviewsCount: 3200,
    image: 'local:video',
    category: 'marketing',
    isFree: true,
    isNewCourse: true,
    description: 'Grow your channel from zero to hero.',
    lessonsCount: 18,
    chaptersCount: 6,
    duration: '6h 50m',
    plans: DEFAULT_PLANS,
    videoUrl: 'local:videos5',
    sections: []
  }
];
const seedData = async () => {
  try {
    await connectDB();
    
    // مسح البيانات القديمة لتجنب التكرار
    await Course.deleteMany({});
    console.log('🗑️ Old courses deleted');
    // إدخال البيانات الجديدة
    await Course.insertMany(SAMPLE_COURSES);
    console.log('✅ 12 Courses seeded successfully to MongoDB');
    process.exit();
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};
seedData();