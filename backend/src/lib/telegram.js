// Telegram bot: long polling (ochiq HTTPS manzil talab qilinmaydi), faqat adminlarga bo'ysunadi.
// Bot server ishga tushganda (src/instrumentation.js) va panelda token saqlanganda ishga tushadi.
// TELEGRAM_BOTS=0 — shu serverda botlar ishlamaydi (masalan, bir nechta nusxa ishlaganda faqat bittasida yoqing).
import { audit } from './audit.js';
import { getDb } from './db.js';
import { gscConfigured, loadSearchStats } from './gsc.js';
import { limited } from './http.js';
import { addDays, CAT_SQL, refLabel, refTitle } from './stats.js';
import { botsWith, getBotRow, isBotAdmin, adminName, loadBot, markBotSeen, openToken, setBotError } from './telegram-store.js';
import { normalizeFeatures } from './telegram-features.js';
import { tashkentDay } from './views.js';

// TELEGRAM_API_URL — o'z Bot API serveri yoki proksi (masalan, api.telegram.org to'silgan tarmoqda)
const API = (process.env.TELEGRAM_API_URL || 'https://api.telegram.org').replace(/\/+$/, '');
const POLL_SECONDS = 25;
const CALL_TIMEOUT = 15000;
const MAX_TEXT = 4000;

const state = (globalThis.__oakTelegram ??= { runners: new Map(), ticker: null });

export class TelegramError extends Error {
  constructor(message, code) {
    super(message);
    this.code = code;
  }
}

const disabled = () => process.env.TELEGRAM_BOTS === '0' || process.env.NEXT_PHASE === 'phase-production-build';

