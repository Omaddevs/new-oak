// Eski oak.uz dagi hamma ma'lumotni shu sayt bazasi va diskiga ko'chirish: `npm run mirror`.
// Domen yangi saytga o'tishidan OLDIN ishga tushiriladi (o'tgach eski manzilni OAK_SOURCE_URL bilan bering).
//
// Takroriy ishga tushirish xavfsiz: to'xtagan joyidan davom etadi, admin o'chirgan yozuvni qaytarmaydi,
// admin tahrirlagan yozuvni o'zgartirmaydi, manbadan yo'qolgan yozuvni o'chirmaydi.
//
//   npm run mirror                       Hammasi: ro'yxatlar, sahifalar, reestrlar, fayllar
//   npm run mirror -- --only=pages,files Faqat tanlangan bosqichlar (lists, pages, registers, files, report)
//   npm run mirror -- --refresh          Avval olingan sahifalarni ham qayta o'qiydi (launch oldidan oxirgi yangilash)
//   npm run mirror -- --retry-missing    Topilmagan deb belgilangan sahifalarni qayta tekshiradi
//   npm run mirror -- --measure-files    Fayllarni yuklamasdan umumiy hajmini o'lchaydi
import './load-env.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { LISTS, parseList } from '../src/lib/elonlar.js';
import { parseOpenData } from '../src/lib/oak-open-data.js';
import {
  ELON_LISTS, REGISTER_KINDS, importElon, importElonCard, importMaterial, importRegister, isDeleted,
} from '../src/lib/archive.js';
import { getDb, STORAGE_DIR } from '../src/lib/db.js';
import { hasOakFile, oakFilePath, registerOakFile, resolveOakFile } from '../src/lib/oak-files.js';
import { SOURCE, assertOldSite, downloadOakFile, fetchHtml, fetchOakPage } from '../src/lib/oak-source.js';

const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const only = args.find((a) => a.startsWith('--only='))?.slice(7).split(',');
const stage = (name) => !only || only.includes(name);
const CONCURRENCY = Number(process.env.MIRROR_CONCURRENCY) || 3;
const MIN_FREE = (Number(process.env.MIRROR_MIN_FREE_MB) || 3072) * 1024 * 1024;
const PAST_MAX = 300; // Eng katta ma'lum raqamdan keyin shuncha bo'sh raqam: yangi sahifa yo'q deb hisoblanadi
const LIST_REFRESH_PAGES = 5; // Yangi e'lonlar ro'yxat boshida chiqadi

const db = getDb();
const logGet = db.prepare('SELECT status FROM mirror_log WHERE key = ?');
const logSet = db.prepare(`INSERT INTO mirror_log (key, status, note) VALUES (?, ?, ?)
  ON CONFLICT(key) DO UPDATE SET status = excluded.status, note = excluded.note, at = datetime('now')`);
const log = (key, status, note = null) => logSet.run(key, status, note);
const logged = (key) => logGet.get(key)?.status;

async function eachLimit(items, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (i < items.length) { const item = items[i]; i += 1; await fn(item); }
  }));
}
const say = (s) => console.log(`[${new Date().toISOString().slice(11, 19)}] ${s}`);

/* ---------- Avvalgi ishlashdan qolgan nusxalar (oak_snapshots) bazaga o'tadi ---------- */
function adoptSnapshots() {
  const rows = db.prepare("SELECT key, data FROM oak_snapshots WHERE key LIKE 'material:%' OR key LIKE 'open-data:%'").all();
  for (const { key, data } of rows) {
    const value = JSON.parse(data);
    if (!value) continue;
    if (key.startsWith('material:')) {
      if (!db.prepare('SELECT 1 FROM materials WHERE id = ?').get(Number(value.id))) importMaterial(value);
    } else {
      const [, kind, n] = key.split(':');
      if (!db.prepare('SELECT 1 FROM registers WHERE kind = ? AND n = ?').get(kind, Number(n))) importRegister(kind, Number(n), value);
    }
  }
  db.prepare("DELETE FROM oak_snapshots WHERE key LIKE 'material:%' OR key LIKE 'open-data:%'").run();
  if (rows.length) say(`Eski nusxalar bazaga o'tkazildi: ${rows.length}`);
}

