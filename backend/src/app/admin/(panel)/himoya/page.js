'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GraduationCap } from 'lucide-react';
import PageJump from '@/components/PageJump';
import { Field, Icon, LoadState, Modal, PageHead, SaveButton, StatusBadge, api, useDebounced, useFeedback, useLoad } from '@/components/ui';
import { todayIso } from '@/lib/format';
import './himoya.css';

const LISTS = [
  { value: 8, label: 'Himoya e’lonlari', desc: 'Ilmiy kengaşlardagi himoyalar', icon: 'shield' },
  { value: 31, label: 'Mustaqil ilmiy kengaş', desc: 'Bir martalik kengaşlar', icon: 'award' },
];
const DEGREES = [
  { value: '', label: 'Hammasi' },
  { value: 'PhD', label: 'PhD' },
  { value: 'DSc', label: 'DSc' },
  { value: 'other', label: 'Aniqlanmagan' },
];
const STATUSES = [
  { value: '', label: 'Har qanday holat' },
  { value: 'published', label: 'E’lon qilingan' },
  { value: 'draft', label: 'Qoralama' },
];
const SORTS = [
  { value: 'date', label: 'Avval yangilari' },
  { value: 'views', label: 'Köp körilganlar' },
];
const SIZE = 20;
const EMPTY_FIELDS = ['Диссертация мавзуси, ихтисослик шифри', 'Илмий раҳбар', 'Диссертация бажарилган муассаса номи', 'ИК номи, манзили'];
const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const MONTHS_SHORT = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];

const num = (n) => (n ?? 0).toLocaleString('ru-RU').replace(/ /g, ' ');
const dayLabel = (iso) => {
  if (!iso) return 'Sanasiz';
  const [y, m, d] = iso.split('-').map(Number);
  return `${d}-${MONTHS[m - 1]}, ${y}`;
};
const viewsTip = (it) => `Jami ${num(it.views)} ta köriş · sönggi 7 kunda ${num(it.viewsWeek)}`;
const monthLabel = (ym) => { const [y, m] = ym.split('-').map(Number); return `${MONTHS[m - 1]} ${y}`; };
// Server bilan bir xil qoida (lib/archive.js): sarlavhadan shaxs va daraja
const degreeOf = (title) => (/\bDSc\b|фан доктори/i.test(title) ? 'DSc' : /\bPhD\b|фалсафа доктори/i.test(title) ? 'PhD' : '');
const personOf = (title) => title.match(/^(.{5,80}?)(?:нинг|ning)\s/i)?.[1].trim() ?? '';

function DegreeTag({ degree }) {
  if (!degree) return <span className="hm-deg hm-deg--none">—</span>;
  return <span className={`hm-deg hm-deg--${degree.toLowerCase()}`}>{degree}</span>;
}

