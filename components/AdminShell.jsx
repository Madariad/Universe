'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { BarChart3, CalendarDays, GraduationCap, LogOut, Menu, MessageSquare, School, X } from 'lucide-react';
import { useI18n } from './I18nProvider';
import { BrandMark, LangSwitch } from './ui';
import { api } from '@/lib/api';

const NAV = [
  { href: '/admin', icon: School, key: 'navSchools' },
  { href: '/admin/questions', icon: MessageSquare, key: 'navQuestions' },
  { href: '/admin/events', icon: CalendarDays, key: 'navEvents' },
  { href: '/admin/results', icon: BarChart3, key: 'navResults' },
  { href: '/admin/programs', icon: GraduationCap, key: 'navPrograms' },
];

export function useLogout() {
  const router = useRouter();
  return useCallback(async () => {
    await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
    router.push('/');
    router.refresh();
  }, [router]);
}

export default function AdminShell({ children }) {
  const { t } = useI18n();
  const pathname = usePathname();
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  const [newCount, setNewCount] = useState(0);

  useEffect(() => {
    setOpen(false);
    api('/api/stats')
      .then((s) => setNewCount(s.newQuestions))
      .catch(() => {});
  }, [pathname]);

  const nav = (
    <nav className="space-y-1">
      {NAV.map(({ href, icon: Icon, key }) => {
        const active = href === '/admin' ? pathname === '/admin' : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
              active ? 'bg-brand-500 text-white shadow-sm' : 'text-slate-600 hover:bg-brand-50 hover:text-brand-700'
            }`}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className="flex-1">{t(key)}</span>
            {key === 'navQuestions' && newCount > 0 && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                  active ? 'bg-white/25 text-white' : 'bg-amber-100 text-amber-700'
                }`}
              >
                {newCount}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen lg:flex">
      {/* Сайдбар (десктоп) */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 flex-col border-r border-slate-100 bg-white p-5 lg:flex">
        <BrandMark compact />
        <div className="mb-3 mt-8 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">{t('adminCabinet')}</div>
        {nav}
        <div className="mt-auto space-y-3">
          <LangSwitch />
          <button onClick={logout} className="btn-ghost w-full justify-start">
            <LogOut className="h-4 w-4" /> {t('logout')}
          </button>
        </div>
      </aside>

      {/* Верхняя панель (мобильные / планшеты) */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-slate-100 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <BrandMark compact />
        <div className="flex items-center gap-2">
          <LangSwitch className="hidden sm:inline-flex" />
          <button className="btn-icon" onClick={() => setOpen(true)} aria-label="menu">
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-0 flex h-full w-72 flex-col bg-white p-5 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-500">{t('adminCabinet')}</span>
              <button className="btn-icon" onClick={() => setOpen(false)} aria-label="close">
                <X className="h-5 w-5" />
              </button>
            </div>
            {nav}
            <div className="mt-auto space-y-3">
              <LangSwitch />
              <button onClick={logout} className="btn-ghost w-full justify-start">
                <LogOut className="h-4 w-4" /> {t('logout')}
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
