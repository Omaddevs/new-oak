// =====================================================================
// Sayt kontenti. BARCHA ma'lumotlar https://oak.uz/ saytidan olingan
// (04.11.2026 holatiga). Har bir blok ustida manba sahifasi ko'rsatilgan.
// Ichki sahifalar tayyor bo'lganda href'larni o'z route'laringizga almashtiring.
// =====================================================================

const OAK = 'https://oak.uz';

// Manba: oak.uz sarlavhasi va https://oak.uz/contact
export const ORG = {
  line1: 'O‘zbekiston Respublikasi',
  line2: 'Fanlar akademiyasi huzuridagi',
  line3: 'Oliy attestatsiya',
  line4: 'komissiyasi',
  fullName: 'O‘zbekiston Respublikasi Fanlar akademiyasi huzuridagi Oliy attestatsiya komissiyasi',
  heroTop: 'O‘zbekiston Respublikasi Fanlar akademiyasi huzuridagi',
  heroMain: 'Oliy attestatsiya komissiyasi',
  phone: '(95) 146-28-83',
  phoneHref: 'tel:+998951462883',
  trustPhone: '(95) 193-11-43', // Ishonch telefoni
  trustPhoneHref: 'tel:+998951931143',
  fax: '(95) 193-11-43',
  email: 'info@oak.uz',
  address: '100047, Toshkent shahri, akademik Yahyo G‘ulomov ko‘chasi, 70',
  workHours: 'dushanba-juma, 10:00-19:00',
  transport: '№10, 16, 21, 28, 30, 44, 72, 80 (avtobuslar). Bekatlar: 6-sonli shahar tug‘ruqxonasi va Fransiya elchixonasi',
  contactUrl: '/boglanish',
  mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1498.5555256532418!2d69.28540185801623!3d41.30644769481795!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x38ae8b00cabe6ec5%3A0x9bc92b2e38369789!2sVysshaya+Attestatsionnaya+Komissiya+Ruz!5e0!3m2!1sen!2sus!4v1553923514131!5m2!1sen!2sus',
  site: OAK,
};

// Manba: oak.uz "Biz bilan bog‘laning" bloki (saytda faqat shu ikki tarmoq bor)
export const SOCIALS = [
  { icon: 'facebook', label: 'Facebook', handle: 'OAK.UZ', href: 'https://www.facebook.com/oakuzbekistan/' },
  { icon: 'telegram', label: 'Telegram', handle: 'OAK.UZ', href: 'https://t.me/attestatsiya' },
];

// Manba: oak.uz yuqori panel
export const QUICK_LINKS = [
  { title: 'Talablarga muvofiqligi', href: '/talablarga-muvofiqligi' },
  { title: 'Sayt xaritasi', href: '/sayt-xaritasi' },
  { title: 'Antikorrupsiya', href: '/korrupsiyaga-qarshi-kurash' },
  { title: 'Davlat ramzlari', href: '/davlat-ramzlari' },
  { title: 'Tahliliy materiallar', href: '/tahliliy-materiallar' },
  { title: 'Fan tarmoqlari', href: '/fan-tarmoqlari' },
];

export const LANGS = ['O‘zbekcha', 'Ўзбекча', 'Русский', 'English'];

