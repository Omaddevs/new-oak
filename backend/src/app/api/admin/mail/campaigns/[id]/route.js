import { audit } from '@/lib/audit';
import { adminRoute, fail } from '@/lib/http';
import { listCampaigns, stopCampaign } from '@/lib/newsletter';

/** DELETE — yuborishni to'xtatadi: hali ketmagan xatlar navbatdan olib tashlanadi */
export const DELETE = adminRoute('settings', async ({ user, params }) => {
  const id = Number(params.id);
  if (!stopCampaign(id)) fail(409, 'Bu yuboriş allaqaçon tugagan');
  audit(user, 'stop', 'mail_campaign', id, 'Yuboriş töxtatildi');
  return { ok: true, campaigns: listCampaigns() };
});
