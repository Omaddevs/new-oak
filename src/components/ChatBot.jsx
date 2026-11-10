// Saytning o'ng pastki burchagidagi chat-bot: sun'iy intellekt yordamchisi (sayt ma'lumotlari bo'yicha)
// va "Adminga yozish" — xodimlarga xabar yuborish. Javob oqim bilan keladi (backend: /api/chat).
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import SmartLink from './SmartLink';
import { LANG, t } from '../i18n';

const STORE = 'oak-chat-v1';
const TEASER = 'oak-chat-teaser';

const uid = () => Math.random().toString(36).slice(2, 10);
const load = () => {
  try { return JSON.parse(sessionStorage.getItem(STORE) || '[]').filter((m) => m && m.content && !m.error); } catch { return []; }
};

/* ---------- Ikonkalar (chiziqli, bir xil uslubda) ---------- */
const Svg = ({ children, size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}>{children}</svg>
);
const IcClose = (p) => <Svg {...p}><path d="M18 6 6 18M6 6l12 12" /></Svg>;
const IcSend = (p) => <Svg {...p}><path d="M5 12h13M13 6l6 6-6 6" /></Svg>;
const IcStop = (p) => <Svg {...p}><rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" stroke="none" /></Svg>;
const IcReset = (p) => <Svg {...p}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></Svg>;
const IcSpark = (p) => <Svg {...p}><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z" /><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8Z" /></Svg>;
const IcUser = (p) => <Svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></Svg>;
const IcCheck = (p) => <Svg {...p}><path d="M20 6 9 17l-5-5" /></Svg>;
const IcCopy = (p) => <Svg {...p}><rect x="9" y="9" width="12" height="12" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></Svg>;
const IcAlert = (p) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 8v5M12 16h.01" /></Svg>;

