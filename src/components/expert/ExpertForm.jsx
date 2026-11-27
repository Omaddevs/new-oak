// "Ekspert bo'lish uchun ariza" — Ilmiy ekspertlar milliy reyestri anketasi (texnik topshiriq bo'yicha 8 bosqich).
// Har bir bosqich alohida ko'rsatiladi va "Keyingi" bosilganda tekshiriladi; yozilganlar brauzerda qoralama sifatida saqlanadi.
// Tekshiruv qoidalari server bilan bir xil: backend/src/lib/expert-validate.js
import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from '../Icon';
import {
  CERTS, COMPETENCES, COMPETENCE_LEVELS, COUNTRIES, DEGREES, EDU_LEVELS, EVAL_FORMATS, EVAL_LEVELS, EXPERIENCE,
  GENDERS, LANGUAGES, LANG_LEVELS, LIMITS, METRICS, MONTHS, ORG_TYPES, POSITIONS, PROJECTS, PUBLICATIONS, REGIONS,
  SCIENCE_FIELDS, TITLES, fieldOfCode, totalExperienceYears, wordCount,
} from '../../../backend/src/lib/expert-meta.js';
import { SPECIALTY } from '../../../backend/src/lib/expert-specialties.js';
import { parseApplication } from '../../../backend/src/lib/expert-validate.js';
import { Card, CheckCard, Field, FileDrop, L, Num, Repeat, Segmented, Select, Tags, Text, errorText } from './ui';
import SpecialtyPicker from './SpecialtyPicker';
import { EmailVerify, OrcidCheck, ScopusLink, useVerifyRequired } from './Verify';
import Receipt from './Receipt';

const DRAFT_KEY = 'oak-expert-draft';
const STEP_KEY = 'oak-expert-step';
const VERIFY_KEY = 'oak-expert-verify';

// Texnik topshiriqdagi 8 bosqich. keys — shu bosqichga tegishli xato kalitlari (prefiks)
const STEPS = [
  { id: 'xp-personal', title: 'Şaxsiy ma’lumotlar', keys: ['personal.', 'files.photo'] },
  { id: 'xp-work', title: 'Iş joyi va tajriba', keys: ['work.'] },
  { id: 'xp-edu', title: 'Ta’lim va ilmiy daraja', keys: ['education.', 'files.diploma', 'files.degree', 'files.title'] },
  { id: 'xp-spec', title: 'Ixtisoslik va yönalişlar', keys: ['specialty.'] },
  { id: 'xp-results', title: 'Ilmiy natijalar', keys: ['results.'] },
  { id: 'xp-langs', title: 'Til biliş', keys: ['languages'] },
  { id: 'xp-comp', title: 'Kompetensiya va malaka', keys: ['competence.'] },
  { id: 'xp-summary', title: 'Yakunlaş va yuboriş', keys: ['summary.', 'files.cv'] },
];
const stepOf = (path) => STEPS.findIndex((st) => st.keys.some((k) => path.startsWith(k)));
const LAST = STEPS.length - 1;

const readJson = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key) ?? 'null') ?? fallback; } catch { return fallback; }
};
const writeJson = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* joy yo'q */ } };
const dropKeys = () => { try { [DRAFT_KEY, STEP_KEY, VERIFY_KEY].forEach((k) => localStorage.removeItem(k)); } catch { /* */ } };
const YEARS = Array.from({ length: new Date().getFullYear() - 1959 }, (_, i) => String(new Date().getFullYear() - i)).map((y) => ({ value: y, label: y }));
const REGION_OPTIONS = REGIONS.map((r) => ({ value: r, label: r }));
const today = new Date().toISOString().slice(0, 10);

const emptyHigher = () => ({ institution: '', country: 'UZ', level: '', specialty: '', direction: '', start: '', end: '' });
const emptyJob = () => ({ org: '', position: '', from: '', to: '', country: 'UZ' });

const INITIAL = {
  personal: {
    lastName: '', firstName: '', middleName: '', birthDate: '', gender: '', citizenship: 'UZ', country: 'UZ', region: '',
    phone: '+998 ', email: '', passport: '', orcid: '', scopus: '', wos: '', scholar: '',
  },
  work: {
    current: { org: '', orgType: '', orgTypeOther: '', country: 'UZ', position: '', positionOther: '', employed: 'yes' },
    previous: [],
    years: {},
  },
  education: {
    higher: [emptyHigher()],
    degree: { degree: '', country: 'UZ', code: '', name: '', topic: '', year: '' },
    title: { title: '', org: '', year: '' },
  },
  specialty: { fields: [], fieldOther: '', area: '', code: '', name: '', extra: [], keywords: [], interests: '', evalLevel: '' },
  results: { publications: {}, metrics: {}, projects: {}, leadYears: '' },
  languages: [{ lang: 'uz', other: '', level: 'native' }],
  competence: { ratings: {}, certs: [], certOther: '', format: '', months: [] },
  summary: { motivation: '', consent: false },
};

/** Ichma-ich obyektdagi qiymatni yo'l bo'yicha almashtiradi (o'zgarmas nusxa) */
function setIn(obj, path, value) {
  const [head, ...rest] = path;
  const copy = Array.isArray(obj) ? [...obj] : { ...obj };
  copy[head] = rest.length ? setIn(obj[head] ?? (typeof rest[0] === 'number' ? [] : {}), rest, value) : value;
  return copy;
}

/** Saqlangan qoralama: fayllar, pasport va rozilik saqlanmaydi */
function loadDraft() {
  try {
    const raw = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null');
    if (!raw || typeof raw !== 'object') return INITIAL;
    const merge = (base, v) => {
      if (Array.isArray(base)) return Array.isArray(v) ? v : base;
      if (base && typeof base === 'object') {
        const out = { ...base };
        for (const k of Object.keys(v && typeof v === 'object' ? v : {})) out[k] = k in base ? merge(base[k], v[k]) : v[k];
        return out;
      }
      return v ?? base;
    };
    const d = merge(INITIAL, raw);
    d.summary = { ...d.summary, consent: false };
    return d;
  } catch {
    return INITIAL;
  }
}

const BASE_ERRORS = Object.keys(parseApplication(INITIAL, new Set()).fields).length;

const SUBMIT_ERRORS = {
  duplicate: 'Şu telefon raqami yoki e-mail bilan ariza allaqaçon yuborilgan va körib çiqilmoqda. Holatini “Ariza holati” bölimida tekşiring.',
  rate: 'Juda köp uriniş. Birozdan keyin qayta urinib köring.',
  too_large: 'Yuklangan fayllar hajmi juda katta (jami 40 MB gaça).',
  fields: 'Ayrim maydonlar töldirilmagan yoki xato. Belgilangan joylarni tekşiring.',
};

