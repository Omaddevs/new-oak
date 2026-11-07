'use client';

import { cloneElement, createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Archive, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, Award, Bell, CalendarDays, ChartColumn, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ChevronsLeft, Circle, CircleCheck, CircleUser, CircleX, ClipboardList, Clock, CloudUpload, Code, Copy, Download, Ellipsis, ExternalLink, Eye, EyeOff, File, FileText, FolderOpen, Globe, Heart, History, Hourglass, House, Image, Images, Inbox, Info, LayoutDashboard, LayoutGrid, List, LoaderCircle, Lock, LogOut, Mail, MapPin, Megaphone, Menu, MessagesSquare, Music, Network, Newspaper, Pencil, Phone, Plus, RotateCcw, Rows3, Search, Send, Settings, ShieldCheck, SquarePen, Trash2, TriangleAlert, Users, Video, X,
} from 'lucide-react';

/* ---------- Ikonkalar: Lucide, yumaloq uchli chiziqlar ---------- */
const ICONS = {
  home: LayoutDashboard, house: House, news: Newspaper, press: Megaphone, media: Images, pages: FileText,
  appeals: Inbox, files: FolderOpen, settings: Settings, users: Users, audit: History, archive: Archive,
  registry: ClipboardList, user: CircleUser, logout: LogOut, plus: Plus, search: Search, edit: Pencil,
  trash: Trash2, close: X, check: Check, up: ArrowUp, down: ArrowDown, chevron: ChevronDown,
  right: ChevronRight, left: ChevronLeft, back: ArrowLeft, external: ExternalLink, upload: CloudUpload, image: Image,
  file: File, video: Video, audio: Music, menu: Menu, eye: Eye, eyeOff: EyeOff,
  alert: TriangleAlert, copy: Copy, download: Download, phone: Phone, mail: Mail, lock: Lock,
  code: Code, list: List, shield: ShieldCheck, globe: Globe, map: MapPin, restore: RotateCcw,
  clock: Clock, info: Info, forum: MessagesSquare, spin: LoaderCircle, draft: SquarePen, done: CircleCheck,
  progress: Hourglass, reject: CircleX, dot: Circle, caretUp: ChevronUp, caretDown: ChevronDown, arrowNE: ArrowUpRight,
  chart: ChartColumn, send: Send, award: Award, org: Network, more: Ellipsis, panel: ChevronsLeft,
  bell: Bell, calendar: CalendarDays, arrowRight: ArrowRight, heart: Heart, grid: LayoutGrid, rows: Rows3,
};

/** spin: aylanib turadi. Noma'lum nom panelni buzmaydi: nuqta chiqadi */
export function Icon({ name, spin, className = '', ...rest }) {
  const Glyph = ICONS[name] ?? Circle;
  const classes = ['a-ic', spin && 'a-spin', className].filter(Boolean).join(' ');
  return <Glyph size="1.2em" strokeWidth={1.8} className={classes} aria-hidden="true" fill={name === 'dot' ? 'currentColor' : 'none'} {...rest} />;
}

/* ---------- API ---------- */
export async function api(path, { method = 'GET', body, form } = {}) {
  let res;
  try {
    res = await fetch(`/api/admin${path}`, {
      method,
      headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
      body: form ?? (body !== undefined ? JSON.stringify(body) : undefined),
    });
  } catch {
    throw Object.assign(new Error('Server bilan bog‘lanib bo‘lmadi'), { status: 0 });
  }
  if (res.status === 401 && !path.startsWith('/auth/')) {
    window.location.href = `/admin/login?next=${encodeURIComponent(window.location.pathname)}`;
    throw Object.assign(new Error('Sessiya tugagan'), { status: 401 });
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw Object.assign(new Error(data?.error ?? `Xatolik (${res.status})`), { status: res.status, fields: data?.fields ?? {} });
  }
  return data;
}

/** Ma'lumotni yuklash: { data, error, loading, reload }. path bo'sh bo'lsa so'rov yuborilmaydi */
export function useLoad(path) {
  const [state, setState] = useState({ data: null, error: null, loading: Boolean(path) });
  const seq = useRef(0);
  const reload = useCallback(async () => {
    if (!path) return;
    const n = (seq.current += 1);
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await api(path);
      if (n === seq.current) setState({ data, error: null, loading: false });
    } catch (e) {
      if (n === seq.current) setState({ data: null, error: e.message, loading: false });
    }
  }, [path]);
  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload };
}

/** Qidiruv maydoni: yozish tugagach so'rov ketadi */
export function useDebounced(value, ms = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/** Saqlanmagan o'zgarish bo'lsa sahifani yopishda ogohlantiradi */
export function useDirtyGuard(dirty) {
  useEffect(() => {
    if (!dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);
}

/* ---------- Xabarlar va tasdiqlash ---------- */
const FeedbackCtx = createContext(null);
export const useFeedback = () => useContext(FeedbackCtx);

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);
  const nextId = useRef(1);

  const toast = useCallback((text, kind = 'ok') => {
    const id = (nextId.current += 1);
    setToasts((t) => [...t, { id, text, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'err' ? 6000 : 3200);
  }, []);

  const confirm = useCallback((opts) => new Promise((resolve) => setDialog({ ...opts, resolve })), []);
  const answer = (v) => { dialog?.resolve(v); setDialog(null); };

  return (
    <FeedbackCtx.Provider value={{ toast, confirm }}>
      {children}
      <div className="a-toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`a-toast a-toast--${t.kind}`}>
            <Icon name={t.kind === 'err' ? 'alert' : 'done'} /><span>{t.text}</span>
          </div>
        ))}
      </div>
      {dialog && (
        <Modal title={dialog.title} onClose={() => answer(false)} size="sm">
          {dialog.text && <p className="a-dialog__text">{dialog.text}</p>}
          <div className="a-modal__foot">
            <button type="button" className="a-btn a-btn--ghost" onClick={() => answer(false)}>Bekor qilish</button>
            <button type="button" className={`a-btn ${dialog.danger ? 'a-btn--danger' : ''}`} onClick={() => answer(true)} autoFocus>
              {dialog.action ?? 'Tasdiqlash'}
            </button>
          </div>
        </Modal>
      )}
    </FeedbackCtx.Provider>
  );
}

