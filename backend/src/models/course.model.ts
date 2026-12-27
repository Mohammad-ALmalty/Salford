import { Schema, model, Document } from 'mongoose';
/**
 * 1. TypeScript Interfaces
 */
interface IPlan {
  id: string;
  title: string;
  description: string;
  price: string;
  period: string;
  features: string[];
  image?: string;
  badgeText?: string;
}
interface ISection {
  id?: string;
  week: string;
  title: string;
  duration?: string;
  videoUrl?: string; // فيديو خاص بالدرس، وإلا يُستخدم فيديو الكورس
}
export interface ICourse extends Document {
  title: string;
  author: string;
  price: number;
  rating: number;
  reviewsCount: number;
  image: string;
  category: string;
  isFree: boolean;
  isNewCourse: boolean;
  description: string;
  lessonsCount: number;
  chaptersCount: number;
  duration: string;
  plans: IPlan[];
  videoUrl: string;
  sections: ISection[];
  planDescription?: string;
  status: 'Published' | 'Draft' | 'Archived';
  isTrending: boolean;
  isPopular: boolean;
  createdAt: Date;
  updatedAt: Date;
}
/**
 * 2. Mongoose Schema
 */
const PlanSchema = new Schema<IPlan>({
  id: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  price: { type: String, required: true },
  period: { type: String, required: true },
  features: [{ type: String }],
  image: { type: String },
  badgeText: { type: String }
}, { _id: false });
const SectionSchema = new Schema<ISection>({
  id: { type: String },
  week: { type: String, default: '' },
  title: { type: String, required: true },
  duration: { type: String },
  videoUrl: { type: String }
}, { _id: false });
const CourseSchema = new Schema<ICourse>({
  title: { 
    type: String, 
    required: [true, 'Course title is required'],
    trim: true,
    index: true 
  },
  author: { 
    type: String, 
    required: [true, 'Author name is required'],
    index: true 
  },
  price: { 
    type: Number, 
    required: true, 
    default: 0 
  },
  rating: { 
    type: Number, 
    default: 0,
    min: 0,
    max: 5 
  },
  reviewsCount: { 
    type: Number, 
    default: 0 
  },
  image: { 
    type: String, 
    required: true 
  },
  category: { 
    type: String, 
    required: true,
    lowercase: true,
    index: true 
  },
  isFree: { 
    type: Boolean, 
    default: false 
  },
  isNewCourse: { 
    type: Boolean, 
    default: true 
  },
  description: { 
    type: String, 
    required: true 
  },
  lessonsCount: { 
    type: Number, 
    required: true 
  },
  chaptersCount: { 
    type: Number, 
    required: true 
  },
  duration: { 
    type: String, 
    required: true 
  },
  plans: [PlanSchema],
  videoUrl: { 
    type: String, 
    required: true 
  },
  sections: [SectionSchema],
  planDescription: { type: String },
  status: {
    type: String,
    enum: ['Published', 'Draft', 'Archived'],
    default: 'Published'
  },
  isTrending: { type: Boolean, default: false },
  isPopular: { type: Boolean, default: false }
}, {
  timestamps: true // 3. Timestamps enabled
});
/**
 * 3. Indexes for performance
 */
CourseSchema.index({ category: 1, price: 1 });
CourseSchema.index({ title: 'text', description: 'text' }); // For search
/**
 * 4. Export Model
 */
const Course = model<ICourse>('Course', CourseSchema);
export default Course;