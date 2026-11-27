// Korrupsiya portali: kalitlar backend/src/lib/corruption-meta.js bilan bir xil bo'lishi shart.

export const PORTAL_HREF = '/korrupsiya-haqida-xabar';
export const STATUS_HREF = `${PORTAL_HREF}?tab=holat`;

export const CATEGORIES = [
  { key: 'announcement', icon: 'megaphone' },
  { key: 'speedup', icon: 'hourglass' },
  { key: 'defense', icon: 'cap' },
  { key: 'title', icon: 'award' },
  { key: 'review', icon: 'stamp' },
  { key: 'broker', icon: 'handshake' },
  { key: 'abuse', icon: 'gavel' },
  { key: 'conflict', icon: 'scale' },
  { key: 'other', icon: 'help' },
];

export const SUBJECTS = ['oak_staff', 'council_member', 'secretary', 'supervisor', 'expert', 'opponent', 'broker', 'unknown'];
export const LEADERSHIP = ['no', 'leadership', 'chair'];
export const CURRENCIES = ['UZS', 'USD', 'EUR', 'RUB'];
export const STATUSES = ['new', 'review', 'investigation', 'referred', 'closed', 'rejected'];
export const STATUS_TONE = { new: 'info', review: 'warn', investigation: 'warn', referred: 'info', closed: 'good', rejected: 'bad' };
export const STATUS_ICON = { new: 'check', review: 'search', investigation: 'hourglass', referred: 'send', closed: 'fileCheck', rejected: 'close' };

export const DESC_MIN = 30;
export const DESC_MAX = 20000;
export const MSG_MAX = 5000;
export const FILES = { count: 5, each: 20 * 1024 * 1024, total: 50 * 1024 * 1024 };
export const ACCEPT = '.pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.webp,.heic,.heif,.mp3,.m4a,.ogg,.oga,.wav,.mp4,.mov';
const EXT = new Set(ACCEPT.split(',').map((e) => e.slice(1)));

export const fileExt = (name) => String(name).split('.').pop().toLowerCase();
export const fileAllowed = (f) => EXT.has(fileExt(f.name));
export const fileIcon = (f) => {
  const e = fileExt(f.name);
  if (['jpg', 'jpeg', 'png', 'webp', 'heic', 'heif'].includes(e)) return 'image';
  if (['mp4', 'mov'].includes(e)) return 'play';
  if (['mp3', 'm4a', 'ogg', 'oga', 'wav'].includes(e)) return 'volume';
  return 'file';
};
export const fmtSize = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/** Bazadagi UTC vaqt "2026-11-25 09:15:00" → Toshkent vaqti "25.11.2026 14:15" */
export function fmtWhen(v) {
  const d = new Date(`${String(v).replace(' ', 'T')}Z`);
  if (Number.isNaN(d.getTime())) return v;
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.day}.${p.month}.${p.year} ${p.hour}:${p.minute}`;
}
