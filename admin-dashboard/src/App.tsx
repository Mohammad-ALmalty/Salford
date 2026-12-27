import React from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users as UsersIcon, 
  FolderTree, 
  CreditCard, 
  Bell, 
  LogOut, 
  LogIn, 
  MessageSquare,
  Smartphone
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Hooks
import { useAuth } from './hooks/useAuth';
import { useApiData } from './hooks/useApiData';
import { useAppNavigation } from './hooks/useAppNavigation';

// Components
import { Button } from './components/common/UI';
import { SidebarItem } from './components/layout/SidebarItem';

// Screens
import { OverviewScreen } from './screens/OverviewScreen';
import { CoursesScreen } from './screens/CoursesScreen';
import { CourseFormScreen } from './screens/CourseFormScreen';
import { UsersScreen } from './screens/UsersScreen';
import { UserFormScreen } from './screens/UserFormScreen';
import { ChatScreen } from './screens/ChatScreen';
import { CategoriesScreen } from './screens/CategoriesScreen';
import { OrdersScreen } from './screens/OrdersScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { AppContentScreen } from './screens/AppContentScreen';

export default function App() {
  const { currentUser, loading, loginError, handleLogin, handleLogout } = useAuth();
  const { activeScreen, activeChatId, editingCourse, editingUser, setActiveChatId, navigate } = useAppNavigation();
  const { 
    courses, 
    categories, 
    mergedUsers, 
    orders, 
    notifications, 
    chats, 
    chatMessages,
    setChatMessages,
    stats,
    error,
    refreshData
  } = useApiData(activeChatId, currentUser?.uid);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-[#3B82F6] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-[#64748B] font-medium">Initializing Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans text-[#1E293B] overflow-hidden" dir="ltr">
      {/* Sidebar */}
      <aside className="w-64 border-r border-[#E2E8F0] flex flex-col bg-white shrink-0 h-screen sticky top-0">
        <div className="p-6 border-b border-[#E2E8F0] flex items-center gap-3 mb-6">
          <div className="w-9 h-9 bg-[#3B82F6] rounded-xl flex items-center justify-center text-white font-bold text-xl">L</div>
          <span className="text-xl font-bold tracking-tight text-[#0F172A]">LMS Admin</span>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          <SidebarItem screen="overview" label="Overview" icon={LayoutDashboard} activeScreen={activeScreen} navigate={navigate} />
          <SidebarItem screen="app-content" label="App Content" icon={Smartphone} activeScreen={activeScreen} navigate={navigate} />
          <SidebarItem screen="courses" label="Courses" icon={BookOpen} activeScreen={activeScreen} navigate={navigate} />
          <SidebarItem screen="users" label="Users" icon={UsersIcon} activeScreen={activeScreen} navigate={navigate} />
          <SidebarItem screen="chat" label="Messages" icon={MessageSquare} activeScreen={activeScreen} navigate={navigate} />
          <SidebarItem screen="categories" label="Categories" icon={FolderTree} activeScreen={activeScreen} navigate={navigate} />
          <SidebarItem screen="orders" label="Orders" icon={CreditCard} activeScreen={activeScreen} navigate={navigate} />
          <SidebarItem screen="notifications" label="Notifications" icon={Bell} activeScreen={activeScreen} navigate={navigate} />
        </nav>

        <div className="p-4 mt-auto border-t border-[#E2E8F0] space-y-2">
          <AnimatePresence>
            {loginError && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="p-3 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-600 font-medium mb-2"
              >
                {loginError}
              </motion.div>
            )}
          </AnimatePresence>
          {currentUser ? (
            <>
              <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl">
                <div className="w-10 h-10 rounded-full bg-[#CBD5E1] border-2 border-white overflow-hidden flex items-center justify-center">
                  {currentUser.photoURL ? (
                    <img src={currentUser.photoURL} alt="User" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                  ) : (
                    <UsersIcon className="text-white w-6 h-6" />
                  )}
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-bold truncate text-[#0F172A] text-left">{currentUser.displayName || 'Admin User'}</p>
                  <p className="text-xs text-[#64748B] truncate text-left">{currentUser.email}</p>
                </div>
              </div>
              <Button variant="secondary" onClick={handleLogout} className="w-full justify-start text-rose-500 hover:text-rose-600 hover:bg-rose-50 border-none">
                <LogOut className="w-4 h-4" /> Sign Out
              </Button>
            </>
          ) : (
            <Button onClick={handleLogin} className="w-full justify-start gap-3">
              <LogIn className="w-4 h-4" /> Sign In for Admin Access
            </Button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10 overflow-y-auto h-screen custom-scrollbar">
        {error && (
          <div role="alert" className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-xl text-sm text-rose-700 font-medium">{error}</div>
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeScreen}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeScreen === 'overview' && <OverviewScreen stats={stats} />}
            {activeScreen === 'app-content' && <AppContentScreen />}
            {activeScreen === 'courses' && <CoursesScreen courses={courses} navigate={navigate} refresh={refreshData} />}
            {(activeScreen === 'add-course' || activeScreen === 'edit-course') && <CourseFormScreen activeScreen={activeScreen} editingCourse={editingCourse} categories={categories} navigate={navigate} refresh={refreshData} />}
            {activeScreen === 'users' && <UsersScreen mergedUsers={mergedUsers} courses={courses} navigate={navigate} refresh={refreshData} />}
            {(activeScreen === 'add-user' || activeScreen === 'edit-user') && <UserFormScreen activeScreen={activeScreen} editingUser={editingUser} navigate={navigate} refresh={refreshData} />}
            {activeScreen === 'chat' && <ChatScreen mergedUsers={mergedUsers} chats={chats} chatMessages={chatMessages} setChatMessages={setChatMessages} activeChatId={activeChatId} currentUser={currentUser} setActiveChatId={setActiveChatId} handleLogin={handleLogin} />}
            {activeScreen === 'categories' && <CategoriesScreen categories={categories} courses={courses} refresh={refreshData} />}
            {activeScreen === 'orders' && <OrdersScreen orders={orders} />}
            {activeScreen === 'notifications' && <NotificationsScreen notifications={notifications} refresh={refreshData} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #E5E7EB; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #D1D5DB; }
      `}</style>
    </div>
  );
}
