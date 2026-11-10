import { audit } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, durableLimited, fail, readJson, str } from '@/lib/http';
import { isEmail, isHost, mailErrorText, mailRow, normalizeEmail, publicMailConfig, resetTransport, sealPassword, siteUrl, verifyMail } from '@/lib/mail';
import { listCampaigns, startNewsletter, subscriberCounts, unsentNews } from '@/lib/newsletter';

const SECURITY = ['ssl', 'starttls', 'none'];

function overview() {
  return {
    config: publicMailConfig(),
    counts: subscriberCounts(),
    campaigns: listCampaigns(),
    unsent: unsentNews(),
    siteUrl: siteUrl(),
  };
}

export const GET = adminRoute('settings', async () => overview());

/**
 * SMTP sozlamalarini saqlaydi. password: bo'sh qolsa eskisi o'zgarmaydi, clearPassword: true — o'chiriladi.
 * Saqlangach server bilan ulanish tekshiriladi; natijasi `verify` da (xato bo'lsa ham sozlama saqlanadi)
 */
export const PUT = adminRoute('settings', async ({ req, user }) => {
  if (durableLimited(`mail-save:${user.id}`, 30, 3600000)) fail(429, 'Juda köp uriniş. Birozdan keyin qayta urinib köring.');
  const b = await readJson(req, 16 * 1024);
  const host = str(b.host, 253).toLowerCase();
  const port = Number(b.port);
  const security = SECURITY.includes(b.security) ? b.security : 'ssl';
  const username = str(b.username, 254);
  const fromName = str(b.fromName, 120).replace(/[\r\n"<>]/g, '');
  const fromEmail = normalizeEmail(b.fromEmail);
  const perMinute = Math.round(Number(b.perMinute));
  const enabled = Boolean(b.enabled);
  const autoSend = Boolean(b.autoSend);

  const fields = {};
  if (host && !isHost(host)) fields.host = true;
  if (!Number.isInteger(port) || port < 1 || port > 65535) fields.port = true;
  if (fromEmail && !isEmail(fromEmail)) fields.fromEmail = true;
  if (!Number.isInteger(perMinute) || perMinute < 1 || perMinute > 600) fields.perMinute = true;
  if (enabled && (!host || !fromEmail)) { fields.host ||= !host; fields.fromEmail ||= !fromEmail; }
  if (Object.keys(fields).length) {
    const msg = fields.perMinute ? 'Daqiqasiga 1 dan 600 gaça xat' : enabled && (!host || !fromEmail)
      ? 'Yoqiş uçun server manzili va jönatuvçi e-mail kerak' : 'Belgilangan maydonlarni tekşiring';
    fail(400, msg, fields);
  }
  if (enabled && !siteUrl()) fail(400, 'Serverda SITE_URL berilmagan: xatlardagi havolalar işlamaydi. backend/.env.local ga SITE_URL=https://oak.uz yozing.');

  const prev = mailRow();
  let passSealed = prev.pass_sealed;
  if (b.clearPassword) passSealed = null;
  else if (typeof b.password === 'string' && b.password) {
    if (b.password.length > 512) fail(400, 'Parol juda uzun', { password: true });
    try { passSealed = sealPassword(b.password); } catch (err) { fail(500, err.message); }
  }
  // Avtomatik yuborish yoqilgan paytdan oldingi yangiliklar obunachilarga ketmaydi
  const turningOnAuto = enabled && autoSend && !(prev.enabled && prev.auto_send);

  getDb().prepare(`
    UPDATE mail_config SET host = ?, port = ?, security = ?, username = ?, pass_sealed = ?, from_name = ?, from_email = ?,
      enabled = ?, auto_send = ?, per_minute = ?, auto_since = CASE WHEN ? THEN datetime('now') ELSE auto_since END,
      updated_by = ?, updated_at = datetime('now')
    WHERE id = 1
  `).run(host, port, security, username, passSealed, fromName, fromEmail, enabled ? 1 : 0, autoSend ? 1 : 0, perMinute, turningOnAuto ? 1 : 0, user.name);
  resetTransport();
  audit(user, 'update', 'mail_config', 1, `SMTP: ${host || '—'}:${port}, ${enabled ? 'yoqilgan' : 'öçirilgan'}${passSealed !== prev.pass_sealed ? ', parol özgardi' : ''}`);

  let verify = null;
  if (host && b.verify !== false) {
    try {
      await verifyMail();
      getDb().prepare("UPDATE mail_config SET verified_at = datetime('now'), last_error = NULL WHERE id = 1").run();
      verify = { ok: true };
    } catch (err) {
      const error = mailErrorText(err);
      getDb().prepare('UPDATE mail_config SET last_error = ? WHERE id = 1').run(error);
      verify = { ok: false, error };
    }
  }
  startNewsletter({ soon: true });
  return { ...overview(), verify };
});
