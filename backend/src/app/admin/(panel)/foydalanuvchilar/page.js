'use client';

import { useState } from 'react';
import { useAdmin } from '@/components/AdminShell';
import { Field, Icon, LoadState, Modal, PageHead, SaveButton, api, useFeedback, useLoad } from '@/components/ui';
import { fmtDateTime } from '@/lib/format';
import { formatPhone } from '@/lib/password-format';
import { ROLES } from '@/lib/roles';

function UserForm({ item, onClose, onSaved }) {
  const { toast } = useFeedback();
  const [form, setForm] = useState({
    name: item?.name ?? '',
    phone: item ? formatPhone(item.phone) : '',
    role: item?.role ?? 'editor',
    active: item ? Boolean(item.active) : true,
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: false }));
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (item) await api(`/users/${item.id}`, { method: 'PUT', body: form });
      else await api('/users', { method: 'POST', body: form });
      toast('Saqlandi');
      onSaved();
    } catch (err) {
      setErrors(err.fields ?? {});
      toast(err.message, 'err');
      setSaving(false);
    }
  };

  return (
    <Modal title={item ? 'Foydalanuvchini tahrirlash' : 'Yangi foydalanuvchi'} onClose={onClose} size="sm">
      <form className="a-stack" onSubmit={save} noValidate>
        <Field label="F.I.Sh." required error={errors.name}><input value={form.name} onChange={set('name')} autoComplete="off" /></Field>
        <Field label="Telefon raqam" required error={errors.phone} hint="Tizimga shu raqam bilan kiradi"><input type="tel" value={form.phone} onChange={set('phone')} placeholder="+998 90 123 45 67" autoComplete="off" /></Field>
        <Field label="Rol" required error={errors.role} hint={ROLES[form.role]?.hint}>
          <select value={form.role} onChange={set('role')}>
            {Object.entries(ROLES).map(([k, r]) => <option key={k} value={k}>{r.label}</option>)}
          </select>
        </Field>
        <Field label={item ? 'Yangi parol' : 'Parol'} required={!item} error={errors.password} hint={item ? 'O‘zgartirmaslik uchun bo‘sh qoldiring. Kamida 12 belgi, harf va raqam.' : 'Kamida 12 belgi, harf va raqam'}>
          <input type="password" value={form.password} onChange={set('password')} autoComplete="new-password" />
        </Field>
        {item && (
          <label className="a-check">
            <input type="checkbox" checked={form.active} onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))} />
            Faol (o‘chirilsa tizimga kira olmaydi)
          </label>
        )}
        <div className="a-modal__foot">
          <button type="button" className="a-btn a-btn--ghost" onClick={onClose}>Bekor qilish</button>
          <SaveButton saving={saving} />
        </div>
      </form>
    </Modal>
  );
}

export default function UsersPage() {
  const { user: me } = useAdmin();
  const { toast, confirm } = useFeedback();
  const { data, loading, error, reload } = useLoad('/users');
  const [editing, setEditing] = useState(null);

  const remove = async (u) => {
    const ok = await confirm({ title: 'Foydalanuvchini o‘chirish', text: `${u.name} tizimdan butunlay o‘chiriladi.`, action: 'O‘chirish', danger: true });
    if (!ok) return;
    try {
      await api(`/users/${u.id}`, { method: 'DELETE' });
      toast('Foydalanuvchi o‘chirildi');
      reload();
    } catch (e) { toast(e.message, 'err'); }
  };

  const resetTwoFactor = async (u) => {
    const ok = await confirm({ title: 'Ikki bosqichli tasdiqni tiklash', text: `${u.name} tizimdan chiqariladi va keyingi kirishda tasdiqni qaytadan yoqadi. Buni faqat shaxsini tekshirgandan keyin qiling: telefon yo‘qolgan bo‘lishi kerak.`, action: 'Tiklash', danger: true });
    if (!ok) return;
    try {
      await api(`/users/${u.id}/two-factor`, { method: 'DELETE' });
      toast('Tiklandi');
      reload();
    } catch (e) { toast(e.message, 'err'); }
  };

  return (
    <>
      <PageHead title="Foydalanuvchilar" desc="Admin panelga kirish huquqi va rollar">
        <button type="button" className="a-btn" onClick={() => setEditing({})}><Icon name="plus" />Yangi foydalanuvchi</button>
      </PageHead>
      <section className="a-card">
        <LoadState loading={loading} error={error} onRetry={reload} empty={!data?.items?.length}>
          <div className="a-tablewrap">
            <table className="a-table">
              <thead><tr><th>Foydalanuvchi</th><th>Rol</th><th className="a-hide-sm">Holat</th><th className="a-hide-sm">Oxirgi kirish</th><th /></tr></thead>
              <tbody>
                {data?.items.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <button type="button" className="a-table__title" style={{ textAlign: 'left' }} onClick={() => setEditing(u)}>{u.name}{u.id === me.id ? ' (siz)' : ''}</button>
                      <span className="a-table__sub">{formatPhone(u.phone)}</span>
                    </td>
                    <td className="a-table__nowrap">{ROLES[u.role]?.label}</td>
                    <td className="a-hide-sm">
                      {u.active
                        ? <span className="a-badge a-badge--good"><Icon name="done" />Faol</span>
                        : <span className="a-badge a-badge--bad"><Icon name="reject" />Bloklangan</span>}
                      {u.is_demo === 1 && <> <span className="a-badge a-badge--warn"><Icon name="alert" />Demo parol</span></>}
                      {u.totp_enabled === 1
                        ? <> <span className="a-badge a-badge--good"><Icon name="lock" />2FA</span></>
                        : <> <span className="a-badge a-badge--muted"><Icon name="lock" />2FA yo‘q</span></>}
                    </td>
                    <td className="a-hide-sm a-table__nowrap">{fmtDateTime(u.last_login_at)}</td>
                    <td className="a-table__actions">
                      {u.totp_enabled === 1 && u.id !== me.id && <button type="button" className="a-iconbtn" onClick={() => resetTwoFactor(u)} aria-label="Ikki bosqichli tasdiqni tiklash" title="Ikki bosqichli tasdiqni tiklash"><Icon name="restore" /></button>}
                      <button type="button" className="a-iconbtn" onClick={() => setEditing(u)} aria-label="Tahrirlash"><Icon name="edit" /></button>
                      {u.id !== me.id && <button type="button" className="a-iconbtn a-iconbtn--danger" onClick={() => remove(u)} aria-label="O‘chirish"><Icon name="trash" /></button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </LoadState>
      </section>
      {editing && <UserForm item={editing.id ? editing : null} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); reload(); }} />}
    </>
  );
}
