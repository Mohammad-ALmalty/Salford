import { Request, Response } from 'express';
import { isValidObjectId } from 'mongoose';
import Order from '../models/order.model';
import Course from '../models/course.model';
import User from '../models/user.model';

// admin
export const getAllOrders = async (_req: Request, res: Response): Promise<void> => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: orders });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

// user
export const getUserOrders = async (req: Request, res: Response): Promise<void> => {
  try {
    const orders = await Order.find({ userId: String(req.params.uid) }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: orders });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

const parsePrice = (price: string) => Number(String(price).replace(/[^0-9.]/g, '')) || 0;

/**
 * إنشاء طلب شراء وتفعيل الكورس للمستخدم.
 * السعر يُحسب هنا من قاعدة البيانات ولا يؤخذ من التطبيق.
 * ملاحظة: لا توجد بوابة دفع مربوطة بعد، فلا يتم خصم أي مبلغ فعلي.
 */
export const createOrder = async (req: Request, res: Response): Promise<void> => {
  try {
    const { firebaseUid, courseId, planId, paymentMethod } = req.body;
    const [user, course] = await Promise.all([
      User.findOne({ firebaseUid: String(firebaseUid) }),
      isValidObjectId(courseId) ? Course.findById(courseId) : null
    ]);
    if (!user || !course) {
      res.status(404).json({ success: false, error: user ? 'Course not found' : 'User not found' });
      return;
    }
    if (user.profileStatus === 'frozen') {
      res.status(403).json({ success: false, error: 'This account is frozen. Contact support.' });
      return;
    }
    const plan = course.plans.find(p => p.id === planId);
    if (planId && !plan) {
      res.status(400).json({ success: false, error: 'Selected plan is no longer available' });
      return;
    }

    const owned = user.purchasedCourses.some(id => String(id) === String(course._id));
    if (owned) {
      const existing = await Order.findOne({ userId: user.firebaseUid, courseId: String(course._id) });
      res.status(200).json({ success: true, data: existing, message: 'Already enrolled' });
      return;
    }

    const order = await Order.create({
      userId: user.firebaseUid,
      userName: user.displayName || 'User',
      userEmail: user.email || 'unknown',
      courseId: String(course._id),
      courseName: course.title,
      amount: course.isFree ? 0 : plan ? parsePrice(plan.price) : course.price,
      planName: plan?.title,
      paymentMethod: course.isFree ? 'Free' : paymentMethod || 'Credit Card'
    });

    await User.updateOne(
      { _id: user._id },
      {
        $addToSet: { purchasedCourses: course._id },
        ...(plan && !course.isFree ? { $set: { plan: plan.title, hasSubscription: true } } : {})
      }
    );
    res.status(201).json({ success: true, data: order });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
