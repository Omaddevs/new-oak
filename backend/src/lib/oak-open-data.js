// Davlat xizmatlari reestrlari: oak.uz/open-data-{kind}/{n} jadvallari (11 000 tagacha qator, har kuni yangilanadi).
// Jadval serverda o'qiladi; brauzerga faqat so'ralgan sahifa beriladi.
import { cached, decode, fetchHtml } from './elonlar.js';
import { withSnapshot } from './oak-snapshots.js';

export const KINDS = new Set(['degree', 'rank', 'nostrification']);
export const PAGE_SIZE = 50;

const clean = (s) => decode(s.replace(/<[^>]+>/g, ' ')).replace(/[\s ]+/g, ' ').trim();

/** Birinchi jadval → { columns, rows }. Manbadagi HTML noto'g'ri yopilgan (<td>...</th>), shuning uchun ikkalasi ham qabul qilinadi */
export function parseOpenData(html) {
  const table = html.match(/<table\b[\s\S]*?<\/table>/i)?.[0];
  if (!table) return null;
  const rowsOf = (chunk) => [...chunk.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)]
    .map((r) => [...r[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => clean(c[1])));
  const [columns, ...rows] = rowsOf(table).filter((r) => r.length);
  return columns ? { columns, rows } : null;
}

export const loadOpenData = (kind, n) => cached(`open-data:${kind}:${n}`, () => withSnapshot(`open-data:${kind}:${n}`, async () => {
  const html = await fetchHtml(`/open-data-${kind}/${n}`);
  return html === null ? null : parseOpenData(html);
}));

/** Qidiruv uchun: kichik harf va apostroflar bir xil */
const norm = (s) => s.toLowerCase().replace(/[‘’ʻʼ`´']/g, "'").replace(/\s+/g, ' ');

/** Qidiruv va sahifalash */
export function pickRows({ columns, rows }, { q = '', page = 1 }) {
  const needle = norm(q.trim().slice(0, 100));
  const shown = needle ? rows.filter((r) => norm(r.join(' ')).includes(needle)) : rows;
  const lastPage = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const current = Math.min(lastPage, Math.max(1, Math.floor(page) || 1));
  return {
    columns,
    rows: shown.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE),
    total: shown.length,
    all: rows.length,
    page: current,
    lastPage,
  };
}
