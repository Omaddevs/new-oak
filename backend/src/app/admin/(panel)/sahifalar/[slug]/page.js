'use client';

import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/components/AdminShell';
import { IconDatalist, JsonText, JsonValue } from '@/components/JsonForm';
import { FileField } from '@/components/MediaPicker';
import { Field, Icon, LoadState, Modal, PageHead, SaveButton, Tabs, api, useDirtyGuard, useFeedback, useLoad } from '@/components/ui';
import { fmtDateTime } from '@/lib/format';

const BLOCK_LABELS = {
  checks: 'Belgili kartalar', numbered: 'Raqamli ro‘yxat', topics: 'Mavzuli kartalar', orgchart: 'Tashkiliy sxema', figure: 'Rasm', note: 'Izoh',
  leaders: 'Rahbariyat kartalari', unitnav: 'Tezkor havolalar', unit: 'Tarkibiy bo‘linma', status: 'Holat banneri', reqs: 'Talablar', apply: 'Bosqichlar',
  docs: 'Hujjatlar ro‘yxati', faq: 'Savol-javoblar', councils: 'Ilmiy kengashlar', regulation: 'Nizom matni', defense: 'Himoya e’lonlari', press: 'Matbuot ro‘yxati',
  table: 'Jadval', symbol: 'Davlat ramzi', sitemap: 'Sayt xaritasi', covers: 'Muqovalar', hotlines: 'Aloqa kanallari', schedule: 'Qabul jadvali', stats: 'Statistika', contacts: 'Aloqa kartalari', corruption: 'Korrupsiya formasi',
};

// Yangi blok qoliplari: sayt komponentlari kutgan maydonlar bilan
const TEMPLATES = {
  docs: { type: 'docs', icon: 'book', title: 'Hujjatlar', items: [{ kind: 'Hujjat', title: '', href: '' }] },
  table: { type: 'table', icon: 'list', title: 'Jadval', columns: ['1-ustun', '2-ustun'], rows: [['', '']], search: 'Jadvaldan izlash' },
  checks: { type: 'checks', icon: 'check', title: 'Sarlavha', items: [''] },
  numbered: { type: 'numbered', icon: 'list', title: 'Sarlavha', items: [''] },
  topics: { type: 'topics', icon: 'book', title: 'Sarlavha', items: [{ icon: 'file', title: '', text: '' }] },
  note: { type: 'note', title: 'Izoh', text: '' },
  status: { type: 'status', title: 'Holat matni', text: '' },
  figure: { type: 'figure', icon: 'image', title: 'Rasm', src: '', alt: '' },
  covers: { type: 'covers', icon: 'book', title: 'Muqovalar', items: [{ src: '', caption: '' }] },
  reqs: { type: 'reqs', icon: 'clipboard', title: 'Talablar', items: [{ icon: 'check', label: '', value: '' }] },
  apply: { type: 'apply', icon: 'send', title: 'Bosqichlar', steps: [{ icon: 'send', title: '', text: '' }] },
  faq: { type: 'faq', title: 'Savol-javoblar', topics: [], items: [{ q: '', a: [''] }] },
  press: { type: 'press', list: 18, title: 'Matbuot', searchLabel: 'Izlash' },
  defense: { type: 'defense', list: 8, title: 'Himoya e’lonlari' },
  corruption: { type: 'corruption', icon: 'alert', title: 'Onlayn murojaat yuborish' },
  unit: { type: 'unit', id: '', icon: 'users', title: 'Yangi bo‘linma', staff: [], dutiesTitle: 'Asosiy vazifalar', duties: [] },
  unitnav: { type: 'unitnav', title: 'Tuzilmalar', items: [] },
};

/** Blok sarlavhasi: qisqa nom */
const blockName = (b) => b.title || b.head || b.text || '(sarlavhasiz)';

function Block({ block, i, n, onChange, onMove, onRemove, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <article className="a-block">
      <header className="a-block__head">
        <button type="button" className="a-block__open" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          <span className="a-block__type">{BLOCK_LABELS[block.type] ?? block.type}</span>
          <b>{blockName(block)}</b>
        </button>
        <button type="button" className="a-iconbtn" disabled={i === 0} onClick={() => onMove(i, -1)} aria-label="Yuqoriga"><Icon name="up" /></button>
        <button type="button" className="a-iconbtn" disabled={i === n - 1} onClick={() => onMove(i, 1)} aria-label="Pastga"><Icon name="down" /></button>
        <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => onRemove(i)} aria-label="Blokni o‘chirish"><Icon name="trash" /></button>
      </header>
      {open && <div className="a-block__body"><JsonValue value={block} onChange={onChange} /></div>}
    </article>
  );
}

