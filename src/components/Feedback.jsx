import { useState } from 'react';
import Icon from './Icon';
import Reveal from './Reveal';
import SmartLink from './SmartLink';
import { FAQ, FAQ_URL } from '../data/content';

// Forma maydonlari oak.uz/contact sahifasidagi forma bilan bir xil: FISh, Email, Mavzu, Matn
const EMPTY = { name: '', email: '', subject: '', msg: '' };

export default function Feedback() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [open, setOpen] = useState(0);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: false }));
  };

  const submit = async (e) => {
    e.preventDefault();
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
    // TODO: backend API manzilini ulang, masalan:
    // await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setStatus({ ok: true, text: 'Murojaatingiz qabul qilindi. Rahmat!' });
    setForm(EMPTY);
  };

  return (
    <section className="section news-section feedback-section" id="feedback">
      <div className="container container--narrow">
        <h2 className="section__title section__title--center">Biz bilan bog‘laning</h2>
        <div className="feedback">
          <Reveal as="form" className="fform" onSubmit={submit} noValidate>
            <div className="fform__head">
              <span className="fform__badge"><Icon name="forum" /></span>
              <h3>Murojaat yuborish</h3>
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
            <button type="submit" className="btn"><Icon name="send" />Yuborish</button>
            {status && <p className={`fform__status ${status.ok ? 'is-ok' : 'is-err'}`} role="status">{status.text}</p>}
          </Reveal>

          <div className="faq" id="faq">
            {FAQ.map((f, i) => (
              <div key={f.q} className={`faq__item ${open === i ? 'is-open' : ''}`}>
                <button className="faq__q" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
                  <span>{f.q}</span>
                  <Icon name="chevron" />
                </button>
                <div className="faq__a">
                  <div>
                    <div className="faq__body">
                      {f.a.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <SmartLink href={FAQ_URL} className="section__more faq__more">Barcha savollar <Icon name="chevronR" size="sm" /></SmartLink>
          </div>
        </div>
      </div>
    </section>
  );
}
