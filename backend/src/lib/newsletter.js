// Yangiliklarga e-mail obuna: obunachilar, yuborishlar (kampaniyalar) va fondagi yuboruvchi.
// Navbat bazada: server qayta ishga tushsa, yuborish to'xtagan joyidan davom etadi.
import { randomBytes } from 'node:crypto';
import { getDb } from './db.js';
import { isPermanent, isConfigured, mailErrorText, mailRow, newsEmail, sendMail, siteUrl } from './mail.js';

const MAX_ATTEMPTS = 3;
const RETRY_MS = 10 * 60 * 1000;
const IDLE_MS = 30 * 1000;
const AUTO_BATCH = 10; // Bitta xatga sig'adigan yangiliklar
const PENDING_TTL_DAYS = 7; // Tasdiqlanmagan manzil shuncha kundan keyin o'chiriladi

export const newToken = () => randomBytes(24).toString('base64url');
const LANGS = ['uz', 'uzc', 'ru', 'en'];
export const pickLang = (v) => (LANGS.includes(v) ? v : 'uz');

/* ---------- Obunachilar ---------- */
export const subscriberByToken = (token) =>
  (typeof token === 'string' && /^[\w-]{20,64}$/.test(token)
    ? getDb().prepare('SELECT * FROM subscribers WHERE token = ?').get(token)
    : null) ?? null;

export const subscriberCounts = () => {
  const counts = { active: 0, pending: 0, unsubscribed: 0 };
  for (const r of getDb().prepare('SELECT status, COUNT(*) n FROM subscribers GROUP BY status').all()) counts[r.status] = r.n;
  return counts;
};

const likeTerm = (q) => `%${q.replace(/[\\%_]/g, '\\$&')}%`;
const SUB_STATUSES = ['active', 'pending', 'unsubscribed'];

/** Panel ro'yxati va CSV uchun filtr: ?status=&q= */
export function subscriberFilter(sp) {
  const where = [];
  const args = [];
  const status = sp.get('status');
  if (SUB_STATUSES.includes(status)) { where.push('status = ?'); args.push(status); }
  const q = (sp.get('q') ?? '').trim().slice(0, 100);
  if (q) { where.push("email LIKE ? ESCAPE '\\'"); args.push(likeTerm(q.toLowerCase())); }
  return { clause: where.length ? `WHERE ${where.join(' AND ')}` : '', args };
}

/** Manzilni "kutilmoqda" holatiga keltiradi. { row, needsConfirm }: faol obunachiga qayta xat yuborilmaydi */
export function upsertPending(email, lang) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM subscribers WHERE email = ?').get(email);
  if (row?.status === 'active') return { row, needsConfirm: false };
  if (row) {
    db.prepare("UPDATE subscribers SET status = 'pending', lang = ?, unsubscribed_at = NULL WHERE id = ?").run(lang, row.id);
    return { row: { ...row, status: 'pending', lang }, needsConfirm: true };
  }
  const token = newToken();
  const { lastInsertRowid } = db.prepare('INSERT INTO subscribers (email, token, lang) VALUES (?, ?, ?)').run(email, token, lang);
  return { row: { id: Number(lastInsertRowid), email, token, lang, status: 'pending', confirm_sent_at: null }, needsConfirm: true };
}

export const markConfirmSent = (id) =>
  getDb().prepare("UPDATE subscribers SET confirm_sent_at = datetime('now') WHERE id = ?").run(id);

export function confirmSubscriber(row) {
  if (row.status !== 'active') {
    getDb().prepare("UPDATE subscribers SET status = 'active', confirmed_at = datetime('now'), unsubscribed_at = NULL WHERE id = ?").run(row.id);
  }
}

export function unsubscribe(row) {
  const db = getDb();
  db.transaction(() => {
    if (row.status !== 'unsubscribed') {
      db.prepare("UPDATE subscribers SET status = 'unsubscribed', unsubscribed_at = datetime('now') WHERE id = ?").run(row.id);
    }
    db.prepare('DELETE FROM mail_queue WHERE subscriber_id = ?').run(row.id);
  })();
}

/** Yashirilgan manzil: sahifada to'liq e-mail ko'rsatilmaydi */
export const maskEmail = (email) => email.replace(/^(.)(.*)(@.*)$/, (_, a, mid, d) => `${a}${'•'.repeat(Math.min(6, Math.max(1, mid.length)))}${d}`);

/* ---------- Yuborishlar ---------- */
const parse = (s, d) => { try { return JSON.parse(s); } catch { return d; } };
const dot = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(iso ?? '') ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : iso ?? '');

