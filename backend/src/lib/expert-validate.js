// "Ekspert bo'lish uchun ariza" anketasini tekshirish. Toza funksiya (node/next'ga bog'liq emas):
// sayt formasi yuborishdan oldin, server esa qabul qilishda aynan shu qoidalarni ishlatadi.
import {
  CERT, COMPETENCES, COMPETENCE_LEVEL, COUNTRY, DEGREE, EDU_LEVEL, EVAL_FORMAT, EVAL_LEVEL, EXPERIENCE, GENDER,
  LANGUAGE, LANG_LEVEL, LIMITS, METRICS, ORG_TYPE, POSITION, PROJECTS, PUBLICATIONS, SCIENCE_FIELD, SPECIALTY_CODE, TITLE,
  fieldOfCode, isOrcid, orcidId, scopusId, totalExperienceYears, wordCount,
} from './expert-meta.js';
import { SPECIALTY } from './expert-specialties.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* ---------- Tekshiruv yordamchilari ---------- */
const s = (v, max = 300) => (typeof v === 'string' ? v.trim().replace(/\s+/g, ' ').slice(0, max) : '');
const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const arr = (v, max) => (Array.isArray(v) ? v.slice(0, max) : []);
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const pick = (v, dict) => (typeof v === 'string' && dict[v] ? v : '');
const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const year = (v) => {
  const n = Number.parseInt(v, 10);
  return n >= 1950 && n <= new Date().getFullYear() + 1 ? n : null;
};
/** Manfiy bo'lmagan butun son (bo'sh — null) */
const count = (v, max = 100000) => {
  if (v === '' || v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 && n <= max ? Math.round(n * 10) / 10 : undefined;
};
const url = (v) => {
  const u = s(v, 500);
  return !u || /^https?:\/\/[^\s<>"]+$/i.test(u) ? u : null;
};
export const normalizePhone = (v) => String(v ?? '').replace(/\D/g, '').slice(0, 15);

/**
 * Formadan kelgan JSON → tekshirilgan anketa. Natija: { data, passport, fields } — fields bo'sh bo'lmasa, xato.
 * fileSlots — yuklangan fayllar uyalari (masalan 'photo', 'diploma:0'): majburiy hujjatlar shu yerda tekshiriladi.
 */
export function parseApplication(raw, fileSlots = new Set()) {
  const f = {};
  const r = obj(raw);

  /* 1. Shaxsiy ma'lumotlar */
  const p0 = obj(r.personal);
  const personal = {
    lastName: s(p0.lastName, 80), firstName: s(p0.firstName, 80), middleName: s(p0.middleName, 80),
    birthDate: s(p0.birthDate, 10), gender: pick(p0.gender, GENDER),
    citizenship: pick(p0.citizenship, COUNTRY), country: pick(p0.country, COUNTRY), region: s(p0.region, 120),
    phone: s(p0.phone, 30), email: s(p0.email, 254).toLowerCase(),
    orcid: s(p0.orcid, 80), scopus: s(p0.scopus, 200), wos: s(p0.wos, 300), scholar: s(p0.scholar, 300),
  };
  if (personal.lastName.length < 2) f['personal.lastName'] = 'required';
  if (personal.firstName.length < 2) f['personal.firstName'] = 'required';
  if (personal.middleName.length < 2) f['personal.middleName'] = 'required';
  const today = new Date().toISOString().slice(0, 10);
  if (!isDate(personal.birthDate) || personal.birthDate < '1920-01-01' || personal.birthDate > today) f['personal.birthDate'] = 'invalid';
  else {
    const age = (Date.now() - Date.parse(personal.birthDate)) / (365.25 * 86400e3);
    if (age < 21) f['personal.birthDate'] = 'age';
  }
  if (!personal.gender) f['personal.gender'] = 'required';
  if (!personal.citizenship) f['personal.citizenship'] = 'required';
  if (!personal.country) f['personal.country'] = 'required';
  if (personal.region.length < 2) f['personal.region'] = 'required';
  const phoneDigits = normalizePhone(personal.phone);
  if (phoneDigits.length < 9 || phoneDigits.length > 15) f['personal.phone'] = 'invalid';
  if (!EMAIL.test(personal.email)) f['personal.email'] = 'invalid';
  if (personal.orcid) {
    if (isOrcid(personal.orcid)) personal.orcid = orcidId(personal.orcid);
    else f['personal.orcid'] = 'invalid';
  }
  if (personal.scopus) {
    const id = scopusId(personal.scopus);
    if (id) personal.scopus = id; else f['personal.scopus'] = 'invalid';
  }
  for (const k of ['wos', 'scholar']) {
    const u = url(personal[k]);
    if (u === null) f[`personal.${k}`] = 'url'; else personal[k] = u;
  }
  // Pasport / ID: O'zbekiston fuqarosi uchun majburiy (AA1234567 yoki JSHSHIR 14 raqam), boshqalarga ixtiyoriy
  const passport = s(p0.passport, 40).toUpperCase().replace(/\s+/g, '');
  if (personal.citizenship === 'UZ' && !/^[A-Z]{2}\d{7}$/.test(passport) && !/^\d{14}$/.test(passport)) f['personal.passport'] = 'invalid';
  else if (passport && passport.length < 5) f['personal.passport'] = 'invalid';

  /* 2. Ish joyi va tajriba */
  const w0 = obj(r.work);
  const c0 = obj(w0.current);
  const current = {
    org: s(c0.org, 300), orgType: pick(c0.orgType, ORG_TYPE), orgTypeOther: s(c0.orgTypeOther, 120),
    country: pick(c0.country, COUNTRY), position: pick(c0.position, POSITION), positionOther: s(c0.positionOther, 160),
    employed: c0.employed === 'no' ? 'no' : c0.employed === 'yes' ? 'yes' : '',
  };
  if (current.org.length < 2) f['work.current.org'] = 'required';
  if (!current.orgType) f['work.current.orgType'] = 'required';
  if (current.orgType === 'other' && current.orgTypeOther.length < 2) f['work.current.orgTypeOther'] = 'required';
  if (!current.country) f['work.current.country'] = 'required';
  if (!current.position) f['work.current.position'] = 'required';
  if (current.position === 'other' && current.positionOther.length < 2) f['work.current.positionOther'] = 'required';
  if (!current.employed) f['work.current.employed'] = 'required';

  const previous = arr(w0.previous, LIMITS.jobs).map((j0, i) => {
    const j = obj(j0);
    const job = { org: s(j.org, 300), position: s(j.position, 160), from: s(j.from, 10), to: s(j.to, 10), country: pick(j.country, COUNTRY) };
    if (job.org.length < 2) f[`work.previous.${i}.org`] = 'required';
    if (job.position.length < 2) f[`work.previous.${i}.position`] = 'required';
    if (!isDate(job.from)) f[`work.previous.${i}.from`] = 'required';
    if (!isDate(job.to) || job.to < job.from) f[`work.previous.${i}.to`] = 'invalid';
    if (!job.country) f[`work.previous.${i}.country`] = 'required';
    return job;
  });
  const y0 = obj(w0.years);
  const years = {};
  for (const { value } of EXPERIENCE) {
    const n = count(y0[value], 70);
    if (n === undefined) f[`work.years.${value}`] = 'invalid'; else years[value] = n;
  }
  if (years.total == null) f['work.years.total'] = 'required';
  // Tizim hisoblagan tajriba (ish davrlari bo'yicha): adminga solishtirish uchun
  const computedYears = totalExperienceYears(previous);

  /* 3. Ta'lim, ilmiy daraja va unvon */
  const e0 = obj(r.education);
  const higherRaw = arr(e0.higher, LIMITS.higher);
  if (!higherRaw.length) f['education.higher'] = 'required';
  const higher = higherRaw.map((h0, i) => {
    const h = obj(h0);
    const item = {
      institution: s(h.institution, 300), country: pick(h.country, COUNTRY), level: pick(h.level, EDU_LEVEL),
      specialty: s(h.specialty, 200), direction: s(h.direction, 200), start: year(h.start), end: year(h.end),
    };
    if (item.institution.length < 2) f[`education.higher.${i}.institution`] = 'required';
    if (!item.country) f[`education.higher.${i}.country`] = 'required';
    if (!item.level) f[`education.higher.${i}.level`] = 'required';
    if (item.specialty.length < 2) f[`education.higher.${i}.specialty`] = 'required';
    if (!item.start) f[`education.higher.${i}.start`] = 'invalid';
    if (!item.end || (item.start && item.end < item.start)) f[`education.higher.${i}.end`] = 'invalid';
    // Har bir oliy ma'lumot bosqichiga diplom nusxasi majburiy
    if (!fileSlots.has(`diploma:${i}`)) f[`files.diploma.${i}`] = 'required';
    return item;
  });
  const d0 = obj(e0.degree);
  const degree = {
    degree: pick(d0.degree, DEGREE), country: pick(d0.country, COUNTRY), code: s(d0.code, 8),
    name: s(d0.name, 300), topic: s(d0.topic, 500), year: year(d0.year),
  };
  if (!degree.degree) f['education.degree.degree'] = 'required';
  if (degree.degree && degree.degree !== 'none') {
    if (!degree.country) f['education.degree.country'] = 'required';
    if (!SPECIALTY_CODE.test(degree.code)) f['education.degree.code'] = 'invalid';
    // Amaldagi röyxatdagi şifr — nomi röyxatdan olinadi; eski yoki xorijiy şifr bölsa nomi qölda yoziladi
    else if (SPECIALTY[degree.code]) degree.name = SPECIALTY[degree.code];
    if (degree.name.length < 3) f['education.degree.name'] = 'required';
    if (degree.topic.length < 5) f['education.degree.topic'] = 'required';
    if (!fileSlots.has('degree')) f['files.degree'] = 'required';
  }
  const t0 = obj(e0.title);
  const title = { title: pick(t0.title, TITLE), org: s(t0.org, 300), year: year(t0.year) };
  if (!title.title) f['education.title.title'] = 'required';
  if (title.title && title.title !== 'none') {
    if (title.org.length < 2) f['education.title.org'] = 'required';
    if (!fileSlots.has('title')) f['files.title'] = 'required';
  }

  /* 4. Ixtisoslik va tadqiqot yo'nalishlari */
  const sp0 = obj(r.specialty);
  const specialty = {
    fields: [...new Set(arr(sp0.fields, 30).filter((v) => SCIENCE_FIELD[v]))],
    fieldOther: s(sp0.fieldOther, 200),
    area: pick(sp0.area, SCIENCE_FIELD),
    // Ixtisoslik faqat rasmiy röyxatdan: nomi va fan sohasi şifrdan avtomatik
    code: s(sp0.code, 8), name: '',
    extra: arr(sp0.extra, 5).map((x0) => {
      const code = s(obj(x0).code, 8);
      return { code, name: SPECIALTY[code] ?? '' };
    }).filter((x) => x.code),
    keywords: [...new Set(arr(sp0.keywords, LIMITS.keywordsMax + 5).map((k) => s(k, 80)).filter(Boolean))],
    interests: text(sp0.interests, LIMITS.interests + 50),
    evalLevel: pick(sp0.evalLevel, EVAL_LEVEL),
  };
  if (!specialty.fields.length) f['specialty.fields'] = 'required';
  if (specialty.fields.includes('other') && specialty.fieldOther.length < 3) f['specialty.fieldOther'] = 'required';
  if (SPECIALTY[specialty.code]) {
    specialty.name = SPECIALTY[specialty.code];
    specialty.area = fieldOfCode(specialty.code) || specialty.area;
  } else f['specialty.code'] = specialty.code ? 'unknown' : 'required';
  if (!specialty.area) f['specialty.area'] = 'required';
  specialty.extra.forEach((x, i) => {
    if (!x.name) f[`specialty.extra.${i}`] = 'unknown';
    else if (x.code === specialty.code || specialty.extra.findIndex((y) => y.code === x.code) !== i) f[`specialty.extra.${i}`] = 'duplicate';
  });
  if (specialty.keywords.length < LIMITS.keywordsMin || specialty.keywords.length > LIMITS.keywordsMax) f['specialty.keywords'] = 'count';
  if (specialty.interests.length > LIMITS.interests) f['specialty.interests'] = 'long';
  if (!specialty.evalLevel) f['specialty.evalLevel'] = 'required';

  /* 5. Ilmiy natijalar */
  const res0 = obj(r.results);
  const results = { publications: {}, metrics: {}, projects: {} };
  for (const [group, items] of [['publications', PUBLICATIONS], ['metrics', METRICS], ['projects', PROJECTS]]) {
    const src = obj(res0[group]);
    for (const { value } of items) {
      const n = count(src[value], 1000000);
      if (n === undefined) f[`results.${group}.${value}`] = 'invalid'; else results[group][value] = n;
    }
  }
  if (results.publications.total == null) f['results.publications.total'] = 'required';
  results.leadYears = count(res0.leadYears, 70) ?? null;

  /* 6. Til bilish darajasi */
  const languages = arr(r.languages, LIMITS.languages).map((l0, i) => {
    const l = obj(l0);
    const item = { lang: pick(l.lang, LANGUAGE), other: s(l.other, 60), level: pick(l.level, LANG_LEVEL) };
    if (!item.lang) f[`languages.${i}.lang`] = 'required';
    if (item.lang === 'other' && item.other.length < 2) f[`languages.${i}.other`] = 'required';
    if (!item.level) f[`languages.${i}.level`] = 'required';
    return item;
  });
  if (!languages.length) f.languages = 'required';

  /* 7. Kompetensiya va malaka */
  const cp0 = obj(r.competence);
  const ratings = {};
  for (const { value } of COMPETENCES) {
    const v = pick(String(obj(cp0.ratings)[value] ?? ''), COMPETENCE_LEVEL);
    if (!v) f[`competence.ratings.${value}`] = 'required';
    ratings[value] = v;
  }
  const competence = {
    ratings,
    certs: [...new Set(arr(cp0.certs, 10).filter((v) => CERT[v]))],
    certOther: s(cp0.certOther, 300),
    format: pick(cp0.format, EVAL_FORMAT),
    months: [...new Set(arr(cp0.months, 12).map(Number).filter((m) => Number.isInteger(m) && m >= 1 && m <= 12))].sort((a, b) => a - b),
  };
  if (competence.certs.includes('other') && competence.certOther.length < 3) f['competence.certOther'] = 'required';
  if (!competence.format) f['competence.format'] = 'required';
  if (!competence.months.length) f['competence.months'] = 'required';

  /* 8. Qisqa ma'lumot va rozilik */
  const sm0 = obj(r.summary);
  const summary = { motivation: text(sm0.motivation, 2000) };
  const words = wordCount(summary.motivation);
  if (words < 10) f['summary.motivation'] = 'short';
  else if (words > LIMITS.motivationWords) f['summary.motivation'] = 'long';
  if (sm0.consent !== true) f['summary.consent'] = 'required';
  if (!fileSlots.has('cv')) f['files.cv'] = 'required';

  const data = {
    personal, work: { current, previous, years, computedYears },
    education: { higher, degree, title }, specialty, results, languages, competence, summary,
  };
  return { data, passport, fields: f };
}
