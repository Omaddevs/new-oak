import { clientKey, fail, limited, readJson, route } from '@/lib/http';
import { maskEmail, subscriberByToken, unsubscribe } from '@/lib/newsletter';

/**
 * POST ?t=TOKEN yoki { t } — obunadan chiqish.
 * Pochta dasturlari (Gmail, Yandex) "Obunadan chiqish" tugmasida shu manzilga Origin'siz POST yuboradi (RFC 8058),
 * shuning uchun bu yerda boshqa sayt tekshiruvi yo'q: token o'zi yetarli va amal faqat obunani bekor qiladi
 */
export const POST = route(async (req) => {
  if (limited(`obuna-t:${clientKey(req)}`, 30, 60000)) fail(429, 'Juda köp uriniş. Birozdan söng qayta urining');
  let token = new URL(req.url).searchParams.get('t');
  if (!token && req.headers.get('content-type')?.includes('json')) token = (await readJson(req, 512)).t;
  const row = subscriberByToken(token) ?? fail(404, 'Havola eskirgan yoki notöğri');
  unsubscribe(row);
  return { ok: true, email: maskEmail(row.email) };
});
