import auth from '@react-native-firebase/auth';
import { toggleBookmarkApi, syncUserWithBackend } from '../api/user.api';

export const bookmarksService = {

  getSavedIds: async () => {
    const user = auth().currentUser;
    if (!user) return [];

    try {

      const response = await syncUserWithBackend({ firebaseUid: user.uid, email: user.email || '' });
      if (response.success && response.data) {
        return response.data.bookmarkedCourses || [];
      }
      return [];
    } catch (error) {
      console.warn('⚠️ Error fetching bookmarks (backend may be offline):', error);
      return [];
    }
  },


  toggle: async (courseId: string) => {
    const user = auth().currentUser;
    if (!user) throw new Error('User not authenticated');

    try {
      const response = await toggleBookmarkApi(user.uid, courseId);
      if (!response.success) throw new Error(response.error || 'Failed to toggle bookmark');
      

      const currentBookmarks = response.data || [];
      return currentBookmarks.includes(courseId);
    } catch (error) {
      console.error('Error toggling bookmark in MongoDB:', error);
      throw error;
    }
  },
};
