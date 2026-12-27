import { Router } from 'express';
import { getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse } from '../controllers/course.controller';
import { requireAdmin } from '../middleware/auth';
const router = Router();

router.get('/', getAllCourses);
router.get('/:id', getCourseById);
router.post('/', requireAdmin, createCourse);
router.patch('/:id', requireAdmin, updateCourse);
router.delete('/:id', requireAdmin, deleteCourse);

export default router;
