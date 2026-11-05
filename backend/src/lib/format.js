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

export const fmtSize = (n) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/** Saytning public/ dagi rasmi admin panelda /site-assets orqali ko'rinadi */
export const assetUrl = (src) => {
  if (!src) return '';
  if (/^https?:/i.test(src) || src.startsWith('/uploads/') || src.startsWith('/site-assets/')) return src;
  return src.startsWith('/') ? `/site-assets${src}` : src;
};

export const todayIso = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
