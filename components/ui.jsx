'use client';

import { useEffect } from 'react';
import { GraduationCap, Loader2, X } from 'lucide-react';
import { useI18n } from './I18nProvider';
import { PROFILE_STYLES } from '@/lib/constants';

export function LangSwitch({ className = '' }) {
  const { lang, setLang } = useI18n();
  const item = (code, label) => (
    <button
      type="button"
      onClick={() => setLang(code)}
      aria-pressed={lang === code}
      className={`rounded-lg px-2.5 py-1 text-xs font-bold tracking-wide transition ${
        lang === code ? 'bg-brand-500 text-white shadow-sm' : 'text-slate-500 hover:text-brand-600'
      }`}
    >
      {label}
    </button>
  );
  return (
    <div className={`inline-flex items-center gap-0.5 rounded-xl border border-slate-200 bg-white p-1 ${className}`}>
      {item('kk', 'ҚАЗ')}
      <span className="text-slate-300">|</span>
      {item('ru', 'РУС')}
    </div>
  );
}

export function BrandMark({ compact = false }) {
  const { t } = useI18n();
  return (
    <div className="flex min-w-0 items-center gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500 text-white shadow-lift">
        <GraduationCap className="h-6 w-6" />
      </div>
      <div className="min-w-0 leading-tight">
        <div className={`truncate font-bold text-slate-900 ${compact ? 'text-sm' : 'text-sm sm:text-base'}`}>
          {t('brandName')}
        </div>
        <div className="truncate text-xs font-medium text-brand-600">{t('brandUnit')}</div>
      </div>
    </div>
  );
}

export function Spinner({ label }) {
  const { t } = useI18n();
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin text-brand-500" />
      {label ?? t('loading')}
    </div>
  );
}

export function Empty({ text, icon: Icon }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-12 text-center text-sm text-slate-500">
      {Icon && <Icon className="h-8 w-8 text-slate-300" />}
      {text ?? t('empty')}
    </div>
  );
}

export function Alert({ kind = 'error', children }) {
  if (!children) return null;
  const styles =
    kind === 'success'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : 'border-rose-200 bg-rose-50 text-rose-700';
  return <div className={`rounded-xl border px-3.5 py-2.5 text-sm ${styles}`}>{children}</div>;
}

export function Modal({ open, title, onClose, children, footer, wide = false }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="absolute inset-0" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        className={`relative flex max-h-[92vh] w-full flex-col rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl ${
          wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'
        }`}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="close">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

/**
 * Универсальный генератор полей формы.
 * fields: [{ name, label, type: 'text'|'textarea'|'select'|'datetime-local'|'password', options:[{value,label}], half, required }]
 */
export function FormFields({ fields, values, onChange, errorField }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {fields.map((f) => {
        const common = {
          id: `f-${f.name}`,
          name: f.name,
          value: values[f.name] ?? '',
          onChange: (e) => onChange(f.name, e.target.value),
          required: f.required,
          placeholder: f.placeholder,
          className: `input ${errorField === f.name ? 'border-rose-400 ring-4 ring-rose-100' : ''}`,
        };
        let control;
        if (f.type === 'textarea') control = <textarea rows={f.rows || 3} {...common} />;
        else if (f.type === 'select')
          control = (
            <select {...common}>
              {f.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          );
        else control = <input type={f.type || 'text'} inputMode={f.inputMode} maxLength={f.maxLength} {...common} />;
        return (
          <div key={f.name} className={f.half ? '' : 'sm:col-span-2'}>
            <label htmlFor={common.id} className="label">
              {f.label}
              {f.required && <span className="ml-0.5 text-rose-500">*</span>}
            </label>
            {control}
            {f.hint && <p className="mt-1 text-xs text-slate-500">{f.hint}</p>}
          </div>
        );
      })}
    </div>
  );
}

export function ProfileBadge({ profile }) {
  const { t } = useI18n();
  const s = PROFILE_STYLES[profile] || PROFILE_STYLES.tech;
  return (
    <span className={`badge ${s.soft}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {t(`profile_${profile}`)}
    </span>
  );
}

export function StatusBadge({ status, admin = false }) {
  const { t } = useI18n();
  return status === 'answered' ? (
    <span className="badge bg-emerald-50 text-emerald-700 ring-emerald-200">{t('statusAnswered')}</span>
  ) : (
    <span className="badge bg-amber-50 text-amber-700 ring-amber-200">{t(admin ? 'statusNewAdmin' : 'statusNew')}</span>
  );
}

export function ProfileBars({ scores, size = 'md' }) {
  const { t } = useI18n();
  return (
    <div className={size === 'sm' ? 'space-y-1.5' : 'space-y-4'}>
      {['tech', 'science', 'humanities'].map((p) => (
        <div key={p}>
          <div className={`mb-1 flex items-center justify-between ${size === 'sm' ? 'text-xs' : 'text-sm'}`}>
            <span className="font-medium text-slate-700">{t(`profile_${p}`)}</span>
            <span className="font-semibold text-slate-900">{scores[p]}%</span>
          </div>
          <div className={`overflow-hidden rounded-full bg-slate-100 ${size === 'sm' ? 'h-1.5' : 'h-3'}`}>
            <div
              className={`h-full rounded-full ${PROFILE_STYLES[p].bar} transition-all duration-700`}
              style={{ width: `${scores[p]}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function PageTitle({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}
