'use client';

import { useCallback, useEffect, useState } from 'react';
import { MessageSquare, School, User, Clock, CheckCircle2 } from 'lucide-react';
import { useI18n } from '@/components/I18nProvider';
import { Alert, Empty, PageTitle, Spinner, StatusBadge } from '@/components/ui';
import { api } from '@/lib/api';

function QuestionCard({ q, onSaved }) {
  const { t, pick, fmtDate, errMsg } = useI18n();
  const [editing, setEditing] = useState(q.status !== 'answered');
  const [answer, setAnswer] = useState(q.answer || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function save() {
    setSaving(true);
    setError('');
    try {
      await api(`/api/questions/${q.id}`, { method: 'PUT', body: { answer } });
      setEditing(false);
      onSaved();
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900">
            <School className="h-4 w-4 text-brand-500" />
            {pick(q.school, 'name')}
            <span className="font-mono text-xs font-medium text-slate-400">{q.school.login}</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <User className="h-4 w-4" /> {q.authorName}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4" /> {fmtDate(q.createdAt)}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="badge bg-slate-50 text-slate-600 ring-slate-200">{t(`topic_${q.topic}`)}</span>
          <StatusBadge status={q.status} admin />
        </div>
      </div>

      <p className="mt-4 whitespace-pre-line rounded-xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">{q.text}</p>

      <div className="mt-4">
        {editing ? (
          <div className="space-y-3">
            <label className="label" htmlFor={`a-${q.id}`}>{t('answerLabel')}</label>
            <textarea
              id={`a-${q.id}`}
              rows={4}
              className="input"
              placeholder={t('answerPlaceholder')}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />
            <Alert>{error}</Alert>
            <div className="flex justify-end gap-2">
              {q.status === 'answered' && (
                <button className="btn-ghost" onClick={() => { setAnswer(q.answer); setEditing(false); }}>
                  {t('cancel')}
                </button>
              )}
              <button className="btn-primary" onClick={save} disabled={saving || !answer.trim()}>
                {t('saveAnswer')}
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800">
                <CheckCircle2 className="h-4 w-4" /> {t('answerLabel')}
              </span>
              <span className="text-xs text-emerald-700">
                {q.answeredAt && `${t('answeredAt')}: ${fmtDate(q.answeredAt)}`}
              </span>
            </div>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">{q.answer}</p>
            <button className="btn-ghost mt-2 px-2 py-1 text-xs" onClick={() => setEditing(true)}>
              {t('editAnswer')}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

export default function AdminQuestionsPage() {
  const { t, pick } = useI18n();
  const [status, setStatus] = useState('all');
  const [schoolId, setSchoolId] = useState('');
  const [schools, setSchools] = useState([]);
  const [items, setItems] = useState(null);

  useEffect(() => {
    api('/api/schools').then(setSchools).catch(() => {});
  }, []);

  const load = useCallback(() => {
    const qs = new URLSearchParams();
    if (status !== 'all') qs.set('status', status);
    if (schoolId) qs.set('schoolId', schoolId);
    api(`/api/questions?${qs}`).then(setItems).catch(() => setItems([]));
  }, [status, schoolId]);
  useEffect(load, [load]);

  const filters = [
    ['all', t('filterAll')],
    ['new', t('filterNew')],
    ['answered', t('filterAnswered')],
  ];

  return (
    <>
      <PageTitle title={t('questionsTitle')} />
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {filters.map(([v, l]) => (
            <button key={v} className={status === v ? 'chip-on' : 'chip-off'} onClick={() => setStatus(v)}>
              {l}
            </button>
          ))}
        </div>
        <select className="input sm:w-72" value={schoolId} onChange={(e) => setSchoolId(e.target.value)}>
          <option value="">{t('allSchools')}</option>
          {schools.map((s) => (
            <option key={s.id} value={s.id}>
              {pick(s, 'name')} ({s.login})
            </option>
          ))}
        </select>
      </div>

      {!items ? (
        <Spinner />
      ) : items.length === 0 ? (
        <div className="card">
          <Empty icon={MessageSquare} />
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((q) => (
            <QuestionCard key={`${q.id}-${q.status}-${q.answeredAt}`} q={q} onSaved={load} />
          ))}
        </div>
      )}
    </>
  );
}
