import React, { useState } from 'react';
import { Search, PlusCircle, Edit, Trash2, MessageSquare, ChevronRight } from 'lucide-react';
import { Card, Button } from '../components/common/UI';
import { User, Course, Screen } from '../types';
import { apiService } from '../services/apiService';
import { errorMessage } from '../api/client';

interface UsersScreenProps {
  refresh: () => Promise<void>;
  mergedUsers: User[];
  courses: Course[];
  navigate: (screen: Screen, data?: any) => void;
}

export const UsersScreen: React.FC<UsersScreenProps> = ({ refresh, mergedUsers, courses, navigate }) => {
  const [expandedUser, setExpandedUser] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredUsers = mergedUsers.filter(u => 
    (u.displayName || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
    (u.email || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleStatus = async (id: string) => {
    const user = mergedUsers.find(u => u.id === id);
    if (user) {
      try {
        await apiService.saveUser({ ...user, profileStatus: user.profileStatus === 'active' ? 'frozen' : 'active' });
        await refresh();
      } catch (error) {
        alert(errorMessage(error));
      }
    }
  };

  const deleteUser = async (id: string) => {
    if (confirm('Are you sure you want to delete this user?')) {
      try {
        await apiService.deleteUser(id);
        await refresh();
      } catch (error) {
        alert(errorMessage(error));
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="text-left">
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">User Management</h1>
          <p className="text-[#64748B]">Review platform users and manage roles.</p>
        </div>
        <Button onClick={() => navigate('add-user')}>
          <PlusCircle className="w-4 h-4" /> Add New User
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] bg-slate-50/50">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
            <input 
              type="text" 
              placeholder="Search by name or email..." 
              className="w-full pl-10 pr-4 py-2 bg-white border border-[#E2E8F0] rounded-xl text-sm focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
              <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">User</th>
              <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Plan</th>
              <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Purchases</th>
              <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E8F0]">
            {filteredUsers.map((user) => (
              <React.Fragment key={user.id}>
                <tr className="hover:bg-[#F1F5F9]/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#F1F5F9] flex items-center justify-center text-lg font-bold text-[#64748B]">
                        {(user.displayName || '?')[0]}
                      </div>
                      <div className="text-left">
                        <div className="font-bold text-[#0F172A]">{user.displayName || 'Default User'}</div>
                        <div className="text-sm text-[#64748B]">{user.email || 'No email provided'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase ${
                      user.profileStatus === 'active' ? 'bg-emerald-50 text-emerald-700' : 
                      user.profileStatus === 'pending' ? 'bg-amber-50 text-amber-700' : 'bg-rose-50 text-rose-700'
                    }`}>
                      {user.profileStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase ${
                      user.hasSubscription ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {user.plan}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => setExpandedUser(expandedUser === user.id ? null : user.id)}
                      className="text-sm font-bold text-[#0F172A] flex items-center gap-1 hover:text-[#3B82F6] transition-colors"
                    >
                      {(user.purchasedCourses || []).length} Items <ChevronRight className={`w-4 h-4 transition-transform ${expandedUser === user.id ? 'rotate-90' : ''}`} />
                    </button>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <div className="flex items-center justify-end gap-2">
                      <Button 
                        variant="secondary" 
                        className="px-3 py-1.5 text-xs inline-flex"
                        onClick={() => toggleStatus(user.id)}
                      >
                        {user.profileStatus === 'active' ? 'Freeze' : 'Activate'}
                      </Button>
                      <Button 
                        variant="ghost" 
                        className="p-1.5 h-auto rounded-md text-blue-500 hover:bg-blue-50" 
                        onClick={() => navigate('chat', user.id)}
                      >
                        <MessageSquare className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        className="p-1.5 h-auto rounded-md" 
                        onClick={() => navigate('edit-user', user)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        className="p-1.5 h-auto rounded-md text-red-500 hover:bg-red-50" 
                        onClick={() => deleteUser(user.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
                {expandedUser === user.id && (
                  <tr className="bg-gray-50/50 text-left">
                    <td colSpan={5} className="px-6 py-4 border-t border-gray-100">
                      <div className="flex flex-wrap gap-2">
                        {(user.purchasedCourses || []).map(courseId => {
                          const course = courses.find(c => c.id === courseId);
                          return (
                            <span key={courseId} className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-medium text-gray-700">
                              {course?.title || 'Unknown Course'}
                            </span>
                          );
                        })}
                        {(!user.purchasedCourses || user.purchasedCourses.length === 0) && <span className="text-gray-400 italic text-sm">No purchases yet.</span>}
                      </div>
                      <div className="mt-4 flex justify-end">
                        <Button 
                          variant="secondary" 
                          className="text-xs gap-2"
                          onClick={() => navigate('chat', user.id)}
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          Open Full Chat with {(user.displayName || 'User').split(' ')[0]}
                        </Button>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
};
