import React, { useState } from 'react';
import { ChevronRight, Plus, Trash2, PlusCircle } from 'lucide-react';
import { Card, Button, Checkbox, Input, MediaInput, Select } from '../components/common/UI';
import { errorMessage } from '../api/client';
import { Course, Category, Screen, Section } from '../types';
import { apiService } from '../services/apiService';

interface CourseFormScreenProps {
  activeScreen: Screen;
  editingCourse: Course | null;
  categories: Category[];
  navigate: (screen: Screen, data?: any) => void;
  refresh: () => Promise<void>;
}

export const CourseFormScreen: React.FC<CourseFormScreenProps> = ({ activeScreen, editingCourse, categories, navigate, refresh }) => {
  const isEdit = activeScreen === 'edit-course';
  const [formData, setFormData] = useState<Partial<Course>>(
    editingCourse || {
      title: '',
      author: '',
      description: '',
      price: 0,
      isFree: false,
      isNewCourse: true,
      isTrending: false,
      isPopular: false,
      sections: [],
      category: categories[0]?.name.toLowerCase() || '',
      videoUrl: '',
      image: '',
      chaptersCount: 0,
      lessonsCount: 0,
      duration: '',
      rating: 5,
      reviewsCount: 0,
      plans: [],
      status: 'Published'
    }
  );

  // التصنيف الحالي يبقى ظاهراً حتى لو لم يُضف بعد في صفحة التصنيفات
  const categoryOptions = categories.map(c => ({ value: c.name.toLowerCase(), label: `${c.emoji || ''} ${c.name}`.trim() }));
  if (formData.category && !categoryOptions.some(o => o.value === formData.category)) {
    categoryOptions.unshift({ value: formData.category, label: formData.category });
  }

  const sections = formData.sections || [];
  const updateSection = (index: number, changes: Partial<Section>) =>
    setFormData({ ...formData, sections: sections.map((item, i) => (i === index ? { ...item, ...changes } : item)) });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiService.saveCourse(formData as Course);
      await refresh();
      navigate('courses');
    } catch (error: any) {
      console.error('Error saving course:', error);
      alert(errorMessage(error));
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="secondary" onClick={() => navigate('courses')} className="p-2 h-auto rounded-full">
          <ChevronRight className="w-5 h-5 rotate-180" />
        </Button>
        <div className="text-left">
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">{isEdit ? 'Edit Course' : 'Create New Course'}</h1>
          <p className="text-[#64748B]">Fill in the details below to {isEdit ? 'update' : 'publish'} your course.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input 
              label="Course Title" 
              value={formData.title} 
              onChange={(e: any) => setFormData({ ...formData, title: e.target.value })} 
              required 
            />
            <Input 
              label="Author Name" 
              value={formData.author} 
              onChange={(e: any) => setFormData({ ...formData, author: e.target.value })} 
              required 
            />
          </div>
          
          <div className="space-y-1.5 text-left">
            <label className="text-sm font-semibold text-[#64748B] uppercase tracking-wider">Description</label>
            <textarea 
              className="w-full px-4 py-2.5 bg-[#F1F5F9]/50 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6] transition-all text-[#1E293B] min-h-[120px]"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            <Input 
              type="number" 
              label="Price ($)" 
              value={formData.price} 
              onChange={(e: any) => setFormData({ ...formData, price: Number(e.target.value) })} 
              disabled={formData.isFree}
            />
            <div className="pt-6 text-left">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  className="w-4 h-4 rounded border-gray-300 text-[#3B82F6] focus:ring-[#3B82F6]"
                  checked={formData.isFree}
                  onChange={(e) => setFormData({ ...formData, isFree: e.target.checked, price: e.target.checked ? 0 : formData.price })}
                />
                <span className="text-sm font-medium text-[#475569]">Mark as Free</span>
              </label>
            </div>
            <Select 
              label="Category" 
              value={formData.category} 
              onChange={(e: any) => setFormData({ ...formData, category: e.target.value })}
              options={categoryOptions}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <MediaInput
              label="Course Image"
              value={formData.image || ''}
              onChange={image => setFormData({ ...formData, image })}
              required
            />
            <MediaInput
              label="Main Video"
              kind="video"
              value={formData.videoUrl || ''}
              onChange={videoUrl => setFormData({ ...formData, videoUrl })}
              required
            />
            <Input 
              label="Duration" 
              value={formData.duration} 
              onChange={(e: any) => setFormData({ ...formData, duration: e.target.value })} 
              placeholder="e.g. 10h 20m"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input 
              type="number"
              label="Chapters Count" 
              value={formData.chaptersCount} 
              onChange={(e: any) => setFormData({ ...formData, chaptersCount: Number(e.target.value) })} 
              required
            />
            <Input 
              type="number"
              label="Lessons Count" 
              value={formData.lessonsCount} 
              onChange={(e: any) => setFormData({ ...formData, lessonsCount: Number(e.target.value) })} 
              required
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            <Select
              label="Status"
              value={formData.status}
              onChange={(e: any) => setFormData({ ...formData, status: e.target.value })}
              options={['Published', 'Draft', 'Archived'].map(value => ({ value, label: value }))}
            />
            <Input type="number" min="0" max="5" step="0.1" label="Rating" value={formData.rating} onChange={(e: any) => setFormData({ ...formData, rating: Number(e.target.value) })} />
            <Input type="number" min="0" label="Reviews Count" value={formData.reviewsCount} onChange={(e: any) => setFormData({ ...formData, reviewsCount: Number(e.target.value) })} />
          </div>
          <div className="flex flex-wrap gap-8">
            <Checkbox label="Show in Trending" checked={!!formData.isTrending} onChange={isTrending => setFormData({ ...formData, isTrending })} />
            <Checkbox label="Show in Popular" checked={!!formData.isPopular} onChange={isPopular => setFormData({ ...formData, isPopular })} />
          </div>
        </Card>

        <Card className="p-8 space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-left">
              <h2 className="text-xl font-bold text-[#0F172A]">Lessons</h2>
              <p className="text-sm text-[#64748B]">Shown under the video. A lesson without its own video plays the main video.</p>
            </div>
            <Button variant="secondary" onClick={() => setFormData({ ...formData, sections: [...sections, { id: crypto.randomUUID?.() ?? `s-${Date.now()}`, week: `Week ${sections.length + 1}:`, title: '' }] })}>
              <Plus className="w-4 h-4" /> Add Lesson
            </Button>
          </div>
          {sections.map((section, index) => (
            <div key={section.id || index} className="grid grid-cols-1 md:grid-cols-[1fr_2fr_1fr_2fr_auto] gap-3 items-end border-t border-slate-100 pt-4">
              <Input label="Week" value={section.week} onChange={(e: any) => updateSection(index, { week: e.target.value })} />
              <Input label="Title" required value={section.title} onChange={(e: any) => updateSection(index, { title: e.target.value })} />
              <Input label="Duration" placeholder="12m" value={section.duration || ''} onChange={(e: any) => updateSection(index, { duration: e.target.value })} />
              <MediaInput label="Video (optional)" kind="video" value={section.videoUrl || ''} onChange={videoUrl => updateSection(index, { videoUrl })} />
              <Button variant="ghost" className="text-rose-500 p-2.5" ariaLabel={`Delete lesson ${index + 1}`} onClick={() => setFormData({ ...formData, sections: sections.filter((_, i) => i !== index) })}>
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </Card>

        <div className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-xl font-bold text-[#0F172A]">Course Subscription Plans</h2>
            <Button 
              variant="secondary" 
              type="button"
              onClick={() => {
                const newPlans = [...(formData.plans || [])];
                newPlans.push({
                  id: `plan-${Date.now()}`,
                  title: `New Plan ${newPlans.length + 1}`,
                  price: '$0',
                  period: 'Monthly',
                  description: '',
                  features: []
                });
                setFormData({ ...formData, plans: newPlans });
              }}
              className="gap-2 text-sm h-9"
            >
              <Plus className="w-4 h-4" /> Add Another Plan
            </Button>
          </div>
          
          <div className="px-2 space-y-1.5 text-left bg-slate-50 p-4 rounded-xl border border-slate-100">
            <label className="text-sm font-semibold text-[#64748B] uppercase tracking-wider">Plans Screen Heading</label>
            <textarea 
              className="w-full px-4 py-2.5 bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20 focus:border-[#3B82F6] transition-all text-[#1E293B] min-h-[80px]"
              placeholder="e.g. Choose the plan that best fits your learning goals and budget..."
              value={formData.planDescription || ''}
              onChange={(e) => setFormData({ ...formData, planDescription: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(formData.plans || []).map((plan, index) => {
              const updatePlan = (field: string, value: any) => {
                const newPlans = [...(formData.plans || [])];
                newPlans[index] = { ...plan, [field]: value };
                setFormData({ ...formData, plans: newPlans });
              };

              const removePlan = () => {
                const newPlans = formData.plans?.filter((_, i) => i !== index);
                setFormData({ ...formData, plans: newPlans });
              };

              return (
                <Card key={plan.id} className="p-6 space-y-4 relative group border-2 border-transparent hover:border-[#3B82F6]/10 transition-all">
                  <button 
                    type="button"
                    onClick={removePlan}
                    className="absolute top-4 right-4 text-slate-300 hover:text-rose-500 transition-colors p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 pr-8">
                    <h3 className="font-bold text-[#3B82F6]">{plan.title || 'Untitled Plan'}</h3>
                    <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-bold uppercase tabular-nums">#{index + 1}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <Input 
                      label="Badge (e.g. Popular)" 
                      value={plan.badgeText || ''} 
                      onChange={(e: any) => updatePlan('badgeText', e.target.value)} 
                      placeholder="Most Popular"
                    />
                    <Input 
                      label="Display Title" 
                      value={plan.title} 
                      onChange={(e: any) => updatePlan('title', e.target.value)} 
                    />
                  </div>

                  
                  <div className="grid grid-cols-2 gap-3">
                    <Input 
                      label="Price" 
                      value={plan.price} 
                      onChange={(e: any) => updatePlan('price', e.target.value)} 
                      placeholder="$9.99"
                    />
                    <Select 
                      label="Period" 
                      value={plan.period} 
                      onChange={(e: any) => updatePlan('period', e.target.value)}
                      options={[
                        { value: 'Monthly', label: 'Monthly' },
                        { value: 'Yearly', label: 'Yearly' },
                        { value: 'Lifetime', label: 'Lifetime' }
                      ]}
                    />
                  </div>

                  <div className="space-y-1.5 text-left">
                    <label className="text-xs font-semibold text-[#64748B] uppercase">Plan Description</label>
                    <textarea 
                      className="w-full px-3 py-2 bg-[#F1F5F9]/50 border border-[#E2E8F0] rounded-lg text-sm focus:outline-none focus:border-[#3B82F6] min-h-[60px]"
                      value={plan.description}
                      onChange={(e) => updatePlan('description', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2 text-left">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-[#64748B] uppercase">Plan Features</label>
                      <button 
                        type="button"
                        onClick={() => updatePlan('features', [...plan.features, ''])}
                        className="text-[10px] text-[#3B82F6] font-bold hover:underline"
                      >
                        + Add Feature
                      </button>
                    </div>
                    <div className="space-y-2">
                      {plan.features.map((feature, fIndex) => (
                        <div key={fIndex} className="flex gap-2">
                          <input 
                            type="text"
                            className="flex-1 px-3 py-1.5 bg-[#F1F5F9]/50 border border-[#E2E8F0] rounded-lg text-sm focus:outline-none focus:border-[#3B82F6]"
                            value={feature}
                            onChange={(e) => {
                              const newFeatures = [...plan.features];
                              newFeatures[fIndex] = e.target.value;
                              updatePlan('features', newFeatures);
                            }}
                            placeholder={`Feature ${fIndex + 1}`}
                          />
                          <button 
                            type="button"
                            onClick={() => {
                              const newFeatures = plan.features.filter((_, i) => i !== fIndex);
                              updatePlan('features', newFeatures);
                            }}
                            className="text-slate-300 hover:text-rose-500 p-1"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      {plan.features.length === 0 && (
                        <p className="text-[10px] text-slate-400 italic text-center py-2">No features added yet.</p>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
            {(formData.plans || []).length === 0 && (
              <div className="md:col-span-3 py-12 border-2 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center text-slate-400 space-y-2">
                <PlusCircle className="w-10 h-10 opacity-20" />
                <p className="font-medium text-sm">No plans added yet. Click the button above to add subscription tiers.</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center justify-end gap-4">
          <Button variant="secondary" onClick={() => navigate('courses')}>Cancel</Button>
          <Button type="submit" className="px-8 bg-[#0F172A] hover:bg-slate-800">
            {isEdit ? 'Save Changes' : formData.status === 'Published' ? 'Publish Course' : 'Save Course'}
          </Button>
        </div>
      </form>
    </div>
  );
};
