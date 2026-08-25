'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Profile } from '@/types';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Shield, ShieldCheck, User } from 'lucide-react';
import { formatDate } from '@/lib/utils';

export default function UsersPage() {
  const supabase = createClient();
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserId] = useState<string>('');

  useEffect(() => {
    loadUsers();
    getCurrentUser();
  }, []);

  async function getCurrentUser() {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) setCurrentUserId(user.id);
  }

  async function loadUsers() {
    setLoading(true);
    const { data } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if (data) setUsers(data as Profile[]);
    setLoading(false);
  }

  async function updateRole(userId: string, role: string) {
    await supabase.from('profiles').update({ role: role as 'admin' | 'manager' | 'staff' }).eq('id', userId);
    loadUsers();
  }

  async function toggleActive(userId: string, isActive: boolean) {
    await supabase.from('profiles').update({ is_active: !isActive }).eq('id', userId);
    loadUsers();
  }

  const getRoleBadge = (role: string) => {
    if (role === 'admin') return <Badge variant="destructive" className="flex items-center gap-1"><Shield className="w-3 h-3" />Admin</Badge>;
    if (role === 'manager') return <Badge variant="warning" className="flex items-center gap-1"><ShieldCheck className="w-3 h-3" />Manager</Badge>;
    return <Badge variant="secondary" className="flex items-center gap-1"><User className="w-3 h-3" />Staff</Badge>;
  };

  if (loading) return <div className="flex items-center justify-center h-96"><Loader2 className="w-8 h-8 animate-spin text-slate-400" /></div>;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Пользователи</h1>
          <p className="text-slate-500 mt-1">Управление пользователями и ролями</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Имя</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Телефон</TableHead>
              <TableHead>Роль</TableHead>
              <TableHead>Статус</TableHead>
              <TableHead>Дата регистрации</TableHead>
              <TableHead className="text-right">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map(user => (
              <TableRow key={user.id}>
                <TableCell className="font-semibold">{user.full_name || 'Без имени'}</TableCell>
                <TableCell className="text-slate-600">{user.email}</TableCell>
                <TableCell className="text-slate-600 text-sm">{user.phone || '—'}</TableCell>
                <TableCell>{getRoleBadge(user.role)}</TableCell>
                <TableCell><Badge variant={user.is_active ? 'success' : 'secondary'}>{user.is_active ? 'Активен' : 'Неактивен'}</Badge></TableCell>
                <TableCell className="text-slate-500 text-sm">{formatDate(user.created_at)}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Select
                      value={user.role}
                      onValueChange={v => updateRole(user.id, v)}
                      disabled={user.id === currentUserId}
                    >
                      <SelectTrigger className="w-[120px] h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="staff">Staff</SelectItem>
                        <SelectItem value="manager">Manager</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant={user.is_active ? 'outline' : 'default'}
                      size="sm"
                      onClick={() => toggleActive(user.id, user.is_active)}
                      disabled={user.id === currentUserId}
                    >
                      {user.is_active ? 'Деактивировать' : 'Активировать'}
                    </Button>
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
