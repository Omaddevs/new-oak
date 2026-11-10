'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useAdmin } from '@/components/AdminShell';
import { Icon, PageHead, api, useDebounced, useFeedback, useLoad } from '@/components/ui';
import { NEWS_LIST_KEY, assetUrl, fmtDate, todayIso } from '@/lib/format';
import './news-list.css';

const VIEW_KEY = 'oak-news-view';
const SIZES = [15, 30, 50, 100];
const DEFAULT_SIZE = SIZES[0];
const MONTH_NAMES = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Avval yangilari' },
  { value: 'oldest', label: 'Avval eskilari' },
  { value: 'views', label: 'Köp körilganlar' },
  { value: 'updated', label: 'Oxirgi tahrirlangan' },
  { value: 'title', label: 'Sarlavha (A–Z)' },
];
const TYPES = [
  { value: '', label: 'Hammasi', tab: 'all' },
  { value: 'yangilik', label: 'Yangiliklar', tab: 'yangilik' },
  { value: 'elon', label: 'E’lonlar', tab: 'elon' },
];
const TYPE_LABEL = { yangilik: 'Yangilik', elon: 'E’lon' };
const STATUS_LABEL = { published: 'E’lon qilingan', draft: 'Qoralama' };

const fmtNum = (n) => new Intl.NumberFormat('ru-RU').format(n ?? 0);

/** "2026-11-05" -> "Kecha". Kelajakdagi sana uchun bo'sh */
function relativeDay(iso) {
  const days = Math.round((Date.parse(todayIso()) - Date.parse(iso)) / 86400000);
  if (Number.isNaN(days) || days < 0) return '';
  if (days === 0) return 'Bugun';
  if (days === 1) return 'Keça';
  if (days < 7) return `${days} kun oldin`;
  if (days < 30) return `${Math.floor(days / 7)} hafta oldin`;
  if (days < 365) return `${Math.floor(days / 30)} oy oldin`;
  return `${Math.floor(days / 365)} yil oldin`;
}

const monthLabel = (ym) => `${MONTH_NAMES[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`;

/** 1 … 5 6 7 … 15 */
function pageWindow(page, pages) {
  const shown = [...new Set([1, page - 1, page, page + 1, pages])].filter((p) => p >= 1 && p <= pages).sort((a, b) => a - b);
  return shown.flatMap((p, i) => (i && p - shown[i - 1] > 1 ? [`gap-${p}`, p] : [p]));
}

/* ---------- Ko'rsatkichlar ---------- */
function Kpi({ icon, tone, label, value, sub, active, onClick }) {
  return (
    <button type="button" className={`nl-kpi nl-kpi--${tone}${active ? ' is-active' : ''}`} onClick={onClick} aria-pressed={active}>
      <span className="nl-kpi__head"><span className="nl-kpi__ic"><Icon name={icon} /></span>{label}</span>
      <b className="nl-kpi__value">{fmtNum(value)}</b>
      <small className="nl-kpi__sub">{sub}</small>
    </button>
  );
}

