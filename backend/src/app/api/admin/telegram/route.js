import { audit } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, durableLimited, fail, readJson, str } from '@/lib/http';
import { getMe, isRunning, syncBots, TelegramError } from '@/lib/telegram';
import { BOT_TOKEN, CHAT_ID, defaultFeatures } from '@/lib/telegram-features';
import { getBotRow, listBots, publicBot, sealToken, tokenHash } from '@/lib/telegram-store';

const withRuntime = (bot) => ({ ...bot, running: isRunning(bot.id) });

export const GET = adminRoute('settings', async () => {
  syncBots();
  return { bots: listBots().map(withRuntime) };
});

/** Token tekshiriladi (getMe), shifrlab saqlanadi va bot darhol ishga tushadi */
export const POST = adminRoute('settings', async ({ req, user }) => {
  if (durableLimited(`tg-add:${user.id}`, 20, 3600000)) fail(429, 'Juda köp uriniş. Birozdan keyin qayta urinib köring.');
  const body = await readJson(req, 16 * 1024);
  const token = str(body.token, 100);
  if (!BOT_TOKEN.test(token)) fail(400, 'Token notöğri körinişda. BotFather bergan tokenni töliq nusxalang: 123456789:AA…', { token: true });
  const adminId = str(String(body.adminId ?? ''), 25);
  if (adminId && !CHAT_ID.test(adminId)) fail(400, 'Admin ID faqat raqamlardan iborat bölişi kerak', { adminId: true });

  const db = getDb();
  if (db.prepare('SELECT 1 FROM telegram_bots WHERE token_hash = ?').get(tokenHash(token))) fail(409, 'Bu bot allaqaçon qöşilgan', { token: true });

  let me;
  try {
    me = await getMe(token);
  } catch (err) {
    if (err instanceof TelegramError && (err.code === 401 || err.code === 404)) fail(400, 'Telegram bu tokenni tanimadi. BotFather’dagi tokenni tekşiring.', { token: true });
    fail(502, 'Telegram serveriga ulanib bölmadi. Server internetga çiqa olişini tekşiring.');
  }
  // Bitta bot Telegram tomonida boshqa token bilan qayta qo'shilmasin (token yangilansa — eskisini almashtiring)
  if (db.prepare('SELECT 1 FROM telegram_bots WHERE bot_user_id = ?').get(String(me.id))) {
    fail(409, `@${me.username} allaqaçon qöşilgan. Tokenni yangilaş uçun uning kartasidagi “Tokenni almaştiriş”dan foydalaning.`, { token: true });
  }

  let sealed;
  try { sealed = sealToken(token); } catch (err) { fail(500, err.message); }
  const id = db.transaction(() => {
    const { lastInsertRowid } = db.prepare(`INSERT INTO telegram_bots (token_sealed, token_hash, token_hint, bot_user_id, username, name, features, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(sealed, tokenHash(token), token.slice(-4), String(me.id), me.username, me.first_name ?? me.username, JSON.stringify(defaultFeatures()), user.name);
    if (adminId) db.prepare('INSERT INTO telegram_admins (bot_id, chat_id, name) VALUES (?, ?, ?)').run(lastInsertRowid, adminId, str(body.adminName, 80));
    return Number(lastInsertRowid);
  })();
  audit(user, 'create', 'telegram_bot', id, `@${me.username} qöşildi`);
  syncBots();
  return { bot: withRuntime(publicBot(getBotRow(id))) };
});
