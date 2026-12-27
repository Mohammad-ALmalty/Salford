import { Router } from 'express';
import { getNotifications, createNotification, deleteNotification } from '../controllers/notification.controller';
import { requireAdmin, requireSelf } from '../middleware/auth';

const router = Router();

// بدون userId يرجع التنبيهات العامة فقط
router.get('/', (req, res, next) =>
  req.query.userId ? requireSelf(r => r.query.userId)(req, res, next) : next(), getNotifications);
router.post('/', requireAdmin, createNotification);
router.delete('/:id', requireAdmin, deleteNotification);

export default router;
