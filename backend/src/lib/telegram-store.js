// Telegram botlar va ularning adminlari bazada. Token TOTP kaliti bilan shifrlanadi: baza nusxasi sizsa ham bot boshqaruvi olinmasin.
import { createHash } from 'node:crypto';
import { getDb } from './db.js';
import { openSecret, sealSecret } from './totp.js';
import { normalizeFeatures } from './telegram-features.js';

export const tokenHash = (token) => createHash('sha256').update(token).digest('hex');
export function sealToken(token) {
  try {
    return sealSecret(Buffer.from(token, 'utf8'));
  } catch {
    throw Object.assign(new Error('Serverda TOTP_KEY sozlanmagan (kamida 32 belgi): tokenni şifrlab saqlab bölmaydi. .env.example ga qarang.'), { status: 500 });
  }
}
export const openToken = (sealed) => openSecret(sealed).toString('utf8');

function parseFeatures(raw) {
  try { return normalizeFeatures(JSON.parse(raw)); } catch { return normalizeFeatures(null); }
}

export const botAdmins = (botId) => getDb().prepare('SELECT chat_id AS chatId, name, created_at AS createdAt FROM telegram_admins WHERE bot_id = ? ORDER BY created_at').all(botId);

/** Panel uchun: tokenning o'zi hech qachon qaytarilmaydi */
export function publicBot(row) {
  return {
    id: row.id,
    username: row.username,
    name: row.name,
    tokenHint: row.token_hint,
    active: Boolean(row.active),
    features: parseFeatures(row.features),
    lastError: row.last_error,
    lastSeenAt: row.last_seen_at,
    createdBy: row.created_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    admins: botAdmins(row.id),
  };
}

export const listBots = () => getDb().prepare('SELECT * FROM telegram_bots ORDER BY id').all().map(publicBot);

export const getBotRow = (id) => getDb().prepare('SELECT * FROM telegram_bots WHERE id = ?').get(id) ?? null;

/** Ish jarayoni uchun: token ochilgan, funksiyalar va adminlar bilan */
export function loadBot(id) {
  const row = getBotRow(id);
  if (!row) return null;
  return { ...publicBot(row), token: openToken(row.token_sealed) };
}

/** Berilgan funksiya yoqilgan faol botlar (bildirishnomalar uchun) */
export function botsWith(feature) {
  return getDb().prepare('SELECT * FROM telegram_bots WHERE active = 1').all()
    .map((row) => ({ row, features: parseFeatures(row.features) }))
    .filter(({ features }) => features[feature])
    .map(({ row }) => {
      try {
        return { ...publicBot(row), token: openToken(row.token_sealed) };
      } catch {
        return null; // Kalit almashgan: token ochilmaydi, xato bot holatida ko'rinadi
      }
    })
    .filter(Boolean);
}

export function setBotError(id, message) {
  getDb().prepare('UPDATE telegram_bots SET last_error = ? WHERE id = ? AND COALESCE(last_error, \'\') != COALESCE(?, \'\')')
    .run(message ? String(message).slice(0, 300) : null, id, message ?? null);
}

/** Bot ishlab turganini belgilash: daqiqada ko'pi bilan bir marta yoziladi */
export function markBotSeen(id) {
  getDb().prepare(`UPDATE telegram_bots SET last_seen_at = datetime('now'), last_error = NULL
    WHERE id = ? AND (last_seen_at IS NULL OR last_seen_at < datetime('now', '-1 minute') OR last_error IS NOT NULL)`).run(id);
}

export const isBotAdmin = (botId, ...ids) => ids.filter(Boolean).some((id) => getDb()
  .prepare('SELECT 1 FROM telegram_admins WHERE bot_id = ? AND chat_id = ?').get(botId, String(id)));

export const adminName = (botId, id) => getDb()
  .prepare('SELECT name FROM telegram_admins WHERE bot_id = ? AND chat_id = ?').get(botId, String(id))?.name ?? '';
