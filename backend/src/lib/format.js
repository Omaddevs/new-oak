// Server va client komponentlar uchun umumiy formatlash.

/** "2026-10-31" -> "31.10.2026" */
export const fmtDate = (v) => {
  const m = String(v ?? '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : String(v ?? '') || '—';
};

/** Bazadagi UTC vaqt "2026-10-31 09:15:00" -> Toshkent vaqti "31.10.2026 14:15" */
export const fmtDateTime = (v) => {
  if (!v) return '—';
  const d = new Date(`${v.replace(' ', 'T')}Z`);
  if (Number.isNaN(d.getTime())) return v;
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(d).map((p) => [p.type, p.value]));
  return `${parts.day}.${parts.month}.${parts.year} ${parts.hour}:${parts.minute}`;
};

/** Yangiliklar ro'yxatining oxirgi filtrlari: muharrirdan shu holatga qaytiladi (sessionStorage) */
export const NEWS_LIST_KEY = 'oak-news-list';

export const fmtSize = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/** Saytning public/ dagi rasmi admin panelda /site-assets orqali ko'rinadi */
export const assetUrl = (src) => {
  if (!src) return '';
  if (/^https?:/i.test(src) || /^\/(uploads|site-assets|oak-fayl)\//.test(src)) return src;
  return src.startsWith('/') ? `/site-assets${src}` : src;
};

const LATIN = { ʻ: '', ʼ: '', '‘': '', '’': '', "'": '', а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: 'o', қ: 'q', ғ: 'g', ҳ: 'h', ş: 'sh', ç: 'ch', ğ: 'g', ö: 'o' };

/** "Kadrlar bo‘limi" -> "kadrlar-bolimi" */
export const slugify = (s) => s.toLowerCase().replace(/./g, (c) => LATIN[c] ?? c).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');

export const todayIso =() => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
