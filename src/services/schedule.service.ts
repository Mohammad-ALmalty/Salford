import auth from '@react-native-firebase/auth';
import { Course } from './course.service';
import { fetchSchedulesApi, createScheduleApi, deleteScheduleApi, updateScheduleStatusApi } from '../api/schedule.api';

export type ScheduleItem = {
  id:        string;
  courseId:  string;
  title:     string;
  date:      string;
  duration:  number;
  completed: boolean;
  instructor?: string;
  category?: string;
};

export const scheduleService = {
  /**
   * جلب الجدول الدراسي من MongoDB
   */
  getAll: async () => {
    const user = auth().currentUser;
    if (!user) return [];

    try {
      const response = await fetchSchedulesApi(user.uid);
      if (response.success && response.data) {
        return response.data.map((item: any) => ({
          ...item,
          id: item._id,
        })) as ScheduleItem[];
      }
      return [];
    } catch (error) {
      console.warn('Error fetching schedules:', error);
      throw error;
    }
  },

  /**
   * إضافة كورس للجدول في MongoDB
   */
  add: async (course: Course, date: string, duration: number = 30) => {
    const user = auth().currentUser;
    if (!user) throw new Error('User not authenticated');

    try {
      const response = await createScheduleApi({
        firebaseUid: user.uid,
        courseId: course.id,
        title: course.title,
        instructor: course.author,
        category: course.category,
        date,
        duration,
        completed: false,
      });
      if (!response.success) throw new Error('Failed to create schedule');
      return { ...response.data, id: response.data._id } as ScheduleItem;
    } catch (error) {
      console.warn('Error adding schedule to MongoDB:', error);
      throw error;
    }
  },

  /**
   * تحديث حالة الإنجاز في MongoDB
   */
  markComplete: async (itemId: string) => {
    try {
      const response = await updateScheduleStatusApi(itemId, true);
      if (!response.success) throw new Error('Failed to update schedule status');
      return true;
    } catch (error) {
      console.warn('Error marking schedule complete in MongoDB:', error);
      throw error;
    }
  },

  /**
   * حذف من الجدول
   */
  remove: async (itemId: string) => {
    try {
      const response = await deleteScheduleApi(itemId);
      if (!response.success) throw new Error('Failed to delete schedule');
      return true;
    } catch (error) {
      console.warn('Error removing schedule from MongoDB:', error);
      throw error;
    }
  },
};