/* ---------- Yon panel: e'lonni ko'rish ---------- */
function Drawer({ id, onClose, onEdit, onRemove }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const ref = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    setData(null); setError('');
    api(`/elonlar/${id}`).then(setData).catch((e) => setError(e.message));
  }, [id]);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && !document.querySelector('.a-modal')) close.current(); };
    document.addEventListener('keydown', onKey);
    const prev = document.activeElement;
    ref.current?.focus();
    return () => { document.removeEventListener('keydown', onKey); prev?.focus?.(); };
  }, []);

  const degree = data ? degreeOf(data.title) : '';
  const person = data ? personOf(data.title) : '';
  return createPortal(
    <div className="hm-drawer" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <aside className="hm-drawer__box" role="dialog" aria-modal="true" aria-label="E’lon" tabIndex={-1} ref={ref}>
        <header className="hm-drawer__head">
          <span className="hm-drawer__id">№{id}</span>
          <button type="button" className="a-iconbtn" onClick={onClose} aria-label="Yopiş"><Icon name="close" /></button>
        </header>
        <div className="hm-drawer__body">
          {!data ? <LoadState loading={!error} error={error} empty /> : (
            <>
              <div className="hm-drawer__badges">
                <DegreeTag degree={degree} />
                <StatusBadge status={data.status} />
                <span className="hm-drawer__date"><Icon name="calendar" />{dayLabel(data.date)}</span>
                <span className="hm-drawer__date" title={viewsTip(data)}><Icon name="eye" />{num(data.views)} ta köriş</span>
              </div>
              {person && <h2 className="hm-drawer__person">{person}</h2>}
              <p className="hm-drawer__title">{data.title}</p>
              {data.fields?.length > 0 && (
                <section className="hm-drawer__sec">
                  <h3>{data.generalTitle || 'Umumiy ma’lumotlar'}</h3>
                  <dl className="hm-dl">
                    {data.fields.map((f, i) => (
                      <div key={i}><dt>{f.label}</dt><dd className={f.value ? '' : 'is-empty'}>{f.value || 'Kiritilmagan'}</dd></div>
                    ))}
                  </dl>
                </section>
              )}
              {data.sections?.map((s, i) => (
                <section className="hm-drawer__sec" key={i}>
                  {s.title && <h3>{s.title}</h3>}
                  {s.paragraphs?.map((p, k) => <p key={k}>{p}</p>)}
                </section>
              ))}
            </>
          )}
        </div>
        <footer className="hm-drawer__foot">
          <button type="button" className="a-btn" onClick={onEdit} disabled={!data}><Icon name="edit" />Tahrirlaş</button>
          <a className="a-btn a-btn--ghost" href={`/himoya-elonlari/${id}`} target="_blank" rel="noopener noreferrer"><Icon name="external" />Saytda</a>
          <button type="button" className="a-iconbtn a-iconbtn--danger hm-drawer__del" onClick={onRemove} disabled={!data} aria-label="Öçiriş" title="Öçiriş"><Icon name="trash" /></button>
        </footer>
      </aside>
    </div>,
    document.body,
  );
}

