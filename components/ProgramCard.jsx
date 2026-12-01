'use client';

import { BookOpen, Briefcase, Building2 } from 'lucide-react';
import { useI18n } from './I18nProvider';
import { ProfileBadge } from './ui';
import { PROFILE_STYLES, splitList } from '@/lib/constants';

export function ProgramCard({ p }) {
  const { t, pick } = useI18n();
  const careers = splitList(pick(p, 'careers'));
  const employers = splitList(pick(p, 'employers'));
  return (
    <article className="card relative flex flex-col overflow-hidden p-5 sm:p-6">
      <div className={`absolute inset-y-0 left-0 w-1 ${PROFILE_STYLES[p.profile]?.bar}`} />
      <ProfileBadge profile={p.profile} />
      <h3 className="mt-3 text-lg font-bold text-slate-900">{pick(p, 'name')}</h3>
      <div className="mt-2 flex flex-wrap items-center gap-1.5 text-sm">
        <BookOpen className="h-4 w-4 text-brand-500" />
        <span className="text-slate-500">{t('entSubjects')}:</span>
        {splitList(pick(p, 'subjects')).map((s) => (
          <span key={s} className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
            {s}
          </span>
        ))}
      </div>
      {pick(p, 'description') && <p className="mt-3 text-sm leading-relaxed text-slate-600">{pick(p, 'description')}</p>}

      {(careers.length > 0 || employers.length > 0) && (
        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/80 p-4">
          <div className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">{t('employment')}</div>
          {careers.length > 0 && (
            <div className="mb-3">
              <div className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <Briefcase className="h-4 w-4 text-emerald-600" /> {t('positions')}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {careers.map((c) => (
                  <span key={c} className="rounded-full bg-white px-2.5 py-1 text-xs text-slate-700 ring-1 ring-slate-200">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}
          {employers.length > 0 && (
            <div>
              <div className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                <Building2 className="h-4 w-4 text-brand-600" /> {t('employers')}
              </div>
              <ul className="space-y-1 text-sm text-slate-600">
                {employers.map((e) => (
                  <li key={e} className="flex gap-2">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                    {e}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
