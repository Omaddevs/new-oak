'use client';

import { useState } from 'react';
import { Field, Icon, SaveButton, api, useFeedback } from './ui';

/** Zaxira kodlar faqat bir marta ko'rsatiladi */
export function RecoveryCodes({ codes, onDone, doneLabel = 'Saqlab oldim' }) {
  const { toast } = useFeedback();
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(codes.join('\n'));
      toast('Nusxa olindi');
    } catch {
      toast('Nusxa olib bo‘lmadi, qo‘lda yozib oling', 'err');
    }
  };
  return (
    <div className="a-stack">
      <p>Telefon yo‘qolsa, shu kodlar bilan kirasiz. Har biri bir marta ishlaydi va boshqa ko‘rsatilmaydi. Ularni xavfsiz joyga yozib qo‘ying.</p>
      <ul className="a-codes" aria-label="Zaxira kodlar">{codes.map((c) => <li key={c}><code>{c}</code></li>)}</ul>
      <div className="a-head__actions">
        <button type="button" className="a-btn a-btn--ghost" onClick={copy}><Icon name="copy" />Nusxa olish</button>
        <button type="button" className="a-btn" onClick={onDone}><Icon name="check" />{doneLabel}</button>
      </div>
    </div>
  );
}

/** Yoqish: parol → QR va birinchi kod → zaxira kodlar */
export default function TwoFactorSetup({ onDone }) {
  const { toast } = useFeedback();
  const [setup, setSetup] = useState(null);
  const [codes, setCodes] = useState(null);
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const send = (body, then) => async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      then(await api('/two-factor', { method: 'POST', body }));
    } catch (err) {
      setErrors(err.fields ?? {});
      toast(err.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  if (codes) return <RecoveryCodes codes={codes} onDone={onDone} />;

  if (!setup) {
    return (
      <form className="a-stack" onSubmit={send({ action: 'start', password }, (r) => { setSetup(r); setPassword(''); })} noValidate>
        <Field label="Parolingiz" required error={errors.password}>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        </Field>
        <div><SaveButton saving={saving} icon="right">Davom etish</SaveButton></div>
      </form>
    );
  }

  return (
    <form className="a-stack" onSubmit={send({ action: 'confirm', code }, (r) => setCodes(r.recoveryCodes))} noValidate>
      <p>Telefoningizdagi autentifikator ilovasi (masalan, Google Authenticator yoki Microsoft Authenticator) bilan QR-kodni skanerlang.</p>
      <img className="a-qr" src={setup.qr} alt="Ilovaga qo‘shish uchun QR-kod" width="220" height="220" />
      <p>Skanerlab bo‘lmasa, kalitni qo‘lda kiriting: <code className="a-secret">{setup.secret}</code></p>
      <Field label="Ilovadagi 6 xonali kod" required error={errors.code}>
        <input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" />
      </Field>
      <div><SaveButton saving={saving} disabled={saving || code.length !== 6}>Yoqish</SaveButton></div>
    </form>
  );
}