/* ---------- 1. Himoya e'lonlari ro'yxatlari ---------- */
async function mirrorLists() {
  for (const list of ELON_LISTS) {
    if (!LISTS.has(String(list))) continue;
    const first = parseList(await fetchHtml(`/page/${list}`));
    const pages = Array.from({ length: first.lastPage }, (_, i) => i + 1);
    let done = 0;
    let items = 0;
    const failed = [];
    await eachLimit(pages, async (page) => {
      const key = `list:${list}:${page}`;
      if (page > LIST_REFRESH_PAGES && !flag('refresh') && logged(key) === 'ok') return;
      try {
        const html = await fetchHtml(`/page/${list}?page=${page}`);
        const parsed = html ? parseList(html) : { items: [] };
        db.transaction(() => {
          for (const it of parsed.items) {
            if (/^\d{1,7}$/.test(it.id)) importElonCard(list, it);
            else log(`card:${it.id}`, 'odd', it.title);
          }
        })();
        items += parsed.items.length;
        log(key, 'ok', String(parsed.items.length));
      } catch (e) {
        failed.push(page);
        log(key, 'error', e.message);
      }
      done += 1;
      if (done % 200 === 0) say(`/page/${list}: ${done}/${pages.length} bet, ${items} ta karta`);
    });
    say(`/page/${list}: ${pages.length} bet, shu safar ${items} ta karta, xato: ${failed.length}`);
  }
}

/* ---------- 2. Har bir /pages/N: e'lon yoki material ---------- */
function knownMaxId() {
  const a = db.prepare('SELECT COALESCE(MAX(id), 0) m FROM elonlar WHERE id < 1000000').get().m;
  const b = db.prepare('SELECT COALESCE(MAX(id), 0) m FROM materials WHERE id < 1000000').get().m;
  const c = [...contentDump().matchAll(/oak\.uz\/+pages\/(\d{1,7})/g)].reduce((m, x) => Math.max(m, Number(x[1])), 0);
  return Math.max(a, b, c);
}

async function mirrorPages() {
  const stat = { elon: 0, material: 0, missing: 0, deleted: 0, edited: 0, error: 0, skip: 0 };
  let done = 0;
  const plain = flag('reparse-plain');
  const force = flag('refresh') || plain;
  const visit = async (id) => {
    const key = `page:${id}`;
    const prev = logged(key);
    if (!force && (prev === 'elon' || prev === 'material' || (prev === 'missing' && !flag('retry-missing')))) { stat.skip += 1; return prev; }
    try {
      const page = await fetchOakPage(id);
      if (page.kind === 'elon') {
        const r = importElon(page.item, page.attachments);
        if (r === 'deleted' || r === 'edited') stat[r] += 1; else stat.elon += 1;
      } else if (page.kind === 'material') {
        const r = importMaterial(page.item);
        if (r === 'deleted' || r === 'edited') stat[r] += 1; else stat.material += 1;
      } else stat.missing += 1;
      log(key, page.kind);
      done += 1;
      if (done % 500 === 0) say(`Sahifalar: oxirgi №${id}, ${JSON.stringify(stat)}`);
      return page.kind;
    } catch (e) {
      stat.error += 1;
      log(key, 'error', e.message);
      return 'error';
    }
  };

  // Tahlilchi yaxshilanganda: faqat bo'limlarga ajralmagan e'lonlar qayta o'qiladi
  if (plain) {
    const ids = db.prepare(`SELECT id FROM elonlar WHERE sections LIKE '[{"title":""%' AND edited_at IS NULL AND id < 1000000`).pluck().all();
    say(`Bo'limlarga ajralmagan e'lonlar: ${ids.length}`);
    await eachLimit(ids, visit);
    say(`Qayta o'qildi: ${JSON.stringify(stat)}`);
    return;
  }

  let top = knownMaxId();
  say(`Sahifalar: 1 dan ${top} gacha`);
  await eachLimit(Array.from({ length: top }, (_, i) => i + 1), visit);
  // Eng katta ma'lum raqamdan keyingilar: oxirgi e'londan keyin chiqqan material bo'lishi mumkin
  let empty = 0;
  while (empty < PAST_MAX) {
    const batch = Array.from({ length: 30 }, (_, i) => top + i + 1);
    const kinds = [];
    await eachLimit(batch, async (id) => { kinds[id - top - 1] = await visit(id); });
    kinds.forEach((k) => { empty = k === 'missing' ? empty + 1 : 0; });
    top += batch.length;
  }
  say(`Sahifalar tugadi: ${JSON.stringify(stat)}`);
}

