'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Product, Category, Supplier } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit, Trash2, Loader2 } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function ProductsManagementPage() {
  const supabase = createClient();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    sku: '', name: '', description: '', short_description: '', category_id: '', supplier_id: '',
    brand: '', unit: 'шт', cost_price: '', selling_price: '', barcode: '', is_active: true
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    const [productsRes, categoriesRes, suppliersRes] = await Promise.all([
      supabase.from('products').select('*, category:categories(name), supplier:suppliers(name)').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').eq('is_active', true),
      supabase.from('suppliers').select('*').eq('is_active', true)
    ]);
    if (productsRes.data) setProducts(productsRes.data as unknown as Product[]);
    if (categoriesRes.data) setCategories(categoriesRes.data as Category[]);
    if (suppliersRes.data) setSuppliers(suppliersRes.data as Supplier[]);
    setLoading(false);
  }

  function openDialog(product?: Product) {
    if (product) {
      setEditingProduct(product);
      setFormData({
        sku: product.sku, name: product.name, description: product.description || '', short_description: product.short_description || '',
        category_id: product.category_id || '', supplier_id: product.supplier_id || '', brand: product.brand || '', unit: product.unit,
        cost_price: product.cost_price.toString(), selling_price: product.selling_price.toString(), barcode: product.barcode || '', is_active: product.is_active
      });
    } else {
      setEditingProduct(null);
      setFormData({ sku: '', name: '', description: '', short_description: '', category_id: '', supplier_id: '', brand: '', unit: 'шт', cost_price: '', selling_price: '', barcode: '', is_active: true });
    }
    setError('');
    setDialogOpen(true);
  }

  async function handleSave() {
    if (!formData.sku || !formData.name || !formData.cost_price || !formData.selling_price) {
      setError('Заполните обязательные поля');
      return;
    }
    setSaving(true);
    setError('');

    const data = {
      sku: formData.sku,
      name: formData.name,
      description: formData.description || null,
      short_description: formData.short_description || null,
      category_id: formData.category_id || null,
      supplier_id: formData.supplier_id || null,
      brand: formData.brand || null,
      unit: formData.unit,
      cost_price: parseFloat(formData.cost_price),
      selling_price: parseFloat(formData.selling_price),
      barcode: formData.barcode || null,
      is_active: formData.is_active
    };

    const { error: saveError } = editingProduct
      ? await supabase.from('products').update(data).eq('id', editingProduct.id)
      : await supabase.from('products').insert(data);

    if (saveError) {
      setError(saveError.message);
      setSaving(false);
      return;
    }

    setSaving(false);
    setDialogOpen(false);
    loadData();
  }

  async function handleDelete(id: string) {
    if (!confirm('Удалить товар? Это действие нельзя отменить.')) return;
    await supabase.from('products').delete().eq('id', id);
    loadData();
  }

  if (loading) return <div className="flex items-center justify-center h-96"><Loader2 className="w-8 h-8 animate-spin text-slate-400" /></div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Управление товарами</h1>
          <p className="text-slate-500 mt-1">Полный каталог товаров с возможностью редактирования</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => openDialog()}><Plus className="w-4 h-4 mr-2" />Добавить товар</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingProduct ? 'Редактировать товар' : 'Добавить товар'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">{error}</div>}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>SKU *</Label>
                  <Input value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} placeholder="PROD-001" />
                </div>
                <div className="space-y-2">
                  <Label>Название *</Label>
                  <Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Название товара" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Краткое описание</Label>
                <Input value={formData.short_description} onChange={e => setFormData({...formData, short_description: e.target.value})} placeholder="Краткое описание" />
              </div>
              <div className="space-y-2">
                <Label>Описание</Label>
                <Textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Подробное описание товара" rows={3} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Категория</Label>
                  <Select value={formData.category_id} onValueChange={v => setFormData({...formData, category_id: v})}>
                    <SelectTrigger><SelectValue placeholder="Выберите категорию" /></SelectTrigger>
                    <SelectContent>{categories.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Поставщик</Label>
                  <Select value={formData.supplier_id} onValueChange={v => setFormData({...formData, supplier_id: v})}>
                    <SelectTrigger><SelectValue placeholder="Выберите поставщика" /></SelectTrigger>
                    <SelectContent>{suppliers.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>Бренд</Label>
                  <Input value={formData.brand} onChange={e => setFormData({...formData, brand: e.target.value})} placeholder="Бренд" />
                </div>
                <div className="space-y-2">
                  <Label>Единица</Label>
                  <Input value={formData.unit} onChange={e => setFormData({...formData, unit: e.target.value})} placeholder="шт" />
                </div>
                <div className="space-y-2">
                  <Label>Штрихкод</Label>
                  <Input value={formData.barcode} onChange={e => setFormData({...formData, barcode: e.target.value})} placeholder="4627123456789" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Цена закупки *</Label>
                  <Input type="number" step="0.01" value={formData.cost_price} onChange={e => setFormData({...formData, cost_price: e.target.value})} placeholder="0.00" />
                </div>
                <div className="space-y-2">
                  <Label>Цена продажи *</Label>
                  <Input type="number" step="0.01" value={formData.selling_price} onChange={e => setFormData({...formData, selling_price: e.target.value})} placeholder="0.00" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="is_active" checked={formData.is_active} onChange={e => setFormData({...formData, is_active: e.target.checked})} className="w-4 h-4" />
                <Label htmlFor="is_active" className="cursor-pointer">Активен</Label>
              </div>
              <div className="flex gap-2 pt-4">
                <Button onClick={handleSave} disabled={saving} className="flex-1">{saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}{saving ? 'Сохранение...' : 'Сохранить'}</Button>
                <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={saving}>Отмена</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Название</TableHead>
              <TableHead>Категория</TableHead>
              <TableHead>Поставщик</TableHead>
              <TableHead>Цена</TableHead>
              <TableHead>Статус</TableHead>
              <TableHead className="text-right">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.map(p => (
              <TableRow key={p.id}>
                <TableCell className="font-mono text-sm">{p.sku}</TableCell>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>{p.category?.name || '—'}</TableCell>
                <TableCell>{p.supplier?.name || '—'}</TableCell>
                <TableCell>{formatCurrency(p.selling_price)}</TableCell>
                <TableCell><Badge variant={p.is_active ? 'success' : 'secondary'}>{p.is_active ? 'Активен' : 'Неактивен'}</Badge></TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => openDialog(p)}><Edit className="w-4 h-4" /></Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(p.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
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
