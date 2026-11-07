// Eski saytdan ko'chirilgan va admin yuritadigan ma'lumotlar: himoya e'lonlari, materiallar, reestrlar.
// Sayt faqat shu bazadan o'qiydi. Yozuv faqat admin o'chirganda yo'qoladi; o'chirilgani tombstone orqali
// qayta import bilan qaytib kelmaydi, tahrirlangani (edited_at) import bilan ustidan yozilmaydi.
// Skriptlar ham ishlatadi: '@/...' import qilinmaydi.
import { createHash, randomUUID } from 'node:crypto';
import { getDb } from './db.js';
import { dotToIso, isoToDot } from './dates.js';
import { PRESS_LISTS } from './press-lists.js';
import { foldSearch, searchTerms } from './search-fold.js';

export const ELON_LISTS = [8, 31];
export const ELON_PAGE_SIZE = 10;
export const REGISTER_PAGE_SIZE = 50;
export const REGISTER_KINDS = ['degree', 'rank', 'nostrification'];
// Admin yaratgan yozuvlar raqami: eski saytdagi raqamlar bilan hech qachon to'qnashmaydi
const FIRST_OWN_ID = 1000000;

const parse = (s, fallback) => {
  try { return JSON.parse(s) ?? fallback; } catch { return fallback; }
};

export const degreeOf = (title) => (/\bDSc\b|фан доктори/i.test(title) ? 'DSc' : /\bPhD\b|фалсафа доктори/i.test(title) ? 'PhD' : '');
export const personOf = (title) => title.match(/^(.{5,80}?)(?:нинг|ning)\s/i)?.[1].trim() ?? '';

/* ---------- O'chirilganlar ---------- */
export const isDeleted = (entity, ref) => Boolean(getDb().prepare('SELECT 1 FROM import_tombstones WHERE entity = ? AND ref = ?').get(entity, String(ref)));
export const markDeleted = (entity, ref) => getDb().prepare('INSERT OR REPLACE INTO import_tombstones (entity, ref) VALUES (?, ?)').run(entity, String(ref));

const nextOwnId = (table) => Math.max(FIRST_OWN_ID, getDb().prepare(`SELECT COALESCE(MAX(id), 0) + 1 AS n FROM ${table}`).get().n);

/* ---------- Himoya e'lonlari ---------- */
const elonSearch = (title, fields, sections) => foldSearch([
  title,
  ...fields.map((f) => f.value),
  ...sections.flatMap((s) => [s.title, ...(s.paragraphs ?? [])]),
].join(' ')).slice(0, 20000);

/** Har bir so'z (uning boshi) topilishi kerak: "karimov" "karimovich" ni ham, "Каримовнинг" ni ham topadi */
const ftsQuery = (terms) => terms.map((t) => `"${t}"*`).join(' ');
const ELON_FROM = 'elonlar e JOIN elonlar_fts ON elonlar_fts.rowid = e.id';

const elonCard = (r) => ({
  id: String(r.id),
  list: r.list,
  date: isoToDot(r.date),
  title: r.title,
  person: r.person,
  degree: r.degree,
  href: `/himoya-elonlari/${r.id}`,
  fields: parse(r.card_fields, null) ?? parse(r.fields, []),
});

