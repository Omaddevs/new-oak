'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useAdmin } from '@/components/AdminShell';
import { FileField } from '@/components/MediaPicker';
import { Field, Icon, Modal, PageHead, SaveButton, api, useDebounced, useFeedback, useLoad } from '@/components/ui';
import { assetUrl, fmtDate, todayIso } from '@/lib/format';
import { PRESS_LISTS } from '@/lib/press-lists';
import '../yangiliklar/news-list.css';
import './press.css';

const SIZE = 20;
const LIST_KEY = 'oak-press-list';
const MONTHS = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
const STATUSES = [
  { value: '', label: 'Hammasi' },
  { value: 'published', label: 'E’lon qilingan' },
  { value: 'draft', label: 'Qoralama' },
];

/** Ro'yxatlar guruhi: rang va ikonka bilan, yon panelda shu tartibda */
const GROUPS = [
  { label: 'Matbuot xizmati', tone: '#1e6fd9', lists: [[18, 'press', 'Matbuot'], [27, 'news', 'OAV: OÖYuKT haqida'], [9, 'forum', 'Rayosat majlislari']] },
  { label: 'Naşrlar va tahlil', tone: '#7c4dcc', lists: [[23, 'award', 'Ilmiy naşrlar'], [14, 'chart', 'Tahliliy materiallar'], [16, 'pages', 'Hisobotlar']] },
  { label: 'Antikorrupsiya', tone: '#c2410c', lists: [[19, 'shield', 'Tadbirlar'], [33, 'audit', 'Hisobotlar']] },
  { label: 'Ijtimoiy siyosat', tone: '#0f9d6e', lists: [[30, 'users', 'Yoşlar siyosati'], [32, 'heart', 'Gender tenglik']] },
];
/** short: guruh ichida (yon panel, sarlavha); label: to'liq nom (forma, xabarlar) */
const LISTS = GROUPS.flatMap((g) => g.lists.map(([value, icon, short]) => ({
  value, icon, short, tone: g.tone, group: g.label, label: PRESS_LISTS.find((l) => l.value === value)?.label ?? short,
})));
const listOf = (v) => LISTS.find((l) => l.value === Number(v)) ?? LISTS[0];

const fmtNum = (n) => new Intl.NumberFormat('ru-RU').format(n ?? 0);

function relDay(iso) {
  const days = Math.round((Date.now() - Date.parse(iso)) / 86400000);
  if (Number.isNaN(days) || days < 0) return '';
  if (days === 0) return 'bugun';
  if (days === 1) return 'keça';
  if (days < 30) return `${days} kun oldin`;
  if (days < 365) return `${Math.floor(days / 30)} oy oldin`;
  return `${Math.floor(days / 365)} yil oldin`;
}

/** Eski oak.uz sahifasi havolasi yangi saytda /pages/N orqali ochiladi */
function siteHref(href, siteUrl) {
  const m = String(href ?? '').match(/^https?:\/\/(?:www\.)?oak\.uz\/pages\/(\d+)/i);
  return m ? `${siteUrl}/pages/${m[1]}` : href;
}
const linkKind = (href) => (/\.pdf($|\?)/i.test(href) ? { icon: 'file', label: 'PDF hujjat' }
  : /oak\.uz\/pages\//i.test(href) ? { icon: 'news', label: 'Sayt materiali' }
    : /^https?:/i.test(href) ? { icon: 'globe', label: (() => { try { return new URL(href).hostname.replace(/^www\./, ''); } catch { return 'Taşqi havola'; } })() }
      : { icon: 'file', label: 'Fayl' });

function Highlight({ text, q }) {
  if (!q) return text;
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return text;
  return <>{text.slice(0, i)}<mark className="pr-hl">{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}

/** 1 … 5 6 7 … 15 */
function pageWindow(page, pages) {
  const set = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages));
  const out = [];
  [...set].sort((a, b) => a - b).forEach((p, i, arr) => {
    if (i && p - arr[i - 1] > 1) out.push(`gap${p}`);
    out.push(p);
  });
  return out;
}