// Manba: oak.uz asosiy menyusi (nomlar va havolalar bir xil)
export const NAV = [
  {
    title: 'Oliy attestatsiya komissiyasi',
    children: [
      { title: 'Faoliyatning huquqiy asoslari', href: '/faoliyatning-huquqiy-asoslari' },
      { title: 'OAK tuzilmasi', href: '/oak-tuzilmasi' },
      { title: 'Rahbariyat', href: '/rahbariyat' },
      { title: 'Tarkibiy tuzilma', href: '/tarkibiy-tuzilma' },
      { title: 'Bo‘sh ish o‘rinlari', href: '/bosh-ish-orinlari' },
    ],
  },
  {
    title: 'Faoliyat',
    children: [
      { title: 'Tez-tez beriladigan savollarga javoblar', href: '/tez-tez-beriladigan-savollarga-javoblar' },
      { title: 'Raqamli hukumat', href: '/raqamli-hukumat' },
      { title: 'Yoshlar siyosati', href: '/yoshlar-siyosati' },
      { title: 'Yoshlar siyosati: tadbirlar', href: '/yoshlar-siyosati-tadbirlar' },
      { title: 'Gender tenglik', href: '/gender-tenglik' },
      { title: 'Gender tenglik: tadbirlar', href: '/gender-tenglik-tadbirlar' },
      { title: 'Tanlovlar va tenderlar', href: '/tanlovlar-va-tenderlar' },
      { title: 'Davlat xaridlari', href: '/davlat-xaridlari' },
    ],
  },
  {
    title: 'Hujjatlar',
    children: [
      { title: 'O‘zbekiston Respublikasi Qonunlari', href: '/ozbekiston-respublikasi-qonunlari' },
      { title: 'O‘zbekiston Respublikasi Prezidentining qarorlari va farmonlari', href: '/prezident-qarorlari-va-farmonlari' },
      { title: 'O‘zbekiston Respublikasi Vazirlar Mahkamasi qarorlari', href: '/vazirlar-mahkamasi-qarorlari' },
      { title: 'Idoraviy normativ-huquqiy hujjatlar', href: '/idoraviy-normativ-huquqiy-hujjatlar' },
      { title: 'Hujjat loyihalari', href: '/hujjat-loyihalari' },
      { title: 'Kuchini yo‘qotgan me’yoriy hujjatlar', href: '/kuchini-yoqotgan-meyoriy-hujjatlar' },
      { title: 'Me’yoriy-texnik hujjatlar', href: '/meyoriy-texnik-hujjatlar' },
      { title: 'O‘zbekiston Respublikasi Hukumatining bitim va xalqaro shartnomalari', href: '/hukumat-bitim-va-xalqaro-shartnomalari' },
    ],
  },
  {
    title: 'Himoya e’lonlari',
    children: [
      { title: 'Himoya haqidagi e’lonlar', href: '/himoya-elonlari' },
      { title: 'Himoya haqidagi e’lonlar (Mustaqil ilmiy kengash bo‘yicha)', href: '/himoya-elonlari-mustaqil-ilmiy-kengash' },
    ],
  },
  {
    title: 'Ilmiy kengash',
    children: [
      { title: 'Aniq va tabiiy fanlar yo‘nalishi', href: '/aniq-va-tabiiy-fanlar-yonalishi' },
      { title: 'Ijtimoiy-gumanitar fanlar yo‘nalishi', href: '/ijtimoiy-gumanitar-fanlar-yonalishi' },
      { title: 'Tibbiyot fanlari yo‘nalishi', href: '/tibbiyot-fanlari-yonalishi' },
    ],
  },
  {
    title: 'Raqamli hukumat',
    children: [
      { title: 'Davlat xizmatlari ro‘yxati', href: '/davlat-xizmatlari-royxati' },
      { title: 'Ochiq ma’lumotlar to‘plami', href: '/ochiq-malumotlar-toplami' },
      { title: 'Ochiq ma’lumotlar PF-6247', href: '/ochiq-malumotlar-pf-6247' },
      { title: 'Byudjet jarayoni ochiqligi', href: '/byudjet-jarayoni-ochiqligi' },
      { title: 'Ochiqlik indeksi', href: '/ochiqlik-indeksi' },
      { title: 'Davlat xizmatlari reestri', href: '/davlat-xizmatlari-reestri' },
      { title: 'Taklif va muhokamalar forumi', href: '/muhokamalar-forumi' },
    ],
  },
  {
    title: 'Axborot xizmati',
    children: [
      { title: 'Voqealar taqvimi (Yangiliklar)', href: '/yangiliklar' },
      { title: 'E’lonlar', href: '/yangiliklar?tur=elon' },
      { title: 'Matbuot', href: '/matbuot' },
      { title: 'Mediateka', href: '/mediateka/video' },
      { title: 'OAK Byulleteni', href: '/oak-byulleteni' },
      { title: 'Matbuot xizmati bilan bog‘lanish', href: '/matbuot-xizmati-bilan-boglanish' },
      { title: 'OAV vakillarini akkreditatsiya qilish', href: '/oav-vakillarini-akkreditatsiya-qilish' },
      { title: 'OAV oliy o‘quv yurtidan keyingi ta’lim haqida', href: '/oav-oliy-oquv-yurtidan-keyingi-talim-haqida' },
      { title: 'Murojaatlar bilan ishlash', href: '/murojaatlar-bilan-ishlash' },
      { title: 'Veb-saytni yuritish', href: '/veb-saytni-yuritish' },
    ],
  },
  { title: 'Bog‘lanish', href: '/boglanish' },
];

