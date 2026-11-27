// POST — barcha xabarlar va jurnallar yaxlitligini tekshirish (shifr va HMAC zanjiri)
import { audit } from '@/lib/audit';
import { verifyAll } from '@/lib/corruption';
import { corruptionRoute } from '@/lib/corruption-http';

export const POST = corruptionRoute(async ({ user }) => {
  const result = verifyAll();
  audit(user, 'verify', 'corruption', null, `Yaxlitlik tekşiruvi: ${result.checked} ta, buzilgan ${result.broken.length} ta`);
  return result;
});
