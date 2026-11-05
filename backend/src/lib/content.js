// Bazadagi yozuvlar ↔ sayt kutadigan shakl (src/data/*.js bilan bir xil).
import { getDb } from './db';
import { isoToDot } from './dates';
import { PRESS_LIST_IDS } from './press-lists';
import { localizeOakFiles } from './oak-files';

const parse = (s, fallback) => {
  try { return JSON.parse(s); } catch { return fallback; }
};

export const newsRow = (r) => r && ({ ...r, body: parse(r.body, []), images: parse(r.images, []) });

function publicNews(r) {
  const n = newsRow(r);
  return {
    id: n.public_id,
    type: n.type,
    title: n.title,
    excerpt: n.excerpt,
    date: isoToDot(n.date),
    image: n.image || null,
    ...(n.body.length ? { body: n.body } : {}),
    ...(n.images.length ? { images: n.images } : {}),
    href: n.source_url || `/yangiliklar/${n.public_id}`,
  };
}

function publicPress(r) {
  return {
    date: isoToDot(r.date),
    title: r.title,
    text: r.text,
    href: r.href,
    ...(r.img ? { img: r.img } : {}),
  };
}

function publicMedia(r) {
  return {
    title: r.title,
    date: isoToDot(r.date),
    ...(r.youtube ? { youtube: r.youtube } : {}),
    ...(r.src ? { src: r.src } : {}),
    ...(r.poster ? { poster: r.poster } : {}),
    ...(r.duration ? { duration: r.duration } : {}),
  };
}

/** Saytning butun kontenti: GET /api/public/site */
export function buildSite() {
  const db = getDb();
  const settings = Object.fromEntries(
    db.prepare('SELECT key, value FROM settings').all().map((s) => [s.key, parse(s.value, null)]),
  );
  const pages = Object.fromEntries(
    db.prepare("SELECT slug, data FROM pages WHERE status = 'published' ORDER BY position, slug").all()
      .map((p) => [p.slug, parse(p.data, {})]),
  );
  const press = Object.fromEntries(PRESS_LIST_IDS.map((id) => [id, []]));
  for (const r of db.prepare("SELECT * FROM press WHERE status = 'published' ORDER BY position, id").all()) {
    (press[r.list] ??= []).push(publicPress(r));
  }
  const media = db.prepare("SELECT * FROM media WHERE status = 'published' ORDER BY date DESC, id DESC").all();
  return localizeOakFiles({
    settings,
    news: db.prepare("SELECT * FROM news WHERE status = 'published' ORDER BY date DESC, id DESC").all().map(publicNews),
    press,
    pages,
    videos: media.filter((m) => m.kind === 'video').map(publicMedia),
    audios: media.filter((m) => m.kind === 'audio').map(publicMedia),
  });
}
