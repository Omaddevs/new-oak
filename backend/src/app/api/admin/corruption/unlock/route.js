// Antikorrupsiya bo'limini ochish: joriy sessiyada 30 daqiqaga, ikki bosqichli tasdiq kodi (yoqilmagan bo'lsa — parol) bilan.
import { audit } from '@/lib/audit';
import { setUnlocked, unlockedUntil } from '@/lib/corruption';
import { getDb } from '@/lib/db';
import { adminRoute, clearDurableLimit, durableLimited, fail, readJson, str } from '@/lib/http';
import { verifyPassword } from '@/lib/password';
import { verifyAppCode } from '@/lib/two-factor';

export const GET = adminRoute('corruption', async ({ user }) => ({
  until: await unlockedUntil(),
  method: user.totpEnabled ? 'totp' : 'password',
}));

export const POST = adminRoute('corruption', async ({ req, user }) => {
  const body = await readJson(req, 4096);
  if (body.lock) {
    await setUnlocked(false);
    return { ok: true, until: null };
  }
  const key = `corr-unlock:${user.id}`;
  if (durableLimited(key, 5, 15 * 60 * 1000)) fail(429, 'Juda köp uriniş. 15 daqiqadan keyin qayta urinib köring.');

  let ok;
  if (user.totpEnabled) {
    ok = verifyAppCode(user.id, str(body.code, 10).replace(/\s/g, ''));
  } else {
    const row = getDb().prepare('SELECT password_hash FROM users WHERE id = ?').get(user.id);
    ok = Boolean(row) && await verifyPassword(String(body.password ?? ''), row.password_hash);
  }
  if (!ok) {
    audit(user, 'deny', 'corruption', null, 'Antikorrupsiya bölimini oçişda xato tasdiq');
    fail(400, user.totpEnabled ? 'Kod notöğri yoki eskirgan' : 'Parol notöğri');
  }
  clearDurableLimit(key);
  const until = await setUnlocked(true);
  audit(user, 'unlock', 'corruption', null, 'Antikorrupsiya bölimi oçildi (30 daqiqa)');
  return { ok: true, until };
});
