import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import User from '../models/user.model';
import Course from '../models/course.model';
import Order from '../models/order.model';
import { notifyContentChanged } from '../utils/realtime';

const sendError = (res: Response, error: any) => {
  const invalid = error.name === 'ValidationError' || error.name === 'CastError';
  res.status(invalid ? 400 : 500).json({ success: false, error: error.message });
};

const notFound = (res: Response) => {
  res.status(404).json({ success: false, error: 'User not found' });
};

/** ينسخ الحقول المسموحة والموجودة فقط */
const pick = (body: any, keys: string[]) =>
  Object.fromEntries(keys.filter(k => body?.[k] !== undefined).map(k => [k, body[k]]));

/**
 * التأكد من وجود المستخدم في MongoDB أو إنشاؤه (Sync)
 */
export const syncUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const firebaseUid = String(req.body.firebaseUid || '');
    if (!firebaseUid) {
      res.status(400).json({ success: false, error: 'firebaseUid is required' });
      return;
    }
    // القيم القادمة من Firebase تُستخدم عند الإنشاء فقط حتى لا تمسح تعديلات الأدمن
    const { email, displayName, photoURL } = req.body;
    const user = await User.findOneAndUpdate(
      { firebaseUid },
      { $setOnInsert: { email: email || '', displayName, photoURL } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
    res.status(200).json({ success: true, data: user });
  } catch (error: any) {
    sendError(res, error);
  }
};

/** تعديل المستخدم لبياناته الشخصية من التطبيق */
export const updateProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findOneAndUpdate(
      { firebaseUid: String(req.body.firebaseUid) },
      { $set: pick(req.body, ['displayName', 'photoURL', 'phone', 'preferences']) },
      { returnDocument: 'after', runValidators: true }
    );
    if (!user) return notFound(res);
    res.status(200).json({ success: true, data: user });
  } catch (error: any) {
    sendError(res, error);
  }
};

/** الاشتراك المباشر للكورسات المجانية فقط، والمدفوعة تمر عبر /orders */
export const enrollInCourse = async (req: Request, res: Response): Promise<void> => {
  try {
    const { firebaseUid, courseId } = req.body;
    const course = isValidObjectId(courseId) ? await Course.findById(courseId) : null;
    if (!course) {
      res.status(404).json({ success: false, error: 'Course not found' });
      return;
    }
    if (!course.isFree) {
      res.status(402).json({ success: false, error: 'This course requires a subscription' });
      return;
    }
    const user = await User.findOneAndUpdate(
      { firebaseUid: String(firebaseUid) },
      { $addToSet: { purchasedCourses: course._id } },
      { returnDocument: 'after' }
    );
    if (!user) return notFound(res);
    res.status(200).json({ success: true, data: user, message: 'Enrolled successfully' });
  } catch (error: any) {
    sendError(res, error);
  }
};

export const toggleBookmark = async (req: Request, res: Response): Promise<void> => {
  try {
    const { firebaseUid, courseId } = req.body;
    const user = await User.findOne({ firebaseUid: String(firebaseUid) });
    if (!user) return notFound(res);

    const index = user.bookmarkedCourses.findIndex(id => String(id) === String(courseId));
    if (index > -1) user.bookmarkedCourses.splice(index, 1);
    else user.bookmarkedCourses.push(courseId);

    await user.save();
    res.status(200).json({ success: true, data: user.bookmarkedCourses });
  } catch (error: any) {
    sendError(res, error);
  }
};

/** تسجيل إكمال درس (أو إلغاؤه) */
export const updateProgress = async (req: Request, res: Response): Promise<void> => {
  try {
    const { firebaseUid, courseId, lessonId, completed = true } = req.body;
    const user = await User.findOne({ firebaseUid: String(firebaseUid) });
    if (!user) return notFound(res);
    if (!user.purchasedCourses.some(id => String(id) === String(courseId))) {
      res.status(403).json({ success: false, error: 'Not enrolled in this course' });
      return;
    }

    let entry = user.progress.find(p => p.courseId === String(courseId));
    if (!entry) {
      user.progress.push({ courseId: String(courseId), completedLessons: [], updatedAt: new Date() });
      entry = user.progress[user.progress.length - 1];
    }
    const lessons = new Set(entry.completedLessons);
    if (completed) lessons.add(String(lessonId));
    else lessons.delete(String(lessonId));
    entry.completedLessons = [...lessons];
    entry.updatedAt = new Date();
    await user.save();
    res.status(200).json({ success: true, data: user.progress });
  } catch (error: any) {
    sendError(res, error);
  }
};

