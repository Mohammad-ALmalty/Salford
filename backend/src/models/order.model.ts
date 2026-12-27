import { Schema, model, Document } from 'mongoose';

export interface IOrder extends Document {
  userId: string;
  userName: string;
  userEmail: string;
  courseId: string;
  courseName: string;
  amount: number;
  status: 'completed' | 'pending' | 'failed';
  date: string;
  planName?: string;
  paymentMethod: string;
}

const OrderSchema = new Schema<IOrder>({
  userId: { type: String, required: true },
  userName: { type: String, required: true },
  userEmail: { type: String, required: true },
  courseId: { type: String, required: true },
  courseName: { type: String, required: true },
  amount: { type: Number, required: true },
  status: { type: String, enum: ['completed', 'pending', 'failed'], default: 'completed' },
  date: { type: String, default: () => new Date().toLocaleString() },
  planName: { type: String },
  paymentMethod: { type: String, default: 'Credit Card' }
}, { timestamps: true });

export default model<IOrder>('Order', OrderSchema);
