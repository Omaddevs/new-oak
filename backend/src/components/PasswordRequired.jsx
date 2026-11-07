'use client';

import { useState } from 'react';
import { useAdmin } from './AdminShell';
import { Field, PageHead, SaveButton, api, useFeedback } from './ui';

/** Paroli talablarga javob bermaydigan foydalanuvchiga panel o'rniga ko'rsatiladi */
export default function PasswordRequired() {
  const { user } = useAdmin();
  const { toast } = useFeedback();
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', repeat: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => {
    setPw((p) => ({ ...p, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: false }));
  };

  const save = async (e) => {
    e.preventDefault();
    if (pw.newPassword !== pw.repeat) {
      setErrors({ repeat: true });
      toast('Yangi parollar bir xil emas', 'err');
      return;
    }
    setSaving(true);
    try {
      await api('/profile', { method: 'PATCH', body: { name: user.name, currentPassword: pw.currentPassword, newPassword: pw.newPassword } });
      window.location.href = '/admin';
    } catch (err) {
      setErrors(err.fields ?? {});
      toast(err.message, 'err');
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} noValidate style={{ maxWidth: 620 }}>
      <PageHead title="Parolni almashtiring" desc="Parolingiz xavfsizlik talablariga javob bermaydi. Panelni ochish uchun yangi parol o‘rnating." />
      <div className="a-stack">
        <section className="a-card a-section a-stack">
          <Field label="Joriy parol" required error={errors.currentPassword}><input type="password" value={pw.currentPassword} onChange={set('currentPassword')} autoComplete="current-password" autoFocus /></Field>
          <Field label="Yangi parol" required error={errors.newPassword} hint="Kamida 12 belgi, harf va raqam"><input type="password" value={pw.newPassword} onChange={set('newPassword')} autoComplete="new-password" /></Field>
          <Field label="Yangi parolni takrorlang" required error={errors.repeat}><input type="password" value={pw.repeat} onChange={set('repeat')} autoComplete="new-password" /></Field>
        </section>
        <div><SaveButton saving={saving}>Parolni saqlash</SaveButton></div>
      </div>
    </form>
  );
}
