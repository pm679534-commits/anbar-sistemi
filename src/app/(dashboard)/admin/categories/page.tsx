'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Category } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Loader2, ChevronRight } from 'lucide-react';

export default function CategoriesPage() {
  const supabase = createClient();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({ name: '', slug: '', description: '', parent_id: '', is_active: true });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadCategories(); }, []);

  async function loadCategories() {
    setLoading(true);
    const { data } = await supabase.from('categories').select('*, parent:categories!parent_id(name)').order('sort_order');
    if (data) setCategories(data as unknown as Category[]);
    setLoading(false);
  }

  function slugify(str: string) {
    return str.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
  }

  function openDialog(category?: Category) {
    if (category) {
      setEditingCategory(category);
      setFormData({ name: category.name, slug: category.slug, description: category.description || '', parent_id: category.parent_id || '', is_active: category.is_active });
    } else {
      setEditingCategory(null);
      setFormData({ name: '', slug: '', description: '', parent_id: '', is_active: true });
    }
    setError('');
    setDialogOpen(true);
  }

  async function handleSave() {
    if (!formData.name || !formData.slug) { setError('Заполните обязательные поля'); return; }
    setSaving(true);
    setError('');

    const data = {
      name: formData.name,
      slug: formData.slug,
      description: formData.description || null,
      parent_id: formData.parent_id || null,
      is_active: formData.is_active
    };
    const { error: saveError } = editingCategory
      ? await supabase.from('categories').update(data).eq('id', editingCategory.id)
      : await supabase.from('categories').insert(data);

    if (saveError) { setError(saveError.message); setSaving(false); return; }
    setSaving(false);
    setDialogOpen(false);
    loadCategories();
  }

  async function handleDelete(id: string) {
    if (!confirm('Удалить категорию?')) return;
    await supabase.from('categories').delete().eq('id', id);
    loadCategories();
  }

  const rootCategories = categories.filter(c => !c.parent_id);
  const getChildren = (parentId: string) => categories.filter(c => c.parent_id === parentId);

  if (loading) return <div className="flex items-center justify-center h-96"><Loader2 className="w-8 h-8 animate-spin text-slate-400" /></div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Категории</h1>
          <p className="text-slate-500 mt-1">Иерархическое дерево категорий товаров</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openDialog()}><Plus className="w-4 h-4 mr-2" />Добавить категорию</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>{editingCategory ? 'Редактировать категорию' : 'Добавить категорию'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
              <div className="space-y-2">
                <Label>Название *</Label>
                <Input value={formData.name} onChange={e => { setFormData({ ...formData, name: e.target.value, slug: editingCategory ? formData.slug : slugify(e.target.value) }); }} placeholder="Электроника" />
              </div>
              <div className="space-y-2">
                <Label>Slug *</Label>
                <Input value={formData.slug} onChange={e => setFormData({ ...formData, slug: e.target.value })} placeholder="electronics" />
              </div>
              <div className="space-y-2">
                <Label>Описание</Label>
                <Textarea value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} rows={3} />
              </div>
              <div className="space-y-2">
                <Label>Родительская категория</Label>
                <Select value={formData.parent_id} onValueChange={v => setFormData({ ...formData, parent_id: v === 'none' ? '' : v })}>
                  <SelectTrigger><SelectValue placeholder="Нет (корневая)" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Нет (корневая)</SelectItem>
                    {categories.filter(c => c.id !== editingCategory?.id && !c.parent_id).map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="cat_active" checked={formData.is_active} onChange={e => setFormData({ ...formData, is_active: e.target.checked })} className="w-4 h-4" />
                <Label htmlFor="cat_active" className="cursor-pointer">Активна</Label>
              </div>
              <div className="flex gap-2 pt-4">
                <Button onClick={handleSave} disabled={saving} className="flex-1">{saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}{saving ? 'Сохранение...' : 'Сохранить'}</Button>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>Отмена</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Название</TableHead>
              <TableHead>Slug</TableHead>
              <TableHead>Описание</TableHead>
              <TableHead>Статус</TableHead>
              <TableHead className="text-right">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rootCategories.map(cat => (
              <>
                <TableRow key={cat.id} className="bg-slate-50">
                  <TableCell className="font-semibold">{cat.name}</TableCell>
                  <TableCell className="font-mono text-sm text-slate-500">{cat.slug}</TableCell>
                  <TableCell className="text-slate-500 text-sm">{cat.description || '—'}</TableCell>
                  <TableCell><Badge variant={cat.is_active ? 'success' : 'secondary'}>{cat.is_active ? 'Активна' : 'Неактивна'}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => openDialog(cat)}><Edit className="w-4 h-4" /></Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(cat.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
                {getChildren(cat.id).map(child => (
                  <TableRow key={child.id}>
                    <TableCell className="pl-8">
                      <span className="flex items-center gap-1 text-slate-600"><ChevronRight className="w-4 h-4" />{child.name}</span>
                    </TableCell>
                    <TableCell className="font-mono text-sm text-slate-500">{child.slug}</TableCell>
                    <TableCell className="text-slate-500 text-sm">{child.description || '—'}</TableCell>
                    <TableCell><Badge variant={child.is_active ? 'success' : 'secondary'}>{child.is_active ? 'Активна' : 'Неактивна'}</Badge></TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="sm" onClick={() => openDialog(child)}><Edit className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(child.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
