'use client';

import { useEffect, useState } from 'react';
import { Field, Icon, LoadState, Modal, PageHead, Pagination, SaveButton, SearchBox, StatusBadge, Tabs, api, useDebounced, useFeedback, useLoad } from '@/components/ui';
import { fmtDate, todayIso } from '@/lib/format';

const LISTS = [
  { value: 8, label: 'Himoya e’lonlari' },
  { value: 31, label: 'Mustaqil ilmiy kengash' },
];
const SIZE = 15;
const EMPTY_FIELDS = ['Диссертация мавзуси, ихтисослик шифри', 'Илмий раҳбар', 'Диссертация бажарилган муассаса номи', 'ИК номи, манзили'];

function ElonForm({ id, list, onClose, onSaved }) {
  const { toast } = useFeedback();
  const [form, setForm] = useState(id ? null : {
    list, status: 'published', date: todayIso(), title: '', generalTitle: 'Умумий маълумотлар',
    fields: EMPTY_FIELDS.map((label) => ({ label, value: '' })),
    sections: [],
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!id) return;
    api(`/elonlar/${id}`).then(setForm).catch((e) => setLoadError(e.message));
  }, [id]);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: false }));
  };
  const patchItem = (key, i, patch) => setForm((f) => ({ ...f, [key]: f[key].map((x, n) => (n === i ? { ...x, ...patch } : x)) }));
  const removeItem = (key, i) => setForm((f) => ({ ...f, [key]: f[key].filter((_, n) => n !== i) }));
  const addItem = (key, item) => setForm((f) => ({ ...f, [key]: [...f[key], item] }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api(id ? `/elonlar/${id}` : '/elonlar', { method: id ? 'PUT' : 'POST', body: form });
      toast('Saqlandi');
      onSaved();
    } catch (err) {
      setErrors(err.fields ?? {});
      toast(err.message, 'err');
      setSaving(false);
    }
  };

  return (
    <Modal title={id ? 'E’lonni tahrirlash' : 'Yangi himoya e’loni'} onClose={onClose} size="lg">
      {!form ? <LoadState loading={!loadError} error={loadError} /> : (
        <form className="a-stack" onSubmit={save} noValidate>
          <Field label="Sarlavha" required error={errors.title} hint="Masalan: “… нинг фалсафа доктори (PhD) диссертацияси ҳимояси ҳақида эълон”. Shaxs va daraja shundan aniqlanadi">
            <textarea rows={2} value={form.title} onChange={set('title')} />
          </Field>
          <div className="a-grid">
            <Field label="Sana" required error={errors.date}><input type="date" value={form.date} onChange={set('date')} /></Field>
            <Field label="Holat">
              <select value={form.status} onChange={set('status')}>
                <option value="published">E’lon qilingan</option>
                <option value="draft">Qoralama (saytda ko‘rinmaydi)</option>
              </select>
            </Field>
          </div>

          <h3>Umumiy ma’lumotlar</h3>
          {form.fields.map((f, i) => (
            <div key={i} className="a-grid">
              <Field label="Nomi"><input value={f.label} onChange={(e) => patchItem('fields', i, { label: e.target.value })} /></Field>
              <Field label="Qiymati">
                <textarea rows={2} value={f.value} onChange={(e) => patchItem('fields', i, { value: e.target.value })} />
              </Field>
              <button type="button" className="a-btn a-btn--ghost" onClick={() => removeItem('fields', i)}><Icon name="trash" />Maydonni olib tashlash</button>
            </div>
          ))}
          <button type="button" className="a-btn a-btn--ghost" onClick={() => addItem('fields', { label: '', value: '' })}><Icon name="plus" />Maydon qo‘shish</button>

          <h3>Bo‘limlar</h3>
          {form.sections.map((s, i) => (
            <div key={i} className="a-stack">
              <Field label="Bo‘lim sarlavhasi"><input value={s.title} onChange={(e) => patchItem('sections', i, { title: e.target.value })} /></Field>
              <Field label="Matn" hint="Har bir xatboshi yangi qatordan">
                <textarea rows={5} value={s.paragraphs.join('\n')} onChange={(e) => patchItem('sections', i, { paragraphs: e.target.value.split('\n') })} />
              </Field>
              <button type="button" className="a-btn a-btn--ghost" onClick={() => removeItem('sections', i)}><Icon name="trash" />Bo‘limni olib tashlash</button>
            </div>
          ))}
          <button type="button" className="a-btn a-btn--ghost" onClick={() => addItem('sections', { title: '', paragraphs: [] })}><Icon name="plus" />Bo‘lim qo‘shish</button>

          <div className="a-modal__foot">
            <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qilish</button>
            <SaveButton saving={saving} />
          </div>
        </form>
      )}
    </Modal>
  );
}

export default function HimoyaPage() {
  const { toast, confirm } = useFeedback();
  const [list, setList] = useState(8);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const dq = useDebounced(q);
  const { data, loading, error, reload } = useLoad(`/elonlar?${new URLSearchParams({ list, page, size: SIZE, ...(dq && { q: dq }) })}`);

  const remove = async (it) => {
    const ok = await confirm({ title: 'E’lonni o‘chirish', text: `“${it.title.slice(0, 120)}” saytdan butunlay o‘chiriladi.`, action: 'O‘chirish', danger: true });
    if (!ok) return;
    try {
      await api(`/elonlar/${it.id}`, { method: 'DELETE' });
      toast('O‘chirildi');
      reload();
    } catch (e) { toast(e.message, 'err'); }
  };

  return (
    <>
      <PageHead title="Himoya e’lonlari" desc="Dissertatsiya himoyasi haqidagi e’lonlar: qo‘shish, tahrirlash va o‘chirish">
        <button type="button" className="a-btn" onClick={() => setEditing({})}><Icon name="plus" />Yangi e’lon</button>
      </PageHead>

      <Tabs label="Ro‘yxatlar" value={list} onChange={(v) => { setList(v); setPage(1); }} tabs={LISTS} />

      <section className="a-card">
        <div className="a-toolbar">
          <SearchBox value={q} onChange={(v) => { setQ(v); setPage(1); }} placeholder="F.I.Sh., mavzu, shifr yoki kengash bo‘yicha qidirish" />
          {data && <span className="a-toolbar__count">Topildi: {data.total}</span>}
        </div>
        <LoadState loading={loading} error={error} onRetry={reload} empty={!data?.items?.length}>
          <div className="a-tablewrap">
            <table className="a-table">
              <thead><tr><th>E’lon</th><th>Sana</th><th className="a-hide-sm">Holat</th><th /></tr></thead>
              <tbody>
                {data?.items.map((it) => (
                  <tr key={it.id}>
                    <td>
                      <button type="button" className="a-table__title a-clamp" style={{ textAlign: 'left' }} onClick={() => setEditing(it)}>{it.title}</button>
                      <span className="a-table__sub">№{it.id}{it.degree ? ` · ${it.degree}` : ''}{it.edited_at ? ' · tahrirlangan' : ''}</span>
                    </td>
                    <td className="a-table__nowrap">{fmtDate(it.date)}</td>
                    <td className="a-hide-sm"><StatusBadge status={it.status} /></td>
                    <td className="a-table__actions">
                      <a className="a-iconbtn" href={`/himoya-elonlari/${it.id}`} target="_blank" rel="noopener noreferrer" aria-label="Saytda ko‘rish"><Icon name="external" /></a>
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
        <ElonForm
          id={editing.id}
          list={list}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); reload(); }}
        />
      )}
    </>
  );
}
