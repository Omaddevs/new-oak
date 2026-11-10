'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Icon, Modal, PageHead, api, useDebounced, useFeedback, useLoad } from '@/components/ui';
import { fmtDateTime, fmtSize } from '@/lib/format';
import '../yangiliklar/news-list.css';
import './files.css';

const SIZE = 24;
const MAX = 50 * 1024 * 1024;
const VIEW_KEY = 'oak-files-view';
const ACCEPT = '.jpg,.jpeg,.png,.webp,.gif,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.mp4,.mp3';
const ALLOWED = new Set(ACCEPT.replace(/\./g, '').split(','));

const KINDS = {
  image: { label: 'Rasmlar', one: 'Rasm', icon: 'image', c: 'var(--k-image)' },
  document: { label: 'Hujjatlar', one: 'Hujjat', icon: 'file', c: 'var(--k-document)' },
  video: { label: 'Video', one: 'Video', icon: 'video', c: 'var(--k-video)' },
  audio: { label: 'Audio', one: 'Audio', icon: 'audio', c: 'var(--k-audio)' },
};
const SORTS = [
  { value: 'new', label: 'Avval yangilari' },
  { value: 'old', label: 'Avval eskilari' },
  { value: 'big', label: 'Avval kattalari' },
  { value: 'small', label: 'Avval kiçiklari' },
  { value: 'name', label: 'Nomi (A–Z)' },
];
const FORMATS = [['JPG', 'image'], ['PNG', 'image'], ['WEBP', 'image'], ['PDF', 'document'], ['DOCX', 'document'], ['XLSX', 'document'], ['PPTX', 'document'], ['MP4', 'video'], ['MP3', 'audio']];
const EXT_COLOR = { pdf: '#d6453d', doc: '#2b6cd4', docx: '#2b6cd4', xls: '#14895a', xlsx: '#14895a', ppt: '#d9622b', pptx: '#d9622b' };

const fmtNum = (n) => new Intl.NumberFormat('ru-RU').format(n ?? 0);
const extOf = (name) => (String(name).match(/\.([a-z0-9]{2,5})$/i)?.[1] ?? '').toLowerCase();
const kindOf = (f) => KINDS[f.kind] ?? KINDS.document;
const colorOf = (f) => EXT_COLOR[extOf(f.name)] ?? kindOf(f).c;
const fileKind = (name) => {
  const e = extOf(name);
  return ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(e) ? 'image' : e === 'mp4' ? 'video' : e === 'mp3' ? 'audio' : 'document';
};