// Yuqori menyuga sig'maydigan bo'limlar (oak.uz yon menyusi): ichki sahifalar yon paneli, yon oyna va sayt xaritasida
export const SECTION_MENUS = [
  {
    title: 'Antikorrupsiya',
    children: [
      { title: 'Korrupsiyaga qarshi kurash', href: '/korrupsiyaga-qarshi-kurash' },
      { title: 'Amalga oshirilgan tadbirlar', href: '/korrupsiyaga-qarshi-tadbirlar' },
      { title: 'Normativ-huquqiy hujjatlar', href: '/korrupsiyaga-qarshi-hujjatlar' },
      { title: 'Onlayn murojaat', href: '/korrupsiyaga-qarshi-murojaat' },
      { title: 'Hisobotlar', href: '/korrupsiya-hisobotlari' },
    ],
  },
  {
    title: 'Ixtisosliklar ro‘yxati',
    children: [
      { title: 'Fan tarmoqlari', href: '/fan-tarmoqlari' },
      { title: 'Ixtisosliklar shifri', href: '/ixtisosliklar-shifri' },
      { title: 'Ixtisosliklar ro‘yxati', href: '/ixtisosliklar-royxati' },
    ],
  },
  {
    title: 'Tahlil',
    children: [
      { title: 'Tahliliy materiallar', href: '/tahliliy-materiallar' },
      { title: 'Hisobotlar', href: '/hisobotlar' },
    ],
  },
  {
    title: 'Sayt haqida',
    children: [
      { title: 'Talablarga muvofiqligi', href: '/talablarga-muvofiqligi' },
      { title: 'Davlat ramzlari', href: '/davlat-ramzlari' },
      { title: 'Sayt xaritasi', href: '/sayt-xaritasi' },
    ],
  },
];

// Manba: oak.uz "Bosh menyu" bloki
export const HERO_CARDS = [
  { icon: 'megaphone', title: 'Himoya e’lonlari', href: '/himoya-elonlari' },
  { icon: 'calendar', title: 'Himoya jarayonlari grafigi', href: '/himoya-jarayonlari-grafigi-reestri' },
  { icon: 'book', title: 'Ilmiy nashrlar ro‘yxati', href: '/ilmiy-nashrlar-royxati' },
  { icon: 'award', title: 'Davlat xizmatlari', href: '/davlat-xizmatlari-royxati' },
];

// Hero matnlari (sarlavha ikki qismga bo'lingan: gradient + oq)
export const HERO_TEXT = {
  top: ['O‘zbekiston Respublikasi', 'Fanlar akademiyasi huzuridagi'],
  accent: 'Oliy attestatsiya',
  main: 'komissiyasi',
  desc: 'Komissiya ilmiy va ilmiy-pedagogik kadrlarni attestatsiyadan o‘tkazish, ilmiy darajalar va unvonlar berish tizimini xalqaro standartlar asosida muvofiqlashtiruvchi markaziy davlat organidir',
  more: '/faoliyatning-huquqiy-asoslari',
};

