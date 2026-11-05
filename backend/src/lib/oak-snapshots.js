// oak.uz dan olingan ma'lumotning oxirgi muvaffaqiyatli nusxasi (bazada).
import { getDb } from './db.js';

export function readSnapshot(key) {
  const row = getDb().prepare('SELECT data FROM oak_snapshots WHERE key = ?').get(key);
  return row ? JSON.parse(row.data) : null;
}

export function writeSnapshot(key, data) {
  getDb().prepare(`INSERT INTO oak_snapshots (key, data) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET data = excluded.data, fetched_at = datetime('now')`).run(key, JSON.stringify(data));
}

/** Jonli o'qish; oak.uz javob bermasa yoki sahifa buzilgan bo'lsa — oxirgi nusxa */
export async function withSnapshot(key, load) {
  let fresh;
  try {
    fresh = await load();
  } catch (e) {
    const saved = readSnapshot(key);
    if (saved) return saved;
    throw e;
  }
  if (fresh) writeSnapshot(key, fresh);
  return fresh ?? readSnapshot(key);
}
