// Korrupsiya haqida xabarlar: qabul qilish, kuzatish, ko'rib chiqish. Faqat Super administrator (ruxsat: 'corruption').
//
// Himoya qatlamlari:
// 1. Mazmun, shaxsiy ma'lumotlar, fayllar va izohlar shifrlangan (corruption-crypto.js).
// 2. O'chirish va mazmunni o'zgartirish baza triggerlari bilan taqiqlangan (db.js), API'da ham DELETE yo'q.
// 3. Har bir ochish, yuklab olish, holat o'zgarishi va izoh — zanjirli jurnalda (HMAC), buzilsa panelda ko'rinadi.
// 4. Bo'limni ochish uchun qayta tasdiq (2FA kodi yoki parol): sessiya o'g'irlansa ham 30 daqiqadan ortiq ishlamaydi.
// 5. Xabar beruvchining IP manzili, brauzeri va qurilmasi saqlanmaydi.
import { createHash, randomBytes } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { currentToken } from './auth';
import { CORRUPTION_DIR, getDb } from './db';
import {
  GENESIS, chainHash, checkTrackingCode, hashTrackingCode, keySource, newRef, newTrackingCode, normalizeRef, open, openFile, seal, sealFile,
} from './corruption-crypto';
import { CATEGORY, LEADER, STATUS } from './corruption-meta';
import { foldSearch } from './search-fold';

const UNLOCK_MINUTES = 30;
const VIEW_LOG_GAP_MS = 5 * 60 * 1000; // Bir xodimning bir xabarni qayta-qayta ochishi jurnalni to'ldirmasin

const now = () => new Date().toISOString().slice(0, 19).replace('T', ' ');
const sha = (v) => createHash('sha256').update(v).digest('hex');
const reportAad = (ref) => `report:${ref}`;
const eventAad = (id) => `event:${id}`;
const fileAad = (ref, stored) => `file:${ref}:${stored}`;

/* ---------- Jurnal zanjiri ---------- */
export function appendEvent(db, reportId, kind, { actor = null, userId = null, isPublic = false, data, at = now() } = {}) {
  const prev = db.prepare('SELECT hash FROM corruption_events WHERE report_id = ? ORDER BY id DESC LIMIT 1').get(reportId)?.hash ?? GENESIS;
  const e = {
    report_id: reportId, kind, actor, user_id: userId, public: isPublic ? 1 : 0,
    data: data === undefined ? null : seal(data, eventAad(reportId)), created_at: at,
  };
  db.prepare(`INSERT INTO corruption_events (report_id, kind, actor, user_id, public, data, prev_hash, hash, created_at)
    VALUES (@report_id, @kind, @actor, @user_id, @public, @data, @prev, @hash, @created_at)`)
    .run({ ...e, prev, hash: chainHash(prev, e) });
}

/** Zanjir butunmi: har bir yozuv oldingisiga bog'langan va HMAC to'g'ri. Buzilgan birinchi yozuv id'si yoki null */
function brokenLink(events) {
  let prev = GENESIS;
  for (const e of events) {
    if (e.prev_hash !== prev || chainHash(prev, e) !== e.hash) return e.id;
    prev = e.hash;
  }
  return null;
}

const openEvent = (e) => {
  try { return e.data ? open(e.data, eventAad(e.report_id)) : null; } catch { return { error: true }; }
};

function openBody(row) {
  try { return open(row.sealed, reportAad(row.ref)); } catch (err) { return { error: err.message }; }
}

