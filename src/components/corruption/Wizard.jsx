import { useEffect, useId, useRef, useState } from 'react';
import Icon from '../Icon';
import { ORG } from '../../data/content';
import { t } from '../../i18n';
import {
  CATEGORIES, CURRENCIES, DESC_MAX, DESC_MIN, FILES, LEADERSHIP, SUBJECTS, ACCEPT, fileAllowed, fileIcon, fmtSize,
} from './meta';
import Receipt from './Receipt';

const EMPTY = {
  mode: 'anonymous', name: '', phone: '', email: '',
  category: '', subject: '', leadership: 'no',
  organization: '', person: '', date: '', amount: '', currency: 'UZS', description: '',
  confirm: false, website: '',
};
const STEPS = ['kp.s1', 'kp.s2', 'kp.s3', 'kp.s4'];
const EMAIL = /^\S+@\S+\.\S+$/;
const today = () => new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);

/** Qadam bo'yicha tekshiruv: { maydon: xabar } */
function check(step, f) {
  const e = {};
  if (step === 1 && f.mode === 'identified') {
    if (f.name.trim().length < 3) e.name = t('kp.err.name');
    const phoneOk = f.phone.replace(/\D/g, '').length >= 9;
    const emailOk = EMAIL.test(f.email.trim());
    if (f.email.trim() && !emailOk) e.email = t('kp.err.email');
    else if (!phoneOk && !emailOk) e.phone = t('kp.err.contact');
  }
  if (step === 2) {
    if (!f.category) e.category = t('kp.err.pick');
    if (!f.subject) e.subject = t('kp.err.pick');
  }
  if (step === 3) {
    if (f.description.trim().length < DESC_MIN) e.description = t('kp.err.desc', { n: DESC_MIN });
    if (f.date && (f.date > today() || f.date < '2000-01-01')) e.date = t('kp.err.date');
  }
  if (step === 4 && !f.confirm) e.confirm = t('kp.err.confirm');
  return e;
}

/** Server xatosi qaysi qadamga tegishli */
const FIELD_STEP = { name: 1, phone: 1, email: 1, contact: 1, category: 2, subject: 2, leadership: 2, description: 3, date: 3, currency: 3, files: 4, confirm: 4 };

function Steps({ step, max, onGo }) {
  return (
    <ol className="kp-steps" aria-label={t('kp.title')}>
      {STEPS.map((k, i) => {
        const n = i + 1;
        const state = n < step ? 'done' : n === step ? 'current' : 'todo';
        return (
          <li key={k} className={`kp-steps__item is-${state}`}>
            <button type="button" onClick={() => onGo(n)} disabled={n > max || n === step} aria-current={n === step ? 'step' : undefined}>
              <span className="kp-steps__n">{state === 'done' ? <Icon name="check" /> : n}</span>
              <span className="kp-steps__text"><small>{t('kp.step', { n })}</small><b>{t(k)}</b></span>
            </button>
          </li>
        );
      })}
      <li className="kp-steps__bar" aria-hidden="true"><i style={{ width: `${((step - 1) / 3) * 100}%` }} /></li>
    </ol>
  );
}

function Err({ id, text }) {
  return text ? <p className="kp-err" id={id}><Icon name="alert" size="sm" />{text}</p> : null;
}

function TextField({ label, optional, error, hint, children, id }) {
  return (
    <div className={`kp-field${error ? ' is-invalid' : ''}`}>
      <label htmlFor={id}>{label}{optional ? <small> · {t('kp.optional')}</small> : <em aria-hidden="true"> *</em>}</label>
      {children}
      {hint && !error && <small className="kp-field__hint">{hint}</small>}
      <Err id={`${id}-err`} text={error} />
    </div>
  );
}