function Revisions({ slug, onClose, onRestored }) {
  const { toast, confirm } = useFeedback();
  const { data, loading, error, reload } = useLoad(`/pages/${slug}/revisions`);
  const restore = async (r) => {
    const ok = await confirm({ title: 'Tarixdan tiklash', text: `Sahifa ${fmtDateTime(r.created_at)} dagi holatiga qaytariladi. Hozirgi holat ham tarixda saqlanib qoladi.`, action: 'Tiklash' });
    if (!ok) return;
    try {
      await api(`/pages/${slug}/revisions`, { method: 'POST', body: { id: r.id } });
      toast('Sahifa tiklandi');
      onRestored();
    } catch (e) { toast(e.message, 'err'); }
  };
  return (
    <Modal title="O‘zgarishlar tarixi" onClose={onClose}>
      <div style={{ margin: '-18px' }}>
        <LoadState loading={loading} error={error} onRetry={reload} empty={!data?.items?.length} emptyText="Bu sahifa hali o‘zgartirilmagan">
          <ul className="a-rows">
            {data?.items.map((r) => (
              <li key={r.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '10px 18px' }}>
                <span className="a-rows__main">
                  <b>{fmtDateTime(r.created_at)}</b>
                  <small>{r.created_by ?? 'Tizim'} saqlashidan oldingi holat</small>
                </span>
                <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => restore(r)}><Icon name="restore" />Tiklash</button>
              </li>
            ))}
          </ul>
        </LoadState>
      </div>
    </Modal>
  );
}

