import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { audit } from '@/lib/audit';
import { notifyLogin } from '@/lib/telegram';
import { DEVICE_COOKIE, createSession, currentToken, deleteSession, demoAllowed, rememberDevice, sessionCookie, trustedDevice } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { assertSameOrigin, clearDurableLimit, clientKey, durableLimited, fail, readJson, refundDurableLimit, route } from '@/lib/http';
import { hashPassword, needsRehash, normalizePhone, passwordProblem, verifyPassword } from '@/lib/password';
import { recoveryLeft, verifyLoginCode } from '@/lib/two-factor';

const WINDOW = 15 * 60 * 1000;
const MAX_PAIR = 5; // Bitta IP'dan bitta raqamga
const MAX_ACCOUNT = 20; // Bitta raqamga barcha IP'lardan (taqsimlangan terish)
const MAX_IP = 50; // Bitta IP'dan barcha raqamlarga (parolni ko'p raqamga sinash)
const HOUR = 60 * 60 * 1000;
const MAX_CODE = 10; // Parolni bilgan hujumchi kodni terib topa olmasin: soatiga, barcha IP'lardan

// Foydalanuvchi topilmasa ham parol tekshiriladi: javob vaqti raqam mavjudligini oshkor qilmasin
let dummyHash;

export const POST = route(async (req) => {
  assertSameOrigin(req);
  const { phone: rawPhone, password, code } = await readJson(req, 4096);
  const phone = normalizePhone(rawPhone);
  if (!phone || phone.length > 20 || typeof password !== 'string' || !password) fail(400, 'Telefon raqam va parolni kiriting');

  // Urinish tekshiruvdan OLDIN hisoblanadi: scrypt davom etayotganda parallel so'rovlar limitdan o'tib ketmasin.
  // Avval kirgan qurilmaning hisobi alohida: hujumchi begona IP'lardan terib, egasini panelga kirishdan to'sa olmaydi
  const ip = clientKey(req);
  const deviceToken = (await cookies()).get(DEVICE_COOKIE)?.value ?? null;
  const device = trustedDevice(deviceToken, phone);
  const pairKey = `login:${ip}:${phone}`;
  const accountKey = device ? `login-device:${device}` : `login-account:${phone}`;
  const blocked = durableLimited(`login-ip:${ip}`, MAX_IP, WINDOW)
    || durableLimited(accountKey, MAX_ACCOUNT, WINDOW)
    || durableLimited(pairKey, MAX_PAIR, WINDOW);
  if (blocked) fail(429, 'Urinişlar soni oşib ketdi. 15 daqiqadan keyin qayta urinib köring.');

  const db = getDb();
  const user = db.prepare('SELECT id, name, password_hash, active, is_demo, totp_enabled FROM users WHERE phone = ?').get(phone);
  dummyHash ??= await hashPassword('oak-dummy-password');
  const valid = await verifyPassword(password, user?.password_hash ?? dummyHash);

  if (!user || !valid || !user.active || (user.is_demo && !demoAllowed())) {
    audit(null, 'login_failed', 'session', user?.id, `Raqam ***${phone.slice(-4)}, IP ${ip}`);
    notifyLogin({ ok: false, ip, reason: `Parol yoki raqam notöğri (raqam ***${phone.slice(-4)})` });
    fail(401, 'Telefon raqam yoki parol notöğri');
  }

  // Sessiya faqat ikkala bosqichdan keyin ochiladi
  if (user.totp_enabled) {
    if (!code) {
      // Bu xato urinish emas: foydalanuvchi endi kodni kiritadi
      refundDurableLimit(pairKey);
      refundDurableLimit(accountKey);
      fail(401, 'Ilovadagi 6 xonali kodni kiriting', { code: true });
    }
    if (durableLimited(`login-code:${user.id}`, MAX_CODE, HOUR)) fail(429, 'Kod urinişlari soni oşib ketdi. Bir soatdan keyin qayta urinib köring.');
    const method = verifyLoginCode(user.id, code);
    if (!method) {
      audit(null, 'login_failed', 'session', user.id, `Tasdiq kodi notöğri, raqam ***${phone.slice(-4)}, IP ${ip}`);
      notifyLogin({ ok: false, ip, reason: `Tasdiq kodi notöğri (raqam ***${phone.slice(-4)})` });
      fail(401, 'Kod notöğri yoki allaqaçon işlatilgan', { code: true });
    }
    if (method === 'recovery') audit(user, 'login', 'session', user.id, `Zaxira kod işlatildi, ${recoveryLeft(user.id)} ta qoldi, IP ${ip}`);
  }

  clearDurableLimit(pairKey);
  refundDurableLimit(accountKey); // Nollanmaydi: egasi kirgani hujumchiga yangi urinishlar bermasin
  if (needsRehash(user.password_hash)) {
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(await hashPassword(password), user.id);
  }
  // Parolning o'zi faqat shu yerda ma'lum: joriy talablarga javob bermasa, panel almashtirmaguncha ochilmaydi
  const weak = !user.is_demo && passwordProblem(password, phone) ? 1 : 0;
  db.prepare("UPDATE users SET last_login_at = datetime('now'), must_change_password = ? WHERE id = ?").run(weak, user.id);
  audit(user, 'login', 'session', user.id, `Tizimga kirdi, IP ${ip}`);
  notifyLogin({ ok: true, name: user.name, ip });

  deleteSession(await currentToken());
  const { token, expires } = createSession(user.id);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(sessionCookie(req, token, expires));
  res.cookies.set(rememberDevice(req, user.id, deviceToken));
  return res;
});