// Hero chap panelidagi "Bizning platformalar" (havolalarni kerak bo'lsa almashtiring)
export const HERO_PLATFORMS = [
  { icon: 'list', title: 'Davlat xizmatlari', href: '/davlat-xizmatlari-royxati' },
  { icon: 'alert', title: 'Korrupsiyaga qarshi murojaat', href: '/korrupsiyaga-qarshi-murojaat' },
  { icon: 'forum', title: 'Muhokamalar forumi', href: '/muhokamalar-forumi' },
];

// Manba: oak.uz bosh sahifasidagi "O‘zbekiston — 2030" strategiyasi bloki
export const STRATEGY = {
  title: '“O‘zbekiston — 2030” strategiyasi',
  paragraphs: [
    '“O‘zbekiston — 2030” strategiyasi mamlakatning 2030-yilgacha bo‘lgan davrdagi taraqqiyotining ustuvor yo‘nalishlari, maqsadlari va aniq ko‘rsatkichlarini belgilab beruvchi asosiy uzoq muddatli dasturiy hujjat hisoblanadi.',
    'Strategiyaning asosiy mohiyati barqaror va inklyuziv taraqqiyotni ta’minlash, aholi farovonligini oshirish, davlatga bo‘lgan jamoatchilik ishonchini mustahkamlash hamda islohotlarni “maqsad — harakat — natija” tamoyili asosida izchil davom ettirishdan iborat.',
  ],
  source: 'O‘zbekiston Respublikasi Prezidentining PF–158-son va PF–21-son Farmonlari',
  sourceNote: '2023-yil 11-sentabrda tasdiqlangan, 2026-yil 16-fevralda yangilangan',
};

// Manba: https://oak.uz/pages/28
export const PUBLICATIONS = {
  title: '«O‘zbekiston Respublikasi Oliy attestatsiya komissiyasi Byulleteni»',
  cover: '/byulleten.jpg',
  allHref: '/oak-byulleteni',
  items: [
    { title: '2026-yil 2-soni', href: `${OAK}/userfiles/files/2026-2-son.pdf` },
    { title: '2026-yil 1-soni', href: `${OAK}/userfiles/files/2026-1-son.pdf` },
  ],
};

// Manba: oak.uz "Interaktiv xizmatlar", "Bosh menyu", "Ixtisosliklar ro‘yxati" va
// "Korrupsiyaga qarshi kurashish" bloklari
export const SERVICES = [
  { icon: 'list', title: 'OAK davlat xizmatlari ro‘yxati', href: '/davlat-xizmatlari-royxati' },
  { icon: 'calendar', title: 'Himoya jarayonlari grafigi reestri', href: '/himoya-jarayonlari-grafigi-reestri' },
  { icon: 'book', title: 'Tavsiya etilgan ilmiy nashrlar ro‘yxati', href: '/ilmiy-nashrlar-royxati' },
  { icon: 'clipboard', title: 'Ixtisosliklar ro‘yxati', href: '/ixtisosliklar-royxati' },
  { icon: 'users', title: 'Rayosat majlislari', href: '/rayosat-majlislari' },
  { icon: 'alert', title: 'Korrupsiya holatlari bo‘yicha onlayn murojaat', href: '/korrupsiyaga-qarshi-murojaat' },
  { icon: 'forum', title: 'Taklif va muhokamalar forumi', href: '/muhokamalar-forumi' },
  { icon: 'help', title: 'Ko‘p beriladigan savollar', href: '/tez-tez-beriladigan-savollarga-javoblar' },
];

