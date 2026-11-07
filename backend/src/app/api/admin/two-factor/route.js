import { audit } from '@/lib/audit';
import { currentToken, deleteUserSessions, twoFactorRequired } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { adminRoute, durableLimited, fail, readJson } from '@/lib/http';
import { verifyPassword } from '@/lib/password';
import { confirmSetup, recoveryLeft, replaceRecoveryCodes, startSetup, verifyAppCode } from '@/lib/two-factor';

const WINDOW = 15 * 60 * 1000;
const options = { duringSetup: true };

export const GET = adminRoute(null, async ({ user }) => ({
  enabled: Boolean(user.totpEnabled),
  required: twoFactorRequired(),
  recoveryLeft: user.totpEnabled ? recoveryLeft(user.id) : 0,
}), options);

/** Sessiya egallab olingan bo'lsa ham parolsiz sozlab bo'lmaydi */
async function assertPassword(user, password) {
  if (durableLimited(`2fa-password:${user.id}`, 5, WINDOW)) fail(429, 'Urinishlar soni oshib ketdi. 15 daqiqadan keyin qayta urinib ko‘ring.');
  const { password_hash: hash } = getDb().prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id);
  if (typeof password !== 'string' || !(await verifyPassword(password, hash))) fail(400, 'Parol noto‘g‘ri', { password: true });
}

export const POST = adminRoute(null, async ({ req, user }) => {
  const body = await readJson(req, 4096);

  if (body.action === 'start') {
    if (user.mustChangePassword) fail(403, 'Avval parolni almashtiring');
    if (user.totpEnabled) fail(409, 'Ikki bosqichli tasdiq allaqachon yoqilgan');
    await assertPassword(user, body.password);
    return startSetup(user.id, user.phone);
  }

  if (body.action === 'confirm') {
    if (user.totpEnabled) fail(409, 'Ikki bosqichli tasdiq allaqachon yoqilgan');
    if (durableLimited(`2fa-confirm:${user.id}`, 10, WINDOW)) fail(429, 'Urinishlar soni oshib ketdi. 15 daqiqadan keyin qayta urinib ko‘ring.');
    const recoveryCodes = confirmSetup(user.id, body.code);
    if (!recoveryCodes) fail(400, 'Kod noto‘g‘ri. Telefon vaqti to‘g‘riligini tekshiring.', { code: true });
    deleteUserSessions(user.id, await currentToken());
    audit(user, 'update', 'user', user.id, 'Ikki bosqichli tasdiqni yoqdi');
    return { recoveryCodes };
  }

  if (body.action === 'recovery') {
    if (!user.totpEnabled) fail(409, 'Avval ikki bosqichli tasdiqni yoqing');
    await assertPassword(user, body.password);
    if (durableLimited(`2fa-confirm:${user.id}`, 10, WINDOW)) fail(429, 'Urinishlar soni oshib ketdi. 15 daqiqadan keyin qayta urinib ko‘ring.');
    if (!verifyAppCode(user.id, body.code)) fail(400, 'Kod noto‘g‘ri', { code: true });
    audit(user, 'update', 'user', user.id, 'Zaxira kodlarni yangiladi');
    return { recoveryCodes: replaceRecoveryCodes(user.id) };
  }

  return fail(400, 'Noma’lum amal');
}, options);
