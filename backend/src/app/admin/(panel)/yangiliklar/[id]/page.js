'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/components/AdminShell';
import CoverField from '@/components/CoverField';
import { GalleryField } from '@/components/MediaPicker';
import { Field, Icon, LoadState, PageHead, SaveButton, api, useDirtyGuard, useFeedback } from '@/components/ui';
import { NEWS_LIST_KEY, fmtDateTime, todayIso } from '@/lib/format';

const EMPTY = { type: 'yangilik', status: 'published', title: '', excerpt: '', bodyText: '', date: '', image: '', images: [], source_url: '' };

export default function NewsEditPage({ params }) {
  const { id } = use(params);
  const isNew = id === 'yangi';
  const router = useRouter();
  const { siteUrl } = useAdmin();
  const { toast, confirm } = useFeedback();
  const [form, setForm] = useState(isNew ? null : undefined);
  const [meta, setMeta] = useState(null);
  const [errors, setErrors] = useState({});
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  useDirtyGuard(dirty);
  // Ro'yxatga shu filtr va sahifaga qaytiladi. Server HTML'i bilan farq qilmasligi uchun effektda o'qiladi
  const [listHref, setListHref] = useState('/admin/yangiliklar');
  useEffect(() => {
    const qs = sessionStorage.getItem(NEWS_LIST_KEY);
    if (qs) setListHref(`/admin/yangiliklar?${qs}`);
  }, []);

  useEffect(() => {
    if (isNew) { setForm({ ...EMPTY, date: todayIso() }); return; }
    api(`/news/${id}`).then((n) => {
      setForm({
        type: n.type, status: n.status, title: n.title, excerpt: n.excerpt, bodyText: n.body.join('\n\n'),
        date: n.date, image: n.image ?? '', images: n.images, source_url: n.source_url ?? '',
      });
      setMeta(n);
    }).catch((e) => setLoadError(e.message));
  }, [id, isNew]);

  const set = (k) => (v) => {
    setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));
    setErrors((e) => ({ ...e, [k]: false }));
    setDirty(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    const { bodyText, ...rest } = form;
    const body = { ...rest, body: bodyText.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) };
    try {
      if (isNew) {
        const { id: newId } = await api('/news', { method: 'POST', body });
        setDirty(false);
        toast('Yozuv qo‘shildi');
        router.replace(`/admin/yangiliklar/${newId}`);
      } else {
        await api(`/news/${id}`, { method: 'PUT', body });
        setDirty(false);
        toast('O‘zgarishlar saqlandi');
      }
    } catch (err) {
      setErrors(err.fields ?? {});
      toast(err.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    const ok = await confirm({ title: 'Yozuvni o‘chirish', text: 'Yozuv butunlay o‘chiriladi va saytdan yo‘qoladi.', action: 'O‘chirish', danger: true });
    if (!ok) return;
    try {
      await api(`/news/${id}`, { method: 'DELETE' });
      setDirty(false);
      toast('Yozuv o‘chirildi');
      router.replace(listHref);
    } catch (err) { toast(err.message, 'err'); }
  };

  const back = { href: listHref, label: 'Yangiliklar ro‘yxati' };
  if (!form) {
    return (
      <>
        <PageHead title="Yozuv" back={back} />
        <div className="a-card"><LoadState error={loadError} loading={!loadError} empty /></div>
      </>
    );
  }

  return (
    <form onSubmit={save} noValidate>
      <PageHead title={isNew ? 'Yangi yozuv' : 'Yozuvni tahrirlash'} back={back} />
      <div className="a-editor">
        <div className="a-stack">
          <section className="a-card a-section a-stack">
            <Field label="Sarlavha" required error={errors.title}>
              <textarea rows={2} value={form.title} onChange={set('title')} />
            </Field>
            <Field label="Qisqa mazmun" required error={errors.excerpt} hint="Ro‘yxat kartalarida ko‘rinadi">
              <textarea rows={3} value={form.excerpt} onChange={set('excerpt')} />
            </Field>
            <Field
              label="To‘liq matn"
              error={errors.body}
              hint="Xatboshilarni bo‘sh qator bilan ajrating. **qalin** va [matn](https://havola) belgilashlari ishlaydi."
            >
              <textarea rows={14} value={form.bodyText} onChange={set('bodyText')} />
            </Field>
          </section>
          <section className="a-card a-section">
            <h2>Fotogalereya</h2>
            <GalleryField value={form.images} onChange={set('images')} />
          </section>
        </div>

        <aside className="a-editor__side">
          <section className="a-card a-section a-stack">
            <Field label="Holat">
              <select value={form.status} onChange={set('status')}>
                <option value="published">E’lon qilingan</option>
                <option value="draft">Qoralama (saytda ko‘rinmaydi)</option>
              </select>
            </Field>
            <Field label="Turi">
              <select value={form.type} onChange={set('type')}>
                <option value="yangilik">Yangilik</option>
                <option value="elon">E’lon</option>
              </select>
            </Field>
            <Field label="Sana" required error={errors.date}>
              <input type="date" value={form.date} onChange={set('date')} />
            </Field>
            <div className="a-sidefoot">
              <SaveButton saving={saving} />
              {!isNew && meta?.status === 'published' && (
                <a href={`${siteUrl}/yangiliklar/${meta.public_id}`} target="_blank" rel="noopener noreferrer" className="a-btn a-btn--ghost">
                  <Icon name="external" />Saytda ko‘rish
                </a>
              )}
              {!isNew && <button type="button" className="a-btn a-btn--dangerghost" onClick={remove}><Icon name="trash" />O‘chirish</button>}
            </div>
            {meta && <p className="a-meta">Oxirgi o‘zgarish: {fmtDateTime(meta.updated_at)}</p>}
          </section>
          <section className="a-card a-section a-stack">
            <div className="a-field">
              <span className="a-cover__label">Asosiy rasm (cover)</span>
              <CoverField value={form.image} onChange={set('image')} />
            </div>
            <Field label="Manba havolasi" hint="To‘liq matn bo‘lmasa, sayt shu havolani ko‘rsatadi">
              <input value={form.source_url} onChange={set('source_url')} placeholder="https://oak.uz/pages/…" />
            </Field>
          </section>
        </aside>
      </div>
    </form>
  );
}