/* ---------- 3. Reestrlar ---------- */
async function mirrorRegisters() {
  for (const kind of REGISTER_KINDS) {
    for (const n of [1, 2, 3, 4]) {
      const html = await fetchHtml(`/open-data-${kind}/${n}`);
      const data = html && parseOpenData(html);
      if (!data) { say(`Reestr ${kind}/${n}: jadval yo'q`); log(`register:${kind}/${n}`, 'missing'); continue; }
      const stat = importRegister(kind, n, data);
      log(`register:${kind}/${n}`, 'ok', String(data.rows.length));
      const inDb = db.prepare('SELECT COUNT(*) c FROM register_rows WHERE kind = ? AND n = ?').get(kind, n).c;
      say(`Reestr ${kind}/${n}: manbada ${data.rows.length}, bazada ${inDb}, admin o'chirgan: ${stat.deleted}`);
    }
  }
}

/* ---------- 4. Fayllar ---------- */
function contentDump() {
  const parts = [
    db.prepare('SELECT image, images, body, source_url FROM news').all(),
    db.prepare('SELECT href, img FROM press').all(),
    db.prepare('SELECT data FROM pages').all(),
    db.prepare('SELECT value FROM settings').all(),
  ];
  return JSON.stringify(parts).replace(/\\+"/g, '"').replace(/\\+\//g, '/');
}

/** Hali bazaga tushmagan boshlang'ich ma'lumotlar: ulardagi fayllar ham kerak bo'ladi */
function sourceDump() {
  return ['seed-data'].map((d) => path.resolve(d)).filter((dir) => fs.existsSync(dir))
    .flatMap((dir) => fs.readdirSync(dir).filter((f) => f.endsWith('.js')).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')))
    .join('\n');
}

function collectFiles() {
  const files = new Set();
  // Matnda havoladan keyin "](", ")." kelishi mumkin; kengaytmasi yo'qi fayl emas (izoh yoki bo'shliqli nomning boshi)
  const add = (text, re) => {
    for (const m of text.matchAll(re)) {
      const rel = m[1].split('](')[0].replace(/[).,;]+$/, '');
      if (/\.[a-z0-9]{2,5}$/i.test(rel)) files.add(rel);
    }
  };
  add(`${contentDump()}\n${sourceDump()}`, /oak\.uz\/+((?:userfiles|images)\/[^"'`\\\s<>]+)/g);
  const LOCAL = /\/oak-fayl\/((?:userfiles|images)\/[^"\\\s)]+)/g;
  for (const row of db.prepare('SELECT blocks FROM materials').iterate()) add(row.blocks, LOCAL);
  for (const row of db.prepare("SELECT attachments FROM elonlar WHERE attachments != '[]'").iterate()) add(row.attachments, LOCAL);
  return [...files];
}

const decodeParts = (rel) => rel.split('/').map((p) => {
  try { return decodeURIComponent(p); } catch { return p; }
});

async function measureFiles(list) {
  let bytes = 0;
  let known = 0;
  const unknown = [];
  await eachLimit(list, async ({ rel }) => {
    try {
      const url = `${SOURCE}/${rel.split('/').map(encodeURIComponent).join('/')}`;
      const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(30000), headers: { 'User-Agent': 'Mozilla/5.0 (compatible; oak-site)' } });
      const size = Number(res.headers.get('content-length'));
      if (res.ok && size && !(res.headers.get('content-type') ?? '').includes('text/html')) { bytes += size; known += 1; } else unknown.push(rel);
    } catch { unknown.push(rel); }
  });
  say(`O'lchov: ${list.length} ta fayl, hajmi ma'lum ${known} ta — ${(bytes / 1048576).toFixed(0)} MB; aniqlanmadi: ${unknown.length}`);
  fs.writeFileSync(path.join(STORAGE_DIR, 'mirror-unknown-files.txt'), unknown.join('\n'));
}

async function mirrorFiles() {
  const all = collectFiles();
  const skipped = [];
  const wanted = [];
  const seen = new Set();
  for (const raw of all) {
    const found = resolveOakFile(decodeParts(raw));
    if (!found) { skipped.push(raw); continue; }
    if (seen.has(found.rel) || isDeleted('oak_file', found.rel)) continue;
    seen.add(found.rel);
    wanted.push(found);
  }
  say(`Fayllar: havolalar ${all.length}, yuklanadigan ${wanted.length}, turi ruxsat etilmagan ${skipped.length}`);
  if (flag('measure-files')) { await measureFiles(wanted); return; }

  const stat = { saved: 0, have: 0, missing: 0, error: 0, noSpace: 0 };
  const problems = [];
  const hasSpace = () => {
    const s = fs.statfsSync(STORAGE_DIR);
    return s.bavail * s.bsize > MIN_FREE;
  };
  await eachLimit(wanted, async ({ rel, type }) => {
    if (await hasOakFile(rel)) {
      registerOakFile(rel, fs.statSync(oakFilePath(rel)).size, type);
      stat.have += 1;
      return;
    }
    if (!hasSpace()) { stat.noSpace += 1; problems.push(`joy yo'q: ${rel}`); return; }
    try {
      if (await downloadOakFile(rel, type)) stat.saved += 1;
      else { stat.missing += 1; problems.push(`manbada yo'q: ${rel}`); }
    } catch (e) {
      stat.error += 1;
      problems.push(`xato: ${rel}: ${e.message}`);
    }
    const n = stat.saved + stat.missing + stat.error;
    if (n % 200 === 0) say(`Fayllar: ${JSON.stringify(stat)}`);
  });
  for (const s of skipped) problems.push(`turi ruxsat etilmagan: ${s}`);
  fs.writeFileSync(path.join(STORAGE_DIR, 'mirror-file-problems.txt'), problems.join('\n'));
  say(`Fayllar tugadi: ${JSON.stringify(stat)}. Ro'yxat: ${path.join(STORAGE_DIR, 'mirror-file-problems.txt')}`);
}

/* ---------- 5. Hisobot: launch oldidan shu raqamlarga qaraladi ---------- */
function report() {
  const count = (sql, ...a) => db.prepare(sql).get(...a).c;
  const logCount = (s) => count("SELECT COUNT(*) c FROM mirror_log WHERE key LIKE 'page:%' AND status = ?", s);
  console.log('\n=== Hisobot ===');
  console.log("Himoya e'lonlari:", ELON_LISTS.map((l) => `${l}: ${count('SELECT COUNT(*) c FROM elonlar WHERE list = ?', l)}`).join(', '));
  console.log("  to'liq matnsiz (faqat karta):", count("SELECT COUNT(*) c FROM elonlar WHERE sections = '[]' AND fields = '[]' AND edited_at IS NULL"));
  console.log("  bo'limlarga ajralmagan:", count(`SELECT COUNT(*) c FROM elonlar WHERE sections LIKE '[{"title":""%' AND edited_at IS NULL`));
  console.log('  ichida havola/rasm bor:', count("SELECT COUNT(*) c FROM elonlar WHERE attachments != '[]'"));
  console.log('Materiallar:', count('SELECT COUNT(*) c FROM materials'));
  console.log('Reestr qatorlari:', count('SELECT COUNT(*) c FROM register_rows'));
  console.log('Fayllar:', count('SELECT COUNT(*) c FROM oak_files'), `(${(db.prepare('SELECT COALESCE(SUM(size), 0) s FROM oak_files').get().s / 1048576).toFixed(0)} MB)`);
  console.log(`Sahifalar: elon ${logCount('elon')}, material ${logCount('material')}, mavjud emas ${logCount('missing')}, xato ${logCount('error')}`);

  const errors = db.prepare("SELECT key, note FROM mirror_log WHERE status = 'error' LIMIT 20").all();
  if (errors.length) console.log('Xatolar (qayta ishga tushiring):', errors);

  console.log("\nRo'yxat bo'yicha materiallar va saytdagi ro'yxatlarda ko'rinishi:");
  for (const { list, c } of db.prepare('SELECT list, COUNT(*) c FROM materials WHERE list IS NOT NULL GROUP BY list ORDER BY c DESC').all()) {
    const press = count('SELECT COUNT(*) c FROM press WHERE list = ?', list);
    const news = list === 5 || list === 6 ? count("SELECT COUNT(*) c FROM news WHERE type = ?", list === 6 ? 'yangilik' : 'elon') : null;
    console.log(`  /page/${list}: materiallar ${c}, matbuot jadvalida ${press}${news === null ? '' : `, yangiliklarda ${news}`}`);
  }
}

/* ---------- Ishga tushirish ---------- */
const needsSource = ['lists', 'pages', 'registers', 'files'].some(stage);
if (needsSource) await assertOldSite();
say(`Manba: ${SOURCE}. Baza: ${STORAGE_DIR}`);
adoptSnapshots();
if (stage('registers')) await mirrorRegisters();
if (stage('lists')) await mirrorLists();
if (stage('pages')) await mirrorPages();
if (stage('files')) await mirrorFiles();
if (stage('report') || !only) report();
process.exit(0);
