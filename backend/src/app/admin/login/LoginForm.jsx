'use client';

import { useState } from 'react';
import { Icon, api } from '@/components/ui';

/** Tashqi saytga yo'naltirib yubormaslik uchun: faqat /admin ichidagi manzil */
const safeNext = () => {
  const next = new URLSearchParams(window.location.search).get('next');
  return next && /^\/admin(\/|$)/.test(next) ? next : '/admin';
};

export default function LoginForm({ demo }) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [needCode, setNeedCode] = useState(false);
  const [code, setCode] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await api('/auth/login', { method: 'POST', body: { phone, password, code: needCode ? code : undefined } });
      window.location.href = safeNext();
    } catch (err) {
      if (err.fields?.code) setNeedCode(true);
      // Birinchi bosqich o'tdi: bu xato emas, keyingi maydonga taklif
      setError(err.fields?.code && !needCode ? '' : err.message);
      setCode('');
      setBusy(false);
    }
  };

  return (
    <main className="a-login">
      <section className="a-login__art" aria-hidden="true">
        <div className="a-login__ornament" />
        <div className="a-login__art-body">
          <img src="/logo.png" alt="" width="92" height="92" />
          <p>O‘zbekiston Respublikasi Fanlar akademiyasi huzuridagi</p>
          <h2>Oliy attestatsiya komissiyasi</h2>
        </div>
      </section>

      <section className="a-login__panel">
        <form className="a-login__form" onSubmit={submit}>
          <img className="a-login__mark" src="/logo.png" alt="" width="56" height="56" />
          <h1>Boshqaruv paneli</h1>
          <p className="a-login__lead">Davom etish uchun telefon raqam va parolingizni kiriting</p>

          {error && <p className="a-login__error" role="alert"><Icon name="alert" />{error}</p>}

          <div className="a-field">
            <label htmlFor="phone">Telefon raqam</label>
            <div className="a-inputic">
              <Icon name="phone" />
              <input id="phone" type="tel" inputMode="tel" autoComplete="username" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+998 90 123 45 67" autoFocus />
            </div>
          </div>

          <div className="a-field">
            <label htmlFor="password">Parol</label>
            <div className="a-inputic">
              <Icon name="lock" />
              <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Parolingiz" />
              <button type="button" className="a-inputic__toggle" onClick={() => setShow((v) => !v)} aria-label={show ? 'Parolni yashirish' : 'Parolni ko‘rsatish'} aria-pressed={show}>
                <Icon name={show ? 'eyeOff' : 'eye'} />
              </button>
            </div>
          </div>

          {needCode && (
            <div className="a-field">
              <label htmlFor="code">Tasdiq kodi</label>
              <div className="a-inputic">
                <Icon name="shield" />
                <input id="code" autoComplete="one-time-code" required autoFocus value={code} onChange={(e) => setCode(e.target.value)} placeholder="Ilovadagi 6 xonali kod" />
              </div>
              <small>Telefon yo‘q bo‘lsa, zaxira kodni kiriting</small>
            </div>
          )}

          <button type="submit" className="a-btn a-btn--block" disabled={busy}>
            {busy && <Icon name="spin" spin />}{busy ? 'Tekshirilmoqda…' : 'Kirish'}
          </button>

          {demo && (
            <button type="button" className="a-login__demo" onClick={() => { setPhone(demo.phone); setPassword(demo.password); setError(''); }}>
              <span><Icon name="info" /> Demo uchun kirish ma’lumotlari</span>
              <b>{demo.phone}</b>
              <b>Parol: {demo.password}</b>
              <small>Bosing — maydonlar to‘ldiriladi</small>
            </button>
          )}
        </form>
      </section>
    </main>
  );
}