/* ---------- Tahrirlash formasi ---------- */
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
  const moveItem = (key, i, d) => setForm((f) => {
    const next = [...f[key]];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    return { ...f, [key]: next };
  });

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

  const degree = form ? degreeOf(form.title) : '';
  const person = form ? personOf(form.title) : '';

  return (
    <Modal title={id ? `E’lonni tahrirlaş · №${id}` : 'Yangi himoya e’loni'} onClose={onClose} size="lg">
      {!form ? <LoadState loading={!loadError} error={loadError} empty /> : (
        <form className="hm-form" onSubmit={save} noValidate>
          <Field label="Sarlavha" required error={errors.title} hint="Masalan: “… нинг фалсафа доктори (PhD) диссертацияси ҳимояси ҳақида эълон”">
            <textarea rows={2} value={form.title} onChange={set('title')} autoFocus={!id} />
          </Field>
          <div className={`hm-detect${person || degree ? '' : ' is-empty'}`} role="status">
            <Icon name={person && degree ? 'done' : 'info'} />
            {person || degree ? (
              <span>Sarlavhadan aniqlandi: {person ? <b>{person}</b> : <i>şaxs topilmadi</i>} · {degree ? <DegreeTag degree={degree} /> : <i>daraja topilmadi</i>}</span>
            ) : <span>Sarlavhada “…нинг” va “фалсафа доктори (PhD)” yoki “фан доктори (DSc)” bölsa, şaxs va daraja avtomatik aniqlanadi.</span>}
          </div>
          <div className="hm-form__row">
            <Field label="Sana" required error={errors.date}><input type="date" value={form.date} onChange={set('date')} /></Field>
            <div className="a-field">
              <span className="hm-form__label">Holat</span>
              <div className="hm-toggle" role="radiogroup" aria-label="Holat">
                {[['published', 'E’lon qilingan', 'done'], ['draft', 'Qoralama', 'draft']].map(([v, l, ic]) => (
                  <button key={v} type="button" role="radio" aria-checked={form.status === v} className={form.status === v ? 'is-active' : ''} onClick={() => setForm((f) => ({ ...f, status: v }))}>
                    <Icon name={ic} />{l}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <section className="hm-form__group">
            <header>
              <h3>Umumiy ma’lumotlar <em>{form.fields.length}</em></h3>
              <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => addItem('fields', { label: '', value: '' })}><Icon name="plus" />Maydon</button>
            </header>
            {form.fields.length === 0 && <p className="hm-form__empty">Maydon yöq.</p>}
            <ol className="hm-fields">
              {form.fields.map((f, i) => (
                <li key={i}>
                  <span className="hm-fields__n">{i + 1}</span>
                  <div className="hm-fields__inputs">
                    <input className="a-input hm-fields__label" value={f.label} onChange={(e) => patchItem('fields', i, { label: e.target.value })} placeholder="Maydon nomi" aria-label={`${i + 1}-maydon nomi`} />
                    <textarea className="a-input" rows={2} value={f.value} onChange={(e) => patchItem('fields', i, { value: e.target.value })} placeholder="Qiymati" aria-label={`${i + 1}-maydon qiymati`} />
                  </div>
                  <div className="hm-fields__tools">
                    <button type="button" className="a-iconbtn" disabled={i === 0} onClick={() => moveItem('fields', i, -1)} aria-label="Yuqoriga"><Icon name="up" /></button>
                    <button type="button" className="a-iconbtn" disabled={i === form.fields.length - 1} onClick={() => moveItem('fields', i, 1)} aria-label="Pastga"><Icon name="down" /></button>
                    <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => removeItem('fields', i)} aria-label="Olib taşlaş"><Icon name="trash" /></button>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="hm-form__group">
            <header>
              <h3>Bölimlar <em>{form.sections.length}</em></h3>
              <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => addItem('sections', { title: '', paragraphs: [] })}><Icon name="plus" />Bölim</button>
            </header>
            {form.sections.length === 0 && <p className="hm-form__empty">Bölim yöq. Masalan: “Расмий оппонентлар”, “Етакчи ташкилот”.</p>}
            {form.sections.map((s, i) => (
              <div key={i} className="hm-sec">
                <div className="hm-sec__head">
                  <input className="a-input" value={s.title} onChange={(e) => patchItem('sections', i, { title: e.target.value })} placeholder="Bölim sarlavhasi" aria-label={`${i + 1}-bölim sarlavhasi`} />
                  <button type="button" className="a-iconbtn" disabled={i === 0} onClick={() => moveItem('sections', i, -1)} aria-label="Yuqoriga"><Icon name="up" /></button>
                  <button type="button" className="a-iconbtn" disabled={i === form.sections.length - 1} onClick={() => moveItem('sections', i, 1)} aria-label="Pastga"><Icon name="down" /></button>
                  <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => removeItem('sections', i)} aria-label="Bölimni olib taşlaş"><Icon name="trash" /></button>
                </div>
                <textarea className="a-input" rows={4} value={s.paragraphs.join('\n')} onChange={(e) => patchItem('sections', i, { paragraphs: e.target.value.split('\n') })} placeholder="Matn: har bir xatboşi yangi qatordan" aria-label={`${i + 1}-bölim matni`} />
              </div>
            ))}
          </section>

          <div className="a-modal__foot hm-form__foot">
            <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qiliş</button>
            <SaveButton saving={saving} />
          </div>
        </form>
      )}
    </Modal>
  );
}

/* ---------- Ko'rsatkichlar ---------- */
function Overview({ stats, degree, status, sort, onDegree, onStatus, onSort }) {
  if (!stats) {
    return <div className="hm-overview" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <div key={i} className={`hm-ghost${i === 0 ? ' hm-ghost--wide' : ''}`} />)}</div>;
  }
  const max = Math.max(1, ...stats.months.map((m) => m.c));
  const share = (n) => (stats.total ? Math.round((n / stats.total) * 100) : 0);
  const tiles = [
    { key: 'PhD', label: 'Falsafa doktori', value: stats.degree.PhD, tone: 'phd', on: degree === 'PhD', click: () => onDegree(degree === 'PhD' ? '' : 'PhD') },
    { key: 'DSc', label: 'Fan doktori', value: stats.degree.DSc, tone: 'dsc', on: degree === 'DSc', click: () => onDegree(degree === 'DSc' ? '' : 'DSc') },
  ];
  return (
    <div className="hm-overview">
      <div className="hm-hero">
        <div className="hm-hero__text">
          <span>Jami e’lonlar</span>
          <b>{num(stats.total)}</b>
          <small><i>+{num(stats.recent)}</i> sönggi 30 kunda</small>
        </div>
        <div className="hm-hero__plot">
          <div className="hm-hero__bars">
            {stats.months.map((m) => (
              <span key={m.m} className="hm-hero__col" data-tip={`${monthLabel(m.m)}: ${num(m.c)} ta`}>
                <i style={{ height: `${Math.max(4, (m.c / max) * 100)}%` }} />
              </span>
            ))}
          </div>
          <div className="hm-hero__axis"><span>{MONTHS_SHORT[Number(stats.months[0].m.slice(5)) - 1]}</span><span>{MONTHS_SHORT[Number(stats.months.at(-1).m.slice(5)) - 1]}</span></div>
        </div>
      </div>
      {tiles.map((t) => (
        <button key={t.key} type="button" className={`hm-kpi hm-kpi--${t.tone}${t.on ? ' is-active' : ''}`} onClick={t.click} aria-pressed={t.on}>
          <span className="hm-kpi__head"><span className="hm-kpi__ic"><GraduationCap size={16} aria-hidden="true" /></span>{t.key}</span>
          <b>{num(t.value)}</b>
          <small>{t.label} · {share(t.value)}%</small>
          <span className="hm-kpi__bar" aria-hidden="true"><i style={{ width: `${share(t.value)}%` }} /></span>
        </button>
      ))}
      <button type="button" className={`hm-kpi hm-kpi--views${sort === 'views' ? ' is-active' : ''}`} onClick={() => onSort(sort === 'views' ? 'date' : 'views')} aria-pressed={sort === 'views'} title="Köp körilganlar böyiça saralaş">
        <span className="hm-kpi__head"><span className="hm-kpi__ic"><Icon name="eye" /></span>Körişlar</span>
        <b>{num(stats.views.total)}</b>
        <small><i>+{num(stats.views.recent)}</i> sönggi 30 kunda</small>
      </button>
      <div className="hm-kpi hm-kpi--split">
        <button type="button" className={degree === 'other' ? 'is-active' : ''} onClick={() => onDegree(degree === 'other' ? '' : 'other')} aria-pressed={degree === 'other'}>
          <b>{num(stats.degree.other)}</b><small>Darajasi aniqlanmagan</small>
        </button>
        <button type="button" className={status === 'draft' ? 'is-active' : ''} onClick={() => onStatus(status === 'draft' ? '' : 'draft')} aria-pressed={status === 'draft'}>
          <b>{num(stats.status.draft)}</b><small>Qoralama</small>
        </button>
        <div><b>{num(stats.edited)}</b><small>Paneldan özgartirilgan</small></div>
      </div>
    </div>
  );
}