function Trend({ monthly }) {
  const max = Math.max(1, ...monthly.map((m) => m.n));
  const total = monthly.reduce((sum, m) => sum + m.n, 0);
  const current = monthly[monthly.length - 1];
  const summary = monthly.map((m) => `${monthLabel(m.month)}: ${m.n}`).join(', ');
  return (
    <div className="nl-trend">
      <div className="nl-trend__text">
        <span className="nl-trend__title">Çop etiş dinamikasi</span>
        <b>{fmtNum(current.n)}</b>
        <small>şu oyda · 12 oyda {fmtNum(total)} ta</small>
      </div>
      <div className="nl-trend__plot">
        <div className="nl-trend__bars" role="img" aria-label={`Oylar böyiça çop etilgan yozuvlar. ${summary}`}>
          {monthly.map((m) => (
            <span key={m.month} className="nl-trend__col" data-tip={`${monthLabel(m.month)}: ${m.n} ta`}>
              <i className={m.n ? '' : 'is-zero'} style={{ height: m.n ? `${Math.max(8, (m.n / max) * 100)}%` : undefined }} />
            </span>
          ))}
        </div>
        <div className="nl-trend__axis" aria-hidden="true">
          <span>{monthLabel(monthly[0].month)}</span>
          <span>{monthLabel(current.month)}</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- Yozuv qismlari ---------- */
function Cover({ item, className }) {
  const [broken, setBroken] = useState(false);
  if (!item.image || broken) {
    return <span className={`nl-cover nl-cover--empty ${className}`}><Icon name={item.type === 'elon' ? 'press' : 'image'} /></span>;
  }
  return <img className={`nl-cover ${className}`} src={assetUrl(item.image)} alt="" loading="lazy" onError={() => setBroken(true)} />;
}

function TypeTag({ type }) {
  return <span className={`nl-tag nl-tag--${type}`}><Icon name={type === 'elon' ? 'press' : 'news'} />{TYPE_LABEL[type]}</span>;
}

function DateCell({ date }) {
  return (
    <span className="nl-date">
      <b>{fmtDate(date)}</b>
      <small>{relativeDay(date)}</small>
    </span>
  );
}

function Stats({ item }) {
  return (
    <span className="nl-stats">
      <span title={`${fmtNum(item.views)} ta köriş`}><Icon name="eye" /><span className="a-sr">Körişlar: </span>{fmtNum(item.views)}</span>
      <span title={`${fmtNum(item.likes)} ta layk`}><Icon name="heart" /><span className="a-sr">Layklar: </span>{fmtNum(item.likes)}</span>
    </span>
  );
}

function StatusSwitch({ status, pending, onToggle }) {
  const on = status === 'published';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={`Holati: ${STATUS_LABEL[status]}`}
      title={on ? 'Saytdan olib, qoralamaga ötkaziş' : 'Saytda e’lon qiliş'}
      className={`nl-switch${on ? ' is-on' : ''}`}
      disabled={pending}
      onClick={onToggle}
    >
      <i aria-hidden="true" />
      <span>{STATUS_LABEL[status]}</span>
    </button>
  );
}

function RowActions({ item, siteUrl, onDelete }) {
  return (
    <span className="nl-actions">
      {item.status === 'published'
        ? <a className="a-iconbtn" href={`${siteUrl}/yangiliklar/${item.public_id}`} target="_blank" rel="noopener noreferrer" aria-label="Saytda köriş" title="Saytda köriş"><Icon name="external" /></a>
        : <button type="button" className="a-iconbtn" disabled aria-label="Qoralama saytda körinmaydi" title="Qoralama saytda körinmaydi"><Icon name="external" /></button>}
      <Link className="a-iconbtn" href={`/admin/yangiliklar/${item.id}`} aria-label="Tahrirlaş" title="Tahrirlaş"><Icon name="edit" /></Link>
      <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => onDelete(item)} aria-label="Öçiriş" title="Öçiriş"><Icon name="trash" /></button>
    </span>
  );
}

function CheckAll({ items, selected, onChange, label }) {
  const ref = useRef(null);
  const count = items.filter((n) => selected.has(n.id)).length;
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = count > 0 && count < items.length;
  }, [count, items.length]);
  return <input ref={ref} className="nl-check" type="checkbox" checked={items.length > 0 && count === items.length} onChange={(e) => onChange(e.target.checked)} aria-label={label} />;
}

