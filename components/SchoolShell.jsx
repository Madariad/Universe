'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowLeft, LogOut, School } from 'lucide-react';
import { useI18n } from './I18nProvider';
import { BrandMark, LangSwitch } from './ui';
import { useLogout } from './AdminShell';
import { api } from '@/lib/api';

export default function SchoolShell({ children }) {
  const { t, pick } = useI18n();
  const pathname = usePathname();
  const logout = useLogout();
  const [me, setMe] = useState(null);

  useEffect(() => {
    api('/api/auth/me')
      .then(setMe)
      .catch(() => logout());
  }, [logout]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="hidden md:block">
            <BrandMark compact />
          </div>
          <div className="flex min-w-0 items-center gap-2.5 md:rounded-xl md:bg-brand-50 md:px-3 md:py-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-500 text-white md:hidden">
              <School className="h-5 w-5" />
            </div>
            <School className="hidden h-4 w-4 shrink-0 text-brand-600 md:block" />
            <div className="min-w-0 text-sm leading-tight">
              <span className="block truncate font-semibold text-slate-900 md:inline">{me ? pick(me.school, 'name') : '…'}</span>
              <span className="hidden text-slate-400 md:inline"> • </span>
              <span className="block text-xs text-slate-500 md:inline md:text-sm">
                {t('schoolLabel')}: <b className="font-mono text-brand-700">{me?.login || '······'}</b>
              </span>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <LangSwitch />
            <button onClick={logout} className="btn-ghost px-2.5 sm:px-4" title={t('logout')}>
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">{t('logout')}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
        {pathname !== '/school' && (
          <Link href="/school" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-brand-600">
            <ArrowLeft className="h-4 w-4" /> {t('toHome')}
          </Link>
        )}
        {children}
      </main>

      <footer className="border-t border-slate-100 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-5 text-center text-xs text-slate-500 sm:px-6">{t('footer')}</div>
      </footer>
    </div>
  );
}