/* ---------- Forma: chapda maydonlar, o'ngda saytdagi ko'rinishi ---------- */
function PressForm({ item, list, onClose, onSaved }) {
  const { toast } = useFeedback();
  const [form, setForm] = useState(() => ({
    status: 'published', date: todayIso(), ...item, title: item?.title ?? '', text: item?.text ?? '', href: item?.href ?? '', img: item?.img ?? '', list: item?.list ?? list,
  }));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k) => (v) => {
    setForm((f) => ({ ...f, [k]: v?.target ? v.target.value : v }));
    setErrors((e) => ({ ...e, [k]: false }));
  };
  const target = listOf(form.list);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const body = { ...form, img: form.img || '' };
      if (item?.id) await api(`/press/${item.id}`, { method: 'PUT', body });
      else await api('/press', { method: 'POST', body });
      toast(item?.id ? 'Saqlandi' : `“${target.label}” röyxatiga qöşildi`);
      onSaved(Number(form.list));
    } catch (err) {
      setErrors(err.fields ?? {});
      toast(err.message, 'err');
      setSaving(false);
    }
  };

  return (
    <Modal title={item?.id ? 'Materialni tahrirlaş' : 'Yangi material'} onClose={onClose} size="lg">
      <form onSubmit={save} noValidate>
        <div className="pr-form">
          <div className="pr-form__fields">
            <Field label="Sarlavha" required error={errors.title}>
              <textarea rows={2} value={form.title} onChange={set('title')} autoFocus={!item?.id} />
            </Field>
            <Field label={<>Qisqa matn <span className={`pr-count${form.text.length > 300 ? ' is-over' : ''}`}>{form.text.length}/300</span></>} hint="Röyxatda sarlavha ostida bir-ikki qatorda çiqadi">
              <textarea rows={3} value={form.text} onChange={set('text')} />
            </Field>
            <Field label="Havola" required error={errors.href} hint="“Batafsil” tugmasi şu manzilga olib boradi: sahifa, PDF yoki taşqi sayt">
              <input value={form.href} onChange={set('href')} placeholder="https://… yoki /uploads/fayl.pdf" inputMode="url" />
            </Field>
            <div className="a-grid">
              <Field label="Röyxat" required error={errors.list}>
                <select value={form.list} onChange={(e) => set('list')(Number(e.target.value))}>
                  {GROUPS.map((g) => (
                    <optgroup key={g.label} label={g.label}>
                      {LISTS.filter((l) => l.group === g.label).map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
                    </optgroup>
                  ))}
                </select>
              </Field>
              <Field label="Sana" required error={errors.date}><input type="date" value={form.date} onChange={set('date')} /></Field>
            </div>
            <Field label="Holat">
              <div className="nl-seg" role="group" aria-label="Holat">
                {STATUSES.slice(1).map((s) => (
                  <button key={s.value} type="button" className={form.status === s.value ? 'is-active' : ''} aria-pressed={form.status === s.value} onClick={() => set('status')(s.value)}>
                    <Icon name={s.value === 'published' ? 'done' : 'draft'} />{s.label}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Rasm" hint="Ixtiyoriy. Bölmasa, röyxatda sana belgisi çiqadi"><FileField value={form.img ?? ''} onChange={set('img')} /></Field>
          </div>

          <aside className="pr-preview" aria-label="Saytdagi körinişi">
            <span className="pr-preview__label">Saytda şunday körinadi</span>
            <div className="pr-preview__card">
              <div className="pr-preview__img">{form.img ? <img src={assetUrl(form.img)} alt="" /> : <Icon name={target.icon} />}</div>
              <div className="pr-preview__body">
                <small>{fmtDate(form.date)} · {target.label}</small>
                <b>{form.title || 'Material sarlavhasi'}</b>
                {form.text && <p>{form.text}</p>}
                <span>Batafsil <Icon name="arrowRight" /></span>
              </div>
            </div>
            <p className="pr-preview__hint">
              {form.status === 'draft' ? 'Qoralama saytda körinmaydi.' : 'Saqlangaç, röyxat boşida darhol çiqadi.'}
            </p>
          </aside>
        </div>
        <div className="a-modal__foot">
          <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qiliş</button>
          <SaveButton saving={saving}>{item?.id ? 'Saqlaş' : 'Qöşiş'}</SaveButton>
        </div>
      </form>
    </Modal>
  );
}

function StatusSwitch({ status, pending, onToggle }) {
  const on = status === 'published';
  return (
    <button type="button" className={`nl-switch${on ? ' is-on' : ''}`} onClick={onToggle} disabled={pending} role="switch" aria-checked={on} title={on ? 'Qoralamaga ötkaziş' : 'E’lon qiliş'}>
      <i /><span>{on ? 'E’lon qilingan' : 'Qoralama'}</span>
    </button>
  );
}

function Item({ it, q, tone, siteUrl, pending, onEdit, onToggle, onDelete, index }) {
  const d = new Date(`${it.date}T00:00:00`);
  const kind = linkKind(it.href);
  return (
    <article className={`pr-item${it.status === 'draft' ? ' is-draft' : ''}`} style={{ '--tone': tone, animationDelay: `${Math.min(index, 12) * 18}ms` }}>
      {it.img ? (
        <span className="pr-date pr-date--img"><img src={assetUrl(it.img)} alt="" loading="lazy" /></span>
      ) : (
        <span className="pr-date" aria-hidden="true">
          <b>{Number.isNaN(d.getTime()) ? '—' : String(d.getDate()).padStart(2, '0')}</b>
          <small>{Number.isNaN(d.getTime()) ? '' : MONTHS[d.getMonth()]}</small>
        </span>
      )}
      <div className="pr-item__main">
        <button type="button" className="pr-item__title" onClick={() => onEdit(it)}><Highlight text={it.title} q={q} /></button>
        {it.text && it.text !== it.title && <span className="pr-item__text"><Highlight text={it.text} q={q} /></span>}
        <span className="pr-item__meta">
          <span><Icon name="calendar" />{fmtDate(it.date)}</span>
          <span><Icon name={kind.icon} />{kind.label}</span>
        </span>
      </div>
      <div className="pr-item__side">
        <StatusSwitch status={it.status} pending={pending} onToggle={() => onToggle(it)} />
        <span className="pr-actions">
          <a className="a-iconbtn" href={siteHref(it.href, siteUrl)} target="_blank" rel="noopener noreferrer" aria-label="Saytda oçiş" title="Saytda oçiş"><Icon name="external" /></a>
          <button type="button" className="a-iconbtn" onClick={() => onEdit(it)} aria-label="Tahrirlaş" title="Tahrirlaş"><Icon name="edit" /></button>
          <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => onDelete(it)} aria-label="Öçiriş" title="Öçiriş"><Icon name="trash" /></button>
        </span>
      </div>
    </article>
  );
}

function Skeleton({ rows = 6 }) {
  return (
    <div className="nl-skel pr-skel" aria-hidden="true">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="nl-skel__row">
          <i className="nl-skel__img" />
          <div><i className="nl-skel__line" /><i className="nl-skel__line nl-skel__line--short" /></div>
          <i className="nl-skel__pill" />
        </div>
      ))}
    </div>
  );
}

