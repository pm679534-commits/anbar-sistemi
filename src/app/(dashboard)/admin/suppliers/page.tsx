'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Supplier } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Loader2 } from 'lucide-react';

export default function SuppliersPage() {
  const supabase = createClient();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [form, setForm] = useState({ name: '', code: '', email: '', phone: '', address: '', city: '', country: 'RU', contact_person: '', notes: '', is_active: true });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadSuppliers(); }, []);

  async function loadSuppliers() {
    setLoading(true);
    const { data } = await supabase.from('suppliers').select('*').order('created_at', { ascending: false });
    if (data) setSuppliers(data as Supplier[]);
    setLoading(false);
  }

  function openDialog(sup?: Supplier) {
    if (sup) {
      setEditing(sup);
      setForm({ name: sup.name, code: sup.code || '', email: sup.email || '', phone: sup.phone || '', address: sup.address || '', city: sup.city || '', country: sup.country, contact_person: sup.contact_person || '', notes: sup.notes || '', is_active: sup.is_active });
    } else {
      setEditing(null);
      setForm({ name: '', code: '', email: '', phone: '', address: '', city: '', country: 'RU', contact_person: '', notes: '', is_active: true });
    }
    setError('');
    setDialogOpen(true);
  }

  async function handleSave() {
    if (!form.name) { setError('Введите название'); return; }
    setSaving(true);
    setError('');

    const data = {
      name: form.name,
      code: form.code || null,
      email: form.email || null,
      phone: form.phone || null,
      address: form.address || null,
      city: form.city || null,
      country: form.country,
      contact_person: form.contact_person || null,
      notes: form.notes || null,
      is_active: form.is_active
    };
    const { error: saveError } = editing
      ? await supabase.from('suppliers').update(data).eq('id', editing.id)
      : await supabase.from('suppliers').insert(data);

    if (saveError) { setError(saveError.message); setSaving(false); return; }
    setSaving(false);
    setDialogOpen(false);
    loadSuppliers();
  }

  async function handleDelete(id: string) {
    if (!confirm('Удалить поставщика?')) return;
    await supabase.from('suppliers').delete().eq('id', id);
    loadSuppliers();
  }

  if (loading) return <div className="flex items-center justify-center h-96"><Loader2 className="w-8 h-8 animate-spin text-slate-400" /></div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Поставщики</h1>
          <p className="text-slate-500 mt-1">Управление партнёрами и поставщиками</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openDialog()}><Plus className="w-4 h-4 mr-2" />Добавить поставщика</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editing ? 'Редактировать поставщика' : 'Добавить поставщика'}</DialogTitle></DialogHeader>
            <div className="space-y-4 mt-4">
              {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Название *</Label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="ООО ТехСнаб" /></div>
                <div className="space-y-2"><Label>Код</Label><Input value={form.code} onChange={e => setForm({...form, code: e.target.value})} placeholder="SUP-001" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="info@techsnab.ru" /></div>
                <div className="space-y-2"><Label>Телефон</Label><Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+7 (495) 123-45-67" /></div>
              </div>
              <div className="space-y-2"><Label>Адрес</Label><Input value={form.address} onChange={e => setForm({...form, address: e.target.value})} placeholder="ул. Ленина, 1" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Город</Label><Input value={form.city} onChange={e => setForm({...form, city: e.target.value})} placeholder="Москва" /></div>
                <div className="space-y-2"><Label>Страна</Label><Input value={form.country} onChange={e => setForm({...form, country: e.target.value})} placeholder="RU" /></div>
              </div>
              <div className="space-y-2"><Label>Контактное лицо</Label><Input value={form.contact_person} onChange={e => setForm({...form, contact_person: e.target.value})} placeholder="Иванов Иван" /></div>
              <div className="space-y-2"><Label>Заметки</Label><Textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={3} /></div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="sup_active" checked={form.is_active} onChange={e => setForm({...form, is_active: e.target.checked})} className="w-4 h-4" />
                <Label htmlFor="sup_active" className="cursor-pointer">Активен</Label>
              </div>
              <div className="flex gap-2 pt-4">
                <Button onClick={handleSave} disabled={saving} className="flex-1">{saving ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Сохранение...</> : 'Сохранить'}</Button>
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
              <TableHead>Контакт</TableHead>
              <TableHead>Телефон</TableHead>
              <TableHead>Город</TableHead>
              <TableHead>Статус</TableHead>
              <TableHead className="text-right">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {suppliers.map(s => (
              <TableRow key={s.id}>
                <TableCell className="font-semibold">{s.name}</TableCell>
                <TableCell className="font-mono text-sm">{s.code || '—'}</TableCell>
                <TableCell className="text-slate-600 text-sm">{s.contact_person || s.email || '—'}</TableCell>
                <TableCell className="text-slate-600 text-sm">{s.phone || '—'}</TableCell>
                <TableCell className="text-slate-600 text-sm">{s.city || '—'}</TableCell>
                <TableCell><Badge variant={s.is_active ? 'success' : 'secondary'}>{s.is_active ? 'Активен' : 'Неактивен'}</Badge></TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => openDialog(s)}><Edit className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(s.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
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
