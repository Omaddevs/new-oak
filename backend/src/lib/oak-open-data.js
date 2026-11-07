// Eski saytdagi reestr jadvali (oak.uz/open-data-{kind}/{n}) → { columns, rows }. Ko'chirish skripti uchun:
// sayt reestrlarni bazadan oladi (lib/archive.js).
import { decode } from './elonlar.js';

const clean = (s) => decode(s.replace(/<[^>]+>/g, ' ')).replace(/[\s ]+/g, ' ').trim();

/** Birinchi jadval → { columns, rows }. Manbadagi HTML noto'g'ri yopilgan (<td>...</th>), shuning uchun ikkalasi ham qabul qilinadi */
export function parseOpenData(html) {
  const table = html.match(/<table\b[\s\S]*?<\/table>/i)?.[0];
  if (!table) return null;
  const rowsOf = (chunk) => [...chunk.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)]
    .map((r) => [...r[1].matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((c) => clean(c[1])));
  const [columns, ...rows] = rowsOf(table).filter((r) => r.length);
  return columns ? { columns, rows } : null;
}
