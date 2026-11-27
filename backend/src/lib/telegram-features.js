// Telegram bot funksiyalari. Client komponentlar ham ishlatadi — server kodi import qilinmaydi.
export const BOT_FEATURES = [
  { key: 'notify_contact', group: 'Bildirişnomalar', label: 'Onlayn murojaatlar', desc: '“Biz bilan boğlaning” / “Onlayn murojaat” formasidan kelgan har bir xabar darhol botga keladi', default: true },
  { key: 'notify_corruption', group: 'Bildirişnomalar', label: 'Korrupsiya haqida xabarlar', desc: 'Faqat “yangi xabar keldi” degan bildiriş, mazmunsiz. Mazmun faqat paneldagi Super administratorga körinadi', default: true },
  { key: 'login_alert', group: 'Bildirişnomalar', label: 'Panelga kiriş ogohlantirişi', desc: 'Kimdir panelga kirsa yoki parol/kodni notöğri tersa xabar beradi', default: false },
  { key: 'daily_report', group: 'Bildirişnomalar', label: 'Kunlik hisobot (09:00)', desc: 'Har kuni ertalab keçagi körişlar va murojaatlar xulosasi', default: false },
  { key: 'stats', group: 'Buyruqlar', label: 'Statistika', desc: '/admin menyusidagi “Statistika” tugmasi: körişlar, eng köp öqilganlar, murojaatlar', default: true },
  { key: 'search', group: 'Buyruqlar', label: 'Qidiruv sörovlari', desc: 'Google qidiruvida sayt qaysi sörovlar bilan topilgani (Search Console ulangan bölsa)', default: true },
  { key: 'appeals', group: 'Buyruqlar', label: 'Murojaatlar bilan işlaş', desc: 'Kutilayotgan murojaatlarni köriş va holatini bot orqali özgartiriş', default: true },
];

export const defaultFeatures = () => Object.fromEntries(BOT_FEATURES.map((f) => [f.key, f.default]));

/** Bazadagi qiymatni ma'lum kalitlar bilan to'ldiradi: yangi funksiya qo'shilsa eski botlarda ham standart qiymat bo'ladi */
export function normalizeFeatures(value) {
  const base = defaultFeatures();
  if (!value || typeof value !== 'object') return base;
  for (const f of BOT_FEATURES) if (typeof value[f.key] === 'boolean') base[f.key] = value[f.key];
  return base;
}

/** Telegram foydalanuvchi, guruh yoki kanal ID si */
export const CHAT_ID = /^-?\d{4,20}$/;
/** BotFather bergan token: 123456789:AA... */
export const BOT_TOKEN = /^\d{5,15}:[A-Za-z0-9_-]{30,60}$/;
