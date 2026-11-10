'use client';

import { useEffect, useMemo, useState } from 'react';
import { FileArchive, FileSpreadsheet, FileText, FileType, HardDrive, Music, PenLine } from 'lucide-react';
import PageJump from '@/components/PageJump';
import { useAdmin } from '@/components/AdminShell';
import { JsonValue } from '@/components/JsonForm';
import { Field, Icon, LoadState, Modal, PageHead, SaveButton, api, useDebounced, useFeedback, useLoad } from '@/components/ui';
import { fmtDate, fmtSize } from '@/lib/format';
import './arxiv.css';

const SIZE = 15;
const FILE_SIZE = 24;
const MONTHS = ['yan', 'fev', 'mar', 'apr', 'may', 'iyn', 'iyl', 'avg', 'sen', 'okt', 'noy', 'dek'];
const num = (n) => (n ?? 0).toLocaleString('ru-RU').replace(/\s/g, ' ');

function DateTile({ iso }) {
  const m = String(iso ?? '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return <span className="ar-date ar-date--none" aria-label="Sana yöq">—</span>;
  return (
    <span className="ar-date" title={fmtDate(iso)}>
      <b>{Number(m[3])}</b>
      <small>{MONTHS[Number(m[2]) - 1]}</small>
      <em>{m[1]}</em>
    </span>
  );
}

/* ---------- Material tahriri ---------- */
function MaterialForm({ id, onClose, onSaved }) {
  const { toast } = useFeedback();
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    api(`/materiallar/${id}`).then(setForm).catch((e) => setLoadError(e.message));
  }, [id]);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: false }));
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api(`/materiallar/${id}`, { method: 'PUT', body: form });
      toast('Saqlandi');
      onSaved();
    } catch (err) {
      setErrors(err.fields ?? {});
      toast(err.message, 'err');
      setSaving(false);
    }
  };

  return (
    <Modal title="Materialni tahrirlaş" onClose={onClose} size="lg">
      {!form ? <LoadState loading={!loadError} error={loadError} /> : (
        <form className="a-stack ar-form" onSubmit={save} noValidate>
          <div className="ar-form__head">
            <span className="ar-form__id">№{form.id}</span>
            <a className="ar-form__link" href={`/material/${form.id}`} target="_blank" rel="noopener noreferrer"><Icon name="external" />Saytda köriş</a>
          </div>
          <Field label="Sarlavha" required error={errors.title}><textarea rows={2} value={form.title} onChange={set('title')} /></Field>
          <div className="a-grid">
            <Field label="Sana" error={errors.date}><input type="date" value={form.date} onChange={set('date')} /></Field>
            <div className="a-field">
              <span className="ar-form__label">Holat</span>
              <div className="ar-seg" role="radiogroup" aria-label="Holat">
                {[['published', 'E’lon qilingan', 'done'], ['draft', 'Qoralama', 'draft']].map(([v, l, ic]) => (
                  <button key={v} type="button" role="radio" aria-checked={form.status === v} className={`ar-seg__btn ar-seg__btn--${v}${form.status === v ? ' is-on' : ''}`} onClick={() => setForm((f) => ({ ...f, status: v }))}>
                    <Icon name={ic} />{l}
                  </button>
                ))}
              </div>
              <small>{form.status === 'draft' ? 'Saytda körinmaydi' : 'Saytda hamma köradi'}</small>
            </div>
          </div>
          <div className="ar-form__blocks">
            <h3><Icon name="list" />Matn bloklari</h3>
            <JsonValue value={form.blocks} onChange={(blocks) => setForm((f) => ({ ...f, blocks }))} />
          </div>
          <div className="a-modal__foot">
            <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qiliş</button>
            <SaveButton saving={saving} />
          </div>
        </form>
      )}
    </Modal>
  );
}