/* ---------- Saytdan yangi xabar ---------- */
/** input — tekshirilgan maydonlar, files — [{ buf, name, type, cleaned }]. Natija: { ref, code } — kod faqat shu yerda bir marta */
export function createReport(input, files) {
  const db = getDb();
  let ref = newRef();
  while (db.prepare('SELECT 1 FROM corruption_reports WHERE ref = ?').get(ref)) ref = newRef();
  const code = newTrackingCode();

  // Fayllar avval diskka (shifrlangan) yoziladi; bazaga yozish muvaffaqiyatsiz bo'lsa, o'chiriladi
  const written = files.map((f) => {
    const stored = `${randomBytes(16).toString('hex')}.bin`;
    const full = path.join(CORRUPTION_DIR, stored);
    fs.writeFileSync(full, sealFile(f.buf, fileAad(ref, stored)), { mode: 0o600, flag: 'wx' });
    return { ...f, stored, full };
  });

  const body = {
    anonymous: input.anonymous,
    name: input.name, phone: input.phone, email: input.email,
    organization: input.organization, person: input.person,
    date: input.date, amount: input.amount, currency: input.currency,
    description: input.description,
  };

  try {
    db.transaction(() => {
      const at = now();
      const { lastInsertRowid } = db.prepare(`INSERT INTO corruption_reports
        (ref, track_hash, anonymous, category, subject_role, leadership, sealed, file_count, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
        .run(ref, hashTrackingCode(ref, code), input.anonymous ? 1 : 0, input.category, input.subject, input.leadership, seal(body, reportAad(ref)), written.length, at, at);
      const id = Number(lastInsertRowid);
      const insertFile = db.prepare(`INSERT INTO corruption_files (report_id, stored, sealed_name, mime, size, sha256, cleaned)
        VALUES (?, ?, ?, ?, ?, ?, ?)`);
      for (const f of written) {
        insertFile.run(id, f.stored, seal(f.name, fileAad(ref, f.stored)), f.type.mime, f.buf.length, sha(f.buf), f.cleaned ? 1 : 0);
      }
      appendEvent(db, id, 'created', { actor: 'Xabar beruvçi', isPublic: true, data: { files: written.length }, at });
    })();
  } catch (err) {
    for (const f of written) fs.rmSync(f.full, { force: true });
    throw err;
  }
  return { ref, code };
}

/* ---------- Xabar beruvchi: raqam + maxfiy kod ---------- */
export function findByTracking(ref, code) {
  const r = normalizeRef(ref);
  if (!r) return null;
  const row = getDb().prepare('SELECT * FROM corruption_reports WHERE ref = ?').get(r);
  // Raqam topilmasa ham HMAC hisoblanadi: javob vaqti bo'yicha raqam mavjudligini bilib bo'lmasin
  const ok = checkTrackingCode(r, code, row?.track_hash ?? '0'.repeat(64));
  return row && ok ? row : null;
}

/** Xabar beruvchi ko'radigan ma'lumot: holat va ochiq voqealar. Xodim ismi, ichki izohlar ko'rsatilmaydi */
export function reporterView(row) {
  const events = getDb().prepare('SELECT * FROM corruption_events WHERE report_id = ? AND public = 1 ORDER BY id').all(row.id);
  return {
    ref: row.ref,
    status: row.status,
    category: row.category,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    files: row.file_count,
    timeline: events.map((e) => {
      const d = openEvent(e) ?? {};
      if (e.kind === 'status') return { kind: 'status', at: e.created_at, status: d.to };
      if (e.kind === 'reply') return { kind: 'reply', at: e.created_at, text: d.text ?? '' };
      if (e.kind === 'reporter_message') return { kind: 'message', at: e.created_at, text: d.text ?? '' };
      return { kind: e.kind, at: e.created_at };
    }),
  };
}

export function addReporterMessage(row, text) {
  const db = getDb();
  db.transaction(() => {
    appendEvent(db, row.id, 'reporter_message', { actor: 'Xabar beruvçi', isPublic: true, data: { text } });
    db.prepare("UPDATE corruption_reports SET unread = unread + 1, updated_at = datetime('now') WHERE id = ?").run(row.id);
  })();
}

/* ---------- Panel: ro'yxat va statistika ---------- */
function summary(row) {
  const b = openBody(row);
  return {
    id: row.id, ref: row.ref, status: row.status, category: row.category, subject: row.subject_role, leadership: row.leadership,
    anonymous: Boolean(row.anonymous), files: row.file_count, unread: row.unread, source: row.source,
    createdAt: row.created_at, updatedAt: row.updated_at,
    organization: b.organization ?? '', excerpt: String(b.description ?? '').slice(0, 220), broken: Boolean(b.error),
    _text: foldSearch([row.ref, b.organization, b.person, b.description, b.name, b.email, b.phone].filter(Boolean).join(' ')),
  };
}

export function listReports({ status, category, leadership, q, page = 1, size = 20 }) {
  const where = [];
  const args = [];
  if (STATUS[status]) { where.push('status = ?'); args.push(status); }
  if (status === 'open') where.push("status IN ('new','review','investigation')");
  if (CATEGORY[category]) { where.push('category = ?'); args.push(category); }
  if (LEADER[leadership] && leadership !== 'no') { where.push('leadership = ?'); args.push(leadership); }
  if (status === 'unread') where.push('unread > 0');
  const rows = getDb().prepare(`SELECT * FROM corruption_reports ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY id DESC`).all(...args);
  // Mazmun shifrlangan: qidiruv xotirada, ochilgan matn bo'yicha
  let items = rows.map(summary);
  const term = foldSearch(String(q ?? '').trim());
  if (term) items = items.filter((i) => i._text.includes(term));
  const total = items.length;
  return {
    total,
    items: items.slice((page - 1) * size, page * size).map(({ _text, ...i }) => i),
  };
}

const normOrg = (s) => foldSearch(String(s ?? '')).replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export function reportStats() {
  const db = getDb();
  const rows = db.prepare('SELECT id, ref, sealed, status, category, subject_role, leadership, unread, created_at FROM corruption_reports').all();
  const count = (key) => rows.reduce((m, r) => ({ ...m, [r[key]]: (m[r[key]] ?? 0) + 1 }), {});
  // Bir tashkilot yoki kengash haqida takroriy xabarlar — xavf belgisi (isbotlangan qoidabuzarlik emas)
  const orgs = new Map();
  for (const r of rows) {
    const b = openBody(r);
    const key = normOrg(b.organization);
    if (key.length < 3) continue;
    const o = orgs.get(key) ?? { name: b.organization, n: 0, open: 0, last: r.created_at };
    o.n += 1;
    if (['new', 'review', 'investigation'].includes(r.status)) o.open += 1;
    if (r.created_at > o.last) o.last = r.created_at;
    orgs.set(key, o);
  }
  const months = {};
  for (const r of rows) {
    const m = r.created_at.slice(0, 7);
    months[m] = (months[m] ?? 0) + 1;
  }
  const monthKeys = Array.from({ length: 12 }, (_, i) => {
    const d = new Date();
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() - (11 - i));
    return d.toISOString().slice(0, 7);
  });
  return {
    total: rows.length,
    unread: rows.filter((r) => r.unread > 0).length,
    leadership: rows.filter((r) => r.leadership !== 'no').length,
    byStatus: count('status'),
    byCategory: count('category'),
    bySubject: count('subject_role'),
    months: monthKeys.map((m) => ({ m, c: months[m] ?? 0 })),
    repeated: [...orgs.values()].filter((o) => o.n >= 2).sort((a, b) => b.n - a.n || b.open - a.open).slice(0, 8),
    keySource: keySource(),
  };
}

export const newReportsCount = () => getDb()
  .prepare("SELECT COUNT(*) c FROM corruption_reports WHERE status = 'new' OR unread > 0").get().c;

/* ---------- Panel: bitta xabar ---------- */
const findRow = (id) => getDb().prepare('SELECT * FROM corruption_reports WHERE id = ?').get(Number(id));

export function reportDetail(id, user) {
  const db = getDb();
  const row = findRow(id);
  if (!row) return null;
  // Har bir ochish jurnalga yoziladi (bir xodim uchun 5 daqiqada bir marta)
  const last = db.prepare("SELECT created_at FROM corruption_events WHERE report_id = ? AND kind = 'view' AND user_id = ? ORDER BY id DESC LIMIT 1").get(row.id, user.id);
  const lastMs = last ? Date.parse(`${last.created_at.replace(' ', 'T')}Z`) : 0;
  db.transaction(() => {
    if (Date.now() - lastMs > VIEW_LOG_GAP_MS) appendEvent(db, row.id, 'view', { actor: user.name, userId: user.id });
    if (row.unread) db.prepare('UPDATE corruption_reports SET unread = 0 WHERE id = ?').run(row.id);
  })();

  const events = db.prepare('SELECT * FROM corruption_events WHERE report_id = ? ORDER BY id').all(row.id);
  const files = db.prepare('SELECT * FROM corruption_files WHERE report_id = ? ORDER BY id').all(row.id).map((f) => {
    let name = 'fayl';
    try { name = open(f.sealed_name, fileAad(row.ref, f.stored)); } catch { /* nomi ochilmadi */ }
    return { id: f.id, name, mime: f.mime, size: f.size, sha256: f.sha256, cleaned: Boolean(f.cleaned), createdAt: f.created_at };
  });
  const broken = brokenLink(events);
  return {
    ...summary(row),
    _text: undefined,
    body: openBody(row),
    files,
    integrity: { ok: broken === null, brokenAt: broken, events: events.length },
    events: events.map((e) => ({
      id: e.id, kind: e.kind, actor: e.actor, public: Boolean(e.public), at: e.created_at, data: openEvent(e), hash: e.hash.slice(0, 12),
    })),
  };
}

/** Holat, ichki izoh va xabar beruvchiga javob. Hammasi jurnalga qo'shiladi — avvalgisi o'zgarmaydi */
export function updateReport(id, user, { status, comment, note, reply }) {
  const db = getDb();
  const row = findRow(id);
  if (!row) return null;
  db.transaction(() => {
    if (status && status !== row.status) {
      appendEvent(db, row.id, 'status', { actor: user.name, userId: user.id, isPublic: true, data: { from: row.status, to: status, comment } });
      db.prepare("UPDATE corruption_reports SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, row.id);
    }
    if (note) appendEvent(db, row.id, 'note', { actor: user.name, userId: user.id, data: { text: note } });
    if (reply) {
      appendEvent(db, row.id, 'reply', { actor: user.name, userId: user.id, isPublic: true, data: { text: reply } });
      db.prepare("UPDATE corruption_reports SET updated_at = datetime('now') WHERE id = ?").run(row.id);
    }
  })();
  return true;
}

/** Dalil faylini ochish: butunligi (SHA-256) tekshiriladi, yuklab olish jurnalga yoziladi */
export function readEvidence(reportId, fileId, user) {
  const db = getDb();
  const row = findRow(reportId);
  const f = row && db.prepare('SELECT * FROM corruption_files WHERE id = ? AND report_id = ?').get(Number(fileId), row.id);
  if (!f) return null;
  const buf = openFile(fs.readFileSync(path.join(CORRUPTION_DIR, f.stored)), fileAad(row.ref, f.stored));
  if (sha(buf) !== f.sha256) throw new Error('Fayl butunligi buzilgan');
  let name = 'dalil';
  try { name = open(f.sealed_name, fileAad(row.ref, f.stored)); } catch { /* nomsiz */ }
  appendEvent(db, row.id, 'file_download', { actor: user.name, userId: user.id, data: { file: f.id, name } });
  return { buf, name, mime: f.mime };
}

/** Barcha xabarlar jurnali butunligi (panelda "Yaxlitlik tekshiruvi") */
export function verifyAll() {
  const db = getDb();
  const ids = db.prepare('SELECT id, ref FROM corruption_reports ORDER BY id').all();
  const broken = [];
  for (const { id, ref } of ids) {
    const events = db.prepare('SELECT * FROM corruption_events WHERE report_id = ? ORDER BY id').all(id);
    const bad = brokenLink(events) !== null || !events.length;
    const row = findRow(id);
    const bodyBad = Boolean(openBody(row).error);
    if (bad || bodyBad) broken.push(ref);
  }
  return { checked: ids.length, broken };
}

/* ---------- Bo'limni ochish (qayta tasdiq) ---------- */
async function sessionHash() {
  const token = await currentToken();
  return token ? sha(token) : null;
}

export async function unlockedUntil() {
  const hash = await sessionHash();
  if (!hash) return null;
  const row = getDb().prepare("SELECT corruption_until u FROM sessions WHERE token_hash = ? AND corruption_until > datetime('now')").get(hash);
  return row?.u ?? null;
}

export async function setUnlocked(on) {
  const hash = await sessionHash();
  if (!hash) return null;
  const until = on ? new Date(Date.now() + UNLOCK_MINUTES * 60000).toISOString().slice(0, 19).replace('T', ' ') : null;
  getDb().prepare('UPDATE sessions SET corruption_until = ? WHERE token_hash = ?').run(until, hash);
  return until;
}