function newsItem(n) {
  return { title: n.title, excerpt: n.excerpt, date: dot(n.date), url: `/yangiliklar/${n.public_id}`, image: n.image || null };
}

/** Chop etilgan, hali yuborilmagan yangiliklar (panelda tanlash uchun) */
export const unsentNews = (limit = 15) => getDb().prepare(`
  SELECT id, public_id, type, title, date FROM news
  WHERE status = 'published' AND id NOT IN (SELECT news_id FROM newsletter_sent)
  ORDER BY date DESC, id DESC LIMIT ?
`).all(limit);

/** Kampaniya yaratadi va barcha faol obunachilarni navbatga qo'yadi */
export function createCampaign(newsIds, { user = null, auto = false } = {}) {
  const db = getDb();
  return db.transaction(() => {
    const rows = newsIds.length
      ? db.prepare(`SELECT * FROM news WHERE status = 'published' AND id IN (${newsIds.map(() => '?').join(',')})
          AND id NOT IN (SELECT news_id FROM newsletter_sent) ORDER BY date DESC, id DESC`).all(...newsIds)
      : [];
    if (!rows.length) return null;
    const subject = rows.length === 1 ? rows[0].title : `${rows[0].title} (+${rows.length - 1})`;
    const { lastInsertRowid } = db.prepare('INSERT INTO mail_campaigns (subject, items, auto, created_by) VALUES (?, ?, ?, ?)')
      .run(subject.slice(0, 200), JSON.stringify(rows.map(newsItem)), auto ? 1 : 0, user?.name ?? null);
    const id = Number(lastInsertRowid);
    const mark = db.prepare('INSERT INTO newsletter_sent (news_id, campaign_id) VALUES (?, ?)');
    for (const r of rows) mark.run(r.id, id);
    const { changes } = db.prepare("INSERT INTO mail_queue (campaign_id, subscriber_id) SELECT ?, id FROM subscribers WHERE status = 'active'").run(id);
    db.prepare('UPDATE mail_campaigns SET total = ? WHERE id = ?').run(changes, id);
    if (!changes) db.prepare("UPDATE mail_campaigns SET status = 'done', finished_at = datetime('now') WHERE id = ?").run(id);
    return id;
  })();
}

export function stopCampaign(id) {
  const db = getDb();
  return db.transaction(() => {
    const { changes } = db.prepare("UPDATE mail_campaigns SET status = 'stopped', finished_at = datetime('now') WHERE id = ? AND status = 'sending'").run(id);
    db.prepare('DELETE FROM mail_queue WHERE campaign_id = ?').run(id);
    return changes > 0;
  })();
}

export const listCampaigns = (limit = 20) => getDb().prepare(`
  SELECT c.id, c.subject, c.status, c.total, c.sent, c.failed, c.last_error lastError, c.auto, c.created_by createdBy,
    c.created_at createdAt, c.finished_at finishedAt,
    (SELECT COUNT(*) FROM mail_queue q WHERE q.campaign_id = c.id) waiting
  FROM mail_campaigns c ORDER BY c.id DESC LIMIT ?
`).all(limit).map((c) => ({ ...c, auto: Boolean(c.auto) }));

/** Avtomatik rejim: yoqilgandan keyin chop etilgan yangiliklar bitta xatga jamlanadi */
function autoCampaign(cfg) {
  if (!cfg.auto_send || !cfg.auto_since) return;
  const db = getDb();
  const ids = db.prepare(`
    SELECT id FROM news WHERE status = 'published' AND created_at >= ? AND date >= substr(?, 1, 10)
      AND id NOT IN (SELECT news_id FROM newsletter_sent)
    ORDER BY date DESC, id DESC LIMIT ?
  `).all(cfg.auto_since, cfg.auto_since, AUTO_BATCH).map((r) => r.id);
  if (!ids.length) return;
  // Muharrir xatoni tuzatib ulgurishi uchun: eng yangi yozuv chop etilganiga 5 daqiqa bo'lsin
  const fresh = db.prepare(`SELECT 1 FROM news WHERE id IN (${ids.map(() => '?').join(',')}) AND updated_at > datetime('now', '-5 minutes')`).get(...ids);
  if (!fresh) createCampaign(ids, { auto: true });
}

function cleanup() {
  const db = getDb();
  db.prepare(`DELETE FROM subscribers WHERE status = 'pending' AND created_at < datetime('now', '-${PENDING_TTL_DAYS} days')`).run();
  // Navbati tugagan kampaniyalar yakunlanadi
  db.prepare(`UPDATE mail_campaigns SET status = 'done', finished_at = datetime('now')
    WHERE status = 'sending' AND NOT EXISTS (SELECT 1 FROM mail_queue q WHERE q.campaign_id = mail_campaigns.id)`).run();
}

