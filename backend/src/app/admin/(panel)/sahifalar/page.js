'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/components/AdminShell';
import { Field, Icon, LoadState, Modal, PageHead, SaveButton, SearchBox, StatusBadge, api, useFeedback, useLoad } from '@/components/ui';
import { fmtDateTime } from '@/lib/format';

const LATIN = { ʻ: '', ʼ: '', '‘': '', '’': '', "'": '', а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h' };
const slugify = (s) => s.toLowerCase().replace(/./g, (c) => LATIN[c] ?? c).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);

function NewPage({ sections, onClose }) {
  const router = useRouter();
  const { toast } = useFeedback();
  const [form, setForm] = useState({ title: '', slug: '', section: sections[0] ?? '' });
  const [touched, setTouched] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { slug } = await api('/pages', {
        method: 'POST',
        body: { slug: form.slug, status: 'draft', data: { section: form.section, title: form.title, description: '', blocks: [] } },
      });
      toast('Sahifa yaratildi. Bloklarni qo‘shing va e’lon qiling.');
      router.push(`/admin/sahifalar/${slug}`);
    } catch (err) {
      setErrors(err.fields ?? {});
      toast(err.message, 'err');
      setSaving(false);
    }
  };

  return (
    <Modal title="Yangi sahifa" onClose={onClose} size="sm">
      <form className="a-stack" onSubmit={save} noValidate>
        <Field label="Sarlavha" required error={errors.title}>
          <input
            value={form.title}
            autoFocus
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value, slug: touched ? f.slug : slugify(e.target.value) }))}
          />
        </Field>
        <Field label="Manzil" required error={errors.slug} hint={`Saytda: /${form.slug || 'sahifa-manzili'}. Keyin o‘zgartirib bo‘lmaydi.`}>
          <input value={form.slug} onChange={(e) => { setTouched(true); setForm((f) => ({ ...f, slug: e.target.value.toLowerCase() })); }} />
        </Field>
        <Field label="Bo‘lim" required error={errors.section} hint="Yon menyu shu bo‘lim bo‘yicha chiqadi">
          <input list="a-sections" value={form.section} onChange={(e) => setForm((f) => ({ ...f, section: e.target.value }))} />
        </Field>
        <datalist id="a-sections">{sections.map((s) => <option key={s} value={s} />)}</datalist>
        <div className="a-modal__foot">
          <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qilish</button>
          <SaveButton saving={saving} icon="plus">Yaratish</SaveButton>
        </div>
      </form>
    </Modal>
  );
}

export default function PagesListPage() {
  const { siteUrl } = useAdmin();
  const { data, loading, error, reload } = useLoad('/pages');
  const [q, setQ] = useState('');
  const [section, setSection] = useState('');
  const [creating, setCreating] = useState(false);

  const items = data?.items;
  const sections = useMemo(() => [...new Set((items ?? []).map((p) => p.section))], [items]);
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return (items ?? []).filter((p) => (!section || p.section === section)
      && (!t || p.title.toLowerCase().includes(t) || p.slug.includes(t)));
  }, [items, q, section]);

  return (
    <>
      <PageHead title="Sahifalar" desc="Ma’lumot sahifalari: matnlar, hujjatlar ro‘yxatlari, rahbariyat, kengashlar va boshqa bloklar">
        <button type="button" className="a-btn" onClick={() => setCreating(true)}><Icon name="plus" />Yangi sahifa</button>
      </PageHead>
      <section className="a-card">
        <div className="a-toolbar">
          <SearchBox value={q} onChange={setQ} placeholder="Sarlavha yoki manzil bo‘yicha qidirish" />
          <select value={section} onChange={(e) => setSection(e.target.value)} aria-label="Bo‘lim bo‘yicha">
            <option value="">Barcha bo‘limlar</option>
            {sections.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          {items && <span className="a-toolbar__count">Topildi: {shown.length}</span>}
        </div>
        <LoadState loading={loading} error={error} onRetry={reload} empty={!shown.length}>
          <div className="a-tablewrap">
            <table className="a-table">
              <thead><tr><th>Sahifa</th><th className="a-hide-sm">Bo‘lim</th><th className="a-hide-sm">Bloklar</th><th className="a-hide-sm">Holat</th><th className="a-hide-sm">O‘zgartirilgan</th><th /></tr></thead>
              <tbody>
                {shown.map((p) => (
                  <tr key={p.slug}>
                    <td>
                      <Link className="a-table__title" href={`/admin/sahifalar/${p.slug}`}>{p.title}</Link>
                      <span className="a-table__sub">/{p.slug}</span>
                    </td>
                    <td className="a-hide-sm">{p.section}</td>
                    <td className="a-hide-sm">{p.blocks}</td>
                    <td className="a-hide-sm"><StatusBadge status={p.status} /></td>
                    <td className="a-hide-sm a-table__nowrap">{fmtDateTime(p.updated_at)}</td>
                    <td className="a-table__actions">
                      <a className="a-iconbtn" href={`${siteUrl}/${p.slug}`} target="_blank" rel="noopener noreferrer" aria-label="Saytda ko‘rish"><Icon name="external" /></a>
                      <Link className="a-iconbtn" href={`/admin/sahifalar/${p.slug}`} aria-label="Tahrirlash"><Icon name="edit" /></Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </LoadState>
      </section>
      {creating && <NewPage sections={sections} onClose={() => setCreating(false)} />}
    </>
  );
}