export default function PressPage() {
  const { siteUrl } = useAdmin();
  const { toast, confirm } = useFeedback();
  const [list, setList] = useState(18);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [pending, setPending] = useState(() => new Set());
  const [local, setLocal] = useState({});
  const searchRef = useRef(null);
  const dq = useDebounced(q.trim());
  const { data, loading, error, reload } = useLoad(`/press?${new URLSearchParams({ list, page, size: SIZE, ...(dq && { q: dq }), ...(status && { status }) })}`);

  useEffect(() => {
    try { const saved = Number(localStorage.getItem(LIST_KEY)); if (LISTS.some((l) => l.value === saved)) setList(saved); } catch { /* ixtiyoriy */ }
  }, []);
  useEffect(() => { setLocal({}); }, [data]);

  const choose = (v) => {
    setList(v); setPage(1); setQ(''); setStatus('');
    try { localStorage.setItem(LIST_KEY, String(v)); } catch { /* ixtiyoriy */ }
  };

  // "/" qidiruv, "n" yangi material
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea, select, [contenteditable="true"]') || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.a-modal')) return;
      if (e.key === '/') { e.preventDefault(); searchRef.current?.focus(); }
      if (e.key === 'n') { e.preventDefault(); setEditing({}); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const meta = listOf(list);
  const items = useMemo(() => (data?.items ?? []).map((it) => ({ ...it, ...local[it.id] })), [data, local]);
  const years = useMemo(() => {
    const out = [];
    items.forEach((it) => {
      const y = String(it.date ?? '').slice(0, 4) || '—';
      if (out.at(-1)?.year !== y) out.push({ year: y, items: [] });
      out.at(-1).items.push(it);
    });
    return out;
  }, [items]);
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / SIZE));
  const stat = data?.stat;

  const toggle = async (it) => {
    const next = it.status === 'published' ? 'draft' : 'published';
    setPending((s) => new Set(s).add(it.id));
    setLocal((l) => ({ ...l, [it.id]: { status: next } }));
    try {
      await api(`/press/${it.id}`, { method: 'PUT', body: { list: it.list, status: next, date: it.date, title: it.title, text: it.text ?? '', href: it.href, img: it.img ?? '' } });
      toast(next === 'published' ? 'E’lon qilindi' : 'Qoralamaga ötkazildi');
      reload();
    } catch (e) {
      setLocal((l) => ({ ...l, [it.id]: { status: it.status } }));
      toast(e.message, 'err');
    } finally {
      setPending((s) => { const n = new Set(s); n.delete(it.id); return n; });
    }
  };

  const remove = async (it) => {
    const ok = await confirm({ title: 'Materialni öçiriş', text: `“${it.title.slice(0, 120)}” saytdan öçiriladi.`, action: 'Öçiriş', danger: true });
    if (!ok) return;
    try {
      await api(`/press/${it.id}`, { method: 'DELETE' });
      toast('Öçirildi');
      reload();
    } catch (e) { toast(e.message, 'err'); }
  };

  const hasFilters = Boolean(dq || status);
  const reset = () => { setQ(''); setStatus(''); setPage(1); };

  return (
    <div className="nl pr">
      <PageHead title="Matbuot va naşrlar" desc="Matbuot, Rayosat, naşrlar, antikorrupsiya, tahlil va tadbirlar röyxatlari" />

      <div className="pr-layout">
        <nav className="pr-rail" aria-label="Röyxatlar">
          {GROUPS.map((g) => (
            <div key={g.label} className="pr-rail__group">
              <span className="pr-rail__label" style={{ '--tone': g.tone }}><i />{g.label}</span>
              {LISTS.filter((l) => l.group === g.label).map((l) => (
                <button key={l.value} type="button" className={`pr-tab${list === l.value ? ' is-active' : ''}`} style={{ '--tone': l.tone }} onClick={() => choose(l.value)} aria-current={list === l.value ? 'page' : undefined}>
                  <span className="pr-tab__ic"><Icon name={l.icon} /></span>
                  <span className="pr-tab__name">{l.short}</span>
                  <em>{data?.counts ? fmtNum(data.counts[l.value] ?? 0) : '·'}</em>
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div>
          <section className="pr-hero" style={{ '--tone': meta.tone }}>
            <div className="pr-hero__main">
              <span className="pr-hero__ic"><Icon name={meta.icon} /></span>
              <div className="pr-hero__text">
                <span className="pr-hero__eyebrow">{meta.group}</span>
                <h2>{meta.short}</h2>
                <div className="pr-hero__meta">
                  {data?.sitePage && <span><Icon name="globe" />/{data.sitePage.slug}</span>}
                  {stat?.firstDate && <span><Icon name="calendar" />{stat.firstDate.slice(0, 4)}–{stat.lastDate.slice(0, 4)}</span>}
                </div>
              </div>
            </div>
            <div className="pr-hero__actions">
              {data?.sitePage && (
                <a className="a-btn pr-btn-glass" href={`${siteUrl}/${data.sitePage.slug}`} target="_blank" rel="noopener noreferrer"><Icon name="external" />Saytda köriş</a>
              )}
              <button type="button" className="a-btn" onClick={() => setEditing({})} title="Yangi material (N)"><Icon name="plus" />Yangi material</button>
            </div>
            <div className="pr-stats">
              <button type="button" className={`pr-stat${!status ? ' is-active' : ''}`} onClick={() => { setStatus(''); setPage(1); }}>
                <b>{stat ? fmtNum(stat.all) : '—'}</b><small>Jami material</small>
              </button>
              <button type="button" className={`pr-stat${status === 'published' ? ' is-active' : ''}`} onClick={() => { setStatus('published'); setPage(1); }}>
                <b>{stat ? fmtNum(stat.published) : '—'}</b><small>E’lon qilingan</small>
              </button>
              <button type="button" className={`pr-stat${status === 'draft' ? ' is-active' : ''}`} onClick={() => { setStatus('draft'); setPage(1); }}>
                <b>{stat ? fmtNum(stat.draft) : '—'}</b><small>Qoralama</small>
              </button>
              <div className="pr-stat">
                <b>{stat?.lastDate ? fmtDate(stat.lastDate) : '—'}</b><small>Oxirgi material{stat?.lastDate ? ` · ${relDay(stat.lastDate)}` : ''}</small>
              </div>
            </div>
          </section>

          <section className="pr-panel" aria-busy={loading}>
            <div className="nl-toolbar">
              <label className="nl-search">
                <Icon name={loading && dq ? 'spin' : 'search'} spin={loading && Boolean(dq)} />
                <input ref={searchRef} type="text" enterKeyHint="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} onKeyDown={(e) => { if (e.key === 'Escape') { setQ(''); e.currentTarget.blur(); } }} placeholder={`“${meta.label}” içidan qidiriş`} aria-label="Sarlavha yoki matn böyiça qidiriş" />
                {q ? <button type="button" onClick={() => setQ('')} aria-label="Qidiruvni tozalaş"><Icon name="close" /></button> : <kbd aria-hidden="true">/</kbd>}
              </label>
              <div className="nl-seg" role="group" aria-label="Holati böyiça">
                {STATUSES.map((s) => (
                  <button key={s.value} type="button" className={status === s.value ? 'is-active' : ''} aria-pressed={status === s.value} onClick={() => { setStatus(s.value); setPage(1); }}>
                    {s.label}{stat && <em>{fmtNum(s.value ? stat[s.value] : stat.all)}</em>}
                  </button>
                ))}
              </div>
            </div>

            {error ? (
              <div className="nl-state nl-state--err">
                <span className="nl-state__ic"><Icon name="alert" /></span>
                <b>Röyxatni yuklab bölmadi</b>
                <p>{error}</p>
                <button type="button" className="a-btn a-btn--ghost" onClick={reload}><Icon name="restore" />Qayta uriniş</button>
              </div>
            ) : !data ? (
              <Skeleton />
            ) : !items.length ? (
              hasFilters ? (
                <div className="nl-state">
                  <span className="nl-state__ic"><Icon name="search" /></span>
                  <b>Heç narsa topilmadi</b>
                  <p>Boşqa söz bilan qidiring yoki filtrni olib taşlang.</p>
                  <button type="button" className="a-btn a-btn--ghost" onClick={reset}>Filtrlarni tozalaş</button>
                </div>
              ) : (
                <div className="nl-state">
                  <span className="nl-state__ic"><Icon name={meta.icon} /></span>
                  <b>“{meta.label}” röyxati böş</b>
                  <p>Birinçi materialni qöşing, u saytdagi röyxat boşida çiqadi.</p>
                  <button type="button" className="a-btn" onClick={() => setEditing({})}><Icon name="plus" />Yangi material</button>
                </div>
              )
            ) : (
              <div className={`nl-body${loading ? ' is-loading' : ''}`}>
                {years.map((g) => (
                  <div key={g.year}>
                    <div className="pr-year">{g.year}<em>{g.items.length}</em></div>
                    {g.items.map((it, i) => (
                      <Item key={it.id} it={it} index={i} q={dq} tone={meta.tone} siteUrl={siteUrl} pending={pending.has(it.id)} onEdit={setEditing} onToggle={toggle} onDelete={remove} />
                    ))}
                  </div>
                ))}
              </div>
            )}

            {data?.total > 0 && (
              <div className="pr-foot">
                <span><b>{fmtNum((page - 1) * SIZE + 1)}–{fmtNum(Math.min(page * SIZE, data.total))}</b> / {fmtNum(data.total)} ta material</span>
                {pages > 1 && (
                  <nav className="nl-pager" aria-label="Sahifalar">
                    <button type="button" onClick={() => setPage(page - 1)} disabled={page <= 1} aria-label="Oldingi"><Icon name="left" /></button>
                    {pageWindow(page, pages).map((p) => (typeof p === 'string'
                      ? <span key={p}>…</span>
                      : <button key={p} type="button" className={p === page ? 'is-active' : ''} aria-current={p === page ? 'page' : undefined} onClick={() => setPage(p)}>{p}</button>))}
                    <button type="button" onClick={() => setPage(page + 1)} disabled={page >= pages} aria-label="Keyingi"><Icon name="right" /></button>
                  </nav>
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      {editing && (
        <PressForm
          item={editing.id ? editing : null}
          list={list}
          onClose={() => setEditing(null)}
          onSaved={(savedList) => { setEditing(null); if (savedList !== list) choose(savedList); else reload(); }}
        />
      )}
    </div>
  );
}
