'use client';

import { useCallback, useState } from 'react';
import { useI18n } from './I18nProvider';
import { Alert, FormFields, Modal } from './ui';
import { api } from '@/lib/api';

/**
 * Хук + модальное окно для типовых CRUD-форм.
 * endpoint — базовый URL API (например, '/api/events'),
 * empty — значения по умолчанию, toForm/fromForm — преобразования.
 */
export function useCrudForm({ endpoint, empty, toForm = (x) => x, fromForm = (x) => x, onSaved }) {
  const { errMsg } = useI18n();
  const [editing, setEditing] = useState(null); // null — закрыто, {} — новое, {id..} — редактирование
  const [values, setValues] = useState(empty);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const openNew = useCallback(() => {
    setValues(empty);
    setError(null);
    setEditing({});
  }, [empty]);

  const openEdit = useCallback(
    (item) => {
      setValues({ ...empty, ...toForm(item) });
      setError(null);
      setEditing(item);
    },
    [empty, toForm]
  );

  const close = useCallback(() => setEditing(null), []);
  const onChange = useCallback((name, value) => setValues((v) => ({ ...v, [name]: value })), []);

  const submit = useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      const body = fromForm(values);
      if (editing?.id) await api(`${endpoint}/${editing.id}`, { method: 'PUT', body });
      else await api(endpoint, { method: 'POST', body });
      setEditing(null);
      onSaved?.();
    } catch (e) {
      setError({ message: errMsg(e), field: e.field });
    } finally {
      setSaving(false);
    }
  }, [editing, endpoint, errMsg, fromForm, onSaved, values]);

  return { editing, values, setValues, onChange, error, saving, openNew, openEdit, close, submit };
}

export function CrudModal({ form, titleNew, titleEdit, fields, wide = true, children }) {
  const { t } = useI18n();
  return (
    <Modal
      open={form.editing !== null}
      title={form.editing?.id ? titleEdit : titleNew}
      onClose={form.close}
      wide={wide}
      footer={
        <>
          <button className="btn-ghost" onClick={form.close}>
            {t('cancel')}
          </button>
          <button className="btn-primary" onClick={form.submit} disabled={form.saving}>
            {t('save')}
          </button>
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.submit();
        }}
        className="space-y-4"
      >
        <FormFields fields={fields} values={form.values} onChange={form.onChange} errorField={form.error?.field} />
        {children}
        <Alert>{form.error?.message}</Alert>
        <button type="submit" className="hidden" />
      </form>
    </Modal>
  );
}

export async function confirmAndDelete(url, message, onDone, errMsg) {
  if (!window.confirm(message)) return;
  try {
    await api(url, { method: 'DELETE' });
    onDone?.();
  } catch (e) {
    window.alert(errMsg ? errMsg(e) : e.message);
  }
}
