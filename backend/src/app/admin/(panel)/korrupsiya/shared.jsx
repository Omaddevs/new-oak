'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAdmin } from '@/components/AdminShell';
import { Icon, api, useFeedback } from '@/components/ui';
import { STATUS } from '@/lib/corruption-meta';
import './korrupsiya.css';

const toMs = (v) => (v ? Date.parse(`${String(v).replace(' ', 'T')}Z`) : 0);

/** Antikorrupsiya API'si: bo'lim yopiq bo'lsa (423) locked=true, ma'lumot so'ralmaydi */
export function useCorr(path) {
  const [state, setState] = useState({ data: null, error: null, loading: true, locked: false });
  const seq = useRef(0);
  const reload = useCallback(async () => {
    const n = (seq.current += 1);
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await api(path);
      if (n === seq.current) setState({ data, error: null, loading: false, locked: false });
    } catch (e) {
      if (n !== seq.current) return;
      if (e.status === 423) setState({ data: null, error: null, loading: false, locked: true });
      else setState((s) => ({ ...s, error: e.message, loading: false }));
    }
  }, [path]);
  useEffect(() => { reload(); }, [reload]);
  return { ...state, reload };
}

/** Bo'limni ochish: 2FA kodi yoki parol. Muvaffaqiyatli bo'lsa onUnlocked() */
export function Gate({ onUnlocked }) {
  const { user } = useAdmin();
  const { toast } = useFeedback();
  const [method, setMethod] = useState(user.totpEnabled ? 'totp' : 'password');
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    api('/corruption/unlock').then((d) => setMethod(d.method)).catch(() => {});
    inputRef.current?.focus();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    if (busy || !value) return;
    setBusy(true);
    setError('');
    try {
      await api('/corruption/unlock', { method: 'POST', body: method === 'totp' ? { code: value } : { password: value } });
      toast('Bölim 30 daqiqaga oçildi');
      onUnlocked();
    } catch (err) {
      setError(err.message);
      setValue('');
      inputRef.current?.focus();
    }
    setBusy(false);
  };

  return (
    <div className="kx-gate">
      <div className="kx-gate__card">
        <div className="kx-gate__seal" aria-hidden="true"><Icon name="shield" /></div>
        <span className="kx-eyebrow">Himoyalangan hudud</span>
        <h1>Korrupsiya haqidagi xabarlar</h1>
        <p>
          Bu bölimda xabar beruvçilarning maxfiy ma’lumotlari saqlanadi. Kirişdan oldin şaxsingizni qayta tasdiqlang.
          Bölim 30 daqiqadan keyin avtomatik yopiladi, har bir oçiş va köriş jurnalga yoziladi.
        </p>
        <form onSubmit={submit} className="kx-gate__form">
          <label htmlFor="kx-unlock">{method === 'totp' ? 'Ilovadagi 6 xonali kod' : 'Parolingiz'}</label>
          <div className="kx-gate__row">
            <input
              id="kx-unlock"
              ref={inputRef}
              type={method === 'totp' ? 'text' : 'password'}
              inputMode={method === 'totp' ? 'numeric' : undefined}
              autoComplete={method === 'totp' ? 'one-time-code' : 'current-password'}
              maxLength={method === 'totp' ? 6 : 128}
              value={value}
              onChange={(e) => setValue(method === 'totp' ? e.target.value.replace(/\D/g, '') : e.target.value)}
              placeholder={method === 'totp' ? '000000' : '••••••••••••'}
              className={method === 'totp' ? 'is-code' : ''}
              aria-invalid={Boolean(error) || undefined}
            />
            <button type="submit" className="a-btn" disabled={busy || !value}>
              <Icon name={busy ? 'spin' : 'lock'} spin={busy} />Oçiş
            </button>
          </div>
          {error && <p className="kx-gate__err" role="alert"><Icon name="alert" />{error}</p>}
        </form>
        <ul className="kx-gate__facts">
          <li><Icon name="lock" />Mazmun AES-256 bilan şifrlangan</li>
          <li><Icon name="audit" />Har bir amal özgarmas jurnalda</li>
          <li><Icon name="reject" />Xabarlarni öçirib bölmaydi</li>
        </ul>
      </div>
    </div>
  );
}

/** Yuqoridagi "himoyalangan sessiya" chizig'i: qolgan vaqt va darhol yopish */
export function SecureBar({ onLocked, children }) {
  const { toast } = useFeedback();
  const [until, setUntil] = useState(null);
  const [left, setLeft] = useState(null);

  useEffect(() => {
    api('/corruption/unlock').then((d) => setUntil(d.until)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!until) return undefined;
    const tick = () => {
      const s = Math.max(0, Math.round((toMs(until) - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) onLocked();
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [until, onLocked]);

  const lock = async () => {
    await api('/corruption/unlock', { method: 'POST', body: { lock: true } }).catch(() => {});
    toast('Bölim yopildi');
    onLocked();
  };

  const mm = left == null ? '--:--' : `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
  return (
    <div className="kx-bar">
      <span className="kx-bar__ic"><Icon name="shield" /></span>
      <div className="kx-bar__text">
        <b>Himoyalangan sessiya</b>
        <small>Faqat Super administrator · barça amallar jurnalda · öçiriş imkoniyati yöq</small>
      </div>
      <div className="kx-bar__actions">
        {children}
        <span className={`kx-bar__timer${left != null && left < 120 ? ' is-low' : ''}`} title="Bölim avtomatik yopilişiga qolgan vaqt"><Icon name="clock" />{mm}</span>
        <button type="button" className="a-btn a-btn--sm kx-bar__lock" onClick={lock}><Icon name="lock" />Yopiş</button>
      </div>
    </div>
  );
}

export function StatusPill({ status }) {
  const s = STATUS[status] ?? { label: status, tone: 'muted', icon: 'dot' };
  return <span className={`a-badge a-badge--${s.tone}`}><Icon name={s.icon} />{s.label}</span>;
}

export const num = (n) => (n ?? 0).toLocaleString('ru-RU').replace(/ /g, ' ');
