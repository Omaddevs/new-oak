import { adminRoute, fail, limited } from '@/lib/http';
import { sendTest } from '@/lib/telegram';
import { getBotRow } from '@/lib/telegram-store';

/** Barcha adminlarga sinov xabari: kim botni ishga tushirmaganini ko'rsatadi */
export const POST = adminRoute('settings', async ({ user, params }) => {
  if (limited(`tg-test:${user.id}`, 10, 60000)) fail(429, 'Juda tez-tez. Bir daqiqadan keyin qayta urinib köring.');
  if (!getBotRow(Number(params.id))) fail(404, 'Bot topilmadi');
  const results = await sendTest(Number(params.id));
  if (!results.length) fail(400, 'Avval kamida bitta admin ID qöşing');
  return { results };
});
