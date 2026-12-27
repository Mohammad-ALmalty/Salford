import React, { useState } from 'react';
import { Search, PlusCircle, Edit, Trash2 } from 'lucide-react';
import { Card, Button } from '../components/common/UI';
import { Course, Screen } from '../types';
import { apiService } from '../services/apiService';
import { errorMessage } from '../api/client';

interface CoursesScreenProps {
  refresh: () => Promise<void>;
  courses: Course[];
  navigate: (screen: Screen, data?: any) => void;
}

export const CoursesScreen: React.FC<CoursesScreenProps> = ({ refresh, courses, navigate }) => {
  const [search, setSearch] = useState('');
  
  const filteredCourses = courses.filter(c => 
    c.title.toLowerCase().includes(search.toLowerCase())
  );

  const deleteCourse = async (id: string) => {
    if (confirm('Are you sure you want to delete this course?')) {
      try {
        await apiService.deleteCourse(id);
        await refresh();
      } catch (error) {
        alert(errorMessage(error));
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Courses Management</h1>
          <p className="text-[#64748B]">Manage your course catalog and content.</p>
        </div>
        <Button onClick={() => navigate('add-course')}>
          <PlusCircle className="w-4 h-4" /> Add New Course
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] flex items-center gap-4 bg-[#F8FAFC]">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]" />
            <input 
              type="text" 
              placeholder="Search courses..." 
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6] transition-all text-sm"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]">
                <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Course Name</th>
                <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Price</th>
                <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-[#64748B] uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredCourses.map((course) => (
                <tr key={course.id} className="hover:bg-[#F1F5F9]/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-bold text-[#0F172A]">{course.title}</div>
                    <div className="text-sm text-[#64748B]">{course.author}</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-[#F1F5F9] text-[#475569]">
                      {course.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-bold text-[#1E293B]">
                    {course.isFree ? <span className="text-emerald-600">Free</span> : `$${course.price}`}
                    <div className="text-[10px] text-[#94A3B8] font-normal">{course.lessonsCount} lessons</div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                      course.status === 'Published' ? 'bg-emerald-50 text-emerald-700' : 
                      course.status === 'Draft' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {course.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button variant="ghost" className="p-1.5 h-auto rounded-md" onClick={() => navigate('edit-course', course)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" className="p-1.5 h-auto rounded-md text-red-500 hover:bg-red-50" onClick={() => deleteCourse(course.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