/** Bosqichlar paneli: raqam, nom, holat (to'ldirildi / xato bor) */
function Stepper({ step, onGo, status, progress }) {
  return (
    <nav className="xp-steps" aria-label={L('Ariza bosqiçlari')}>
      <div className="xp-steps__top">
        <b>{L(`Bosqiç ${step + 1} / ${STEPS.length}`)}<span>{L(STEPS[step].title)}</span></b>
        <span className="xp-steps__pct">{L(`${progress}% töldirildi`)}</span>
      </div>
      <span className="xp-progress__bar" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label={L('Töldiriş darajasi')}>
        <i style={{ width: `${progress}%` }} />
      </span>
      <ol className="xp-steps__list">
        {STEPS.map((st, i) => {
          const s = status[i];
          return (
            <li key={st.id}>
              <button
                type="button"
                className={`xp-step${i === step ? ' is-current' : ''}${s === 'done' ? ' is-done' : ''}${s === 'error' ? ' is-error' : ''}`}
                aria-current={i === step ? 'step' : undefined}
                onClick={() => onGo(i)}
              >
                <span className="xp-step__n" aria-hidden="true">
                  {s === 'done' && i !== step ? <Icon name="check" size="sm" /> : s === 'error' && i !== step ? '!' : i + 1}
                </span>
                <span className="xp-step__t">{L(st.title)}</span>
                <span className="xp-sr">{s === 'done' ? L('töldirildi') : s === 'error' ? L('xato bor') : ''}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default function ExpertForm({ onCheckStatus }) {
  const [form, setForm] = useState(loadDraft);
  const [step, setStep] = useState(() => Math.min(LAST, Math.max(0, Number(readJson(STEP_KEY, 0)) || 0)));
  const [visited, setVisited] = useState(() => new Set(Array.from({ length: step + 1 }, (_, i) => i)));
  const [checked, setChecked] = useState(() => new Set(Array.from({ length: step }, (_, i) => i)));
  const [verify, setVerify] = useState(() => readJson(VERIFY_KEY, { email: '', token: '' }));
  const verifyRequired = useVerifyRequired();
  const [files, setFiles] = useState({});
  const [photoUrl, setPhotoUrl] = useState('');
  const [showErrors, setShowErrors] = useState(false);
  const [serverErrors, setServerErrors] = useState({});
  const [state, setState] = useState({ sending: false, error: '', done: null });
  const formRef = useRef(null);

  // Qoralama brauzerda saqlanadi: sahifa yangilansa yozilganlar yo'qolmasin
  useEffect(() => {
    // Pasport ma'lumoti brauzerda saqlanmaydi (umumiy kompyuterda qolib ketmasin)
    const draft = { ...form, personal: { ...form.personal, passport: '' } };
    const t = setTimeout(() => writeJson(DRAFT_KEY, draft), 400);
    return () => clearTimeout(t);
  }, [form]);
  useEffect(() => { writeJson(STEP_KEY, step); }, [step]);
  useEffect(() => { writeJson(VERIFY_KEY, verify); }, [verify]);

  useEffect(() => {
    if (!files.photo) { setPhotoUrl(''); return undefined; }
    const u = URL.createObjectURL(files.photo);
    setPhotoUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [files.photo]);

  const set = (path, value) => {
    setForm((f) => setIn(f, path.split('.').map((k) => (/^\d+$/.test(k) ? Number(k) : k)), value));
    setServerErrors((e) => {
      if (!e[path]) return e;
      const { [path]: _, ...rest } = e;
      return rest;
    });
  };
  const setFile = (slot, file) => {
    setFiles((f) => ({ ...f, [slot]: file }));
    setServerErrors((e) => {
      const key = `files.${slot.replace(':', '.')}`;
      if (!e[key]) return e;
      const { [key]: _, ...rest } = e;
      return rest;
    });
  };

  const slots = useMemo(() => new Set(Object.keys(files).filter((k) => files[k])), [files]);
  const emailVerified = Boolean(verify.token) && verify.email === form.personal.email.trim().toLowerCase();
  const errors = useMemo(() => {
    const f = parseApplication(form, slots).fields;
    if (verifyRequired && !emailVerified) f['personal.emailVerified'] = 'required';
    return f;
  }, [form, slots, verifyRequired, emailVerified]);
  const progress = Math.max(4, Math.min(100, Math.round(((BASE_ERRORS - Object.keys(errors).length) / BASE_ERRORS) * 100)));
  // Bosqich xatolari "Keyingi" yoki "Yuborish" bosilgandan keyin ko'rinadi; server xatosi darhol
  const err = (path) => serverErrors[path] ?? (showErrors || checked.has(stepOf(path)) ? errors[path] : undefined);
  const fileErr = (slot) => err(`files.${slot.replace(':', '.')}`);
  const stepErrors = (i) => [...new Set([...Object.keys(errors), ...Object.keys(serverErrors)])].filter((k) => stepOf(k) === i);
  const status = STEPS.map((_, i) => {
    const bad = stepErrors(i).length > 0;
    if (bad && (checked.has(i) || showErrors)) return 'error';
    return !bad && visited.has(i) ? 'done' : '';
  });

  const focusFirstInvalid = () => requestAnimationFrame(() => {
    const first = formRef.current?.querySelector('.xp-stepwrap:not([hidden]) .is-invalid');
    first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    first?.querySelector('input, select, textarea, button')?.focus({ preventScroll: true });
  });
  const scrollToTop = () => requestAnimationFrame(() => {
    const top = (formRef.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 110;
    if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
  });
  const goTo = (i) => {
    if (i === step) return;
    // Oldinga o'tilganda joriy bosqich tekshirilgan hisoblanadi: xatolari panelda ko'rinadi
    if (i > step) setChecked((c) => new Set(c).add(step));
    setStep(i);
    setVisited((v) => new Set(v).add(i));
    setState((st) => ({ ...st, error: '' }));
    scrollToTop();
  };
  const next = () => {
    setChecked((c) => new Set(c).add(step));
    if (stepErrors(step).length) {
      setState((st) => ({ ...st, error: L('Bu bosqiçda töldirilmagan yoki xato maydonlar bor. Belgilangan joylarni tekşiring.') }));
      focusFirstInvalid();
      return;
    }
    goTo(step + 1);
  };

  // Yangi bosqich qo'shilganda/olib tashlanganda diplom fayllari ham suriladi
  const removeHigher = (i) => {
    set('education.higher', form.education.higher.filter((_, k) => k !== i));
    setFiles((f) => {
      const next = { ...f };
      for (let k = i; k < LIMITS.higher; k += 1) next[`diploma:${k}`] = f[`diploma:${k + 1}`] ?? null;
      return next;
    });
  };

  const computedYears = totalExperienceYears(form.work.previous);
  const words = wordCount(form.summary.motivation);
  const p = form.personal;
  const cur = form.work.current;
  const deg = form.education.degree;
  const tit = form.education.title;
  const sp = form.specialty;
  const cp = form.competence;

  const submit = async (e) => {
    e.preventDefault();
    // Enter oraliq bosqichda arizani yubormaydi: keyingi bosqichga o'tadi
    if (step < LAST) { next(); return; }
    setShowErrors(true);
    const firstBad = STEPS.findIndex((_, i) => stepErrors(i).length);
    if (firstBad !== -1) {
      setState((s) => ({ ...s, error: L(SUBMIT_ERRORS.fields) }));
      if (firstBad !== step) { setStep(firstBad); setVisited((v) => new Set(v).add(firstBad)); }
      focusFirstInvalid();
      return;
    }
    setState({ sending: true, error: '', done: null });
    const body = new FormData();
    body.append('data', JSON.stringify(form));
    body.append('emailToken', emailVerified ? verify.token : '');
    body.append('website', e.currentTarget.elements.website?.value ?? '');
    for (const [slot, file] of Object.entries(files)) if (file) body.append(`file_${slot.replace(':', '_')}`, file);
    try {
      const res = await fetch('/api/experts', { method: 'POST', body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        if (data.fields) {
          setServerErrors(data.fields);
          if (data.fields['personal.emailVerified']) setVerify({ email: '', token: '' });
          const bad = Math.min(...Object.keys(data.fields).map(stepOf).filter((i) => i >= 0));
          if (Number.isFinite(bad)) { setStep(bad); setChecked((c) => new Set(c).add(bad)); focusFirstInvalid(); }
        }
        throw new Error(SUBMIT_ERRORS[data.error] ?? 'Arizani yuborib bölmadi. Internet aloqasini tekşirib, qayta urinib köring.');
      }
      dropKeys();
      setState({ sending: false, error: '', done: { ref: data.ref, code: data.code } });
      window.scrollTo({ top: formRef.current?.offsetTop - 120, behavior: 'smooth' });
    } catch (ex) {
      setState({ sending: false, error: L(ex.message), done: null });
    }
  };

  if (state.done) {
    return (
      <Receipt
        result={state.done}
        onCheck={() => onCheckStatus(state.done)}
        onNew={() => {
          setForm(INITIAL); setFiles({}); setShowErrors(false); setStep(0); setVisited(new Set([0])); setChecked(new Set());
          setVerify({ email: '', token: '' }); setState({ sending: false, error: '', done: null });
        }}
      />
    );
  }

  return (
    <form ref={formRef} className="xp-form" onSubmit={submit} noValidate>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="xp-trap" aria-hidden="true" />

      <Stepper step={step} onGo={goTo} status={status} progress={progress} />

      {/* ---------- 1. Shaxsiy ma'lumotlar ---------- */}
      <div className="xp-stepwrap" hidden={step !== 0}>
      <Card n={1} id="xp-personal" title="Şaxsiy ma’lumotlar">
        <div className="xp-personal">
          <div className={`xp-photo${fileErr('photo') ? ' is-invalid' : ''}`} data-path="files.photo">
            <label className="xp-photo__frame">
              {photoUrl ? <img src={photoUrl} alt="" /> : <span className="xp-photo__ph" aria-hidden="true"><i /><i /></span>}
              <span className="xp-photo__btn" aria-hidden="true"><Icon name="image" size="sm" /></span>
              <input type="file" accept="image/jpeg,image/png" hidden onChange={(e) => setFile('photo', e.target.files?.[0] ?? null)} />
              <span className="xp-sr">{L('Profil fotosuratini yuklaş')}</span>
            </label>
            <b>{L('Rasm yuklaş')}</b>
            <small>{fileErr('photo') ? errorText('files.photo', fileErr('photo')) : L('JPG yoki PNG, 5 MB gaça')}</small>
            {files.photo && <button type="button" className="xp-link" onClick={() => setFile('photo', null)}>{L('Olib taşlaş')}</button>}
          </div>
          <div className="xp-grid xp-grid--3">
            <Field label="Familiyasi" path="personal.lastName" error={err('personal.lastName')} required>
              <Text value={p.lastName} onChange={(v) => set('personal.lastName', v)} autoComplete="family-name" />
            </Field>
            <Field label="Ismi" path="personal.firstName" error={err('personal.firstName')} required>
              <Text value={p.firstName} onChange={(v) => set('personal.firstName', v)} autoComplete="given-name" />
            </Field>
            <Field label="Otasining ismi" path="personal.middleName" error={err('personal.middleName')} required>
              <Text value={p.middleName} onChange={(v) => set('personal.middleName', v)} autoComplete="additional-name" />
            </Field>
            <Field label="Tuğilgan sana" path="personal.birthDate" error={err('personal.birthDate')} required>
              <input type="date" value={p.birthDate} max={today} min="1920-01-01" onChange={(e) => set('personal.birthDate', e.target.value)} autoComplete="bday" />
            </Field>
            <Field label="Jinsi" path="personal.gender" error={err('personal.gender')} required>
              <Select value={p.gender} onChange={(v) => set('personal.gender', v)} options={GENDERS} />
            </Field>
            <Field label="Fuqaroligi" path="personal.citizenship" error={err('personal.citizenship')} required>
              <Select value={p.citizenship} onChange={(v) => set('personal.citizenship', v)} options={COUNTRIES} />
            </Field>
            <Field label="Yaşaş mamlakati" path="personal.country" error={err('personal.country')} required>
              <Select value={p.country} onChange={(v) => { set('personal.country', v); set('personal.region', ''); }} options={COUNTRIES} />
            </Field>
            <Field label="Viloyat / şahar" path="personal.region" error={err('personal.region')} required>
              {p.country === 'UZ'
                ? <Select value={p.region} onChange={(v) => set('personal.region', v)} options={REGION_OPTIONS} />
                : <Text value={p.region} onChange={(v) => set('personal.region', v)} />}
            </Field>
            <Field label="Pasport yoki ID karta" path="personal.passport" error={err('personal.passport')} required={p.citizenship === 'UZ'} hint="Seriya va raqam yoki JŞŞIR. Şifrlangan holda saqlanadi">
              <Text value={p.passport} onChange={(v) => set('personal.passport', v.toUpperCase())} placeholder="AA1234567" autoComplete="off" />
            </Field>
            <Field label="Telefon raqam" path="personal.phone" error={err('personal.phone')} required>
              <span className="xp-phone">
                <span className="xp-phone__flag" aria-hidden="true" />
                <input type="tel" value={p.phone} onChange={(e) => set('personal.phone', e.target.value.replace(/[^\d+\s()-]/g, ''))} placeholder="+998 __ ___ __ __" autoComplete="tel" />
              </span>
            </Field>
            <Field label="Email" path="personal.email" error={err('personal.email')} required hint="Natija şu manzilga yuboriladi">
              <input type="email" value={p.email} onChange={(e) => set('personal.email', e.target.value.trim())} placeholder="example@email.com" autoComplete="email" />
            </Field>
          </div>
        </div>

        {verifyRequired && (
          <EmailVerify
            email={p.email.trim().toLowerCase()}
            phone={p.phone}
            verified={emailVerified}
            error={err('personal.emailVerified')}
            onVerified={(token) => {
              setVerify({ email: p.email.trim().toLowerCase(), token });
              setServerErrors(({ 'personal.emailVerified': _, ...rest }) => rest);
            }}
          />
        )}

        <h3 className="xp-h3">{L('Ilmiy identifikatorlar')} <small>{L('tavsiya etiladi')}</small></h3>
        <div className="xp-grid xp-grid--2">
          <div className="xp-cell">
            <Field label="ORCID ID" path="personal.orcid" error={err('personal.orcid')} hint="Masalan: 0000-0002-1825-0097. Nazorat raqami avtomatik tekşiriladi">
              <Text value={p.orcid} onChange={(v) => set('personal.orcid', v)} placeholder="0000-0000-0000-0000" />
            </Field>
            <OrcidCheck value={p.orcid} lastName={p.lastName} firstName={p.firstName} />
          </div>
          <div className="xp-cell">
            <Field label="Scopus Author ID" path="personal.scopus" error={err('personal.scopus')} hint="10–11 xonali raqam yoki Scopus profil havolasi">
              <Text value={p.scopus} onChange={(v) => set('personal.scopus', v)} placeholder="57200000000" />
            </Field>
            <ScopusLink value={p.scopus} />
          </div>
          <Field label="Web of Science Researcher Profile" path="personal.wos" error={err('personal.wos')}>
            <input type="url" value={p.wos} onChange={(e) => set('personal.wos', e.target.value.trim())} placeholder="https://www.webofscience.com/wos/author/record/..." />
          </Field>
          <Field label="Google Scholar profili" path="personal.scholar" error={err('personal.scholar')}>
            <input type="url" value={p.scholar} onChange={(e) => set('personal.scholar', e.target.value.trim())} placeholder="https://scholar.google.com/citations?user=..." />
          </Field>
        </div>
      </Card>
      </div>

      {/* ---------- 2. Ish joyi va professional tajriba ---------- */}
      <div className="xp-stepwrap" hidden={step !== 1}>
      <Card n={2} id="xp-work" title="Iş joyi va professional tajriba" desc="Hozirgi va oldingi iş faoliyatingiz haqida ma’lumot">
        <h3 className="xp-h3 xp-h3--first">{L('Hozirgi iş joyi')}</h3>
        <div className="xp-box">
          <div className="xp-grid xp-grid--3">
            <Field label="Taşkilot nomi" path="work.current.org" error={err('work.current.org')} required wide>
              <Text value={cur.org} onChange={(v) => set('work.current.org', v)} autoComplete="organization" />
            </Field>
            <Field label="Taşkilot turi" path="work.current.orgType" error={err('work.current.orgType')} required>
              <Select value={cur.orgType} onChange={(v) => set('work.current.orgType', v)} options={ORG_TYPES} />
            </Field>
            {cur.orgType === 'other' && (
              <Field label="Taşkilot turi (boşqa)" path="work.current.orgTypeOther" error={err('work.current.orgTypeOther')} required>
                <Text value={cur.orgTypeOther} onChange={(v) => set('work.current.orgTypeOther', v)} />
              </Field>
            )}
            <Field label="Taşkilot mamlakati" path="work.current.country" error={err('work.current.country')} required>
              <Select value={cur.country} onChange={(v) => set('work.current.country', v)} options={COUNTRIES} />
            </Field>
            <Field label="Lavozimi" path="work.current.position" error={err('work.current.position')} required>
              <Select value={cur.position} onChange={(v) => set('work.current.position', v)} options={POSITIONS} />
            </Field>
            {cur.position === 'other' && (
              <Field label="Lavozim nomi" path="work.current.positionOther" error={err('work.current.positionOther')} required>
                <Text value={cur.positionOther} onChange={(v) => set('work.current.positionOther', v)} autoComplete="organization-title" />
              </Field>
            )}
            <Field label="Hozirgi vaqtda işlaydimi?" path="work.current.employed" error={err('work.current.employed')} required>
              <Segmented label="Hozirgi vaqtda işlaydimi?" value={cur.employed} onChange={(v) => set('work.current.employed', v)} options={[{ value: 'yes', label: 'Ha' }, { value: 'no', label: 'Yöq' }]} />
            </Field>
          </div>
        </div>

        <h3 className="xp-h3">{L('Oldingi iş tajribasi')}</h3>
        <Repeat
          items={form.work.previous}
          max={LIMITS.jobs}
          onAdd={() => set('work.previous', [...form.work.previous, emptyJob()])}
          onRemove={(i) => set('work.previous', form.work.previous.filter((_, k) => k !== i))}
          render={(j, i) => (
            <div className="xp-grid xp-grid--3">
              <Field label="Taşkilot" path={`work.previous.${i}.org`} error={err(`work.previous.${i}.org`)} required>
                <Text value={j.org} onChange={(v) => set(`work.previous.${i}.org`, v)} />
              </Field>
              <Field label="Lavozim" path={`work.previous.${i}.position`} error={err(`work.previous.${i}.position`)} required>
                <Text value={j.position} onChange={(v) => set(`work.previous.${i}.position`, v)} />
              </Field>
              <Field label="Mamlakat" path={`work.previous.${i}.country`} error={err(`work.previous.${i}.country`)} required>
                <Select value={j.country} onChange={(v) => set(`work.previous.${i}.country`, v)} options={COUNTRIES} />
              </Field>
              <Field label="Iş davri" path={`work.previous.${i}.from`} error={err(`work.previous.${i}.from`) || err(`work.previous.${i}.to`)} required className="xp-field--period">
                <span className="xp-period">
                  <input type="date" value={j.from} max={today} onChange={(e) => set(`work.previous.${i}.from`, e.target.value)} aria-label={L('Iş boşlagan sana')} />
                  <span aria-hidden="true">—</span>
                  <input type="date" value={j.to} max={today} min={j.from || undefined} onChange={(e) => set(`work.previous.${i}.to`, e.target.value)} aria-label={L('Iş tugatgan sana')} />
                </span>
              </Field>
            </div>
          )}
        />

        <h3 className="xp-h3">{L('Professional tajriba (yil)')}</h3>
        <div className="xp-auto">
          <Icon name="clock" />
          <span>{L('Oldingi iş davrlari böyiça tizim hisoblagan tajriba:')} <b>{computedYears} {L('yil')}</b></span>
          {computedYears > 0 && String(form.work.years.total ?? '') !== String(computedYears) && (
            <button type="button" className="xp-pill" onClick={() => set('work.years.total', String(computedYears))}>{L('Qöyiş')}</button>
          )}
        </div>
        <div className="xp-grid xp-grid--3">
          {EXPERIENCE.map((x) => (
            <Field key={x.value} label={x.label} path={`work.years.${x.value}`} error={err(`work.years.${x.value}`)} required={x.value === 'total'}>
              <Num value={form.work.years[x.value]} onChange={(v) => set(`work.years.${x.value}`, v)} max={70} step={0.5} />
            </Field>
          ))}
        </div>
      </Card>
      </div>

      {/* ---------- 3. Ta'lim va ilmiy daraja ---------- */}
      <div className="xp-stepwrap" hidden={step !== 2}>
      <Card n={3} id="xp-edu" title="Ta’lim va ilmiy daraja" desc="Oliy ma’lumot, ilmiy daraja va ilmiy unvon alohida qayd etiladi">
        <h3 className="xp-h3 xp-h3--first">{L('Oliy ma’lumot')}</h3>
        <Repeat
          items={form.education.higher}
          min={1}
          max={LIMITS.higher}
          onAdd={() => set('education.higher', [...form.education.higher, emptyHigher()])}
          onRemove={removeHigher}
          render={(h, i) => (
            <>
              <div className="xp-grid xp-grid--4">
                <Field label="Oliy ta’lim muassasasi" path={`education.higher.${i}.institution`} error={err(`education.higher.${i}.institution`)} required wide>
                  <Text value={h.institution} onChange={(v) => set(`education.higher.${i}.institution`, v)} />
                </Field>
                <Field label="Davlat" path={`education.higher.${i}.country`} error={err(`education.higher.${i}.country`)} required>
                  <Select value={h.country} onChange={(v) => set(`education.higher.${i}.country`, v)} options={COUNTRIES} />
                </Field>
                <Field label="Ta’lim bosqiçi" path={`education.higher.${i}.level`} error={err(`education.higher.${i}.level`)} required>
                  <Select value={h.level} onChange={(v) => set(`education.higher.${i}.level`, v)} options={EDU_LEVELS} />
                </Field>
                <Field label="Öqişga kirgan yili" path={`education.higher.${i}.start`} error={err(`education.higher.${i}.start`)} required>
                  <Select value={h.start} onChange={(v) => set(`education.higher.${i}.start`, v)} options={YEARS} />
                </Field>
                <Field label="Bitirgan yili" path={`education.higher.${i}.end`} error={err(`education.higher.${i}.end`)} required>
                  <Select value={h.end} onChange={(v) => set(`education.higher.${i}.end`, v)} options={YEARS} />
                </Field>
                <Field label="Mutaxassislik" path={`education.higher.${i}.specialty`} error={err(`education.higher.${i}.specialty`)} required>
                  <Text value={h.specialty} onChange={(v) => set(`education.higher.${i}.specialty`, v)} />
                </Field>
                <Field label="Ta’lim yönališi" path={`education.higher.${i}.direction`}>
                  <Text value={h.direction} onChange={(v) => set(`education.higher.${i}.direction`, v)} />
                </Field>
              </div>
              <FileDrop
                path={`files.diploma.${i}`} file={files[`diploma:${i}`]} onChange={(f) => setFile(`diploma:${i}`, f)} error={fileErr(`diploma:${i}`)}
                title="Diplom nusxasi" hint="PDF, JPG yoki PNG, 10 MB gaça" accept=".pdf,image/jpeg,image/png" required
              />
            </>
          )}
        />

        <h3 className="xp-h3">{L('Ilmiy daraja')}</h3>
        <div className="xp-box">
          <div className="xp-grid xp-grid--3">
            <Field label="Ilmiy daraja" path="education.degree.degree" error={err('education.degree.degree')} required>
              <Select value={deg.degree} onChange={(v) => set('education.degree.degree', v)} options={DEGREES} />
            </Field>
            {deg.degree && deg.degree !== 'none' && (
              <>
                <Field label="Ilmiy daraja berilgan mamlakat" path="education.degree.country" error={err('education.degree.country')} required>
                  <Select value={deg.country} onChange={(v) => set('education.degree.country', v)} options={COUNTRIES} />
                </Field>
                <Field label="Berilgan yili" path="education.degree.year">
                  <Select value={deg.year} onChange={(v) => set('education.degree.year', v)} options={YEARS} />
                </Field>
                <Field label="Ilmiy ixtisoslik şifri" path="education.degree.code" error={err('education.degree.code')} required wide hint="Rasmiy klassifikatordan tanlang. Eski yoki xorijiy şifr bölsa, uni yozib “Röyxatda yöq” ni tanlang">
                  <SpecialtyPicker
                    value={deg.code} strict={false}
                    onChange={(code) => { set('education.degree.code', code); set('education.degree.name', SPECIALTY[code] ?? ''); }}
                  />
                </Field>
                <Field label="Ilmiy ixtisoslik nomi" path="education.degree.name" error={err('education.degree.name')} required wide hint={SPECIALTY[deg.code] ? 'Röyxatdan avtomatik' : undefined}>
                  {SPECIALTY[deg.code]
                    ? <input type="text" className="xp-auto-input" readOnly value={L(SPECIALTY[deg.code])} />
                    : <Text value={deg.name} onChange={(v) => set('education.degree.name', v)} placeholder={deg.code ? 'Ixtisoslik nomini kiriting' : 'Şifr tanlanganda avtomatik çiqadi'} disabled={!deg.code} />}
                </Field>
                <Field label="Dissertatsiya mavzusi" path="education.degree.topic" error={err('education.degree.topic')} required wide>
                  <Text value={deg.topic} onChange={(v) => set('education.degree.topic', v)} />
                </Field>
              </>
            )}
          </div>
          {deg.degree && deg.degree !== 'none' && (
            <FileDrop
              path="files.degree" file={files.degree} onChange={(f) => setFile('degree', f)} error={fileErr('degree')}
              title="Ilmiy daraja diplomi nusxasi" hint="PDF, 10 MB gaça" accept=".pdf,application/pdf" required
            />
          )}
        </div>

        <h3 className="xp-h3">{L('Ilmiy unvon')}</h3>
        <div className="xp-box">
          <div className="xp-grid xp-grid--3">
            <Field label="Ilmiy unvoni" path="education.title.title" error={err('education.title.title')} required>
              <Select value={tit.title} onChange={(v) => set('education.title.title', v)} options={TITLES} />
            </Field>
            {tit.title && tit.title !== 'none' && (
              <>
                <Field label="Unvon bergan taşkilot" path="education.title.org" error={err('education.title.org')} required>
                  <Text value={tit.org} onChange={(v) => set('education.title.org', v)} placeholder="Masalan: OAK" />
                </Field>
                <Field label="Berilgan yili" path="education.title.year">
                  <Select value={tit.year} onChange={(v) => set('education.title.year', v)} options={YEARS} />
                </Field>
              </>
            )}
          </div>
          {tit.title && tit.title !== 'none' && (
            <FileDrop
              path="files.title" file={files.title} onChange={(f) => setFile('title', f)} error={fileErr('title')}
              title="Guvohnoma nusxasi" hint="PDF, 10 MB gaça" accept=".pdf,application/pdf" required
            />
          )}
        </div>
        <p className="xp-note"><Icon name="alert" size="sm" />{L('Ilmiy daraja (PhD, DSc) va ilmiy unvon (Professor, Dotsent) alohida ma’lumotlar sifatida saqlanadi.')}</p>
      </Card>
      </div>

      {/* ---------- 4. Ilmiy ixtisoslik va tadqiqot yo'nalishlari ---------- */}
      <div className="xp-stepwrap" hidden={step !== 3}>
      <Card n={4} id="xp-spec" title="Ilmiy ixtisoslik va tadqiqot yönalişlari" desc="Ekspertni dissertatsiyalar bilan töğri moslaştiriş uçun eng muhim bölim">
        <h3 className="xp-h3 xp-h3--first">{L('Ilmiy yönaliş')} <small>{L('bir yoki bir neçtasini tanlang')}</small></h3>
        <div className={`xp-chips${err('specialty.fields') ? ' is-invalid' : ''}`} data-path="specialty.fields">
          {SCIENCE_FIELDS.map((f) => {
            const on = sp.fields.includes(f.value);
            return (
              <button key={f.value} type="button" className={on ? 'is-on' : ''} aria-pressed={on}
                onClick={() => set('specialty.fields', on ? sp.fields.filter((x) => x !== f.value) : [...sp.fields, f.value])}>
                {on && <Icon name="check" size="sm" />}{L(f.label)}
              </button>
            );
          })}
        </div>
        {err('specialty.fields') && <small className="xp-err">{errorText('specialty.fields', err('specialty.fields'))}</small>}
        {sp.fields.includes('other') && (
          <Field label="Boşqa yönaliş" path="specialty.fieldOther" error={err('specialty.fieldOther')} required>
            <Text value={sp.fieldOther} onChange={(v) => set('specialty.fieldOther', v)} />
          </Field>
        )}

        <h3 className="xp-h3">{L('Ilmiy ixtisoslik')}</h3>
        <div className="xp-grid xp-grid--3">
          <Field label="Fan sohasi" path="specialty.area" error={err('specialty.area')} required hint="Ixtisosliklar röyxatini saralaydi">
            <Select
              value={sp.area}
              onChange={(v) => {
                set('specialty.area', v);
                // Boşqa sohadagi ixtisoslik tanlangan bölsa, u bekor qilinadi
                if (sp.code && fieldOfCode(sp.code) !== v) { set('specialty.code', ''); set('specialty.name', ''); }
              }}
              options={SCIENCE_FIELDS.filter((f) => f.value !== 'other')}
            />
          </Field>
          <Field label="Ilmiy ixtisoslik şifri" path="specialty.code" error={err('specialty.code')} required wide hint="OAK ixtisosliklar röyxatidan (2025) tanlang: şifr yoki nomidan bir söz yozing">
            <SpecialtyPicker
              value={sp.code} field={sp.area}
              onChange={(code) => {
                set('specialty.code', code);
                set('specialty.name', SPECIALTY[code] ?? '');
                if (code) set('specialty.area', fieldOfCode(code));
              }}
            />
          </Field>
          <Field label="Ilmiy ixtisoslik nomi" path="specialty.name" hint="Şifr tanlanganda avtomatik çiqadi" className="xp-field--full">
            <input type="text" className="xp-auto-input" readOnly value={sp.code && SPECIALTY[sp.code] ? L(SPECIALTY[sp.code]) : ''} placeholder={L('Avtomatik')} />
          </Field>
        </div>
        <p className="xp-hint xp-hint--block">
          {L('Töliq röyxat:')} <a href="/ixtisosliklar-royxati" target="_blank" rel="noopener noreferrer">{L('Oliy malakali ilmiy va ilmiy-pedagog kadrlar ixtisosliklari röyxati')}</a>
        </p>

        <h3 className="xp-h3">{L('Qöşimça ixtisosliklar')} <small>{L('mavjud bölgan hollarda')}</small></h3>
        <Repeat
          items={sp.extra}
          max={5}
          addLabel="Ixtisoslik qöşiş"
          onAdd={() => set('specialty.extra', [...sp.extra, { code: '', name: '' }])}
          onRemove={(i) => set('specialty.extra', sp.extra.filter((_, k) => k !== i))}
          render={(x, i) => (
            <div className="xp-grid xp-grid--2-1" data-path={`specialty.extra.${i}`}>
              <Field label="Şifr" path={`specialty.extra.${i}`} error={err(`specialty.extra.${i}`)}>
                <SpecialtyPicker value={x.code} onChange={(code) => set(`specialty.extra.${i}`, { code, name: SPECIALTY[code] ?? '' })} placeholder="Şifr yoki nomi" />
              </Field>
              <Field label="Nomi" hint="Avtomatik">
                <input type="text" className="xp-auto-input" readOnly value={SPECIALTY[x.code] ? L(SPECIALTY[x.code]) : ''} />
              </Field>
            </div>
          )}
        />

        <h3 className="xp-h3">{L('Aniq tadqiqot yönalişlari (kalit sözlar)')}</h3>
        <Field path="specialty.keywords" error={err('specialty.keywords')} hint={`5–10 ta: Enter yoki vergul bilan ajrating (${sp.keywords.length}/10). Masalan: Xalqaro munosabatlar, Molekulyar biologiya`}>
          <Tags value={sp.keywords} onChange={(v) => set('specialty.keywords', v)} max={LIMITS.keywordsMax} placeholder="Kalit söz yozing" />
        </Field>
        <Field label="Ilmiy qiziqişlari" path="specialty.interests" error={err('specialty.interests')} hint={`${sp.interests.length} / ${LIMITS.interests} belgi`}>
          <textarea rows={3} maxLength={LIMITS.interests} value={sp.interests} onChange={(e) => set('specialty.interests', e.target.value)} placeholder={L('Kiriting')} />
        </Field>

        <h3 className="xp-h3">{L('Qaysi darajadagi dissertatsiyalarni baholay olasiz?')} <em className="xp-req">*</em></h3>
        <div className={`xp-cards xp-cards--3${err('specialty.evalLevel') ? ' is-invalid' : ''}`} data-path="specialty.evalLevel" role="radiogroup">
          {EVAL_LEVELS.map((o) => (
            <label key={o.value} className={`xp-radio${sp.evalLevel === o.value ? ' is-on' : ''}`}>
              <input type="radio" name="evalLevel" value={o.value} checked={sp.evalLevel === o.value} onChange={() => set('specialty.evalLevel', o.value)} />
              <span className="xp-radio__dot" aria-hidden="true" />{L(o.label)}
            </label>
          ))}
        </div>
        {err('specialty.evalLevel') && <small className="xp-err">{errorText('specialty.evalLevel', err('specialty.evalLevel'))}</small>}
        <p className="xp-hint xp-hint--block">{L('Bu tanlov ekspertning xohişini ifodalaydi. Yakuniy tayinlaş amaldagi qonunçilikdagi talablar asosida amalga oşiriladi.')}</p>
      </Card>
      </div>

      {/* ---------- 5. Ilmiy natijalar va yutuqlar ---------- */}
      <div className="xp-stepwrap" hidden={step !== 4}>
      <Card n={5} id="xp-results" title="Ilmiy natijalar va yutuqlar" desc="Ilmiy salohiyatni baholaş uçun ilmiy faoliyat körsatkiçlari">
        <h3 className="xp-h3 xp-h3--first">{L('Ilmiy naşrlar')}</h3>
        <div className="xp-grid xp-grid--3">
          {PUBLICATIONS.map((x) => (
            <Field key={x.value} label={x.label} path={`results.publications.${x.value}`} error={err(`results.publications.${x.value}`)} required={x.value === 'total'}>
              <Num value={form.results.publications[x.value]} onChange={(v) => set(`results.publications.${x.value}`, v)} />
            </Field>
          ))}
        </div>
        <h3 className="xp-h3">{L('Ilmiy körsatkiçlar')} <small>{L('H-index har bir baza böyiça alohida')}</small></h3>
        <div className="xp-grid xp-grid--3">
          {METRICS.map((x) => (
            <Field key={x.value} label={x.label} path={`results.metrics.${x.value}`} error={err(`results.metrics.${x.value}`)}>
              <Num value={form.results.metrics[x.value]} onChange={(v) => set(`results.metrics.${x.value}`, v)} />
            </Field>
          ))}
        </div>
        <h3 className="xp-h3">{L('Ilmiy loyihalar va grantlar')}</h3>
        <div className="xp-grid xp-grid--3">
          {PROJECTS.map((x) => (
            <Field key={x.value} label={x.label} path={`results.projects.${x.value}`} error={err(`results.projects.${x.value}`)}>
              <Num value={form.results.projects[x.value]} onChange={(v) => set(`results.projects.${x.value}`, v)} />
            </Field>
          ))}
          <Field label="Loyiha rahbari sifatidagi tajriba (yil)" path="results.leadYears">
            <Num value={form.results.leadYears} onChange={(v) => set('results.leadYears', v)} max={70} step={0.5} />
          </Field>
        </div>
      </Card>
      </div>

      {/* ---------- 6. Til bilish darajasi ---------- */}
      <div className="xp-stepwrap" hidden={step !== 5}>
      <Card n={6} id="xp-langs" title="Til biliş darajasi">
        <div className={`xp-langs${err('languages') ? ' is-invalid' : ''}`} data-path="languages">
          <div className="xp-langs__head" aria-hidden="true">
            <span />
            {LANG_LEVELS.map((l) => <span key={l.value}>{L(l.label)}</span>)}
            <span />
          </div>
          {form.languages.map((l, i) => {
            const native = l.level === 'native';
            const rowErr = err(`languages.${i}.lang`) || err(`languages.${i}.level`) || err(`languages.${i}.other`);
            return (
              // eslint-disable-next-line react/no-array-index-key
              <div key={i} className={`xp-lang${rowErr ? ' is-invalid' : ''}`} data-path={`languages.${i}.lang`}>
                <div className="xp-lang__name">
                  <Select value={l.lang} onChange={(v) => set(`languages.${i}.lang`, v)} options={LANGUAGES} aria-label={L('Til')} />
                  {l.lang === 'other' && <Text value={l.other} onChange={(v) => set(`languages.${i}.other`, v)} placeholder="Til nomi" aria-label={L('Til nomi')} />}
                </div>
                {LANG_LEVELS.filter((x) => x.value !== 'native').map((x) => (
                  <label key={x.value} className="xp-lang__cell" data-label={L(x.label)}>
                    <input type="radio" name={`lang-${i}`} checked={l.level === x.value} disabled={native} onChange={() => set(`languages.${i}.level`, x.value)} aria-label={L(x.label)} />
                  </label>
                ))}
                <label className="xp-lang__cell" data-label={L('Ona tili')}>
                  <input type="checkbox" checked={native} onChange={(e) => set(`languages.${i}.level`, e.target.checked ? 'native' : '')} aria-label={L('Ona tili')} />
                </label>
                <button type="button" className="xp-iconbtn" onClick={() => set('languages', form.languages.filter((_, k) => k !== i))} aria-label={L('Öçiriş')} disabled={form.languages.length <= 1}>
                  <Icon name="trash" size="sm" />
                </button>
                {rowErr && <small className="xp-err xp-lang__err">{L('Tilni va darajani tanlang')}</small>}
              </div>
            );
          })}
        </div>
        {form.languages.length < LIMITS.languages && (
          <button type="button" className="xp-add" onClick={() => set('languages', [...form.languages, { lang: '', other: '', level: 'basic' }])}>
            <span aria-hidden="true">+</span>{L('Yana qöşiş')}
          </button>
        )}
      </Card>
      </div>

      {/* ---------- 7. Kompetensiya va malaka ---------- */}
      <div className="xp-stepwrap" hidden={step !== 6}>
      <Card n={7} id="xp-comp" title="Kompetensiya va malaka">
        <h3 className="xp-h3 xp-h3--first">{L('Quyidagi kompetensiyalar darajasini baholang')}</h3>
        <div className="xp-grid xp-grid--2">
          {COMPETENCES.map((c) => (
            <Field key={c.value} label={c.label} path={`competence.ratings.${c.value}`} error={err(`competence.ratings.${c.value}`)} required>
              <Segmented label={c.label} value={cp.ratings[c.value] ?? ''} onChange={(v) => set(`competence.ratings.${c.value}`, v)} options={COMPETENCE_LEVELS} />
            </Field>
          ))}
        </div>

        <h3 className="xp-h3">{L('Quyidagi sertifikatlar yoki professional malakalarning mavjudligi')}</h3>
        <div className="xp-cards xp-cards--2">
          {CERTS.map((c) => (
            <CheckCard key={c.value} checked={cp.certs.includes(c.value)} onChange={(on) => set('competence.certs', on ? [...cp.certs, c.value] : cp.certs.filter((x) => x !== c.value))}>
              {c.label}
            </CheckCard>
          ))}
        </div>
        {cp.certs.includes('other') && (
          <Field label="Izoh" path="competence.certOther" error={err('competence.certOther')} required>
            <Text value={cp.certOther} onChange={(v) => set('competence.certOther', v)} />
          </Field>
        )}

        <div className="xp-grid xp-grid--2 xp-gap-top">
          <Field label="Qaysi formatdagi baholaşlarda iştirok etişingiz mumkin?" path="competence.format" error={err('competence.format')} required>
            <Select value={cp.format} onChange={(v) => set('competence.format', v)} options={EVAL_FORMATS} />
          </Field>
        </div>

        <h3 className="xp-h3">{L('Baholaş jarayonlari uçun yilning qaysi oylari sizga qulay?')} <em className="xp-req">*</em></h3>
        <div className={`xp-months${err('competence.months') ? ' is-invalid' : ''}`} data-path="competence.months">
          {MONTHS.map((m, i) => {
            const on = cp.months.includes(i + 1);
            return (
              <button key={m} type="button" className={on ? 'is-on' : ''} aria-pressed={on}
                onClick={() => set('competence.months', on ? cp.months.filter((x) => x !== i + 1) : [...cp.months, i + 1].sort((a, b) => a - b))}>
                {L(m)}
              </button>
            );
          })}
        </div>
        {err('competence.months') && <small className="xp-err">{L('Kamida bitta oyni tanlang')}</small>}
      </Card>
      </div>

      {/* ---------- 8. Qisqa ma'lumot va yuborish ---------- */}
      <div className="xp-stepwrap" hidden={step !== 7}>
      <Card n={8} id="xp-summary" title="Qisqa ma’lumot va yuboriş" desc="Yuborişdan oldin barça bosqiçlarni tekşiring">
        <ul className="xp-review">
          {STEPS.slice(0, LAST).map((st, i) => {
            const n = stepErrors(i).length;
            return (
              <li key={st.id} className={n ? 'is-bad' : 'is-ok'}>
                <span className="xp-review__ic" aria-hidden="true"><Icon name={n ? 'alert' : 'check'} size="sm" /></span>
                <span className="xp-review__t"><b>{i + 1}. {L(st.title)}</b><small>{n ? L(`${n} ta maydon töldirilmagan yoki xato`) : L('Töldirildi')}</small></span>
                <button type="button" className="xp-link" onClick={() => { goTo(i); if (n) { setChecked((c) => new Set(c).add(i)); focusFirstInvalid(); } }}>
                  {L(n ? 'Töldiriş' : 'Tahrirlaş')}
                </button>
              </li>
            );
          })}
        </ul>

        <Field
          label="Ilmiy attestatsiya jarayonlarida iştirok etişga bölgan qiziqişingiz hamda mustaqil, xolis va mas’uliyatli ekspert sifatidagi yondaşuvingizni qisqaça bayon qiling"
          path="summary.motivation" error={err('summary.motivation')} required
        >
          <textarea rows={6} value={form.summary.motivation} onChange={(e) => set('summary.motivation', e.target.value)} placeholder={L('Kiriting')} />
        </Field>
        <p className={`xp-counter${words > LIMITS.motivationWords ? ' is-over' : ''}`}>{words} / {LIMITS.motivationWords} {L('söz')}</p>

        <FileDrop
          path="files.cv" file={files.cv} onChange={(f) => setFile('cv', f)} error={fileErr('cv')}
          title="CV yoki obyektivkani yuklang" hint="PDF yoki Word, 10 MB gaça" required
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        />

        <label className={`xp-consent${err('summary.consent') ? ' is-invalid' : ''}`} data-path="summary.consent">
          <input type="checkbox" checked={form.summary.consent} onChange={(e) => set('summary.consent', e.target.checked)} />
          <span className="xp-check__box" aria-hidden="true"><Icon name="check" size="sm" /></span>
          <span>{L('Arizada berilgan barça ma’lumotlar töğri va aniq ekanligini tasdiqlayman hamda ularni ekspertlar tanlovi maqsadida qayta işlaşga roziman.')}</span>
        </label>
      </Card>
      </div>

      {state.error && <p className="xp-alert" role="alert"><Icon name="alert" />{state.error}</p>}

      <div className="xp-nav">
        {step > 0 && (
          <button type="button" className="xp-back" onClick={() => goTo(step - 1)}>
            <Icon name="arrowL" size="sm" />{L('Orqaga')}
          </button>
        )}
        <small>{L('Yozganlaringiz şu brauzerda avtomatik saqlanadi. Sahifa yangilansa, fayllarni qayta tanlaş kerak böladi.')}</small>
        {step < LAST ? (
          <button type="submit" className="xp-send">
            {L('Keyingi bosqiç')}<Icon name="arrowR" size="sm" />
          </button>
        ) : (
          <button type="submit" className="xp-send" disabled={state.sending}>
            <Icon name="send" />{L(state.sending ? 'Yuborilmoqda…' : 'Arizani yuboriş')}
          </button>
        )}
      </div>
    </form>
  );
}
