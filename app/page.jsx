'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CalendarDays, Compass, Calculator, LogIn, Info, ArrowRight, Lock, User } from 'lucide-react';
import { useI18n } from '@/components/I18nProvider';
import { Alert, BrandMark, LangSwitch } from '@/components/ui';
import { api } from '@/lib/api';

export default function HomePage() {
  const { t, pick, errMsg } = useI18n();
  const router = useRouter();
  const [form, setForm] = useState({ login: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [me, setMe] = useState(null);

  useEffect(() => {
    api('/api/auth/me').then(setMe).catch(() => setMe(null));
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api('/api/auth/login', { method: 'POST', body: form });
      router.push(data.redirect);
      router.refresh();
    } catch (err) {
      setError(errMsg(err));
      setLoading(false);
    }
  }

  async function logout() {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setMe(null);
  }

  const badges = [
    { icon: CalendarDays, label: t('badgeEvents'), cls: 'bg-brand-50 text-brand-700 ring-brand-100' },
    { icon: Compass, label: t('badgeCareer'), cls: 'bg-emerald-50 text-emerald-700 ring-emerald-100' },
    { icon: Calculator, label: t('badgeMath'), cls: 'bg-amber-50 text-amber-700 ring-amber-100' },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <BrandMark />
          <LangSwitch />
        </div>
      </header>

      <main className="relative flex-1 overflow-hidden">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-sky-200/40 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-20">
          {/* Левая колонка */}
          <section>
            <span className="inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-700 shadow-card ring-1 ring-brand-100">
              {t('heroKicker')}
            </span>
            <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              {t('heroTitle')}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600">{t('heroText')}</p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              {badges.map(({ icon: Icon, label, cls }) => (
                <span key={label} className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold ring-1 ${cls}`}>
                  <Icon className="h-4 w-4" />
                  {label}
                </span>
              ))}
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4">
              {[
                ['6+', t('heroStat1')],
                ['3', t('heroStat2')],
                ['10', t('heroStat3')],
              ].map(([n, l]) => (
                <div key={l}>
                  <dt className="text-2xl font-extrabold text-brand-600">{n}</dt>
                  <dd className="text-xs text-slate-500">{l}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Правая колонка — вход */}
          <section className="card w-full p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <LogIn className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">{t('loginTitle')}</h2>
                <p className="text-sm text-slate-500">{t('loginSubtitle')}</p>
              </div>
            </div>

            {me ? (
              <div className="space-y-4">
                <div className="rounded-xl bg-brand-50 p-4 text-sm text-slate-700">
                  {t('alreadyIn')}{' '}
                  <b>{me.role === 'admin' ? t('brandUnit') : pick(me.school, 'name')}</b> ({me.login})
                </div>
                <button className="btn-primary w-full" onClick={() => router.push(me.role === 'admin' ? '/admin' : '/school')}>
                  {t('goCabinet')} <ArrowRight className="h-4 w-4" />
                </button>
                <button className="btn-ghost w-full" onClick={logout}>
                  {t('logout')}
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-4">
                <div>
                  <label htmlFor="login" className="label">{t('login')}</label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="login"
                      className="input pl-9"
                      autoComplete="username"
                      placeholder={t('loginPlaceholder')}
                      value={form.login}
                      onChange={(e) => setForm({ ...form, login: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="password" className="label">{t('password')}</label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="password"
                      type="password"
                      className="input pl-9"
                      autoComplete="current-password"
                      placeholder={t('passwordPlaceholder')}
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <Alert>{error}</Alert>
                <button type="submit" className="btn-primary w-full py-3" disabled={loading}>
                  {loading ? t('signingIn') : t('signIn')}
                </button>
                <p className="flex gap-2 rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                  {t('loginHint')}
                </p>
              </form>
            )}
          </section>
        </div>
      </main>

      <footer className="border-t border-slate-100 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-5 text-center text-xs text-slate-500 sm:px-6">{t('footer')}</div>
      </footer>
    </div>
  );
}