/* ---------- Telegram Bot API ---------- */
export async function tg(token, method, params = {}, signal) {
  let res;
  try {
    res = await fetch(`${API}/bot${token}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: signal ?? AbortSignal.timeout(CALL_TIMEOUT),
      cache: 'no-store',
    });
  } catch (err) {
    if (err?.name === 'AbortError' && signal?.aborted) throw err;
    throw new TelegramError('Telegram serveriga ulanib bölmadi', 0);
  }
  const data = await res.json().catch(() => null);
  if (!data?.ok) throw new TelegramError(data?.description || `Telegram ${res.status}`, data?.error_code ?? res.status);
  return data.result;
}

/** Tokenni tekshiradi va bot ma'lumotini qaytaradi */
export const getMe = (token) => tg(token, 'getMe');

/* ---------- Matn yordamchilari ---------- */
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const n = (v) => Math.round(v ?? 0).toLocaleString('ru-RU');
const cut = (s, max) => (String(s ?? '').length > max ? `${String(s).slice(0, max - 1)}…` : String(s ?? ''));
const ddmm = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}`;

/** Bazadagi UTC vaqt (YYYY-MM-DD HH:MM:SS) → Toshkent vaqti */
function tashkentTime(v) {
  const d = new Date(Date.parse(`${String(v).replace(' ', 'T')}Z`) + 5 * 3600000);
  if (Number.isNaN(d.getTime())) return '';
  const iso = d.toISOString();
  return `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)} ${iso.slice(11, 16)}`;
}

function trend(cur, prev) {
  if (!prev) return cur ? ' 🆕' : '';
  const p = Math.round(((cur - prev) / prev) * 100);
  if (!p) return ' (0%)';
  return p > 0 ? ` (▲${p}%)` : ` (▼${Math.abs(p)}%)`;
}

const KIND_LABEL = { contact: 'Onlayn murojaat', corruption: 'Korrupsiya haqida xabar', chat: 'Chat orqali murojaat' };
const STATUS_LABEL = { new: '🆕 Yangi', in_progress: '⏳ Körib çiqilmoqda', done: '✅ Yakunlangan', rejected: '❌ Rad etilgan' };
const PERSON_LABEL = { jismoniy: 'Jismoniy şaxs', yuridik: 'Yuridik şaxs' };

const adminUrl = (path = '') => {
  const base = String(process.env.ADMIN_URL ?? '').replace(/\/+$/, '');
  return /^https:\/\//.test(base) ? `${base}/admin${path}` : null;
};

/* ---------- Ma'lumotlar (faqat haqiqiy, demo raqamlarsiz) ---------- */
function viewsSum(db, from, to) {
  return db.prepare('SELECT COALESCE(SUM(n), 0) c FROM views WHERE day >= ? AND day <= ?').get(from, to).c;
}

function topViewed(db, from, to, limit) {
  return db.prepare(`SELECT v.kind, v.ref, SUM(v.n) c, n.title, n.type FROM views v
    LEFT JOIN news n ON v.kind = 'news' AND n.public_id = v.ref
    WHERE v.day >= ? AND v.day <= ? GROUP BY v.kind, v.ref ORDER BY c DESC LIMIT ?`).all(from, to, limit)
    .map((r) => ({ title: refTitle(r.kind, r.ref, r.title), label: refLabel(r.kind, r.type), count: r.c }));
}

function appealCounts(db, today) {
  const status = Object.fromEntries(db.prepare('SELECT status, COUNT(*) c FROM appeals GROUP BY status').all().map((r) => [r.status, r.c]));
  const came = (from, to) => db.prepare("SELECT COUNT(*) c FROM appeals WHERE date(created_at, '+5 hours') BETWEEN ? AND ?").get(from, to).c;
  return {
    status,
    today: came(today, today),
    week: came(addDays(today, -6), today),
    closedWeek: db.prepare("SELECT COUNT(*) c FROM appeals WHERE status IN ('done','rejected') AND date(updated_at, '+5 hours') >= ?").get(addDays(today, -6)).c,
  };
}

function statsText() {
  const db = getDb();
  const today = tashkentDay();
  const w = viewsSum(db, addDays(today, -6), today);
  const pw = viewsSum(db, addDays(today, -13), addDays(today, -7));
  const m = viewsSum(db, addDays(today, -29), today);
  const cats = db.prepare(`SELECT ${CAT_SQL} k, SUM(v.n) c FROM views v LEFT JOIN news n ON v.kind = 'news' AND n.public_id = v.ref
    WHERE v.day >= ? AND v.day <= ? GROUP BY k`).all(addDays(today, -6), today);
  const cat = (id) => cats.find((r) => r.k === id)?.c ?? 0;
  const top = topViewed(db, addDays(today, -6), today, 5);
  const a = appealCounts(db, today);
  const content = db.prepare("SELECT type, COUNT(*) c FROM news WHERE status = 'published' GROUP BY type").all();
  const cnt = (t) => content.find((r) => r.type === t)?.c ?? 0;

  const lines = [
    `📊 <b>Sayt statistikasi</b> · ${ddmm(today)}.${today.slice(0, 4)}`,
    '',
    '👁 <b>Körişlar</b>',
    `• Bugun: <b>${n(viewsSum(db, today, today))}</b>`,
    `• Keça: ${n(viewsSum(db, addDays(today, -1), addDays(today, -1)))}`,
    `• 7 kun: <b>${n(w)}</b>${trend(w, pw)}`,
    `• 30 kun: ${n(m)}`,
    `  └ Yangilik va materiallar ${n(cat('yangilik'))} · E’lonlar ${n(cat('elon'))} · Himoya ${n(cat('himoya'))}`,
    '',
    '🔥 <b>Eng köp öqilgan (7 kun)</b>',
    ...(top.length ? top.map((t, i) => `${i + 1}. ${esc(cut(t.title, 70))} — <b>${n(t.count)}</b>`) : ['Hali körişlar yöq']),
    '',
    '📨 <b>Murojaatlar</b>',
    `• Yangi: <b>${n(a.status.new)}</b> · Körib çiqilmoqda: <b>${n(a.status.in_progress)}</b>`,
    `• Bugun kelgan: ${n(a.today)} · 7 kunda: ${n(a.week)}`,
    `• 7 kunda yopilgan: ${n(a.closedWeek)}`,
    '',
    `📰 Saytda: ${n(cnt('yangilik'))} yangilik, ${n(cnt('elon'))} e’lon`,
  ];
  return lines.join('\n');
}

async function searchText() {
  if (!gscConfigured()) {
    return '🔍 <b>Qidiruv sörovlari</b>\n\nGoogle Search Console hali ulanmagan. Serverdagi <code>.env.local</code> ga <code>GSC_SITE_URL</code> va <code>GSC_CREDENTIALS</code> ni yozing.';
  }
  let s;
  try {
    s = await loadSearchStats();
  } catch (err) {
    return `🔍 <b>Qidiruv sörovlari</b>\n\n⚠️ Google’dan ma’lumot olib bölmadi: ${esc(err.message)}`;
  }
  if (!s) return '🔍 Ma’lumot yöq';
  const lines = [
    '🔍 <b>Google qidiruvi</b>',
    `<i>${ddmm(s.range.start)} – ${ddmm(s.range.end)} (28 kun)</i>`,
    '',
    `🖱 Bosişlar: <b>${n(s.totals.clicks)}</b>${trend(s.totals.clicks, s.previous.clicks)}`,
    `👀 Körsatilişlar: <b>${n(s.totals.impressions)}</b>${trend(s.totals.impressions, s.previous.impressions)}`,
    '',
    '<b>Top sörovlar</b> (bosiş / körsatiliş / örin)',
    ...(s.queries.length
      ? s.queries.slice(0, 10).map((q, i) => `${i + 1}. ${esc(cut(q.query, 50))} — ${n(q.clicks)} / ${n(q.impressions)} / ${q.position.toFixed(1)}`)
      : ['Sörovlar yöq']),
  ];
  return lines.join('\n');
}

function appealText(a, { full = true } = {}) {
  const lines = [
    `📨 <b>${KIND_LABEL[a.kind] ?? 'Murojaat'} #${a.id}</b>`,
    `${STATUS_LABEL[a.status] ?? a.status} · ${tashkentTime(a.created_at)}`,
    '',
    `👤 <b>${esc(a.name)}</b>${a.person_type ? ` (${PERSON_LABEL[a.person_type] ?? esc(a.person_type)})` : ''}`,
    a.email && `✉️ ${esc(a.email)}`,
    a.phone && `📞 ${esc(a.phone)}`,
    a.address && `📍 ${esc(a.address)}`,
    a.subject && `\n📌 <b>${esc(a.subject)}</b>`,
    '',
    esc(cut(a.message, full ? 2800 : 600)),
    a.note && `\n📝 <i>Izoh: ${esc(cut(a.note, 400))}</i>`,
  ];
  return lines.filter((l) => l !== null && l !== undefined && l !== false).join('\n');
}

/* ---------- Klaviaturalar ---------- */
const btn = (text, data) => ({ text, callback_data: data });

function menuKeyboard(features) {
  const rows = [];
  const first = [features.stats && btn('📊 Statistika', 'stats'), features.search && btn('🔍 Qidiruvlar', 'search')].filter(Boolean);
  if (first.length) rows.push(first);
  if (features.appeals) rows.push([btn('📨 Murojaatlar', 'appeals')]);
  rows.push([btn('⚙️ Bot holati', 'status')]);
  const url = adminUrl();
  if (url) rows.push([{ text: '🌐 Panelni oçiş', url }]);
  return { inline_keyboard: rows };
}

const back = (extra = []) => ({ inline_keyboard: [...extra, [btn('⬅️ Menyu', 'menu')]] });

function appealKeyboard(a, withBack = true) {
  const set = (status, label) => (a.status === status ? null : btn(label, `st:${a.id}:${status}`));
  const rows = [[set('in_progress', '⏳ Jarayonda'), set('done', '✅ Bajarildi'), set('rejected', '❌ Rad')].filter(Boolean)];
  const url = adminUrl('/murojaatlar');
  if (url) rows.push([{ text: '🌐 Panelda oçiş', url }]);
  if (withBack) rows.push([btn('📨 Röyxat', 'appeals'), btn('⬅️ Menyu', 'menu')]);
  return { inline_keyboard: rows.filter((r) => r.length) };
}

/* ---------- Ekranlar ---------- */
function menuScreen(bot, who) {
  const enabled = ['stats', 'search', 'appeals'].filter((k) => bot.features[k]);
  return {
    text: [
      `👋 Assalomu alaykum${who ? `, <b>${esc(who)}</b>` : ''}!`,
      '',
      '<b>OAK boşqaruv paneli</b> boti. Kerakli bölimni tanlang:',
      !enabled.length && '\n<i>Buyruqlar panelda öçirilgan. Bildirişnomalar işlaşda davom etadi.</i>',
    ].filter((l) => l !== false).join('\n'),
    reply_markup: menuKeyboard(bot.features),
  };
}

function appealsScreen() {
  const db = getDb();
  const rows = db.prepare(`SELECT id, kind, status, name, subject, created_at FROM appeals
    WHERE status IN ('new','in_progress') ORDER BY (status = 'new') DESC, id DESC LIMIT 8`).all();
  const pending = db.prepare("SELECT status, COUNT(*) c FROM appeals WHERE status IN ('new','in_progress') GROUP BY status").all();
  const c = (s) => pending.find((r) => r.status === s)?.c ?? 0;
  const text = [
    '📨 <b>Kutilayotgan murojaatlar</b>',
    `🆕 Yangi: <b>${c('new')}</b> · ⏳ Körib çiqilmoqda: <b>${c('in_progress')}</b>`,
    '',
    rows.length ? 'Oçiş uçun tanlang:' : '✨ Barça murojaatlar körib çiqilgan.',
  ].join('\n');
  const list = rows.map((r) => [btn(`${r.status === 'new' ? '🆕' : '⏳'} #${r.id} · ${cut(r.subject || r.name, 34)}`, `ap:${r.id}`)]);
  return { text, reply_markup: back([...list, [btn('🔄 Yangilaş', 'appeals')]]) };
}

function statusScreen(bot) {
  const runner = state.runners.get(bot.id);
  const on = Object.entries(bot.features).filter(([, v]) => v).length;
  return {
    text: [
      '⚙️ <b>Bot holati</b>',
      '',
      `🤖 @${esc(bot.username)}`,
      `${runner ? '🟢 Işlamoqda' : '🔴 Töxtagan'}`,
      `👥 Adminlar: ${bot.admins.length}`,
      `🧩 Yoqilgan funksiyalar: ${on}`,
      '',
      '<i>Funksiyalar va adminlar panelda: Sayt sozlamalari → Telegram bot</i>',
    ].join('\n'),
    reply_markup: back(),
  };
}

/* ---------- Yangilanishlarni qayta ishlash ---------- */
async function reply(token, chatId, screen, editMessageId) {
  const params = { chat_id: chatId, text: cut(screen.text, MAX_TEXT), parse_mode: 'HTML', link_preview_options: { is_disabled: true }, reply_markup: screen.reply_markup };
  if (editMessageId) {
    try {
      return await tg(token, 'editMessageText', { ...params, message_id: editMessageId });
    } catch (err) {
      if (/not modified/i.test(err.message)) return null;
      // Eski xabarni tahrirlab bo'lmasa — yangisini yuboramiz
    }
  }
  return tg(token, 'sendMessage', params);
}

const disabledScreen = { text: '🚫 Bu funksiya panelda öçirilgan.', reply_markup: back() };

async function screenFor(bot, action, who) {
  if (action === 'menu') return menuScreen(bot, who);
  if (action === 'status') return statusScreen(bot);
  if (action === 'stats') return bot.features.stats ? { text: statsText(), reply_markup: back([[btn('🔄 Yangilaş', 'stats')]]) } : disabledScreen;
  if (action === 'search') return bot.features.search ? { text: await searchText(), reply_markup: back([[btn('🔄 Yangilaş', 'search')]]) } : disabledScreen;
  if (action === 'appeals') return bot.features.appeals ? appealsScreen() : disabledScreen;
  return null;
}

const COMMANDS = {
  '/start': 'menu', '/admin': 'menu', '/menu': 'menu', '/stat': 'stats', '/statistika': 'stats',
  '/qidiruv': 'search', '/murojaatlar': 'appeals', '/holat': 'status',
};

async function handleMessage(bot, msg) {
  const chatId = msg.chat.id;
  const fromId = msg.from?.id;
  const command = String(msg.text ?? '').trim().split(/\s+/)[0].replace(/@\w+$/, '').toLowerCase();

  // ID hammaga ko'rsatiladi: admin qo'shish uchun kerak
  if (command === '/id') {
    return reply(bot.token, chatId, { text: `🆔 Sizning ID: <code>${fromId}</code>${msg.chat.type !== 'private' ? `\n💬 Chat ID: <code>${chatId}</code>` : ''}` });
  }
  if (!isBotAdmin(bot.id, fromId, chatId)) {
    if (limited(`tg-deny:${bot.id}:${chatId}`, 2, 3600000)) return null;
    return reply(bot.token, chatId, {
      text: `⛔ Bu bot faqat OAK administratorlari uçun.\n\nSizning ID: <code>${fromId}</code>\nAdmin bölsangiz, şu raqamni panelda “Telegram bot” sozlamasiga qöşing.`,
    });
  }
  const action = COMMANDS[command] ?? (msg.chat.type === 'private' ? 'menu' : null);
  if (!action) return null;
  const who = adminName(bot.id, fromId) || msg.from?.first_name || '';
  return reply(bot.token, chatId, await screenFor(bot, action, who));
}

async function setAppealStatus(bot, from, id, status) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM appeals WHERE id = ?').get(id);
  if (!row) return { error: 'Murojaat topilmadi' };
  if (row.status !== status) {
    db.prepare("UPDATE appeals SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, id);
    const who = adminName(bot.id, from.id) || [from.first_name, from.last_name].filter(Boolean).join(' ') || String(from.id);
    audit({ name: `Telegram: ${who}` }, 'update', 'appeal', id, `Holat: ${row.status} → ${status} (bot orqali)`);
  }
  return { row: db.prepare('SELECT * FROM appeals WHERE id = ?').get(id) };
}

async function handleCallback(bot, cq) {
  const chatId = cq.message?.chat?.id;
  const messageId = cq.message?.message_id;
  const answer = (text) => tg(bot.token, 'answerCallbackQuery', { callback_query_id: cq.id, text, show_alert: false }).catch(() => {});
  if (!isBotAdmin(bot.id, cq.from.id, chatId)) return answer('⛔ Ruxsat yöq');
  if (!chatId) return answer();
  const data = String(cq.data ?? '');

  const open = data.match(/^ap:(\d{1,9})$/);
  if (open) {
    if (!bot.features.appeals) return Promise.all([answer('Öçirilgan'), reply(bot.token, chatId, disabledScreen, messageId)]);
    const row = getDb().prepare('SELECT * FROM appeals WHERE id = ?').get(Number(open[1]));
    await answer();
    return reply(bot.token, chatId, row ? { text: appealText(row), reply_markup: appealKeyboard(row) } : { text: 'Murojaat topilmadi', reply_markup: back() }, messageId);
  }

  const st = data.match(/^st:(\d{1,9}):(in_progress|done|rejected)$/);
  if (st) {
    if (!bot.features.appeals) return answer('🚫 Murojaatlar bilan işlaş öçirilgan');
    const { row, error } = await setAppealStatus(bot, cq.from, Number(st[1]), st[2]);
    if (error) return answer(error);
    await answer(`${STATUS_LABEL[row.status]}`);
    // Bildirishnoma xabarida "Ro'yxat" tugmasi bo'lmaydi: u alohida xabar sifatida qoladi
    const fromList = cq.message?.reply_markup?.inline_keyboard?.some((r) => r.some((b) => b.callback_data === 'appeals'));
    return reply(bot.token, chatId, { text: appealText(row, { full: fromList }), reply_markup: appealKeyboard(row, fromList) }, messageId);
  }

  const screen = await screenFor(bot, data, adminName(bot.id, cq.from.id) || cq.from.first_name);
  await answer();
  return screen ? reply(bot.token, chatId, screen, messageId) : null;
}

async function handleUpdate(botId, update) {
  // Har yangilanishda bazadan o'qiladi: paneldagi o'zgarish darhol kuchga kiradi
  const bot = loadBot(botId);
  if (!bot?.active) return;
  if (update.message) await handleMessage(bot, update.message);
  else if (update.callback_query) await handleCallback(bot, update.callback_query);
}

/* ---------- Polling ---------- */
const sleep = (ms, signal) => new Promise((resolve) => {
  const t = setTimeout(resolve, ms);
  signal?.addEventListener('abort', () => { clearTimeout(t); resolve(); }, { once: true });
});

const BOT_COMMANDS = [
  { command: 'admin', description: 'Boşqaruv menyusi' },
  { command: 'stat', description: 'Sayt statistikasi' },
  { command: 'qidiruv', description: 'Google qidiruv sörovlari' },
  { command: 'murojaatlar', description: 'Kutilayotgan murojaatlar' },
  { command: 'id', description: 'Telegram ID ni biliş' },
];

async function poll(runner) {
  const { id, token, controller } = runner;
  const alive = () => state.runners.get(id) === runner && !controller.signal.aborted;
  // Webhook o'rnatilgan bo'lsa getUpdates ishlamaydi (409)
  await tg(token, 'deleteWebhook', { drop_pending_updates: false }).catch(() => {});
  await tg(token, 'setMyCommands', { commands: BOT_COMMANDS }).catch(() => {});
  let offset = 0;
  let delay = 0;
  while (alive()) {
    try {
      const signal = AbortSignal.any([controller.signal, AbortSignal.timeout((POLL_SECONDS + 15) * 1000)]);
      const updates = await tg(token, 'getUpdates', { offset, timeout: POLL_SECONDS, allowed_updates: ['message', 'callback_query'] }, signal);
      if (!alive()) break;
      delay = 0;
      markBotSeen(id);
      for (const u of updates) {
        offset = u.update_id + 1;
        await handleUpdate(id, u).catch((err) => console.error('[telegram] yangilaniş', id, err));
      }
    } catch (err) {
      if (!alive()) break;
      if (err.code === 401 || err.code === 404) {
        setBotError(id, 'Token bekor qilingan yoki notöğri. BotFather’dan yangi token oling.');
        state.runners.delete(id);
        break;
      }
      setBotError(id, err.code === 409 ? 'Bu token boşqa joyda ham işlatilmoqda (boşqa server yoki dastur)' : err.message);
      delay = Math.min(60000, delay ? delay * 2 : 3000);
      await sleep(delay, controller.signal);
    }
  }
}

function startRunner(row) {
  let token;
  try {
    token = openToken(row.token_sealed);
  } catch {
    setBotError(row.id, 'Tokenni oçib bölmadi (TOTP_KEY özgargan). Botni öçirib, qayta qöşing.');
    return;
  }
  const runner = { id: row.id, token, controller: new AbortController() };
  state.runners.set(row.id, runner);
  poll(runner).catch((err) => {
    console.error('[telegram] polling', row.id, err);
    if (state.runners.get(row.id) === runner) state.runners.delete(row.id);
  });
}

function stopRunner(id) {
  const runner = state.runners.get(id);
  if (!runner) return;
  state.runners.delete(id);
  runner.controller.abort();
}

/** Bazadagi faol botlarni ishga tushiradi, o'chirilganlarini to'xtatadi. Har safar xavfsiz chaqiriladi */
export function syncBots() {
  if (disabled()) return;
  try {
    const rows = getDb().prepare('SELECT id, token_sealed, active FROM telegram_bots').all();
    const wanted = new Map(rows.filter((r) => r.active).map((r) => [r.id, r]));
    for (const id of [...state.runners.keys()]) if (!wanted.has(id)) stopRunner(id);
    for (const [id, row] of wanted) if (!state.runners.has(id)) startRunner(row);
    if (!state.ticker) {
      state.ticker = setInterval(() => dailyTick().catch((err) => console.error('[telegram] hisobot', err)), 60000);
      state.ticker.unref?.();
    }
  } catch (err) {
    console.error('[telegram] sync', err);
  }
}

/** Token o'zgarganda yoki bot o'chirilganda: eski ulanishni yopib, qaytadan boshlaydi */
export function restartBot(id) {
  stopRunner(id);
  syncBots();
}

export const isRunning = (id) => state.runners.has(id);

/* ---------- Bildirishnomalar ---------- */
async function broadcast(feature, build) {
  if (disabled()) return;
  syncBots();
  for (const bot of botsWith(feature)) {
    const screen = build(bot);
    if (!screen) continue;
    for (const admin of bot.admins) {
      await tg(bot.token, 'sendMessage', {
        chat_id: admin.chatId,
        text: cut(screen.text, MAX_TEXT),
        parse_mode: 'HTML',
        link_preview_options: { is_disabled: true },
        reply_markup: screen.reply_markup,
      }).catch((err) => setBotError(bot.id, `${admin.chatId} ga yuborilmadi: ${err.message}${err.code === 403 ? ' (admin botni işga tuşirmagan yoki bloklagan)' : ''}`));
    }
  }
}

/** Saytdan yangi murojaat kelganda. Javobni kutmaydi: forma tezda javob qaytaradi */
export function notifyAppeal(id) {
  const row = getDb().prepare('SELECT * FROM appeals WHERE id = ?').get(id);
  if (!row) return;
  const feature = row.kind === 'corruption' ? 'notify_corruption' : 'notify_contact';
  broadcast(feature, (bot) => ({
    text: `🔔 <b>Yangi ${row.kind === 'corruption' ? 'xabar' : 'murojaat'}!</b>\n\n${appealText(row, { full: false })}`,
    reply_markup: bot.features.appeals ? appealKeyboard(row, false) : undefined,
  })).catch((err) => console.error('[telegram] murojaat', err));
}

/** Yangi korrupsiya xabari: mazmun, raqam va turi yuborilmaydi — ular faqat panelda, Super administratorga */
export function notifyCorruption() {
  broadcast('notify_corruption', () => ({
    text: '🛡 <b>Yangi korrupsiya xabari kelib tuşdi</b>\n\nMazmuni xavfsizlik uçun Telegram orqali yuborilmaydi. Körib çiqiş: admin panel → Antikorrupsiya (faqat Super administrator).',
  })).catch((err) => console.error('[telegram] korrupsiya', err));
}

/** Panelga kirish yoki muvaffaqiyatsiz urinish */
export function notifyLogin({ ok, name, ip, reason }) {
  // Hujum paytida bot to'lib ketmasin: bir IP'dan xato urinish haqida 10 daqiqada bir marta
  if (!ok && limited(`tg-login:${ip}`, 1, 10 * 60000)) return;
  const time = tashkentTime(new Date().toISOString().slice(0, 19).replace('T', ' '));
  const text = ok
    ? `🔐 <b>Panelga kirildi</b>\n\n👤 ${esc(name)}\n🌐 IP: <code>${esc(ip)}</code>\n🕒 ${time}`
    : `⚠️ <b>Panelga kirişda xato uriniş</b>\n\n${esc(reason)}\n🌐 IP: <code>${esc(ip)}</code>\n🕒 ${time}`;
  broadcast('login_alert', () => ({ text })).catch((err) => console.error('[telegram] kiriş', err));
}

function dailyReportText() {
  const db = getDb();
  const today = tashkentDay();
  const y = addDays(today, -1);
  const views = viewsSum(db, y, y);
  const prev = viewsSum(db, addDays(y, -7), addDays(y, -7));
  const top = topViewed(db, y, y, 3);
  const came = db.prepare("SELECT kind, COUNT(*) c FROM appeals WHERE date(created_at, '+5 hours') = ? GROUP BY kind").all(y);
  const c = (k) => came.find((r) => r.kind === k)?.c ?? 0;
  const corruption = db.prepare("SELECT COUNT(*) c FROM corruption_reports WHERE date(created_at, '+5 hours') = ?").get(y).c;
  const pending = db.prepare("SELECT COUNT(*) c FROM appeals WHERE status IN ('new','in_progress')").get().c;
  return [
    `☀️ <b>Kunlik hisobot</b> · ${ddmm(y)}.${y.slice(0, 4)}`,
    '',
    `👁 Körişlar: <b>${n(views)}</b>${trend(views, prev)} <i>(ötgan haftaning şu kuniga nisbatan)</i>`,
    ...(top.length ? ['', '🔥 <b>Eng köp öqilgan</b>', ...top.map((t, i) => `${i + 1}. ${esc(cut(t.title, 70))} — ${n(t.count)}`)] : []),
    '',
    `📨 Kelgan murojaatlar: <b>${n(c('contact') + c('chat'))}</b> · Korrupsiya xabarlari: <b>${n(corruption)}</b>`,
    `⏳ Javob kutayotganlar: <b>${n(pending)}</b>`,
  ].join('\n');
}

async function dailyTick() {
  const hour = new Date(Date.now() + 5 * 3600000).getUTCHours();
  if (hour !== 9) return;
  const today = tashkentDay();
  const db = getDb();
  const bots = botsWith('daily_report').filter((b) => {
    // Bir kunda bir marta, server qayta ishga tushsa ham
    const key = `tg_daily:${b.id}`;
    return db.prepare(`INSERT INTO meta (key, value) VALUES (?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value WHERE value != excluded.value`).run(key, today).changes === 1;
  });
  if (!bots.length) return;
  const text = dailyReportText();
  for (const bot of bots) {
    for (const admin of bot.admins) {
      await tg(bot.token, 'sendMessage', { chat_id: admin.chatId, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true } })
        .catch((err) => setBotError(bot.id, `${admin.chatId} ga hisobot yuborilmadi: ${err.message}`));
    }
  }
}

/** Paneldan "Sinov xabari": barcha adminlarga, natija har biri uchun */
export async function sendTest(botId) {
  const row = getBotRow(botId);
  if (!row) return null;
  const token = openToken(row.token_sealed);
  const features = normalizeFeatures(JSON.parse(row.features || '{}'));
  const admins = getDb().prepare('SELECT chat_id AS chatId, name FROM telegram_admins WHERE bot_id = ?').all(botId);
  const results = [];
  for (const a of admins) {
    try {
      await tg(token, 'sendMessage', {
        chat_id: a.chatId,
        text: `✅ <b>Sinov xabari</b>\n\nBot OAK paneliga ulangan va sizga bildirişnomalar keladi.\nMenyu uçun /admin buyruğini yuboring.`,
        parse_mode: 'HTML',
        reply_markup: menuKeyboard(features),
      });
      results.push({ chatId: a.chatId, name: a.name, ok: true });
    } catch (err) {
      results.push({ chatId: a.chatId, name: a.name, ok: false, error: err.code === 403 || /chat not found/i.test(err.message) ? 'Admin botga /start yubormagan yoki uni bloklagan' : err.message });
    }
  }
  return results;
}
