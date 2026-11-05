'use client';

import { useState } from 'react';
import { FileField } from '@/components/MediaPicker';
import { Field, Icon, LoadState, Modal, PageHead, Pagination, SaveButton, SearchBox, StatusBadge, Tabs, api, useDebounced, useFeedback, useLoad } from '@/components/ui';
import { fmtDate, todayIso } from '@/lib/format';
import { PRESS_LISTS } from '@/lib/press-lists';

const LISTS = PRESS_LISTS;
const SIZE = 15;

function PressForm({ item, list, onClose, onSaved }) {
  const { toast } = useFeedback();
  const [form, setForm] = useState(item ?? { status: 'published', date: todayIso(), title: '', text: '', href: '', img: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k) => (v) => {
    setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));
    setErrors((e) => ({ ...e, [k]: false }));
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = { ...form, list: item?.list ?? list };
      if (item) await api(`/press/${item.id}`, { method: 'PUT', body });
      else await api('/press', { method: 'POST', body });
      toast('Saqlandi');
      onSaved();
    } catch (err) {
      setErrors(err.fields ?? {});
      toast(err.message, 'err');
      setSaving(false);
    }
  };

  return (
    <Modal title={item ? 'Materialni tahrirlash' : 'Yangi material'} onClose={onClose}>
      <form className="a-stack" onSubmit={save} noValidate>
        <Field label="Sarlavha" required error={errors.title}><textarea rows={2} value={form.title} onChange={set('title')} /></Field>
        <Field label="Qisqa matn"><textarea rows={3} value={form.text} onChange={set('text')} /></Field>
        <Field label="Havola" required error={errors.href} hint="“Batafsil” tugmasi shu manzilga olib boradi"><input value={form.href} onChange={set('href')} placeholder="https://… yoki /uploads/fayl.pdf" /></Field>
        <div className="a-grid">
          <Field label="Sana" required error={errors.date}><input type="date" value={form.date} onChange={set('date')} /></Field>
          <Field label="Holat">
            <select value={form.status} onChange={set('status')}>
              <option value="published">E’lon qilingan</option>
              <option value="draft">Qoralama</option>
            </select>
          </Field>
        </div>
        <Field label="Rasm"><FileField value={form.img} onChange={set('img')} /></Field>
        <div className="a-modal__foot">
          <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qilish</button>
          <SaveButton saving={saving} />
        </div>
      </form>
    </Modal>
  );
}

export default function PressPage() {
  const { toast, confirm } = useFeedback();
  const [list, setList] = useState(18);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const dq = useDebounced(q);
  const { data, loading, error, reload } = useLoad(`/press?${new URLSearchParams({ list, page, size: SIZE, ...(dq && { q: dq }) })}`);

  const remove = async (it) => {
    const ok = await confirm({ title: 'Materialni o‘chirish', text: `“${it.title.slice(0, 120)}” saytdan o‘chiriladi.`, action: 'O‘chirish', danger: true });
    if (!ok) return;
    try {
      await api(`/press/${it.id}`, { method: 'DELETE' });
      toast('O‘chirildi');
      reload();
    } catch (e) { toast(e.message, 'err'); }
  };

  return (
    <>
      <PageHead title="Matbuot va nashrlar" desc="Matbuot, Rayosat, nashrlar, antikorrupsiya, tahlil va tadbirlar ro‘yxatlari">
        <button type="button" className="a-btn" onClick={() => setEditing({})}><Icon name="plus" />Yangi material</button>
      </PageHead>

      <Tabs
        label="Ro‘yxatlar"
        value={list}
        onChange={(v) => { setList(v); setPage(1); }}
        tabs={LISTS.map((l) => ({ ...l, count: data?.counts?.[l.value] ?? 0 }))}
      />

      <section className="a-card">
        <div className="a-toolbar">
          <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="Sarlavha yoki matn bo‘yicha qidirish" />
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
                      <button type="button" className="a-table__title a-clamp" style={{ textAlign: 'left' }} onClick={() => setEditing(it)}>{it.title}</button>
                      {it.text && it.text !== it.title && <span className="a-table__sub">{it.text}</span>}
                    </td>
                    <td className="a-table__nowrap">{fmtDate(it.date)}</td>
                    <td className="a-hide-sm"><StatusBadge status={it.status} /></td>
                    <td className="a-table__actions">
                      <a className="a-iconbtn" href={it.href} target="_blank" rel="noopener noreferrer" aria-label="Havolani ochish"><Icon name="external" /></a>
                      <button type="button" className="a-iconbtn" onClick={() => setEditing(it)} aria-label="Tahrirlash"><Icon name="edit" /></button>
                      <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => remove(it)} aria-label="O‘chirish"><Icon name="trash" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} size={SIZE} total={data?.total ?? 0} onChange={setPage} />
        </LoadState>
      </section>

      {editing && (
        <PressForm
          item={editing.id ? { ...editing, img: editing.img ?? '' } : null}
          list={list}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); reload(); }}
        />
      )}
    </>
  );
}
