'use client';

import { useState } from 'react';
import TwoFactorSetup, { RecoveryCodes } from './TwoFactorSetup';
import { Field, LoadState, SaveButton, api, useFeedback, useLoad } from './ui';

/** Profil sahifasi: holat, zaxira kodlarni yangilash, ishlab chiqishda yoqish */
export default function TwoFactorSection() {
  const { toast } = useFeedback();
  const { data, loading, error, reload } = useLoad('/two-factor');
  const [form, setForm] = useState(null);
  const [codes, setCodes] = useState(null);
  const [adding, setAdding] = useState(false);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const renew = async (e) => {
    e.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const r = await api('/two-factor', { method: 'POST', body: { action: 'recovery', ...form } });
      setCodes(r.recoveryCodes);
      setForm(null);
    } catch (err) {
      setErrors(err.fields ?? {});
      toast(err.message, 'err');
    } finally {
      setSaving(false);
    }
  };

  const finish = () => { setCodes(null); setAdding(false); reload(); };

  return (
    <section className="a-card a-section a-stack">
      <h2 style={{ marginBottom: 0 }}>Ikki bosqichli tasdiq</h2>
      <LoadState loading={loading} error={error} onRetry={reload} empty={!data}>
        {codes && <RecoveryCodes codes={codes} onDone={finish} doneLabel="Yopish" />}
        {!codes && data?.enabled && !form && (
          <>
            <p>Yoqilgan. Zaxira kodlar qoldi: <b>{data.recoveryLeft}</b> ta.</p>
            <div><button type="button" className="a-btn a-btn--ghost" onClick={() => setForm({ password: '', code: '' })}>Zaxira kodlarni yangilash</button></div>
          </>
        )}
        {!codes && form && (
          <div className="a-stack">
            <Field label="Parolingiz" required error={errors.password}><input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="current-password" /></Field>
            <Field label="Ilovadagi 6 xonali kod" required error={errors.code}><input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.replace(/\D/g, '').slice(0, 6) })} inputMode="numeric" autoComplete="one-time-code" /></Field>
            <div className="a-head__actions">
              <button type="button" className="a-btn a-btn--ghost" onClick={() => setForm(null)}>Bekor qilish</button>
              <SaveButton type="button" saving={saving} onClick={renew}>Yangilash</SaveButton>
            </div>
          </div>
        )}
        {!codes && data && !data.enabled && (adding
          ? <TwoFactorSetup onDone={finish} />
          : (
            <>
              <p>Yoqilmagan.</p>
              <div><button type="button" className="a-btn a-btn--ghost" onClick={() => setAdding(true)}>Yoqish</button></div>
            </>
          ))}
      </LoadState>
    </section>
  );
}
