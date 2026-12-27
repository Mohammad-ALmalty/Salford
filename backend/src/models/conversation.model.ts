import { Schema, model, Document } from 'mongoose';

export interface IConversation extends Document {
  userId: string;
  userName: string;
  lastMessage: string;
  lastMessageAt: Date;
}

const ConversationSchema = new Schema<IConversation>({
  userId: { type: String, required: true, unique: true, index: true },
  userName: { type: String, required: true },
  lastMessage: { type: String },
  lastMessageAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default model<IConversation>('Conversation', ConversationSchema);
