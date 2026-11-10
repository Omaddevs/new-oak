'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/components/AdminShell';
import { Field, Icon, Modal, PageHead, SaveButton, StatusBadge, api, useFeedback, useLoad } from '@/components/ui';
import { fmtDateTime, slugify } from '@/lib/format';
import '../yangiliklar/news-list.css';
import './pages-list.css';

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
      toast('Sahifa yaratildi. Bloklarni qöşing va e’lon qiling.');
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
        <Field label="Manzil" required error={errors.slug} hint={`Saytda: /${form.slug || 'sahifa-manzili'}. Keyin özgartirib bölmaydi.`}>
          <input value={form.slug} onChange={(e) => { setTouched(true); setForm((f) => ({ ...f, slug: e.target.value.toLowerCase() })); }} />
        </Field>
        <Field label="Bölim" required error={errors.section} hint="Yon menyu şu bölim böyiça çiqadi">
          <input list="a-sections" value={form.section} onChange={(e) => setForm((f) => ({ ...f, section: e.target.value }))} />
        </Field>
        <datalist id="a-sections">{sections.map((s) => <option key={s} value={s} />)}</datalist>
        <div className="a-modal__foot">
          <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qiliş</button>
          <SaveButton saving={saving} icon="plus">Yaratiş</SaveButton>
        </div>
      </form>
    </Modal>
  );
}

const VIEW_KEY = 'oak-pages-view';
const SECTION_COLORS = ['#1e6fd9', '#0f9d6e', '#c77700', '#7c4dcc', '#d6457a', '#0f8fa8', '#5b6b85', '#b5502c'];
const SORT_OPTIONS = [
  { value: 'position', label: 'Saytdagi tartibda' },
  { value: 'updated', label: 'Oxirgi özgartirilgan' },
  { value: 'title', label: 'Sarlavha (A–Z)' },
  { value: 'blocks', label: 'Bloklar soni' },
];
const STATUSES = [
  { value: '', label: 'Hammasi' },
  { value: 'published', label: 'E’lon qilingan' },
  { value: 'draft', label: 'Qoralama' },
];

const fmtNum = (n) => new Intl.NumberFormat('ru-RU').format(n ?? 0);

