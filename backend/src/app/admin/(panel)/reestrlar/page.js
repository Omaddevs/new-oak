'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Globe, GraduationCap } from 'lucide-react';
import PageJump from '@/components/PageJump';
import { Field, Icon, LoadState, Modal, PageHead, SaveButton, api, useDebounced, useFeedback, useLoad } from '@/components/ui';
import { decodeTableFile, parseTable } from '@/lib/table-text';
import './reestr.css';

const SIZE = 20;
const SERVICES = [
  { kind: 'degree', label: 'Ilmiy darajalar', desc: 'PhD va DSc beriş', Glyph: GraduationCap },
  { kind: 'rank', label: 'Ilmiy unvonlar', desc: 'Professor, dotsent, katta ilmiy xodim', Glyph: Award },
  { kind: 'nostrification', label: 'Nostrifikatsiya', desc: 'Xorijiy ilmiy darajani tan oliş', Glyph: Globe },
];
const STAGES = [
  { n: 1, label: 'Körib çiqilmoqda', tone: 'info', icon: 'progress' },
  { n: 2, label: 'Töxtatilgan', tone: 'warn', icon: 'clock' },
  { n: 3, label: 'Rad etilgan', tone: 'bad', icon: 'reject' },
  { n: 4, label: 'Tasdiqlangan', tone: 'good', icon: 'done' },
];
// Barcha reestrlarda ustunlar bir xil: Т/р, Ф.И.Ш., tur, fan tarmog'i, sana
const COL = { no: 0, name: 1, type: 2, field: 3, date: 4 };
const FILTER_COLS = [COL.type, COL.field, COL.date];
const TYPE_TONES = { phd: 'blue', dsc: 'violet', 'falsafa doktori (phd)': 'blue', 'fan doktori': 'violet', professor: 'amber', dotsent: 'teal', 'katta ilmiy xodim': 'green' };

const num = (n) => (n ?? 0).toLocaleString('ru-RU').replace(/ /g, ' ');
const toneOf = (v) => TYPE_TONES[(v ?? '').trim().toLowerCase()] ?? 'grey';
const initials = (name) => (name ?? '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const todayDot = () => { const d = new Date(); return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`; };
// Faqat ko'rinish: KATTA HARFLI ism "Ortiqboyev Jahongir O’g’li" bo'lib chiqadi, bazadagi qiymat o'zgarmaydi
const pretty = (s) => (s && s === s.toUpperCase() && /[A-ZА-Я]/.test(s) ? s.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()) : s);

/* ---------- Qator formasi ---------- */
function RowForm({ columns, row, stats, onClose, onSave }) {
  const [cells, setCells] = useState(row?.cells ?? columns.map(() => ''));
  const [saving, setSaving] = useState(false);
  const setCell = (i, v) => setCells((x) => x.map((c, n) => (n === i ? v : c)));
  const suggest = { [COL.type]: stats?.types ?? [], [COL.field]: stats?.fields ?? [] };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    if (!(await onSave(cells))) setSaving(false);
  };

  return (
    <Modal title={row ? 'Qatorni tahrirlaş' : 'Yangi qator'} onClose={onClose}>
      <form className="rg-form" onSubmit={save} noValidate>
        {columns.map((c, i) => {
          const label = c || `${i + 1}-ustun`;
          const list = suggest[i];
          return (
            <div key={label + i} className={`rg-form__field${i === COL.name ? ' is-wide' : ''}`}>
              <Field label={label} hint={i === COL.no ? 'Saytdagi tartib raqami' : list?.length ? 'Röyxatdan tanlang yoki yangisini yozing' : undefined}>
                <input value={cells[i]} onChange={(e) => setCell(i, e.target.value)} list={list?.length ? `rg-list-${i}` : undefined} autoFocus={i === COL.name} inputMode={i === COL.no ? 'numeric' : undefined} placeholder={i === columns.length - 1 ? 'kk.oo.yyyy' : undefined} />
              </Field>
              {list?.length > 0 && (
                <>
                  <datalist id={`rg-list-${i}`}>{list.map((s) => <option key={s.v} value={s.v} />)}</datalist>
                  {i === COL.type && (
                    <div className="rg-form__chips">
                      {list.slice(0, 6).map((s) => (
                        <button key={s.v} type="button" className={`rg-type rg-type--${toneOf(s.v)}${cells[i] === s.v ? ' is-on' : ''}`} onClick={() => setCell(i, s.v)}>{s.v}</button>
                      ))}
                    </div>
                  )}
                </>
              )}
              {i === columns.length - 1 && i > COL.field && (
                <button type="button" className="rg-form__today" onClick={() => setCell(i, todayDot())}><Icon name="calendar" />Bugun</button>
              )}
            </div>
          );
        })}
        <div className="a-modal__foot rg-form__foot">
          <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qiliş</button>
          <SaveButton saving={saving} />
        </div>
      </form>
    </Modal>
  );
}