// Manba: oak.uz "Ochiq ma’lumotlar" bloki
export const OPEN_DATA = {
  title: 'Ochiq ma’lumotlar',
  items: [
    { color: '#0b4ea2', icon: 'database', title: 'Ochiq ma’lumotlar to‘plami', text: 'OAK ochiq ma’lumotlar to‘plami', href: '/ochiq-malumotlar-toplami' },
    { color: '#0a8a9a', icon: 'file', title: 'PF-6247 ijrosi', text: 'Prezidentning 2021 yil 16 iyundagi PF-6247-son Farmoni ijrosi bo‘yicha', href: '/ochiq-malumotlar-pf-6247' },
    { color: '#5f88b8', icon: 'chart', title: 'Byudjet jarayoni ochiqligi', text: 'OAK byudjet jarayoni ochiqligi', href: '/byudjet-jarayoni-ochiqligi' },
    { color: '#4a5d80', icon: 'list', title: 'Davlat xizmatlari reestri', text: 'Davlat xizmatlarini ko‘rsatish bo‘yicha ochiq ma’lumotlar reestri', href: '/davlat-xizmatlari-reestri' },
  ],
};

// Manba: oak.uz "Ko‘rsatkichlar" va "Murojaatlar" bloklari; fan tarmoqlari soni — oak.uz/pages/33
export const STATS = [
  { value: 7535, label: 'Ilmiy darajalarda tasdiqlanganlar', icon: 'cap' },
  { value: 1863, label: 'Fan doktori (DSc)', icon: 'award' },
  { value: 5672, label: 'Falsafa doktori (PhD)', icon: 'book' },
  { value: 5695, label: 'Ilmiy unvonlarda tasdiqlanganlar', icon: 'shield' },
  { value: 140, label: 'Kelib tushgan murojaatlar', icon: 'mail' },
  { value: 140, label: 'Ko‘rib chiqilgan murojaatlar', icon: 'clipboard' },
  { value: 0, label: 'Ko‘rib chiqish jarayonidagi murojaatlar', icon: 'forum' },
  { value: 22, label: 'Fan tarmoqlari', icon: 'atom' },
];

// Manba: https://oak.uz/pages/33 (shifr, nom, qisqartma)
export const FIELDS_URL = '/fan-tarmoqlari';
export const SPECIALTIES_URL = '/ixtisosliklar-royxati';
export const FIELDS = [
  { code: '01.00.00', short: 'FM', title: 'Fizika-matematika fanlari', icon: 'atom' },
  { code: '02.00.00', short: 'K', title: 'Kimyo fanlari', icon: 'flask' },
  { code: '03.00.00', short: 'B', title: 'Biologiya fanlari', icon: 'leaf' },
  { code: '04.00.00', short: 'GM', title: 'Geologiya-mineralogiya fanlari', icon: 'globe' },
  { code: '05.00.00', short: 'T', title: 'Texnika fanlari', icon: 'gear' },
  { code: '06.00.00', short: 'Qx', title: 'Qishloq xo‘jaligi fanlari', icon: 'leaf' },
  { code: '07.00.00', short: 'Tar', title: 'Tarix fanlari', icon: 'feather' },
  { code: '08.00.00', short: 'I', title: 'Iqtisodiyot fanlari', icon: 'chart' },
  { code: '09.00.00', short: 'F', title: 'Falsafa fanlari', icon: 'brain' },
  { code: '10.00.00', short: 'Fil', title: 'Filologiya fanlari', icon: 'book' },
  { code: '11.00.00', short: 'Gr', title: 'Geografiya fanlari', icon: 'globe' },
  { code: '12.00.00', short: 'Yu', title: 'Yuridik fanlar', icon: 'scale' },
  { code: '13.00.00', short: 'Ped', title: 'Pedagogika fanlari', icon: 'cap' },
  { code: '14.00.00', short: 'Tib', title: 'Tibbiyot fanlari', icon: 'heart' },
  { code: '15.00.00', short: 'Far', title: 'Farmatsevtika fanlari', icon: 'pill' },
  { code: '16.00.00', short: 'V', title: 'Veterinariya fanlari', icon: 'paw' },
  { code: '17.00.00', short: 'San', title: 'San’atshunoslik fanlari', icon: 'palette' },
  { code: '18.00.00', short: 'A', title: 'Arxitektura', icon: 'building' },
  { code: '19.00.00', short: 'P', title: 'Psixologiya fanlari', icon: 'brain' },
  { code: '22.00.00', short: 'S', title: 'Sotsiologiya fanlari', icon: 'users' },
  { code: '23.00.00', short: 'Ss', title: 'Siyosiy fanlar', icon: 'megaphone' },
  { code: '24.00.00', short: 'Isl', title: 'Islomshunoslik fanlari', icon: 'book' },
];

