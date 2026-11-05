// oak.uz materiallari va fayllarining nusxasini oldindan olish: `npm run mirror`.
// Takroriy ishga tushirish xavfsiz: diskda bor fayl qayta yuklanmaydi, materiallar yangilanadi.
import { getDb } from '../src/lib/db.js';
import { ensureOakFile, resolveOakFile } from '../src/lib/oak-files.js';
import { loadMaterial } from '../src/lib/oak-page.js';

const CONCURRENCY = 3;
const db = getDb();

const dump = JSON.stringify([
  db.prepare('SELECT public_id, image, images, body, source_url FROM news').all(),
  db.prepare('SELECT href, img FROM press').all(),
  db.prepare('SELECT data FROM pages').all(),
  db.prepare('SELECT value FROM settings').all(),
]).replace(/\\+"/g, '"').replace(/\\+\//g, '/');

const ids = new Set([...dump.matchAll(/oak\.uz\/+pages\/(\d{1,7})/g)].map((m) => m[1]));
const files = new Set([...dump.matchAll(/oak\.uz\/+((?:userfiles|images)\/[^"\\\s]+)/g)].map((m) => m[1].replace(/\)$/, '')));

async function eachLimit(items, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (i < items.length) await fn(items[i++]);
  }));
}

let ok = 0;
const missing = [];
const failed = [];
await eachLimit([...ids], async (id) => {
  try {
    const item = await loadMaterial(id);
    if (!item) { missing.push(id); return; }
    ok += 1;
    for (const m of JSON.stringify(item.blocks).matchAll(/\/oak-fayl\/((?:userfiles|images)\/[^"\\\s)]+)/g)) files.add(m[1]);
  } catch (e) {
    failed.push(`${id}: ${e.message}`);
  }
});
console.log(`Materiallar: ${ids.size}, saqlandi: ${ok}, oak.uz da yo'q: ${missing.length}, xato: ${failed.length}`);
if (missing.length) console.log(`Yo'q: ${missing.join(', ')}`);
if (failed.length) console.log(failed.slice(0, 20).join('\n'));

const decodeParts = (rel) => rel.split('/').map((p) => {
  try { return decodeURIComponent(p); } catch { return p; }
});
let saved = 0;
const noFile = [];
const skipped = [];
const fileErr = [];
await eachLimit([...files], async (rel) => {
  const found = resolveOakFile(decodeParts(rel));
  if (!found) { skipped.push(rel); return; }
  try {
    if (await ensureOakFile(found.rel)) saved += 1;
    else noFile.push(rel);
  } catch (e) {
    fileErr.push(`${rel}: ${e.message}`);
  }
});
console.log(`Fayllar: ${files.size}, diskda: ${saved}, oak.uz da yo'q: ${noFile.length}, turi ruxsat etilmagan: ${skipped.length}, xato: ${fileErr.length}`);
for (const [label, list] of [["Yo'q", noFile], ['Ruxsat etilmagan', skipped], ['Xato', fileErr]]) {
  if (list.length) console.log(`${label}:\n  ${list.slice(0, 30).join('\n  ')}`);
}
process.exit(0);