/** Yuklash: fetch progress bermaydi, shuning uchun XHR */
function uploadFile(file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/admin/files');
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => {
      let data = null;
      try { data = JSON.parse(xhr.responseText); } catch { /* javob JSON emas */ }
      if (xhr.status === 401) { window.location.href = `/admin/login?next=${encodeURIComponent(window.location.pathname)}`; return; }
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else reject(new Error(data?.error ?? `Xatolik (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error('Server bilan boğlanib bölmadi'));
    const form = new FormData();
    form.append('file', file);
    xhr.send(form);
  });
}

function pageWindow(page, pages) {
  const set = new Set([1, pages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= pages));
  const out = [];
  [...set].sort((a, b) => a - b).forEach((p, i, arr) => {
    if (i && p - arr[i - 1] > 1) out.push(`gap${p}`);
    out.push(p);
  });
  return out;
}

function useCopy() {
  const { toast } = useFeedback();
  const [copied, setCopied] = useState(null);
  const copy = useCallback(async (f) => {
    const url = new URL(f.url, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(f.id);
      toast('Manzil nusxalandi');
      setTimeout(() => setCopied((c) => (c === f.id ? null : c)), 1500);
    } catch {
      toast(url);
    }
  }, [toast]);
  return [copied, copy];
}

/* ---------- Ko'rinishlar ---------- */
function Visual({ f, variant = 'card' }) {
  if (f.kind === 'image') return <img src={f.url} alt="" loading="lazy" />;
  const k = kindOf(f);
  if (variant === 'thumb') return <Icon name={k.icon} />;
  return <span className="fl-doc"><Icon name={k.icon} /><span>{extOf(f.name).toUpperCase() || k.one}</span></span>;
}

function Used({ f, short }) {
  return f.used?.length
    ? <span className="fl-used" title={`Ishlatilmoqda: ${f.used.join(', ')}`}><Icon name="done" />{short ? '' : 'Işlatilmoqda'}</span>
    : <span className="fl-used fl-used--no" title="Saytda hali işlatilmagan">{short ? '' : 'Işlatilmagan'}</span>;
}

function Card({ f, index, selected, onSelect, onOpen, onCopy, copied, onDelete }) {
  return (
    <article className={`fl-card${selected ? ' is-selected' : ''}`} style={{ '--c': colorOf(f), animationDelay: `${Math.min(index, 16) * 20}ms` }}>
      <label className="fl-card__check" title="Tanlaş">
        <input type="checkbox" className="nl-check" checked={selected} onChange={() => onSelect(f.id)} aria-label={`${f.name} ni tanlaş`} />
      </label>
      <span className="fl-card__quick">
        <button type="button" onClick={() => onCopy(f)} aria-label="Manzilni nusxalaş" title="Manzilni nusxalaş"><Icon name={copied ? 'check' : 'copy'} /></button>
        <a href={f.url} download={f.name} aria-label="Yuklab oliş" title="Yuklab oliş"><Icon name="download" /></a>
        <button type="button" className="is-danger" onClick={() => onDelete(f)} aria-label="Öçiriş" title="Öçiriş"><Icon name="trash" /></button>
      </span>
      <button type="button" className="fl-card__media" onClick={() => onOpen(f)} aria-label={`${f.name} ni köriş`}>
        <Visual f={f} />
        {f.kind === 'image' && <span className="fl-ext">{extOf(f.name).toUpperCase()}</span>}
      </button>
      <div className="fl-card__body">
        <button type="button" className="fl-card__name" onClick={() => onOpen(f)} title={f.name}>{f.name}</button>
        <span className="fl-card__meta">{fmtSize(f.size)} · {fmtDateTime(f.created_at).slice(0, 10)}<Used f={f} short /></span>
      </div>
    </article>
  );
}

function Table({ items, selected, toggleOne, toggleAll, onOpen, onCopy, copied, onDelete }) {
  const all = items.length > 0 && items.every((f) => selected.has(f.id));
  return (
    <div className="nl-tablewrap">
      <table className="fl-table">
        <thead>
          <tr>
            <th className="fl-col-check"><input type="checkbox" className="nl-check" checked={all} onChange={() => toggleAll(!all)} aria-label="Hammasini tanlaş" /></th>
            <th>Fayl</th>
            <th className="fl-hide">Hajmi</th>
            <th className="fl-hide">Yuklangan</th>
            <th className="fl-hide">Holati</th>
            <th><span className="a-sr">Amallar</span></th>
          </tr>
        </thead>
        <tbody>
          {items.map((f) => (
            <tr key={f.id} className={selected.has(f.id) ? 'is-selected' : ''}>
              <td className="fl-col-check"><input type="checkbox" className="nl-check" checked={selected.has(f.id)} onChange={() => toggleOne(f.id)} aria-label={`${f.name} ni tanlaş`} /></td>
              <td>
                <div className="fl-row">
                  <button type="button" className="fl-thumb" style={{ '--c': colorOf(f) }} onClick={() => onOpen(f)} aria-label={`${f.name} ni köriş`}><Visual f={f} variant="thumb" /></button>
                  <span className="fl-row__name">
                    <button type="button" onClick={() => onOpen(f)} title={f.name}>{f.name}</button>
                    <small>{kindOf(f).one} · {extOf(f.name).toUpperCase()}</small>
                  </span>
                </div>
              </td>
              <td className="fl-hide fl-nowrap">{fmtSize(f.size)}</td>
              <td className="fl-hide fl-nowrap">{fmtDateTime(f.created_at)}{f.created_by ? ` · ${f.created_by}` : ''}</td>
              <td className="fl-hide"><Used f={f} /></td>
              <td>
                <span className="fl-actions">
                  <button type="button" className="a-iconbtn" onClick={() => onCopy(f)} aria-label="Manzilni nusxalaş" title="Manzilni nusxalaş"><Icon name={copied === f.id ? 'check' : 'copy'} /></button>
                  <a className="a-iconbtn" href={f.url} download={f.name} aria-label="Yuklab oliş" title="Yuklab oliş"><Icon name="download" /></a>
                  <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => onDelete(f)} aria-label="Öçiriş" title="Öçiriş"><Icon name="trash" /></button>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Preview({ f, index, count, onNav, onClose, onCopy, copied, onDelete }) {
  const [dims, setDims] = useState(null);
  useEffect(() => { setDims(null); }, [f.id]);
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea')) return;
      if (e.key === 'ArrowLeft') onNav(-1);
      if (e.key === 'ArrowRight') onNav(1);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onNav]);
  const ext = extOf(f.name);
  const full = typeof window === 'undefined' ? f.url : new URL(f.url, window.location.origin).href;

  return (
    <Modal title={kindOf(f).one} onClose={onClose} size="lg">
      <div className="fl-preview">
        <div className="fl-preview__stage">
          {f.kind === 'image' && <img src={f.url} alt={f.name} onLoad={(e) => setDims([e.currentTarget.naturalWidth, e.currentTarget.naturalHeight])} />}
          {f.kind === 'video' && <video src={f.url} controls preload="metadata" />}
          {f.kind === 'audio' && <div className="fl-preview__audio"><span className="fl-doc" style={{ '--c': colorOf(f) }}><Icon name="audio" /><span>MP3</span></span><audio src={f.url} controls preload="metadata" /></div>}
          {f.kind === 'document' && (ext === 'pdf'
            ? <iframe src={f.url} title={f.name} />
            : <div className="fl-preview__audio"><span className="fl-doc" style={{ '--c': colorOf(f) }}><Icon name="file" /><span>{ext.toUpperCase()}</span></span><small>Bu turdagi faylni brauzerda körib bölmaydi, yuklab oling.</small></div>)}
        </div>
        <div className="fl-preview__info">
          <div className="fl-preview__name">{f.name}</div>
          <dl className="fl-props">
            <dt>Turi</dt><dd>{kindOf(f).one} · {ext.toUpperCase()}</dd>
            <dt>Hajmi</dt><dd>{fmtSize(f.size)}</dd>
            {dims && <><dt>Ölçami</dt><dd>{dims[0]} × {dims[1]} px</dd></>}
            <dt>Yuklangan</dt><dd>{fmtDateTime(f.created_at)}</dd>
            {f.created_by && <><dt>Kim</dt><dd>{f.created_by}</dd></>}
          </dl>
          <div className="fl-url">
            <code title={full}>{f.url}</code>
            <button type="button" className={copied === f.id ? 'is-copied' : ''} onClick={() => onCopy(f)}><Icon name={copied === f.id ? 'check' : 'copy'} />{copied === f.id ? 'Nusxalandi' : 'Nusxalaş'}</button>
          </div>
          {f.used?.length ? (
            <div className="fl-usage"><b><Icon name="done" />Saytda işlatilmoqda</b>{f.used.join(', ')}. Öçirişdan oldin u yerdan olib taşlang.</div>
          ) : (
            <div className="fl-usage fl-usage--no"><b><Icon name="info" />Hali işlatilmagan</b>Yangilik, sahifa yoki matbuot materialiga qöşiş mumkin.</div>
          )}
          <div className="fl-preview__actions">
            <a className="a-btn" href={f.url} download={f.name}><Icon name="download" />Yuklab oliş</a>
            <a className="a-btn a-btn--ghost" href={f.url} target="_blank" rel="noopener noreferrer"><Icon name="external" />Oçiş</a>
            <button type="button" className="a-btn a-btn--ghost" onClick={() => onDelete(f)} disabled={f.used?.length > 0} title={f.used?.length ? 'Işlatilayotgan faylni öçirib bölmaydi' : undefined}><Icon name="trash" />Öçiriş</button>
          </div>
        </div>
      </div>
      {count > 1 && (
        <div className="fl-preview__nav">
          <button type="button" className="a-btn a-btn--ghost" onClick={() => onNav(-1)} disabled={index <= 0}><Icon name="left" />Oldingi</button>
          <span>{index + 1} / {count} · ← → tugmalari</span>
          <button type="button" className="a-btn a-btn--ghost" onClick={() => onNav(1)} disabled={index >= count - 1}>Keyingi<Icon name="right" /></button>
        </div>
      )}
    </Modal>
  );
}

function DropArea({ empty, onFiles, inputRef }) {
  return (
    <label className={`fl-drop${empty ? ' fl-drop--empty' : ''}`}>
      <input ref={inputRef} type="file" multiple accept={ACCEPT} onChange={(e) => { if (e.target.files.length) onFiles(e.target.files); e.target.value = ''; }} />
      <span className="fl-drop__ic"><Icon name="upload" /></span>
      <span className="fl-drop__text">
        <b>{empty ? 'Kutubxona hali böş' : 'Fayllarni şu yerga taşlang'}{empty ? '' : <> yoki <u>kompyuterdan tanlang</u></>}</b>
        <small>{empty ? 'Fayllarni sahifaning istalgan joyiga taşlang yoki bosib tanlang. Bir neçtasini birdan yuklaş mumkin.' : 'Bir neçta faylni birdan yuklaş mumkin · har biri 50 MB gaça'}</small>
      </span>
      <span className="fl-formats" aria-label="Ruxsat etilgan turlar">
        {FORMATS.map(([e, k]) => <span key={e} style={{ '--c': EXT_COLOR[e.toLowerCase()] ?? KINDS[k].c }}>{e}</span>)}
      </span>
    </label>
  );
}

function Queue({ queue, onClose }) {
  if (!queue.length) return null;
  const active = queue.filter((q) => q.status === 'up').length;
  const done = queue.filter((q) => q.status === 'done').length;
  return (
    <aside className="fl-queue" aria-live="polite">
      <div className="fl-queue__head">
        <Icon name={active ? 'spin' : 'done'} spin={Boolean(active)} />
        <span>{active ? `Yuklanmoqda: ${queue.length - active} / ${queue.length}` : `${done} ta fayl yuklandi`}</span>
        {!active && <button type="button" className="a-iconbtn" onClick={onClose} aria-label="Yopiş"><Icon name="close" /></button>}
      </div>
      <ul>
        {queue.map((q) => (
          <li key={q.key} className={`is-${q.status}`}>
            <span className="fl-queue__ic" style={{ '--c': KINDS[q.kind].c }}><Icon name={q.status === 'err' ? 'alert' : KINDS[q.kind].icon} /></span>
            <b title={q.name}>{q.name}</b>
            <em>{q.status === 'done' ? 'Tayyor' : q.status === 'err' ? 'Xato' : q.status === 'wait' ? 'Navbatda' : `${Math.round(q.progress * 100)}%`}</em>
            {q.status === 'err'
              ? <small>{q.error}</small>
              : <span className="fl-progress"><i style={{ width: `${q.status === 'done' ? 100 : Math.round(q.progress * 100)}%` }} /></span>}
          </li>
        ))}
      </ul>
    </aside>
  );
}

export default function FilesPage() {
  const { toast, confirm } = useFeedback();
  const [kind, setKind] = useState('');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState('new');
  const [page, setPage] = useState(1);
  const [view, setView] = useState('grid');
  const [selected, setSelected] = useState(() => new Set());
  const [previewId, setPreviewId] = useState(null);
  const [queue, setQueue] = useState([]);
  const [dragging, setDragging] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [copied, copy] = useCopy();
  const searchRef = useRef(null);
  const inputRef = useRef(null);
  const dq = useDebounced(q.trim());
  const { data, loading, error, reload } = useLoad(`/files?${new URLSearchParams({ page, size: SIZE, sort, ...(kind && { kind }), ...(dq && { q: dq }) })}`);

  const items = useMemo(() => data?.items ?? [], [data]);
  const stats = data?.stats;
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / SIZE));
  const libraryEmpty = stats && stats.count === 0;

  useEffect(() => {
    try { if (localStorage.getItem(VIEW_KEY) === 'list') setView('list'); } catch { /* ixtiyoriy */ }
  }, []);
  const chooseView = (v) => { setView(v); try { localStorage.setItem(VIEW_KEY, v); } catch { /* ixtiyoriy */ } };
  useEffect(() => { setSelected(new Set()); }, [kind, dq, page, sort]);

  /* ----- Yuklash navbati: ketma-ket, har biri o'z progressi bilan ----- */
  const busy = useRef(false);
  const pendingFiles = useRef([]);
  const patch = (key, p) => setQueue((qs) => qs.map((x) => (x.key === key ? { ...x, ...p } : x)));
  const pump = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    let ok = 0;
    while (pendingFiles.current.length) {
      const { key, file } = pendingFiles.current.shift();
      patch(key, { status: 'up', progress: 0 });
      try {
        await uploadFile(file, (p) => patch(key, { progress: p }));
        patch(key, { status: 'done', progress: 1 });
        ok += 1;
      } catch (e) {
        patch(key, { status: 'err', error: e.message });
      }
    }
    busy.current = false;
    if (ok) { toast(`${ok} ta fayl yuklandi`); setPage(1); setSort('new'); reload(); }
  }, [reload, toast]);

  const addFiles = useCallback((list) => {
    const entries = [...list].map((file, i) => {
      const key = `${Date.now()}-${i}-${file.name}`;
      const ext = extOf(file.name);
      const error = !ALLOWED.has(ext) ? 'Bu fayl turi ruxsat etilmagan'
        : file.size > MAX ? `Hajmi ${fmtSize(file.size)}: 50 MB dan oşmasligi kerak`
          : !file.size ? 'Fayl böş' : null;
      if (!error) pendingFiles.current.push({ key, file });
      return { key, name: file.name, kind: fileKind(file.name), progress: 0, status: error ? 'err' : 'wait', error };
    });
    setQueue((qs) => [...qs.filter((x) => x.status === 'up' || x.status === 'wait'), ...entries]);
    pump();
  }, [pump]);

  // Navbat tugagach va xato bo'lmasa, oyna o'zi yopiladi
  useEffect(() => {
    if (!queue.length || queue.some((x) => x.status === 'up' || x.status === 'wait' || x.status === 'err')) return undefined;
    const t = setTimeout(() => setQueue([]), 3500);
    return () => clearTimeout(t);
  }, [queue]);

  /* ----- Butun sahifaga tashlash ----- */
  useEffect(() => {
    let depth = 0;
    const hasFiles = (e) => [...(e.dataTransfer?.types ?? [])].includes('Files');
    const enter = (e) => { if (!hasFiles(e)) return; depth += 1; setDragging(true); };
    const leave = (e) => { if (!hasFiles(e)) return; depth = Math.max(0, depth - 1); if (!depth) setDragging(false); };
    const over = (e) => { if (hasFiles(e)) e.preventDefault(); };
    const drop = (e) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      depth = 0;
      setDragging(false);
      if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
    };
    window.addEventListener('dragenter', enter);
    window.addEventListener('dragleave', leave);
    window.addEventListener('dragover', over);
    window.addEventListener('drop', drop);
    return () => {
      window.removeEventListener('dragenter', enter);
      window.removeEventListener('dragleave', leave);
      window.removeEventListener('dragover', over);
      window.removeEventListener('drop', drop);
    };
  }, [addFiles]);

  // "/" qidiruv, "u" yuklash, Esc tanlovni bekor qiladi
  useEffect(() => {
    const onKey = (e) => {
      if (document.querySelector('.a-modal')) return;
      if (e.key === 'Escape') { setSelected((s) => (s.size ? new Set() : s)); return; }
      if (e.target.closest?.('input, textarea, select, [contenteditable="true"]') || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === '/') { e.preventDefault(); searchRef.current?.focus(); }
      if (e.key === 'u') { e.preventDefault(); inputRef.current?.click(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const toggleOne = (id) => setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const toggleAll = (on) => setSelected(on ? new Set(items.map((f) => f.id)) : new Set());

  const remove = async (f) => {
    if (f.used?.length) { toast(`Fayl işlatilmoqda: ${f.used.join(', ')}. Avval u yerdan olib taşlang.`, 'err'); return; }
    const ok = await confirm({ title: 'Faylni öçiriş', text: `“${f.name}” butunlay öçiriladi.`, action: 'Öçiriş', danger: true });
    if (!ok) return;
    try {
      await api(`/files/${f.id}`, { method: 'DELETE' });
      toast('Fayl öçirildi');
      setPreviewId(null);
      reload();
    } catch (e) { toast(e.message, 'err'); }
  };

  const removeSelected = async () => {
    const list = items.filter((f) => selected.has(f.id));
    const usedCount = list.filter((f) => f.used?.length).length;
    const free = list.filter((f) => !f.used?.length);
    if (!free.length) { toast('Tanlangan fayllar saytda işlatilmoqda, ularni öçirib bölmaydi', 'err'); return; }
    const ok = await confirm({
      title: `${free.length} ta faylni öçiriş`,
      text: `Tanlangan fayllar butunlay öçiriladi.${usedCount ? ` Işlatilayotgan ${usedCount} tasi ötkazib yuboriladi.` : ''}`,
      action: 'Öçiriş',
      danger: true,
    });
    if (!ok) return;
    setBulkBusy(true);
    let done = 0;
    for (const f of free) {
      try { await api(`/files/${f.id}`, { method: 'DELETE' }); done += 1; } catch { /* qolganlari davom etadi */ }
    }
    setBulkBusy(false);
    setSelected(new Set());
    toast(`${done} ta fayl öçirildi${done < free.length ? `, ${free.length - done} tasini öçirib bölmadi` : ''}`, done < free.length ? 'err' : undefined);
    reload();
  };

  const previewIndex = items.findIndex((f) => f.id === previewId);
  const preview = previewIndex >= 0 ? items[previewIndex] : null;
  const nav = useCallback((d) => {
    const i = items.findIndex((f) => f.id === previewId);
    const next = items[i + d];
    if (next) setPreviewId(next.id);
  }, [items, previewId]);

  const hasFilters = Boolean(kind || dq);
  const reset = () => { setKind(''); setQ(''); setPage(1); };
  const byKind = stats?.byKind ?? {};

  return (
    <div className={`nl fl${selected.size ? ' has-selection' : ''}`}>
      <PageHead title="Fayllar" desc="Rasm va hujjatlar kutubxonasi. Yuklangan fayllarni yangilik va sahifalarda işlatiş mumkin.">
        <button type="button" className="a-btn" onClick={() => inputRef.current?.click()} title="Fayl yuklaş (U)"><Icon name="upload" />Fayl yuklaş</button>
      </PageHead>

      <section className="fl-overview" aria-label="Kutubxona körsatkiçlari">
        <div className="fl-store">
          <div className="fl-store__head">
            <div>
              <span>Kutubxona hajmi</span>
              <b>{stats ? (stats.size ? fmtSize(stats.size) : '0 MB') : '—'}</b>
              <small>{stats ? `${fmtNum(stats.count)} ta fayl` : 'Yuklanmoqda…'}</small>
            </div>
            <span className="fl-store__ic"><Icon name="files" /></span>
          </div>
          <div className="fl-bar" aria-hidden="true">
            {stats?.size ? Object.entries(KINDS).map(([k, m]) => byKind[k]?.size ? <i key={k} style={{ '--c': m.c, flexGrow: byKind[k].size }} /> : null) : <i style={{ '--c': 'rgba(255,255,255,.2)', flexGrow: 1 }} />}
          </div>
          <div className="fl-legend">
            {Object.entries(KINDS).map(([k, m]) => (
              <span key={k}><i style={{ '--c': m.c }} />{m.label} <b>{byKind[k]?.size ? fmtSize(byKind[k].size) : '0'}</b></span>
            ))}
          </div>
        </div>
        <div className="fl-kinds">
          {Object.entries(KINDS).map(([k, m]) => (
            <button key={k} type="button" className={`fl-kind${kind === k ? ' is-active' : ''}`} style={{ '--c': m.c }} onClick={() => { setKind(kind === k ? '' : k); setPage(1); }} aria-pressed={kind === k}>
              <span className="fl-kind__ic"><Icon name={m.icon} /></span>
              <span className="fl-kind__text"><b>{fmtNum(byKind[k]?.count ?? 0)}</b><small>{m.label}</small></span>
            </button>
          ))}
          {stats?.oak?.count > 0 && (
            <Link href="/admin/arxiv" className="fl-oak">
              <Icon name="archive" />
              <span>Eski saytdan köçirilgan <b>{fmtNum(stats.oak.count)} ta fayl</b> ({fmtSize(stats.oak.size)}) arxivda saqlanadi</span>
              <Icon name="right" />
            </Link>
          )}
        </div>
      </section>

      <section className="fl-panel" aria-busy={loading}>
        {libraryEmpty && !hasFilters ? (
          <DropArea empty onFiles={addFiles} inputRef={inputRef} />
        ) : (
          <>
            <DropArea onFiles={addFiles} inputRef={inputRef} />
            <div className="nl-toolbar" style={{ marginTop: 12, borderTop: '1px solid var(--line)', borderRadius: 0 }}>
              <div className="nl-seg" role="group" aria-label="Fayl turi">
                <button type="button" className={!kind ? 'is-active' : ''} aria-pressed={!kind} onClick={() => { setKind(''); setPage(1); }}>Barçasi{stats && <em>{fmtNum(stats.count)}</em>}</button>
                {Object.entries(KINDS).map(([k, m]) => (
                  <button key={k} type="button" className={kind === k ? 'is-active' : ''} aria-pressed={kind === k} onClick={() => { setKind(k); setPage(1); }}>
                    <Icon name={m.icon} />{m.label}
                  </button>
                ))}
              </div>
              <label className="nl-search fl-search-wrap">
                <Icon name={loading && dq ? 'spin' : 'search'} spin={loading && Boolean(dq)} />
                <input ref={searchRef} type="text" enterKeyHint="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} onKeyDown={(e) => { if (e.key === 'Escape') { setQ(''); e.currentTarget.blur(); } }} placeholder="Fayl nomi böyiça qidiriş" aria-label="Fayl nomi böyiça qidiriş" />
                {q ? <button type="button" onClick={() => setQ('')} aria-label="Qidiruvni tozalaş"><Icon name="close" /></button> : <kbd aria-hidden="true">/</kbd>}
              </label>
              <span className="nl-select">
                <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} aria-label="Saralaş">
                  {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
                <Icon name="chevron" />
              </span>
              <div className="nl-views" role="group" aria-label="Köriniş">
                <button type="button" className={view === 'grid' ? 'is-active' : ''} aria-pressed={view === 'grid'} onClick={() => chooseView('grid')} aria-label="Kartoçkalar" title="Kartoçkalar"><Icon name="grid" /></button>
                <button type="button" className={view === 'list' ? 'is-active' : ''} aria-pressed={view === 'list'} onClick={() => chooseView('list')} aria-label="Röyxat" title="Röyxat"><Icon name="rows" /></button>
              </div>
            </div>

            {error ? (
              <div className="nl-state nl-state--err">
                <span className="nl-state__ic"><Icon name="alert" /></span>
                <b>Fayllarni yuklab bölmadi</b>
                <p>{error}</p>
                <button type="button" className="a-btn a-btn--ghost" onClick={reload}><Icon name="restore" />Qayta uriniş</button>
              </div>
            ) : !data ? (
              <div className="fl-grid" aria-hidden="true">
                {Array.from({ length: 8 }, (_, i) => <div key={i} className="nl-kpi--ghost" style={{ aspectRatio: '4 / 4', borderRadius: 14 }} />)}
              </div>
            ) : !items.length ? (
              <div className="nl-state">
                <span className="nl-state__ic"><Icon name={kind ? KINDS[kind].icon : 'search'} /></span>
                <b>{dq ? 'Heç narsa topilmadi' : `${KINDS[kind]?.label ?? 'Fayllar'} hali yöq`}</b>
                <p>{dq ? 'Boşqa söz bilan qidiring yoki filtrni olib taşlang.' : 'Şu turdagi faylni yuklang yoki boşqa turni tanlang.'}</p>
                <button type="button" className="a-btn a-btn--ghost" onClick={reset}>Filtrlarni tozalaş</button>
              </div>
            ) : (
              <div className={`fl-body${loading ? ' is-loading' : ''}`}>
                {view === 'grid' ? (
                  <div className="fl-grid">
                    {items.map((f, i) => (
                      <Card key={f.id} f={f} index={i} selected={selected.has(f.id)} onSelect={toggleOne} onOpen={(x) => setPreviewId(x.id)} onCopy={copy} copied={copied === f.id} onDelete={remove} />
                    ))}
                  </div>
                ) : (
                  <Table items={items} selected={selected} toggleOne={toggleOne} toggleAll={toggleAll} onOpen={(x) => setPreviewId(x.id)} onCopy={copy} copied={copied} onDelete={remove} />
                )}
              </div>
            )}

            {data?.total > 0 && (
              <div className="nl-foot">
                <span className="nl-foot__range"><b>{fmtNum((page - 1) * SIZE + 1)}–{fmtNum(Math.min(page * SIZE, data.total))}</b> / {fmtNum(data.total)} ta fayl</span>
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
          </>
        )}
      </section>

      {selected.size > 0 && (
        <div className="nl-bulkwrap">
          <div className="nl-bulk" role="toolbar" aria-label="Tanlangan fayllar">
            <b>{selected.size} ta tanlandi</b>
            <button type="button" onClick={() => toggleAll(true)} disabled={bulkBusy}><Icon name="check" />Sahifadagi hammasi</button>
            <button type="button" className="is-danger" onClick={removeSelected} disabled={bulkBusy}><Icon name={bulkBusy ? 'spin' : 'trash'} spin={bulkBusy} />Öçiriş</button>
            <button type="button" className="nl-bulk__close" onClick={() => setSelected(new Set())} aria-label="Tanlovni bekor qiliş"><Icon name="close" /></button>
          </div>
        </div>
      )}

      {dragging && (
        <div className="fl-overlay" aria-hidden="true">
          <div className="fl-overlay__box"><Icon name="upload" /><b>Fayllarni qöyib yuboring</b><small>Kutubxonaga yuklanadi · har biri 50 MB gaça</small></div>
        </div>
      )}

      <Queue queue={queue} onClose={() => setQueue([])} />

      {preview && (
        <Preview f={preview} index={previewIndex} count={items.length} onNav={nav} onClose={() => setPreviewId(null)} onCopy={copy} copied={copied} onDelete={remove} />
      )}
    </div>
  );
}
