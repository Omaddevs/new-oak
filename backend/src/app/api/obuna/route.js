import { NextResponse } from 'next/server';
import { assertSameOrigin, clientKey, durableLimited, fail, readJson, readLimit, route } from '@/lib/http';
import { confirmEmail, isEmail, mailErrorText, newsletterEnabled, normalizeEmail, sendMail } from '@/lib/mail';
import { markConfirmSent, pickLang, upsertPending } from '@/lib/newsletter';

const HOUR = 3600000;
const RESEND_MS = 10 * 60 * 1000; // Bitta manzilga tasdiqlash xati 10 daqiqada ko'pi bilan bir marta

/** GET → { enabled }: forma faqat yuborish sozlangan bo'lsa ko'rinadi */
export const GET = route(async (req) => {
  const tooMany = readLimit(req, 'obuna');
  if (tooMany) return tooMany;
  return NextResponse.json({ enabled: newsletterEnabled() }, { headers: { 'Cache-Control': 'no-store' } });
});

/**
 * POST { email, lang, website } → tasdiqlash xati. Javob manzil bazada bor-yo'qligini oshkor qilmaydi:
 * kim qaysi manzil obuna bo'lganini forma orqali bilib bo'lmasin
 */
export const POST = route(async (req) => {
  assertSameOrigin(req);
  if (!newsletterEnabled()) fail(503, 'Obuna vaqtinça işlamayapti');
  const ip = clientKey(req);
  if (durableLimited(`obuna-ip:${ip}`, 10, HOUR)) fail(429, 'Juda köp uriniş. Birozdan söng qayta urining');
  const body = await readJson(req, 2048);
  // Robotlar uchun yashirin maydon: to'ldirilgan bo'lsa, hech narsa qilinmaydi
  if (body.website) return { ok: true };
  const email = normalizeEmail(body.email);
  if (!isEmail(email)) fail(400, 'E-mail manzil notöğri', { email: true });
  if (durableLimited(`obuna-mail:${email}`, 5, 24 * HOUR)) return { ok: true };

  const { row, needsConfirm } = upsertPending(email, pickLang(body.lang));
  const recent = row.confirm_sent_at && Date.now() - Date.parse(`${row.confirm_sent_at.replace(' ', 'T')}Z`) < RESEND_MS;
  if (needsConfirm && !recent) {
    try {
      await sendMail({ to: email, ...confirmEmail({ lang: row.lang, token: row.token }) });
      markConfirmSent(row.id);
    } catch (err) {
      console.error('[obuna] tasdiqlash xati', mailErrorText(err));
      fail(502, 'Xat yuborilmadi. Birozdan söng qayta urinib köring');
    }
  }
  return { ok: true };
});
