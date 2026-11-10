import { assertSameOrigin, clientKey, fail, limited, readJson, route } from '@/lib/http';
import { confirmSubscriber, maskEmail, subscriberByToken } from '@/lib/newsletter';

/** POST { t } — xatdagi havola orqali obunani tasdiqlaydi. Sayt sahifasi (/obuna) chaqiradi */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  if (limited(`obuna-t:${clientKey(req)}`, 30, 60000)) fail(429, 'Juda köp uriniş. Birozdan söng qayta urining');
  const { t } = await readJson(req, 512);
  const row = subscriberByToken(t) ?? fail(404, 'Havola eskirgan yoki notöğri');
  if (row.status === 'unsubscribed') fail(410, 'Bu manzil obunadan çiqqan. Qayta obuna böliş uçun formadan foydalaning');
  confirmSubscriber(row);
  return { ok: true, email: maskEmail(row.email) };
});
