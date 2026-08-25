// @ts-nocheck
'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Order, Warehouse, Customer } from '@/types';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Eye, Package } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function OrdersPage() {
  const supabase = createClient();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadOrders(); }, []);

  async function loadOrders() {
    setLoading(true);
    const { data } = await supabase
      .from('orders')
      .select('*, customer:customers(name), warehouse:warehouses(name), created_by_profile:profiles!created_by(full_name)')
      .order('created_at', { ascending: false })
      .limit(100);
    if (data) setOrders(data as Order[]);
    setLoading(false);
  }

  async function updateStatus(orderId: string, status: string) {
    await supabase.from('orders').update({ status }).eq('id', orderId);
    loadOrders();
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      pending: 'secondary',
      confirmed: 'info',
      processing: 'warning',
      shipped: 'info',
      delivered: 'success',
      cancelled: 'destructive',
      refunded: 'secondary'
    };
    return <Badge variant={variants[status] || 'secondary'}>{status === 'pending' ? 'Ожидает' : status === 'confirmed' ? 'Подтверждён' : status === 'processing' ? 'Обрабатывается' : status === 'shipped' ? 'Отправлен' : status === 'delivered' ? 'Доставлен' : status === 'cancelled' ? 'Отменён' : 'Возврат'}</Badge>;
  };

  if (loading) return <div className="flex items-center justify-center h-96"><Loader2 className="w-8 h-8 animate-spin text-slate-400" /></div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Заказы</h1>
          <p className="text-slate-500 mt-1">Управление заказами и отгрузками</p>
        </div>
        <Button><Package className="w-4 h-4 mr-2" />Создать заказ</Button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Номер</TableHead>
              <TableHead>Клиент</TableHead>
              <TableHead>Склад</TableHead>
              <TableHead>Сумма</TableHead>
              <TableHead>Статус</TableHead>
              <TableHead>Дата</TableHead>
              <TableHead className="text-right">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map(order => (
              <TableRow key={order.id}>
                <TableCell className="font-mono text-sm font-semibold">{order.order_number}</TableCell>
                <TableCell className="text-slate-600">{order.customer?.name || 'Без клиента'}</TableCell>
                <TableCell className="text-slate-600 text-sm">{order.warehouse?.name || '—'}</TableCell>
                <TableCell className="font-semibold">{formatCurrency(order.total_amount)}</TableCell>
                <TableCell>{getStatusBadge(order.status)}</TableCell>
                <TableCell className="text-slate-500 text-sm">{formatDate(order.created_at, 'datetime')}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Select value={order.status} onValueChange={v => updateStatus(order.id, v)}>
                      <SelectTrigger className="w-[140px] h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Ожидает</SelectItem>
                        <SelectItem value="confirmed">Подтверждён</SelectItem>
                        <SelectItem value="processing">Обработка</SelectItem>
                        <SelectItem value="shipped">Отправлен</SelectItem>
                        <SelectItem value="delivered">Доставлен</SelectItem>
                        <SelectItem value="cancelled">Отменён</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="ghost" size="sm"><Eye className="w-4 h-4" /></Button>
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
