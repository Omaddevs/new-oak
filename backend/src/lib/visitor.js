// Anonim tashrif buyuruvchi: tasodifiy identifikator HttpOnly cookie'da.
// Bir tarmoqdagi turli odamlarni ajratadi va like'ni qurilmaga bog'laydi. Login talab qilinmaydi.
import { randomUUID } from 'node:crypto';
import { secureCookie } from './request-info';

const COOKIE = 'oak_vid';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const YEAR = 365 * 24 * 3600;

/** { id, fresh }: fresh — cookie hali yo'q, id yangi yaratildi */
export function visitorOf(req) {
  const value = req.cookies.get(COOKIE)?.value;
  return UUID.test(value ?? '') ? { id: value, fresh: false } : { id: randomUUID(), fresh: true };
}

/** Yangi tashrif buyuruvchiga cookie beradi */
export function rememberVisitor(req, res, visitor) {
  if (visitor.fresh) {
    res.cookies.set({
      name: COOKIE,
      value: visitor.id,
      httpOnly: true,
      sameSite: 'lax',
      secure: secureCookie(req),
      path: '/',
      maxAge: YEAR,
    });
  }
  return res;
}
