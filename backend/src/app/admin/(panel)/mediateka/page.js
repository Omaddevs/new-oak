'use client';

import { useState } from 'react';
import Link from 'next/link';
import { FileField } from '@/components/MediaPicker';
import { Field, Icon, LoadState, Modal, PageHead, SaveButton, StatusBadge, Tabs, api, useFeedback, useLoad } from '@/components/ui';
import { fmtDate, todayIso } from '@/lib/format';

function MediaForm({ item, kind, onClose, onSaved }) {
  const { toast } = useFeedback();
  const [form, setForm] = useState({
    kind, status: 'published', title: '', date: todayIso(), youtube: '', src: '', poster: '', duration: '',
    ...Object.fromEntries(Object.entries(item ?? {}).map(([k, v]) => [k, v ?? ''])),
  });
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
      if (item) await api(`/media/${item.id}`, { method: 'PUT', body: form });
      else await api('/media', { method: 'POST', body: form });
      toast('Saqlandi');
      onSaved();
    } catch (err) {
      setErrors(err.fields ?? {});
      toast(err.message, 'err');
      setSaving(false);
    }
  };

  const video = form.kind === 'video';
  return (
    <Modal title={`${item ? 'Tahrirlash' : 'Yangi'}: ${video ? 'video' : 'audio'}`} onClose={onClose}>
      <form className="a-stack" onSubmit={save} noValidate>
        <Field label="Sarlavha" required error={errors.title}><input value={form.title} onChange={set('title')} /></Field>
        {video && <Field label="YouTube havolasi" hint="To‘liq havola yoki video ID"><input value={form.youtube} onChange={set('youtube')} placeholder="https://youtu.be/…" /></Field>}
        <Field label={video ? 'Yoki video fayl (MP4)' : 'Audio fayl (MP3)'} required={!video} error={errors.src}>
          <FileField kind={video ? 'video' : 'audio'} value={form.src} onChange={set('src')} />
        </Field>
        {video && <Field label="Muqova rasmi"><FileField value={form.poster} onChange={set('poster')} /></Field>}
        <div className="a-grid">
          <Field label="Sana" required error={errors.date}><input type="date" value={form.date} onChange={set('date')} /></Field>
          <Field label="Davomiyligi" hint="Masalan: 12:05"><input value={form.duration} onChange={set('duration')} /></Field>
          <Field label="Holat">
            <select value={form.status} onChange={set('status')}>
              <option value="published">E’lon qilingan</option>
              <option value="draft">Qoralama</option>
            </select>
          </Field>
        </div>
        <div className="a-modal__foot">
          <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qilish</button>
          <SaveButton saving={saving} />
        </div>
      </form>
    </Modal>
  );
}

export default function MediaAdminPage() {
  const { toast, confirm } = useFeedback();
  const [kind, setKind] = useState('video');
  const [editing, setEditing] = useState(null);
  const { data, loading, error, reload } = useLoad(`/media?kind=${kind}`);

  const remove = async (m) => {
    const ok = await confirm({ title: 'O‘chirish', text: `“${m.title}” mediatekadan o‘chiriladi.`, action: 'O‘chirish', danger: true });
    if (!ok) return;
    try {
      await api(`/media/${m.id}`, { method: 'DELETE' });
      toast('O‘chirildi');
      reload();
    } catch (e) { toast(e.message, 'err'); }
  };

  return (
    <>
      <PageHead title="Mediateka" desc={<>Foto bo‘lim rasmli yangiliklardan avtomatik yig‘iladi: rasmlarni <Link href="/admin/yangiliklar" style={{ color: 'var(--primary)', fontWeight: 700 }}>yangiliklar</Link> orqali qo‘shing.</>}>
        <button type="button" className="a-btn" onClick={() => setEditing({})}><Icon name="plus" />{kind === 'video' ? 'Video qo‘shish' : 'Audio qo‘shish'}</button>
      </PageHead>
      <Tabs label="Media turi" value={kind} onChange={setKind} tabs={[{ value: 'video', label: 'Video', icon: 'video' }, { value: 'audio', label: 'Audio', icon: 'audio' }]} />
      <section className="a-card">
        <LoadState loading={loading} error={error} onRetry={reload} empty={!data?.items?.length} emptyText={kind === 'video' ? 'Hozircha video qo‘shilmagan' : 'Hozircha audio qo‘shilmagan'}>
          <div className="a-tablewrap">
            <table className="a-table">
              <thead><tr><th>Sarlavha</th><th>Sana</th><th className="a-hide-sm">Holat</th><th /></tr></thead>
              <tbody>
                {data?.items.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <button type="button" className="a-table__title" style={{ textAlign: 'left' }} onClick={() => setEditing(m)}>{m.title}</button>
                      <span className="a-table__sub">{m.youtube ? `YouTube: ${m.youtube}` : m.src}</span>
                    </td>
                    <td className="a-table__nowrap">{fmtDate(m.date)}</td>
                    <td className="a-hide-sm"><StatusBadge status={m.status} /></td>
                    <td className="a-table__actions">
                      <button type="button" className="a-iconbtn" onClick={() => setEditing(m)} aria-label="Tahrirlash"><Icon name="edit" /></button>
                      <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => remove(m)} aria-label="O‘chirish"><Icon name="trash" /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </LoadState>
      </section>
      {editing && (
        <MediaForm
          key={kind}
          item={editing.id ? editing : null}
          kind={kind}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); reload(); }}
        />
      )}
    </>
  );
}
