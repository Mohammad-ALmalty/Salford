import { Schema, model, Document } from 'mongoose';

export interface IMessage extends Document {
  chatId: string; // firebaseUid
  text: string;
  senderId: string;
  senderType: 'user' | 'admin';
  createdAt: Date;
}

const MessageSchema = new Schema<IMessage>({
  chatId: { type: String, required: true, index: true },
  text: { type: String, required: true },
  senderId: { type: String, required: true },
  senderType: { type: String, enum: ['user', 'admin'], default: 'user' }
}, { timestamps: true });

export default model<IMessage>('Message', MessageSchema);