export function elonListPage(list, page, { q = '', degree = '' } = {}) {
  const db = getDb();
  const terms = searchTerms(q);
  const counts = { all: 0, PhD: 0, DSc: 0 };
  const empty = { list, page: 1, lastPage: 1, total: 0, counts, items: [] };
  if (q.trim() && !terms.length) return empty;

  const from = terms.length ? ELON_FROM : 'elonlar e';
  const where = ["e.list = ?", "e.status = 'published'"];
  const args = [list];
  if (terms.length) { where.push('elonlar_fts MATCH ?'); args.push(ftsQuery(terms)); }
  const clause = where.join(' AND ');
  for (const r of db.prepare(`SELECT e.degree d, COUNT(*) c FROM ${from} WHERE ${clause} GROUP BY e.degree`).all(...args)) {
    counts.all += r.c;
    if (r.d in counts) counts[r.d] = r.c;
  }

  const total = degree ? counts[degree] ?? 0 : counts.all;
  const lastPage = Math.max(1, Math.ceil(total / ELON_PAGE_SIZE));
  const current = Math.min(lastPage, page);
  // Avval faqat raqamlar saralanadi: to'liq qatorlar (har biri bir necha KB) minglab natijada server xotirasini to'ldiradi
  const ids = db.prepare(`SELECT e.id FROM ${from} WHERE ${clause}${degree ? ' AND e.degree = ?' : ''}
    ORDER BY e.date DESC, e.id DESC LIMIT ? OFFSET ?`).pluck().all(...args, ...(degree ? [degree] : []), ELON_PAGE_SIZE, (current - 1) * ELON_PAGE_SIZE);
  const row = db.prepare('SELECT * FROM elonlar WHERE id = ?');
  return { list, page: current, lastPage, total, counts, items: ids.map((id) => elonCard(row.get(id))) };
}

export function elonDetail(id) {
  const r = getDb().prepare("SELECT * FROM elonlar WHERE id = ? AND status = 'published'").get(id);
  if (!r) return null;
  const fields = parse(r.fields, []);
  return {
    id: String(r.id),
    list: r.list,
    title: r.title,
    date: isoToDot(r.date),
    person: r.person,
    degree: r.degree,
    generalTitle: r.general_title || 'Умумий маълумотлар',
    fields: fields.length ? fields : parse(r.card_fields, []),
    sections: parse(r.sections, []),
    attachments: parse(r.attachments, []),
  };
}

