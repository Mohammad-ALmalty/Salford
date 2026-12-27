import { Request, Response } from 'express';
import Notification from '../models/notification.model';

export const getNotifications = async (req: Request, res: Response): Promise<void> => {
  try {
    const { userId } = req.query;
    // جلب التنبيهات العامة + التنبيهات الخاصة بهذا المستخدم
    const notifications = await Notification.find(
      req.query.userId
        ? { $or: [{ isGeneral: true }, { targetUserId: String(userId) }] }
        : { isGeneral: true }
    ).sort({ createdAt: -1 });
    
    res.status(200).json({ success: true, data: notifications });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const createNotification = async (req: Request, res: Response): Promise<void> => {
  try {
    const notification = await Notification.create(req.body);
    
    // Socket.io
    const io = req.app.get('io');
    if (io) {
      if (notification.isGeneral) {
        // إذا كان إشعاراً عاماً، أرسله للجميع
        io.emit('new_notification', notification);
      } else if (notification.targetUserId) {
        // إذا كان لشخص محدد، أرسله لغرفته فقط
        io.to(notification.targetUserId).emit('new_notification', notification);
      }
    }

    res.status(201).json({ success: true, data: notification });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const deleteNotification = async (req: Request, res: Response): Promise<void> => {
  try {
    await Notification.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Notification deleted' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
