// Tasdiqlaş vidjetlari: e-mail kodi (texnik topşiriq: "E-mail manzili tasdiqlanişi") va ilmiy identifikatorlarni tekşiriş.
import { useEffect, useRef, useState } from 'react';
import Icon from '../Icon';
import { isOrcid, orcidId, scopusId } from '../../../backend/src/lib/expert-meta.js';
import { foldScript } from '../../i18n/translit';
import { L } from './ui';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const VERIFY_ERRORS = {
  duplicate: 'Şu telefon raqami yoki e-mail bilan ariza allaqaçon yuborilgan. Holatini “Ariza holati” bölimida tekşiring.',
  rate: 'Juda köp uriniş. Birozdan keyin qayta urinib köring.',
  mail: 'Xatni yuborib bölmadi. Manzilni tekşirib, qayta urinib köring.',
  email: 'E-mail manzilini töğri kiriting.',
  expired: 'Kod muddati tugagan. Yangi kod oling.',
  attempts: 'Urinişlar soni tugadi. Yangi kod oling.',
  code: 'Kod notöğri.',
};

let requiredCache = null;
/** Saytda e-mail tasdiqlaş yoqilganmi (server poçtasi sozlangan) */
export function useVerifyRequired() {
  const [required, setRequired] = useState(requiredCache);
  useEffect(() => {
    if (requiredCache !== null) return;
    fetch('/api/experts/verify').then((r) => r.json()).then((d) => { requiredCache = Boolean(d.required); setRequired(requiredCache); })
      .catch(() => { requiredCache = false; setRequired(false); });
  }, []);
  return required;
}

async function post(body) {
  const res = await fetch('/api/experts/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok && data.ok, ...data };
}

/** E-mail tasdiqlaş: kod yuboriş → 6 xonali kod → tasdiqlandi */
export function EmailVerify({ email, phone, verified, onVerified, error }) {
  const [phase, setPhase] = useState('idle'); // idle | sent
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState('');
  const [msg, setMsg] = useState('');
  const [devCode, setDevCode] = useState('');
  const [wait, setWait] = useState(0);
  const codeRef = useRef(null);
  const valid = EMAIL.test(email);

  // Manzil özgarsa, jarayon boşidan
  useEffect(() => { setPhase('idle'); setCode(''); setMsg(''); setDevCode(''); }, [email]);
  useEffect(() => {
    if (wait <= 0) return undefined;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const send = async () => {
    setBusy(true); setMsg('');
    try {
      const r = await post({ action: 'send', email, phone });
      if (r.ok) {
        setPhase('sent'); setCode(''); setDevCode(r.devCode ?? ''); setWait(60);
        requestAnimationFrame(() => codeRef.current?.focus());
      } else if (r.error === 'wait') {
        setPhase('sent'); setWait(r.retryIn ?? 60);
      } else setMsg(VERIFY_ERRORS[r.error] ?? VERIFY_ERRORS.mail);
    } catch {
      setMsg('Internet aloqasini tekşiring.');
    } finally { setBusy(false); }
  };

  const check = async (value = code) => {
    if (value.length !== 6) return;
    setBusy(true); setMsg('');
    try {
      const r = await post({ action: 'check', email, code: value });
      if (r.ok && r.token) { onVerified(r.token); setPhase('idle'); }
      else {
        setMsg(`${VERIFY_ERRORS[r.error] ?? VERIFY_ERRORS.code}${r.error === 'code' && r.left ? ` Yana ${r.left} ta uriniş qoldi.` : ''}`);
        if (r.error !== 'code') setPhase('idle');
        setCode('');
      }
    } catch {
      setMsg('Internet aloqasini tekşiring.');
    } finally { setBusy(false); }
  };

  if (verified) {
    return (
      <div className="xp-verify is-done" data-path="personal.emailVerified">
        <span className="xp-verify__ic" aria-hidden="true"><Icon name="userCheck" /></span>
        <div className="xp-verify__text"><b>{L('E-mail tasdiqlandi')}</b><small>{email}</small></div>
      </div>
    );
  }

  return (
    <div className={`xp-verify${error ? ' is-invalid' : ''}`} data-path="personal.emailVerified">
      <span className="xp-verify__ic" aria-hidden="true"><Icon name="mail" /></span>
      <div className="xp-verify__text">
        <b>{L('E-mail manzilini tasdiqlang')} <em className="xp-req" aria-hidden="true">*</em></b>
        <small>
          {phase === 'sent'
            ? <>{L('6 xonali kod yuborildi:')} <strong>{email}</strong>. {L('“Spam” papkasini ham tekşiring.')}</>
            : L(valid ? 'Manzilingizga 6 xonali tasdiqlaş kodi yuboriladi' : 'Avval e-mail manzilini kiriting')}
        </small>
        {devCode && <small className="xp-verify__dev">{L('Sinov rejimi (poçta sozlanmagan): kod')} <code>{devCode}</code></small>}
        {(msg || error) && <small className="xp-err" role="alert">{L(msg || 'E-mail manzilini tasdiqlang')}</small>}
      </div>
      {phase === 'sent' ? (
        <div className="xp-verify__code">
          <input
            ref={codeRef} type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="000000"
            value={code} aria-label={L('Tasdiqlaş kodi')}
            onChange={(e) => { const v = e.target.value.replace(/\D/g, '').slice(0, 6); setCode(v); if (v.length === 6) check(v); }}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); check(); } }}
          />
          <button type="button" className="xp-pill xp-pill--solid" disabled={busy || code.length !== 6} onClick={() => check()}>
            {L('Tasdiqlaş')}
          </button>
          <button type="button" className="xp-link" disabled={busy || wait > 0} onClick={send}>
            {wait > 0 ? L(`Qayta yuboriş (${wait} s)`) : L('Qayta yuboriş')}
          </button>
        </div>
      ) : (
        <button type="button" className="xp-pill xp-pill--solid" disabled={!valid || busy} onClick={send}>
          <Icon name="send" size="sm" />{L(busy ? 'Yuborilmoqda…' : 'Kod yuboriş')}
        </button>
      )}
    </div>
  );
}

