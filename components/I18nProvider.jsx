'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { dict } from '@/lib/i18n';

const I18nContext = createContext(null);
const STORAGE_KEY = 'zhu_lang';

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState('kk');

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'kk' || saved === 'ru') setLangState(saved);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((l) => {
    setLangState(l);
    window.localStorage.setItem(STORAGE_KEY, l);
  }, []);

  const value = useMemo(() => {
    const locale = lang === 'kk' ? 'kk-KZ' : 'ru-RU';
    const t = (key, vars) => {
      let s = dict[lang][key] ?? dict.ru[key] ?? key;
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
      return s;
    };
    /** Выбор локализованного поля: pick(obj, 'name') → obj.nameKk | obj.nameRu */
    const pick = (obj, base) => {
      if (!obj) return '';
      const kk = obj[`${base}Kk`];
      const ru = obj[`${base}Ru`];
      return lang === 'kk' ? kk || ru || '' : ru || kk || '';
    };
    const fmtDate = (d, withTime = true) =>
      new Date(d).toLocaleString(locale, {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
      });
    const errMsg = (e) => t(`err_${e?.code || 'network'}`);
    return { lang, setLang, t, pick, fmtDate, locale, errMsg };
  }, [lang, setLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