/* ---------- Sahifa ---------- */
export default function HimoyaPage() {
  const { toast, confirm } = useFeedback();
  const [list, setList] = useState(8);
  const [q, setQ] = useState('');
  const [degree, setDegree] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('date');
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState(null);
  const [editing, setEditing] = useState(null);
  const searchRef = useRef(null);
  const topRef = useRef(null);
  const dq = useDebounced(q);
  const params = new URLSearchParams({ list, page, size: SIZE, ...(dq && { q: dq }), ...(degree && { degree }), ...(status && { status }), ...(sort === 'views' && { sort }) });
  const { data, loading, error, reload } = useLoad(`/elonlar?${params}`);
  const statsLoad = useLoad('/elonlar?list=8&size=1&stats=1');
  const allStats = statsLoad.data?.stats;
  const stats = allStats?.[list];

  // "/" qidiruvga o'tadi
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || /input|textarea|select/i.test(document.activeElement?.tagName ?? '') || document.querySelector('.a-modal, .hm-drawer')) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const reset = (fn) => (v) => { fn(v); setPage(1); };
  const goPage = (n) => { setPage(n); topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const refresh = () => { reload(); statsLoad.reload(); };

  const remove = async (it) => {
    const ok = await confirm({ title: 'E’lonni öçiriş', text: `“${it.title.slice(0, 120)}” saytdan butunlay öçiriladi.`, action: 'Öçiriş', danger: true });
    if (!ok) return;
    try {
      await api(`/elonlar/${it.id}`, { method: 'DELETE' });
      toast('Öçirildi');
      setViewing(null);
      refresh();
    } catch (e) { toast(e.message, 'err'); }
  };

  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / SIZE));
  const from = total ? (page - 1) * SIZE + 1 : 0;
  const to = Math.min(total, page * SIZE);
  const filtered = Boolean(dq || degree || status);
  const byViews = sort === 'views';

  // Sana bo'yicha guruhlar. Ko'rishlar bo'yicha saralanganda bitta ro'yxat
  const groups = byViews && data?.items?.length ? [{ date: 'views', items: data.items }] : [];
  for (const it of byViews ? [] : data?.items ?? []) {
    const last = groups.at(-1);
    if (last?.date === it.date) last.items.push(it); else groups.push({ date: it.date, items: [it] });
  }

  return (
    <div className="hm">
      <PageHead title="Himoya e’lonlari" desc="Dissertatsiya himoyasi haqidagi e’lonlar: qöşiş, tahrirlaş va öçiriş">
        <a className="a-btn a-btn--ghost" href="/himoya-elonlari" target="_blank" rel="noopener noreferrer"><Icon name="external" />Saytda köriş</a>
        <button type="button" className="a-btn" onClick={() => setEditing({})}><Icon name="plus" />Yangi e’lon</button>
      </PageHead>

      <div className="hm-lists" role="tablist" aria-label="Röyxatlar">
        {LISTS.map((l) => (
          <button key={l.value} type="button" role="tab" aria-selected={list === l.value} className={`hm-list${list === l.value ? ' is-active' : ''}`} onClick={() => { reset(setList)(l.value); setDegree(''); setStatus(''); setSort('date'); }}>
            <span className="hm-list__ic"><Icon name={l.icon} /></span>
            <span className="hm-list__text"><b>{l.label}</b><small>{l.desc}</small></span>
            <span className="hm-list__count">{allStats ? num(allStats[l.value]?.total) : '…'}</span>
          </button>
        ))}
      </div>

      <Overview stats={stats} degree={degree} status={status} sort={sort} onDegree={reset(setDegree)} onStatus={reset(setStatus)} onSort={reset(setSort)} />

      <section className={`hm-panel${loading && data ? ' is-loading' : ''}`} ref={topRef}>
        <div className="hm-panel__progress" aria-hidden="true" />
        <div className="hm-toolbar">
          <label className="hm-search">
            <Icon name="search" />
            <input ref={searchRef} type="search" value={q} onChange={(e) => reset(setQ)(e.target.value)} placeholder="F.I.Ş., mavzu, şifr yoki kengaş böyiça qidiriş" aria-label="Qidiriş" />
            {q ? <button type="button" onClick={() => reset(setQ)('')} aria-label="Tozalaş"><Icon name="close" /></button> : <kbd>/</kbd>}
          </label>
          <div className="hm-seg" role="radiogroup" aria-label="Ilmiy daraja">
            {DEGREES.map((d) => (
              <button key={d.value} type="button" role="radio" aria-checked={degree === d.value} className={degree === d.value ? 'is-active' : ''} onClick={() => reset(setDegree)(d.value)}>{d.label}</button>
            ))}
          </div>
          <select className="hm-select" value={status} onChange={(e) => reset(setStatus)(e.target.value)} aria-label="Holat">
            {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <select className="hm-select" value={sort} onChange={(e) => reset(setSort)(e.target.value)} aria-label="Saralaş">
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        <div className="hm-summary">
          <span>{total ? <><b>{num(from)}–{num(to)}</b> / {num(total)} ta e’lon</> : 'E’lon topilmadi'}</span>
          {filtered && <button type="button" onClick={() => { setQ(''); setDegree(''); setStatus(''); setPage(1); }}><Icon name="close" />Filtrlarni tozalaş</button>}
        </div>

        <LoadState loading={loading} error={error} onRetry={reload} empty={!data?.items?.length} emptyText={filtered ? 'Bu filtr böyiça e’lon topilmadi. Boşqaça yozib köring yoki filtrlarni tozalang.' : 'Hali e’lon yöq'}>
          <div className="hm-groups">
            {groups.map((g) => (
              <section key={g.date} className="hm-group">
                {byViews
                  ? <h3 className="hm-group__head"><Icon name="eye" />Köp körilganlar<em>{g.items.length}</em></h3>
                  : <h3 className="hm-group__head"><Icon name="calendar" />{dayLabel(g.date)}<em>{g.items.length}</em></h3>}
                <ul>
                  {g.items.map((it) => (
                    <li key={it.id} className={`hm-row${viewing === it.id ? ' is-open' : ''}`}>
                      <button type="button" className="hm-row__main" onClick={() => setViewing(it.id)}>
                        <DegreeTag degree={it.degree} />
                        <span className="hm-row__text">
                          <b className={it.person ? '' : 'a-clamp'}>{it.person || it.title}</b>
                          {it.topic && <span className="hm-row__topic a-clamp">{it.topic}</span>}
                          <span className="hm-row__meta">
                            {it.code && <span className="hm-chip"><Icon name="code" />{it.code}</span>}
                            <span>№{it.id}</span>
                            {byViews && <span>{dayLabel(it.date)}</span>}
                            <span className={`hm-chip hm-chip--views${it.views ? '' : ' is-zero'}`} title={viewsTip(it)}>
                              <Icon name="eye" /><span className="a-sr">Körişlar: </span>{num(it.views)}
                              {it.viewsWeek > 0 && <i>+{num(it.viewsWeek)}</i>}
                            </span>
                            {it.status === 'draft' && <StatusBadge status="draft" />}
                            {/* Paneldan qo'shilganlar 1 000 000 dan boshlanadi (lib/archive.js, FIRST_OWN_ID) */}
                            {it.id >= 1000000
                              ? <span className="hm-chip hm-chip--new"><Icon name="plus" />paneldan qöşilgan</span>
                              : it.edited_at && <span className="hm-chip hm-chip--edit"><Icon name="edit" />tahrirlangan</span>}
                          </span>
                        </span>
                      </button>
                      <div className="hm-row__tools">
                        <a className="a-iconbtn" href={`/himoya-elonlari/${it.id}`} target="_blank" rel="noopener noreferrer" aria-label={`№${it.id}: saytda köriş`} title="Saytda köriş"><Icon name="external" /></a>
                        <button type="button" className="a-iconbtn" onClick={() => setEditing(it)} aria-label={`№${it.id}: tahrirlaş`} title="Tahrirlaş"><Icon name="edit" /></button>
                        <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => remove(it)} aria-label={`№${it.id}: öçiriş`} title="Öçiriş"><Icon name="trash" /></button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <PageJump page={page} pages={pages} onChange={goPage} />
        </LoadState>
      </section>

      {viewing && !editing && (
        <Drawer
          id={viewing}
          onClose={() => setViewing(null)}
          onEdit={() => setEditing({ id: viewing })}
          onRemove={() => {
            const it = data?.items?.find((x) => x.id === viewing) ?? { id: viewing, title: `№${viewing}` };
            remove(it);
          }}
        />
      )}
      {editing && (
        <ElonForm
          id={editing.id}
          list={list}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); refresh(); }}
        />
      )}
    </div>
  );
}
