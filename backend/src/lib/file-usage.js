import { getDb } from './db';

/** Fayl kontentda qayerda ishlatilmoqda: ishlatilayotgan faylni o'chirish saytda buzilgan rasm qoldiradi */
export function fileUsage(stored) {
  const db = getDb();
  const t = `%/uploads/${stored}%`;
  const checks = [
    ['yangilik', 'SELECT COUNT(*) c FROM news WHERE image LIKE ? OR images LIKE ? OR body LIKE ?', 3],
    ['matbuot', 'SELECT COUNT(*) c FROM press WHERE img LIKE ? OR href LIKE ?', 2],
    ['mediateka', 'SELECT COUNT(*) c FROM media WHERE src LIKE ? OR poster LIKE ?', 2],
    ['sahifa', 'SELECT COUNT(*) c FROM pages WHERE data LIKE ?', 1],
    ['sozlama', 'SELECT COUNT(*) c FROM settings WHERE value LIKE ?', 1],
  ];
  return checks
    .map(([label, sql, n]) => ({ label, c: db.prepare(sql).get(...Array(n).fill(t)).c }))
    .filter((x) => x.c)
    .map((x) => `${x.c} ta ${x.label}`);
}
