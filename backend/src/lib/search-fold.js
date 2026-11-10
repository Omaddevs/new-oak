// Qidiruv matni: lotin va kirill, turli yozilishlar bitta shaklga keltiriladi.
// "Hasanov", "Xasanov", "Ҳасанов", "Хасанов" bir xil topiladi. Bu fayl hech narsaga bog'liq emas (migratsiya ham ishlatadi).
const LETTERS = {
  а: 'a', б: 'b', в: 'v', г: 'g', ғ: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', қ: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', ў: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ҳ: 'x', ц: 'ts', щ: 'ш', ы: 'i', э: 'e', ю: 'yu',
  я: 'ya', q: 'k', h: 'x',
};

/** Takror qo'llansa natija o'zgarmaydi. sh va ch bitta harf: aks holda "h" x ga aylanib, "ish" va "ix" adashadi */
export const foldSearch = (text) => String(text ?? '')
  .toLowerCase()
  .replace(/[‘’ʻʼ`´'ъь]/g, '')
  .replace(/sh|ş/g, 'ш')
  .replace(/ch|ç/g, 'ч')
  .replace(/ğ/g, 'g')
  .replace(/ö/g, 'o')
  .replace(/[а-яёўғқҳqh]/g, (c) => LETTERS[c] ?? c)
  .replace(/iye/g, 'ie') // Aliyev va Алиев
  .replace(/\s+/g, ' ')
  .trim();

const MAX_TERMS = 8;

/** So'rovdagi so'zlar: faqat harf va raqam, shuning uchun FTS so'roviga xavfsiz. Bitta belgili so'zlar tashlanadi */
export const searchTerms = (query) => [...new Set(foldSearch(String(query ?? '').slice(0, 100)).match(/[\p{L}\p{N}]+/gu) ?? [])]
  .filter((t) => t.length >= 2)
  .slice(0, MAX_TERMS);
