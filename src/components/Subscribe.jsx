import { useEffect, useId, useState } from 'react';
import Icon from './Icon';
import { LANG, t } from '../i18n';

// "Yangiliklarga obuna bo'lish" (eski oak.uz yon panelidagi forma). Admin panelda e-pochta sozlanmaguncha ko'rinmaydi.
export default function Subscribe() {
  const uid = useId();
  const [enabled, setEnabled] = useState(false);
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState(''); // Robotlar uchun yashirin maydon
  const [status, setStatus] = useState(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch('/api/obuna')
      .then((r) => (r.ok ? r.json() : null))
      .then((r) => { if (alive) setEnabled(Boolean(r?.enabled)); })
      .catch(() => {});
    return () => { alive = false; };
  }, []);

  if (!enabled) return null;

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const value = email.trim();
    if (!/^\S+@\S+\.\S+$/.test(value)) {
      setStatus({ ok: false, text: t('sub.invalid') });
      return;
    }
    setSending(true);
    setStatus(null);
    try {
      const res = await fetch('/api/obuna', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: value, lang: LANG, website }),
      });
      if (res.status === 400) throw Object.assign(new Error(), { invalid: true });
      if (!res.ok) throw new Error(String(res.status));
      setStatus({ ok: true, text: t('sub.ok') });
      setEmail('');
    } catch (err) {
      setStatus({ ok: false, text: err.invalid ? t('sub.invalid') : t('sub.failed') });
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="fsub" aria-labelledby={`${uid}-t`}>
      <span className="fsub__ic" aria-hidden="true"><Icon name="mail" /></span>
      <div className="fsub__text">
        <h2 id={`${uid}-t`}>{t('sub.title')}</h2>
        <p>{t('sub.desc')}</p>
      </div>
      <form className="fsub__form" onSubmit={submit} noValidate>
        <label htmlFor={`${uid}-e`} className="a11y-sr">{t('sub.placeholder')}</label>
        <input
          id={`${uid}-e`}
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setStatus(null); }}
          placeholder={t('sub.placeholder')}
          aria-invalid={status && !status.ok ? true : undefined}
          aria-describedby={status ? `${uid}-s` : undefined}
          required
        />
        <input type="text" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} className="fsub__hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
        <button type="submit" className="btn" disabled={sending}>
          <Icon name="send" />{sending ? t('sub.sending') : t('sub.btn')}
        </button>
        {status && <p id={`${uid}-s`} className={`fsub__status ${status.ok ? 'is-ok' : 'is-err'}`} role="status">{status.text}</p>}
      </form>
    </section>
  );
}
