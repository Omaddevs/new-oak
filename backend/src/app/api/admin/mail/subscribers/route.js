import { getDb } from '@/lib/db';
import { adminRoute, pageParams } from '@/lib/http';
import { subscriberCounts, subscriberFilter } from '@/lib/newsletter';

/** GET ?q=&status=&page= — obunachilar ro'yxati */
export const GET = adminRoute('settings', async ({ req }) => {
  const { sp, page, size, offset } = pageParams(req, 25);
  const { clause, args } = subscriberFilter(sp);
  const db = getDb();
  const total = db.prepare(`SELECT COUNT(*) c FROM subscribers ${clause}`).get(...args).c;
  const items = db.prepare(`
    SELECT id, email, status, lang, created_at createdAt, confirmed_at confirmedAt, unsubscribed_at unsubscribedAt
    FROM subscribers ${clause} ORDER BY id DESC LIMIT ? OFFSET ?
  `).all(...args, size, offset);
  return { items, total, page, size, counts: subscriberCounts() };
});
