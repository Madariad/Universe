// Общие константы и конфигурации моделей (используются и на клиенте, и на сервере).

export const PROFILES = ['tech', 'science', 'humanities'];
export const TOPICS = ['major', 'admission', 'math', 'excursion'];
export const EVENT_FORMATS = ['offline', 'online'];
export const SHOWCASE_KINDS = ['tour', 'project'];

export const PROFILE_STYLES = {
  tech: { bar: 'bg-brand-500', soft: 'bg-brand-50 text-brand-700 ring-brand-200', dot: 'bg-brand-500' },
  science: { bar: 'bg-emerald-500', soft: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500' },
  humanities: { bar: 'bg-amber-500', soft: 'bg-amber-50 text-amber-700 ring-amber-200', dot: 'bg-amber-500' },
};

export const EVENT_CONFIG = {
  fields: ['titleKk', 'titleRu', 'descriptionKk', 'descriptionRu', 'startsAt', 'format', 'location'],
  required: ['titleKk', 'titleRu', 'startsAt', 'format', 'location'],
  enums: { format: EVENT_FORMATS },
};

export const PROGRAM_CONFIG = {
  fields: [
    'nameKk', 'nameRu', 'profile', 'subjectsKk', 'subjectsRu', 'descriptionKk', 'descriptionRu',
    'careersKk', 'careersRu', 'employersKk', 'employersRu',
  ],
  required: ['nameKk', 'nameRu', 'profile', 'subjectsKk', 'subjectsRu'],
  enums: { profile: PROFILES },
};

export const SHOWCASE_CONFIG = {
  fields: ['kind', 'titleKk', 'titleRu', 'descriptionKk', 'descriptionRu', 'url'],
  required: ['kind', 'titleKk', 'titleRu'],
  enums: { kind: SHOWCASE_KINDS },
};

/** Ссылка на сайт прикладных задач по математике */
export const MATH_SITE_URL = process.env.NEXT_PUBLIC_MATH_SITE_URL || 'https://madariad.github.io/doc-mat/';

/** Преобразует ссылку YouTube в embed-URL (или null, если это не YouTube) */
export function youtubeEmbed(url) {
  if (!url) return null;
  try {
    const u = new URL(url);
    let id = null;
    if (u.hostname.includes('youtu.be')) id = u.pathname.slice(1);
    else if (u.hostname.includes('youtube.com')) {
      if (u.pathname.startsWith('/embed/')) id = u.pathname.split('/')[2];
      else if (u.pathname.startsWith('/shorts/')) id = u.pathname.split('/')[2];
      else id = u.searchParams.get('v');
    }
    return id ? `https://www.youtube.com/embed/${id}` : null;
  } catch {
    return null;
  }
}

export function splitList(str) {
  return (str || '')
    .split(/[,;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}
