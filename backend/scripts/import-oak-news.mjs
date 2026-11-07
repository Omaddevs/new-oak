// oak.uz yangiliklar (/page/6) va e'lonlar (/page/5) arxivini to'liq ko'chirish: `npm run import:news`.
// seed-data/news.js va bazaga faqat yangi yozuvlar qo'shiladi; mavjud yozuvlarning faqat bo'sh rasmi to'ldiriladi.
// Takroriy ishga tushirish xavfsiz.
import './load-env.mjs';
import fs from 'node:fs';
import { isDeleted } from '../src/lib/archive.js';
import { decode } from '../src/lib/elonlar.js';
import { fixUrl } from '../src/lib/oak-page.js';
import { fetchHtml, fetchOakPage } from '../src/lib/oak-source.js';
import { bumpContentVersion, getDb } from '../src/lib/db.js';
import { dotToIso } from '../src/lib/dates.js';

const NEWS_FILE = 'seed-data/news.js';
const SOURCES = [{ list: 6, type: 'yangilik' }, { list: 5, type: 'elon' }];
const EXCERPT = 300;
const CONCURRENCY = 3;

const clean = (s) => decode(s.replace(/<[^>]+>/g, ' ')).replace(/[\s ]+/g, ' ').trim();

function excerptOf(html) {
  const text = clean(html);
  if (text.length <= EXCERPT) return text;
  return `${text.slice(0, EXCERPT).replace(/\s+\S*$/, '')}…`;
}

/** Ro'yxat sahifasi → yozuvlar */
function parseItems(html, type) {
  const items = [];
  const re = /<div class="post--item post--title-larger">([\s\S]*?)<div class="post--action/g;
  for (let m = re.exec(html); m; m = re.exec(html)) {
    const block = m[1];
    const date = block.match(/<li><a href="#">\s*(\d{2}\.\d{2}\.\d{4})/)?.[1];
    const link = block.match(/<h3[^>]*>\s*<a href="[^"]*\/pages\/(\d+)"[^>]*>([\s\S]*?)<\/a>/);
    if (!date || !link) continue;
    const content = block.slice(block.indexOf('post--content'));
    const img = content.match(/<img\b[^>]*src="([^"]+)"/i)?.[1];
    items.push({
      type,
      title: clean(link[2]),
      excerpt: excerptOf(content.replace(/^[^>]*>/, '')),
      date,
      image: img ? fixUrl(img) || null : null,
      href: `https://oak.uz/pages/${link[1]}`,
    });
  }
  return items;
}

const lastPageOf = (html) => Math.max(1, ...[...html.matchAll(/[?&]page=(\d+)/g)].map((m) => Number(m[1])));

async function crawl({ list, type }) {
  const first = await fetchHtml(`/page/${list}`);
  const last = lastPageOf(first);
  const items = parseItems(first, type);
  for (let page = 2; page <= last; page += 1) {
    items.push(...parseItems(await fetchHtml(`/page/${list}?page=${page}`), type));
  }
  console.log(`/page/${list}: ${last} bet, ${items.length} ta yozuv`);
  return items;
}

const idOf = (item) => item.href.split('/').pop();
const sortKey = (item) => item.date.split('.').reverse().join('');

async function eachLimit(items, fn) {
  let i = 0;
  await Promise.all(Array.from({ length: CONCURRENCY }, async () => {
    while (i < items.length) await fn(items[i++]);
  }));
}

const source = fs.readFileSync(NEWS_FILE, 'utf8').replace(/\r\n/g, '\n');
const start = source.indexOf('export const ALL_NEWS = [');
const end = source.indexOf('\n];\n', start);
if (start < 0 || end < 0) throw new Error('news.js da ALL_NEWS topilmadi');
const current = JSON.parse(`[${source.slice(start + 'export const ALL_NEWS = ['.length, end).replace(/,\s*$/, '')}]`);

const known = new Map(current.map((n) => [idOf(n), n]));
const crawled = (await Promise.all(SOURCES.map(crawl))).flat();
let added = 0;
for (const item of crawled) {
  if (known.has(idOf(item))) continue;
  known.set(idOf(item), item);
  current.push(item);
  added += 1;
}

// Ro'yxatda rasm bo'lmasa — material matnidagi birinchi rasm (oak.uz da umuman rasm bo'lmasligi ham mumkin)
const noImage = current.filter((n) => !n.image);
let found = 0;
let failed = 0;
await eachLimit(noImage, async (item) => {
  try {
    const page = await fetchOakPage(idOf(item));
    const src = page.kind === 'material' ? page.item.blocks.find((b) => b.type === 'images')?.items[0]?.src : null;
    if (src) {
      item.image = src.replace(/^\/oak-fayl\//, 'https://oak.uz/');
      found += 1;
    }
  } catch {
    failed += 1;
  }
});

current.sort((a, b) => sortKey(b).localeCompare(sortKey(a)));
const body = current.map((n) => JSON.stringify(n, null, 2).replace(/^/gm, '  ')).join(',\n');
fs.writeFileSync(NEWS_FILE, `${source.slice(0, start)}export const ALL_NEWS = [\n${body}\n${source.slice(end + 1)}`);

const db = getDb();
const insert = db.prepare(`INSERT INTO news (public_id, type, title, excerpt, date, image, source_url)
  VALUES (@public_id, @type, @title, @excerpt, @date, @image, @source_url)
  ON CONFLICT(public_id) DO UPDATE SET image = excluded.image
  WHERE news.image IS NULL OR news.image = ''`);
// Eski yozuvlar oldin: ro'yxatda bir kundagilar tartibi id DESC bo'yicha saqlanadi
db.transaction(() => {
  for (const n of [...current].reverse()) {
    if (isDeleted('news', idOf(n))) continue; // Admin o'chirgan yozuv qaytib kelmaydi
    insert.run({
      public_id: idOf(n), type: n.type, title: n.title, excerpt: n.excerpt ?? '', date: dotToIso(n.date), image: n.image ?? null, source_url: n.href,
    });
  }
})();
bumpContentVersion();

const total = db.prepare('SELECT COUNT(*) c FROM news').get().c;
console.log(`Yangi: ${added}. Jami news.js: ${current.length}, bazada: ${total}.`);
console.log(`Rasmsizlar: ${noImage.length}, topildi: ${found}, xato: ${failed}, rasmsiz qoldi: ${current.filter((n) => !n.image).length}.`);
process.exit(0);