/* ---------- Ko'rinishlar ---------- */
function TableView({ items, selected, toggleOne, toggleAll, rowProps }) {
  return (
    <div className="nl-tablewrap">
      <table className="nl-table">
        <thead>
          <tr>
            <th className="nl-col-check"><CheckAll items={items} selected={selected} onChange={toggleAll} label="Sahifadagi barça yozuvlarni tanlaş" /></th>
            <th>Yozuv</th>
            <th>Sana</th>
            <th className="nl-col-stats">Faollik</th>
            <th>Holat</th>
            <th className="nl-col-actions"><span className="a-sr">Amallar</span></th>
          </tr>
        </thead>
        <tbody>
          {items.map((n) => {
            const { status, pending, onToggle, siteUrl, onDelete } = rowProps(n);
            const showExcerpt = n.excerpt && !n.title.startsWith(n.excerpt.slice(0, 40));
            return (
              <tr key={n.id} className={selected.has(n.id) ? 'is-selected' : ''}>
                <td className="nl-col-check"><input className="nl-check" type="checkbox" checked={selected.has(n.id)} onChange={() => toggleOne(n.id)} aria-label={`Tanlash: ${n.title}`} /></td>
                <td className="nl-col-item">
                  <div className="nl-item">
                    <Link href={`/admin/yangiliklar/${n.id}`} tabIndex={-1} aria-hidden="true"><Cover item={n} className="nl-cover--row" /></Link>
                    <div className="nl-item__main">
                      <Link href={`/admin/yangiliklar/${n.id}`} className="nl-item__title">{n.title}</Link>
                      {showExcerpt && <p className="nl-item__excerpt">{n.excerpt}</p>}
                      <TypeTag type={n.type} />
                    </div>
                  </div>
                </td>
                <td className="nl-col-date"><DateCell date={n.date} /></td>
                <td className="nl-col-stats"><Stats item={n} /></td>
                <td className="nl-col-status"><StatusSwitch status={status} pending={pending} onToggle={onToggle} /></td>
                <td className="nl-col-actions"><RowActions item={{ ...n, status }} siteUrl={siteUrl} onDelete={onDelete} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function GridView({ items, selected, toggleOne, toggleAll, rowProps }) {
  return (
    <>
      <label className="nl-gridall">
        <CheckAll items={items} selected={selected} onChange={toggleAll} label="Sahifadagi barça yozuvlarni tanlaş" />
        Sahifadagi barçasini tanlaş
      </label>
      <div className="nl-grid">
        {items.map((n) => {
          const { status, pending, onToggle, siteUrl, onDelete } = rowProps(n);
          return (
            <article key={n.id} className={`nl-card${selected.has(n.id) ? ' is-selected' : ''}`}>
              <div className="nl-card__media">
                <Link href={`/admin/yangiliklar/${n.id}`} tabIndex={-1} aria-hidden="true"><Cover item={n} className="nl-cover--card" /></Link>
                <label className="nl-card__check"><input className="nl-check" type="checkbox" checked={selected.has(n.id)} onChange={() => toggleOne(n.id)} aria-label={`Tanlash: ${n.title}`} /></label>
              </div>
              <div className="nl-card__body">
                <div className="nl-card__meta"><TypeTag type={n.type} /><span>{fmtDate(n.date)}</span></div>
                <Link href={`/admin/yangiliklar/${n.id}`} className="nl-item__title">{n.title}</Link>
                <Stats item={n} />
              </div>
              <footer className="nl-card__foot">
                <StatusSwitch status={status} pending={pending} onToggle={onToggle} />
                <RowActions item={{ ...n, status }} siteUrl={siteUrl} onDelete={onDelete} />
              </footer>
            </article>
          );
        })}
      </div>
    </>
  );
}

function Skeleton({ rows = 8 }) {
  return (
    <div className="nl-skel" aria-hidden="true">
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

function Pager({ page, size, total, onPage, onSize }) {
  const pages = Math.max(1, Math.ceil(total / size));
  const from = total ? (page - 1) * size + 1 : 0;
  const to = Math.min(page * size, total);
  return (
    <footer className="nl-foot">
      <span className="nl-foot__range" role="status">{fmtNum(from)}–{fmtNum(to)} / <b>{fmtNum(total)}</b> ta yozuv</span>
      {pages > 1 && (
        <nav className="nl-pager" aria-label="Sahifalar">
          <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Oldingi sahifa"><Icon name="left" /></button>
          {pageWindow(page, pages).map((p) => (typeof p === 'string'
            ? <span key={p} aria-hidden="true">…</span>
            : <button key={p} type="button" className={p === page ? 'is-active' : ''} aria-current={p === page ? 'page' : undefined} onClick={() => onPage(p)}>{p}</button>))}
          <button type="button" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Keyingi sahifa"><Icon name="right" /></button>
        </nav>
      )}
      <label className="nl-foot__size">
        Sahifada
        <span className="nl-select nl-select--sm">
          <select value={size} onChange={(e) => onSize(Number(e.target.value))}>
            {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <Icon name="chevron" />
        </span>
      </label>
    </footer>
  );
}

/* ---------- Sahifa ---------- */
function NewsList() {
  const { toast, confirm } = useFeedback();
  const { siteUrl } = useAdmin();
  const sp = useSearchParams();

  // Filtrlar URL'da: orqaga qaytganda, yangilaganda va havola ulashganda saqlanadi
  const urlQ = sp.get('q') ?? '';
  const type = ['yangilik', 'elon'].includes(sp.get('type')) ? sp.get('type') : '';
  const status = ['published', 'draft'].includes(sp.get('status')) ? sp.get('status') : '';
  const image = sp.get('image') === 'none' ? 'none' : '';
  const sort = SORT_OPTIONS.some((o) => o.value === sp.get('sort')) ? sp.get('sort') : 'newest';
  const page = Math.max(1, Number.parseInt(sp.get('page'), 10) || 1);
  const size = SIZES.includes(Number(sp.get('size'))) ? Number(sp.get('size')) : DEFAULT_SIZE;

  const update = useCallback((patch) => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value); else next.delete(key);
    }
    if (!('page' in patch)) next.delete('page');
    const qs = next.toString();
    window.history.replaceState(null, '', qs ? `?${qs}` : window.location.pathname);
  }, []);

  // Qidiruv: yozish darhol ko'rinadi, URL va so'rov yozish tugagach yangilanadi
  const [qInput, setQInput] = useState(urlQ);
  const lastQ = useRef(urlQ);
  const dq = useDebounced(qInput);
  useEffect(() => {
    if (urlQ !== lastQ.current) { lastQ.current = urlQ; setQInput(urlQ); }
  }, [urlQ]);
  useEffect(() => {
    const next = dq.trim();
    if (next === lastQ.current) return;
    lastQ.current = next;
    update({ q: next });
  }, [dq, update]);

  const params = new URLSearchParams({ page, size, ...(urlQ && { q: urlQ }), ...(type && { type }), ...(status && { status }), ...(image && { image }), sort });
  const apiPath = `/news?${params}`;
  const { data, loading, error, reload } = useLoad(apiPath);

  const [view, setView] = useState('table');
  const [selected, setSelected] = useState(() => new Set());
  const [overrides, setOverrides] = useState({});
  const [pending, setPending] = useState(() => new Set());
  const [bulkBusy, setBulkBusy] = useState(false);
  const searchRef = useRef(null);

  // Server HTML'i bilan farq qilmasligi uchun tanlov brauzerda ochilgandan keyin o'qiladi
  useEffect(() => { if (localStorage.getItem(VIEW_KEY) === 'grid') setView('grid'); }, []);
  const chooseView = (v) => { setView(v); localStorage.setItem(VIEW_KEY, v); };

  useEffect(() => { setSelected(new Set()); }, [apiPath]);
  useEffect(() => { sessionStorage.setItem(NEWS_LIST_KEY, sp.toString()); }, [sp]);

  // Oxirgi sahifadagi yozuvlar o'chirilsa, bo'sh sahifada qolib ketilmaydi
  useEffect(() => {
    if (data && !data.items.length && data.total > 0 && page > 1) update({ page: Math.ceil(data.total / size) });
  }, [data, page, size, update]);

  // "/" qidiruvga o'tkazadi, Esc tanlovni bekor qiladi
  useEffect(() => {
    const onKey = (e) => {
      const typing = e.target.closest?.('input, textarea, select, [contenteditable="true"]');
      if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === 'Escape' && !document.querySelector('.a-modal')) {
        setSelected((s) => (s.size ? new Set() : s));
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const hasFilters = Boolean(urlQ || qInput.trim() || type || status || image);
  const resetFilters = () => {
    lastQ.current = '';
    setQInput('');
    update({ q: '', type: '', status: '', image: '' });
  };
  const clearSearch = () => {
    lastQ.current = '';
    setQInput('');
    update({ q: '' });
  };

  const items = data?.items ?? [];
  const toggleOne = (id) => setSelected((s) => {
    const next = new Set(s);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const toggleAll = (on) => setSelected(new Set(on ? items.map((n) => n.id) : []));

  const toggleStatus = async (n) => {
    const current = overrides[n.id] ?? n.status;
    const next = current === 'published' ? 'draft' : 'published';
    const forget = (setter) => setter((o) => { const copy = { ...o }; delete copy[n.id]; return copy; });
    setOverrides((o) => ({ ...o, [n.id]: next }));
    setPending((p) => new Set(p).add(n.id));
    try {
      await api(`/news/${n.id}`, { method: 'PATCH', body: { status: next } });
      toast(next === 'published' ? 'Saytda e’lon qilindi' : 'Qoralamaga ötkazildi, saytdan olindi');
      await reload();
    } catch (e) {
      toast(e.message, 'err');
    } finally {
      forget(setOverrides);
      setPending((p) => { const copy = new Set(p); copy.delete(n.id); return copy; });
    }
  };

  const remove = async (n) => {
    const ok = await confirm({ title: 'Yozuvni öçiriş', text: `“${n.title}” butunlay öçiriladi va saytdan yöqoladi.`, action: 'Öçiriş', danger: true });
    if (!ok) return;
    try {
      await api(`/news/${n.id}`, { method: 'DELETE' });
      toast('Yozuv öçirildi');
      setSelected((s) => { const next = new Set(s); next.delete(n.id); return next; });
      await reload();
    } catch (e) { toast(e.message, 'err'); }
  };

  const runBulk = async (action) => {
    const ids = [...selected];
    if (action === 'delete') {
      const ok = await confirm({ title: `${ids.length} ta yozuvni öçiriş`, text: 'Tanlangan yozuvlar butunlay öçiriladi va saytdan yöqoladi. Bu amalni qaytarib bölmaydi.', action: 'Öçiriş', danger: true });
      if (!ok) return;
    }
    setBulkBusy(true);
    try {
      const { done, skipped } = await api('/news/bulk', { method: 'POST', body: { action, ids } });
      const verb = { publish: 'e’lon qilindi', draft: 'qoralamaga ötkazildi', delete: 'öçirildi' }[action];
      toast(skipped
        ? `${done} ta yozuv ${verb}. ${skipped} tasi ötkazib yuborildi: matni yoki manbasi yöq`
        : `${done} ta yozuv ${verb}`, skipped && !done ? 'err' : 'ok');
      setSelected(new Set());
      await reload();
    } catch (e) {
      toast(e.message, 'err');
    } finally {
      setBulkBusy(false);
    }
  };

  const rowProps = (n) => ({
    status: overrides[n.id] ?? n.status,
    pending: pending.has(n.id),
    onToggle: () => toggleStatus(n),
    siteUrl,
    onDelete: remove,
  });

  const c = data?.counts;
  const chips = [
    urlQ && { key: 'q', label: `“${urlQ}”`, clear: clearSearch },
    type && { key: 'type', label: TYPE_LABEL[type], clear: () => update({ type: '' }) },
    status && { key: 'status', label: STATUS_LABEL[status], clear: () => update({ status: '' }) },
    image && { key: 'image', label: 'Rasmsiz', clear: () => update({ image: '' }) },
  ].filter(Boolean);

  return (
    <div className="nl">
      <PageHead title="Yangiliklar va e’lonlar" desc="Saytdagi “Yangiliklar” bölimi va boş sahifa bloki şu yerdan boşqariladi">
        <a href={`${siteUrl}/yangiliklar`} target="_blank" rel="noopener noreferrer" className="a-btn a-btn--ghost"><Icon name="external" />Saytda köriş</a>
        <Link href="/admin/yangiliklar/yangi" className="a-btn"><Icon name="plus" />Yangi yozuv</Link>
      </PageHead>

      <section className="nl-overview" aria-label="Umumiy körsatkiçlar">
        {c ? (
          <>
            <Kpi icon="news" tone="blue" label="Jami yozuvlar" value={c.all} sub={`${fmtNum(c.views)} köriş · ${fmtNum(c.likes)} layk`} active={!status && !image} onClick={() => update({ status: '', image: '' })} />
            <Kpi icon="done" tone="good" label="E’lon qilingan" value={c.published} sub="Saytda körinib turibdi" active={status === 'published'} onClick={() => update({ status: status === 'published' ? '' : 'published' })} />
            <Kpi icon="draft" tone="muted" label="Qoralama" value={c.draft} sub="Saytda körinmaydi" active={status === 'draft'} onClick={() => update({ status: status === 'draft' ? '' : 'draft' })} />
            <Kpi icon="image" tone="warn" label="Rasmsiz" value={c.noImage} sub={c.noImage ? 'Muqova qöşiş tavsiya etiladi' : 'Hammasida rasm bor'} active={image === 'none'} onClick={() => update({ image: image ? '' : 'none' })} />
            <Trend monthly={data.monthly} />
          </>
        ) : (
          Array.from({ length: 5 }, (_, i) => <div key={i} className={`nl-kpi nl-kpi--ghost${i === 4 ? ' nl-trend' : ''}`} aria-hidden="true" />)
        )}
      </section>

      <section className="nl-panel" aria-busy={loading}>
        <div className="nl-toolbar">
          <div className="nl-seg" role="group" aria-label="Turi böyiça">
            {TYPES.map((t) => (
              <button key={t.value} type="button" className={type === t.value ? 'is-active' : ''} aria-pressed={type === t.value} onClick={() => update({ type: t.value })}>
                {t.label}{data && <em>{fmtNum(data.tabs[t.tab])}</em>}
              </button>
            ))}
          </div>

          <label className="nl-search">
            <Icon name={loading && urlQ ? 'spin' : 'search'} spin={loading && Boolean(urlQ)} />
            <input ref={searchRef} type="text" enterKeyHint="search" value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="Sarlavha yoki matn böyiça qidiriş" aria-label="Sarlavha yoki matn böyiça qidiriş" />
            {qInput
              ? <button type="button" onClick={clearSearch} aria-label="Qidiruvni tozalaş"><Icon name="close" /></button>
              : <kbd aria-hidden="true">/</kbd>}
          </label>

          <span className="nl-select">
            <select value={status} onChange={(e) => update({ status: e.target.value })} aria-label="Holati böyiça">
              <option value="">Barça holatlar</option>
              <option value="published">E’lon qilingan</option>
              <option value="draft">Qoralama</option>
            </select>
            <Icon name="chevron" />
          </span>
          <span className="nl-select">
            <select value={sort} onChange={(e) => update({ sort: e.target.value === 'newest' ? '' : e.target.value })} aria-label="Saralaş">
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <Icon name="chevron" />
          </span>

          <div className="nl-views" role="group" aria-label="Köriniş">
            <button type="button" className={view === 'table' ? 'is-active' : ''} aria-pressed={view === 'table'} onClick={() => chooseView('table')} aria-label="Jadval" title="Jadval"><Icon name="rows" /></button>
            <button type="button" className={view === 'grid' ? 'is-active' : ''} aria-pressed={view === 'grid'} onClick={() => chooseView('grid')} aria-label="Kartalar" title="Kartalar"><Icon name="grid" /></button>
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
        ) : !data ? (
          <Skeleton />
        ) : !items.length ? (
          data.total > 0 ? <Skeleton rows={3} /> : hasFilters ? (
            <div className="nl-state">
              <span className="nl-state__ic"><Icon name="search" /></span>
              <b>Heç narsa topilmadi</b>
              <p>Boşqa söz bilan qidiring yoki filtrlarni olib taşlang.</p>
              <button type="button" className="a-btn a-btn--ghost" onClick={resetFilters}>Filtrlarni tozalaş</button>
            </div>
          ) : (
            <div className="nl-state">
              <span className="nl-state__ic"><Icon name="news" /></span>
              <b>Hozirça yozuv yöq</b>
              <p>Birinçi yangilik yoki e’lonni qöşing, u saytda paydo böladi.</p>
              <Link href="/admin/yangiliklar/yangi" className="a-btn"><Icon name="plus" />Yangi yozuv</Link>
            </div>
          )
        ) : (
          <div className={`nl-body${loading ? ' is-loading' : ''}`}>
            {view === 'grid'
              ? <GridView items={items} selected={selected} toggleOne={toggleOne} toggleAll={toggleAll} rowProps={rowProps} />
              : <TableView items={items} selected={selected} toggleOne={toggleOne} toggleAll={toggleAll} rowProps={rowProps} />}
          </div>
        )}

        {data && data.total > 0 && (
          <Pager
            page={page}
            size={size}
            total={data.total}
            onPage={(p) => { update({ page: p > 1 ? p : '' }); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            onSize={(s) => update({ size: s === DEFAULT_SIZE ? '' : s })}
          />
        )}
      </section>

      {selected.size > 0 && (
        <div className="nl-bulkwrap">
          <div className="nl-bulk" role="toolbar" aria-label="Tanlangan yozuvlar bilan amallar">
            <b>{selected.size} ta tanlandi</b>
            <button type="button" disabled={bulkBusy} onClick={() => runBulk('publish')}><Icon name="done" />E’lon qiliş</button>
            <button type="button" disabled={bulkBusy} onClick={() => runBulk('draft')}><Icon name="draft" />Qoralamaga</button>
            <button type="button" disabled={bulkBusy} className="is-danger" onClick={() => runBulk('delete')}><Icon name="trash" />Öçiriş</button>
            <button type="button" className="nl-bulk__close" onClick={() => setSelected(new Set())} aria-label="Tanlovni bekor qiliş" title="Tanlovni bekor qiliş (Esc)"><Icon name="close" /></button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function NewsListPage() {
  return <Suspense fallback={<Skeleton />}><NewsList /></Suspense>;
}