/** Excel'dan nusxalab joylashtirish yoki CSV: avval ko'rib chiqiladi, keyin bitta tugma bilan bekor qilsa bo'ladi */
function BulkForm({ reg, columns, onClose, onChanged }) {
  const { toast } = useFeedback();
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [saving, setSaving] = useState(false);
  const [over, setOver] = useState(false);
  const fileRef = useRef(null);
  const parsed = useMemo(() => parseTable(text, columns), [text, columns]);
  const ready = parsed.rows.length > 0 && parsed.bad.length === 0;

  const readFile = async (file) => {
    if (!file) return;
    if (/\.xlsx?$/i.test(file.name)) { toast('Excel faylni CSV sifatida saqlang yoki kataklarni nusxalab joylaştiring', 'err'); return; }
    if (file.size > 20 * 1024 * 1024) { toast('Fayl juda katta', 'err'); return; }
    setText(decodeTableFile(await file.arrayBuffer()));
  };
  const pickFile = (e) => { const f = e.target.files[0]; e.target.value = ''; readFile(f); };

  const send = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const r = await api('/reestrlar/bulk', { method: 'POST', body: { kind: reg.kind, n: reg.n, rows: parsed.rows } });
      setResult(r);
      onChanged();
    } catch (err) {
      toast(err.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  const undo = async () => {
    setSaving(true);
    try {
      const r = await api(`/reestrlar/bulk?batch=${result.batch}`, { method: 'DELETE' });
      toast(`Bekor qilindi: ${r.removed} ta qator öçirildi`);
      onChanged();
      onClose();
    } catch (err) {
      toast(err.message, 'err');
      setSaving(false);
    }
  };

  if (result) {
    return (
      <Modal title="Yuklandi" onClose={onClose} size="sm">
        <div className="rg-done">
          <span className="rg-done__ic"><Icon name="done" /></span>
          <b>{num(result.added)} ta qator qöşildi</b>
          {result.duplicates > 0 && <small>Takroriy, ötkazib yuborildi: {num(result.duplicates)} ta</small>}
          <div className="a-modal__foot">
            {result.added > 0 && <button type="button" className="a-btn a-btn--ghost" onClick={undo} disabled={saving}><Icon name="restore" />Bekor qiliş</button>}
            <button type="button" className="a-btn" onClick={onClose}>Yopiş</button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title="Köp qator qöşiş" onClose={onClose} size="lg">
      <form className="a-stack" onSubmit={send} noValidate>
        <div className="rg-bulk__cols">
          <span>Ustunlar tartibi:</span>
          {columns.map((c, i) => <em key={c || i}><i>{i + 1}</i>{c || `${i + 1}-ustun`}</em>)}
        </div>
        <div
          className={`rg-drop${over ? ' is-over' : ''}${text ? ' has-text' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); readFile(e.dataTransfer.files[0]); }}
        >
          <textarea rows={8} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} aria-label="Qatorlar" placeholder="Excel’da kataklarni belgilab nusxalang va şu yerga joylaştiring (Ctrl+V)" />
          {!text && (
            <div className="rg-drop__hint" aria-hidden="true">
              <Icon name="upload" />
              <b>Joylaştiring yoki CSV faylni şu yerga taşlang</b>
              <small>Excel’dan nusxa · .csv · .tsv · .txt</small>
            </div>
          )}
        </div>
        <div className="rg-bulk__bar">
          <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => fileRef.current?.click()}><Icon name="file" />CSV faylni tanlaş</button>
          <input ref={fileRef} type="file" accept=".csv,.tsv,.txt,text/csv" onChange={pickFile} hidden />
          {text && <button type="button" className="a-btn a-btn--ghost a-btn--sm" onClick={() => setText('')}><Icon name="close" />Tozalaş</button>}
          {text.trim() && (
            <span className={`rg-bulk__state${parsed.bad.length ? ' is-bad' : ''}`} role="status">
              <Icon name={parsed.bad.length ? 'alert' : 'done'} />
              {num(parsed.rows.length)} ta qator{parsed.skippedHeader ? ' · sarlavha taşlab ketildi' : ''}{parsed.bad.length ? ` · ${parsed.bad.length} tasi mos emas` : ''}
            </span>
          )}
        </div>
        {parsed.bad.length > 0 && (
          <p className="rg-bulk__err"><Icon name="alert" />{columns.length} ta ustun kutilgan. Mos kelmagan qatorlar: {parsed.bad.slice(0, 15).join(', ')}{parsed.bad.length > 15 ? ` va yana ${parsed.bad.length - 15} ta` : ''}. Ularni tuzating.</p>
        )}
        {parsed.rows.length > 0 && (
          <div className="rg-preview">
            <table>
              <thead><tr>{columns.map((c, i) => <th key={c || i}>{c}</th>)}</tr></thead>
              <tbody>{parsed.rows.slice(0, 5).map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
            </table>
            {parsed.rows.length > 5 && <small>Dastlabki 5 tasi körsatilgan · jami {num(parsed.rows.length)}</small>}
          </div>
        )}
        <div className="a-modal__foot">
          <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qiliş</button>
          <SaveButton saving={saving} disabled={saving || !ready} icon="upload">{ready ? `${num(parsed.rows.length)} ta qatorni qöşiş` : 'Qöşiş'}</SaveButton>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- Tahlil paneli ---------- */
function Insights({ stats, columns, filters, onFilter }) {
  const [allFields, setAllFields] = useState(false);
  if (!stats) return <aside className="rg-side"><div className="rg-ghost" /><div className="rg-ghost" /></aside>;
  const maxType = Math.max(1, ...stats.types.map((t) => t.c));
  const fields = allFields ? stats.fields : stats.fields.slice(0, 8);
  const maxField = Math.max(1, ...stats.fields.map((t) => t.c));
  const Item = ({ col, v, c, max, tone }) => {
    const on = filters[col] === v;
    return (
      <li>
        <button type="button" className={`rg-bar${on ? ' is-on' : ''}`} onClick={() => onFilter(col, on ? '' : v)} aria-pressed={on}>
          <span className="rg-bar__top"><span className="rg-bar__label">{tone && <i className={`rg-dot rg-dot--${tone}`} />}{v}</span><b>{num(c)}</b></span>
          <span className="rg-bar__track"><i className={tone ? `rg-fill--${tone}` : ''} style={{ width: `${Math.max(2, (c / max) * 100)}%` }} /></span>
        </button>
      </li>
    );
  };
  return (
    <aside className="rg-side">
      {stats.latest && (
        <button type="button" className={`rg-latest${filters[COL.date] === stats.latest.date ? ' is-on' : ''}`} onClick={() => onFilter(COL.date, filters[COL.date] === stats.latest.date ? '' : stats.latest.date)}>
          <span className="rg-latest__ic"><Icon name="calendar" /></span>
          <span className="rg-latest__text">
            <small>Sönggi yangilaniş</small>
            <b>{stats.latest.date}</b>
            <em>{num(stats.latest.count)} ta qator · köriş</em>
          </span>
        </button>
      )}
      {stats.types.length > 0 && (
        <section className="rg-card">
          <h3>{pretty(columns[COL.type]) || 'Turi'}</h3>
          <ul className="rg-bars">{stats.types.map((t) => <Item key={t.v} col={COL.type} v={t.v} c={t.c} max={maxType} tone={toneOf(t.v)} />)}</ul>
        </section>
      )}
      {stats.fields.length > 0 && (
        <section className="rg-card">
          <h3>{pretty(columns[COL.field]) || 'Fan tarmoği'} <em>{stats.fields.length}</em></h3>
          <ul className="rg-bars">{fields.map((t) => <Item key={t.v} col={COL.field} v={t.v} c={t.c} max={maxField} />)}</ul>
          {stats.fields.length > 8 && (
            <button type="button" className="rg-more" onClick={() => setAllFields((v) => !v)}>
              <Icon name={allFields ? 'caretUp' : 'caretDown'} />{allFields ? 'Kamroq' : `Yana ${stats.fields.length - 8} ta`}
            </button>
          )}
        </section>
      )}
    </aside>
  );
}

/* ---------- Sahifa ---------- */
export default function ReestrlarPage() {
  const { toast, confirm } = useFeedback();
  const { data: cat, loading: catLoading, error: catError, reload: catReload } = useLoad('/reestrlar');
  const [sel, setSel] = useState(null); // { kind, n }
  const [q, setQ] = useState('');
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [bulk, setBulk] = useState(false);
  const searchRef = useRef(null);
  const topRef = useRef(null);
  const dq = useDebounced(q);

  const catalog = cat?.catalog ?? [];
  const reg = catalog.find((r) => r.kind === sel?.kind && r.n === sel?.n) ?? catalog.find((r) => r.rows > 0) ?? catalog[0];
  const params = reg && new URLSearchParams({ kind: reg.kind, n: reg.n, page, size: SIZE, ...(dq && { q: dq }) });
  FILTER_COLS.forEach((c) => { if (filters[c]) params?.set(`c${c}`, filters[c]); });
  const { data, loading, error, reload } = useLoad(reg ? `/reestrlar?${params}` : null);
  const statsLoad = useLoad(reg ? `/reestrlar?kind=${reg.kind}&n=${reg.n}&size=1&stats=1` : null);
  const stats = statsLoad.data?.stats;
  const columns = data?.columns ?? statsLoad.data?.columns ?? [];
  const regular = columns.length === 5;

  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || /input|textarea|select/i.test(document.activeElement?.tagName ?? '') || document.querySelector('.a-modal')) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const choose = (kind, n) => { setSel({ kind, n }); setPage(1); setQ(''); setFilters({}); };
  const setFilter = (col, v) => { setFilters((f) => ({ ...f, [col]: v })); setPage(1); };
  const clearAll = () => { setQ(''); setFilters({}); setPage(1); };
  const refresh = () => { reload(); statsLoad.reload(); catReload(); };
  const goPage = (n) => { setPage(n); topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  const save = async (cells) => {
    try {
      if (editing?.id) await api(`/reestrlar/${editing.id}`, { method: 'PUT', body: { cells } });
      else await api('/reestrlar', { method: 'POST', body: { kind: reg.kind, n: reg.n, cells } });
      toast('Saqlandi');
      setEditing(null);
      refresh();
      return true;
    } catch (err) {
      toast(err.message, 'err');
      return false;
    }
  };

  const remove = async (row) => {
    const ok = await confirm({ title: 'Qatorni öçiriş', text: `“${row.cells.join(' · ').slice(0, 160)}” reestrdan öçiriladi.`, action: 'Öçiriş', danger: true });
    if (!ok) return;
    try {
      await api(`/reestrlar/${row.id}`, { method: 'DELETE' });
      toast('Öçirildi');
      refresh();
    } catch (e) { toast(e.message, 'err'); }
  };

  const countOf = (kind, n) => catalog.find((r) => r.kind === kind && r.n === n)?.rows ?? 0;
  const service = SERVICES.find((s) => s.kind === reg?.kind);
  const stage = STAGES.find((s) => s.n === reg?.n);
  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / SIZE));
  const from = total ? (Math.min(page, pages) - 1) * SIZE + 1 : 0;
  const to = Math.min(total, from + SIZE - 1);
  const active = FILTER_COLS.filter((c) => filters[c]);
  const filtered = Boolean(dq || active.length);

  return (
    <div className="rg">
      <PageHead title="Davlat xizmatlari reestrlari" desc="Ilmiy daraja, unvon va nostrifikatsiya reestrlari: qator qöşiş, tahrirlaş va öçiriş">
        <a className="a-btn a-btn--ghost" href="/davlat-xizmatlari-reestri" target="_blank" rel="noopener noreferrer"><Icon name="external" />Saytda köriş</a>
        {data && <button type="button" className="a-btn a-btn--ghost" onClick={() => setBulk(true)}><Icon name="upload" />Köp qator qöşiş</button>}
        {data && <button type="button" className="a-btn" onClick={() => setEditing({})}><Icon name="plus" />Yangi qator</button>}
      </PageHead>

      <LoadState loading={catLoading} error={catError} onRetry={catReload} empty={!catalog.length} emptyText="Reestrlar hali ko‘chirilmagan (npm run mirror -- --only=registers)">
        {/* Xizmatlar */}
        <div className="rg-services" role="tablist" aria-label="Xizmatlar">
          {SERVICES.map(({ kind, label, desc, Glyph }) => {
            const counts = STAGES.map((s) => countOf(kind, s.n));
            const sum = counts.reduce((a, b) => a + b, 0);
            const on = reg?.kind === kind;
            return (
              <button key={kind} type="button" role="tab" aria-selected={on} className={`rg-service${on ? ' is-active' : ''}`} onClick={() => choose(kind, reg?.kind === kind ? reg.n : 1)}>
                <span className="rg-service__head">
                  <span className="rg-service__ic"><Glyph size={20} strokeWidth={1.8} aria-hidden="true" /></span>
                  <span className="rg-service__text"><b>{label}</b><small>{desc}</small></span>
                </span>
                <span className="rg-service__num">{num(sum)}<small> ta yozuv</small></span>
                <span className="rg-stack" aria-hidden="true">
                  {STAGES.map((s, i) => counts[i] > 0 && <i key={s.n} className={`rg-fill--${s.tone}`} style={{ flexGrow: counts[i] }} />)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bosqichlar */}
        <div className="rg-stages" role="tablist" aria-label="Bosqiçlar">
          {STAGES.map((s, i) => {
            const on = reg?.n === s.n;
            return (
              <button key={s.n} type="button" role="tab" aria-selected={on} className={`rg-stage rg-stage--${s.tone}${on ? ' is-active' : ''}`} onClick={() => choose(reg.kind, s.n)}>
                <span className="rg-stage__ic"><Icon name={s.icon} /></span>
                <span className="rg-stage__text"><small>{i + 1}-bosqiç</small><b>{s.label}</b></span>
                <span className="rg-stage__num">{num(countOf(reg?.kind, s.n))}</span>
              </button>
            );
          })}
        </div>

        <div className="rg-layout">
          <section className={`rg-panel${loading && data ? ' is-loading' : ''}`} ref={topRef}>
            <div className="rg-panel__progress" aria-hidden="true" />
            <header className="rg-panel__head">
              <div>
                <h2>{service?.label} · <span className={`rg-tone--${stage?.tone}`}>{stage?.label}</span></h2>
                <small>{reg?.title}</small>
              </div>
            </header>
            <div className="rg-toolbar">
              <label className="rg-search">
                <Icon name="search" />
                <input ref={searchRef} type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="F.I.Ş., tur yoki fan tarmoği böyiça qidiriş" aria-label="Reestrdan qidiriş" />
                {q ? <button type="button" onClick={() => { setQ(''); setPage(1); }} aria-label="Tozalaş"><Icon name="close" /></button> : <kbd>/</kbd>}
              </label>
              {active.map((c) => (
                <button key={c} type="button" className="rg-filter" onClick={() => setFilter(c, '')} aria-label={`Filtrni olib taşlaş: ${filters[c]}`}>
                  <span>{pretty(columns[c])}:</span><b>{filters[c]}</b><Icon name="close" />
                </button>
              ))}
            </div>
            <div className="rg-summary">
              <span>{total ? <><b>{num(from)}–{num(to)}</b> / {num(total)} ta qator{filtered && reg ? ` (jami ${num(countOf(reg.kind, reg.n))})` : ''}</> : 'Qator topilmadi'}</span>
              {filtered && <button type="button" onClick={clearAll}><Icon name="close" />Filtrlarni tozalaş</button>}
            </div>

            <LoadState loading={loading} error={error} onRetry={reload} empty={!data?.rows?.length} emptyText={filtered ? 'Bu filtr böyiça qator topilmadi.' : 'Bu reestrda hali qator yöq. “Yangi qator” yoki “Köp qator qöşiş” tugmasini bosing.'}>
              <div className="rg-tablewrap">
                <table className={`rg-table${regular ? '' : ' is-plain'}`}>
                  <thead><tr>{columns.map((c, i) => <th key={c || i} className={`rg-c${i}`}>{c}</th>)}<th aria-label="Amallar" /></tr></thead>
                  <tbody>
                    {data?.rows.map((r) => (
                      <tr key={r.id}>
                        {r.cells.map((c, i) => {
                          if (!regular) return <td key={i}>{c}</td>;
                          if (i === COL.no) return <td key={i} className="rg-c0">{c}</td>;
                          if (i === COL.name) {
                            return (
                              <td key={i} className="rg-c1">
                                <button type="button" className="rg-person" onClick={() => setEditing(r)}>
                                  <span className={`rg-avatar rg-avatar--${toneOf(r.cells[COL.type])}`} aria-hidden="true">{initials(c)}</span>
                                  <b>{pretty(c)}</b>
                                </button>
                              </td>
                            );
                          }
                          if (i === COL.type) return <td key={i} className="rg-c2"><button type="button" className={`rg-type rg-type--${toneOf(c)}`} onClick={() => setFilter(COL.type, c)} title="Şu tur böyiça filtrlaş">{c}</button></td>;
                          if (i === COL.field) return <td key={i} className="rg-c3"><button type="button" className="rg-link" onClick={() => setFilter(COL.field, c)} title="Şu fan tarmoği böyiça filtrlaş">{c}</button></td>;
                          return <td key={i} className="rg-c4">{c}</td>;
                        })}
                        <td className="rg-actions">
                          <button type="button" className="a-iconbtn" onClick={() => setEditing(r)} aria-label="Tahrirlaş" title="Tahrirlaş"><Icon name="edit" /></button>
                          <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => remove(r)} aria-label="Öçiriş" title="Öçiriş"><Icon name="trash" /></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <PageJump page={Math.min(page, pages)} pages={pages} onChange={goPage} />
            </LoadState>
          </section>

          {regular && <Insights stats={stats} columns={columns} filters={filters} onFilter={setFilter} />}
        </div>
      </LoadState>

      {bulk && data && (
        <BulkForm reg={reg} columns={data.columns} onClose={() => setBulk(false)} onChanged={refresh} />
      )}
      {editing && data && (
        <RowForm columns={data.columns} row={editing.id ? editing : null} stats={stats} onClose={() => setEditing(null)} onSave={save} />
      )}
    </div>
  );
}
