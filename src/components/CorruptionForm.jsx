import { useRef, useState } from 'react';
import Icon from './Icon';
import { ORG } from '../data/content';

const EMPTY = { type: 'jismoniy', name: '', address: '', phone: '', email: '', message: '', website: '' };

const validate = (f) => ({
  name: f.name.trim().length < 3,
  address: f.address.trim().length < 3,
  phone: f.phone.replace(/\D/g, '').length < 7,
  email: !/^\S+@\S+\.\S+$/.test(f.email.trim()),
  message: f.message.trim().length < 5,
});

/** Korrupsiya holatlari bo'yicha murojaat formasi (maydonlar oak.uz/corruption bilan bir xil) */
export default function CorruptionForm({ block }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  // idle | sending | sent | invalid | failed
  const [state, setState] = useState('idle');
  const formRef = useRef(null);
  const legal = form.type === 'yuridik';

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((er) => ({ ...er, [k]: false }));
    if (state !== 'sending') setState('idle');
  };

  const submit = async (e) => {
    e.preventDefault();
    if (state === 'sending') return;
    const er = validate(form);
    setErrors(er);
    const firstBad = Object.keys(er).find((k) => er[k]);
    if (firstBad) {
      setState('invalid');
      formRef.current?.elements[firstBad]?.focus();
      return;
    }
    setState('sending');
    try {
      const res = await fetch('/api/corruption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error(String(res.status));
      setForm(EMPTY);
      setState('sent');
    } catch {
      // Kiritilgan matn saqlanib qoladi — foydalanuvchi qayta urinishi mumkin
      setState('failed');
    }
  };

  const field = (k, label, props = {}) => (
    <label className="cform__field">
      <span>{label} <em aria-hidden="true">*</em></span>
      <input
        name={k}
        value={form[k]}
        onChange={set(k)}
        required
        aria-invalid={errors[k] || undefined}
        {...props}
      />
    </label>
  );

  return (
    <section className="ipage__block" id="murojaat">
      <h2 className="ipage__h2">
        <span className="ipage__h2-ic"><Icon name={block.icon} /></span>
        {block.title}
      </h2>

      <form ref={formRef} className="cform" onSubmit={submit} noValidate>
        <fieldset className="cform__types">
          <legend>Shaxs turini tanlang <em aria-hidden="true">*</em></legend>
          <label className={!legal ? 'is-active' : ''}>
            <input type="radio" name="type" value="jismoniy" checked={!legal} onChange={set('type')} />
            <Icon name="users" size="sm" />Jismoniy shaxs
          </label>
          <label className={legal ? 'is-active' : ''}>
            <input type="radio" name="type" value="yuridik" checked={legal} onChange={set('type')} />
            <Icon name="building" size="sm" />Yuridik shaxs
          </label>
        </fieldset>

        {field('name', legal ? 'Yuridik shaxsning nomi' : 'Ariza beruvchi F.I.Sh', {
          autoComplete: legal ? 'organization' : 'name',
        })}
        {field('address', 'Manzilingiz', { autoComplete: 'street-address' })}
        <div className="cform__row">
          {field('phone', 'Telefon', { type: 'tel', autoComplete: 'tel', inputMode: 'tel', placeholder: '+998' })}
          {field('email', 'Email', { type: 'email', autoComplete: 'email', placeholder: 'example@email.uz' })}
        </div>
        <label className="cform__field">
          <span>Murojaat matni <em aria-hidden="true">*</em></span>
          <textarea
            name="message"
            rows={7}
            value={form.message}
            onChange={set('message')}
            required
            aria-invalid={errors.message || undefined}
          />
        </label>

        {/* Botlar uchun: foydalanuvchiga ko'rinmaydi */}
        <input
          className="cform__trap"
          name="website"
          value={form.website}
          onChange={set('website')}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
        />

        <div className="cform__foot">
          <button type="submit" className="nside__btn cform__submit" disabled={state === 'sending'}>
            <Icon name="send" />{state === 'sending' ? 'Jo‘natilmoqda…' : 'Jo‘natish'}
          </button>
          <div role="status" className="cform__status-wrap">
            {state === 'sent' && <p className="cform__status is-ok">Murojaatingiz qabul qilindi. Rahmat!</p>}
            {state === 'invalid' && <p className="cform__status is-err">Iltimos, belgilangan maydonlarni to‘g‘ri to‘ldiring.</p>}
            {state === 'failed' && (
              <p className="cform__status is-err">
                Murojaat jo‘natilmadi. Qayta urinib ko‘ring yoki ishonch telefoniga qo‘ng‘iroq qiling:{' '}
                <a href={ORG.trustPhoneHref}>{ORG.trustPhone}</a>
              </p>
            )}
          </div>
        </div>
      </form>
    </section>
  );
}
