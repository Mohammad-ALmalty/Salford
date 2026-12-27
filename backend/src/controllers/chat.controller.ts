import { Request, Response } from 'express';
import Message from '../models/message.model';
import Conversation from '../models/conversation.model';

export const getMessages = async (req: Request, res: Response): Promise<void> => {
  try {
    const { chatId } = req.params;
    const messages = await Message.find({ chatId }).sort({ createdAt: 1 });
    res.status(200).json({ success: true, data: messages });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const sendMessage = async (req: Request, res: Response): Promise<void> => {
  try {
    const { chatId, text, senderId, senderType, userName } = req.body;

    // 1. حفظ الرسالة
    const message = await Message.create({ chatId, text, senderId, senderType });

    // 2. تحديث ملخص المحادثة (للأدمن)
    await Conversation.findOneAndUpdate(
      { userId: chatId },
      { userName, lastMessage: text, lastMessageAt: new Date() },
      { upsert: true }
    );

    //  Socket.io
    const io = req.app.get('io');
    io.to(chatId).emit('new_message', message);

    res.status(201).json({ success: true, data: message });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

/**
 (للوحة التحكم)
 */
export const getConversations = async (req: Request, res: Response): Promise<void> => {
  try {
    const conversations = await Conversation.find().sort({ lastMessageAt: -1 });
    res.status(200).json({ success: true, data: conversations });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
