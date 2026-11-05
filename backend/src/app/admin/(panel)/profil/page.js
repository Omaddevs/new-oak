'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAdmin } from '@/components/AdminShell';
import { Field, PageHead, SaveButton, api, useFeedback } from '@/components/ui';
import { formatPhone } from '@/lib/password-format';
import { ROLES } from '@/lib/roles';

export default function ProfilePage() {
  const { user } = useAdmin();
  const router = useRouter();
  const { toast } = useFeedback();
  const [name, setName] = useState(user.name);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', repeat: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const setP = (k) => (e) => {
    setPw((p) => ({ ...p, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: false }));
  };

  const save = async (e) => {
    e.preventDefault();
    if (pw.newPassword && pw.newPassword !== pw.repeat) {
      setErrors({ repeat: true });
      toast('Yangi parollar bir xil emas', 'err');
      return;
    }
    setSaving(true);
    try {
      await api('/profile', { method: 'PATCH', body: { name, currentPassword: pw.currentPassword, newPassword: pw.newPassword } });
      setPw({ currentPassword: '', newPassword: '', repeat: '' });
      toast(pw.newPassword ? 'Parol o‘zgartirildi' : 'Saqlandi');
      router.refresh();
    } catch (err) {
      setErrors(err.fields ?? {});
      toast(err.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} noValidate style={{ maxWidth: 620 }}>
      <PageHead title="Profil" desc={`${ROLES[user.role]?.label} · ${formatPhone(user.phone)}`} />
      <div className="a-stack">
        <section className="a-card a-section">
          <h2>Shaxsiy ma’lumotlar</h2>
          <Field label="F.I.Sh." required error={errors.name}><input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></Field>
        </section>
        <section className="a-card a-section a-stack">
          <h2 style={{ marginBottom: 0 }}>Parolni almashtirish</h2>
          <Field label="Joriy parol" error={errors.currentPassword}><input type="password" value={pw.currentPassword} onChange={setP('currentPassword')} autoComplete="current-password" /></Field>
          <Field label="Yangi parol" error={errors.newPassword} hint="Kamida 8 belgi"><input type="password" value={pw.newPassword} onChange={setP('newPassword')} autoComplete="new-password" /></Field>
          <Field label="Yangi parolni takrorlang" error={errors.repeat}><input type="password" value={pw.repeat} onChange={setP('repeat')} autoComplete="new-password" /></Field>
        </section>
        <div><SaveButton saving={saving} /></div>
      </div>
    </form>
  );
}
