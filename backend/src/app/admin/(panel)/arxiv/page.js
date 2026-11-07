'use client';

import { useEffect, useState } from 'react';
import { useAdmin } from '@/components/AdminShell';
import { JsonValue } from '@/components/JsonForm';
import { Field, Icon, LoadState, Modal, PageHead, Pagination, SaveButton, SearchBox, StatusBadge, Tabs, api, useDebounced, useFeedback, useLoad } from '@/components/ui';
import { fmtDate } from '@/lib/format';

const SIZE = 15;

function MaterialForm({ id, onClose, onSaved }) {
  const { toast } = useFeedback();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    api(`/materiallar/${id}`).then(setForm).catch((e) => setLoadError(e.message));
  }, [id]);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: false }));
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api(`/materiallar/${id}`, { method: 'PUT', body: form });
      toast('Saqlandi');
      onSaved();
    } catch (err) {
      setErrors(err.fields ?? {});
      toast(err.message, 'err');
      setSaving(false);
    }
  };

  return (
    <Modal title="Materialni tahrirlash" onClose={onClose} size="lg">
      {!form ? <LoadState loading={!loadError} error={loadError} /> : (
        <form className="a-stack" onSubmit={save} noValidate>
          <Field label="Sarlavha" required error={errors.title}><textarea rows={2} value={form.title} onChange={set('title')} /></Field>
          <div className="a-grid">
            <Field label="Sana" error={errors.date}><input type="date" value={form.date} onChange={set('date')} /></Field>
            <Field label="Holat">
              <select value={form.status} onChange={set('status')}>
                <option value="published">E’lon qilingan</option>
                <option value="draft">Qoralama (saytda ko‘rinmaydi)</option>
              </select>
            </Field>
          </div>
          <h3>Matn bloklari</h3>
          <JsonValue value={form.blocks} onChange={(blocks) => setForm((f) => ({ ...f, blocks }))} />
          <div className="a-modal__foot">
            <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qilish</button>
            <SaveButton saving={saving} />
          </div>
        </form>
      )}
    </Modal>
  );
}

function Materials() {
  const { toast, confirm } = useFeedback();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const dq = useDebounced(q);
  const { data, loading, error, reload } = useLoad(`/materiallar?${new URLSearchParams({ page, size: SIZE, ...(dq && { q: dq }) })}`);

  const remove = async (it) => {
    const ok = await confirm({ title: 'Materialni o‘chirish', text: `“${it.title.slice(0, 120)}” saytdan butunlay o‘chiriladi. Unga olib boruvchi havolalar ishlamay qoladi.`, action: 'O‘chirish', danger: true });
    if (!ok) return;
    try {
      await api(`/materiallar/${it.id}`, { method: 'DELETE' });
      toast('O‘chirildi');
      reload();
    } catch (e) { toast(e.message, 'err'); }
  };

  return (
    <section className="a-card">
      <div className="a-toolbar">
        <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Sarlavha bo‘yicha qidirish" />
        {data && <span className="a-toolbar__count">Topildi: {data.total}</span>}
      </div>
      <LoadState loading={loading} error={error} onRetry={reload} empty={!data?.items?.length}>
        <div className="a-tablewrap">
          <table className="a-table">
            <thead><tr><th>Sarlavha</th><th>Sana</th><th className="a-hide-sm">Holat</th><th /></tr></thead>
            <tbody>
              {data?.items.map((it) => (
                <tr key={it.id}>
                  <td>
                    <button type="button" className="a-table__title a-clamp" style={{ textAlign: 'left' }} onClick={() => setEditing(it.id)}>{it.title}</button>
                    <span className="a-table__sub">№{it.id}{it.edited_at ? ' · tahrirlangan' : ''}</span>
                  </td>
                  <td className="a-table__nowrap">{it.date ? fmtDate(it.date) : '—'}</td>
                  <td className="a-hide-sm"><StatusBadge status={it.status} /></td>
                  <td className="a-table__actions">
                    <a className="a-iconbtn" href={`/material/${it.id}`} target="_blank" rel="noopener noreferrer" aria-label="Saytda ko‘rish"><Icon name="external" /></a>
                    <button type="button" className="a-iconbtn" onClick={() => setEditing(it.id)} aria-label="Tahrirlash"><Icon name="edit" /></button>
                    <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => remove(it)} aria-label="O‘chirish"><Icon name="trash" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} size={SIZE} total={data?.total ?? 0} onChange={setPage} />
      </LoadState>
      {editing && <MaterialForm id={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </section>
  );
}

function OldFiles() {
  const { toast, confirm } = useFeedback();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const dq = useDebounced(q);
  const { data, loading, error, reload } = useLoad(`/oak-files?${new URLSearchParams({ page, size: SIZE, ...(dq && { q: dq }) })}`);

  const remove = async (f) => {
    const ok = await confirm({ title: 'Faylni o‘chirish', text: `“${f.rel.split('/').pop()}” serverdan butunlay o‘chiriladi. Unga olib boruvchi havolalar ishlamay qoladi.`, action: 'O‘chirish', danger: true });
    if (!ok) return;
    try {
      await api(`/oak-files?${new URLSearchParams({ rel: f.rel })}`, { method: 'DELETE' });
      toast('O‘chirildi');
      reload();
    } catch (e) { toast(e.message, 'err'); }
  };

  return (
    <section className="a-card">
      <div className="a-toolbar">
        <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Fayl nomi bo‘yicha qidirish" />
        {data && <span className="a-toolbar__count">Topildi: {data.total}</span>}
      </div>
      <LoadState loading={loading} error={error} onRetry={reload} empty={!data?.items?.length}>
        <div className="a-tablewrap">
          <table className="a-table">
            <thead><tr><th>Fayl</th><th>Hajmi</th><th /></tr></thead>
            <tbody>
              {data?.items.map((f) => (
                <tr key={f.rel}>
                  <td><span className="a-table__title a-clamp">{f.rel}</span></td>
                  <td className="a-table__nowrap">{(f.size / 1048576).toFixed(1)} MB</td>
                  <td className="a-table__actions">
                    <a className="a-iconbtn" href={f.url} target="_blank" rel="noopener noreferrer" aria-label="Ochish"><Icon name="external" /></a>
                    <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => remove(f)} aria-label="O‘chirish"><Icon name="trash" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pagination page={page} size={SIZE} total={data?.total ?? 0} onChange={setPage} />
      </LoadState>
    </section>
  );
}

export default function ArxivPage() {
  const { can } = useAdmin();
  const [tab, setTab] = useState('materials');
  const tabs = [
    { value: 'materials', label: 'Materiallar' },
    ...(can('files') ? [{ value: 'files', label: 'Eski sayt fayllari' }] : []),
  ];
  return (
    <>
      <PageHead title="Eski sayt arxivi" desc="Eski saytdan ko‘chirilgan materiallar va fayllar. Bu yerda o‘chirilgan yozuv qayta paydo bo‘lmaydi" />
      <Tabs label="Bo‘limlar" value={tab} onChange={setTab} tabs={tabs} />
      {tab === 'materials' ? <Materials /> : <OldFiles />}
    </>
  );
}
