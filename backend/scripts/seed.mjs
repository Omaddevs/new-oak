// Bazani to'ldirish: `npm run seed`. Takroriy ishga tushirish xavfsiz — mavjud yozuvlarga tegmaydi.
// Kontent seed-data/ dan ko'chiriladi, faqat bo'sh jadvallarga yoziladi.
import './load-env.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { bumpContentVersion, getDb, STORAGE_DIR } from '../src/lib/db.js';
import { hashPassword, normalizePhone, formatPhone, passwordProblem } from '../src/lib/password.js';
import { SETTINGS } from '../src/lib/settings-meta.js';
import { dotToIso } from '../src/lib/dates.js';

const DEMO = { phone: '+999 877353636', password: '123456', name: 'Demo administrator' };

const data = (dir, f) => import(pathToFileURL(path.resolve(dir, f)).href);
const [{ ALL_NEWS }, { PRESS_LISTS }, { PAGES }, CONTENT] = await Promise.all([
  data('seed-data', 'news.js'), data('seed-data', 'press.js'), data('seed-data', 'pages.js'), data('seed-data', 'content.js'),
]);

const db = getDb();
const empty = (t) => db.prepare(`SELECT COUNT(*) c FROM ${t}`).get().c === 0;
const report = {};

/* ---------- Administrator ---------- */
const isProduction = process.env.NODE_ENV === 'production';
if (isProduction && process.env.REQUIRE_2FA !== '0' && (process.env.TOTP_KEY ?? '').length < 32) {
  console.error('Production: TOTP_KEY kamida 32 belgi bo‘lishi shart (.env.example).');
  process.exit(1);
}
const noRealAdmin = !db.prepare("SELECT 1 FROM users WHERE role = 'admin' AND active = 1 AND is_demo = 0").get();
if (isProduction && noRealAdmin && !(process.env.ADMIN_PHONE && process.env.ADMIN_PASSWORD)) {
  console.error('Production: ADMIN_PHONE va ADMIN_PASSWORD berilishi shart (.env.example). Demo akkaunt yaratilmaydi.');
  process.exit(1);
}
const phone = normalizePhone(process.env.ADMIN_PHONE || DEMO.phone);
if (!db.prepare('SELECT 1 FROM users WHERE phone = ?').get(phone)) {
  const isDemo = !process.env.ADMIN_PASSWORD;
  const problem = isDemo ? null : passwordProblem(process.env.ADMIN_PASSWORD, phone);
  if (problem) {
    console.error(`ADMIN_PASSWORD yaroqsiz: ${problem}`);
    process.exit(1);
  }
  db.prepare('INSERT INTO users (phone, name, password_hash, role, is_demo) VALUES (?, ?, ?, ?, ?)').run(
    phone,
    process.env.ADMIN_NAME || DEMO.name,
    await hashPassword(process.env.ADMIN_PASSWORD || DEMO.password),
    'admin',
    isDemo ? 1 : 0,
  );
  report.admin = `${formatPhone(phone)}${isDemo ? ' (demo parol)' : ''}`;
}

const newsId = (n) => n.href.split('/').filter(Boolean).pop();