export default function PageEditor({ params }) {
  const { slug } = use(params);
  const router = useRouter();
  const { siteUrl } = useAdmin();
  const { toast, confirm } = useFeedback();
  const [page, setPage] = useState(null);
  const [meta, setMeta] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [mode, setMode] = useState('form');
  const [jsonOk, setJsonOk] = useState(true);
  const [addType, setAddType] = useState('docs');
  const [added, setAdded] = useState(-1);
  const [history, setHistory] = useState(false);
  useDirtyGuard(dirty);

  const load = () => api(`/pages/${slug}`).then((p) => {
    setPage({ status: p.status, data: p.data });
    setMeta(p);
    setDirty(false);
  }).catch((e) => setLoadError(e.message));

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [slug]);

  const setData = (patch) => {
    setPage((p) => ({ ...p, data: { ...p.data, ...patch } }));
    setDirty(true);
  };
  const setField = (k) => (v) => {
    const val = v?.target ? v.target.value : v;
    setData({ [k]: val });
    setErrors((e) => ({ ...e, [k]: false }));
  };

  const save = async (e) => {
    e.preventDefault();
    if (!jsonOk) { toast('Avval JSON xatosini tuzating', 'err'); return; }
    setSaving(true);
    try {
      await api(`/pages/${slug}`, { method: 'PUT', body: page });
      setDirty(false);
      toast('Sahifa saqlandi');
      const fresh = await api(`/pages/${slug}`);
      setMeta(fresh);
    } catch (err) {
      setErrors(err.fields ?? {});
      toast(err.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    const ok = await confirm({ title: 'Sahifani o‘chirish', text: 'Sahifa va uning tarixi butunlay o‘chiriladi. Menyudagi havola 404 ga aylanadi — uni sozlamalardan olib tashlang.', action: 'O‘chirish', danger: true });
    if (!ok) return;
    try {
      await api(`/pages/${slug}`, { method: 'DELETE' });
      setDirty(false);
      toast('Sahifa o‘chirildi');
      router.replace('/admin/sahifalar');
    } catch (err) { toast(err.message, 'err'); }
  };

  const back = { href: '/admin/sahifalar', label: 'Sahifalar ro‘yxati' };
  if (!page) {
    return (
      <>
        <PageHead title="Sahifa" back={back} />
        <div className="a-card"><LoadState error={loadError} loading={!loadError} empty /></div>
      </>
    );
  }

  const { data } = page;
  const blocks = data.blocks ?? [];
  const setBlocks = (next) => setData({ blocks: next });
  const moveBlock = (i, d) => {
    const next = [...blocks];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setBlocks(next);
  };
  const removeBlock = async (i) => {
    const ok = await confirm({ title: 'Blokni o‘chirish', text: `“${blockName(blocks[i])}” bloki olib tashlanadi. Saqlashdan oldin bekor qilish uchun sahifani yangilang.`, action: 'O‘chirish', danger: true });
    if (ok) setBlocks(blocks.filter((_, k) => k !== i));
  };
  const addBlock = () => {
    const block = structuredClone(TEMPLATES[addType]);
    // Bo'linma havolasi (#id) uchun band bo'lmagan identifikator
    if (addType === 'unit') {
      const used = new Set(blocks.map((b) => b.id));
      let k = 1;
      while (used.has(`bolim-${k}`)) k += 1;
      block.id = `bolim-${k}`;
    }
    setAdded(blocks.length);
    setBlocks([...blocks, block]);
  };

  return (
    <form onSubmit={save} noValidate>
      <IconDatalist />
      <PageHead title={data.title || 'Sahifa'} desc={`/${slug}`} back={back} />
      <div className="a-editor">
        <div className="a-stack">
          <section className="a-card a-section">
            <h2>Asosiy ma’lumotlar</h2>
            <div className="a-grid">
              <Field label="Sarlavha" required error={errors.title}><input value={data.title ?? ''} onChange={setField('title')} /></Field>
              <Field label="Bo‘lim" required error={errors.section} hint="Yon menyu shu nomdagi menyu guruhidan olinadi"><input value={data.section ?? ''} onChange={setField('section')} /></Field>
              <Field label="Ichki sarlavha" wide><input value={data.heading ?? ''} onChange={setField('heading')} /></Field>
              <Field label="Tavsif (SEO)" wide hint="Qidiruv tizimlari uchun qisqa tavsif"><textarea rows={2} value={data.description ?? ''} onChange={setField('description')} /></Field>
              <Field label="Kirish matni" wide><textarea rows={3} value={data.lead ?? ''} onChange={setField('lead')} /></Field>
              <Field label="Rasm"><FileField value={data.image ?? ''} onChange={setField('image')} /></Field>
              <Field label="Yangilangan sana" hint="Masalan: 29.03.2019"><input value={data.updated ?? ''} onChange={setField('updated')} /></Field>
            </div>
            <div style={{ marginTop: 14 }} className="a-stack">
              <label className="a-check"><input type="checkbox" checked={Boolean(data.plain)} onChange={(e) => setData({ plain: e.target.checked })} />Umumiy oq kartasiz chiqarish</label>
              <JsonValue value={{ intro: data.intro ?? [], facts: data.facts ?? [] }} onChange={(v) => setData(v)} />
            </div>
          </section>

          <section>
            <div className="a-head" style={{ alignItems: 'center', marginBottom: 10 }}>
              <h2 style={{ color: 'var(--ink)', fontSize: 16, fontWeight: 800 }}>Bloklar ({blocks.length})</h2>
              <Tabs label="Tahrirlash usuli" value={mode} onChange={(m) => { if (jsonOk) setMode(m); else toast('Avval JSON xatosini tuzating', 'err'); }} tabs={[{ value: 'form', label: 'Forma', icon: 'list' }, { value: 'json', label: 'JSON', icon: 'code' }]} />
            </div>
            {mode === 'form' ? (
              <>
                <div className="a-blocks">
                  {blocks.map((b, i) => (
                    <Block
                      key={`${i}-${b.type}`}
                      block={b}
                      i={i}
                      n={blocks.length}
                      defaultOpen={i === added}
                      onChange={(v) => setBlocks(blocks.map((x, k) => (k === i ? v : x)))}
                      onMove={moveBlock}
                      onRemove={removeBlock}
                    />
                  ))}
                  {!blocks.length && <div className="a-card a-card__empty">Sahifada hali blok yo‘q. Quyidan qo‘shing.</div>}
                </div>
                <div className="a-blockadd">
                  <select value={addType} onChange={(e) => setAddType(e.target.value)} aria-label="Blok turi">
                    {Object.keys(TEMPLATES).map((t) => <option key={t} value={t}>{BLOCK_LABELS[t]}</option>)}
                  </select>
                  <button type="button" className="a-btn a-btn--ghost" onClick={addBlock}><Icon name="plus" />Blok qo‘shish</button>
                </div>
              </>
            ) : (
              <JsonText value={blocks} onChange={(v) => { if (Array.isArray(v)) setBlocks(v); }} onValidity={setJsonOk} />
            )}
          </section>
        </div>

        <aside className="a-editor__side">
          <section className="a-card a-section a-stack">
            <Field label="Holat">
              <select value={page.status} onChange={(e) => { setPage((p) => ({ ...p, status: e.target.value })); setDirty(true); }}>
                <option value="published">E’lon qilingan</option>
                <option value="draft">Qoralama (saytda ko‘rinmaydi)</option>
              </select>
            </Field>
            <div className="a-sidefoot">
              <SaveButton saving={saving} />
              {meta?.status === 'published' && (
                <a href={`${siteUrl}/${slug}`} target="_blank" rel="noopener noreferrer" className="a-btn a-btn--ghost"><Icon name="external" />Saytda ko‘rish</a>
              )}
              <button type="button" className="a-btn a-btn--ghost" onClick={() => setHistory(true)}><Icon name="audit" />O‘zgarishlar tarixi</button>
              <button type="button" className="a-btn a-btn--dangerghost" onClick={remove}><Icon name="trash" />O‘chirish</button>
            </div>
            {dirty && <p className="a-meta" role="status" style={{ color: 'var(--warn)', fontWeight: 700 }}>Saqlanmagan o‘zgarishlar bor</p>}
            {meta && <p className="a-meta">Oxirgi o‘zgarish: {fmtDateTime(meta.updated_at)}{meta.updated_by ? ` · ${meta.updated_by}` : ''}</p>}
          </section>
        </aside>
      </div>
      {history && <Revisions slug={slug} onClose={() => setHistory(false)} onRestored={() => { setHistory(false); load(); }} />}
    </form>
  );
}
