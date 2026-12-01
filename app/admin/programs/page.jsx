'use client';

import { useCallback, useEffect, useState } from 'react';
import { Briefcase, Building2, ExternalLink, GraduationCap, Pencil, PlayCircle, Rocket, Trash2 } from 'lucide-react';
import { useI18n } from '@/components/I18nProvider';
import { Empty, PageTitle, ProfileBadge, Spinner } from '@/components/ui';
import { CrudModal, confirmAndDelete, useCrudForm } from '@/components/crud';
import { api } from '@/lib/api';
import { PROFILES, splitList } from '@/lib/constants';

const EMPTY_PROGRAM = {
  nameKk: '', nameRu: '', profile: 'tech', subjectsKk: '', subjectsRu: '', descriptionKk: '', descriptionRu: '',
  careersKk: '', careersRu: '', employersKk: '', employersRu: '',
};
const EMPTY_SHOWCASE = { kind: 'tour', titleKk: '', titleRu: '', descriptionKk: '', descriptionRu: '', url: '' };

export default function AdminProgramsPage() {
  const { t, pick, errMsg } = useI18n();
  const [programs, setPrograms] = useState(null);
  const [showcase, setShowcase] = useState(null);

  const loadPrograms = useCallback(() => {
    api('/api/programs').then(setPrograms).catch(() => setPrograms([]));
  }, []);
  const loadShowcase = useCallback(() => {
    api('/api/showcase').then(setShowcase).catch(() => setShowcase([]));
  }, []);
  useEffect(() => {
    loadPrograms();
    loadShowcase();
  }, [loadPrograms, loadShowcase]);

  const pForm = useCrudForm({ endpoint: '/api/programs', empty: EMPTY_PROGRAM, onSaved: loadPrograms });
  const sForm = useCrudForm({ endpoint: '/api/showcase', empty: EMPTY_SHOWCASE, onSaved: loadShowcase });

  const programFields = [
    { name: 'nameKk', label: t('nameKk'), required: true, half: true },
    { name: 'nameRu', label: t('nameRu'), required: true, half: true },
    { name: 'profile', label: t('profile'), type: 'select', options: PROFILES.map((p) => ({ value: p, label: t(`profile_${p}`) })) },
    { name: 'subjectsKk', label: t('subjectsKk'), required: true, half: true },
    { name: 'subjectsRu', label: t('subjectsRu'), required: true, half: true },
    { name: 'descriptionKk', label: t('descriptionKk'), type: 'textarea', half: true },
    { name: 'descriptionRu', label: t('descriptionRu'), type: 'textarea', half: true },
    { name: 'careersKk', label: t('careersKk'), type: 'textarea', rows: 2, half: true },
    { name: 'careersRu', label: t('careersRu'), type: 'textarea', rows: 2, half: true },
    { name: 'employersKk', label: t('employersKk'), type: 'textarea', rows: 2, half: true },
    { name: 'employersRu', label: t('employersRu'), type: 'textarea', rows: 2, half: true },
  ];

  const showcaseFields = [
    {
      name: 'kind',
      label: t('kind'),
      type: 'select',
      options: [
        { value: 'tour', label: t('kind_tour') },
        { value: 'project', label: t('kind_project') },
      ],
    },
    { name: 'titleKk', label: t('titleKk'), required: true, half: true },
    { name: 'titleRu', label: t('titleRu'), required: true, half: true },
    { name: 'descriptionKk', label: t('descriptionKk'), type: 'textarea', half: true },
    { name: 'descriptionRu', label: t('descriptionRu'), type: 'textarea', half: true },
    { name: 'url', label: t('url'), placeholder: 'https://www.youtube.com/watch?v=…' },
  ];

  return (
    <>
      <PageTitle
        title={t('programsTitle')}
        subtitle={t('navPrograms')}
        action={
          <button className="btn-primary" onClick={pForm.openNew}>
            {t('addProgram')}
          </button>
        }
      />

      {!programs ? (
        <Spinner />
      ) : programs.length === 0 ? (
        <div className="card">
          <Empty icon={GraduationCap} />
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {programs.map((p) => (
            <article key={p.id} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <ProfileBadge profile={p.profile} />
                  <h3 className="mt-2 font-semibold text-slate-900">{pick(p, 'name')}</h3>
                  <div className="mt-1 text-sm text-slate-500">
                    {t('entSubjects')}: <span className="font-medium text-slate-700">{pick(p, 'subjects')}</span>
                  </div>
                </div>
                <div className="-mr-2 -mt-1 flex shrink-0">
                  <button className="btn-icon" title={t('edit')} onClick={() => pForm.openEdit(p)}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    className="btn-icon hover:bg-rose-50 hover:text-rose-600"
                    title={t('delete')}
                    onClick={() => confirmAndDelete(`/api/programs/${p.id}`, t('confirmDelete'), loadPrograms, errMsg)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              {pick(p, 'description') && <p className="mt-3 text-sm text-slate-600">{pick(p, 'description')}</p>}
              <div className="mt-4 grid gap-3 rounded-xl bg-slate-50 p-3 text-sm sm:grid-cols-2">
                <div>
                  <div className="mb-1 flex items-center gap-1.5 font-medium text-slate-700">
                    <Briefcase className="h-4 w-4 text-brand-500" /> {t('positions')}
                  </div>
                  <div className="text-slate-600">{splitList(pick(p, 'careers')).join(', ') || '—'}</div>
                </div>
                <div>
                  <div className="mb-1 flex items-center gap-1.5 font-medium text-slate-700">
                    <Building2 className="h-4 w-4 text-brand-500" /> {t('employers')}
                  </div>
                  <div className="text-slate-600">{splitList(pick(p, 'employers')).join(', ') || '—'}</div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="mb-5 mt-12 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-bold text-slate-900">{t('showcaseTitle')}</h2>
        <button className="btn-secondary" onClick={sForm.openNew}>
          {t('addShowcase')}
        </button>
      </div>

      {!showcase ? (
        <Spinner />
      ) : showcase.length === 0 ? (
        <div className="card">
          <Empty icon={PlayCircle} />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {showcase.map((s) => (
            <article key={s.id} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <span
                  className={`badge ${
                    s.kind === 'tour' ? 'bg-brand-50 text-brand-700 ring-brand-200' : 'bg-violet-50 text-violet-700 ring-violet-200'
                  }`}
                >
                  {s.kind === 'tour' ? <PlayCircle className="h-3.5 w-3.5" /> : <Rocket className="h-3.5 w-3.5" />}
                  {t(`kind_${s.kind}`)}
                </span>
                <div className="-mr-2 -mt-1 flex">
                  <button className="btn-icon" onClick={() => sForm.openEdit(s)}>
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    className="btn-icon hover:bg-rose-50 hover:text-rose-600"
                    onClick={() => confirmAndDelete(`/api/showcase/${s.id}`, t('confirmDelete'), loadShowcase, errMsg)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <h3 className="mt-3 font-semibold text-slate-900">{pick(s, 'title')}</h3>
              <p className="mt-1 flex-1 text-sm text-slate-600">{pick(s, 'description')}</p>
              {s.url && (
                <a href={s.url} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 truncate text-sm font-medium text-brand-600 hover:underline">
                  <ExternalLink className="h-4 w-4 shrink-0" /> <span className="truncate">{s.url}</span>
                </a>
              )}
            </article>
          ))}
        </div>
      )}

      <CrudModal form={pForm} fields={programFields} titleNew={t('newProgram')} titleEdit={t('editProgram')} />
      <CrudModal form={sForm} fields={showcaseFields} titleNew={t('newShowcase')} titleEdit={t('editShowcase')} />
    </>
  );
}