/* ---------- Materiallar ---------- */
function Materials() {
  const { toast, confirm } = useFeedback();
  const [q, setQ] = useState('');
  const [list, setList] = useState('');
  const [status, setStatus] = useState('');
  const [year, setYear] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [allLists, setAllLists] = useState(false);
  const dq = useDebounced(q);
  const params = new URLSearchParams({ page, size: SIZE, ...(dq && { q: dq }), ...(list !== '' && { list }), ...(status && { status }), ...(year && { year }) });
  const { data, loading, error, reload } = useLoad(`/materiallar?${params}`);
  const f = data?.facets;
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / SIZE));

  const reset = (fn) => (v) => { fn(v); setPage(1); };
  const filtered = Boolean(dq || list !== '' || status || year);
  const clearAll = () => { setQ(''); setList(''); setStatus(''); setYear(''); setPage(1); };

  const years = useMemo(() => [...(f?.years ?? [])].reverse(), [f]);
  const maxYear = Math.max(1, ...years.map((y) => y.count));
  const lists = f?.lists ?? [];
  const shownLists = allLists ? lists : lists.slice(0, 8);
  const listName = lists.find((l) => String(l.list) === list)?.title;

  const remove = async (it) => {
    const ok = await confirm({ title: 'Materialni öçiriş', text: `“${it.title.slice(0, 120)}” saytdan butunlay öçiriladi. Unga olib boruvçi havolalar işlamay qoladi.`, action: 'Öçiriş', danger: true });
    if (!ok) return;
    try {
      await api(`/materiallar/${it.id}`, { method: 'DELETE' });
      toast('Öçirildi');
      reload();
    } catch (e) { toast(e.message, 'err'); }
  };

  if (!data && (loading || error)) return <section className="a-card"><LoadState loading={loading} error={error} onRetry={reload} /></section>;

  return (
    <>
      <div className="ar-overview">
        <div className="ar-hero">
          <div className="ar-hero__text">
            <span>Arxivdagi materiallar</span>
            <b>{num(f?.total)}</b>
            <small><i>{years.length} yil</i> · {lists.length} bölim</small>
          </div>
          <div className="ar-hero__plot">
            <div className="ar-hero__bars">
              {years.map((y, i) => (
                <button key={y.year} type="button" className={`ar-hero__col${year === y.year ? ' is-on' : ''}${year && year !== y.year ? ' is-dim' : ''}`} data-tip={`${y.year}: ${y.count} ta`} onClick={() => reset(setYear)(year === y.year ? '' : y.year)} aria-label={`${y.year} yil, ${y.count} ta material`} aria-pressed={year === y.year}>
                  <i style={{ height: `${Math.max(6, (y.count / maxYear) * 100)}%`, animationDelay: `${i * 30}ms` }} />
                </button>
              ))}
            </div>
            <div className="ar-hero__axis"><span>{years[0]?.year}</span><span>Yilni tanlaş uçun bosing</span><span>{years.at(-1)?.year}</span></div>
          </div>
        </div>
        {[
          { key: 'published', label: 'E’lon qilingan', icon: <Icon name="done" />, value: f?.published, hint: 'Saytda körinadi' },
          { key: 'draft', label: 'Qoralama', icon: <Icon name="draft" />, value: f?.draft, hint: 'Saytdan yaşirilgan' },
          { key: 'edited', label: 'Tahrirlangan', icon: <PenLine size={16} strokeWidth={2} aria-hidden="true" />, value: f?.edited, hint: 'Import ustidan yozmaydi' },
        ].map((k) => (
          <button key={k.key} type="button" className={`ar-kpi ar-kpi--${k.key}${status === k.key ? ' is-on' : ''}`} onClick={() => reset(setStatus)(status === k.key ? '' : k.key)} aria-pressed={status === k.key}>
            <span className="ar-kpi__head"><span className="ar-kpi__ic">{k.icon}</span>{k.label}</span>
            <b>{num(k.value)}</b>
            <small>{k.hint}</small>
            <span className="ar-kpi__bar"><i style={{ width: `${f?.total ? ((k.value ?? 0) / f.total) * 100 : 0}%` }} /></span>
          </button>
        ))}
      </div>

      <div className="ar-layout">
        <aside className="ar-side" aria-label="Bölimlar">
          <div className="ar-side__title">Bölimlar</div>
          <button type="button" className={`ar-sec${list === '' ? ' is-on' : ''}`} onClick={() => reset(setList)('')}>
            <span className="ar-sec__name">Barça bölimlar</span><span className="ar-sec__n">{num(f?.total)}</span>
          </button>
          {shownLists.map((l) => (
            <button key={l.list} type="button" className={`ar-sec${list === String(l.list) ? ' is-on' : ''}`} onClick={() => reset(setList)(list === String(l.list) ? '' : String(l.list))} title={l.title}>
              <span className="ar-sec__name">{l.title}</span>
              <span className="ar-sec__n">{l.count}</span>
              <span className="ar-sec__fill" style={{ width: `${(l.count / (lists[0]?.count || 1)) * 100}%` }} />
            </button>
          ))}
          {lists.length > 8 && (
            <button type="button" className="ar-side__more" onClick={() => setAllLists((v) => !v)}>
              <Icon name={allLists ? 'caretUp' : 'caretDown'} />{allLists ? 'Qisqartiriş' : `Yana ${lists.length - 8} ta bölim`}
            </button>
          )}
        </aside>

        <section className="ar-main">
          <div className="ar-toolbar">
            <label className="ar-search">
              <Icon name="search" />
              <input type="search" value={q} onChange={(e) => reset(setQ)(e.target.value)} placeholder="Sarlavha böyiça qidiriş" aria-label="Sarlavha böyiça qidiriş" />
              {loading && <Icon name="spin" spin className="ar-search__spin" />}
            </label>
            <select className="ar-select" value={year} onChange={(e) => reset(setYear)(e.target.value)} aria-label="Yil">
              <option value="">Barça yillar</option>
              {(f?.years ?? []).map((y) => <option key={y.year} value={y.year}>{y.year} ({y.count})</option>)}
            </select>
            <span className="ar-count"><b>{num(data?.total)}</b> ta topildi</span>
          </div>

          {filtered && (
            <div className="ar-active">
              {listName && <button type="button" className="ar-pill" onClick={() => reset(setList)('')}>{listName}<Icon name="close" /></button>}
              {status && <button type="button" className="ar-pill" onClick={() => reset(setStatus)('')}>{{ published: 'E’lon qilingan', draft: 'Qoralama', edited: 'Tahrirlangan' }[status]}<Icon name="close" /></button>}
              {year && <button type="button" className="ar-pill" onClick={() => reset(setYear)('')}>{year} yil<Icon name="close" /></button>}
              {dq && <button type="button" className="ar-pill" onClick={() => reset(setQ)('')}>“{dq}”<Icon name="close" /></button>}
              <button type="button" className="ar-clear" onClick={clearAll}>Hammasini tozalaş</button>
            </div>
          )}

          <div className={`ar-list${loading ? ' is-loading' : ''}`}>
            {data?.items?.length ? data.items.map((it, i) => (
              <article key={it.id} className={`ar-row${it.status === 'draft' ? ' is-draft' : ''}`} style={{ '--i': i }}>
                <DateTile iso={it.date} />
                <div className="ar-row__body">
                  <button type="button" className="ar-row__title" onClick={() => setEditing(it.id)}>{it.title}</button>
                  <div className="ar-row__meta">
                    <button type="button" className="ar-tag" onClick={() => reset(setList)(String(it.list ?? 0))} title="Şu bölimni körsatiş">{it.list_name}</button>
                    <span className="ar-id">№{it.id}</span>
                    {it.status === 'draft' && <span className="ar-flag ar-flag--draft"><Icon name="eyeOff" />Qoralama</span>}
                    {it.edited_at && <span className="ar-flag ar-flag--edited"><PenLine size={12} strokeWidth={2.2} aria-hidden="true" />Tahrirlangan</span>}
                  </div>
                </div>
                <div className="ar-row__actions">
                  <a className="a-iconbtn" href={`/material/${it.id}`} target="_blank" rel="noopener noreferrer" aria-label="Saytda köriş" title="Saytda köriş"><Icon name="external" /></a>
                  <button type="button" className="a-iconbtn" onClick={() => setEditing(it.id)} aria-label="Tahrirlaş" title="Tahrirlaş"><Icon name="edit" /></button>
                  <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => remove(it)} aria-label="Öçiriş" title="Öçiriş"><Icon name="trash" /></button>
                </div>
              </article>
            )) : (
              <div className="ar-empty">
                <FileArchive size={36} strokeWidth={1.5} aria-hidden="true" />
                <b>Heç narsa topilmadi</b>
                <small>Qidiruv sözini yoki filtrlarni özgartirib köring</small>
                {filtered && <button type="button" className="a-btn a-btn--ghost" onClick={clearAll}>Filtrlarni tozalaş</button>}
              </div>
            )}
          </div>
          <div className="ar-pager"><PageJump page={page} pages={pages} onChange={setPage} /></div>
        </section>
      </div>
      {editing && <MaterialForm id={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}

/* ---------- Eski sayt fayllari ---------- */
const KIND_TABS = [
  { value: '', label: 'Hammasi', key: 'all', icon: <HardDrive size={17} strokeWidth={2} aria-hidden="true" /> },
  { value: 'image', label: 'Rasmlar', key: 'image', icon: <Icon name="image" /> },
  { value: 'pdf', label: 'PDF hujjatlar', key: 'pdf', icon: <FileText size={17} strokeWidth={2} aria-hidden="true" /> },
  { value: 'other', label: 'Boşqa', key: 'other', icon: <Icon name="file" /> },
];

function fileGlyph(f) {
  const ext = f.rel.split('.').pop().toLowerCase();
  if (f.type === 'application/pdf') return { tone: 'pdf', ext, G: FileText };
  if (/sheet|excel|csv/.test(f.type) || ['xls', 'xlsx', 'csv'].includes(ext)) return { tone: 'xls', ext, G: FileSpreadsheet };
  if (/word|document/.test(f.type) || ['doc', 'docx', 'rtf'].includes(ext)) return { tone: 'doc', ext, G: FileType };
  if (f.type.startsWith('audio/')) return { tone: 'audio', ext, G: Music };
  return { tone: 'other', ext, G: FileArchive };
}

function OldFiles() {
  const { toast, confirm } = useFeedback();
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('');
  const [sort, setSort] = useState('name');
  const [page, setPage] = useState(1);
  const dq = useDebounced(q);
  const { data, loading, error, reload } = useLoad(`/oak-files?${new URLSearchParams({ page, size: FILE_SIZE, sort, ...(dq && { q: dq }), ...(kind && { kind }) })}`);
  const f = data?.facets;
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / FILE_SIZE));

  const remove = async (file) => {
    const ok = await confirm({ title: 'Faylni öçiriş', text: `“${file.rel.split('/').pop()}” serverdan butunlay öçiriladi. Unga olib boruvçi havolalar işlamay qoladi.`, action: 'Öçiriş', danger: true });
    if (!ok) return;
    try {
      await api(`/oak-files?${new URLSearchParams({ rel: file.rel })}`, { method: 'DELETE' });
      toast('Öçirildi');
      reload();
    } catch (e) { toast(e.message, 'err'); }
  };

  const copy = async (file) => {
    try { await navigator.clipboard.writeText(new URL(file.url, window.location.origin).href); toast('Havola nusxalandi'); } catch { toast('Nusxalab bölmadi', 'err'); }
  };

  if (!data && (loading || error)) return <section className="a-card"><LoadState loading={loading} error={error} onRetry={reload} /></section>;

  return (
    <>
      <div className="ar-kinds">
        {KIND_TABS.map((k) => {
          const fc = f?.[k.key];
          const share = f?.all.size ? (fc?.size ?? 0) / f.all.size : 0;
          return (
            <button key={k.key} type="button" className={`ar-kind ar-kind--${k.key}${kind === k.value ? ' is-on' : ''}`} onClick={() => { setKind(k.value); setPage(1); }} aria-pressed={kind === k.value}>
              <span className="ar-kind__ic">{k.icon}</span>
              <span className="ar-kind__text">
                <small>{k.label}</small>
                <b>{num(fc?.count)}</b>
                <em>{fmtSize(fc?.size ?? 0)}{k.key !== 'all' && <> · {Math.round(share * 100)}%</>}</em>
              </span>
              {k.key !== 'all' && <span className="ar-kind__bar"><i style={{ width: `${share * 100}%` }} /></span>}
            </button>
          );
        })}
      </div>

      <section className="ar-main ar-main--files">
        <div className="ar-toolbar">
          <label className="ar-search">
            <Icon name="search" />
            <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Fayl nomi yoki papka böyiça qidiriş" aria-label="Fayl nomi böyiça qidiriş" />
            {loading && <Icon name="spin" spin className="ar-search__spin" />}
          </label>
          <div className="ar-seg ar-seg--sm" role="radiogroup" aria-label="Saralaş">
            {[['name', 'Nomi'], ['size', 'Hajmi']].map(([v, l]) => (
              <button key={v} type="button" role="radio" aria-checked={sort === v} className={`ar-seg__btn${sort === v ? ' is-on' : ''}`} onClick={() => { setSort(v); setPage(1); }}>{l}</button>
            ))}
          </div>
          <span className="ar-count"><b>{num(data?.total)}</b> ta fayl</span>
        </div>

        <div className={`ar-files${loading ? ' is-loading' : ''}`}>
          {data?.items?.length ? data.items.map((file, i) => {
            const name = file.rel.split('/').pop();
            const dir = file.rel.split('/').slice(0, -1).join('/');
            const isImg = file.type.startsWith('image/');
            const g = fileGlyph(file);
            return (
              <article key={file.rel} className="ar-file" style={{ '--i': i }}>
                <a className={`ar-file__thumb${isImg ? '' : ` ar-file__thumb--${g.tone}`}`} href={file.url} target="_blank" rel="noopener noreferrer" aria-label={`${name} ni oçiş`}>
                  {isImg
                    ? <img src={file.url} alt="" loading="lazy" decoding="async" />
                    : <><g.G size={34} strokeWidth={1.6} aria-hidden="true" /><span className="ar-file__ext">{g.ext}</span></>}
                  {file.size > 5 * 1048576 && <span className="ar-file__big">Katta</span>}
                </a>
                <div className="ar-file__body">
                  <b title={name}>{name}</b>
                  <small title={dir}><Icon name="files" />{dir || '/'}</small>
                </div>
                <div className="ar-file__foot">
                  <span className="ar-file__size">{fmtSize(file.size)}</span>
                  <div className="ar-file__actions">
                    <button type="button" className="a-iconbtn" onClick={() => copy(file)} aria-label="Havolani nusxalaş" title="Havolani nusxalaş"><Icon name="copy" /></button>
                    <a className="a-iconbtn" href={file.url} target="_blank" rel="noopener noreferrer" aria-label="Oçiş" title="Oçiş"><Icon name="external" /></a>
                    <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => remove(file)} aria-label="Öçiriş" title="Öçiriş"><Icon name="trash" /></button>
                  </div>
                </div>
              </article>
            );
          }) : (
            <div className="ar-empty">
              <Icon name="files" />
              <b>Fayl topilmadi</b>
              <small>Boşqa nom bilan qidirib köring</small>
            </div>
          )}
        </div>
        <div className="ar-pager"><PageJump page={page} pages={pages} onChange={setPage} /></div>
      </section>
    </>
  );
}

