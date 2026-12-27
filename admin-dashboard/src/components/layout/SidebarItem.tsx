import React from 'react';
import { Screen } from '../../types';

interface SidebarItemProps {
  screen: Screen;
  label: string;
  icon: any;
  activeScreen: Screen;
  navigate: (screen: Screen) => void;
}

export const SidebarItem: React.FC<SidebarItemProps> = ({ 
  screen, 
  label, 
  icon: Icon, 
  activeScreen, 
  navigate 
}) => {
  const isActive = activeScreen === screen || 
    (screen === 'courses' && (activeScreen === 'edit-course' || activeScreen === 'add-course')) ||
    (screen === 'users' && (activeScreen === 'edit-user' || activeScreen === 'add-user'));

  return (
    <button
      onClick={() => navigate(screen)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-semibold text-sm group ${
        isActive 
          ? 'bg-[#EFF6FF] text-[#3B82F6]' 
          : 'text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#1E293B]'
      }`}
    >
      <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 ${isActive ? 'text-[#3B82F6]' : 'text-[#94A3B8] group-hover:text-[#1E293B]'}`} />
      <span>{label}</span>
    </button>
  );
};