export const markNotificationsRead = async (req: Request, res: Response): Promise<void> => {
  try {
    const ids: string[] = Array.isArray(req.body.ids) ? req.body.ids.map(String) : [];
    const user = await User.findOneAndUpdate(
      { firebaseUid: String(req.body.firebaseUid) },
      { $addToSet: { readNotifications: { $each: ids } } },
      { returnDocument: 'after' }
    );
    if (!user) return notFound(res);
    res.status(200).json({ success: true, data: user.readNotifications });
  } catch (error: any) {
    sendError(res, error);
  }
};

export const updateFcmToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { firebaseUid, token } = req.body;
    await User.findOneAndUpdate({ firebaseUid: String(firebaseUid) }, { fcmToken: token });
    res.status(200).json({ success: true, message: 'FCM Token updated' });
  } catch (error: any) {
    sendError(res, error);
  }
};

//  (للوحة التحكم)

export const getAllUsers = async (_req: Request, res: Response): Promise<void> => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).select('-fcmToken');
    res.status(200).json({ success: true, data: users });
  } catch (error: any) {
    sendError(res, error);
  }
};

/**
 * إحصائيات لوحة التحكم — كلها محسوبة من قاعدة البيانات
 */
export const getDashboardStats = async (_req: Request, res: Response): Promise<void> => {
  try {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const chartStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const paid = { status: 'completed' as const };

    const [totalStudents, newStudents, publishedCourses, otherCourses, totalOrders, revenue, orders] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ createdAt: { $gte: monthStart } }),
        Course.countDocuments({ status: { $nin: ['Draft', 'Archived'] } }),
        Course.countDocuments({ status: { $in: ['Draft', 'Archived'] } }),
        Order.countDocuments(),
        Order.aggregate<{ total: number }>([
          { $match: paid },
          { $group: { _id: null, total: { $sum: '$amount' } } }
        ]),
        Order.find({ ...paid, createdAt: { $gte: chartStart } }).select('amount createdAt').lean()
      ]);

    const monthly = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
      return {
        label: d.toLocaleString('en-US', { month: 'short' }),
        year: d.getFullYear(),
        month: d.getMonth(),
        revenue: 0
      };
    });
    for (const order of orders as unknown as { amount: number; createdAt: Date }[]) {
      const slot = monthly.find(
        m => m.month === order.createdAt.getMonth() && m.year === order.createdAt.getFullYear()
      );
      if (slot) slot.revenue += order.amount;
    }

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        newStudents,
        totalCourses: publishedCourses,
        unpublishedCourses: otherCourses,
        totalOrders,
        totalRevenue: revenue[0]?.total || 0,
        monthlyRevenue: monthly.map(({ label, revenue: value }) => ({ label, revenue: value }))
      }
    });
  } catch (error: any) {
    sendError(res, error);
  }
};

export const updateUser = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findOneAndUpdate(
      { firebaseUid: String(req.params.id) },
      {
        $set: pick(req.body, [
          'displayName', 'email', 'phone', 'plan', 'profileStatus', 'hasSubscription', 'purchasedCourses'
        ])
      },
      // upsert: نموذج "إضافة مستخدم" في الداشبورد يستخدم نفس المسار
      { returnDocument: 'after', upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    notifyContentChanged(req, 'users');
    res.status(200).json({ success: true, data: user });
  } catch (error: any) {
    sendError(res, error);
  }
};

export const deleteUser = async (req: Request, res: Response): Promise<void> => {
  try {
    await User.findOneAndDelete({ firebaseUid: String(req.params.id) });
    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error: any) {
    sendError(res, error);
  }
};
