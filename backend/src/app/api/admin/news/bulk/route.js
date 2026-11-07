import { getDb } from '@/lib/db';
import { adminRoute, fail, readJson } from '@/lib/http';
import { publishProblem, removeNews, setNewsStatus } from '@/lib/news-admin';

const MAX_IDS = 100;
const ACTIONS = ['publish', 'draft', 'delete'];

/** Tanlangan yozuvlar bilan bitta amal. Hammasi bitta tranzaksiyada: xato bo'lsa hech biri o'zgarmaydi */
export const POST = adminRoute('content', async ({ req, user }) => {
  const { action, ids } = await readJson(req);
  if (!ACTIONS.includes(action)) fail(400, 'Noma’lum amal');
  const unique = [...new Set(Array.isArray(ids) ? ids : [])].filter((id) => Number.isSafeInteger(id) && id > 0);
  if (!unique.length) fail(400, 'Yozuv tanlanmagan');
  if (unique.length > MAX_IDS) fail(400, `Bir martada ${MAX_IDS} tagacha yozuv tanlang`);

  const db = getDb();
  const find = db.prepare('SELECT * FROM news WHERE id = ?');
  return db.transaction(() => {
    const result = { ok: true, done: 0, skipped: 0 };
    for (const id of unique) {
      const row = find.get(id);
      if (!row) { result.skipped += 1; continue; }
      if (action === 'delete') {
        removeNews(row, user);
        result.done += 1;
      } else if (action === 'publish' && publishProblem(row)) {
        result.skipped += 1;
      } else if (setNewsStatus(row, action === 'publish' ? 'published' : 'draft', user)) {
        result.done += 1;
      }
    }
    return result;
  })();
});
