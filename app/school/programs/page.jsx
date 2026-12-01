'use client';

import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, PlayCircle, Rocket, Search, SearchX } from 'lucide-react';
import { useI18n } from '@/components/I18nProvider';
import { Empty, Spinner } from '@/components/ui';
import { ProgramCard } from '@/components/ProgramCard';
import { api } from '@/lib/api';
import { PROFILES, youtubeEmbed } from '@/lib/constants';

function TourBlock({ item }) {
  const { t, pick } = useI18n();
  const embed = youtubeEmbed(item.url);
  return (
    <article className="card overflow-hidden">
      {embed ? (
        <div className="aspect-video w-full bg-slate-900">
          <iframe
            src={embed}
            title={pick(item, 'title')}
            className="h-full w-full"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : (
        <div className="flex aspect-video w-full items-center justify-center bg-gradient-to-br from-brand-500 to-brand-800">
          <PlayCircle className="h-16 w-16 text-white/80" />
        </div>
      )}
      <div className="p-5">
        <h3 className="font-bold text-slate-900">{pick(item, 'title')}</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">{pick(item, 'description')}</p>
        {item.url && !embed && (
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="btn-primary mt-4">
            {t('openTour')} <ExternalLink className="h-4 w-4" />
          </a>
        )}
      </div>
    </article>
  );
}

export default function SchoolProgramsPage() {
  const { t, pick } = useI18n();
  const [programs, setPrograms] = useState(null);
  const [showcase, setShowcase] = useState([]);
  const [profile, setProfile] = useState('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    api('/api/programs').then(setPrograms).catch(() => setPrograms([]));
    api('/api/showcase').then(setShowcase).catch(() => setShowcase([]));
  }, []);

  const filtered = useMemo(() => {
    if (!programs) return [];
    const q = query.trim().toLowerCase();
    return programs.filter((p) => {
      if (profile !== 'all' && p.profile !== profile) return false;
      if (!q) return true;
      const hay = [
        p.nameKk, p.nameRu, p.subjectsKk, p.subjectsRu, p.descriptionKk, p.descriptionRu,
        p.careersKk, p.careersRu, p.employersKk, p.employersRu,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [programs, profile, query]);

  const tours = showcase.filter((s) => s.kind === 'tour');
  const projects = showcase.filter((s) => s.kind === 'project');

  return (
    <div className="space-y-10">
      <section>
        <h1 className="text-2xl font-bold text-slate-900">{t('programsPageTitle')}</h1>
        <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {['all', ...PROFILES].map((p) => (
              <button key={p} onClick={() => setProfile(p)} className={profile === p ? 'chip-on' : 'chip-off'}>
                {p === 'all' ? t('all') : t(`profile_${p}`)}
              </button>
            ))}
          </div>
          <div className="relative lg:w-96">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="input pl-9"
              placeholder={t('searchPlaceholder')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label={t('search')}
            />
          </div>
        </div>

        <div className="mt-6">
          {!programs ? (
            <Spinner />
          ) : filtered.length === 0 ? (
            <div className="card">
              <Empty icon={SearchX} text={t('nothingFound')} />
            </div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-2">
              {filtered.map((p) => (
                <ProgramCard key={p.id} p={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section>
        <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-slate-900">
          <PlayCircle className="h-6 w-6 text-brand-500" /> {t('tourSection')}
        </h2>
        {tours.length === 0 ? (
          <div className="card">
            <Empty />
          </div>
        ) : (
          <div className={`grid gap-5 ${tours.length > 1 ? 'lg:grid-cols-2' : ''}`}>
            {tours.map((tour) => (
              <TourBlock key={tour.id} item={tour} />
            ))}
          </div>
        )}

        {projects.length > 0 && (
          <>
            <h3 className="mb-4 mt-8 flex items-center gap-2 text-lg font-bold text-slate-900">
              <Rocket className="h-5 w-5 text-violet-500" /> {t('projectsSection')}
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => (
                <article key={p.id} className="card flex flex-col p-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                    <Rocket className="h-5 w-5" />
                  </div>
                  <h4 className="mt-4 font-semibold text-slate-900">{pick(p, 'title')}</h4>
                  <p className="mt-1 flex-1 text-sm leading-relaxed text-slate-600">{pick(p, 'description')}</p>
                  {p.url && (
                    <a href={p.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:underline">
                      {t('openLink')} <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
