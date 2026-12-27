import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { Card, Button, Input, Select } from '../components/common/UI';
import { User, Screen } from '../types';
import { apiService } from '../services/apiService';
import { errorMessage } from '../api/client';

interface UserFormScreenProps {
  refresh: () => Promise<void>;
  activeScreen: Screen;
  editingUser: User | null;
  navigate: (screen: Screen, data?: any) => void;
}

export const UserFormScreen: React.FC<UserFormScreenProps> = ({ refresh, activeScreen, editingUser, navigate }) => {
  const isEdit = activeScreen === 'edit-user';
  const [formData, setFormData] = useState<Partial<User>>(
    editingUser || {
      displayName: '',
      email: '',
      uid: '',
      profileStatus: 'active',
      hasSubscription: false,
      plan: 'Free',
      purchasedCourses: []
    }
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = formData.uid || (formData as any).id;
    if (!userId) {
      alert('User UID is required for MongoDB sync');
      return;
    }
    try {
      await apiService.saveUser({ ...formData, id: userId } as User);
      await refresh();
      navigate('users');
    } catch (error) {
      alert(errorMessage(error));
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-8">
      <div className="flex items-center gap-4 text-left">
        <Button variant="secondary" onClick={() => navigate('users')} className="p-2 h-auto rounded-full">
          <ChevronRight className="w-5 h-5 rotate-180" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">{isEdit ? 'Edit User' : 'Add New User'}</h1>
          <p className="text-[#64748B]">Manage user profile and subscription status.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="p-8 space-y-6">
          <div className="space-y-4">
            <Input 
              label="Display Name" 
              value={formData.displayName} 
              onChange={(e: any) => setFormData({ ...formData, displayName: e.target.value })} 
              required 
            />
            <Input 
              label="Email Address" 
              type="email"
              value={formData.email} 
              onChange={(e: any) => setFormData({ ...formData, email: e.target.value })} 
              required 
            />
            <Input 
              label="Firebase UID" 
              value={formData.uid} 
              onChange={(e: any) => setFormData({ ...formData, uid: e.target.value })} 
              disabled={isEdit}
              required
              placeholder="From Firebase Console > Authentication"
            />
            
            <div className="grid grid-cols-2 gap-6">
              <Select 
                label="Profile Status" 
                value={formData.profileStatus} 
                onChange={(e: any) => setFormData({ ...formData, profileStatus: e.target.value })}
                options={[
                  { value: 'active', label: 'Active' },
                  { value: 'pending', label: 'Pending' },
                  { value: 'frozen', label: 'Frozen' }
                ]}
              />
              <Select 
                label="Subscription Plan" 
                value={formData.plan} 
                onChange={(e: any) => setFormData({ ...formData, plan: e.target.value })}
                options={[...new Set(['Free', 'Basic Plan', 'Pro Plan', 'Premium Plan', formData.plan || 'Free'])].map(p => ({ value: p, label: p }))}
              />
            </div>

            <div className="pt-2 text-left">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  className="w-4 h-4 rounded border-gray-300 text-[#3B82F6] focus:ring-[#3B82F6]"
                  checked={formData.hasSubscription}
                  onChange={(e) => setFormData({ ...formData, hasSubscription: e.target.checked })}
                />
                <span className="text-sm font-medium text-[#475569]">Active Subscription</span>
              </label>
            </div>
          </div>
        </Card>

        <div className="flex items-center justify-end gap-4">
          <Button variant="secondary" onClick={() => navigate('users')}>Cancel</Button>
          <Button type="submit" className="px-8 bg-[#0F172A] hover:bg-slate-800">
            {isEdit ? 'Save Changes' : 'Create User'}
          </Button>
        </div>
      </form>
    </div>
  );
};
