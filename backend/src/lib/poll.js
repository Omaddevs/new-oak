// Saytga baho berish so'rovnomasi (eski oak.uz bosh sahifasidagi "So'rovnoma" bloki).
import { getDb } from './db';

/** Javob variantlari: tartib saytdagi va paneldagi tartib */
export const POLL_CHOICES = ['alo', 'yaxshi', 'qoniqarli', 'qoniqarsiz'];

export const POLL_LABELS = { alo: 'A’lo', yaxshi: 'Yaxşi', qoniqarli: 'Qoniqarli', qoniqarsiz: 'Qoniqarsiz' };

/** { total, counts: { alo: n, ... } } */
export function pollResults() {
  const rows = getDb().prepare('SELECT choice, COUNT(*) n FROM poll_votes GROUP BY choice').all();
  const counts = Object.fromEntries(POLL_CHOICES.map((c) => [c, 0]));
  for (const r of rows) counts[r.choice] = r.n;
  return { total: rows.reduce((s, r) => s + r.n, 0), counts };
}

/** Shu tashrif buyuruvchining ovozi yoki null */
export const pollChoiceOf = (visitor) =>
  getDb().prepare('SELECT choice FROM poll_votes WHERE visitor = ?').get(visitor)?.choice ?? null;

/** Ovoz beradi yoki avvalgisini almashtiradi. Yangi ovoz bo'lsa true */
export function castPollVote(visitor, choice) {
  const db = getDb();
  const had = Boolean(db.prepare('SELECT 1 FROM poll_votes WHERE visitor = ?').get(visitor));
  db.prepare(`
    INSERT INTO poll_votes (visitor, choice) VALUES (?, ?)
    ON CONFLICT(visitor) DO UPDATE SET choice = excluded.choice, updated_at = datetime('now')
    WHERE choice <> excluded.choice
  `).run(visitor, choice);
  return !had;
}

/** Panel uchun: kunlar bo'yicha yangi ovozlar (oxirgi `days` kun) */
export function pollDaily(days = 30) {
  return getDb().prepare(`
    SELECT substr(created_at, 1, 10) day, COUNT(*) n FROM poll_votes
    WHERE created_at >= datetime('now', ?) GROUP BY day ORDER BY day
  `).all(`-${Math.max(1, Math.min(365, days))} days`);
}
