// Yangiliklar ro'yxati amallari: admin API'lari uchun umumiy qism.
import { deleteMaterialOfHref, markDeleted } from './archive';
import { contentChanged } from './audit';
import { getDb } from './db';
import { foldSearch, searchTerms } from './search-fold.js';

const MONTHS = 12;

const SORTS = {
  newest: 'date DESC, id DESC',
  oldest: 'date ASC, id ASC',
  title: 'title COLLATE NOCASE ASC, id DESC',
  views: 'views DESC, date DESC, id DESC',
  updated: 'updated_at DESC, id DESC',
};

/** Toshkent vaqti bilan bugungi sanadan oxirgi 12 oy: ["2025-12", …, "2026-11"] */
function lastMonths(count = MONTHS) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tashkent' }).format(new Date());
  const [year, month] = today.split('-').map(Number);
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(Date.UTC(year, month - 1 - (count - 1 - i), 1));
    return d.toISOString().slice(0, 7);
  });
}

/** Kirill, lotin va turli yozilishlar bir xil topiladi. Bitta belgili so'rov ham ishlaydi */
function matcher(query) {
  const raw = String(query ?? '').trim();
  if (!raw) return () => true;
  const terms = searchTerms(raw);
  const words = terms.length ? terms : [foldSearch(raw)];
  return (row) => {
    const text = foldSearch(`${row.title} ${row.excerpt}`);
    return words.every((w) => text.includes(w));
  };
}

/** Ro'yxat sahifasi: yozuvlar, jami va filtrlardagi sonlar */
export function listNews({ q, type, status, image, sort, page, size, offset }) {
  const db = getDb();
  const rows = db.prepare('SELECT id, type, status, image, date, title, excerpt FROM news').all();
  const months = lastMonths();
  const monthly = Object.fromEntries(months.map((m) => [m, 0]));
  const counts = { all: rows.length, published: 0, draft: 0, noImage: 0 };
  for (const r of rows) {
    counts[r.status] += 1;
    if (!r.image) counts.noImage += 1;
    const m = r.status === 'published' ? r.date.slice(0, 7) : null;
    if (m in monthly) monthly[m] += 1;
  }

  // Tur tablaridagi son boshqa filtrlarga mos bo'lsin: "E'lonlar 4" bosilganda 4 ta chiqsin
  const matches = matcher(q);
  const scoped = rows.filter((r) => (!status || r.status === status) && (image !== 'none' || !r.image) && matches(r));
  const tabs = { all: scoped.length, yangilik: 0, elon: 0 };
  for (const r of scoped) tabs[r.type] += 1;
  const ids = scoped.filter((r) => !type || r.type === type).map((r) => r.id);

  const items = db.prepare(`
    SELECT n.id, n.public_id, n.type, n.status, n.title, n.excerpt, n.date, n.image, n.updated_at,
      COALESCE((SELECT SUM(v.n) FROM views v WHERE v.kind = 'news' AND v.ref = n.public_id), 0) views,
      (SELECT COUNT(*) FROM news_likes l WHERE l.news_id = n.public_id) likes
    FROM news n
    WHERE n.id IN (SELECT value FROM json_each(?))
    ORDER BY ${SORTS[sort] ?? SORTS.newest}
    LIMIT ? OFFSET ?
  `).all(JSON.stringify(ids), size, offset);

  const totals = db.prepare(`
    SELECT
      COALESCE((SELECT SUM(v.n) FROM views v WHERE v.kind = 'news' AND v.ref IN (SELECT public_id FROM news)), 0) views,
      (SELECT COUNT(*) FROM news_likes l WHERE l.news_id IN (SELECT public_id FROM news)) likes
  `).get();

  return {
    total: ids.length,
    page,
    size,
    items,
    counts: { ...counts, ...totals },
    tabs,
    monthly: months.map((month) => ({ month, n: monthly[month] })),
  };
}

/** Chop etib bo'lmasligi sababi. Hammasi joyida bo'lsa null. Qoidasi newsPayload bilan bir xil */
export function publishProblem(row) {
  let paragraphs = [];
  try { paragraphs = JSON.parse(row.body); } catch { /* buzilgan matn bo'sh hisoblanadi */ }
  const hasBody = Array.isArray(paragraphs) && paragraphs.some((p) => String(p).trim());
  return hasBody || row.source_url ? null : 'Matnni yozing yoki manba havolasini kiriting';
}

/** Holatni o'zgartiradi. Holat allaqachon shunday bo'lsa jurnal va kesh tegilmaydi */
export function setNewsStatus(row, status, user) {
  if (row.status === status) return false;
  getDb().prepare("UPDATE news SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, row.id);
  contentChanged(user, 'update', 'news', row.id, row.title);
  return true;
}

/** Yozuvni butunlay o'chiradi: layklar, arxiv belgisi va eski sayt materiali bilan birga */
export function removeNews(row, user) {
  const db = getDb();
  db.prepare('DELETE FROM news WHERE id = ?').run(row.id);
  db.prepare('DELETE FROM news_likes WHERE news_id = ?').run(row.public_id);
  // Qayta import bilan qaytmasin, to'liq matni ham ochiq manzilda qolmasin
  markDeleted('news', row.public_id);
  deleteMaterialOfHref(row.source_url);
  contentChanged(user, 'delete', 'news', row.id, row.title);
}
