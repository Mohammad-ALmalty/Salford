import { Schema, model, Document, Types } from 'mongoose';

export interface ICourseProgress {
  courseId: string;
  completedLessons: string[];
  updatedAt: Date;
}

export interface IUser extends Document {
  firebaseUid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  phone?: string;
  plan: string;
  profileStatus: 'active' | 'pending' | 'frozen';
  hasSubscription: boolean;
  purchasedCourses: Types.ObjectId[];
  bookmarkedCourses: Types.ObjectId[];
  progress: ICourseProgress[];
  readNotifications: string[];
  preferences: { push: boolean; email: boolean };
  fcmToken?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProgressSchema = new Schema<ICourseProgress>({
  courseId: { type: String, required: true },
  completedLessons: [{ type: String }],
  updatedAt: { type: Date, default: Date.now }
}, { _id: false });

const UserSchema = new Schema<IUser>({
  firebaseUid: { type: String, required: true, unique: true, index: true },
  email: { type: String, lowercase: true, default: '' },
  displayName: { type: String },
  photoURL: { type: String },
  phone: { type: String },
  plan: { type: String, default: 'Free' },
  profileStatus: { type: String, enum: ['active', 'pending', 'frozen'], default: 'active' },
  hasSubscription: { type: Boolean, default: false },
  purchasedCourses: [{ type: Schema.Types.ObjectId, ref: 'Course' }],
  bookmarkedCourses: [{ type: Schema.Types.ObjectId, ref: 'Course' }],
  progress: [ProgressSchema],
  readNotifications: [{ type: String }],
  preferences: {
    push: { type: Boolean, default: true },
    email: { type: Boolean, default: false }
  },
  fcmToken: { type: String }
}, { timestamps: true });

export default model<IUser>('User', UserSchema);
