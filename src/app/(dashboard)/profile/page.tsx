'use client';

import { useEffect, useState, useTransition } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { User, Mail, Phone, Shield, Camera, Save, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { getInitials } from '@/lib/utils';
import type { Profile } from '@/types';

const roleLabels: Record<string, string> = {
  admin: 'Администратор',
  manager: 'Менеджер',
  staff: 'Сотрудник',
};

const roleColors: Record<string, 'destructive' | 'warning' | 'info'> = {
  admin: 'destructive',
  manager: 'warning',
  staff: 'info',
};

type FormState = {
  full_name: string;
  phone: string;
  avatar_url: string;
};

type SaveStatus = 'idle' | 'saving' | 'success' | 'error';

export default function ProfilePage() {
  const supabase = createClient();

  const [profile, setProfile] = useState<Profile | null>(null);
  const [email, setEmail] = useState<string>('');
  const [form, setForm] = useState<FormState>({
    full_name: '',
    phone: '',
    avatar_url: '',
  });
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    async function loadProfile() {
      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          window.location.href = '/auth/login';
          return;
        }

        setEmail(user.email || '');

        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (error) {
          console.error('Error loading profile:', error);
          setLoading(false);
          return;
        }

        setProfile(data as Profile);
        setForm({
          full_name: (data as Profile).full_name || '',
          phone: (data as Profile).phone || '',
          avatar_url: (data as Profile).avatar_url || '',
        });
      } catch (err) {
        console.error('Unexpected error:', err);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  const handleChange = (field: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (saveStatus !== 'idle') setSaveStatus('idle');
  };

  const handleSave = () => {
    startTransition(async () => {
      setSaveStatus('saving');
      setErrorMessage('');

      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          setSaveStatus('error');
          setErrorMessage('Сессия истекла. Перезайдите в систему.');
          return;
        }

        const { error } = await supabase
          .from('profiles')
          .update({
            full_name: form.full_name.trim() || null,
            phone: form.phone.trim() || null,
            avatar_url: form.avatar_url.trim() || null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', user.id);

        if (error) {
          setSaveStatus('error');
          setErrorMessage(error.message || 'Не удалось сохранить изменения.');
          return;
        }

        // Update local profile state
        setProfile((prev: Profile | null): Profile | null =>
          prev
            ? {
                ...prev,
                full_name: form.full_name.trim() || null,
                phone: form.phone.trim() || null,
                avatar_url: form.avatar_url.trim() || null,
              }
            : prev
        );

        setSaveStatus('success');

        // Reset to idle after 3s
        setTimeout(() => setSaveStatus('idle'), 3000);
      } catch (err) {
        setSaveStatus('error');
        setErrorMessage('Произошла непредвиденная ошибка.');
      }
    });
  };

  const userInitials = getInitials(profile?.full_name || email || 'U');
  const isBusy = saveStatus === 'saving' || isPending;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-2xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Профиль</h1>
        <p className="mt-2 text-sm text-slate-600">
          Управление вашей учётной записью
        </p>
      </div>

      {/* Avatar + role overview */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-6">
            <div className="relative">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.full_name || email}
                  className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-md"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-600 to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-md">
                  {userInitials}
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-white rounded-full border-2 border-slate-200 flex items-center justify-center">
                <Camera className="w-3.5 h-3.5 text-slate-500" />
              </div>
            </div>

            <div className="space-y-1">
              <h2 className="text-xl font-semibold text-slate-900">
                {profile?.full_name || 'Имя не указано'}
              </h2>
              <p className="text-sm text-slate-500 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" />
                {email}
              </p>
              {profile?.role && (
                <Badge variant={roleColors[profile.role] || 'secondary'} className="mt-1">
                  <Shield className="w-3 h-3 mr-1" />
                  {roleLabels[profile.role] || profile.role}
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Edit form */}
      <Card>
        <CardHeader>
          <CardTitle>Личные данные</CardTitle>
          <CardDescription>
            Обновите свои личные данные. Email и роль изменяются только администратором.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Email (read-only) */}
          <div className="space-y-2">
            <Label htmlFor="email" className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-slate-400" />
              Email
            </Label>
            <Input
              id="email"
              type="email"
              value={email}
              disabled
              className="bg-slate-50 text-slate-500 cursor-not-allowed"
            />
            <p className="text-xs text-slate-400">Email нельзя изменить самостоятельно</p>
          </div>

          <Separator />

          {/* Full name */}
          <div className="space-y-2">
            <Label htmlFor="full_name" className="flex items-center gap-2">
              <User className="w-4 h-4 text-slate-400" />
              Полное имя
            </Label>
            <Input
              id="full_name"
              type="text"
              placeholder="Иван Иванов"
              value={form.full_name}
              onChange={handleChange('full_name')}
              disabled={isBusy}
            />
          </div>

          {/* Phone */}
          <div className="space-y-2">
            <Label htmlFor="phone" className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-slate-400" />
              Телефон
            </Label>
            <Input
              id="phone"
              type="tel"
              placeholder="+7 (999) 000-00-00"
              value={form.phone}
              onChange={handleChange('phone')}
              disabled={isBusy}
            />
          </div>

          {/* Avatar URL */}
          <div className="space-y-2">
            <Label htmlFor="avatar_url" className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-slate-400" />
              URL аватара
            </Label>
            <Input
              id="avatar_url"
              type="url"
              placeholder="https://example.com/avatar.jpg"
              value={form.avatar_url}
              onChange={handleChange('avatar_url')}
              disabled={isBusy}
            />
            <p className="text-xs text-slate-400">
              Вставьте прямую ссылку на изображение (JPG, PNG, WebP)
            </p>
            {/* Live preview */}
            {form.avatar_url && (
              <div className="flex items-center gap-3 mt-2">
                <img
                  src={form.avatar_url}
                  alt="Предпросмотр"
                  className="w-12 h-12 rounded-full object-cover border border-slate-200"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = 'none';
                  }}
                />
                <span className="text-xs text-slate-500">Предпросмотр</span>
              </div>
            )}
          </div>

          <Separator />

          {/* Role (read-only) */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-slate-400" />
              Роль
            </Label>
            <div className="flex items-center gap-2 h-10">
              {profile?.role && (
                <Badge variant={roleColors[profile.role] || 'secondary'} className="text-sm px-3 py-1">
                  {roleLabels[profile.role] || profile.role}
                </Badge>
              )}
            </div>
            <p className="text-xs text-slate-400">Роль назначается администратором</p>
          </div>

          {/* Status feedback */}
          {saveStatus === 'success' && (
            <div className="flex items-center gap-2 text-green-700 bg-green-50 border border-green-200 rounded-md px-4 py-3">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span className="text-sm font-medium">Изменения успешно сохранены</span>
            </div>
          )}
          {saveStatus === 'error' && (
            <div className="flex items-center gap-2 text-red-700 bg-red-50 border border-red-200 rounded-md px-4 py-3">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span className="text-sm font-medium">{errorMessage || 'Ошибка сохранения'}</span>
            </div>
          )}

          {/* Save button */}
          <div className="flex justify-end pt-2">
            <Button onClick={handleSave} disabled={isBusy} className="min-w-32">
              {isBusy ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Сохранение…
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Сохранить
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