/** ORCID profilini ORCID reyestridan tekşiriş va ism-familiya bilan soliştiriş */
export function OrcidCheck({ value, lastName, firstName }) {
  const [state, setState] = useState({ id: '', busy: false, data: null, error: '' });
  const ok = isOrcid(value);
  const id = ok ? orcidId(value) : '';
  if (!ok) return null;
  const current = state.id === id ? state : { id, busy: false, data: null, error: '' };

  const run = async () => {
    setState({ id, busy: true, data: null, error: '' });
    try {
      const res = await fetch(`/api/experts/orcid?id=${encodeURIComponent(id)}`);
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d.ok) throw new Error(d.error === 'rate' ? 'Juda köp uriniş. Birozdan keyin qayta urinib köring.' : 'ORCID reyestri hozir javob bermadi. Keyinroq urinib köring.');
      setState({ id, busy: false, data: d, error: '' });
    } catch (e) {
      setState({ id, busy: false, data: null, error: e.message });
    }
  };

  const d = current.data;
  // Ism lotin yoki kirillda bölişi mumkin: ikkalasi ham bir xil yozuvga keltirib soliştiriladi
  const fold = (s) => foldScript(s).replace(/[^a-zöğşç]/g, '');
  const owner = d?.name ? fold(d.name) : '';
  const matches = owner && [lastName, firstName].some((n) => fold(n).length > 2 && owner.includes(fold(n).slice(0, 4)));

  return (
    <div className="xp-idcheck">
      {!d && (
        <button type="button" className="xp-link" onClick={run} disabled={current.busy}>
          <Icon name="shield" size="sm" />{L(current.busy ? 'Tekşirilmoqda…' : 'ORCID reyestrida tekşiriş')}
        </button>
      )}
      {current.error && <small className="xp-err">{L(current.error)}</small>}
      {d && !d.found && <small className="xp-err">{L('Bu ORCID ID reyestrda topilmadi')}</small>}
      {d?.found && (
        <small className={matches || !d.name ? 'xp-idcheck__ok' : 'xp-idcheck__warn'}>
          <Icon name={matches || !d.name ? 'check' : 'alert'} size="sm" />
          {d.name ? <>{L('Profil egasi:')} <b>{d.name}</b></> : L('Profil topildi (ism yaşirilgan)')}
          {d.works != null && <> · {d.works} {L('ta iş')}</>}
          {d.name && !matches && <> — {L('arizadagi ism bilan mos kelmadi, tekşiring')}</>}
          {' '}<a href={`https://orcid.org/${id}`} target="_blank" rel="noopener noreferrer">{L('ochiş')} ↗</a>
        </small>
      )}
    </div>
  );
}

/** Scopus Author ID: to'g'ri bo'lsa, profilni ochiş havolasi */
export function ScopusLink({ value }) {
  const id = scopusId(value);
  if (!id) return null;
  return (
    <div className="xp-idcheck">
      <a className="xp-link" href={`https://www.scopus.com/authid/detail.uri?authorId=${id}`} target="_blank" rel="noopener noreferrer">
        <Icon name="external" size="sm" />{L('Scopus profilini ochib tekşiriş')}
      </a>
    </div>
  );
}
