'use client';

import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Clock, Inbox, Send, User } from 'lucide-react';
import { useI18n } from '@/components/I18nProvider';
import { Alert, Empty, Spinner, StatusBadge } from '@/components/ui';
import { api } from '@/lib/api';
import { TOPICS } from '@/lib/constants';

const EMPTY = { authorName: '', topic: 'major', text: '' };

export default function SchoolConsultationsPage() {
  const { t, fmtDate, errMsg } = useI18n();
  const [form, setForm] = useState(EMPTY);
  const [items, setItems] = useState(null);
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState({ kind: '', text: '' });

  const load = useCallback(() => {
    api('/api/questions').then(setItems).catch(() => setItems([]));
  }, []);
  useEffect(load, [load]);

  async function submit(e) {
    e.preventDefault();
    setSending(true);
    setMsg({ kind: '', text: '' });
    try {
      await api('/api/questions', { method: 'POST', body: form });
      setForm({ ...EMPTY, authorName: form.authorName });
      setMsg({ kind: 'success', text: t('questionSent') });
      load();
    } catch (err) {
      setMsg({ kind: 'error', text: errMsg(err) });
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold text-slate-900">{t('consultTitle')}</h1>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Форма */}
        <section className="card p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-900">
            <Send className="h-5 w-5 text-brand-500" /> {t('askQuestion')}
          </h2>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="label" htmlFor="author">{t('nameAndGrade')}</label>
              <input
                id="author"
                className="input"
                placeholder={t('nameAndGradePlaceholder')}
                value={form.authorName}
                onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="topic">{t('chooseTopic')}</label>
              <select id="topic" className="input" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                {TOPICS.map((tp) => (
                  <option key={tp} value={tp}>
                    {t(`topic_${tp}`)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="text">{t('questionText')}</label>
              <textarea
                id="text"
                rows={6}
                className="input"
                placeholder={t('questionPlaceholder')}
                value={form.text}
                onChange={(e) => setForm({ ...form, text: e.target.value })}
                required
                minLength={5}
              />
            </div>
            <Alert kind={msg.kind}>{msg.text}</Alert>
            <button type="submit" className="btn-primary w-full py-3" disabled={sending}>
              {sending ? t('sending') : t('sendQuestion')}
            </button>
          </form>
        </section>

        {/* История */}
        <section>
          <h2 className="mb-4 text-lg font-bold text-slate-900">{t('history')}</h2>
          {!items ? (
            <Spinner />
          ) : items.length === 0 ? (
            <div className="card">
              <Empty icon={Inbox} text={t('noHistory')} />
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((q) => (
                <article key={q.id} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="badge bg-slate-50 text-slate-600 ring-slate-200">{t(`topic_${q.topic}`)}</span>
                    <StatusBadge status={q.status} />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-4 w-4" /> {q.authorName}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-4 w-4" /> {fmtDate(q.createdAt)}
                    </span>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-800">{q.text}</p>
                  {q.status === 'answered' ? (
                    <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">
                      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800">
                          <CheckCircle2 className="h-4 w-4" /> {t('answerLabel')}
                        </span>
                        {q.answeredAt && <span className="text-xs text-emerald-700">{fmtDate(q.answeredAt)}</span>}
                      </div>
                      <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">{q.answer}</p>
                    </div>
                  ) : (
                    <p className="mt-4 rounded-xl bg-amber-50/70 p-3 text-xs text-amber-800">{t('waitingAnswer')}</p>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