/* ---------- Xavfsiz Markdown (HTML ishlatilmaydi) ---------- */
function Inline({ text }) {
  const out = [];
  const re = /(\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`|(https?:\/\/[^\s)]+)|\*([^*\s][^*]*)\*)/g;
  let last = 0;
  let m;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[2]) out.push(<b key={k++}>{m[2]}</b>);
    else if (m[3]) out.push(<ChatLink key={k++} href={m[4]}>{m[3]}</ChatLink>);
    else if (m[5]) out.push(<code key={k++}>{m[5]}</code>);
    else if (m[6]) out.push(<ChatLink key={k++} href={m[6]}>{m[6].replace(/^https?:\/\/(www\.)?/, '')}</ChatLink>);
    else if (m[7]) out.push(<i key={k++}>{m[7]}</i>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function ChatLink({ href, children }) {
  if (/^\/(?!\/)/.test(href) || /^https?:\/\/(www\.)?oak\.uz/i.test(href)) return <SmartLink href={href} className="cb-link">{children}</SmartLink>;
  if (/^(https?:|mailto:|tel:)/i.test(href)) return <a href={href} className="cb-link" target="_blank" rel="noopener noreferrer">{children}</a>;
  return children;
}

function Markdown({ text }) {
  const blocks = [];
  let list = null;
  const flush = () => { if (list) { blocks.push(list); list = null; } };
  text.split('\n').forEach((raw, i) => {
    const line = raw.trimEnd();
    const bullet = line.match(/^\s*(?:[-*•])\s+(.*)$/);
    const num = line.match(/^\s*(\d+)[.)]\s+(.*)$/);
    const head = line.match(/^#{1,4}\s+(.*)$/);
    if (bullet || num) {
      const type = bullet ? 'ul' : 'ol';
      if (!list || list.type !== type) { flush(); list = { type, key: i, items: [] }; }
      list.items.push((bullet ?? num)[bullet ? 1 : 2]);
      return;
    }
    flush();
    if (!line.trim()) return;
    if (head) blocks.push({ type: 'h', key: i, text: head[1] });
    else blocks.push({ type: 'p', key: i, text: line });
  });
  flush();
  return blocks.map((b) => {
    if (b.type === 'ul' || b.type === 'ol') {
      const Tag = b.type;
      return <Tag key={b.key}>{b.items.map((it, j) => <li key={j}><Inline text={it} /></li>)}</Tag>;
    }
    if (b.type === 'h') return <p key={b.key} className="cb-h"><Inline text={b.text} /></p>;
    return <p key={b.key}><Inline text={b.text} /></p>;
  });
}

/* ---------- Xabar ---------- */
function Message({ m, onRetry, onAdmin }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(m.content); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* ruxsat yo'q */ }
  };
  if (m.role === 'user') {
    return (
      <div className="cb-msg cb-msg--user">
        <div className="cb-bubble">{m.content}</div>
      </div>
    );
  }
  return (
    <div className={`cb-msg cb-msg--bot${m.error ? ' cb-msg--error' : ''}`}>
      <span className="cb-ava" aria-hidden="true"><img src="/logo-emblem.png" alt="" /></span>
      <div className="cb-col">
        <div className="cb-bubble">
          {m.content && <Markdown text={m.content} />}
          {m.pending && !m.content && (
            <span className="cb-typing" role="status">
              <span className="cb-dots"><i /><i /><i /></span>
              <span className="cb-typing__text">{t(`chat.s.${m.status || 'thinking'}`)}</span>
            </span>
          )}
          {m.pending && m.content && <span className="cb-caret" aria-hidden="true" />}
          {m.error && (
            <span className="cb-error"><IcAlert size={16} />{t(`chat.err.${m.error}`)}</span>
          )}
        </div>
        {!m.pending && (m.error ? (
          <div className="cb-actions">
            {['failed', 'busy', 'rate'].includes(m.error) && <button type="button" onClick={onRetry}><IcReset size={14} />{t('chat.retry')}</button>}
            <button type="button" onClick={onAdmin}><IcUser size={14} />{t('chat.askAdmin')}</button>
          </div>
        ) : m.content && !m.welcome && (
          <div className="cb-actions">
            <button type="button" onClick={copy} aria-live="polite">{copied ? <IcCheck size={14} /> : <IcCopy size={14} />}{copied ? t('chat.copied') : t('chat.copy')}</button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Adminga yozish ---------- */
function AdminForm({ draft, setDraft, onBack }) {
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(null);
  const set = (k) => (e) => { setDraft((d) => ({ ...d, [k]: e.target.value })); setErrors((er) => ({ ...er, [k]: undefined, form: undefined })); };

  const submit = async (e) => {
    e.preventDefault();
    const er = {};
    if (draft.name.trim().length < 2) er.name = t('chat.f.errName');
    const c = draft.contact.trim();
    if (!/^\S+@\S+\.\S+$/.test(c) && c.replace(/\D/g, '').length < 7) er.contact = t('chat.f.errContact');
    if (draft.message.trim().length < 5) er.message = t('chat.f.errMessage');
    setErrors(er);
    if (Object.keys(er).length) return;
    setSending(true);
    try {
      const fd = new FormData();
      fd.set('name', draft.name.trim());
      fd.set('contact', c);
      fd.set('message', draft.message.trim());
      fd.set('website', draft.website ?? '');
      const res = await fetch('/api/chat/murojaat', { method: 'POST', body: fd });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const map = { rate: t('chat.err.rate') };
        setErrors({ form: map[data.error] ?? t('chat.f.errSend') });
        return;
      }
      setSent(data.id);
      setDraft({ name: draft.name, contact: draft.contact, message: '' });
    } catch {
      setErrors({ form: t('chat.f.errSend') });
    } finally {
      setSending(false);
    }
  };

  if (sent !== null) {
    return (
      <div className="cb-sent">
        <span className="cb-sent__ic"><IcCheck size={34} /></span>
        <h3>{t('chat.sent.title')}</h3>
        <p>{t('chat.sent.text', { id: sent })}</p>
        <div className="cb-sent__btns">
          <button type="button" className="cb-btn" onClick={onBack}><IcSpark size={18} />{t('chat.sent.back')}</button>
          <button type="button" className="cb-btn cb-btn--ghost" onClick={() => setSent(null)}>{t('chat.sent.again')}</button>
        </div>
      </div>
    );
  }

  return (
    <form className="cb-form" onSubmit={submit} noValidate>
      <p className="cb-form__intro">{t('chat.adminIntro')}</p>
      <div className="cb-row">
        <label className={`cb-field${errors.name ? ' is-err' : ''}`}>
          <span>{t('chat.f.name')}</span>
          <input value={draft.name} onChange={set('name')} autoComplete="name" maxLength={200} />
          {errors.name && <small>{errors.name}</small>}
        </label>
        <label className={`cb-field${errors.contact ? ' is-err' : ''}`}>
          <span>{t('chat.f.contact')}</span>
          <input value={draft.contact} onChange={set('contact')} autoComplete="email" inputMode="email" maxLength={254} placeholder="+998 … / mail@…" />
          {errors.contact && <small>{errors.contact}</small>}
        </label>
      </div>
      <label className={`cb-field${errors.message ? ' is-err' : ''}`}>
        <span>{t('chat.f.message')}</span>
        <textarea value={draft.message} onChange={set('message')} rows={4} maxLength={5000} placeholder={t('chat.f.messagePh')} />
        {errors.message && <small>{errors.message}</small>}
      </label>
      {/* Botlar uchun yashirin maydon */}
      <input className="cb-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={draft.website ?? ''} onChange={set('website')} />

      {errors.form && <p className="cb-form__err" role="alert"><IcAlert size={16} />{errors.form}</p>}
      <button type="submit" className="cb-btn cb-btn--wide" disabled={sending}>
        {sending ? <span className="cb-spin" aria-hidden="true" /> : <IcSend size={18} />}
        {sending ? t('chat.f.sending') : t('chat.f.submit')}
      </button>
      <p className="cb-form__note">{t('chat.f.consent')}</p>
    </form>
  );
}

/* ---------- Asosiy vidjet ---------- */
export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('ai');
  const [ai, setAi] = useState(true);
  const [messages, setMessages] = useState(load);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const [draft, setDraft] = useState({ name: '', contact: '', message: '' });
  const abortRef = useRef(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const panelRef = useRef(null);
  const fabRef = useRef(null);
  const stick = useRef(true);

  // Bot holati: kalit bo'lmasa yordamchi saytdan qidiruv rejimida ishlaydi (holat matni uchun)
  useEffect(() => {
    if (!open) return;
    fetch('/api/chat', { headers: { Accept: 'application/json' } })
      .then((r) => r.json()).then((d) => setAi(d.ai !== false))
      .catch(() => {});
  }, [open]);

  // Bir marta: bir necha soniyadan keyin kichik taklif pufakchasi
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem(TEASER) === '1'; } catch { /* */ }
    if (seen) return undefined;
    const id = setTimeout(() => setTeaser(true), 7000);
    return () => clearTimeout(id);
  }, []);
  const hideTeaser = () => { setTeaser(false); try { sessionStorage.setItem(TEASER, '1'); } catch { /* */ } };

  useEffect(() => {
    try { sessionStorage.setItem(STORE, JSON.stringify(messages.filter((m) => !m.pending && !m.error).slice(-40))); } catch { /* */ }
  }, [messages]);

  // Yangi matn kelganda pastga: foydalanuvchi o'zi yuqoriga aylantirgan bo'lsa tegmaydi
  useLayoutEffect(() => {
    const el = listRef.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [messages, open, tab]);
  const onScroll = () => {
    const el = listRef.current;
    if (el) stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
  };

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); fabRef.current?.focus(); } };
    document.addEventListener('keydown', onKey);
    if (tab === 'ai') setTimeout(() => inputRef.current?.focus(), 250);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, tab]);

  // Matn maydoni yozilganiga qarab o'sadi
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [input, open, tab]);

  const patchLast = (fn) => setMessages((ms) => {
    const copy = ms.slice();
    copy[copy.length - 1] = fn(copy[copy.length - 1]);
    return copy;
  });

  const ask = useCallback(async (text, base) => {
    const question = text.trim();
    if (!question || busy) return;
    const history = [...(base ?? messages).filter((m) => !m.error && !m.pending && !m.welcome), { id: uid(), role: 'user', content: question }];
    setMessages([...history, { id: uid(), role: 'assistant', content: '', pending: true, status: 'thinking' }]);
    setInput('');
    setBusy(true);
    stick.current = true;
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    let gotText = false;
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lang: LANG, messages: history.slice(-20).map(({ role, content }) => ({ role, content })) }),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        const code = res.status === 503 ? 'unavailable' : res.status === 429 ? (data.error === 'daily' ? 'daily' : 'rate') : 'failed';
        patchLast((m) => ({ ...m, pending: false, error: code }));
        return;
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';
      let ended = false;
      while (!ended) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop();
        for (const line of lines) {
          if (!line.trim()) continue;
          let ev;
          try { ev = JSON.parse(line); } catch { continue; }
          if (ev.type === 'text') {
            gotText = true;
            patchLast((m) => ({ ...m, content: m.content + ev.text }));
          } else if (ev.type === 'status') {
            // Vosita chaqirilsa, oldingi oraliq matn javob emas: tozalanadi, holat ko'rsatiladi
            patchLast((m) => ({ ...m, status: ev.tool, content: '' }));
            gotText = false;
          } else if (ev.type === 'error') {
            patchLast((m) => ({ ...m, pending: false, error: ev.code }));
            ended = true;
          } else if (ev.type === 'done') {
            ended = true;
          }
        }
      }
      patchLast((m) => (m.error ? m : { ...m, pending: false, ...(gotText ? {} : { error: 'failed' }) }));
    } catch (err) {
      patchLast((m) => (err.name === 'AbortError'
        ? (m.content ? { ...m, pending: false } : { ...m, pending: false, error: 'failed' })
        : { ...m, pending: false, error: 'failed' }));
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }, [busy, messages]);

  const stop = () => abortRef.current?.abort();

  const retry = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (!lastUser) return;
    const idx = messages.lastIndexOf(lastUser);
    ask(lastUser.content, messages.slice(0, idx));
  };

  const reset = () => { stop(); setMessages([]); setInput(''); inputRef.current?.focus(); };

  const toAdmin = () => {
    const lastQ = [...messages].reverse().find((m) => m.role === 'user')?.content ?? '';
    setDraft((d) => ({ ...d, message: d.message || input.trim() || lastQ }));
    setTab('admin');
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      ask(input);
    }
  };

  // Har ochilganda avval Yordamchi
  const toggle = () => { if (!open) setTab('ai'); setOpen(!open); hideTeaser(); };
  const suggestions = t('chat.suggest');
  const welcome = { id: 'hello', role: 'assistant', content: t('chat.hello'), welcome: true };
  const shown = [welcome, ...messages];
  const lastBot = messages.at(-1);

  return (
    <div className={`cb${open ? ' is-open' : ''}`}>
      {teaser && !open && (
        <div className="cb-teaser" role="status">
          <button type="button" className="cb-teaser__body" onClick={toggle}>
            <span className="cb-teaser__ava"><img src="/logo-emblem.png" alt="" /></span>
            <span>{t('chat.teaser')}</span>
          </button>
          <button type="button" className="cb-teaser__x" onClick={hideTeaser} aria-label={t('chat.close')}><IcClose size={14} /></button>
        </div>
      )}

      <section
        ref={panelRef}
        className="cb-panel"
        role="dialog"
        aria-modal="false"
        aria-label={t('chat.title')}
        aria-hidden={!open}
        inert={open ? undefined : ''}
      >
        <header className="cb-head">
          <span className="cb-head__ava"><img src="/logo-emblem.png" alt="" /></span>
          <div className="cb-head__text">
            <b>{t('chat.title')}</b>
            <small><i className="cb-dot is-on" aria-hidden="true" />{ai ? t('chat.online') : t('chat.onlineSearch')}</small>
          </div>
          {tab === 'ai' && messages.length > 0 && (
            <button type="button" className="cb-icon cb-icon--light" onClick={reset} aria-label={t('chat.new')} title={t('chat.new')}><IcReset size={18} /></button>
          )}
          <button type="button" className="cb-icon cb-icon--light" onClick={() => { setOpen(false); fabRef.current?.focus(); }} aria-label={t('chat.close')} title={t('chat.close')}><IcClose size={20} /></button>
        </header>

        {(
          <div className="cb-tabs" role="tablist">
            <button type="button" role="tab" aria-selected={tab === 'ai'} className={tab === 'ai' ? 'is-active' : ''} onClick={() => setTab('ai')}>
              <IcSpark size={18} />{t('chat.tabAi')}
            </button>
            <button type="button" role="tab" aria-selected={tab === 'admin'} className={tab === 'admin' ? 'is-active' : ''} onClick={() => setTab('admin')}>
              <IcUser size={18} />{t('chat.tabAdmin')}
            </button>
          </div>
        )}

        {tab === 'ai' ? (
          <>
            <div className="cb-list" ref={listRef} onScroll={onScroll} aria-live="polite" aria-relevant="additions text">
              {shown.map((m) => <Message key={m.id} m={m} onRetry={retry} onAdmin={() => toAdmin()} />)}
              {messages.length === 0 && (
                <div className="cb-suggest">
                  {suggestions.map((s) => (
                    <button key={s} type="button" onClick={() => ask(s)}><span>{s}</span><IcSend size={16} /></button>
                  ))}
                </div>
              )}
              {messages.length > 1 && !busy && lastBot?.role === 'assistant' && !lastBot.error && (
                <button type="button" className="cb-more" onClick={() => toAdmin()}>
                  {t('chat.noAnswer')} <b>{t('chat.askAdmin')} →</b>
                </button>
              )}
            </div>

            <form className="cb-compose" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                maxLength={2000}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder={t('chat.placeholder')}
                aria-label={t('chat.placeholder')}
              />
              {busy ? (
                <button type="button" className="cb-sendbtn cb-sendbtn--stop" onClick={stop} aria-label={t('chat.stop')} title={t('chat.stop')}><IcStop size={18} /></button>
              ) : (
                <button type="submit" className="cb-sendbtn" disabled={!input.trim()} aria-label={t('chat.send')} title={t('chat.send')}><IcSend size={20} /></button>
              )}
            </form>
            <p className="cb-note">{t(ai ? 'chat.disclaimer' : 'chat.disclaimerSearch')}</p>
          </>
        ) : (
          <div className="cb-list cb-list--form">
            <AdminForm draft={draft} setDraft={setDraft} onBack={() => setTab('ai')} />
          </div>
        )}
      </section>

      <button
        ref={fabRef}
        type="button"
        className="cb-fab"
        onClick={toggle}
        aria-expanded={open}
        aria-label={open ? t('chat.close') : t('chat.open')}
        title={open ? t('chat.close') : t('chat.open')}
      >
        <span className="cb-fab__ring" aria-hidden="true" />
        <span className="cb-fab__ic cb-fab__ic--chat">
          {/* "Onlayn murojaat" tugmasidagi kabi to'liq bo'yalgan pufakcha + yaltiroq qatlam + uch nuqta */}
          <svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#fff" d="M6.5 2h11A4.5 4.5 0 0 1 22 6.5v7a4.5 4.5 0 0 1-4.5 4.5h-3.7L12 21.2 10.2 18H6.5A4.5 4.5 0 0 1 2 13.5v-7A4.5 4.5 0 0 1 6.5 2z" />
            <path fill="#dfe8fa" fillOpacity=".55" d="M2 10c7-4 15-4 20-1v4.5a4.5 4.5 0 0 1-4.5 4.5h-3.7L12 21.2 10.2 18H6.5A4.5 4.5 0 0 1 2 13.5z" />
            <g className="cb-fab__dots" style={{ fill: 'var(--cb-primary)' }}>
              <circle cx="7.6" cy="10" r="1.5" />
              <circle cx="12" cy="10" r="1.5" />
              <circle cx="16.4" cy="10" r="1.5" />
            </g>
          </svg>
        </span>
        <span className="cb-fab__ic cb-fab__ic--close"><IcClose size={26} /></span>
      </button>
    </div>
  );
}
