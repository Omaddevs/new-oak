// "Ekspert bo'lish uchun ariza" (Ilmiy ekspertlar milliy reyestri) — tanlov ro'yxatlari, holatlar va cheklovlar.
// Yagona manba: sayt formasi (src/components/expert), API va admin panel shu faylni ishlatadi.
// Bu fayl hech narsaga bog'liq emas (client komponentlar ham import qiladi).

const list = (items) => items.map(([value, label]) => ({ value, label }));
const index = (items) => Object.fromEntries(items.map((i) => [i.value, i]));

export const GENDERS = list([['male', 'Erkak'], ['female', 'Ayol']]);

// Davlatlar ro'yxati: O'zbekiston birinchi, qolgani alifbo tartibida. Ro'yxatda yo'q davlat — "Boşqa"
export const COUNTRIES = list([
  ['UZ', 'Özbekiston Respublikasi'],
  ['AF', 'Afğoniston'], ['US', 'AQŞ'], ['AZ', 'Ozarbayjon'], ['GB', 'Buyuk Britaniya'], ['BY', 'Belarus'],
  ['AE', 'BAA'], ['FR', 'Fransiya'], ['DE', 'Germaniya'], ['IN', 'Hindiston'], ['ES', 'Ispaniya'], ['IT', 'Italiya'],
  ['IL', 'Isroil'], ['JP', 'Yaponiya'], ['KR', 'Janubiy Koreya'], ['KZ', 'Qozoğiston'], ['KG', 'Qirğiziston'],
  ['CN', 'Xitoy'], ['LV', 'Latviya'], ['LT', 'Litva'], ['MY', 'Malayziya'], ['EG', 'Misr'], ['MN', 'Mongoliya'],
  ['NL', 'Niderlandiya'], ['PK', 'Pokiston'], ['PL', 'Polşa'], ['RU', 'Rossiya'], ['SA', 'Saudiya Arabistoni'],
  ['SG', 'Singapur'], ['TJ', 'Tojikiston'], ['TR', 'Turkiya'], ['TM', 'Turkmaniston'], ['UA', 'Ukraina'],
  ['HU', 'Vengriya'], ['CZ', 'Çexiya'], ['CA', 'Kanada'], ['AT', 'Avstriya'], ['AU', 'Avstraliya'],
  ['BE', 'Belgiya'], ['CH', 'Şveytsariya'], ['SE', 'Şvetsiya'], ['FI', 'Finlandiya'], ['EE', 'Estoniya'], ['IR', 'Eron'],
  ['OTHER', 'Boşqa davlat'],
]);

export const REGIONS = [
  'Toşkent şahri', 'Toşkent viloyati', 'Andijon viloyati', 'Buxoro viloyati', 'Farğona viloyati', 'Jizzax viloyati',
  'Xorazm viloyati', 'Namangan viloyati', 'Navoiy viloyati', 'Qaşqadaryo viloyati', 'Qoraqalpoğiston Respublikasi',
  'Samarqand viloyati', 'Sirdaryo viloyati', 'Surxondaryo viloyati',
];

export const ORG_TYPES = list([
  ['university', 'Oliy ta’lim muassasasi'],
  ['institute', 'Ilmiy-tadqiqot instituti'],
  ['academy', 'Fanlar akademiyasi'],
  ['state', 'Davlat taşkiloti'],
  ['private', 'Xususiy ilmiy taşkilot'],
  ['international', 'Xalqaro taşkilot'],
  ['other', 'Boşqa'],
]);

export const POSITIONS = list([
  ['professor', 'Professor'],
  ['docent', 'Dotsent'],
  ['senior', 'Katta ilmiy xodim'],
  ['leading', 'Yetakçi ilmiy xodim'],
  ['chief', 'Boş ilmiy xodim'],
  ['researcher', 'Ilmiy xodim'],
  ['head', 'Kafedra mudiri'],
  ['dean', 'Dekan'],
  ['vicerector', 'Prorektor'],
  ['other', 'Boşqa'],
]);

export const EDU_LEVELS = list([['bachelor', 'Bakalavr'], ['master', 'Magistratura'], ['specialist', 'Mutaxassis (5 yillik)'], ['other', 'Boşqa']]);

export const DEGREES = list([['phd', 'PhD'], ['dsc', 'DSc'], ['candidate', 'Fan nomzodi'], ['doctor', 'Fan doktori'], ['foreign', 'Xorijiy ekvivalent'], ['none', 'Mavjud emas']]);

export const TITLES = list([['professor', 'Professor'], ['docent', 'Dotsent'], ['senior', 'Katta ilmiy xodim'], ['none', 'Mavjud emas']]);

