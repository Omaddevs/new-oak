import { contentChanged } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, readJson } from '@/lib/http';
import { mediaPayload } from '@/lib/media-payload';
import { localizeOakFiles } from '@/lib/oak-files';

const PHOTO_WHERE = "status = 'published' AND ((image IS NOT NULL AND image != '') OR (images IS NOT NULL AND images NOT IN ('', '[]')))";

/** Uchala bo'lim soni: tablar va ko'rsatkichlar uchun */
function counts(db) {
  const rows = db.prepare('SELECT kind, status, COUNT(*) c FROM media GROUP BY kind, status').all();
  const of = (kind, status) => rows.filter((r) => r.kind === kind && (!status || r.status === status)).reduce((s, r) => s + r.c, 0);
  return {
    video: of('video'), audio: of('audio'), drafts: of('video', 'draft') + of('audio', 'draft'),
    photo: db.prepare(`SELECT COUNT(*) c FROM news WHERE ${PHOTO_WHERE}`).get().c,
  };
}

export const GET = adminRoute('content', async ({ req }) => {
  const db = getDb();
  const asked = new URL(req.url).searchParams.get('kind');
  // Foto bo'lim alohida saqlanmaydi: rasmli yangiliklardan yig'iladi (saytdagi kabi)
  if (asked === 'photo') {
    const items = db.prepare(`SELECT id, title, date, image, images FROM news WHERE ${PHOTO_WHERE} ORDER BY date DESC, id DESC LIMIT 24`).all()
      .map((r) => {
        let extra = [];
        try { extra = JSON.parse(r.images || '[]'); } catch { /* eski yozuv */ }
        const all = [...new Set([r.image, ...(Array.isArray(extra) ? extra : [])].filter(Boolean))];
        return { id: r.id, title: r.title, date: r.date, cover: all[0], count: all.length };
      });
    return { items: localizeOakFiles(items), counts: counts(db) };
  }
  const kind = asked === 'audio' ? 'audio' : 'video';
  return { items: db.prepare('SELECT * FROM media WHERE kind = ? ORDER BY date DESC, id DESC').all(kind), counts: counts(db) };
});

export const POST = adminRoute('content', async ({ req, user }) => {
  const p = mediaPayload(await readJson(req));
  const { lastInsertRowid: id } = getDb().prepare(`
    INSERT INTO media (kind, status, title, date, youtube, src, poster, duration)
    VALUES (@kind, @status, @title, @date, @youtube, @src, @poster, @duration)
  `).run(p);
  contentChanged(user, 'create', 'media', id, p.title);
  return { ok: true, id: Number(id) };
});
