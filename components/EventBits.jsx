'use client';

import { Globe, MapPin } from 'lucide-react';
import { useI18n } from './I18nProvider';

export function EventMeta({ e }) {
  const { t } = useI18n();
  const online = e.format === 'online';
  const isUrl = /^https?:\/\//.test(e.location);
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
      <span className={`badge ${online ? 'bg-violet-50 text-violet-700 ring-violet-200' : 'bg-sky-50 text-sky-700 ring-sky-200'}`}>
        {online ? <Globe className="h-3.5 w-3.5" /> : <MapPin className="h-3.5 w-3.5" />}
        {t(`fmt_${e.format}`)}
      </span>
      {isUrl ? (
        <a href={e.location} target="_blank" rel="noreferrer" className="min-w-0 truncate text-brand-600 hover:underline">
          {e.location}
        </a>
      ) : (
        <span className="min-w-0 truncate">{e.location}</span>
      )}
    </div>
  );
}

export function DateTile({ date }) {
  const { locale } = useI18n();
  const d = new Date(date);
  return (
    <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-brand-50 text-brand-700">
      <span className="text-xl font-extrabold leading-none">{d.getDate()}</span>
      <span className="mt-1 text-[11px] font-semibold uppercase">{d.toLocaleString(locale, { month: 'short' })}</span>
    </div>
  );
}
