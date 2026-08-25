import Link from 'next/link';
import { Package2, CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 p-8 text-center">
          <div className="flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center">
              <Package2 className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-semibold text-slate-900">StockFlow</span>
          </div>
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Email подтверждён!</h2>
          <p className="text-slate-500 mb-6">Ваш email адрес успешно подтверждён. Теперь вы можете войти в систему.</p>
          <Button asChild className="w-full">
            <Link href="/auth/login">Войти в систему</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