export default function Wizard({ onCheckStatus }) {
  const uid = useId();
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]);
  const [fileErr, setFileErr] = useState('');
  const [step, setStep] = useState(1);
  const [max, setMax] = useState(1);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle'); // idle | sending | failed
  const [failMsg, setFailMsg] = useState('');
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [drag, setDrag] = useState(false);
  const headRef = useRef(null);
  const inputRef = useRef(null);
  const first = useRef(true);

  // Qadam almashganda sarlavhaga fokus (ekran o'quvchi uchun) va forma boshiga
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    headRef.current?.focus({ preventScroll: true });
    headRef.current?.closest('.kp-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [step]);

  const set = (k) => (e) => {
    const v = e?.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e;
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((er) => {
      const contact = k === 'email' || k === 'phone';
      if (!er[k] && !(contact && (er.phone || er.email))) return er;
      // Telefon yoki e-pochta: birini to'ldirish ikkalasining xatosini olib tashlaydi
      return contact ? { ...er, phone: undefined, email: undefined } : { ...er, [k]: undefined };
    });
  };

  const focusFirstError = (er) => {
    const k = Object.keys(er).find((x) => er[x]);
    requestAnimationFrame(() => document.getElementById(`${uid}-${k}`)?.focus());
  };

  const go = (n) => {
    if (n > step) {
      const er = check(step, form);
      if (Object.keys(er).length) { setErrors(er); focusFirstError(er); return; }
    }
    setErrors({});
    setStep(n);
    setMax((m) => Math.max(m, n));
  };

  /* ---------- Fayllar ---------- */
  const addFiles = (list) => {
    setFileErr('');
    const next = [...files];
    for (const f of list) {
      if (next.length >= FILES.count) { setFileErr(t('kp.err.fileCount', { n: FILES.count })); break; }
      if (!fileAllowed(f)) { setFileErr(t('kp.err.fileType', { name: f.name })); continue; }
      if (f.size > FILES.each) { setFileErr(t('kp.err.fileSize', { name: f.name, mb: FILES.each / 1048576 })); continue; }
      if (next.reduce((s, x) => s + x.size, 0) + f.size > FILES.total) { setFileErr(t('kp.err.total', { mb: FILES.total / 1048576 })); continue; }
      if (next.some((x) => x.name === f.name && x.size === f.size)) continue;
      next.push(f);
    }
    setFiles(next);
  };
  const totalSize = files.reduce((s, f) => s + f.size, 0);

  /* ---------- Yuborish ---------- */
  const submit = (e) => {
    e.preventDefault();
    if (state === 'sending') return;
    for (const s of [1, 2, 3, 4]) {
      const er = check(s, form);
      if (Object.keys(er).length) { setErrors(er); setStep(s); focusFirstError(er); return; }
    }
    const fd = new FormData();
    const identified = form.mode === 'identified';
    for (const [k, v] of Object.entries(form)) {
      if (k === 'confirm') continue;
      if (!identified && ['name', 'phone', 'email'].includes(k)) continue; // anonim: shaxsiy maydonlar umuman yuborilmaydi
      fd.append(k, typeof v === 'string' ? v.trim() : v);
    }
    fd.append('confirm', '1');
    files.forEach((f) => fd.append('files', f, f.name));

    setState('sending');
    setProgress(0);
    // XHR: katta fayllarda yuklash jarayoni ko'rinsin
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/corruption');
    xhr.responseType = 'json';
    xhr.upload.onprogress = (ev) => { if (ev.lengthComputable) setProgress(Math.round((ev.loaded / ev.total) * 100)); };
    xhr.onload = () => {
      const data = xhr.response ?? {};
      if (xhr.status === 200 && data.ok) {
        setResult({ ref: data.ref, code: data.code, at: new Date() });
        setForm(EMPTY);
        setFiles([]);
        setState('idle');
        return;
      }
      setState('failed');
      if (xhr.status === 400 && data.fields) {
        const er = {};
        for (const [k, v] of Object.entries(data.fields)) {
          if (k === 'files') setFileErr(v === 'type' ? t('kp.err.server.type') : v === 'count' ? t('kp.err.fileCount', { n: FILES.count }) : t('kp.err.total', { mb: FILES.total / 1048576 }));
          else er[k === 'contact' ? 'phone' : k] = k === 'description' ? t('kp.err.desc', { n: DESC_MIN }) : k === 'contact' ? t('kp.err.contact') : t('kp.err.fix');
        }
        setErrors(er);
        const s = Math.min(...Object.keys(data.fields).map((k) => FIELD_STEP[k] ?? 4));
        setStep(s);
        setFailMsg(t('kp.err.fix'));
      } else if (xhr.status === 429) setFailMsg(t('kp.err.rate'));
      else if (xhr.status === 413) setFailMsg(t('kp.err.large'));
      else setFailMsg('');
    };
    xhr.onerror = () => { setState('failed'); setFailMsg(''); };
    xhr.send(fd);
  };

  if (result) {
    return (
      <Receipt
        result={result}
        onNew={() => { setResult(null); setStep(1); setMax(1); setErrors({}); setState('idle'); }}
        onCheck={() => onCheckStatus(result)}
      />
    );
  }

  const fid = (k) => `${uid}-${k}`;
  const desc = form.description.length;

  return (
    <form className="kp-card kp-wizard" onSubmit={submit} noValidate>
      <Steps step={step} max={max} onGo={go} />

      <div className="kp-stage" key={step}>
        <p className="kp-eyebrow">{t('kp.stepOf', { n: step })}</p>
        <h2 className="kp-h2" ref={headRef} tabIndex={-1}>{t(STEPS[step - 1])}</h2>

        {step === 1 && (
          <>
            <div className="kp-modes" role="radiogroup" aria-label={t('kp.s1')}>
              {[
                { v: 'anonymous', icon: 'incognito', title: 'kp.mode.anon.title', text: 'kp.mode.anon.text', tag: 'kp.mode.anon.tag' },
                { v: 'identified', icon: 'userCheck', title: 'kp.mode.id.title', text: 'kp.mode.id.text' },
              ].map((m) => (
                <label key={m.v} className={`kp-mode${form.mode === m.v ? ' is-on' : ''}`}>
                  <input type="radio" name="mode" value={m.v} checked={form.mode === m.v} onChange={set('mode')} />
                  <span className="kp-mode__ic"><Icon name={m.icon} /></span>
                  <span className="kp-mode__text">
                    <b>{t(m.title)}{m.tag && <em>{t(m.tag)}</em>}</b>
                    <small>{t(m.text)}</small>
                  </span>
                  <span className="kp-mode__tick" aria-hidden="true"><Icon name="check" /></span>
                </label>
              ))}
            </div>
            {form.mode === 'identified' && (
              <div className="kp-grid kp-reveal">
                <TextField id={fid('name')} label={t('kp.name')} error={errors.name}>
                  <input id={fid('name')} value={form.name} onChange={set('name')} autoComplete="name" maxLength={200} aria-invalid={Boolean(errors.name) || undefined} />
                </TextField>
                <TextField id={fid('phone')} label={t('kp.phone')} error={errors.phone} hint={t('kp.contactHint')} optional>
                  <input id={fid('phone')} type="tel" inputMode="tel" value={form.phone} onChange={set('phone')} autoComplete="tel" placeholder="+998" maxLength={40} aria-invalid={Boolean(errors.phone) || undefined} />
                </TextField>
                <TextField id={fid('email')} label={t('kp.email')} error={errors.email} optional>
                  <input id={fid('email')} type="email" value={form.email} onChange={set('email')} autoComplete="email" placeholder="example@email.uz" maxLength={254} aria-invalid={Boolean(errors.email) || undefined} />
                </TextField>
              </div>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <fieldset className={`kp-set${errors.category ? ' is-invalid' : ''}`}>
              <legend>{t('kp.what')} <em aria-hidden="true">*</em></legend>
              <div className="kp-cats" id={fid('category')} tabIndex={-1}>
                {CATEGORIES.map((c) => (
                  <label key={c.key} className={`kp-cat${form.category === c.key ? ' is-on' : ''}`}>
                    <input type="radio" name="category" value={c.key} checked={form.category === c.key} onChange={set('category')} />
                    <span className="kp-cat__ic"><Icon name={c.icon} /></span>
                    <span>{t(`cat.${c.key}`)}</span>
                  </label>
                ))}
              </div>
              <Err text={errors.category} />
            </fieldset>

            <fieldset className={`kp-set${errors.subject ? ' is-invalid' : ''}`}>
              <legend>{t('kp.who')} <em aria-hidden="true">*</em></legend>
              <div className="kp-chips" id={fid('subject')} tabIndex={-1}>
                {SUBJECTS.map((s) => (
                  <label key={s} className={`kp-chip${form.subject === s ? ' is-on' : ''}`}>
                    <input type="radio" name="subject" value={s} checked={form.subject === s} onChange={set('subject')} />
                    {form.subject === s && <Icon name="check" size="sm" />}{t(`subj.${s}`)}
                  </label>
                ))}
              </div>
              <Err text={errors.subject} />
            </fieldset>

            <fieldset className="kp-set">
              <legend>{t('kp.leadQ')}</legend>
              <div className="kp-leads">
                {LEADERSHIP.map((l) => (
                  <label key={l} className={`kp-lead${form.leadership === l ? ' is-on' : ''}${l !== 'no' ? ' is-sensitive' : ''}`}>
                    <input type="radio" name="leadership" value={l} checked={form.leadership === l} onChange={set('leadership')} />
                    <span className="kp-lead__radio" aria-hidden="true" />
                    <span><b>{t(`kp.lead.${l}`)}</b><small>{t(`kp.lead.${l}.text`)}</small></span>
                  </label>
                ))}
              </div>
            </fieldset>
          </>
        )}

        {step === 3 && (
          <>
            <TextField id={fid('organization')} label={t('kp.org')} optional>
              <input id={fid('organization')} value={form.organization} onChange={set('organization')} placeholder={t('kp.orgPh')} maxLength={300} />
            </TextField>
            <TextField id={fid('person')} label={t('kp.person')} optional>
              <input id={fid('person')} value={form.person} onChange={set('person')} placeholder={t('kp.personPh')} maxLength={300} />
            </TextField>
            <div className="kp-grid kp-grid--2">
              <TextField id={fid('date')} label={t('kp.date')} error={errors.date} optional>
                <input id={fid('date')} type="date" value={form.date} onChange={set('date')} max={today()} min="2000-01-01" aria-invalid={Boolean(errors.date) || undefined} />
              </TextField>
              <TextField id={fid('amount')} label={t('kp.amount')} optional>
                <div className="kp-money">
                  <input id={fid('amount')} inputMode="decimal" value={form.amount} onChange={(e) => set('amount')(e.target.value.replace(/[^\d.,\s]/g, ''))} placeholder={t('kp.amountPh')} maxLength={40} />
                  <select value={form.currency} onChange={set('currency')} aria-label={t('kp.currency')}>
                    {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </TextField>
            </div>
            <div className="kp-tips">
              <Icon name="help" size="sm" /><b>{t('kp.tips')}</b>
              {t('kp.tipList').map((q) => <span key={q}>{q}</span>)}
            </div>
            <TextField id={fid('description')} label={t('kp.desc')} error={errors.description}>
              <textarea id={fid('description')} rows={8} value={form.description} onChange={set('description')} placeholder={t('kp.descPh')} maxLength={DESC_MAX} aria-invalid={Boolean(errors.description) || undefined} />
              <div className="kp-meter" aria-hidden="true">
                <span><i style={{ width: `${Math.min(100, (desc / 400) * 100)}%` }} className={desc >= DESC_MIN ? 'is-ok' : ''} /></span>
                <small>{t('kp.chars', { n: desc.toLocaleString('ru-RU'), max: DESC_MAX.toLocaleString('ru-RU') })}</small>
              </div>
            </TextField>
          </>
        )}

        {step === 4 && (
          <>
            <div
              className={`kp-drop${drag ? ' is-drag' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); addFiles([...e.dataTransfer.files]); }}
            >
              <span className="kp-drop__ic"><Icon name="upload" /></span>
              <b>{t('kp.drop.title')}</b>
              <p>{t('kp.drop.text', { n: FILES.count, mb: FILES.each / 1048576 })}</p>
              <small>{t('kp.drop.types')}</small>
              <button type="button" className="kp-btn kp-btn--ghost" onClick={() => inputRef.current?.click()}><Icon name="link" size="sm" />{t('kp.drop.btn')}</button>
              <input ref={inputRef} type="file" multiple accept={ACCEPT} hidden onChange={(e) => { addFiles([...e.target.files]); e.target.value = ''; }} />
            </div>
            {fileErr && <Err text={fileErr} />}
            {files.length > 0 && (
              <ul className="kp-files">
                {files.map((f, i) => (
                  <li key={`${f.name}|${f.size}`}>
                    <span className="kp-files__ic"><Icon name={fileIcon(f)} /></span>
                    <span className="kp-files__name"><b>{f.name}</b><small>{fmtSize(f.size)}</small></span>
                    <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label={`${t('kp.file.remove')}: ${f.name}`} title={t('kp.file.remove')}><Icon name="trash" /></button>
                  </li>
                ))}
                <li className="kp-files__total">{t('kp.files.total', { size: fmtSize(totalSize), max: fmtSize(FILES.total) })}</li>
              </ul>
            )}
            <p className="kp-note"><Icon name="imageOff" size="sm" />{t('kp.drop.meta')}</p>

            <div className="kp-guarantee">
              <span className="kp-guarantee__ic"><Icon name="lock" /></span>
              <div><b>{t('kp.privacy.title')}</b><p>{t('kp.privacy.text')}</p></div>
            </div>

            <section className="kp-review" aria-label={t('kp.review')}>
              <h3>{t('kp.review')}</h3>
              <dl>
                <div><dt>{t('kp.s1')}</dt><dd>{t(form.mode === 'anonymous' ? 'kp.mode.anon.title' : 'kp.mode.id.title')}</dd></div>
                <div><dt>{t('kp.what')}</dt><dd>{form.category ? t(`cat.${form.category}`) : '—'}</dd></div>
                <div><dt>{t('kp.who')}</dt><dd>{form.subject ? t(`subj.${form.subject}`) : '—'}</dd></div>
                {form.leadership !== 'no' && <div><dt>{t('kp.leadQ')}</dt><dd className="is-warn">{t(`kp.lead.${form.leadership}`)}</dd></div>}
                <div><dt>{t('kp.org')}</dt><dd>{form.organization || <span className="kp-muted">{t('kp.review.none')}</span>}</dd></div>
                {form.amount && <div><dt>{t('kp.amount')}</dt><dd>{form.amount} {form.currency}</dd></div>}
                <div><dt>{t('kp.review.files')}</dt><dd>{files.length}</dd></div>
              </dl>
            </section>

            <label className={`kp-confirm${errors.confirm ? ' is-invalid' : ''}`}>
              <input id={fid('confirm')} type="checkbox" checked={form.confirm} onChange={set('confirm')} aria-invalid={Boolean(errors.confirm) || undefined} />
              <span className="kp-confirm__box" aria-hidden="true"><Icon name="check" size="sm" /></span>
              <span>{t('kp.confirm')}</span>
            </label>
            <Err text={errors.confirm} />
          </>
        )}

        {/* Botlar uchun: ko'rinmaydi */}
        <input className="kp-trap" name="website" value={form.website} onChange={set('website')} tabIndex={-1} autoComplete="off" aria-hidden="true" />
      </div>

      {state === 'failed' && (
        <div className="kp-alert" role="alert">
          <Icon name="alert" />
          <p>{failMsg || <>{t('kp.err.failed')} <a href={ORG.trustPhoneHref}>{ORG.trustPhone}</a></>}</p>
        </div>
      )}

      <footer className="kp-foot">
        {step > 1 ? (
          <button type="button" className="kp-btn kp-btn--ghost" onClick={() => go(step - 1)} disabled={state === 'sending'}><Icon name="arrowL" size="sm" />{t('kp.back')}</button>
        ) : <span />}
        <span className="kp-foot__note"><Icon name="lock" size="sm" />{t('kp.nodraft')}</span>
        {step < 4 ? (
          <button type="button" className="kp-btn" onClick={() => go(step + 1)}>{t('kp.next')}<Icon name="arrowR" size="sm" /></button>
        ) : (
          <button type="submit" className="kp-btn kp-btn--go" disabled={state === 'sending'}>
            {state === 'sending' ? <><span className="kp-spin" aria-hidden="true" />{t('kp.sending')}{files.length > 0 && ` ${progress}%`}</> : <><Icon name="lock" size="sm" />{t('kp.submit')}</>}
          </button>
        )}
      </footer>
      {state === 'sending' && files.length > 0 && <div className="kp-upload" aria-hidden="true"><i style={{ width: `${progress}%` }} /></div>}
    </form>
  );
}
