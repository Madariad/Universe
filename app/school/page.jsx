'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Calculator, CalendarDays, ClipboardList, ExternalLink, GraduationCap, MessagesSquare, Sparkles } from 'lucide-react';
import { useI18n } from '@/components/I18nProvider';
import { Empty, Spinner } from '@/components/ui';
import { DateTile, EventMeta } from '@/components/EventBits';
import { api } from '@/lib/api';
import { MATH_SITE_URL } from '@/lib/constants';

export default function SchoolHomePage() {
  const { t, pick, fmtDate } = useI18n();
  const [events, setEvents] = useState(null);

  useEffect(() => {
    api('/api/events?upcoming=1&limit=4').then(setEvents).catch(() => setEvents([]));
  }, []);

  const cards = [
    { key: 'Test', icon: ClipboardList, href: '/school/test', tone: 'bg-emerald-50 text-emerald-600' },
    { key: 'Programs', icon: GraduationCap, href: '/school/programs', tone: 'bg-violet-50 text-violet-600' },
    { key: 'Consult', icon: MessagesSquare, href: '/school/consultations', tone: 'bg-amber-50 text-amber-600' },
  ];

  return (
    <div className="space-y-8">
      {/* Баннер */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-500 via-brand-600 to-brand-800 p-6 text-white shadow-lift sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-24 right-24 h-56 w-56 rounded-full bg-white/5" />
        <div className="relative max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5" /> {t('welcomeSubtitle')}
          </span>
          <h1 className="mt-4 text-2xl font-extrabold sm:text-3xl">
            {t('welcomeTitle')} — {t('welcomeSubtitle')}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-brand-50 sm:text-base">{t('welcomeText')}</p>
        </div>
      </section>

      {/* Сетка 2×2 */}
      <section className="grid gap-4 sm:gap-5 md:grid-cols-2">
        {/* Выделенная карточка — математика */}
        <article className="relative flex flex-col overflow-hidden rounded-2xl border-2 border-brand-500 bg-white p-6 shadow-lift">
          <div className="absolute right-0 top-0 h-28 w-28 translate-x-8 -translate-y-8 rounded-full bg-brand-50" />
          <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500 text-white">
            <Calculator className="h-7 w-7" />
          </div>
          <h2 className="relative mt-5 text-lg font-bold text-slate-900">{t('cardMathTitle')}</h2>
          <p className="relative mt-2 flex-1 text-sm leading-relaxed text-slate-600">{t('cardMathText')}</p>
          <a href={MATH_SITE_URL} target="_blank" rel="noopener noreferrer" className="btn-primary relative mt-5 self-start">
            {t('cardMathBtn')} <ExternalLink className="h-4 w-4" />
          </a>
        </article>

        {cards.map(({ key, icon: Icon, href, tone }) => (
          <article key={key} className="card flex flex-col p-6 transition hover:-translate-y-0.5 hover:shadow-lift">
            <div className={`flex h-14 w-14 items-center justify-center rounded-2xl ${tone}`}>
              <Icon className="h-7 w-7" />
            </div>
            <h2 className="mt-5 text-lg font-bold text-slate-900">{t(`card${key}Title`)}</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{t(`card${key}Text`)}</p>
            <Link href={href} className="btn-secondary mt-5 self-start">
              {t(`card${key}Btn`)} <ArrowRight className="h-4 w-4" />
            </Link>
          </article>
        ))}
      </section>

      {/* Мероприятия */}
      <section className="card p-5 sm:p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
          <CalendarDays className="h-5 w-5 text-brand-500" /> {t('upcomingEvents')}
        </h2>
        {!events ? (
          <Spinner />
        ) : events.length === 0 ? (
          <Empty text={t('noUpcoming')} />
        ) : (
          <ul className="divide-y divide-slate-100">
            {events.map((e) => (
              <li key={e.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
                <DateTile date={e.startsAt} />
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-slate-900">{pick(e, 'title')}</h3>
                  <div className="text-sm font-medium text-brand-600">{fmtDate(e.startsAt)}</div>
                  {pick(e, 'description') && <p className="mt-1 text-sm text-slate-600">{pick(e, 'description')}</p>}
                  <div className="mt-2">
                    <EventMeta e={e} />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
