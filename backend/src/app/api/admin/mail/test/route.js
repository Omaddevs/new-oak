import { audit } from '@/lib/audit';
import { getDb } from '@/lib/db';
import { adminRoute, fail, limited, readJson } from '@/lib/http';
import { isConfigured, isEmail, mailErrorText, normalizeEmail, sendMail, testEmail } from '@/lib/mail';

/** POST { to } — saqlangan sozlamalar bilan sinov xati */
export const POST = adminRoute('settings', async ({ req, user }) => {
  if (limited(`mail-test:${user.id}`, 5, 60000)) fail(429, 'Juda tez-tez. Bir daqiqadan keyin qayta urinib köring.');
  const to = normalizeEmail((await readJson(req, 1024)).to);
  if (!isEmail(to)) fail(400, 'E-mail manzil notöğri', { to: true });
  if (!isConfigured()) fail(400, 'Avval server manzili va jönatuvçi e-mailni saqlang');
  try {
    await sendMail({ to, ...testEmail() });
  } catch (err) {
    const error = mailErrorText(err);
    getDb().prepare('UPDATE mail_config SET last_error = ? WHERE id = 1').run(error);
    fail(502, error);
  }
  getDb().prepare("UPDATE mail_config SET last_error = NULL, verified_at = datetime('now') WHERE id = 1").run();
  audit(user, 'test', 'mail_config', 1, `Sinov xati: ${to}`);
  return { ok: true };
});
