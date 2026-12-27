import { Router } from 'express';
import {
  syncUser, updateProfile, enrollInCourse, toggleBookmark, updateProgress, markNotificationsRead,
  updateFcmToken, getAllUsers, getDashboardStats, updateUser, deleteUser
} from '../controllers/user.controller';
import { requireAdmin, requireSelf } from '../middleware/auth';

const router = Router();
const self = requireSelf(req => req.body?.firebaseUid);

// التطبيق
router.post('/sync', self, syncUser);
router.post('/profile', self, updateProfile);
router.post('/enroll', self, enrollInCourse);
router.post('/toggle-bookmark', self, toggleBookmark);
router.post('/progress', self, updateProgress);
router.post('/read-notifications', self, markNotificationsRead);
router.post('/update-fcm-token', self, updateFcmToken);

// الداشبورد
router.get('/', requireAdmin, getAllUsers);
router.get('/stats', requireAdmin, getDashboardStats);
router.patch('/:id', requireAdmin, updateUser);
router.delete('/:id', requireAdmin, deleteUser);

export default router;