// 4.1. Umumiy fan yo'nalishlari (TZ bo'yicha 23 ta)
export const SCIENCE_FIELDS = list([
  ['01', 'Fizika-matematika fanlari'], ['02', 'Kimyo fanlari'], ['03', 'Biologiya fanlari'], ['11', 'Geografiya fanlari'],
  ['04', 'Geologiya-mineralogiya fanlari'], ['05', 'Texnika fanlari'], ['06', 'Qişloq xöjaligi fanlari'],
  ['16', 'Veterinariya fanlari'], ['08', 'Iqtisodiyot fanlari'], ['09', 'Falsafa fanlari'], ['07', 'Tarix fanlari'],
  ['12', 'Yuridik fanlar'], ['13', 'Pedagogika fanlari'], ['10', 'Filologiya fanlari'], ['17', 'San’atşunoslik fanlari'],
  ['18', 'Arxitektura fanlari'], ['14', 'Tibbiyot fanlari'], ['15', 'Farmatsevtika fanlari'], ['19', 'Psixologiya fanlari'],
  ['23', 'Siyosiy fanlar'], ['22', 'Sotsiologiya fanlari'], ['24', 'Islomşunoslik fanlari'], ['21', 'Harbiy fanlar'],
  ['other', 'Boşqa tegişli ilmiy yönalişlar'],
]);

// 4.4. Qaysi darajadagi dissertatsiyalarni baholay oladi
export const EVAL_LEVELS = list([['phd', 'PhD dissertatsiyalari'], ['dsc', 'DSc dissertatsiyalari'], ['both', 'Har ikkala daraja']]);

export const EVAL_FORMATS = list([['online', 'Onlayn'], ['offline', 'Oflayn (yuzma-yuz)'], ['mixed', 'Aralaş (ikkalasi ham)']]);

export const LANGUAGES = list([
  ['uz', 'Özbek tili'], ['ru', 'Rus tili'], ['en', 'Ingliz tili'], ['de', 'Nemis tili'], ['fr', 'Fransuz tili'],
  ['tr', 'Turk tili'], ['ar', 'Arab tili'], ['zh', 'Xitoy tili'], ['ko', 'Koreys tili'], ['ja', 'Yapon tili'],
  ['kk', 'Qozoq tili'], ['tg', 'Tojik tili'], ['kaa', 'Qoraqalpoq tili'], ['other', 'Boşqa til'],
]);
export const LANG_LEVELS = list([['basic', 'Boşlanğiç'], ['mid', 'Örtaça'], ['high', 'Yuqori'], ['native', 'Ona tili']]);

export const COMPETENCES = list([
  ['review', 'Dissertatsiyalarni ekspertizadan ötkaziş'],
  ['novelty', 'Ilmiy yangilik va amaliy ahamiyatni baholaş'],
  ['integrity', 'Akademik halollik va plagiatni aniqlaş'],
  ['conclusion', 'Dalillarga asoslangan ekspert xulosasini tayyorlaş'],
]);
export const COMPETENCE_LEVELS = list([['1', 'Boşlanğiç'], ['2', 'Örtaça'], ['3', 'Yuqori']]);

export const CERTS = list([
  ['expertise', 'Ilmiy ekspertiza böyiça malaka oşirgan'],
  ['integrity', 'Akademik halollik böyiça treningdan ötgan'],
  ['council', 'Ilmiy kengaş a’zosi sifatida tajribaga ega'],
  ['opponent', 'Rasmiy opponent sifatida tajribaga ega'],
  ['other', 'Boşqa (izohda yozing)'],
]);

export const MONTHS = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];

// 5.1. Ilmiy naşrlar (raqam)
export const PUBLICATIONS = list([
  ['total', 'Jami ilmiy maqolalar soni'],
  ['last5', 'Sönggi 5 yildagi maqolalar soni'],
  ['national', 'Milliy ilmiy jurnallardagi maqolalar'],
  ['monographs', 'Monografiyalar soni'],
  ['textbooks', 'Darslik va öquv qöllanmalar'],
  ['patents', 'Patent va ixtirolar'],
  ['conferences', 'Xalqaro ilmiy konferensiyalar'],
]);
// 5.2. Ko'rsatkichlar: H-index har bir baza bo'yicha alohida
export const METRICS = list([
  ['scopusH', 'Scopus H-index'], ['wosH', 'Web of Science H-index'], ['scholarH', 'Google Scholar H-index'],
]);
// 5.3. Loyihalar va grantlar
export const PROJECTS = list([
  ['projects', 'Iştirok etgan ilmiy loyihalar soni'],
  ['intlGrants', 'Xalqaro grantlar soni'],
  ['natGrants', 'Milliy grantlar soni'],
  ['leadProjects', 'Loyiha rahbari sifatida (loyihalar soni)'],
  ['supervised', 'Rahbarlik qilingan dissertatsiyalar'],
]);
// 2.3. Professional tajriba (yil)
export const EXPERIENCE = list([
  ['total', 'Umumiy mehnat tajribasi'],
  ['science', 'Ilmiy faoliyat tajribasi'],
  ['international', 'Xalqaro ilmiy faoliyat tajribasi'],
]);