/** Ro'yxat kartasini saqlaydi: to'liq matn hali olinmagan bo'lsa ham e'lon saytda ko'rinadi */
export function importElonCard(list, item) {
  if (isDeleted('elon', item.id)) return 'deleted';
  const db = getDb();
  const row = db.prepare('SELECT edited_at, fields, sections FROM elonlar WHERE id = ?').get(item.id);
  if (row?.edited_at) return 'edited';
  const fields = JSON.stringify(item.fields);
  if (row) {
    db.prepare("UPDATE elonlar SET list = ?, card_fields = ?, updated_at = datetime('now') WHERE id = ?").run(list, fields, item.id);
    return 'updated';
  }
  db.prepare(`INSERT INTO elonlar (id, list, date, title, person, degree, card_fields, search)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(item.id, list, dotToIso(item.date), item.title, personOf(item.title), degreeOf(item.title), fields, elonSearch(item.title, item.fields, []));
  return 'created';
}

export function importElon(detail, attachments = []) {
  if (isDeleted('elon', detail.id)) return 'deleted';
  const db = getDb();
  const row = db.prepare('SELECT edited_at FROM elonlar WHERE id = ?').get(detail.id);
  if (row?.edited_at) return 'edited';
  db.prepare(`INSERT INTO elonlar (id, list, date, title, person, degree, general_title, fields, sections, attachments, search)
    VALUES (@id, @list, @date, @title, @person, @degree, @general_title, @fields, @sections, @attachments, @search)
    ON CONFLICT(id) DO UPDATE SET list = excluded.list, date = excluded.date, title = excluded.title, person = excluded.person,
      degree = excluded.degree, general_title = excluded.general_title, fields = excluded.fields, sections = excluded.sections,
      attachments = excluded.attachments, search = excluded.search, updated_at = datetime('now')`).run({
    id: Number(detail.id),
    list: detail.list,
    date: dotToIso(detail.date),
    title: detail.title,
    person: detail.person,
    degree: detail.degree,
    general_title: detail.generalTitle,
    fields: JSON.stringify(detail.fields),
    sections: JSON.stringify(detail.sections),
    attachments: JSON.stringify(attachments),
    search: elonSearch(detail.title, detail.fields, detail.sections),
  });
  return row ? 'updated' : 'created';
}

/** Admin ro'yxati */
export function elonAdminList({ list, q, status, limit, offset }) {
  const terms = searchTerms(q);
  if (q?.trim() && !terms.length) return { total: 0, items: [] };
  const where = ['e.list = ?'];
  const args = [list];
  if (status) { where.push('e.status = ?'); args.push(status); }
  if (terms.length) { where.push('elonlar_fts MATCH ?'); args.push(ftsQuery(terms)); }
  const clause = where.join(' AND ');
  const from = terms.length ? ELON_FROM : 'elonlar e';
  const db = getDb();
  return {
    total: db.prepare(`SELECT COUNT(*) c FROM ${from} WHERE ${clause}`).get(...args).c,
    items: db.prepare(`SELECT e.id, e.list, e.status, e.date, e.title, e.person, e.degree, e.edited_at FROM ${from} WHERE ${clause}
      ORDER BY e.date DESC, e.id DESC LIMIT ? OFFSET ?`).all(...args, limit, offset),
  };
}

export function elonAdminGet(id) {
  const r = getDb().prepare('SELECT * FROM elonlar WHERE id = ?').get(id);
  if (!r) return null;
  const fields = parse(r.fields, []);
  return {
    id: r.id,
    list: r.list,
    status: r.status,
    date: r.date,
    title: r.title,
    generalTitle: r.general_title,
    fields: fields.length ? fields : parse(r.card_fields, []),
    sections: parse(r.sections, []),
  };
}

/** Admin yozuvi: yangi (id yo'q) yoki mavjudini yangilash. Sarlavhadan shaxs va daraja chiqariladi */
export function elonAdminSave(id, p) {
  const db = getDb();
  const newId = id ?? nextOwnId('elonlar');
  db.prepare(`INSERT INTO elonlar (id, list, status, date, title, person, degree, general_title, fields, card_fields, sections, search, edited_at)
    VALUES (@id, @list, @status, @date, @title, @person, @degree, @general_title, @fields, NULL, @sections, @search, datetime('now'))
    ON CONFLICT(id) DO UPDATE SET list = excluded.list, status = excluded.status, date = excluded.date, title = excluded.title,
      person = excluded.person, degree = excluded.degree, general_title = excluded.general_title, fields = excluded.fields,
      card_fields = NULL, sections = excluded.sections, search = excluded.search, edited_at = excluded.edited_at, updated_at = datetime('now')`).run({
    id: newId,
    list: p.list,
    status: p.status,
    date: p.date,
    title: p.title,
    person: personOf(p.title),
    degree: degreeOf(p.title),
    general_title: p.generalTitle,
    fields: JSON.stringify(p.fields),
    sections: JSON.stringify(p.sections),
    search: elonSearch(p.title, p.fields, p.sections),
  });
  return newId;
}

export function elonDelete(id) {
  const db = getDb();
  db.transaction(() => {
    markDeleted('elon', id);
    db.prepare('DELETE FROM elonlar WHERE id = ?').run(id);
  })();
}

/* ---------- Materiallar ---------- */
export function materialDetail(id) {
  const r = getDb().prepare("SELECT * FROM materials WHERE id = ? AND status = 'published'").get(id);
  if (r) return { id: String(r.id), list: r.list, title: r.title, date: isoToDot(r.date), blocks: parse(r.blocks, []) };
  // E'lon raqami material manzilida ochilsa: sayt uni e'lon sahifasiga yo'naltiradi
  const elon = getDb().prepare("SELECT id, list, title, date FROM elonlar WHERE id = ? AND status = 'published'").get(id);
  return elon ? { id: String(elon.id), list: elon.list, title: elon.title, date: isoToDot(elon.date), blocks: [] } : null;
}

/* Ochiq ro'yxat: har bir material saytda topilsin. Yangiliklar (5, 6) va e'lonlar o'z sahifasida */
const NOT_ARCHIVE_LISTS = new Set([5, 6, ...ELON_LISTS]);
const OTHER_LIST = 0; // Eski saytda bo'limga kirmagan materiallar
const MATERIAL_LIST_NAMES = {
  ...Object.fromEntries(PRESS_LISTS.map((l) => [l.value, l.label])),
  7: 'Ro‘yxatdan o‘tkazilgan mavzular',
  10: 'Normativ-huquqiy hujjatlar',
  11: 'Правила ВАК',
  12: 'Me’yoriy-texnik hujjatlar',
  13: 'Kuchini yo‘qotgan me’yoriy hujjatlar',
  15: 'Hujjat loyihalari',
  22: 'Ma’lumotlar',
  24: 'Ixtisosliklar ro‘yxati',
  25: 'Ilmiy kengashlar',
  28: 'Korrupsiyaga qarshi kurashish bo‘yicha normativ-huquqiy hujjatlar',
  29: 'Jurnallar',
  [OTHER_LIST]: 'Boshqa hujjatlar',
};
const materialListName = (list) => MATERIAL_LIST_NAMES[list] ?? `Bo‘lim ${list}`;

export function materialCatalog() {
  return getDb().prepare("SELECT COALESCE(list, 0) list, COUNT(*) count FROM materials WHERE status = 'published' GROUP BY COALESCE(list, 0)").all()
    .filter((r) => !NOT_ARCHIVE_LISTS.has(r.list))
    .map((r) => ({ ...r, title: materialListName(r.list) }))
    .sort((a, b) => (a.list === OTHER_LIST) - (b.list === OTHER_LIST) || a.title.localeCompare(b.title));
}

/** Bo'limlar kichik (yuzlab qator): sarlavha shu yerda solishtiriladi. Bo'lim bo'sh yoki yopiq bo'lsa null */
export function materialList(list, { q = '', page = 1, size = 20 } = {}) {
  if (NOT_ARCHIVE_LISTS.has(list)) return null;
  const rows = getDb().prepare(`SELECT id, date, title FROM materials WHERE status = 'published' AND ${list === OTHER_LIST ? 'list IS NULL' : 'list = ?'}
    ORDER BY date DESC, id DESC`).all(...(list === OTHER_LIST ? [] : [list]));
  if (!rows.length) return null;
  const needle = q.trim();
  const terms = searchTerms(needle);
  const found = !needle ? rows : terms.length ? rows.filter((r) => { const t = foldSearch(r.title); return terms.every((x) => t.includes(x)); }) : [];
  const lastPage = Math.max(1, Math.ceil(found.length / size));
  const current = Math.min(lastPage, page);
  return {
    list,
    title: materialListName(list),
    total: found.length,
    page: current,
    lastPage,
    items: found.slice((current - 1) * size, current * size).map((r) => ({ id: String(r.id), date: isoToDot(r.date), title: r.title })),
  };
}

export function importMaterial(item) {
  if (isDeleted('material', item.id)) return 'deleted';
  const db = getDb();
  const row = db.prepare('SELECT edited_at FROM materials WHERE id = ?').get(item.id);
  if (row?.edited_at) return 'edited';
  db.prepare(`INSERT INTO materials (id, list, date, title, blocks) VALUES (@id, @list, @date, @title, @blocks)
    ON CONFLICT(id) DO UPDATE SET list = excluded.list, date = excluded.date, title = excluded.title, blocks = excluded.blocks, updated_at = datetime('now')`).run({
    id: Number(item.id),
    list: item.list ?? null,
    date: dotToIso(item.date ?? ''),
    title: item.title,
    blocks: JSON.stringify(item.blocks ?? []),
  });
  return row ? 'updated' : 'created';
}

export function materialAdminList({ q, limit, offset }) {
  const db = getDb();
  const where = q ? "WHERE title LIKE ? ESCAPE '\\'" : '';
  const args = q ? [`%${String(q).replace(/[\\%_]/g, '\\$&')}%`] : [];
  return {
    total: db.prepare(`SELECT COUNT(*) c FROM materials ${where}`).get(...args).c,
    items: db.prepare(`SELECT id, list, status, date, title, edited_at FROM materials ${where} ORDER BY date DESC, id DESC LIMIT ? OFFSET ?`).all(...args, limit, offset),
  };
}

export function materialAdminGet(id) {
  const r = getDb().prepare('SELECT * FROM materials WHERE id = ?').get(id);
  return r ? { id: r.id, list: r.list, status: r.status, date: r.date, title: r.title, blocks: parse(r.blocks, []) } : null;
}

export function materialAdminSave(id, p) {
  getDb().prepare(`UPDATE materials SET status = ?, date = ?, title = ?, blocks = ?, edited_at = datetime('now'), updated_at = datetime('now') WHERE id = ?`)
    .run(p.status, p.date, p.title, JSON.stringify(p.blocks), id);
}

export function materialDelete(id) {
  const db = getDb();
  db.transaction(() => {
    markDeleted('material', id);
    db.prepare('DELETE FROM materials WHERE id = ?').run(id);
  })();
}

/** Yangilik yoki ro'yxat yozuvi o'chirilganda: unga tegishli material ochiq manzilda qolib ketmasin */
export function deleteMaterialOfHref(href) {
  const id = String(href ?? '').match(/(?:oak\.uz\/+pages|\/material)\/(\d{1,7})\/?$/i)?.[1];
  if (!id) return;
  const db = getDb();
  const pattern = `%/${id}`;
  const usedElsewhere = db.prepare('SELECT 1 FROM press WHERE href LIKE ? LIMIT 1').get(pattern)
    || db.prepare('SELECT 1 FROM news WHERE source_url LIKE ? LIMIT 1').get(pattern);
  if (!usedElsewhere) materialDelete(Number(id));
}

/* ---------- Reestrlar ---------- */
export const registerColumns = (kind, n) => {
  const r = getDb().prepare('SELECT columns FROM registers WHERE kind = ? AND n = ?').get(kind, n);
  return r ? parse(r.columns, []) : null;
};

export function registerPage(kind, n, { q = '', page = 1, withIds = false, size = REGISTER_PAGE_SIZE } = {}) {
  const columns = registerColumns(kind, n);
  if (!columns) return null;
  const db = getDb();
  const needle = q.trim().slice(0, 100);
  const terms = searchTerms(needle);
  // Jadvallar kichik: LIKE yetarli. Terms faqat harf va raqam, faqat bitta belgi yozilsa hech narsa topilmaydi
  const filter = needle ? terms.map(() => ' AND search LIKE ?').join('') || ' AND 0' : '';
  const args = [kind, n, ...terms.map((t) => `%${t}%`)];
  const total = db.prepare(`SELECT COUNT(*) c FROM register_rows WHERE kind = ? AND n = ?${filter}`).get(...args).c;
  const lastPage = Math.max(1, Math.ceil(total / size));
  const current = Math.min(lastPage, Math.max(1, Math.floor(page) || 1));
  const rows = db.prepare(`SELECT id, cells FROM register_rows WHERE kind = ? AND n = ?${filter}
    ORDER BY position, id LIMIT ? OFFSET ?`).all(...args, size, (current - 1) * size);
  return {
    columns,
    rows: rows.map((r) => (withIds ? { id: r.id, cells: parse(r.cells, []) } : parse(r.cells, []))),
    total,
    all: needle ? db.prepare('SELECT COUNT(*) c FROM register_rows WHERE kind = ? AND n = ?').get(kind, n).c : total,
    page: current,
    lastPage,
  };
}

/** Jadvalni import qiladi. Manbadan yo'qolgan qator o'chirilmaydi: o'chirish faqat admin qo'lida */
export function importRegister(kind, n, { columns, rows }) {
  const db = getDb();
  const stat = { created: 0, updated: 0, deleted: 0 };
  db.transaction(() => {
    db.prepare(`INSERT INTO registers (kind, n, columns) VALUES (?, ?, ?)
      ON CONFLICT(kind, n) DO UPDATE SET columns = excluded.columns`).run(kind, n, JSON.stringify(columns));
    const seen = new Map();
    const upsert = db.prepare(`INSERT INTO register_rows (kind, n, position, cells, search, import_key) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(kind, n, import_key) DO UPDATE SET position = excluded.position`);
    rows.forEach((cells, position) => {
      // Manbada aynan bir xil qatorlar bo'lishi mumkin: tartib raqami bilan ajratiladi
      const hash = createHash('sha256').update(JSON.stringify(cells)).digest('hex').slice(0, 32);
      const nth = (seen.get(hash) ?? 0) + 1;
      seen.set(hash, nth);
      const key = `${hash}#${nth}`;
      if (isDeleted('register_row', `${kind}/${n}/${key}`)) { stat.deleted += 1; return; }
      const res = upsert.run(kind, n, position, JSON.stringify(cells), foldSearch(cells.join(' ')), key);
      if (res.lastInsertRowid && res.changes) stat.created += 1;
    });
  })();
  return stat;
}

