'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { BarChart3, Download } from 'lucide-react';
import { useI18n } from '@/components/I18nProvider';
import { Empty, PageTitle, ProfileBadge, Spinner } from '@/components/ui';
import { api } from '@/lib/api';
import { PROFILES, PROFILE_STYLES } from '@/lib/constants';

export default function AdminResultsPage() {
  const { t, pick, lang, locale } = useI18n();
  const [schools, setSchools] = useState([]);
  const [schoolId, setSchoolId] = useState('');
  const [profile, setProfile] = useState('');
  const [items, setItems] = useState(null);

  useEffect(() => {
    api('/api/schools').then(setSchools).catch(() => {});
  }, []);

  const query = useMemo(() => {
    const qs = new URLSearchParams();
    if (schoolId) qs.set('schoolId', schoolId);
    if (profile) qs.set('profile', profile);
    return qs;
  }, [schoolId, profile]);

  const load = useCallback(() => {
    api(`/api/results?${query}`).then(setItems).catch(() => setItems([]));
  }, [query]);
  useEffect(load, [load]);

  // распределение по ведущему профилю с учётом фильтра по школе (без фильтра по профилю)
  const [distSource, setDistSource] = useState([]);
  useEffect(() => {
    const qs = new URLSearchParams();
    if (schoolId) qs.set('schoolId', schoolId);
    api(`/api/results?${qs}`).then(setDistSource).catch(() => setDistSource([]));
  }, [schoolId]);
  const dist = useMemo(() => {
    const c = { tech: 0, science: 0, humanities: 0 };
    distSource.forEach((r) => (c[r.leading] += 1));
    return c;
  }, [distSource]);
  const total = distSource.length;

  const exportUrl = `/api/results/export?${new URLSearchParams({ ...Object.fromEntries(query), lang })}`;
  const fmt = (d) => new Date(d).toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' });

  return (
    <>
      <PageTitle
        title={t('resultsTitle')}
        action={
          <a href={exportUrl} className="btn-primary" download>
            <Download className="h-4 w-4" /> {t('exportCsv')}
          </a>
        }
      />

      {/* Мини-сводка */}
      <div className="card mb-5 p-5">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900">{t('distribution')}</h2>
          <span className="text-sm text-slate-500">
            {t('totalResults')}: <b className="text-slate-900">{total}</b>
          </span>
        </div>
        <div className="mb-4 flex h-3 overflow-hidden rounded-full bg-slate-100">
          {total > 0 &&
            PROFILES.map((p) => (
              <div key={p} className={`${PROFILE_STYLES[p].bar} h-full transition-all`} style={{ width: `${(dist[p] / total) * 100}%` }} />
            ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {PROFILES.map((p) => (
            <button
              key={p}
              onClick={() => setProfile(profile === p ? '' : p)}
              className={`flex items-center justify-between rounded-xl border p-3 text-left transition ${
                profile === p ? 'border-brand-400 bg-brand-50' : 'border-slate-100 hover:border-brand-200'
              }`}
            >
              <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <span className={`h-2.5 w-2.5 rounded-full ${PROFILE_STYLES[p].dot}`} />
                {t(`profile_${p}`)}
              </span>
              <span className="text-sm font-bold text-slate-900">
                {dist[p]} <span className="font-medium text-slate-400">· {total ? Math.round((dist[p] / total) * 100) : 0}%</span>
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Фильтры */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <select className="input sm:w-72" value={schoolId} onChange={(e) => setSchoolId(e.target.value)}>
          <option value="">{t('allSchools')}</option>
          {schools.map((s) => (
            <option key={s.id} value={s.id}>
              {pick(s, 'name')} ({s.login})
            </option>
          ))}
        </select>
        <select className="input sm:w-60" value={profile} onChange={(e) => setProfile(e.target.value)}>
          <option value="">{t('allProfiles')}</option>
          {PROFILES.map((p) => (
            <option key={p} value={p}>
              {t(`profile_${p}`)}
            </option>
          ))}
        </select>
      </div>

      <div className="card overflow-hidden">
        {!items ? (
          <Spinner />
        ) : items.length === 0 ? (
          <Empty icon={BarChart3} />
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[860px] divide-y divide-slate-100 lg:min-w-full">
              <thead className="bg-slate-50/70">
                <tr>
                  <th className="th">{t('colDate')}</th>
                  <th className="th">{t('colSchool')}</th>
                  <th className="th">{t('colName')}</th>
                  <th className="th">{t('colGrade')}</th>
                  <th className="th">{t('colLeading')}</th>
                  <th className="th text-right">{t('profile_tech')}</th>
                  <th className="th text-right">{t('profile_science')}</th>
                  <th className="th text-right">{t('profile_humanities')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60">
                    <td className="td whitespace-nowrap text-slate-500">{fmt(r.createdAt)}</td>
                    <td className="td">{pick(r.school, 'name')}</td>
                    <td className="td font-medium text-slate-900">{r.studentName}</td>
                    <td className="td">{r.grade}</td>
                    <td className="td">
                      <ProfileBadge profile={r.leading} />
                    </td>
                    {PROFILES.map((p) => (
                      <td key={p} className={`td text-right tabular-nums ${r.leading === p ? 'font-bold text-slate-900' : ''}`}>
                        {r[p]}%
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
