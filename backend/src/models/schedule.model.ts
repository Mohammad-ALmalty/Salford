import { Schema, model, Document } from 'mongoose';

export interface ISchedule extends Document {
  firebaseUid: string;
  courseId: string;
  title: string;
  date: string; // ISO string
  duration: number; // minutes
  completed: boolean;
  instructor?: string;
  category?: string;
  createdAt: Date;
}

const ScheduleSchema = new Schema<ISchedule>({
  firebaseUid: { type: String, required: true, index: true },
  courseId: { type: String, required: true },
  title: { type: String, required: true },
  date: { type: String, required: true },
  duration: { type: Number, default: 30 },
  completed: { type: Boolean, default: false },
  instructor: { type: String },
  category: { type: String }
}, { timestamps: true });

export default model<ISchedule>('Schedule', ScheduleSchema);