export function registerRowSave(id, kind, n, cells) {
  const db = getDb();
  const search = foldSearch(cells.join(' '));
  if (id) {
    db.prepare("UPDATE register_rows SET cells = ?, search = ?, edited_at = datetime('now'), updated_at = datetime('now') WHERE id = ?").run(JSON.stringify(cells), search, id);
    return id;
  }
  // Yangi qator ro'yxat boshida: eng so'nggi qaror birinchi ko'rinadi
  const position = db.prepare('SELECT COALESCE(MIN(position), 0) - 1 AS p FROM register_rows WHERE kind = ? AND n = ?').get(kind, n).p;
  return db.prepare("INSERT INTO register_rows (kind, n, position, cells, search, edited_at) VALUES (?, ?, ?, ?, ?, datetime('now'))")
    .run(kind, n, position, JSON.stringify(cells), search).lastInsertRowid;
}

/** Ko'p qator: berilgan tartibda ro'yxat boshiga. Aynan bir xil qator qayta qo'shilmaydi. Hammasi yoki hech biri */
export function registerRowsAdd(kind, n, rows) {
  const db = getDb();
  const batch = randomUUID();
  let added = 0;
  db.transaction(() => {
    const seen = new Set(db.prepare('SELECT cells FROM register_rows WHERE kind = ? AND n = ?').pluck().all(kind, n));
    const fresh = rows.map((cells) => JSON.stringify(cells)).filter((json) => !seen.has(json) && seen.add(json));
    const top = db.prepare('SELECT COALESCE(MIN(position), 0) AS p FROM register_rows WHERE kind = ? AND n = ?').get(kind, n).p;
    const ins = db.prepare("INSERT INTO register_rows (kind, n, position, cells, search, batch, edited_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now'))");
    fresh.forEach((json, i) => {
      ins.run(kind, n, top - fresh.length + i, json, foldSearch(JSON.parse(json).join(' ')), batch);
      added += 1;
    });
  })();
  return { batch, added, duplicates: rows.length - added };
}

/** To'plamni bekor qilish. Qo'lda qo'shilgan qatorlar: eski saytda yo'q, shuning uchun qayta import qilinmaydi */
export const registerBatchDelete = (batch) => getDb().prepare('DELETE FROM register_rows WHERE batch = ?').run(batch).changes;

export function registerRowDelete(row) {
  const db = getDb();
  db.transaction(() => {
    if (row.import_key) markDeleted('register_row', `${row.kind}/${row.n}/${row.import_key}`);
    db.prepare('DELETE FROM register_rows WHERE id = ?').run(row.id);
  })();
}
