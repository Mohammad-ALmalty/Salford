import React, { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { Card, Button } from '../components/common/UI';
import { Chat, Message, User } from '../types';
import { apiService } from '../services/apiService';
import { User as FirebaseUser } from 'firebase/auth';

interface ChatScreenProps {
  mergedUsers: User[];
  chats: Chat[];
  chatMessages: Message[];
  setChatMessages: React.Dispatch<React.SetStateAction<Message[]>>;
  activeChatId: string | null;
  currentUser: FirebaseUser | null;
  setActiveChatId: (id: string | null) => void;
  handleLogin: () => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({ 
  mergedUsers, 
  chats, 
  chatMessages, 
  setChatMessages,
  activeChatId, 
  currentUser,
  setActiveChatId,
  handleLogin
}) => {
  const [messageText, setMessageText] = useState('');

  const sortedUsers = [...mergedUsers].sort((a, b) => {
    const chatA = chats.find(c => c.id === a.id || (c as any).userId === a.id);
    const chatB = chats.find(c => c.id === b.id || (c as any).userId === b.id);
    
    if (chatA && chatB) {
      const timeA = new Date(chatA.lastMessageAt || 0).getTime();
      const timeB = new Date(chatB.lastMessageAt || 0).getTime();
      return timeB - timeA;
    }
    if (chatA) return -1;
    if (chatB) return 1;
    return (a.displayName || 'User').localeCompare(b.displayName || 'User');
  });

  const selectedUser = sortedUsers.find(u => u.id === activeChatId);
  const activeChatDoc = chats.find(c => c.id === activeChatId || (c as any).userId === activeChatId);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !activeChatId || !selectedUser) return;
    
    const textToSend = messageText.trim();
    setMessageText('');

    // Optimistically update UI
    const tempMsg: Message = {
      id: Date.now().toString(),
      senderId: 'admin',
      text: textToSend,
      createdAt: new Date().toISOString()
    };
    setChatMessages(prev => [...prev, tempMsg]);

    await apiService.sendMessage(activeChatId, selectedUser.displayName, textToSend);
  };

  return (
    <Card className="h-[calc(100vh-120px)] flex overflow-hidden">
      {/* Users List */}
      <div className="w-80 border-r border-[#E2E8F0] flex flex-col bg-slate-50/50">
        <div className="p-4 border-b border-[#E2E8F0] bg-white text-left">
          <h2 className="font-bold text-[#0F172A]">Direct Messages</h2>
          <p className="text-xs text-[#64748B]">Recent conversations first</p>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 space-y-1">
          {sortedUsers.map((user) => {
            const chat = chats.find(c => c.id === user.id || (c as any).userId === user.id);
            const hasChat = !!chat;
            
            return (
              <button
                key={user.id}
                onClick={() => setActiveChatId(user.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all relative group ${
                  activeChatId === user.id 
                    ? 'bg-white shadow-sm border border-[#E2E8F0] text-[#3B82F6]' 
                    : 'text-[#64748B] hover:bg-white/60'
                }`}
              >
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${
                  activeChatId === user.id 
                    ? 'bg-[#EFF6FF] text-[#3B82F6]' 
                    : 'bg-[#F1F5F9]'
                }`}>
                  {(user.displayName || '?')[0]}
                </div>
                <div className="flex-1 text-left overflow-hidden pr-2">
                  <div className="flex items-center justify-between mb-0.5">
                    <div className={`text-sm truncate ${activeChatId === user.id ? 'font-bold text-[#3B82F6]' : (hasChat ? 'font-bold text-[#0F172A]' : 'font-medium')}`}>
                      {user.displayName || 'Default User'}
                    </div>
                    {hasChat && chat.lastMessageAt && (
                      <div className="text-[10px] text-[#94A3B8] tabular-nums shrink-0">
                        {new Date(chat.lastMessageAt).toLocaleDateString([], { month: 'numeric', day: 'numeric' })}
                      </div>
                    )}
                  </div>
                  <div className={`text-xs truncate ${activeChatId === user.id ? 'text-[#3B82F6]/70' : (hasChat ? 'text-[#64748B]' : 'text-slate-400 italic')}`}>
                    {chat ? chat.lastMessage : 'No messages yet'}
                  </div>
                </div>
                {hasChat && (
                  <div className={`w-2 h-2 rounded-full shrink-0 ${
                    activeChatId === user.id ? 'bg-[#3B82F6] shadow-[0_0_8px_rgba(59,130,246,0.5)]' : 'bg-blue-400/40 group-hover:bg-blue-400'
                  }`} />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white">
        {activeChatId && selectedUser ? (
          <>
            <div className="p-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] flex items-center justify-center text-[#3B82F6] font-bold">
                  {(selectedUser.displayName || '?')[0]}
                </div>
                <div className="text-left">
                  <h3 className="font-bold text-[#0F172A] leading-tight">{selectedUser.displayName || 'Default User'}</h3>
                  <p className="text-xs text-emerald-500 font-medium flex items-center gap-1">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full"></span> Online
                  </p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar bg-slate-50/30">
              {chatMessages.map((msg) => {
                const isAdminMsg = (msg as any).senderType === 'admin' || msg.senderId === 'admin';
                const isMe = isAdminMsg;
                
                return (
                  <div 
                    key={msg.id} 
                    className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[70%] p-3 rounded-2xl text-sm shadow-sm ${
                      isMe 
                        ? 'bg-[#0F172A] text-white rounded-tr-none' 
                        : 'bg-white text-[#1E293B] border border-[#E2E8F0] rounded-tl-none'
                    }`}>
                    <div>{msg.text}</div>
                    <div className={`text-[10px] mt-1 opacity-50 ${isMe ? 'text-right' : 'text-left'}`}>
                      {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                    </div>
                  </div>
                </div>
              );
            })}
              {chatMessages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-center space-y-2 opacity-40">
                  <MessageSquare className="w-12 h-12" />
                  <p className="font-medium">Start a conversation with {selectedUser.displayName}</p>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-[#E2E8F0] bg-white">
              {currentUser ? (
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input
                    type="text"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-3 bg-slate-100 border-none rounded-xl focus:ring-2 focus:ring-blue-500 transition-all text-sm"
                  />
                  <Button type="submit" disabled={!messageText.trim()} className="h-auto px-4 py-3 rounded-xl bg-[#0F172A]">
                    <Send className="w-4 h-4" />
                  </Button>
                </form>
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center justify-between">
                  <p className="text-sm text-slate-500 font-medium">Please sign in to send messages.</p>
                  <Button onClick={handleLogin} className="h-9 px-4 text-xs">Sign In</Button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-10 space-y-4 bg-slate-50/30">
            <div className="w-20 h-20 bg-white rounded-3xl shadow-xl shadow-slate-200/50 flex items-center justify-center text-slate-300">
              <MessageSquare className="w-10 h-10" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#0F172A]">Select a User</h3>
              <p className="text-[#64748B] max-w-xs mx-auto">Choose a user from the list on the left to start a real-time conversation.</p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default ChatScreen;
