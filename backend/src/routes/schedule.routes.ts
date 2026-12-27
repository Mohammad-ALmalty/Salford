import { Router } from 'express';
import { isValidObjectId } from 'mongoose';
import Schedule from '../models/schedule.model';
import { requireSelf } from '../middleware/auth';
import { getSchedules, createSchedule, deleteSchedule, updateScheduleStatus } from '../controllers/schedule.controller';

const router = Router();
const owner = requireSelf(async req =>
  isValidObjectId(req.params.id) ? (await Schedule.findById(req.params.id))?.firebaseUid : null);

router.get('/', requireSelf(req => req.query.firebaseUid), getSchedules);
router.post('/', requireSelf(req => req.body?.firebaseUid), createSchedule);
router.patch('/:id/status', owner, updateScheduleStatus); // ✅ مسار تحديث الحالة
router.delete('/:id', owner, deleteSchedule);

export default router;
