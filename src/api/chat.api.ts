import API from './client';
import { ApiResponse } from './course.api';

export const fetchMessagesApi = async (chatId: string) => {
  const response = await API.get<ApiResponse<any[]>>(`/chats/${chatId}`);
  return response.data;
};

export const sendMessageApi = async (messageData: {
  chatId: string;
  text: string;
  senderId: string;
  senderType: 'user' | 'admin';
  userName: string;
}) => {
  const response = await API.post<ApiResponse<any>>('/chats', messageData);
  return response.data;
};
