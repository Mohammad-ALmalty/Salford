import { Router } from 'express';
import { getAllOrders, getUserOrders, createOrder } from '../controllers/order.controller';
import { requireAdmin, requireSelf } from '../middleware/auth';

const router = Router();

router.get('/', requireAdmin, getAllOrders);
router.get('/user/:uid', requireSelf(req => req.params.uid), getUserOrders);
router.post('/', requireSelf(req => req.body?.firebaseUid), createOrder);

export default router;
