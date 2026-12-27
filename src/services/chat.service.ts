import { fetchMessagesApi, sendMessageApi } from '../api/chat.api';
import { getSocket } from './realtime.service';

export interface ChatMessage {
  id: string;
  text: string;
  senderId: string;
  senderType: 'user' | 'admin';
  createdAt: Date;
  userName?: string;
}

export const chatService = {
  /**
   * جلب الرسائل السابقة وبدء الاستماع للرسائل الجديدة
   */
  getMessages: async (userId: string, callback: (messages: ChatMessage[]) => void) => {
    try {
      // REST API initialization
      const response = await fetchMessagesApi(userId);
      let allMessages: ChatMessage[] = [];
      
      if (response.success && Array.isArray(response.data)) {
        allMessages = response.data.map((m: any) => ({
          ...m,
          id: m._id || m.id,
          createdAt: new Date(m.createdAt)
        }));
        callback(allMessages);
      }

      // الاتصال مشترك، والانضمام لغرفة المستخدم يتم في AuthContext
      const socket = getSocket();
      const handler = (msg: any) => {
        const newMessage: ChatMessage = {
          ...msg,
          id: msg._id || msg.id,
          createdAt: new Date(msg.createdAt)
        };

        allMessages = [...allMessages, newMessage];
        callback(allMessages);
      };
      socket.on('new_message', handler);

      return () => {
        socket.off('new_message', handler);
      };
    } catch (error) {
      console.warn('Error in chatService.getMessages:', error);
      throw error;
    }
  },

  sendMessage: async (userId: string, userName: string, text: string, senderType: 'user' | 'admin' = 'user') => {
    try {
      const response = await sendMessageApi({
        chatId: userId,
        text,
        senderId: userId,
        senderType,
        userName
      });
      
      if (!response.success) throw new Error('Failed to send message');

      return response.data;
    } catch (error) {
      console.error('Error in chatService.sendMessage:', error);
      throw error;
    }
  }
};
