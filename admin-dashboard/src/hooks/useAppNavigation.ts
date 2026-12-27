import { useState } from 'react';
import { Screen, Course, User } from '../types';

export const useAppNavigation = () => {
  const [activeScreen, setActiveScreen] = useState<Screen>('overview');
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const navigate = (screen: Screen, data: any = null) => {
    if (screen === 'edit-course') {
      setEditingCourse(data);
    } else if (screen === 'add-course') {
      setEditingCourse(null);
    } else if (screen === 'edit-user') {
      setEditingUser(data);
    } else if (screen === 'add-user') {
      setEditingUser(null);
    } else if (screen === 'chat') {
      if (data) setActiveChatId(data);
    }
    setActiveScreen(screen);
  };

  return {
    activeScreen,
    activeChatId,
    editingCourse,
    editingUser,
    setActiveChatId,
    navigate
  };
};
