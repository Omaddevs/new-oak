import { useState } from 'react';
import Icon from './Icon';
import Reveal from './Reveal';

// Forma maydonlari oak.uz/contact sahifasidagi forma bilan bir xil: FISh, Email, Mavzu, Matn
const EMPTY = { name: '', email: '', subject: '', msg: '', website: '' };

/** Murojaat formasi: bosh sahifa, "Bog'lanish" va takliflar sahifasida ishlatiladi */
export default function ContactForm({ title = 'Murojaat yuborish', subject = '', okText = 'Murojaatingiz qabul qilindi. Rahmat!' }) {
  const blank = { ...EMPTY, subject };
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [sending, setSending] = useState(false);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: false }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (sending) return;
    const er = {
      name: form.name.trim().length < 3,
      email: !/^\S+@\S+\.\S+$/.test(form.email),
      subject: form.subject.trim().length < 2,
      msg: form.msg.trim().length < 5,
    };
    setErrors(er);
    if (Object.values(er).some(Boolean)) {
      setStatus({ ok: false, text: 'Iltimos, barcha maydonlarni to‘g‘ri to‘ldiring' });
      return;
    }
    setSending(true);
    setStatus(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus({ ok: true, text: okText });
      setForm(blank);
    } catch {
      // Kiritilgan matn saqlanib qoladi — foydalanuvchi qayta urinishi mumkin
      setStatus({ ok: false, text: 'Murojaatni yuborib bo‘lmadi. Birozdan keyin qayta urinib ko‘ring.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <Reveal as="form" className="fform" onSubmit={submit} noValidate>
      <div className="fform__head">
        <span className="fform__badge"><Icon name="forum" /></span>
        <h3>{title}</h3>
      </div>
      <label className="field">FISh *
        <input className={errors.name ? 'is-invalid' : ''} value={form.name} onChange={set('name')} placeholder="Kiriting" />
      </label>
      <div className="field-row">
        <label className="field">Email *
          <input type="email" className={errors.email ? 'is-invalid' : ''} value={form.email} onChange={set('email')} placeholder="example@email.uz" />
        </label>
        <label className="field">Mavzu *
          <input className={errors.subject ? 'is-invalid' : ''} value={form.subject} onChange={set('subject')} placeholder="Kiriting" />
        </label>
      </div>
      <label className="field">Matn *
        <textarea rows={4} className={errors.msg ? 'is-invalid' : ''} value={form.msg} onChange={set('msg')} placeholder="Kiriting" />
      </label>
      {/* Botlar uchun yashirin maydon */}
      <input type="text" name="website" value={form.website} onChange={set('website')} tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1 }} />
      <button type="submit" className="btn" disabled={sending}><Icon name="send" />{sending ? 'Yuborilmoqda…' : 'Yuborish'}</button>
      {status && <p className={`fform__status ${status.ok ? 'is-ok' : 'is-err'}`} role="status">{status.text}</p>}
    </Reveal>
  );
}
