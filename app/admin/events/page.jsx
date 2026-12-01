'use client';

import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Pencil, Trash2 } from 'lucide-react';
import { useI18n } from '@/components/I18nProvider';
import { Empty, PageTitle, Spinner } from '@/components/ui';
import { CrudModal, confirmAndDelete, useCrudForm } from '@/components/crud';
import { DateTile, EventMeta } from '@/components/EventBits';
import { api } from '@/lib/api';

const EMPTY = { titleKk: '', titleRu: '', descriptionKk: '', descriptionRu: '', startsAt: '', format: 'offline', location: '' };

// ISO → значение для <input type="datetime-local"> в локальном времени
function toLocalInput(iso) {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
const toForm = (e) => ({ ...e, startsAt: toLocalInput(e.startsAt) });
const fromForm = (v) => ({ ...v, startsAt: v.startsAt ? new Date(v.startsAt).toISOString() : '' });

export default function AdminEventsPage() {
  const { t, pick, fmtDate, errMsg } = useI18n();
  const [items, setItems] = useState(null);

  const load = useCallback(() => {
    api('/api/events').then(setItems).catch(() => setItems([]));
  }, []);
  useEffect(load, [load]);

  const form = useCrudForm({ endpoint: '/api/events', empty: EMPTY, toForm, fromForm, onSaved: load });

  const fields = [
    { name: 'titleKk', label: t('titleKk'), required: true, half: true },
    { name: 'titleRu', label: t('titleRu'), required: true, half: true },
    { name: 'descriptionKk', label: t('descriptionKk'), type: 'textarea', half: true },
    { name: 'descriptionRu', label: t('descriptionRu'), type: 'textarea', half: true },
    { name: 'startsAt', label: t('startsAt'), type: 'datetime-local', required: true, half: true },
    {
      name: 'format',
      label: t('format'),
      type: 'select',
      half: true,
      options: [
        { value: 'offline', label: t('fmt_offline') },
        { value: 'online', label: t('fmt_online') },
      ],
    },
    { name: 'location', label: t('location'), required: true },
  ];

  const now = Date.now();

  return (
    <>
      <PageTitle
        title={t('eventsTitle')}
        action={
          <button className="btn-primary" onClick={form.openNew}>
            {t('addEvent')}
          </button>
        }
      />
      {!items ? (
        <Spinner />
      ) : items.length === 0 ? (
        <div className="card">
          <Empty icon={CalendarDays} />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((e) => {
            const past = new Date(e.startsAt).getTime() < now;
            return (
              <article key={e.id} className={`card flex gap-4 p-5 ${past ? 'opacity-60' : ''}`}>
                <DateTile date={e.startsAt} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-slate-900">{pick(e, 'title')}</h3>
                    <div className="-mr-2 -mt-1 flex shrink-0">
                      <button className="btn-icon" title={t('edit')} onClick={() => form.openEdit(e)}>
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        className="btn-icon hover:bg-rose-50 hover:text-rose-600"
                        title={t('delete')}
                        onClick={() => confirmAndDelete(`/api/events/${e.id}`, t('confirmDelete'), load, errMsg)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-0.5 text-sm font-medium text-brand-600">
                    {fmtDate(e.startsAt)} {past && <span className="ml-1 text-slate-400">· {t('pastEvent')}</span>}
                  </div>
                  {pick(e, 'description') && <p className="mt-2 text-sm text-slate-600">{pick(e, 'description')}</p>}
                  <div className="mt-3">
                    <EventMeta e={e} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <CrudModal form={form} fields={fields} titleNew={t('newEvent')} titleEdit={t('editEvent')} />
    </>
  );
}
