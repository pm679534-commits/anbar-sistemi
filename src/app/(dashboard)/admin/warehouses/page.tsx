'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Warehouse, Profile } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Loader2, MapPin } from 'lucide-react';

export default function WarehousesPage() {
  const supabase = createClient();
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [managers, setManagers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Warehouse | null>(null);
  const [form, setForm] = useState({ name: '', code: '', address: '', city: '', country: 'RU', manager_id: '', is_active: true });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    const [whRes, mgrsRes] = await Promise.all([
      supabase.from('warehouses').select('*, manager:profiles!manager_id(full_name)').order('created_at', { ascending: false }),
      supabase.from('profiles').select('*').in('role', ['admin', 'manager'])
    ]);
    if (whRes.data) setWarehouses(whRes.data as unknown as Warehouse[]);
    if (mgrsRes.data) setManagers(mgrsRes.data as Profile[]);
    setLoading(false);
  }

  function openDialog(wh?: Warehouse) {
    if (wh) {
      setEditing(wh);
      setForm({ name: wh.name, code: wh.code, address: wh.address || '', city: wh.city || '', country: wh.country, manager_id: wh.manager_id || '', is_active: wh.is_active });
    } else {
      setEditing(null);
      setForm({ name: '', code: '', address: '', city: '', country: 'RU', manager_id: '', is_active: true });
    }
    setError('');
    setDialogOpen(true);
  }

  async function handleSave() {
    if (!form.name || !form.code) { setError('Заполните обязательные поля'); return; }
    setSaving(true);
    setError('');

    const data = {
      name: form.name,
      code: form.code,
      address: form.address || null,
      city: form.city || null,
      country: form.country,
      manager_id: form.manager_id || null,
      is_active: form.is_active
    };
    const { error: saveError } = editing
      ? await supabase.from('warehouses').update(data).eq('id', editing.id)
      : await supabase.from('warehouses').insert(data);

    if (saveError) { setError(saveError.message); setSaving(false); return; }
    setSaving(false);
    setDialogOpen(false);
    loadData();
  }

  async function handleDelete(id: string) {
    if (!confirm('Удалить склад?')) return;
    await supabase.from('warehouses').delete().eq('id', id);
    loadData();
  }

  if (loading) return <div className="flex items-center justify-center h-96"><Loader2 className="w-8 h-8 animate-spin text-slate-400" /></div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Склады</h1>
          <p className="text-slate-500 mt-1">Управление складскими помещениями</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openDialog()}><Plus className="w-4 h-4 mr-2" />Добавить склад</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>{editing ? 'Редактировать склад' : 'Добавить склад'}</DialogTitle></DialogHeader>
            <div className="space-y-4 mt-4">
              {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Название *</Label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Центральный склад" /></div>
                <div className="space-y-2"><Label>Код *</Label><Input value={form.code} onChange={e => setForm({...form, code: e.target.value})} placeholder="WH-001" /></div>
              </div>
              <div className="space-y-2"><Label>Адрес</Label><Input value={form.address} onChange={e => setForm({...form, address: e.target.value})} placeholder="ул. Ленина, 1" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Город</Label><Input value={form.city} onChange={e => setForm({...form, city: e.target.value})} placeholder="Москва" /></div>
                <div className="space-y-2"><Label>Страна</Label><Input value={form.country} onChange={e => setForm({...form, country: e.target.value})} placeholder="RU" /></div>
              </div>
              <div className="space-y-2">
                <Label>Менеджер</Label>
                <Select value={form.manager_id} onValueChange={v => setForm({...form, manager_id: v === 'none' ? '' : v})}>
                  <SelectTrigger><SelectValue placeholder="Выберите менеджера" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Не назначен</SelectItem>
                    {managers.map(m => <SelectItem key={m.id} value={m.id}>{m.full_name || m.email}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="wh_active" checked={form.is_active} onChange={e => setForm({...form, is_active: e.target.checked})} className="w-4 h-4" />
                <Label htmlFor="wh_active" className="cursor-pointer">Активен</Label>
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
              <TableHead>Код</TableHead>
              <TableHead>Адрес</TableHead>
              <TableHead>Город</TableHead>
              <TableHead>Менеджер</TableHead>
              <TableHead>Статус</TableHead>
              <TableHead className="text-right">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {warehouses.map(wh => (
              <TableRow key={wh.id}>
                <TableCell className="font-semibold flex items-center gap-2"><MapPin className="w-4 h-4 text-slate-400" />{wh.name}</TableCell>
                <TableCell className="font-mono text-sm">{wh.code}</TableCell>
                <TableCell className="text-slate-600 text-sm">{wh.address || '—'}</TableCell>
                <TableCell className="text-slate-600 text-sm">{wh.city || '—'}</TableCell>
                <TableCell className="text-slate-600 text-sm">{wh.manager?.full_name || '—'}</TableCell>
                <TableCell><Badge variant={wh.is_active ? 'success' : 'secondary'}>{wh.is_active ? 'Активен' : 'Неактивен'}</Badge></TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => openDialog(wh)}><Edit className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(wh.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
