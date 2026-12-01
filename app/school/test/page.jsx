'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardList, RotateCcw, Trophy } from 'lucide-react';
import { useI18n } from '@/components/I18nProvider';
import { Alert, ProfileBadge, ProfileBars } from '@/components/ui';
import { ProgramCard } from '@/components/ProgramCard';
import { api } from '@/lib/api';
import { TEST_QUESTIONS } from '@/lib/testQuestions';
import { PROFILE_STYLES } from '@/lib/constants';

export default function SchoolTestPage() {
  const { t, lang, errMsg } = useI18n();
  const [stage, setStage] = useState('intro'); // intro | quiz | result
  const [studentName, setStudentName] = useState('');
  const [grade, setGrade] = useState(11);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState(Array(TEST_QUESTIONS.length).fill(null));
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);

  const total = TEST_QUESTIONS.length;
  const q = TEST_QUESTIONS[step];
  const answered = answers.filter((a) => a !== null).length;
  const progress = stage === 'result' ? 100 : Math.round((answered / total) * 100);

  function choose(i) {
    const next = [...answers];
    next[step] = i;
    setAnswers(next);
    if (step < total - 1) setTimeout(() => setStep((s) => Math.min(s + 1, total - 1)), 220);
  }

  async function submit() {
    setSending(true);
    setError('');
    try {
      const data = await api('/api/results', { method: 'POST', body: { studentName, grade, answers } });
      setResult(data);
      setStage('result');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setSending(false);
    }
  }

  function restart() {
    setStage('intro');
    setStudentName('');
    setStep(0);
    setAnswers(Array(total).fill(null));
    setResult(null);
  }

  if (stage === 'intro') {
    return (
      <div className="mx-auto max-w-xl">
        <div className="card p-6 sm:p-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <ClipboardList className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-slate-900">{t('testTitle')}</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{t('testIntro')}</p>
          <form
            className="mt-6 space-y-5"
            onSubmit={(e) => {
              e.preventDefault();
              if (studentName.trim()) setStage('quiz');
            }}
          >
            <div>
              <label className="label" htmlFor="sn">{t('studentName')}</label>
              <input
                id="sn"
                className="input"
                placeholder={t('studentNamePlaceholder')}
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                required
              />
            </div>
            <div>
              <span className="label">{t('grade')}</span>
              <div className="grid grid-cols-2 gap-3">
                {[10, 11].map((g) => (
                  <button
                    type="button"
                    key={g}
                    onClick={() => setGrade(g)}
                    className={`rounded-xl border-2 px-4 py-3 text-sm font-semibold transition ${
                      grade === g ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-slate-200 text-slate-600 hover:border-brand-200'
                    }`}
                  >
                    {t('gradeN', { n: g })}
                  </button>
                ))}
              </div>
            </div>
            <button type="submit" className="btn-primary w-full py-3" disabled={!studentName.trim()}>
              {t('startTest')} <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (stage === 'result' && result) {
    const r = result.result;
    return (
      <div className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <section className="card p-6 sm:p-8">
            <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> {t('resultSaved')}
            </div>
            <h1 className="mt-3 text-2xl font-bold text-slate-900">{t('resultTitle')}</h1>
            <p className="text-sm text-slate-500">
              {r.studentName} · {t('gradeN', { n: r.grade })}
            </p>
            <div className="mt-6">
              <ProfileBars scores={r} />
            </div>
          </section>
          <section className={`card relative overflow-hidden p-6 sm:p-8`}>
            <div className={`absolute inset-x-0 top-0 h-1.5 ${PROFILE_STYLES[r.leading].bar}`} />
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-500">
              <Trophy className="h-7 w-7" />
            </div>
            <div className="mt-4 text-sm font-medium text-slate-500">{t('leadingProfile')}</div>
            <div className="mt-2 flex items-center gap-3">
              <span className="text-3xl font-extrabold text-slate-900">{r[r.leading]}%</span>
              <ProfileBadge profile={r.leading} />
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-600">{t(`profileDesc_${r.leading}`)}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <button className="btn-secondary" onClick={restart}>
                <RotateCcw className="h-4 w-4" /> {t('retake')}
              </button>
              <Link href="/school/programs" className="btn-ghost">
                {t('cardProgramsBtn')} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </section>
        </div>

        <section>
          <h2 className="mb-4 text-lg font-bold text-slate-900">{t('recommended')}</h2>
          {result.programs.length === 0 ? (
            <div className="card p-6 text-sm text-slate-500">{t('noRecommended')}</div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {result.programs.map((p) => (
                <ProgramCard key={p.id} p={p} />
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // Анкета
  return (
    <div className="mx-auto max-w-2xl">
      <div className="card p-6 sm:p-8">
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-semibold text-brand-600">{t('questionOf', { n: step + 1, total })}</span>
          <span className="text-slate-500">{progress}%</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
          <div className="h-full rounded-full bg-brand-500 transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-2 flex gap-1">
          {TEST_QUESTIONS.map((_, i) => (
            <button
              key={i}
              aria-label={`${i + 1}`}
              onClick={() => (answers[i] !== null || i <= answered ? setStep(i) : null)}
              className={`h-1.5 flex-1 rounded-full transition ${
                i === step ? 'bg-brand-500' : answers[i] !== null ? 'bg-brand-200' : 'bg-slate-100'
              }`}
            />
          ))}
        </div>

        <h2 className="mt-7 text-xl font-bold leading-snug text-slate-900">{q[lang]}</h2>
        <div className="mt-5 space-y-3">
          {q.options.map((o, i) => {
            const selected = answers[step] === i;
            return (
              <button
                key={i}
                onClick={() => choose(i)}
                className={`flex w-full items-center gap-3 rounded-xl border-2 p-4 text-left text-sm font-medium transition ${
                  selected
                    ? 'border-brand-500 bg-brand-50 text-brand-800'
                    : 'border-slate-200 text-slate-700 hover:border-brand-300 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    selected ? 'bg-brand-500 text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {String.fromCharCode(65 + i)}
                </span>
                {o[lang]}
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          <Alert>{error}</Alert>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <button className="btn-ghost" onClick={() => (step === 0 ? setStage('intro') : setStep(step - 1))}>
            <ArrowLeft className="h-4 w-4" /> {t('back')}
          </button>
          {step < total - 1 ? (
            <button className="btn-primary" disabled={answers[step] === null} onClick={() => setStep(step + 1)}>
              {t('next')} <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button className="btn-primary" disabled={answered < total || sending} onClick={submit}>
              {t('finish')} <CheckCircle2 className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