// Manba: oak.uz "Foydali resurslar" bloki (logolar public/useful/ da)
export const PARTNERS = [
  { name: 'gov.uz', desc: 'O‘zbekiston Respublikasining Hukumat portali', href: 'http://gov.uz', logo: '/useful/1554035300.png' },
  { name: 'senat.uz', desc: 'O‘zbekiston Respublikasi Oliy Majlisi Senati', href: 'http://senat.uz/', logo: '/useful/1554035560.png' },
  { name: 'parliament.gov.uz', desc: 'O‘zbekiston Respublikasi Oliy Majlisi Qonunchilik palatasi', href: 'http://parliament.gov.uz/', logo: '/useful/1554035647.png' },
  { name: 'press-service.uz', desc: 'O‘zbekiston Respublikasi Prezidentining rasmiy veb sayti', href: 'http://press-service.uz/', logo: '/useful/1554035766.png' },
  { name: 'lex.uz', desc: 'O‘zbekiston Respublikasi Qonun hujjatlari ma’lumotlari milliy bazasi', href: 'https://lex.uz/', logo: '/useful/1601358318.png' },
  { name: 'uzbekcoders.uz', desc: 'Bir million dasturchi', href: 'https://uzbekcoders.uz/', logo: '/useful/programmer.jpg' },
];

