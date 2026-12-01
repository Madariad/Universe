'use client';

import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, ClipboardCheck, KeyRound, MessageSquare, Pencil, School, Trash2 } from 'lucide-react';
import { useI18n } from '@/components/I18nProvider';
import { Empty, PageTitle, Spinner } from '@/components/ui';
import { CrudModal, confirmAndDelete, useCrudForm } from '@/components/crud';
import { api } from '@/lib/api';

const EMPTY = { nameKk: '', nameRu: '', districtKk: '', districtRu: '', districtCode: '', schoolNumber: '', password: '' };
const toForm = (s) => ({ ...s, password: '' });
const digits2 = (v) => v.replace(/\D/g, '').slice(0, 2);

export default function AdminSchoolsPage() {
  const { t, pick, errMsg } = useI18n();
  const [schools, setSchools] = useState(null);
  const [stats, setStats] = useState(null);

  const load = useCallback(() => {
    api('/api/schools').then(setSchools).catch(() => setSchools([]));
    api('/api/stats').then(setStats).catch(() => {});
  }, []);
  useEffect(load, [load]);

  const form = useCrudForm({ endpoint: '/api/schools', empty: EMPTY, toForm, onSaved: load });
  const onChange = form.onChange;
  form.onChange = (name, value) =>
    onChange(name, name === 'districtCode' || name === 'schoolNumber' ? digits2(value) : value);

  const { districtCode, schoolNumber } = form.values;
  const previewLogin = `19${(districtCode || '').padEnd(2, '•')}${(schoolNumber || '').padEnd(2, '•')}`;
  const isEdit = Boolean(form.editing?.id);

  const fields = [
    { name: 'nameKk', label: t('schoolNameKk'), required: true, half: true },
    { name: 'nameRu', label: t('schoolNameRu'), required: true, half: true },
    { name: 'districtKk', label: t('districtKk'), required: true, half: true },
    { name: 'districtRu', label: t('districtRu'), required: true, half: true },
    { name: 'districtCode', label: t('districtCode'), required: true, half: true, inputMode: 'numeric', placeholder: '11' },
    { name: 'schoolNumber', label: t('schoolNumber'), required: true, half: true, inputMode: 'numeric', placeholder: '07' },
    { name: 'password', type: 'text', label: isEdit ? t('passwordKeep') : t('passwordNew'), required: !isEdit },
  ];

  const kpis = [
    { label: t('kpiSchools'), value: stats?.schools, icon: School, cls: 'bg-brand-50 text-brand-600' },
    { label: t('kpiResults'), value: stats?.results, icon: ClipboardCheck, cls: 'bg-emerald-50 text-emerald-600' },
    { label: t('kpiNewQuestions'), value: stats?.newQuestions, icon: MessageSquare, cls: 'bg-amber-50 text-amber-600' },
    { label: t('kpiEvents'), value: stats?.events, icon: CalendarDays, cls: 'bg-violet-50 text-violet-600' },
  ];

  return (
    <>
      <PageTitle title={t('navSchools')} subtitle={t('adminCabinet')} />

      <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {kpis.map(({ label, value, icon: Icon, cls }) => (
          <div key={label} className="card flex items-center gap-4 p-4 sm:p-5">
            <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${cls}`}>
              <Icon className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <div className="text-2xl font-extrabold text-slate-900">{value ?? '—'}</div>
              <div className="truncate text-xs font-medium text-slate-500 sm:text-sm">{label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <h2 className="text-base font-semibold text-slate-900">{t('schoolsTitle')}</h2>
          <button className="btn-primary" onClick={form.openNew}>
            {t('addSchool')}
          </button>
        </div>

        {!schools ? (
          <Spinner />
        ) : schools.length === 0 ? (
          <Empty icon={School} />
        ) : (
          <>
            {/* Таблица (планшет/десктоп) */}
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full divide-y divide-slate-100">
                <thead className="bg-slate-50/70">
                  <tr>
                    <th className="th">{t('colSchool')}</th>
                    <th className="th">{t('colDistrict')}</th>
                    <th className="th">{t('colLogin')}</th>
                    <th className="th text-right">{t('actions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {schools.map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/60">
                      <td className="td font-medium text-slate-900">{pick(s, 'name')}</td>
                      <td className="td">{pick(s, 'district')}</td>
                      <td className="td">
                        <span className="rounded-lg bg-brand-50 px-2 py-1 font-mono text-sm font-semibold text-brand-700">{s.login}</span>
                      </td>
                      <td className="td text-right">
                        <button className="btn-icon" title={t('edit')} onClick={() => form.openEdit(s)}>
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          className="btn-icon hover:bg-rose-50 hover:text-rose-600"
                          title={t('delete')}
                          onClick={() => confirmAndDelete(`/api/schools/${s.id}`, t('confirmDeleteSchool'), load, errMsg)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {/* Карточки (мобильные) */}
            <ul className="divide-y divide-slate-100 md:hidden">
              {schools.map((s) => (
                <li key={s.id} className="flex items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <div className="font-medium text-slate-900">{pick(s, 'name')}</div>
                    <div className="text-sm text-slate-500">{pick(s, 'district')}</div>
                    <span className="mt-1 inline-block rounded-lg bg-brand-50 px-2 py-0.5 font-mono text-xs font-semibold text-brand-700">{s.login}</span>
                  </div>
                  <div className="flex shrink-0">
                    <button className="btn-icon" onClick={() => form.openEdit(s)}>
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      className="btn-icon hover:text-rose-600"
                      onClick={() => confirmAndDelete(`/api/schools/${s.id}`, t('confirmDeleteSchool'), load, errMsg)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <CrudModal form={form} fields={fields} titleNew={t('newSchool')} titleEdit={t('editSchool')}>
        <div className="flex items-center gap-3 rounded-xl border border-brand-100 bg-brand-50 p-4">
          <KeyRound className="h-5 w-5 shrink-0 text-brand-600" />
          <div className="min-w-0">
            <div className="text-xs text-slate-500">
              {t('generatedLogin')} · {t('loginFormula')}
            </div>
            <div className="font-mono text-xl font-bold tracking-widest text-brand-700">{previewLogin}</div>
          </div>
        </div>
      </CrudModal>
    </>
  );
}
