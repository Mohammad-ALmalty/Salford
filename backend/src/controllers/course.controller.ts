import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import Course from '../models/course.model';
import User from '../models/user.model';
import { notifyContentChanged } from '../utils/realtime';

const sendError = (res: Response, error: any) => {
  const invalid = error.name === 'ValidationError' || error.name === 'CastError';
  res.status(invalid ? 400 : 500).json({ success: false, error: error.message });
};

/**
 * جلب الكورسات. التطبيق يستقبل المنشور فقط، والداشبورد يرسل ?all=true
 */
export const getAllCourses = async (req: Request, res: Response): Promise<void> => {
  try {
    const filter = req.query.all === 'true' ? {} : { status: { $nin: ['Draft', 'Archived'] } };
    const [courses, enrollments] = await Promise.all([
      Course.find(filter).sort({ createdAt: -1 }),
      User.aggregate<{ _id: unknown; count: number }>([
        { $unwind: '$purchasedCourses' },
        { $group: { _id: '$purchasedCourses', count: { $sum: 1 } } }
      ])
    ]);
    const counts = new Map(enrollments.map(e => [String(e._id), e.count]));
    res.status(200).json({
      success: true,
      data: courses.map(c => ({ ...c.toObject(), enrolledCount: counts.get(String(c._id)) || 0 }))
    });
  } catch (error: any) {
    sendError(res, error);
  }
};

export const getCourseById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const course = isValidObjectId(id) ? await Course.findById(id) : null;
    if (!course) {
      res.status(404).json({ success: false, error: 'Course not found' });
      return;
    }
    const enrolled = { purchasedCourses: course._id };
    const [enrolledCount, students] = await Promise.all([
      User.countDocuments(enrolled),
      User.find(enrolled).sort({ createdAt: -1 }).limit(4).select('displayName photoURL')
    ]);
    res.status(200).json({
      success: true,
      data: {
        ...course.toObject(),
        enrolledCount,
        // الحرف الأول والصورة فقط، بدون أسماء أو بريد الطلاب
        students: students.map(s => ({
          initial: (s.displayName || '?').charAt(0).toUpperCase(),
          photoURL: s.photoURL || ''
        }))
      }
    });
  } catch (error: any) {
    sendError(res, error);
  }
};

export const createCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const course = await Course.create(req.body);
    notifyContentChanged(req, 'courses');
    res.status(201).json({ success: true, data: course });
  } catch (error: any) {
    sendError(res, error);
  }
};

export const updateCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: 'after',
      runValidators: true
    });
    if (!course) {
      res.status(404).json({ success: false, error: 'Course not found' });
      return;
    }
    notifyContentChanged(req, 'courses');
    res.status(200).json({ success: true, data: course });
  } catch (error: any) {
    sendError(res, error);
  }
};

export const deleteCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    notifyContentChanged(req, 'courses');
    res.status(200).json({ success: true, message: 'Course deleted successfully' });
  } catch (error: any) {
    sendError(res, error);
  }
};
