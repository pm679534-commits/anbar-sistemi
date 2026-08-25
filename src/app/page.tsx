import Link from 'next/link';
import {
  Package2, BarChart3, ArrowRight, Shield, Zap, Globe,
  ChevronRight, Star, Users, Boxes, TrendingUp, Check
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
                <Package2 className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-slate-900">StockFlow</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">Возможности</a>
              <a href="#pricing" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">Тарифы</a>
              <a href="#about" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">О системе</a>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/auth/login" className="text-sm text-slate-600 hover:text-slate-900 transition-colors font-medium">
                Войти
              </Link>
              <Link
                href="/auth/register"
                className="bg-slate-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors"
              >
                Начать бесплатно
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-slate-100 text-slate-700 text-xs font-medium px-3 py-1.5 rounded-full mb-6 border border-slate-200">
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              Powered by Google Gemini AI
            </div>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-slate-900 tracking-tight leading-tight mb-6">
              Управление складом
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                нового поколения
              </span>
            </h1>
            <p className="text-xl text-slate-500 leading-relaxed mb-8 max-w-2xl mx-auto">
              Полноценная ERP-система для управления несколькими складами, заказами и аналитикой.
              ИИ-прогнозирование запасов, автоматический учёт и экспорт в 1С.
            </p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Link
                href="/auth/register"
                className="inline-flex items-center gap-2 bg-slate-900 text-white font-semibold px-6 py-3 rounded-xl hover:bg-slate-800 transition-all hover:shadow-lg hover:shadow-slate-900/20"
              >
                Начать работу
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/auth/login"
                className="inline-flex items-center gap-2 border border-slate-200 text-slate-700 font-semibold px-6 py-3 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Демо-вход
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="flex items-center justify-center gap-6 mt-8 text-sm text-slate-500">
              <div className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-green-500" />
                Бесплатный старт
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-green-500" />
                Экспорт в 1С
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-4 h-4 text-green-500" />
                Безлимит складов
              </div>
            </div>
          </div>

          {/* Dashboard preview */}
          <div className="mt-20 relative">
            <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-10 pointer-events-none" style={{ top: '60%' }} />
            <div className="bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-800 max-w-5xl mx-auto">
              <div className="bg-slate-800 px-4 py-3 flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500/70" />
                <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                <div className="w-3 h-3 rounded-full bg-green-500/70" />
                <span className="ml-3 text-slate-400 text-xs">stockflow.app/dashboard</span>
              </div>
              <div className="p-6 grid grid-cols-4 gap-4">
                {[
                  { label: 'Всего товаров', value: '1,248', color: 'bg-blue-500/20 text-blue-400' },
                  { label: 'На складе', value: '45,890', color: 'bg-green-500/20 text-green-400' },
                  { label: 'Заказов сегодня', value: '37', color: 'bg-purple-500/20 text-purple-400' },
                  { label: 'Выручка', value: '₽ 2.4М', color: 'bg-amber-500/20 text-amber-400' },
                ].map(stat => (
                  <div key={stat.label} className="bg-slate-800/60 rounded-xl p-4">
                    <div className={`text-2xl font-bold ${stat.color.split(' ')[1]} mb-1`}>{stat.value}</div>
                    <div className="text-slate-500 text-xs">{stat.label}</div>
                  </div>
                ))}
              </div>
              <div className="px-6 pb-6 grid grid-cols-3 gap-4">
                <div className="col-span-2 bg-slate-800/60 rounded-xl p-4 h-32">
                  <div className="text-slate-400 text-xs mb-3">Продажи за месяц</div>
                  <div className="flex items-end gap-1 h-16">
                    {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 100].map((h, i) => (
                      <div key={i} className="flex-1 bg-blue-500/40 rounded-t" style={{ height: `${h}%` }} />
                    ))}
                  </div>
                </div>
                <div className="bg-slate-800/60 rounded-xl p-4 h-32">
                  <div className="text-slate-400 text-xs mb-3">Склады</div>
                  {['Москва', 'СПб', 'Владивосток'].map((w, i) => (
                    <div key={w} className="flex items-center justify-between mb-2">
                      <span className="text-slate-300 text-xs">{w}</span>
                      <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${[80, 60, 45][i]}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { value: '99.9%', label: 'Время работы' },
              { value: '< 100ms', label: 'Время ответа' },
              { value: 'SOC 2', label: 'Сертификация' },
              { value: '24/7', label: 'Поддержка' },
            ].map(stat => (
              <div key={stat.label}>
                <div className="text-3xl font-bold text-slate-900 mb-1">{stat.value}</div>
                <div className="text-slate-500 text-sm">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Всё необходимое для склада</h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              От базового учёта до AI-аналитики — StockFlow покрывает полный цикл управления запасами.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Boxes,
                title: 'Мультисклад',
                desc: 'Управляйте неограниченным количеством складов из единого интерфейса. Трансферы, остатки, история движений.',
                color: 'bg-blue-500',
              },
              {
                icon: TrendingUp,
                title: 'AI-аналитика',
                desc: 'Google Gemini анализирует тренды продаж и предсказывает момент для дозаказа до того, как товар закончится.',
                color: 'bg-indigo-500',
              },
              {
                icon: Shield,
                title: 'Безопасность',
                desc: 'Row Level Security на уровне базы данных, ролевой доступ, аудит-лог всех действий, шифрование данных.',
                color: 'bg-green-500',
              },
              {
                icon: Globe,
                title: 'Экспорт в 1С',
                desc: 'Автоматический экспорт каталога и прайс-листа в формате CommerceML 2.x для прямой загрузки в 1С.',
                color: 'bg-orange-500',
              },
              {
                icon: BarChart3,
                title: 'Аналитика заказов',
                desc: 'Отчёты по выручке, оборачиваемости, рейтингу товаров. Сравнение периодов и прогнозирование.',
                color: 'bg-pink-500',
              },
              {
                icon: Users,
                title: 'Ролевой доступ',
                desc: 'Три уровня доступа: Администратор, Менеджер, Сотрудник. Настройка прав на уровне базы данных.',
                color: 'bg-violet-500',
              },
            ].map(feature => (
              <div key={feature.title} className="group p-6 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 hover:shadow-lg hover:shadow-slate-100 transition-all">
                <div className={`w-10 h-10 ${feature.color} rounded-xl flex items-center justify-center mb-4`}>
                  <feature.icon className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 bg-slate-50 border-t border-slate-200 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Простые тарифы</h2>
            <p className="text-lg text-slate-500">Начните бесплатно, масштабируйтесь по мере роста.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                name: 'Старт',
                price: '0',
                desc: 'Для малого бизнеса',
                features: ['1 склад', 'До 500 товаров', '2 пользователя', 'Экспорт XLSX', 'Email поддержка'],
                cta: 'Начать бесплатно',
                highlight: false,
              },
              {
                name: 'Бизнес',
                price: '4 990',
                desc: 'Для растущих компаний',
                features: ['5 складов', 'До 10 000 товаров', '10 пользователей', 'AI-аналитика', 'Экспорт 1С XML', 'Приоритетная поддержка'],
                cta: 'Попробовать 14 дней',
                highlight: true,
              },
              {
                name: 'Энтерпрайз',
                price: 'По запросу',
                desc: 'Для крупного бизнеса',
                features: ['Неограниченно складов', 'Неограниченно товаров', 'Неограниченно пользователей', 'SLA 99.9%', 'Dedicated поддержка', 'Кастомная интеграция'],
                cta: 'Связаться с нами',
                highlight: false,
              },
            ].map(plan => (
              <div key={plan.name} className={`rounded-2xl p-8 ${plan.highlight ? 'bg-slate-900 text-white shadow-2xl shadow-slate-900/20 border-0' : 'bg-white border border-slate-200'}`}>
                <h3 className={`text-lg font-semibold mb-1 ${plan.highlight ? 'text-white' : 'text-slate-900'}`}>{plan.name}</h3>
                <p className={`text-sm mb-4 ${plan.highlight ? 'text-slate-400' : 'text-slate-500'}`}>{plan.desc}</p>
                <div className={`text-3xl font-bold mb-6 ${plan.highlight ? 'text-white' : 'text-slate-900'}`}>
                  {plan.price === 'По запросу' ? plan.price : (
                    <>₽ {plan.price}<span className={`text-lg font-normal ${plan.highlight ? 'text-slate-400' : 'text-slate-500'}`}>/мес</span></>
                  )}
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                      <Check className={`w-4 h-4 flex-shrink-0 ${plan.highlight ? 'text-blue-400' : 'text-green-500'}`} />
                      <span className={plan.highlight ? 'text-slate-300' : 'text-slate-600'}>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/auth/register"
                  className={`block text-center py-2.5 px-4 rounded-xl font-medium text-sm transition-colors ${
                    plan.highlight
                      ? 'bg-white text-slate-900 hover:bg-slate-100'
                      : 'bg-slate-900 text-white hover:bg-slate-800'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-slate-900 mb-4">Нам доверяют</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                text: 'StockFlow полностью заменил нашу старую 1С-систему для оперативного учёта. Перенос данных занял один день.',
                author: 'Алексей Морозов',
                role: 'Директор, ООО ТехСнаб',
              },
              {
                text: 'AI-прогнозирование сэкономило нам более 2 млн рублей — больше не замораживаем деньги в излишних запасах.',
                author: 'Марина Петрова',
                role: 'Менеджер по закупкам, СтройКомплект',
              },
              {
                text: 'Экспорт в 1С работает идеально. Наконец-то не нужно тратить 3 часа каждую пятницу на ручной перенос данных.',
                author: 'Дмитрий Козлов',
                role: 'Главный бухгалтер, МегаТрейд',
              },
            ].map(t => (
              <div key={t.author} className="bg-white border border-slate-200 rounded-2xl p-6">
                <div className="flex mb-4">
                  {[1, 2, 3, 4, 5].map(s => <Star key={s} className="w-4 h-4 text-amber-400 fill-amber-400" />)}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-4">&ldquo;{t.text}&rdquo;</p>
                <div>
                  <div className="font-semibold text-slate-900 text-sm">{t.author}</div>
                  <div className="text-slate-400 text-xs">{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-slate-900 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-4">Готовы начать?</h2>
          <p className="text-lg text-slate-400 mb-8">Присоединяйтесь к компаниям, которые уже оптимизировали складской учёт.</p>
          <Link
            href="/auth/register"
            className="inline-flex items-center gap-2 bg-white text-slate-900 font-semibold px-8 py-4 rounded-xl hover:bg-slate-100 transition-colors text-lg"
          >
            Начать бесплатно
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-200 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-slate-900 rounded-lg flex items-center justify-center">
                <Package2 className="w-4 h-4 text-white" />
              </div>
              <span className="font-semibold text-slate-900">StockFlow</span>
            </div>
            <p className="text-sm text-slate-500">© 2026 StockFlow. Система управления складом.</p>
            <div className="flex gap-6">
              <a href="#" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Политика</a>
              <a href="#" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Условия</a>
              <a href="#" className="text-sm text-slate-500 hover:text-slate-900 transition-colors">Контакты</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
