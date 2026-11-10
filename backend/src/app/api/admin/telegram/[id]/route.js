import { audit } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, fail, readJson, str } from '@/lib/http';
import { getMe, isRunning, restartBot, syncBots, TelegramError } from '@/lib/telegram';
import { BOT_FEATURES, BOT_TOKEN, CHAT_ID, normalizeFeatures } from '@/lib/telegram-features';
import { getBotRow, publicBot, sealToken, tokenHash } from '@/lib/telegram-store';

const MAX_ADMINS = 50;
const find = (id) => getBotRow(Number(id)) ?? fail(404, 'Bot topilmadi');

/**
 * Qisman yangilash: { active?, features?, admins?: [{ chatId, name }], token? }
 * admins — to'liq ro'yxat (almashtiriladi)
 */
export const PATCH = adminRoute('settings', async ({ req, user, params }) => {
  const row = find(params.id);
  const body = await readJson(req, 64 * 1024);
  const db = getDb();
  const changes = [];
  let restart = false;

  const update = db.transaction(() => {
    if (typeof body.active === 'boolean' && Boolean(row.active) !== body.active) {
      db.prepare("UPDATE telegram_bots SET active = ?, last_error = NULL, updated_at = datetime('now') WHERE id = ?").run(body.active ? 1 : 0, row.id);
      changes.push(body.active ? 'yoqildi' : 'töxtatildi');
    }
    if (body.features && typeof body.features === 'object') {
      const next = normalizeFeatures({ ...normalizeFeatures(JSON.parse(row.features || '{}')), ...body.features });
      db.prepare("UPDATE telegram_bots SET features = ?, updated_at = datetime('now') WHERE id = ?").run(JSON.stringify(next), row.id);
      const on = BOT_FEATURES.filter((f) => next[f.key]).map((f) => f.label);
      changes.push(`funksiyalar: ${on.length ? on.join(', ') : 'hammasi öçiq'}`);
    }
    if (Array.isArray(body.admins)) {
      if (body.admins.length > MAX_ADMINS) fail(400, `Köpi bilan ${MAX_ADMINS} ta admin`);
      const seen = new Set();
      const admins = body.admins.map((a, i) => {
        const chatId = str(String(a?.chatId ?? ''), 25);
        if (!CHAT_ID.test(chatId)) fail(400, `${i + 1}-admin ID si notöğri: faqat raqam (masalan 123456789)`, { [`admin${i}`]: true });
        if (seen.has(chatId)) fail(400, `ID ${chatId} ikki marta kiritilgan`);
        seen.add(chatId);
        return { chatId, name: str(a?.name, 80) };
      });
      db.prepare('DELETE FROM telegram_admins WHERE bot_id = ?').run(row.id);
      const ins = db.prepare('INSERT INTO telegram_admins (bot_id, chat_id, name) VALUES (?, ?, ?)');
      admins.forEach((a) => ins.run(row.id, a.chatId, a.name));
      db.prepare("UPDATE telegram_bots SET updated_at = datetime('now') WHERE id = ?").run(row.id);
      changes.push(`adminlar: ${admins.length} ta`);
    }
  });

  // Token almashtirish: shu botning yangi tokeni bo'lishi shart (BotFather → Revoke)
  if (body.token !== undefined) {
    const token = str(body.token, 100);
    if (!BOT_TOKEN.test(token)) fail(400, 'Token notöğri körinişda', { token: true });
    let me;
    try {
      me = await getMe(token);
    } catch (err) {
      if (err instanceof TelegramError && (err.code === 401 || err.code === 404)) fail(400, 'Telegram bu tokenni tanimadi', { token: true });
      fail(502, 'Telegram serveriga ulanib bölmadi');
    }
    if (String(me.id) !== row.bot_user_id) fail(400, `Bu token boşqa botniki (@${me.username}). Yangi bot uçun “Bot qöşiş”dan foydalaning.`, { token: true });
    let sealed;
    try { sealed = sealToken(token); } catch (err) { fail(500, err.message); }
    const clash = db.prepare('SELECT id FROM telegram_bots WHERE token_hash = ? AND id != ?').get(tokenHash(token), row.id);
    if (clash) fail(409, 'Bu token boşqa yozuvda işlatilgan', { token: true });
    db.prepare("UPDATE telegram_bots SET token_sealed = ?, token_hash = ?, token_hint = ?, username = ?, name = ?, last_error = NULL, updated_at = datetime('now') WHERE id = ?")
      .run(sealed, tokenHash(token), token.slice(-4), me.username, me.first_name ?? me.username, row.id);
    changes.push('token almashtirildi');
    restart = true;
  }

  update();
  if (changes.length) audit(user, 'update', 'telegram_bot', row.id, `@${row.username}: ${changes.join('; ')}`.slice(0, 300));
  if (restart) restartBot(row.id);
  else syncBots();
  const bot = publicBot(getBotRow(row.id));
  return { bot: { ...bot, running: isRunning(row.id) } };
});

export const DELETE = adminRoute('settings', async ({ user, params }) => {
  const row = find(params.id);
  getDb().prepare('DELETE FROM telegram_bots WHERE id = ?').run(row.id);
  audit(user, 'delete', 'telegram_bot', row.id, `@${row.username} öçirildi`);
  syncBots();
  return { ok: true };
});
