import { Router } from 'express';
import { getMessages, sendMessage, getConversations } from '../controllers/chat.controller';
import { requireAdmin, requireSelf } from '../middleware/auth';

const router = Router();

router.get('/conversations', requireAdmin, getConversations); // جلب جميع المحادثات
router.get('/:chatId', requireSelf(req => req.params.chatId), getMessages);
router.post('/', (req, res, next) =>
  req.body?.senderType === 'admin'
    ? requireAdmin(req, res, next)
    : requireSelf(r => r.body?.chatId)(req, res, next), sendMessage);

export default router;
