import { audit } from '@/lib/audit';
import { adminRoute, fail, readJson } from '@/lib/http';
import { mailRow, newsletterEnabled } from '@/lib/mail';
import { createCampaign, listCampaigns, startNewsletter, subscriberCounts, unsentNews } from '@/lib/newsletter';

/** POST { newsIds: [1, 2] } — tanlangan yangiliklarni barcha faol obunachilarga yuboradi */
export const POST = adminRoute('settings', async ({ req, user }) => {
  if (!newsletterEnabled()) fail(400, mailRow().enabled ? 'Poçta sozlamalari to‘liq emas' : 'Avval obunani yoqing va sozlamalarni saqlang');
  const { newsIds } = await readJson(req, 4096);
  const ids = Array.isArray(newsIds) ? [...new Set(newsIds.map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, 10) : [];
  if (!ids.length) fail(400, 'Kamida bitta yangilikni tanlang');
  if (!subscriberCounts().active) fail(400, 'Hali tasdiqlangan obunaçi yöq');
  const id = createCampaign(ids, { user });
  if (!id) fail(409, 'Tanlangan yangiliklar allaqaçon yuborilgan yoki çop etilmagan');
  audit(user, 'create', 'mail_campaign', id, `${ids.length} ta yangilik obunaçilarga`);
  startNewsletter({ soon: true });
  return { ok: true, id, campaigns: listCampaigns(), unsent: unsentNews() };
});
