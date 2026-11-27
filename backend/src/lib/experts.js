// Ilmiy ekspertlar milliy reyestri: "Ekspert bo'lish uchun ariza" — qabul qilish, tekshirish, kuzatish, ko'rib chiqish.
// Ko'radiganlar: Administrator va Super administrator (ruxsat: 'experts').
//
// - Anketa JSON ko'rinishida saqlanadi; pasport ma'lumoti va fayllar AES-256-GCM bilan shifrlangan (corruption-crypto.js kaliti).
// - Ariza beruvchi raqam + maxfiy kod bilan holatni ko'radi: kod bazada faqat HMAC ko'rinishida.
// - Bir telefon yoki e-mail bilan ko'rib chiqilayotgan ikkinchi ariza qabul qilinmaydi (takroriy profil).
import { randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { EXPERTS_DIR, getDb } from './db';
import { checkTrackingCode, hashTrackingCode, newTrackingCode, normalizeRef, open, openFile, seal, sealFile } from './corruption-crypto';
import {
  CERT, COMPETENCES, COMPETENCE_LEVEL, COUNTRY, DEGREE, EDU_LEVEL, EVAL_FORMAT, EVAL_LEVEL, EXPERIENCE, FILE_KINDS, GENDER,
  LANGUAGE, LANG_LEVEL, LIMITS, METRICS, MONTHS, ORG_TYPE, POSITION, PROJECTS, PUBLICATIONS, SCIENCE_FIELD, STATUS, TITLE,
} from './expert-meta';
import { normalizePhone } from './expert-validate';
import { detectType } from './uploads';
import { foldSearch } from './search-fold';

export { parseApplication, normalizePhone } from './expert-validate';

const now = () => new Date().toISOString().slice(0, 19).replace('T', ' ');
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newRef = () => `E-${new Date().getUTCFullYear()}-${Array.from(randomBytes(6), (b) => ALPHABET[b % ALPHABET.length]).join('')}`;
const fileAad = (ref, stored) => `expert-file:${ref}:${stored}`;
const passportAad = (ref) => `expert-passport:${ref}`;

/* ---------- Fayllar ---------- */
const EXT_OK = { pdf: 'pdf', jpg: 'jpg', png: 'png', doc: 'doc', docx: 'docx' };

/** Formadagi fayllar → [{ slot, kind, buf, name, mime, ext }]. Xato bo'lsa fields ga yoziladi */
export async function readFiles(form, fields) {
  const out = [];
  let total = 0;
  const slots = [['photo', 'photo'], ['degree', 'degree'], ['title', 'title'], ['cv', 'cv'],
    ...Array.from({ length: LIMITS.higher }, (_, i) => [`diploma:${i}`, 'diploma'])];
  for (const [slot, kind] of slots) {
    const file = form.get(`file_${slot.replace(':', '_')}`);
    if (!file || typeof file !== 'object' || !file.size) continue;
    const rule = FILE_KINDS[kind];
    const key = `files.${slot.replace(':', '.')}`;
    if (file.size > rule.max) { fields[key] = 'size'; continue; }
    total += file.size;
    if (total > LIMITS.filesTotal) { fields[key] = 'size'; break; }
    const buf = Buffer.from(await file.arrayBuffer());
    const type = detectType(buf, file.name);
    const ext = EXT_OK[type?.ext];
    if (!ext || !rule.types.includes(ext)) { fields[key] = 'type'; continue; }
    const base = String(file.name).split(/[\\/]/).pop().replace(/[\u0000-\u001f<>:"|?*]/g, '').slice(0, 120) || `${kind}.${ext}`;
    out.push({ slot, kind, buf, mime: type.mime, ext, name: base });
  }
  return out;
}

/* ---------- Takroriy profil ---------- */
/** Ko'rib chiqilayotgan yoki tasdiqlangan ariza shu telefon yoki e-mail bilan bormi */
export function findDuplicate(phone, email) {
  return getDb().prepare(`SELECT ref FROM expert_applications
    WHERE status != 'rejected' AND (phone = ? OR email = ?) LIMIT 1`).get(normalizePhone(phone), email) ?? null;
}

/* ---------- Saqlash ---------- */
export function createApplication({ data, passport }, files) {
  const db = getDb();
  let ref = newRef();
  while (db.prepare('SELECT 1 FROM expert_applications WHERE ref = ?').get(ref)) ref = newRef();
  const code = newTrackingCode();
  const p = data.personal;
  const fullName = [p.lastName, p.firstName, p.middleName].filter(Boolean).join(' ');

  // Papka odatda getDb() da yaratiladi; `next dev` eski ulanishni saqlab qolganda ham bo'lsin
  if (files.length) fs.mkdirSync(EXPERTS_DIR, { recursive: true, mode: 0o700 });
  const written = files.map((f) => {
    const stored = `${randomBytes(16).toString('hex')}.bin`;
    const full = path.join(EXPERTS_DIR, stored);
    fs.writeFileSync(full, sealFile(f.buf, fileAad(ref, stored)), { mode: 0o600, flag: 'wx' });
    return { ...f, stored, full };
  });

  try {
    db.transaction(() => {
      const search = foldSearch([ref, fullName, p.email, p.phone, data.work.current.org, data.specialty.code, data.specialty.name, ...data.specialty.keywords].join(' '));
      const { lastInsertRowid: id } = db.prepare(`INSERT INTO expert_applications
        (ref, track_hash, full_name, phone, email, field, degree, title, eval_level, data, passport_sealed, search)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
        ref, hashTrackingCode(ref, code), fullName, normalizePhone(p.phone), p.email, data.specialty.area,
        data.education.degree.degree, data.education.title.title, data.specialty.evalLevel,
        JSON.stringify(data), passport ? seal(passport, passportAad(ref)) : null, search,
      );
      const ins = db.prepare('INSERT INTO expert_files (application_id, kind, slot, stored, name, mime, size) VALUES (?, ?, ?, ?, ?, ?, ?)');
      for (const f of written) ins.run(id, f.kind, f.slot, f.stored, f.name, f.mime, f.buf.length);
      db.prepare("INSERT INTO expert_events (application_id, kind, actor, status) VALUES (?, 'created', 'Ariza beruvçi', 'new')").run(id);
    })();
  } catch (err) {
    for (const f of written) fs.rmSync(f.full, { force: true });
    throw err;
  }
  return { ref, code };
}

/* ---------- Ariza beruvchi uchun holat ---------- */
export function findByTracking(refInput, code) {
  const ref = normalizeRef(refInput);
  if (!ref) return null;
  const row = getDb().prepare('SELECT * FROM expert_applications WHERE ref = ?').get(ref);
  // Raqam topilmasa ham HMAC hisoblanadi: javob vaqti bo'yicha raqam mavjudligini bilib bo'lmasin
  const ok = checkTrackingCode(ref, String(code ?? ''), row?.track_hash ?? '0'.repeat(64));
  return row && ok ? row : null;
}

export function applicantView(row) {
  const history = getDb().prepare("SELECT status, created_at FROM expert_events WHERE application_id = ? AND status IS NOT NULL ORDER BY id")
    .all(row.id);
  return {
    ref: row.ref,
    name: row.full_name,
    status: row.status,
    statusLabel: STATUS[row.status]?.label ?? row.status,
    statusHint: STATUS[row.status]?.hint ?? '',
    note: row.public_note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    history: history.map((h) => ({ status: h.status, label: STATUS[h.status]?.label ?? h.status, at: h.created_at })),
  };
}

/* ---------- Panel ---------- */
export const newApplicationsCount = () => getDb().prepare("SELECT COUNT(*) c FROM expert_applications WHERE status = 'new'").get().c;

export function listApplications({ status, q, field, degree, level, offset, size }) {
  const where = [];
  const args = [];
  if (status && STATUS[status]) { where.push('status = ?'); args.push(status); }
  if (field) { where.push('field = ?'); args.push(field); }
  if (degree) { where.push('degree = ?'); args.push(degree); }
  if (level) { where.push("(eval_level = ? OR eval_level = 'both')"); args.push(level); }
  if (q) { where.push("search LIKE ? ESCAPE '\\'"); args.push(`%${foldSearch(q).replace(/[\\%_]/g, '\\$&')}%`); }
  const sql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const db = getDb();
  const total = db.prepare(`SELECT COUNT(*) c FROM expert_applications ${sql}`).get(...args).c;
  const rows = db.prepare(`SELECT id, ref, status, full_name, phone, email, field, degree, title, eval_level, data, unread, created_at, updated_at
    FROM expert_applications ${sql} ORDER BY id DESC LIMIT ? OFFSET ?`).all(...args, size, offset);
  const counts = Object.fromEntries(db.prepare('SELECT status, COUNT(*) c FROM expert_applications GROUP BY status').all().map((r) => [r.status, r.c]));
  const items = rows.map((r) => {
    const d = JSON.parse(r.data);
    return {
      id: r.id, ref: r.ref, status: r.status, name: r.full_name, phone: d.personal.phone, email: r.email,
      field: r.field, degree: r.degree, title: r.title, evalLevel: r.eval_level, unread: r.unread,
      org: d.work.current.org, specialty: `${d.specialty.code} ${d.specialty.name}`.trim(),
      hIndex: d.results.metrics.scopusH ?? d.results.metrics.wosH ?? d.results.metrics.scholarH ?? null,
      createdAt: r.created_at,
    };
  });
  return { items, total, counts };
}

export function getApplication(id, user) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM expert_applications WHERE id = ?').get(id);
  if (!row) return null;
  if (row.unread) db.prepare('UPDATE expert_applications SET unread = 0 WHERE id = ?').run(id);
  let passport = '';
  if (row.passport_sealed) {
    try { passport = open(row.passport_sealed, passportAad(row.ref)); } catch { passport = '— (şifrni oçib bölmadi)'; }
  }
  const files = db.prepare('SELECT id, kind, slot, name, mime, size, created_at FROM expert_files WHERE application_id = ? ORDER BY id').all(id);
  const events = db.prepare('SELECT kind, actor, status, note, created_at FROM expert_events WHERE application_id = ? ORDER BY id').all(id);
  // Shu telefon yoki e-mail bilan boshqa arizalar (avval rad etilganlar ham)
  const related = db.prepare('SELECT id, ref, status, created_at FROM expert_applications WHERE id != ? AND (phone = ? OR email = ?) ORDER BY id DESC LIMIT 10')
    .all(id, row.phone, row.email);
  void user;
  return {
    id: row.id, ref: row.ref, status: row.status, note: row.public_note,
    createdAt: row.created_at, updatedAt: row.updated_at,
    data: JSON.parse(row.data), passport, files, events, related,
  };
}

export function updateApplication(id, { status, note, internal }, user) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM expert_applications WHERE id = ?').get(id);
  if (!row) return null;
  const next = status && STATUS[status] ? status : row.status;
  const publicNote = note === undefined ? row.public_note : String(note).trim().slice(0, 2000);
  const comment = String(internal ?? '').trim().slice(0, 2000);
  if (next === row.status && publicNote === row.public_note && !comment) return row;
  db.transaction(() => {
    db.prepare("UPDATE expert_applications SET status = ?, public_note = ?, updated_at = datetime('now') WHERE id = ?").run(next, publicNote, id);
    if (next !== row.status) {
      db.prepare("INSERT INTO expert_events (application_id, kind, actor, user_id, status, note) VALUES (?, 'status', ?, ?, ?, ?)")
        .run(id, user.name, user.id, next, publicNote !== row.public_note ? publicNote : '');
    } else if (publicNote !== row.public_note) {
      db.prepare("INSERT INTO expert_events (application_id, kind, actor, user_id, note) VALUES (?, 'note', ?, ?, ?)").run(id, user.name, user.id, publicNote);
    }
    if (comment) {
      db.prepare("INSERT INTO expert_events (application_id, kind, actor, user_id, note) VALUES (?, 'comment', ?, ?, ?)").run(id, user.name, user.id, comment);
    }
  })();
  return db.prepare('SELECT * FROM expert_applications WHERE id = ?').get(id);
}

export function readExpertFile(appId, fileId) {
  const db = getDb();
  const f = db.prepare(`SELECT f.*, a.ref FROM expert_files f JOIN expert_applications a ON a.id = f.application_id
    WHERE f.id = ? AND f.application_id = ?`).get(fileId, appId);
  if (!f) return null;
  const buf = openFile(fs.readFileSync(path.join(EXPERTS_DIR, f.stored)), fileAad(f.ref, f.stored));
  return { buf, name: f.name, mime: f.mime };
}

/* ---------- Excel eksport ---------- */
const dmy = (v) => {
  const m = String(v ?? '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : '';
};
const dmyTime = (v) => {
  const m = String(v ?? '').match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/);
  return m ? `${m[3]}.${m[2]}.${m[1]} ${m[4]}:${m[5]}` : '';
};
const lbl = (dict, v) => dict[v]?.label ?? '';
const country = (v) => lbl(COUNTRY, v);
const num = (v) => (v === null || v === undefined || v === '' ? '' : Number(v));

// Ustunlar tartibi = Excel'dagi tartib. Har bir ma'lumot alohida katakda
const EXPORT_COLUMNS = [
  ['ref', 'Ariza raqami', { center: true }],
  ['status', 'Holati'],
  ['createdAt', 'Yuborilgan sana', { center: true }],
  ['lastName', 'Familiyasi'], ['firstName', 'Ismi'], ['middleName', 'Otasining ismi'],
  ['birthDate', 'Tuğilgan sanasi', { center: true }], ['gender', 'Jinsi'],
  ['citizenship', 'Fuqaroligi'], ['country', 'Yaşaş mamlakati'], ['region', 'Viloyat / şahar'],
  ['passport', 'Pasport / JŞŞIR', { center: true }],
  ['phone', 'Telefon raqami', { center: true }], ['email', 'E-mail'], ['emailVerified', 'E-mail tasdiqlangan', { center: true }],
  ['orcid', 'ORCID ID'], ['scopus', 'Scopus Author ID'], ['wos', 'Web of Science profili'], ['scholar', 'Google Scholar profili'],
  ['org', 'Taşkilot nomi'], ['orgType', 'Taşkilot turi'], ['orgCountry', 'Taşkilot mamlakati'], ['position', 'Lavozimi'],
  ['employed', 'Hozir işlaydimi', { center: true }],
  ['previous', 'Oldingi iş joylari'],
  ...EXPERIENCE.map((x) => [`years_${x.value}`, `${x.label} (yil)`, { width: 14 }]),
  ['computedYears', 'Tizim hisoblagan tajriba (yil)', { width: 14 }],
  ['higher', 'Oliy ma’lumot'],
  ['degree', 'Ilmiy daraja'], ['degreeCountry', 'Daraja berilgan mamlakat'], ['degreeCode', 'Daraja ixtisoslik şifri', { center: true }],
  ['degreeName', 'Daraja ixtisoslik nomi'], ['degreeTopic', 'Dissertatsiya mavzusi'], ['degreeYear', 'Daraja berilgan yil', { center: true }],
  ['title', 'Ilmiy unvon'], ['titleOrg', 'Unvon bergan taşkilot'], ['titleYear', 'Unvon berilgan yil', { center: true }],
  ['fields', 'Ilmiy yönalişlar'], ['area', 'Fan sohasi'], ['code', 'Ixtisoslik şifri', { center: true }], ['name', 'Ixtisoslik nomi'],
  ['extra', 'Qöşimça ixtisosliklar'], ['keywords', 'Kalit sözlar'], ['interests', 'Ilmiy qiziqişlari'],
  ['evalLevel', 'Baholay oladigan dissertatsiyalar'],
  ...PUBLICATIONS.map((x) => [`pub_${x.value}`, x.label, { width: 14 }]),
  ...METRICS.map((x) => [`met_${x.value}`, x.label, { width: 12 }]),
  ...PROJECTS.map((x) => [`prj_${x.value}`, x.label, { width: 14 }]),
  ['leadYears', 'Loyiha rahbari sifatidagi tajriba (yil)', { width: 14 }],
  ['languages', 'Til biliş darajasi'],
  ...COMPETENCES.map((x) => [`cmp_${x.value}`, x.label, { width: 16 }]),
  ['certs', 'Sertifikatlar va malakalar'], ['format', 'Baholaş formati'], ['months', 'Qulay oylar'],
  ['motivation', 'Qisqa ma’lumot (motivatsiya)', { width: 55 }],
].map(([key, title, o]) => ({ key, title, ...o }));

/** Excel eksport: { columns, rows } — har bir anketa maydoni alohida ustunda */
export function exportTable({ status }) {
  const db = getDb();
  const list = status && STATUS[status]
    ? db.prepare('SELECT * FROM expert_applications WHERE status = ? ORDER BY id DESC').all(status)
    : db.prepare('SELECT * FROM expert_applications ORDER BY id DESC').all();
  const rows = list.map((r) => {
    const d = JSON.parse(r.data);
    const p = d.personal;
    const cur = d.work.current;
    const deg = d.education.degree;
    const tit = d.education.title;
    const sp = d.specialty;
    const res = d.results;
    const cp = d.competence;
    let passport = '';
    if (r.passport_sealed) {
      try { passport = open(r.passport_sealed, passportAad(r.ref)); } catch { passport = '—'; }
    }
    const row = {
      ref: r.ref, status: lbl(STATUS, r.status), createdAt: dmyTime(r.created_at),
      lastName: p.lastName, firstName: p.firstName, middleName: p.middleName,
      birthDate: dmy(p.birthDate), gender: lbl(GENDER, p.gender),
      citizenship: country(p.citizenship), country: country(p.country), region: p.region,
      passport, phone: p.phone, email: p.email, emailVerified: d.verification?.email ? 'Ha' : 'Yöq',
      orcid: p.orcid, scopus: p.scopus, wos: p.wos, scholar: p.scholar,
      org: cur.org, orgType: cur.orgType === 'other' ? cur.orgTypeOther : lbl(ORG_TYPE, cur.orgType),
      orgCountry: country(cur.country), position: cur.position === 'other' ? cur.positionOther : lbl(POSITION, cur.position),
      employed: cur.employed === 'yes' ? 'Ha' : cur.employed === 'no' ? 'Yöq' : '',
      previous: d.work.previous.map((j) => `${j.org}, ${j.position} (${country(j.country)}), ${dmy(j.from)} — ${dmy(j.to)}`).join('\n'),
      computedYears: num(d.work.computedYears),
      higher: d.education.higher.map((h) => [h.institution, country(h.country), lbl(EDU_LEVEL, h.level), h.specialty, h.direction, `${h.start ?? ''}–${h.end ?? ''}`]
        .filter(Boolean).join(', ')).join('\n'),
      degree: lbl(DEGREE, deg.degree), degreeCountry: deg.degree && deg.degree !== 'none' ? country(deg.country) : '',
      degreeCode: deg.code, degreeName: deg.name, degreeTopic: deg.topic, degreeYear: num(deg.year),
      title: lbl(TITLE, tit.title), titleOrg: tit.org, titleYear: num(tit.year),
      fields: sp.fields.map((f) => (f === 'other' ? sp.fieldOther : lbl(SCIENCE_FIELD, f))).filter(Boolean).join('; '),
      area: lbl(SCIENCE_FIELD, sp.area), code: sp.code, name: sp.name,
      extra: sp.extra.map((x) => `${x.code} — ${x.name}`).join('\n'),
      keywords: sp.keywords.join('; '), interests: sp.interests, evalLevel: lbl(EVAL_LEVEL, sp.evalLevel),
      leadYears: num(res.leadYears),
      languages: d.languages.map((l) => `${l.lang === 'other' ? l.other : lbl(LANGUAGE, l.lang)} — ${lbl(LANG_LEVEL, l.level)}`).join('\n'),
      certs: cp.certs.map((c) => (c === 'other' ? cp.certOther : lbl(CERT, c))).filter(Boolean).join('; '),
      format: lbl(EVAL_FORMAT, cp.format),
      months: cp.months.map((m) => MONTHS[m - 1]).filter(Boolean).join(', '),
      motivation: d.summary.motivation,
    };
    for (const x of EXPERIENCE) row[`years_${x.value}`] = num(d.work.years[x.value]);
    for (const x of PUBLICATIONS) row[`pub_${x.value}`] = num(res.publications[x.value]);
    for (const x of METRICS) row[`met_${x.value}`] = num(res.metrics[x.value]);
    for (const x of PROJECTS) row[`prj_${x.value}`] = num(res.projects[x.value]);
    for (const x of COMPETENCES) row[`cmp_${x.value}`] = lbl(COMPETENCE_LEVEL, cp.ratings?.[x.value]);
    return row;
  });
  return { columns: EXPORT_COLUMNS, rows };
}
