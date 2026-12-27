import { Schema, model, Document } from 'mongoose';

export interface INotification extends Document {
  title: string;
  message: string;
  type?: string;
  isGeneral: boolean;
  targetUserId?: string; // إذا كان التنبيه لشخص محدد
  createdAt: Date;
}

const NotificationSchema = new Schema<INotification>({
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, default: 'general' },
  isGeneral: { type: Boolean, default: true },
  targetUserId: { type: String, index: true }
}, { timestamps: true });

export default model<INotification>('Notification', NotificationSchema);
