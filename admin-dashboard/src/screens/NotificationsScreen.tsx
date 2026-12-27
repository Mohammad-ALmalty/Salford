import React, { useState } from 'react';
import { Bell, CheckCircle2, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, Button, Input } from '../components/common/UI';
import { Notification } from '../types';
import { apiService } from '../services/apiService';
import { errorMessage } from '../api/client';

interface NotificationsScreenProps {
  refresh: () => Promise<void>;
  notifications: Notification[];
}

export const NotificationsScreen: React.FC<NotificationsScreenProps> = ({ refresh, notifications }) => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  const sendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    const newNotif = {
      title,
      message,
      isGeneral: true
    };
    try {
      await apiService.sendNotification(newNotif);
      await refresh();
    } catch (error) {
      alert(errorMessage(error));
      return;
    }
    setTitle('');
    setMessage('');
    setSuccess(true);
    setTimeout(() => setSuccess(false), 2000);
  };

  const removeNotification = async (id: string) => {
    if (!confirm('Delete this notification for all users?')) return;
    try {
      await apiService.deleteNotification(id);
      await refresh();
    } catch (error) {
      alert(errorMessage(error));
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-left">
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Push Notifications</h1>
        <p className="text-[#64748B]">Send direct alerts to all platform users.</p>
      </div>

      <Card className="p-8 space-y-6">
        <form onSubmit={sendNotification} className="space-y-6">
          <Input label="Notification Title" value={title} onChange={(e: any) => setTitle(e.target.value)} required placeholder="e.g. System Update" />
          <div className="space-y-1.5 text-left">
            <label className="text-sm font-semibold text-[#64748B] uppercase tracking-wider">Message Body</label>
            <textarea 
              className="w-full px-4 py-2.5 bg-[#F1F5F9]/50 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6] transition-all text-[#1E293B] min-h-[120px]"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              placeholder="What would you like to tell your users?"
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AnimatePresence>
                {success && (
                  <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="text-green-600 text-sm font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Sent successfully!
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <Button type="submit" className="px-8">
              <Bell className="w-4 h-4" /> Send to All Users
            </Button>
          </div>
        </form>
      </Card>

      <div className="space-y-4">
        <h3 className="text-lg font-bold text-left">Notification History</h3>
        <div className="space-y-4">
          {notifications.map((n) => (
            <Card key={n.id} className="p-6 text-left">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-bold text-[#0F172A]">{n.title}</h4>
                <span className="flex items-center gap-3 text-xs font-bold text-[#64748B] tabular-nums">
                  {new Date(n.createdAt).toLocaleString()}
                  <button aria-label="Delete notification" className="text-slate-400 hover:text-rose-500" onClick={() => removeNotification(n.id)}><Trash2 className="w-4 h-4" /></button>
                </span>
              </div>
              <p className="text-[#475569] text-sm leading-relaxed">{n.message}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};