/** Bazadagi UTC vaqt -> "5 daqiqa oldin" */
function relTime(v) {
  const t = Date.parse(`${String(v ?? '').replace(' ', 'T')}Z`);
  if (Number.isNaN(t)) return '';
  const min = Math.round((Date.now() - t) / 60000);
  if (min < 1) return 'Hozirgina';
  if (min < 60) return `${min} daqiqa oldin`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} soat oldin`;
  const d = Math.floor(h / 24);
  if (d === 1) return 'Keça';
  if (d < 7) return `${d} kun oldin`;
  if (d < 30) return `${Math.floor(d / 7)} hafta oldin`;
  if (d < 365) return `${Math.floor(d / 30)} oy oldin`;
  return `${Math.floor(d / 365)} yil oldin`;
}

/** Qidirilgan so'zni sarlavhada ajratib ko'rsatadi */
function Highlight({ text, q }) {
  if (!q) return text;
  const i = text.toLowerCase().indexOf(q);
  if (i < 0) return text;
  return <>{text.slice(0, i)}<mark className="pl-hl">{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}

function Kpi({ icon, tone, label, value, sub, active, onClick }) {
  return (
    <button type="button" className={`nl-kpi nl-kpi--${tone}${active ? ' is-active' : ''}`} onClick={onClick} aria-pressed={active}>
      <span className="nl-kpi__head"><span className="nl-kpi__ic"><Icon name={icon} /></span>{label}</span>
      <b className="nl-kpi__value">{fmtNum(value)}</b>
      <small className="nl-kpi__sub">{sub}</small>
    </button>
  );
}

function LastEdited({ page }) {
  if (!page) return <div className="pl-last" aria-hidden="true" />;
  return (
    <Link href={`/admin/sahifalar/${page.slug}`} className="pl-last">
      <span className="pl-last__head"><Icon name="clock" />Oxirgi özgariş</span>
      <b className="pl-last__title">{page.title}</b>
      <span className="pl-last__meta">
        {relTime(page.updated_at)}{page.updated_by ? ` · ${page.updated_by}` : ''}
        <Icon name="arrowRight" />
      </span>
    </Link>
  );
}

function Blocks({ n }) {
  if (!n) return <span className="pl-blocks pl-blocks--empty" title="Sahifada blok yöq, saytda böş körinadi"><Icon name="alert" />Böş</span>;
  return (
    <span className="pl-blocks" title={`${n} ta blok`}>
      <span className="pl-blocks__bar" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => <i key={i} className={i < n ? 'is-on' : ''} />)}
      </span>
      {n}
    </span>
  );
}

function SlugCopy({ slug, siteUrl }) {
  const { toast } = useFeedback();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${siteUrl}/${slug}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      toast('Havolani nusxalab bölmadi', 'err');
    }
  };
  return (
    <button type="button" className={`pl-slug${copied ? ' is-copied' : ''}`} onClick={copy} title="Havolani nusxalaş" aria-label={`Havolani nusxalaş: /${slug}`}>
      <span>/{slug}</span><Icon name={copied ? 'check' : 'copy'} />
    </button>
  );
}

function Row({ p, q, color, grouped, siteUrl, onSection }) {
  return (
    <tr className={`pl-row${p.status === 'draft' ? ' is-draft' : ''}`}>
      <td className="pl-col-page">
        <div className="pl-page">
          <span className="pl-page__ic"><Icon name="pages" /></span>
          <div className="pl-page__main">
            <Link className="pl-page__title" href={`/admin/sahifalar/${p.slug}`}><Highlight text={p.title || 'Nomsiz sahifa'} q={q} /></Link>
            <SlugCopy slug={p.slug} siteUrl={siteUrl} />
          </div>
        </div>
      </td>
      {!grouped && (
        <td className="pl-col-section">
          <button type="button" className="pl-section" style={{ '--dot': color }} onClick={() => onSection(p.section)} title="Şu bölim böyiça filtrlaş">
            <i />{p.section || '—'}
          </button>
        </td>
      )}
      <td className="pl-col-blocks"><Blocks n={p.blocks} /></td>
      <td className="pl-col-status">
        <StatusBadge status={p.status} />
        <span className="pl-status-date">{relTime(p.updated_at)}</span>
      </td>
      <td className="pl-col-date">
        <div className="pl-date" title={p.updated_by ? `Tahrirladi: ${p.updated_by}` : undefined}>
          <b>{fmtDateTime(p.updated_at)}</b>
          <small>{relTime(p.updated_at)}{p.updated_by ? ` · ${p.updated_by}` : ''}</small>
        </div>
      </td>
      <td className="pl-col-actions">
        <span className="pl-actions">
          {p.status === 'published'
            ? <a className="a-iconbtn" href={`${siteUrl}/${p.slug}`} target="_blank" rel="noopener noreferrer" aria-label="Saytda köriş" title="Saytda köriş"><Icon name="external" /></a>
            : <span className="a-iconbtn" aria-hidden="true" style={{ visibility: 'hidden' }}><Icon name="external" /></span>}
          <Link className="a-iconbtn" href={`/admin/sahifalar/${p.slug}`} aria-label="Tahrirlaş" title="Tahrirlaş"><Icon name="edit" /></Link>
        </span>
      </td>
    </tr>
  );
}

function Skeleton({ rows = 8 }) {
  return (
    <div className="nl-skel" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="nl-skel__row pl-skel__row">
          <i className="nl-skel__img" />
          <div><i className="nl-skel__line" /><i className="nl-skel__line nl-skel__line--short" /></div>
          <i className="nl-skel__pill" />
        </div>
      ))}
    </div>
  );
}

export default function PagesListPage() {
  const { siteUrl } = useAdmin();
  const { data, loading, error, reload } = useLoad('/pages');
  const [q, setQ] = useState('');
  const [section, setSection] = useState('');
  const [status, setStatus] = useState('');
  const [empty, setEmpty] = useState(false);
  const [sort, setSort] = useState('position');
  const [view, setView] = useState('flat');
  const [collapsed, setCollapsed] = useState(() => new Set());
  const [creating, setCreating] = useState(false);
  const searchRef = useRef(null);

  useEffect(() => {
    try { if (localStorage.getItem(VIEW_KEY) === 'grouped') setView('grouped'); } catch { /* saqlash ixtiyoriy */ }
  }, []);
  const chooseView = (v) => {
    setView(v);
    try { localStorage.setItem(VIEW_KEY, v); } catch { /* saqlash ixtiyoriy */ }
  };

  // "/" qidiruvga o'tkazadi, Esc qidiruvni tozalaydi
  useEffect(() => {
    const onKey = (e) => {
      const typing = e.target.closest?.('input, textarea, select, [contenteditable="true"]');
      if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey && !document.querySelector('.a-modal')) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const items = data?.items;
  const sections = useMemo(() => [...new Set((items ?? []).map((p) => p.section).filter(Boolean))], [items]);
  const colorOf = (s) => SECTION_COLORS[Math.max(0, sections.indexOf(s)) % SECTION_COLORS.length];

  const counts = useMemo(() => {
    const all = items ?? [];
    const published = all.filter((p) => p.status === 'published').length;
    const last = all.reduce((a, p) => (!a || String(p.updated_at) > String(a.updated_at) ? p : a), null);
    return { all: all.length, published, draft: all.length - published, empty: all.filter((p) => !p.blocks).length, last };
  }, [items]);

  const term = q.trim().toLowerCase();
  const shown = useMemo(() => {
    const list = (items ?? []).filter((p) => (!section || p.section === section)
      && (!status || p.status === status)
      && (!empty || !p.blocks)
      && (!term || (p.title ?? '').toLowerCase().includes(term) || p.slug.includes(term) || (p.section ?? '').toLowerCase().includes(term)));
    if (sort === 'updated') return [...list].sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)));
    if (sort === 'title') return [...list].sort((a, b) => (a.title ?? '').localeCompare(b.title ?? '', 'uz'));
    if (sort === 'blocks') return [...list].sort((a, b) => (b.blocks ?? 0) - (a.blocks ?? 0));
    return list;
  }, [items, section, status, empty, term, sort]);

  const groups = useMemo(() => {
    const map = new Map();
    shown.forEach((p) => {
      const key = p.section || '—';
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(p);
    });
    return [...map];
  }, [shown]);

  const toggleGroup = (key) => setCollapsed((s) => {
    const next = new Set(s);
    if (next.has(key)) next.delete(key); else next.add(key);
    return next;
  });

  const chips = [
    term && { key: 'q', label: `“${q.trim()}”`, clear: () => setQ('') },
    status && { key: 'status', label: STATUSES.find((s) => s.value === status)?.label, clear: () => setStatus('') },
    section && { key: 'section', label: section, clear: () => setSection('') },
    empty && { key: 'empty', label: 'Böş sahifalar', clear: () => setEmpty(false) },
  ].filter(Boolean);
  const resetFilters = () => { setQ(''); setStatus(''); setSection(''); setEmpty(false); };

  const grouped = view === 'grouped';
  const rowProps = (p) => ({ p, q: term, color: colorOf(p.section), grouped, siteUrl, onSection: setSection });

  return (
    <div className="nl pl">
      <PageHead title="Sahifalar" desc="Ma’lumot sahifalari: matnlar, hujjatlar röyxatlari, rahbariyat, kengaşlar va boşqa bloklar">
        <button type="button" className="a-btn" onClick={() => setCreating(true)}><Icon name="plus" />Yangi sahifa</button>
      </PageHead>

      <section className="nl-overview pl-overview" aria-label="Umumiy körsatkiçlar">
        {items ? (
          <>
            <Kpi icon="pages" tone="blue" label="Jami sahifalar" value={counts.all} sub={`${sections.length} ta bölimda`} active={!status && !empty} onClick={() => { setStatus(''); setEmpty(false); }} />
            <Kpi icon="done" tone="good" label="E’lon qilingan" value={counts.published} sub="Saytda körinib turibdi" active={status === 'published'} onClick={() => setStatus(status === 'published' ? '' : 'published')} />
            <Kpi icon="draft" tone="muted" label="Qoralama" value={counts.draft} sub="Saytda körinmaydi" active={status === 'draft'} onClick={() => setStatus(status === 'draft' ? '' : 'draft')} />
            <Kpi icon="alert" tone="warn" label="Böş sahifalar" value={counts.empty} sub={counts.empty ? 'Blok qöşiş kerak' : 'Hammasida kontent bor'} active={empty} onClick={() => setEmpty(!empty)} />
            <LastEdited page={counts.last} />
          </>
        ) : (
          Array.from({ length: 5 }, (_, i) => <div key={i} className="nl-kpi nl-kpi--ghost" aria-hidden="true" />)
        )}
      </section>

      <section className="nl-panel" aria-busy={loading}>
        <div className="nl-toolbar">
          <div className="nl-seg" role="group" aria-label="Holati böyiça">
            {STATUSES.map((s) => (
              <button key={s.value} type="button" className={status === s.value ? 'is-active' : ''} aria-pressed={status === s.value} onClick={() => setStatus(s.value)}>
                {s.label}{items && <em>{fmtNum(s.value ? counts[s.value] : counts.all)}</em>}
              </button>
            ))}
          </div>

          <label className="nl-search">
            <Icon name="search" />
            <input
              ref={searchRef}
              type="text"
              enterKeyHint="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Escape') { setQ(''); e.currentTarget.blur(); } }}
              placeholder="Sarlavha, manzil yoki bölim"
              aria-label="Sarlavha, manzil yoki bölim böyiça qidiriş"
            />
            {q
              ? <button type="button" onClick={() => setQ('')} aria-label="Qidiruvni tozalaş"><Icon name="close" /></button>
              : <kbd aria-hidden="true">/</kbd>}
          </label>

          <span className="nl-select">
            <select value={section} onChange={(e) => setSection(e.target.value)} aria-label="Bölim böyiça">
              <option value="">Barça bölimlar</option>
              {sections.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <Icon name="chevron" />
          </span>
          <span className="nl-select">
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Saralaş">
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <Icon name="chevron" />
          </span>

          <div className="nl-views" role="group" aria-label="Köriniş">
            <button type="button" className={!grouped ? 'is-active' : ''} aria-pressed={!grouped} onClick={() => chooseView('flat')} aria-label="Röyxat" title="Röyxat"><Icon name="rows" /></button>
            <button type="button" className={grouped ? 'is-active' : ''} aria-pressed={grouped} onClick={() => chooseView('grouped')} aria-label="Bölimlar böyiça" title="Bölimlar böyiça"><Icon name="org" /></button>
          </div>
        </div>

        {chips.length > 0 && (
          <div className="nl-chips">
            <span>Filtr:</span>
            {chips.map((chip) => (
              <button key={chip.key} type="button" className="nl-chip" onClick={chip.clear} aria-label={`Filtrni olib taşlaş: ${chip.label}`}>{chip.label}<Icon name="close" /></button>
            ))}
            <button type="button" className="nl-chips__reset" onClick={resetFilters}>Hammasini tozalaş</button>
          </div>
        )}

        {error ? (
          <div className="nl-state nl-state--err">
            <span className="nl-state__ic"><Icon name="alert" /></span>
            <b>Röyxatni yuklab bölmadi</b>
            <p>{error}</p>
            <button type="button" className="a-btn a-btn--ghost" onClick={reload}><Icon name="restore" />Qayta uriniş</button>
          </div>
        ) : !items ? (
          <Skeleton />
        ) : !items.length ? (
          <div className="nl-state">
            <span className="nl-state__ic"><Icon name="pages" /></span>
            <b>Hozirça sahifa yöq</b>
            <p>Birinçi ma’lumot sahifasini yarating va unga bloklar qöşing.</p>
            <button type="button" className="a-btn" onClick={() => setCreating(true)}><Icon name="plus" />Yangi sahifa</button>
          </div>
        ) : !shown.length ? (
          <div className="nl-state">
            <span className="nl-state__ic"><Icon name="search" /></span>
            <b>Heç narsa topilmadi</b>
            <p>Boşqa söz bilan qidiring yoki filtrlarni olib taşlang.</p>
            <button type="button" className="a-btn a-btn--ghost" onClick={resetFilters}>Filtrlarni tozalaş</button>
          </div>
        ) : (
          <div className="nl-tablewrap">
            <table className="pl-table">
              <thead>
                <tr>
                  <th className="pl-col-page">Sahifa</th>
                  {!grouped && <th className="pl-col-section">Bölim</th>}
                  <th className="pl-col-blocks">Bloklar</th>
                  <th className="pl-col-status">Holat</th>
                  <th className="pl-col-date">Özgartirilgan</th>
                  <th className="pl-col-actions"><span className="a-sr">Amallar</span></th>
                </tr>
              </thead>
              {grouped ? groups.map(([key, list]) => {
                const open = !collapsed.has(key);
                const pub = list.filter((p) => p.status === 'published').length;
                return (
                  <tbody key={key} className="pl-tbody--grouped">
                    <tr className={`pl-group${open ? '' : ' is-collapsed'}`}>
                      <th colSpan={5}>
                        <button type="button" onClick={() => toggleGroup(key)} aria-expanded={open}>
                          <span className="pl-group__caret"><Icon name="chevron" /></span>
                          <span className="pl-group__dot" style={{ '--dot': colorOf(key) }} />
                          {key}
                          <span className="pl-group__count">{list.length}</span>
                          <span className="pl-group__meta"><b>{pub}</b> e’lon qilingan{list.length - pub ? ` · ${list.length - pub} qoralama` : ''}</span>
                        </button>
                      </th>
                    </tr>
                    {open && list.map((p) => <Row key={p.slug} {...rowProps(p)} />)}
                  </tbody>
                );
              }) : (
                <tbody>{shown.map((p) => <Row key={p.slug} {...rowProps(p)} />)}</tbody>
              )}
            </table>
          </div>
        )}

        {items && items.length > 0 && (
          <div className="pl-foot">
            <span><b>{fmtNum(shown.length)}</b> ta sahifa körsatilmoqda{shown.length !== items.length ? <>, jami <b>{fmtNum(items.length)}</b></> : ''}</span>
            <span className="pl-foot__keys"><kbd>/</kbd> qidiriş · havolani nusxalaş uçun manzilni bosing</span>
          </div>
        )}
      </section>
      {creating && <NewPage sections={sections} onClose={() => setCreating(false)} />}
    </div>
  );
}