export default function ArxivPage() {
  const { can } = useAdmin();
  const [tab, setTab] = useState('materials');
  const tabs = [
    { value: 'materials', label: 'Materiallar', desc: 'Eski saytdagi yozuvlar', icon: <Icon name="pages" /> },
    ...(can('files') ? [{ value: 'files', label: 'Eski sayt fayllari', desc: 'Rasmlar, PDF va hujjatlar', icon: <Icon name="files" /> }] : []),
  ];
  return (
    <div className="ar">
      <PageHead title="Eski sayt arxivi" desc="Eski saytdan köçirilgan materiallar va fayllar. Bu yerda öçirilgan yozuv qayta paydo bölmaydi" />
      {tabs.length > 1 && (
        <div className="ar-tabs" role="tablist" aria-label="Bölimlar">
          {tabs.map((t) => (
            <button key={t.value} type="button" role="tab" aria-selected={tab === t.value} className={`ar-tab${tab === t.value ? ' is-on' : ''}`} onClick={() => setTab(t.value)}>
              <span className="ar-tab__ic">{t.icon}</span>
              <span className="ar-tab__text"><b>{t.label}</b><small>{t.desc}</small></span>
            </button>
          ))}
        </div>
      )}
      {tab === 'materials' ? <Materials /> : <OldFiles />}
    </div>
  );
}