// Qaysi kalitlar avval ko'chirilganini eslab qoladi: admin o'chirgan yozuv keyingi seed'da qaytib kelmaydi
const getMeta = (key, fallback) => JSON.parse(db.prepare('SELECT value FROM meta WHERE key = ?').get(key)?.value ?? JSON.stringify(fallback));
const setMeta = (key, value) => db.prepare('INSERT INTO meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, JSON.stringify(value));

db.transaction(() => {
  /* ---------- Yangiliklar: teskari tartibda, bir kundagilar joyi saqlansin (id DESC) ---------- */
  // Admin hammasini o'chirgan bo'lsa ham qayta to'ldirilmaydi
  const newsSeeded = getMeta('seeded_news', false) || !empty('news');
  setMeta('seeded_news', true);
  if (!newsSeeded) {
    const ins = db.prepare(`INSERT INTO news (public_id, type, title, excerpt, body, date, image, images, source_url)
      VALUES (@public_id, @type, @title, @excerpt, @body, @date, @image, @images, @source_url)`);
    for (const n of [...ALL_NEWS].reverse()) {
      ins.run({
        public_id: newsId(n),
        type: n.type,
        title: n.title,
        excerpt: n.excerpt ?? '',
        body: JSON.stringify(n.body ?? []),
        date: dotToIso(n.date),
        image: n.image ?? null,
        images: JSON.stringify(n.images ?? []),
        source_url: n.href ?? null,
      });
    }
    report.news = ALL_NEWS.length;
  }

  /* ---------- Matbuot ro'yxatlari ---------- */
  {
    const ins = db.prepare('INSERT INTO press (list, position, date, title, text, href, img) VALUES (?, ?, ?, ?, ?, ?, ?)');
    const seeded = new Set(getMeta('seeded_press_lists', []));
    let n = 0;
    for (const [list, items] of Object.entries(PRESS_LISTS)) {
      const exists = db.prepare('SELECT 1 FROM press WHERE list = ? LIMIT 1').get(Number(list));
      if (!exists && !seeded.has(list)) {
        items.forEach((it, i) => {
          ins.run(Number(list), i, dotToIso(it.date), it.title, it.text ?? '', it.href ?? '', it.img ?? null);
          n += 1;
        });
      }
      seeded.add(list);
    }
    setMeta('seeded_press_lists', [...seeded]);
    if (n) report.press = n;
  }

  /* ---------- Sahifalar ---------- */
  {
    const ins = db.prepare('INSERT INTO pages (slug, data, position) VALUES (?, ?, ?)');
    const seeded = new Set(getMeta('seeded_pages', []));
    let position = db.prepare('SELECT COALESCE(MAX(position), -1) AS p FROM pages').get().p;
    let n = 0;
    for (const [slug, page] of Object.entries(PAGES)) {
      const exists = db.prepare('SELECT 1 FROM pages WHERE slug = ?').get(slug);
      if (!exists && !seeded.has(slug)) {
        position += 1;
        ins.run(slug, JSON.stringify(page), position);
        n += 1;
      }
      seeded.add(slug);
    }
    setMeta('seeded_pages', [...seeded]);
    if (n) report.pages = n;
  }

  /* ---------- Sozlamalar ---------- */
  const insSetting = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  let settings = 0;
  for (const s of SETTINGS) settings += insSetting.run(s.key, JSON.stringify(CONTENT[s.source])).changes;
  if (settings) report.settings = settings;

  /* ---------- Yangi sahifalar menyusi: mavjud bazada admin o'zgartirishlari saqlanadi, bir marta ishlaydi ---------- */
  if (!getMeta('menu_v2', false)) {
    const read = (key) => JSON.parse(db.prepare('SELECT value FROM settings WHERE key = ?').get(key).value);
    const write = (key, value) => db.prepare("UPDATE settings SET value = ?, updated_at = datetime('now') WHERE key = ?").run(JSON.stringify(value), key);
    let added = 0;

    // Asosiy menyu: statik menyudagi yangi bandlar o'z guruhiga, avvalgi qo'shnisidan keyin qo'shiladi
    const nav = read('nav');
    for (const source of CONTENT.NAV) {
      const group = nav.find((g) => g.title === source.title);
      if (!group?.children || !source.children) continue;
      source.children.forEach((child, i) => {
        if (group.children.some((c) => c.href === child.href)) return;
        const prev = source.children[i - 1];
        const at = group.children.findIndex((c) => c.href === prev?.href);
        group.children.splice(at + 1, 0, child);
        added += 1;
      });
    }
    write('nav', nav);

    // Tezkor havolalar: oak.uz ga olib ketayotganlari ichki sahifaga, yetishmayotganlari qo'shiladi
    const quick = read('quick_links');
    for (const source of CONTENT.QUICK_LINKS) {
      const hit = quick.find((q) => q.title === source.title);
      if (!hit) { quick.push(source); added += 1; } else if (/^https?:\/\/(www\.)?oak\.uz/.test(hit.href)) { hit.href = source.href; added += 1; }
    }
    write('quick_links', quick);

    setMeta('menu_v2', true);
    if (added) report.menu = added;
  }
})();

/* ---------- Eski korrupsiya murojaatlari fayli (avvalgi server/corruption.js yozgan) ---------- */
const legacy = process.env.CORRUPTION_APPEALS_FILE || path.resolve('../storage/corruption-appeals.jsonl');
if (fs.existsSync(legacy) && empty('appeals')) {
  const ins = db.prepare(`INSERT INTO appeals (kind, person_type, name, address, phone, email, message, created_at)
    VALUES ('corruption', ?, ?, ?, ?, ?, ?, ?)`);
  let n = 0;
  for (const line of fs.readFileSync(legacy, 'utf8').split('\n').filter(Boolean)) {
    const a = JSON.parse(line);
    ins.run(a.type, a.name, a.address, a.phone, a.email, a.message, a.receivedAt.slice(0, 19).replace('T', ' '));
    n += 1;
  }
  report.appeals = n;
}

// Ochiq turgan saytlar yangi kontentni olishi uchun (ETag)
if (Object.keys(report).length) bumpContentVersion();

console.log(`Baza: ${path.join(STORAGE_DIR, 'oak.db')}`);
console.log(Object.keys(report).length ? report : 'Hamma ma’lumot avvaldan mavjud, hech narsa o‘zgarmadi.');