/* ---------- Fondagi yuboruvchi ---------- */
const state = (globalThis.__oakNewsletter ??= { timer: null, busy: false, lastHousekeeping: 0 });

function schedule(ms) {
  clearTimeout(state.timer);
  state.timer = setTimeout(tick, ms);
  state.timer.unref?.();
}

async function sendOne(cfg, now) {
  const db = getDb();
  const job = db.prepare(`
    SELECT q.campaign_id, q.subscriber_id, q.attempts, c.subject, c.items, s.email, s.token, s.lang, s.status sstatus
    FROM mail_queue q JOIN mail_campaigns c ON c.id = q.campaign_id JOIN subscribers s ON s.id = q.subscriber_id
    WHERE q.next_at <= ? AND c.status = 'sending' ORDER BY q.campaign_id, q.subscriber_id LIMIT 1
  `).get(now);
  if (!job) return false;
  const remove = db.prepare('DELETE FROM mail_queue WHERE campaign_id = ? AND subscriber_id = ?');
  // Navbatdagi oxirgi xat ketgach yuborish darhol "tugadi" bo'ladi
  const drop = (campaignId, subscriberId) => {
    remove.run(campaignId, subscriberId);
    db.prepare(`UPDATE mail_campaigns SET status = 'done', finished_at = datetime('now')
      WHERE id = ? AND status = 'sending' AND NOT EXISTS (SELECT 1 FROM mail_queue WHERE campaign_id = ?)`).run(campaignId, campaignId);
  };
  if (job.sstatus !== 'active') { drop(job.campaign_id, job.subscriber_id); return true; }

  try {
    await sendMail({ to: job.email, ...newsEmail({ lang: job.lang, token: job.token, subject: job.subject, items: parse(job.items, []) }) }, cfg);
    db.transaction(() => {
      drop(job.campaign_id, job.subscriber_id);
      db.prepare('UPDATE mail_campaigns SET sent = sent + 1 WHERE id = ?').run(job.campaign_id);
    })();
    if (cfg.last_error) db.prepare('UPDATE mail_config SET last_error = NULL WHERE id = 1').run();
  } catch (err) {
    const text = mailErrorText(err);
    const attempts = job.attempts + 1;
    db.transaction(() => {
      if (isPermanent(err) || attempts >= MAX_ATTEMPTS) {
        drop(job.campaign_id, job.subscriber_id);
        db.prepare('UPDATE mail_campaigns SET failed = failed + 1, last_error = ? WHERE id = ?').run(text, job.campaign_id);
      } else {
        db.prepare('UPDATE mail_queue SET attempts = ?, next_at = ? WHERE campaign_id = ? AND subscriber_id = ?')
          .run(attempts, now + RETRY_MS * attempts, job.campaign_id, job.subscriber_id);
        db.prepare('UPDATE mail_campaigns SET last_error = ? WHERE id = ?').run(text, job.campaign_id);
      }
      // Ulanish yoki login xatosi butun yuborishga tegishli: panelda ko'rinsin
      if (!isPermanent(err)) db.prepare('UPDATE mail_config SET last_error = ? WHERE id = 1').run(text);
    })();
    // Server javob bermayotgan bo'lsa, navbatdagi manzillarga darhol urinilmaydi
    if (!isPermanent(err)) return 'backoff';
  }
  return true;
}

async function tick() {
  if (state.busy) return;
  state.busy = true;
  let next = IDLE_MS;
  try {
    const cfg = mailRow();
    const now = Date.now();
    if (now - state.lastHousekeeping > 60000) {
      state.lastHousekeeping = now;
      cleanup();
      if (cfg.enabled && isConfigured(cfg) && siteUrl()) autoCampaign(cfg);
    }
    if (cfg.enabled && isConfigured(cfg) && siteUrl()) {
      const r = await sendOne(cfg, now);
      if (r === 'backoff') next = 60000;
      else if (r) next = Math.max(500, Math.round(60000 / Math.max(1, cfg.per_minute)));
    }
  } catch (err) {
    console.error('[newsletter]', err);
    next = 60000;
  } finally {
    state.busy = false;
    schedule(next);
  }
}

/** Server ishga tushganda va sozlama yoki navbat o'zgarganda chaqiriladi */
export function startNewsletter({ soon = false } = {}) {
  if (soon) state.lastHousekeeping = 0;
  if (!state.timer || soon) schedule(soon ? 300 : 3000);
}
