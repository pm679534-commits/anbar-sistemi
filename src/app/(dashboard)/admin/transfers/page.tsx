'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { WarehouseTransfer, Warehouse, Product } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Loader2, ArrowRight, Check, X } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function TransfersPage() {
  const supabase = createClient();
  const [transfers, setTransfers] = useState<WarehouseTransfer[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ from_warehouse_id: '', to_warehouse_id: '', product_id: '', variant_id: '', quantity: '', notes: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { loadData(); }, []);

  async function loadData() {
    setLoading(true);
    const [transfersRes, whRes, prodRes] = await Promise.all([
      supabase.from('warehouse_transfers').select('*, from_warehouse:warehouses!from_warehouse_id(name), to_warehouse:warehouses!to_warehouse_id(name), product:products(name, sku), initiated_by_profile:profiles!initiated_by(full_name)').order('initiated_at', { ascending: false }).limit(50),
      supabase.from('warehouses').select('*').eq('is_active', true),
      supabase.from('products').select('id, name, sku').eq('is_active', true).limit(100)
    ]);
    if (transfersRes.data) setTransfers(transfersRes.data as unknown as WarehouseTransfer[]);
    if (whRes.data) setWarehouses(whRes.data as Warehouse[]);
    if (prodRes.data) setProducts(prodRes.data as Product[]);
    setLoading(false);
  }

  function openDialog() {
    setForm({ from_warehouse_id: '', to_warehouse_id: '', product_id: '', variant_id: '', quantity: '', notes: '' });
    setError('');
    setDialogOpen(true);
  }

  async function handleCreate() {
    if (!form.from_warehouse_id || !form.to_warehouse_id || !form.product_id || !form.quantity) {
      setError('Заполните все поля');
      return;
    }
    if (form.from_warehouse_id === form.to_warehouse_id) {
      setError('Склады должны различаться');
      return;
    }
    setSaving(true);
    setError('');

    const { data: { user } } = await supabase.auth.getUser();
    const data = {
      from_warehouse_id: form.from_warehouse_id,
      to_warehouse_id: form.to_warehouse_id,
      product_id: form.product_id,
      variant_id: form.variant_id || null,
      quantity: parseInt(form.quantity),
      notes: form.notes || null,
      initiated_by: user?.id || null,
      status: 'pending' as const
    };

    const { error: saveError } = await supabase.from('warehouse_transfers').insert(data);
    if (saveError) { setError(saveError.message); setSaving(false); return; }

    setSaving(false);
    setDialogOpen(false);
    loadData();
  }

  async function executeTransfer(transferId: string) {
    if (!confirm('Выполнить перемещение? Товар будет списан с исходного склада и зачислен на целевой.')) return;

    const { error } = await supabase.rpc('execute_warehouse_transfer', { p_transfer_id: transferId });
    if (error) {
      alert('Ошибка: ' + error.message);
      return;
    }
    loadData();
  }

  async function cancelTransfer(transferId: string) {
    if (!confirm('Отменить перемещение?')) return;
    await supabase.from('warehouse_transfers').update({ status: 'cancelled' as const }).eq('id', transferId);
    loadData();
  }

  const getStatusBadge = (status: string) => {
    if (status === 'pending') return <Badge variant="warning">Ожидает</Badge>;
    if (status === 'in_transit') return <Badge variant="info">В пути</Badge>;
    if (status === 'completed') return <Badge variant="success">Завершено</Badge>;
    return <Badge variant="secondary">Отменено</Badge>;
  };

  if (loading) return <div className="flex items-center justify-center h-96"><Loader2 className="w-8 h-8 animate-spin text-slate-400" /></div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Перемещения между складами</h1>
          <p className="text-slate-500 mt-1">Трансферы товаров между складскими помещениями</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openDialog}><Plus className="w-4 h-4 mr-2" />Создать перемещение</Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader><DialogTitle>Создать перемещение</DialogTitle></DialogHeader>
            <div className="space-y-4 mt-4">
              {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
              <div className="space-y-2">
                <Label>Со склада *</Label>
                <Select value={form.from_warehouse_id} onValueChange={v => setForm({...form, from_warehouse_id: v})}>
                  <SelectTrigger><SelectValue placeholder="Выберите склад" /></SelectTrigger>
                  <SelectContent>{warehouses.map(w => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>На склад *</Label>
                <Select value={form.to_warehouse_id} onValueChange={v => setForm({...form, to_warehouse_id: v})}>
                  <SelectTrigger><SelectValue placeholder="Выберите склад" /></SelectTrigger>
                  <SelectContent>{warehouses.map(w => <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Товар *</Label>
                <Select value={form.product_id} onValueChange={v => setForm({...form, product_id: v})}>
                  <SelectTrigger><SelectValue placeholder="Выберите товар" /></SelectTrigger>
                  <SelectContent>{products.map(p => <SelectItem key={p.id} value={p.id}>{p.name} ({p.sku})</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Количество *</Label>
                <Input type="number" min="1" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} placeholder="0" />
              </div>
              <div className="space-y-2">
                <Label>Заметки</Label>
                <Textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={2} />
              </div>
              <div className="flex gap-2 pt-4">
                <Button onClick={handleCreate} disabled={saving} className="flex-1">{saving ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Создание...</> : 'Создать'}</Button>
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
              <TableHead>Маршрут</TableHead>
              <TableHead>Товар</TableHead>
              <TableHead>Количество</TableHead>
              <TableHead>Статус</TableHead>
              <TableHead>Инициатор</TableHead>
              <TableHead>Дата</TableHead>
              <TableHead className="text-right">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transfers.map(tr => (
              <TableRow key={tr.id}>
                <TableCell>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium text-slate-700">{tr.from_warehouse?.name}</span>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                    <span className="font-medium text-slate-700">{tr.to_warehouse?.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="text-sm">
                    <div className="font-medium">{tr.product?.name}</div>
                    <div className="text-slate-500 font-mono text-xs">{tr.product?.sku}</div>
                  </div>
                </TableCell>
                <TableCell className="font-semibold">{tr.quantity}</TableCell>
                <TableCell>{getStatusBadge(tr.status)}</TableCell>
                <TableCell className="text-slate-600 text-sm">{tr.initiated_by_profile?.full_name || '—'}</TableCell>
                <TableCell className="text-slate-500 text-sm">{formatDate(tr.initiated_at, 'datetime')}</TableCell>
                <TableCell className="text-right">
                  {tr.status === 'pending' && (
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => executeTransfer(tr.id)}><Check className="w-4 h-4 text-green-600" /></Button>
                      <Button variant="ghost" size="sm" onClick={() => cancelTransfer(tr.id)}><X className="w-4 h-4 text-red-500" /></Button>
                    </div>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
