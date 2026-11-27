// Korrupsiya xabarlari: turlar, holatlar va cheklovlar. Client komponentlar ham ishlatadi — server kodi import qilinmaydi.
// Saytdagi forma (src/components/corruption) xuddi shu kalitlarni yuboradi.

export const CATEGORIES = [
  { key: 'announcement', label: 'E’lonni joylaştiriş uçun pul talab qiliş', short: 'E’lon joylaştiriş' },
  { key: 'speedup', label: 'Hujjatlarni tezlaştiriş uçun pul talab qiliş', short: 'Jarayonni tezlaştiriş' },
  { key: 'defense', label: 'Himoya yoki ilmiy daraja uçun noqonuniy tölov', short: 'Himoya / ilmiy daraja' },
  { key: 'title', label: 'Ilmiy unvon uçun noqonuniy tölov', short: 'Ilmiy unvon' },
  { key: 'review', label: 'Ijobiy xulosa yoki taqriz evaziga manfaat', short: 'Xulosa / taqriz' },
  { key: 'broker', label: 'Noqonuniy vositaçilik', short: 'Vositaçilik' },
  { key: 'abuse', label: 'Bosim yoki mansabni suiiste’mol qiliş', short: 'Bosim / suiiste’mol' },
  { key: 'conflict', label: 'Manfaatlar töqnaşuvi', short: 'Manfaatlar töqnaşuvi' },
  { key: 'other', label: 'Boşqa korrupsion holat', short: 'Boşqa holatlar' },
];

export const SUBJECTS = [
  { key: 'oak_staff', label: 'OAK xodimi' },
  { key: 'council_member', label: 'Ilmiy kengaş a’zosi' },
  { key: 'secretary', label: 'Ilmiy kotib' },
  { key: 'supervisor', label: 'Ilmiy rahbar' },
  { key: 'expert', label: 'Ekspert' },
  { key: 'opponent', label: 'Rasmiy opponent' },
  { key: 'broker', label: 'Vositaçi' },
  { key: 'unknown', label: 'Noma’lum / boşqa' },
];

export const LEADERSHIP = [
  { key: 'no', label: 'Yöq', short: '' },
  { key: 'leadership', label: 'OAK rahbariyatiga taalluqli', short: 'Rahbariyat' },
  { key: 'chair', label: 'OAK raisining öziga taalluqli', short: 'Rais' },
];

/** Holat va xabar beruvçiga körinadigan izoh. tone — admin paneldagi rang */
export const STATUSES = [
  { key: 'new', label: 'Qabul qilindi', hint: 'Röyxatga olingan, körib çiqiş kutilmoqda', tone: 'info', icon: 'dot' },
  { key: 'review', label: 'Dastlabki örganiş', hint: 'Dalillar dastlabki örganilmoqda', tone: 'warn', icon: 'progress' },
  { key: 'investigation', label: 'Xizmat tekşiruvi', hint: 'OAK vakolati doirasida xizmat tekşiruvi ötkazilmoqda', tone: 'warn', icon: 'search' },
  { key: 'referred', label: 'Vakolatli organga yuborildi', hint: 'Qonunbuzarlik alomatlari aniqlanib, vakolatli organga yuborildi', tone: 'info', icon: 'send' },
  { key: 'closed', label: 'Yakunlandi', hint: 'Körib çiqiş yakunlandi, natija qayd etildi', tone: 'good', icon: 'done' },
  { key: 'rejected', label: 'Tasdiqlanmadi', hint: 'Xabarda keltirilgan holatlar tasdiqlanmadi', tone: 'bad', icon: 'reject' },
];

export const CURRENCIES = ['UZS', 'USD', 'EUR', 'RUB'];

export const FILE_LIMITS = { count: 5, each: 20 * 1024 * 1024, total: 50 * 1024 * 1024 };

/** Matn uzunligi chegaralari */
export const TEXT_LIMITS = { description: 20000, descriptionMin: 30, message: 5000, note: 5000 };

const index = (list) => Object.fromEntries(list.map((x) => [x.key, x]));
export const CATEGORY = index(CATEGORIES);
export const SUBJECT = index(SUBJECTS);
export const LEADER = index(LEADERSHIP);
export const STATUS = index(STATUSES);

/** Voqea turlari: jurnal va xabar beruvçi sahifasi uçun */
export const EVENT_LABEL = {
  created: 'Xabar qabul qilindi',
  legacy: 'Eski formadan köçirildi',
  view: 'Xabar oçildi',
  status: 'Holat özgardi',
  note: 'Ichki izoh',
  reply: 'Xabar beruvçiga javob',
  reporter_message: 'Xabar beruvçidan qöşimça ma’lumot',
  file_download: 'Fayl yuklab olindi',
  unlock: 'Bölim oçildi',
};