/* ---------- Modal ---------- */
export function Modal({ title, onClose, children, size = 'md' }) {
  const ref = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  // Faqat ochilganda: fokus oynaga o'tadi, yopilganda joyiga qaytadi. Yozish paytida fokus olinmaydi.
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') close.current(); };
    document.addEventListener('keydown', onKey);
    const prev = document.activeElement;
    if (!ref.current?.contains(document.activeElement)) ref.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, []);
  // body'ga chiqariladi: sticky yon panel kabi qatlamlar ichida qolib, menyu ostiga tushmasligi uchun
  return createPortal(
    <div className="a-modal" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`a-modal__box a-modal__box--${size}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <header className="a-modal__head">
          <h2>{title}</h2>
          <button type="button" className="a-iconbtn" onClick={onClose} aria-label="Yopish"><Icon name="close" /></button>
        </header>
        <div className="a-modal__body">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

/* ---------- Forma elementlari ---------- */
export function Field({ label, hint, error, required, children, wide }) {
  const id = useId();
  return (
    <div className={`a-field${error ? ' is-invalid' : ''}${wide ? ' a-field--wide' : ''}`}>
      <label htmlFor={id}>{label}{required && <em aria-hidden="true"> *</em>}</label>
      {cloneElement(children, { id, 'aria-invalid': error || undefined })}
      {hint && <small>{hint}</small>}
    </div>
  );
}

export function SaveButton({ saving, children = 'Saqlash', icon = 'check', ...rest }) {
  return (
    <button type="submit" className="a-btn" disabled={saving} {...rest}>
      <Icon name={saving ? 'spin' : icon} spin={saving} />{saving ? 'Saqlanmoqda…' : children}
    </button>
  );
}

export function SearchBox({ value, onChange, placeholder = 'Qidirish' }) {
  return (
    <label className="a-search">
      <Icon name="search" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} />
    </label>
  );
}

export function Tabs({ tabs, value, onChange, label }) {
  return (
    <div className="a-tabs" role="tablist" aria-label={label}>
      {tabs.map((t) => (
        <button
          key={t.value}
          type="button"
          role="tab"
          aria-selected={t.value === value}
          className={t.value === value ? 'is-active' : ''}
          onClick={() => onChange(t.value)}
        >
          {t.icon && <Icon name={t.icon} />}{t.label}
          {t.count != null && <em>{t.count}</em>}
        </button>
      ))}
    </div>
  );
}

/* ---------- Ro'yxat qismlari ---------- */
export function PageHead({ title, desc, children, back }) {
  return (
    <header className="a-head">
      <div>
        {back && <a href={back.href} className="a-head__back"><Icon name="back" />{back.label}</a>}
        <h1>{title}</h1>
        {desc && <p>{desc}</p>}
      </div>
      {children && <div className="a-head__actions">{children}</div>}
    </header>
  );
}

export function Pagination({ page, size, total, onChange }) {
  const pages = Math.max(1, Math.ceil(total / size));
  if (pages <= 1) return null;
  return (
    <nav className="a-pager" aria-label="Sahifalar">
      <button type="button" className="a-iconbtn" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Oldingi"><Icon name="left" /></button>
      <span>{page} / {pages}</span>
      <button type="button" className="a-iconbtn" disabled={page >= pages} onClick={() => onChange(page + 1)} aria-label="Keyingi"><Icon name="right" /></button>
    </nav>
  );
}

export function LoadState({ loading, error, empty, emptyText = 'Hech narsa topilmadi', onRetry, children }) {
  if (error) {
    return (
      <div className="a-empty a-empty--err">
        <Icon name="alert" /><p>{error}</p>
        {onRetry && <button type="button" className="a-btn a-btn--ghost" onClick={onRetry}>Qayta urinish</button>}
      </div>
    );
  }
  if (loading && empty) return <div className="a-empty"><Icon name="spin" spin /><p>Yuklanmoqda…</p></div>;
  if (empty) return <div className="a-empty"><Icon name="search" /><p>{emptyText}</p></div>;
  return children;
}

export const STATUS_LABEL = {
  published: { label: 'E’lon qilingan', icon: 'done', tone: 'good' },
  draft: { label: 'Qoralama', icon: 'draft', tone: 'muted' },
  new: { label: 'Yangi', icon: 'dot', tone: 'info' },
  in_progress: { label: 'Ko‘rib chiqilmoqda', icon: 'progress', tone: 'warn' },
  done: { label: 'Yakunlangan', icon: 'done', tone: 'good' },
  rejected: { label: 'Rad etilgan', icon: 'reject', tone: 'bad' },
};

/** Holat belgisi: rang + ikonka + matn, faqat rangga tayanmaydi */
export function StatusBadge({ status }) {
  const s = STATUS_LABEL[status] ?? { label: status, icon: 'dot', tone: 'muted' };
  return <span className={`a-badge a-badge--${s.tone}`}><Icon name={s.icon} />{s.label}</span>;
}
