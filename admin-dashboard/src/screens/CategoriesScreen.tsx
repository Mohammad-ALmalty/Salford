import React, { useState } from 'react';
import { ArrowDown, ArrowUp, Check, Eye, EyeOff, Pencil, Trash2 } from 'lucide-react';
import { Card, Button, Input } from '../components/common/UI';
import { Category, Course } from '../types';
import { apiService } from '../services/apiService';
import { errorMessage } from '../api/client';

interface CategoriesScreenProps {
  categories: Category[];
  courses: Course[];
  refresh: () => Promise<void>;
}

export const CategoriesScreen: React.FC<CategoriesScreenProps> = ({ categories, courses, refresh }) => {
  const [newCat, setNewCat] = useState({ name: '', emoji: '' });
  const [editing, setEditing] = useState<Category | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await action();
      await refresh();
      return true;
    } catch (error) {
      alert(errorMessage(error));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const countOf = (name: string) => courses.filter(c => c.category === name.toLowerCase()).length;

  // تصنيفات مستخدمة في الكورسات ولم تُضف هنا بعد
  const known = new Set(categories.map(c => c.name.toLowerCase()));
  const missing = [...new Set(courses.map(c => c.category))].filter(name => !known.has(name));

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await run(() => apiService.addCategory({ ...newCat, order: categories.length, isActive: true }));
    if (ok) setNewCat({ name: '', emoji: '' });
  };

  const importMissing = () =>
    run(async () => {
      for (const [i, name] of missing.entries()) {
        const label = name.length <= 2 ? name.toUpperCase() : name[0].toUpperCase() + name.slice(1);
        await apiService.addCategory({ name: label, emoji: '', order: categories.length + i, isActive: true });
      }
    });

  const move = (index: number, step: number) => {
    const next = [...categories];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    return run(() => Promise.all(next.map((c, order) => apiService.updateCategory(c.id, { order }))));
  };

  const saveEdit = async () => {
    if (!editing) return;
    const ok = await run(() => apiService.updateCategory(editing.id, { name: editing.name, emoji: editing.emoji }));
    if (ok) setEditing(null);
  };

  const remove = (cat: Category) => {
    const count = countOf(cat.name);
    const note = count ? ` ${count} courses use it and will only appear under "All".` : '';
    if (confirm(`Delete "${cat.name}"?${note}`)) run(() => apiService.deleteCategory(cat.id));
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-left">
        <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Category Management</h1>
        <p className="text-[#64748B]">These are the filter chips on the app home screen, in this order.</p>
      </div>

      {missing.length > 0 && (
        <Card className="p-4 flex items-center justify-between gap-4 text-left">
          <p className="text-sm text-[#475569]">Your courses use categories that are not listed here: <b>{missing.join(', ')}</b></p>
          <Button variant="secondary" disabled={busy} onClick={importMissing} className="shrink-0">Add them</Button>
        </Card>
      )}

      <Card className="p-8">
        <form onSubmit={add} className="flex items-end gap-6">
          <div className="flex-[3]">
            <Input label="Category Name" required value={newCat.name} onChange={(e: any) => setNewCat({ ...newCat, name: e.target.value })} placeholder="e.g. Design" />
          </div>
          <div className="flex-1">
            <Input label="Emoji (optional)" value={newCat.emoji} onChange={(e: any) => setNewCat({ ...newCat, emoji: e.target.value })} placeholder="🎨" />
          </div>
          <Button type="submit" disabled={busy} className="px-8">Add Category</Button>
        </form>
      </Card>

      <Card className="divide-y divide-[#E2E8F0]">
        {categories.map((cat, index) => (
          <div key={cat.id} className="p-4 flex items-center gap-3">
            {editing?.id === cat.id ? (
              <>
                <div className="w-24"><Input aria-label="Emoji" value={editing.emoji} onChange={(e: any) => setEditing({ ...editing, emoji: e.target.value })} /></div>
                <Input aria-label="Name" value={editing.name} onChange={(e: any) => setEditing({ ...editing, name: e.target.value })} />
                <Button ariaLabel="Save" disabled={busy || !editing.name.trim()} onClick={saveEdit}><Check className="w-4 h-4" /></Button>
                <Button variant="secondary" onClick={() => setEditing(null)}>Cancel</Button>
              </>
            ) : (
              <>
                <div className={`flex-1 text-left ${cat.isActive ? '' : 'opacity-50'}`}>
                  <h4 className="font-bold text-gray-900">{cat.emoji} {cat.name}</h4>
                  <p className="text-xs text-gray-500">{countOf(cat.name)} {countOf(cat.name) === 1 ? 'course' : 'courses'}{cat.isActive ? '' : ' · hidden in the app'}</p>
                </div>
                <Button variant="ghost" ariaLabel="Move up" disabled={busy || index === 0} onClick={() => move(index, -1)} className="p-2"><ArrowUp className="w-4 h-4" /></Button>
                <Button variant="ghost" ariaLabel="Move down" disabled={busy || index === categories.length - 1} onClick={() => move(index, 1)} className="p-2"><ArrowDown className="w-4 h-4" /></Button>
                <Button variant="ghost" ariaLabel={cat.isActive ? 'Hide in app' : 'Show in app'} disabled={busy} onClick={() => run(() => apiService.updateCategory(cat.id, { isActive: !cat.isActive }))} className="p-2">
                  {cat.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </Button>
                <Button variant="ghost" ariaLabel="Edit" onClick={() => setEditing(cat)} className="p-2"><Pencil className="w-4 h-4" /></Button>
                <Button variant="ghost" ariaLabel="Delete" disabled={busy} onClick={() => remove(cat)} className="p-2 text-red-500"><Trash2 className="w-4 h-4" /></Button>
              </>
            )}
          </div>
        ))}
        {!categories.length && <p className="p-8 text-center text-[#64748B]">No categories yet. The app shows the categories used by your courses.</p>}
      </Card>
    </div>
  );
};