export const STATUSES = [
  { value: 'new', label: 'Yangi', hint: 'Ariza qabul qilindi va körib çiqiliş navbatida', tone: 'info', icon: 'dot' },
  { value: 'review', label: 'Körib çiqilmoqda', hint: 'Ma’lumotlar va hujjatlar tekşirilmoqda', tone: 'warn', icon: 'progress' },
  { value: 'revision', label: 'Aniqliştiriş kerak', hint: 'Ma’lumotlarni aniqliştiriş talab etiladi: siz bilan boğlanamiz', tone: 'warn', icon: 'alert' },
  { value: 'approved', label: 'Reyestrga kiritildi', hint: 'Siz Ilmiy ekspertlar milliy reyestriga kiritildingiz', tone: 'good', icon: 'done' },
  { value: 'rejected', label: 'Rad etildi', hint: 'Ariza talablarga javob bermadi', tone: 'bad', icon: 'reject' },
];

export const FILE_KINDS = {
  photo: { label: 'Profil fotosurati', types: ['jpg', 'png'], max: 5 * 1024 * 1024 },
  diploma: { label: 'Diplom nusxasi', types: ['pdf', 'jpg', 'png'], max: 10 * 1024 * 1024 },
  degree: { label: 'Ilmiy daraja diplomi', types: ['pdf'], max: 10 * 1024 * 1024 },
  title: { label: 'Ilmiy unvon guvohnomasi', types: ['pdf'], max: 10 * 1024 * 1024 },
  cv: { label: 'CV yoki obyektivka', types: ['pdf', 'doc', 'docx'], max: 10 * 1024 * 1024 },
};

export const LIMITS = {
  higher: 5, // oliy ma'lumot bosqichlari
  jobs: 10, // oldingi ish joylari
  languages: 8,
  keywordsMin: 5,
  keywordsMax: 10,
  interests: 300,
  motivationWords: 100,
  filesTotal: 40 * 1024 * 1024,
};

export const GENDER = index(GENDERS);
export const COUNTRY = index(COUNTRIES);
export const ORG_TYPE = index(ORG_TYPES);
export const POSITION = index(POSITIONS);
export const EDU_LEVEL = index(EDU_LEVELS);
export const DEGREE = index(DEGREES);
export const TITLE = index(TITLES);
export const SCIENCE_FIELD = index(SCIENCE_FIELDS);
export const EVAL_LEVEL = index(EVAL_LEVELS);
export const EVAL_FORMAT = index(EVAL_FORMATS);
export const LANGUAGE = index(LANGUAGES);
export const LANG_LEVEL = index(LANG_LEVELS);
export const COMPETENCE_LEVEL = index(COMPETENCE_LEVELS);
export const CERT = index(CERTS);
export const STATUS = index(STATUSES);

/** Ixtisoslik shifri: 08.00.01 */
export const SPECIALTY_CODE = /^\d{2}\.\d{2}\.\d{2}$/;

/** Ixtisoslik şifridan fan sohasi (şifrning birinçi ikki raqami): 08.00.01 → '08' */
export const fieldOfCode = (code) => {
  const k = String(code ?? '').slice(0, 2);
  return SCIENCE_FIELD[k] ? k : '';
};

/** ORCID: 0000-0002-1825-0097 — oxirgi belgi ISO 7064 11,2 nazorat raqami */
export function isOrcid(v) {
  const s = String(v ?? '').trim().replace(/^https?:\/\/(www\.)?orcid\.org\//i, '');
  if (!/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/.test(s)) return false;
  const digits = s.replace(/-/g, '');
  let total = 0;
  for (const ch of digits.slice(0, 15)) total = (total + Number(ch)) * 2;
  const check = (12 - (total % 11)) % 11;
  return digits[15] === (check === 10 ? 'X' : String(check));
}
export const orcidId = (v) => String(v ?? '').trim().replace(/^https?:\/\/(www\.)?orcid\.org\//i, '');

/** Scopus Author ID: 10–11 raqam yoki scopus.com havolasi (authorId=...) */
export function scopusId(v) {
  const s = String(v ?? '').trim();
  const m = s.match(/authorId=(\d{8,12})/i) ?? s.match(/^(\d{8,12})$/);
  return m ? m[1] : '';
}

/** Ish davrlaridan umumiy tajriba (yil, bir xil oylar bir marta hisoblanadi). Sana: YYYY-MM-DD yoki YYYY-MM */
export function totalExperienceYears(periods, today = new Date()) {
  const months = new Set();
  const toMonth = (v) => {
    const m = String(v ?? '').match(/^(\d{4})-(\d{2})/);
    return m ? Number(m[1]) * 12 + Number(m[2]) - 1 : null;
  };
  const now = today.getFullYear() * 12 + today.getMonth();
  for (const p of periods) {
    const from = toMonth(p.from);
    const to = p.current ? now : toMonth(p.to);
    if (from == null || to == null || to < from || to - from > 70 * 12) continue;
    for (let i = from; i <= Math.min(to, now); i += 1) months.add(i);
  }
  return Math.round((months.size / 12) * 10) / 10;
}

export const wordCount = (s) => String(s ?? '').trim().split(/\s+/).filter(Boolean).length;
