// Server ishga tushganda bir marta: panelda qo'shilgan Telegram botlarni va e-mail yuboruvchini ishga tushiradi.
export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;
  const { syncBots } = await import('./lib/telegram.js');
  const { startNewsletter } = await import('./lib/newsletter.js');
  // Server so'rovlarni qabul qilishni kechiktirmasin: bazani ochish va ulanish fonda
  setTimeout(syncBots, 1500).unref?.();
  // E-mail obuna: navbatdagi xatlar va avtomatik yuborish
  setTimeout(() => startNewsletter(), 2500).unref?.();
}
