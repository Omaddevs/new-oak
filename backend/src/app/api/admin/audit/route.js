import { getDb } from '@/lib/db';
import { adminRoute, likeTerm, pageParams } from '@/lib/http';

const ACTIONS = new Set(['create', 'update', 'delete', 'restore', 'export', 'login', 'login_failed', 'password', 'unlock', 'deny', 'verify']);
const PERIODS = { today: 0, '7d': 6, '30d': 29 };
// Bazada UTC, jurnal Toshkent kuni bo'yicha guruhlanadi
const LOCAL = "datetime(created_at, '+5 hours')";

function stats(db) {
  const today = db.prepare(`SELECT date('now', '+5 hours') d`).get().d;
  const days = db.prepare(`
    SELECT date(${LOCAL}) d, COUNT(*) n FROM audit
    WHERE date(${LOCAL}) >= date('now', '+5 hours', '-13 days')
    GROUP BY d
  `).all();
  const byDay = Object.fromEntries(days.map((r) => [r.d, r.n]));
  const trend = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(`${today}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - (13 - i));
    const iso = d.toISOString().slice(0, 10);
    return { d: iso, n: byDay[iso] ?? 0 };
  });
  const one = (sql) => db.prepare(sql).get().n;
  return {
    today: byDay[today] ?? 0,
    trend,
    users24h: one("SELECT COUNT(DISTINCT user_name) n FROM audit WHERE user_name IS NOT NULL AND created_at >= datetime('now', '-1 day')"),
    changes7d: one("SELECT COUNT(*) n FROM audit WHERE action IN ('create','update','delete','restore') AND created_at >= datetime('now', '-7 days')"),
    deletes7d: one("SELECT COUNT(*) n FROM audit WHERE action = 'delete' AND created_at >= datetime('now', '-7 days')"),
    failed24h: one("SELECT COUNT(*) n FROM audit WHERE action = 'login_failed' AND created_at >= datetime('now', '-1 day')"),
    users: db.prepare('SELECT user_name name, COUNT(*) n FROM audit WHERE user_name IS NOT NULL GROUP BY user_name ORDER BY n DESC LIMIT 50').all(),
  };
}

export const GET = adminRoute('audit', async ({ req }) => {
  const { sp, page, size, offset } = pageParams(req, 30);
  const where = [];
  const args = [];
  if (sp.get('entity')) { where.push('entity = ?'); args.push(sp.get('entity')); }
  const actions = (sp.get('action') ?? '').split(',').filter((a) => ACTIONS.has(a));
  if (actions.length) { where.push(`action IN (${actions.map(() => '?').join(',')})`); args.push(...actions); }
  if (sp.get('user')) { where.push('user_name = ?'); args.push(sp.get('user')); }
  if (sp.get('hide_logins') === '1') where.push("action <> 'login'");
  if (sp.get('period') in PERIODS) {
    where.push(`date(${LOCAL}) >= date('now', '+5 hours', ?)`);
    args.push(`-${PERIODS[sp.get('period')]} days`);
  }
  if (sp.get('q')) {
    const t = likeTerm(sp.get('q'));
    where.push("(user_name LIKE ? ESCAPE '\\' OR summary LIKE ? ESCAPE '\\')");
    args.push(t, t);
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const db = getDb();
  return {
    total: db.prepare(`SELECT COUNT(*) c FROM audit ${clause}`).get(...args).c,
    page,
    size,
    items: db.prepare(`SELECT * FROM audit ${clause} ORDER BY id DESC LIMIT ? OFFSET ?`).all(...args, size, offset),
    ...(sp.get('stats') === '1' && { stats: stats(db) }),
  };
});
