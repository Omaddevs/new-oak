// Bitta xabar: ko'rish (jurnalga yoziladi) va ko'rib chiqish. Mazmunni o'zgartirish va o'chirish imkoni yo'q.
import { audit } from '@/lib/audit';
import { reportDetail, updateReport } from '@/lib/corruption';
import { corruptionRoute } from '@/lib/corruption-http';
import { STATUS, TEXT_LIMITS } from '@/lib/corruption-meta';
import { fail, readJson, str } from '@/lib/http';

export const GET = corruptionRoute(async ({ user, params }) => {
  const report = reportDetail(params.id, user);
  if (!report) fail(404, 'Xabar topilmadi');
  return { report };
});

export const PATCH = corruptionRoute(async ({ req, user, params }) => {
  const body = await readJson(req, 64 * 1024);
  const status = STATUS[body.status] ? body.status : null;
  const comment = str(body.comment, 1000);
  const note = str(body.note, TEXT_LIMITS.note);
  const reply = str(body.reply, TEXT_LIMITS.message);
  if (status && comment.length < 5) fail(400, 'Holatni özgartiriş sababini yozing (kamida 5 belgi)', { comment: true });
  if (!status && !note && !reply) fail(400, 'Özgariş yöq');
  if (!updateReport(params.id, user, { status, comment, note, reply })) fail(404, 'Xabar topilmadi');
  // Umumiy jurnalga faqat amal turi (mazmunsiz): korrupsiya xabarlari tafsiloti u yerda ko'rinmasin
  audit(user, 'update', 'corruption', params.id, [status && 'holat', note && 'izoh', reply && 'javob'].filter(Boolean).join(', '));
  return { ok: true };
});
