// Yangiliklarning ochiq hisoblagichlari: ko'rishlar va layklar.
import { getDb } from './db';

const PUBLISHED = "SELECT 1 FROM news WHERE public_id = ? AND status = 'published'";

/** Barcha chop etilgan yangiliklar: { [public_id]: { views, likes } } */
export function allNewsStats() {
  const rows = getDb().prepare(`
    SELECT n.public_id id,
      COALESCE((SELECT SUM(v.n) FROM views v WHERE v.kind = 'news' AND v.ref = n.public_id), 0) views,
      (SELECT COUNT(*) FROM news_likes l WHERE l.news_id = n.public_id) likes
    FROM news n WHERE n.status = 'published'
  `).all();
  return Object.fromEntries(rows.map((r) => [r.id, { views: r.views, likes: r.likes }]));
}

/** Bitta yangilik hisoblagichlari va shu tashrif buyuruvchining layki. Yangilik topilmasa null */
export function newsEngagement(id, visitor) {
  const db = getDb();
  if (!db.prepare(PUBLISHED).get(id)) return null;
  return {
    views: db.prepare("SELECT COALESCE(SUM(n), 0) c FROM views WHERE kind = 'news' AND ref = ?").get(id).c,
    likes: db.prepare('SELECT COUNT(*) c FROM news_likes WHERE news_id = ?').get(id).c,
    liked: Boolean(db.prepare('SELECT 1 FROM news_likes WHERE news_id = ? AND visitor = ?').get(id, visitor)),
  };
}

/** Lay holatini o'rnatadi (takroriy so'rov natijani o'zgartirmaydi) */
export function setNewsLike(id, visitor, liked) {
  const sql = liked
    ? 'INSERT OR IGNORE INTO news_likes (news_id, visitor) VALUES (?, ?)'
    : 'DELETE FROM news_likes WHERE news_id = ? AND visitor = ?';
  getDb().prepare(sql).run(id, visitor);
}