// Manba: https://oak.uz/pages/126 — "Ko‘p beriladigan savollar" (javoblar qisqartirilmagan holda)
export const FAQ_URL = '/tez-tez-beriladigan-savollarga-javoblar'; // ichki sahifa (to'liq ro'yxat)
export const FAQ = [
  {
    q: 'Falsafa doktori (PhD) ilmiy darajasini olish uchun nechta ilmiy maqola chop etilgan bo‘lishi kerak?',
    a: [
      'Falsafa doktori (PhD) ilmiy darajasini olish uchun tayyorlangan dissertatsiya bo‘yicha e’lon qilingan ilmiy ishlarning umumiy soni 7 tadan kam bo‘lmasligi kerak. Ulardan kamida 3 ta ilmiy maqola (jumladan nufuzli xorijiy ilmiy jurnallarda 1 ta maqola).',
      'Dissertatsiya natijalarining xalqaro va respublika ilmiy va ilmiy-amaliy konferensiyalarida keng muhokamasi asosida, jumladan kamida 2 tadan material (maqola, ma’ruza yoki ma’ruza tezisi) xalqaro konferensiya materiallari to‘plamida e’lon qilingan bo‘lishi shart.',
    ],
  },
  {
    q: 'Fan doktori (DSc) ilmiy darajasini olish uchun nechta ilmiy maqola chop etilgan bo‘lishi kerak?',
    a: [
      'Fan doktori (DSc) ilmiy darajasini olish uchun tayyorlangan dissertatsiya bo‘yicha e’lon qilingan ilmiy ishlarning umumiy soni 15 tadan kam bo‘lmasligi hamda ulardan Ro‘yxatga kiritilgan ilmiy nashrlarda kamida 10 ta maqola, ulardan 1 tasi tegishli fan tarmog‘i rivojlangan xorijiy mamlakatlarning nufuzli ixtisoslashgan ilmiy jurnallarida e’lon qilingan bo‘lishi kerak.',
      'Dissertatsiya natijalarining xalqaro va respublika ilmiy va ilmiy-amaliy konferensiyalarida keng muhokamasi asosida, jumladan kamida 2 tadan material (maqola, ma’ruza yoki ma’ruza tezisi) xalqaro konferensiya materiallari to‘plamida e’lon qilingan bo‘lishi shart.',
      'Ijtimoiy-gumanitar fanlari sohalari bo‘yicha dissertatsiya natijalari yuzasidan monografiya e’lon qilinishi kerak.',
    ],
  },
  {
    q: 'Dissertatsiya ishi nechta bobdan iborat bo‘lishi kerak?',
    a: [
      'Fan doktori (DSc) ilmiy darajasini olish uchun tayyorlangan dissertatsiya kirish qismi, kamida to‘rtta bob, asosiy xulosalar va foydalanilgan adabiyotlar ro‘yxatidan iborat bo‘lgan shaklda rasmiylashtiriladi. Dissertatsiyaning matni 100 varaqdan (varaqning oldi va orqa tomoniga matn tushiriladi) oshmasligi kerak (foydalanilgan adabiyotlar ro‘yxati va ilovalar ko‘rsatilgan hajmga kirmaydi).',
      'Falsafa doktori (PhD) ilmiy darajasini olish uchun tayyorlangan dissertatsiya kirish qismi, kamida uchta bob, asosiy xulosalar va foydalanilgan adabiyotlar ro‘yxatidan iborat bo‘lgan shaklda rasmiylashtiriladi. Dissertatsiyaning matni 60 varaqdan (varaqning oldi va orqa tomoniga matn tushiriladi) oshmasligi kerak (foydalanilgan adabiyotlar ro‘yxati va ilovalar ko‘rsatilgan hajmga kirmaydi).',
      'Ijtimoiy-gumanitar fanlar sohasidagi dissertatsiya hajmi ko‘pi bilan 30 foizga oshirilishi mumkin.',
    ],
  },
  {
    q: 'Qanday holatda ilmiy ma’ruza shaklida himoya qilishga ruxsat beriladi?',
    a: [
      'Ilmiy ma’ruza shaklida faqat fan doktori (DSc) ilmiy darajasini olish uchun tayyorlangan dissertatsiyani yoqlashga ruxsat beriladi.',
      'Ilmiy ishning ahamiyati, ilmiy ma’ruza shaklida dissertatsiyani himoya qilishning maqsadga muvofiqligi to‘g‘risidagi xulosalar izlanuvchining asosiy tadqiqotlari o‘tkazilgan muassasa tomonidan beriladi. Ilmiy ma’ruza shaklidagi dissertatsiyani himoya qilish uchun OAK Rayosatining ruxsati bo‘lishi zarur.',
    ],
  },
  {
    q: 'Ilmiy daraja olganligi to‘g‘risidagi diplom yo‘qotilgan taqdirda yangisi beriladimi?',
    a: [
      'Ilmiy darajani tasdiqlovchi diplom yo‘qolgan yoki yaroqsiz holga kelgan taqdirda, OAK tomonidan manfaatdor shaxsning arizasiga muvofiq uning dublikati beriladi. Arizaga quyidagi hujjatlar ilova qilinadi: fuqarolik pasportining nusxasi; hujjat yo‘qolganligi to‘g‘risida respublika markaziy gazetasida berilgan e’lon nusxasi (agar yo‘qolgan bo‘lsa); topilmalar byurosining tegishli ma’lumotnomasi (agar yo‘qolgan bo‘lsa).',
    ],
  },
  {
    q: 'Ilmiy unvon attestatlari necha kunda rasmiylashtiriladi?',
    a: ['OAK Rayosatining ilmiy unvon berish to‘g‘risidagi qarori qabul qilingan kundan e’tiboran kuchga kiradi va 1 oy muddatda attestat rasmiylashtiriladi.'],
  },
];

// Manba: oak.uz pastki qism
export const COPYRIGHT_NOTE = 'Veb-saytdan olingan maʼlumotlar chop etilganda veb-saytga havola qilish majburiy.';
