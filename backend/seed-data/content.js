// =====================================================================
// Sayt kontenti. BARCHA ma'lumotlar https://oak.uz/ saytidan olingan
// (04.11.2026 holatiga). Har bir blok ustida manba sahifasi ko'rsatilgan.
// Ichki sahifalar tayyor bo'lganda href'larni o'z route'laringizga almashtiring.
// =====================================================================

const OAK = 'https://oak.uz';

// Manba: oak.uz sarlavhasi va https://oak.uz/contact
export const ORG = {
  line1: 'Özbekiston Respublikasi',
  line2: 'Fanlar akademiyasi huzuridagi',
  line3: 'Oliy attestatsiya',
  line4: 'komissiyasi',
  fullName: 'Özbekiston Respublikasi Fanlar akademiyasi huzuridagi Oliy attestatsiya komissiyasi',
  heroTop: 'Özbekiston Respublikasi Fanlar akademiyasi huzuridagi',
  heroMain: 'Oliy attestatsiya komissiyasi',
  phone: '(95) 146-28-83',
  phoneHref: 'tel:+998951462883',
  trustPhone: '(95) 193-11-43', // Ishonch telefoni
  trustPhoneHref: 'tel:+998951931143',
  fax: '(95) 193-11-43',
  email: 'info@oak.uz',
  address: '100047, Toşkent şahri, akademik Yahyo Ğulomov köçasi, 70',
  workHours: 'duşanba-juma, 10:00-19:00',
  transport: '№10, 16, 21, 28, 30, 44, 72, 80 (avtobuslar). Bekatlar: 6-sonli şahar tuğruqxonasi va Fransiya elçixonasi',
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

export const LANGS = ['Özbekça', 'Ўзбекча', 'Русский', 'English'];

// Manba: oak.uz asosiy menyusi (nomlar va havolalar bir xil)
export const NAV = [
  {
    title: 'Oliy attestatsiya komissiyasi',
    children: [
      { title: 'Faoliyatning huquqiy asoslari', href: '/faoliyatning-huquqiy-asoslari' },
      { title: 'OAK tuzilmasi', href: '/oak-tuzilmasi' },
      { title: 'Rahbariyat', href: '/rahbariyat' },
      { title: 'Tarkibiy tuzilma', href: '/tarkibiy-tuzilma' },
      { title: 'Böş iş örinlari', href: '/bosh-ish-orinlari' },
      { title: 'Ekspert böliş uçun ariza', href: '/ekspert-bolish-uchun-ariza' },
    ],
  },
  {
    title: 'Faoliyat',
    children: [
      { title: 'Tez-tez beriladigan savollarga javoblar', href: '/tez-tez-beriladigan-savollarga-javoblar' },
      { title: 'Raqamli hukumat', href: '/raqamli-hukumat' },
      { title: 'Yoşlar siyosati', href: '/yoshlar-siyosati' },
      { title: 'Yoşlar siyosati: tadbirlar', href: '/yoshlar-siyosati-tadbirlar' },
      { title: 'Gender tenglik', href: '/gender-tenglik' },
      { title: 'Gender tenglik: tadbirlar', href: '/gender-tenglik-tadbirlar' },
      { title: 'Tanlovlar va tenderlar', href: '/tanlovlar-va-tenderlar' },
      { title: 'Davlat xaridlari', href: '/davlat-xaridlari' },
    ],
  },
  {
    title: 'Hujjatlar',
    children: [
      { title: 'Özbekiston Respublikasi Qonunlari', href: '/ozbekiston-respublikasi-qonunlari' },
      { title: 'Özbekiston Respublikasi Prezidentining qarorlari va farmonlari', href: '/prezident-qarorlari-va-farmonlari' },
      { title: 'Özbekiston Respublikasi Vazirlar Mahkamasi qarorlari', href: '/vazirlar-mahkamasi-qarorlari' },
      { title: 'Idoraviy normativ-huquqiy hujjatlar', href: '/idoraviy-normativ-huquqiy-hujjatlar' },
      { title: 'Hujjat loyihalari', href: '/hujjat-loyihalari' },
      { title: 'Kuçini yöqotgan me’yoriy hujjatlar', href: '/kuchini-yoqotgan-meyoriy-hujjatlar' },
      { title: 'Me’yoriy-texnik hujjatlar', href: '/meyoriy-texnik-hujjatlar' },
      { title: 'Özbekiston Respublikasi Hukumatining bitim va xalqaro şartnomalari', href: '/hukumat-bitim-va-xalqaro-shartnomalari' },
    ],
  },
  {
    title: 'Himoya e’lonlari',
    children: [
      { title: 'Himoya haqidagi e’lonlar', href: '/himoya-elonlari' },
      { title: 'Himoya haqidagi e’lonlar (Mustaqil ilmiy kengaş böyiça)', href: '/himoya-elonlari-mustaqil-ilmiy-kengash' },
    ],
  },
  {
    title: 'Ilmiy kengaş',
    children: [
      { title: 'Aniq va tabiiy fanlar yönalişi', href: '/aniq-va-tabiiy-fanlar-yonalishi' },
      { title: 'Ijtimoiy-gumanitar fanlar yönalişi', href: '/ijtimoiy-gumanitar-fanlar-yonalishi' },
      { title: 'Tibbiyot fanlari yönalişi', href: '/tibbiyot-fanlari-yonalishi' },
    ],
  },
  {
    title: 'Raqamli hukumat',
    children: [
      { title: 'Davlat xizmatlari röyxati', href: '/davlat-xizmatlari-royxati' },
      { title: 'Oçiq ma’lumotlar töplami', href: '/ochiq-malumotlar-toplami' },
      { title: 'Oçiq ma’lumotlar PF-6247', href: '/ochiq-malumotlar-pf-6247' },
      { title: 'Byudjet jarayoni oçiqligi', href: '/byudjet-jarayoni-ochiqligi' },
      { title: 'Oçiqlik indeksi', href: '/ochiqlik-indeksi' },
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
      { title: 'Matbuot xizmati bilan boğlaniş', href: '/matbuot-xizmati-bilan-boglanish' },
      { title: 'OAV vakillarini akkreditatsiya qiliş', href: '/oav-vakillarini-akkreditatsiya-qilish' },
      { title: 'OAV oliy öquv yurtidan keyingi ta’lim haqida', href: '/oav-oliy-oquv-yurtidan-keyingi-talim-haqida' },
      { title: 'Murojaatlar bilan işlaş', href: '/murojaatlar-bilan-ishlash' },
      { title: 'Veb-saytni yuritiş', href: '/veb-saytni-yuritish' },
    ],
  },
  { title: 'Boğlaniş', href: '/boglanish' },
];

// Yuqori menyuga sig'maydigan bo'limlar (oak.uz yon menyusi): ichki sahifalar yon paneli, yon oyna va sayt xaritasida
export const SECTION_MENUS = [
  {
    title: 'Antikorrupsiya',
    children: [
      { title: 'Korrupsiyaga qarşi kuraş', href: '/korrupsiyaga-qarshi-kurash' },
      { title: 'Amalga oşirilgan tadbirlar', href: '/korrupsiyaga-qarshi-tadbirlar' },
      { title: 'Normativ-huquqiy hujjatlar', href: '/korrupsiyaga-qarshi-hujjatlar' },
      { title: 'Onlayn murojaat', href: '/korrupsiyaga-qarshi-murojaat' },
      { title: 'Hisobotlar', href: '/korrupsiya-hisobotlari' },
    ],
  },
  {
    title: 'Ixtisosliklar röyxati',
    children: [
      { title: 'Fan tarmoqlari', href: '/fan-tarmoqlari' },
      { title: 'Ixtisosliklar şifri', href: '/ixtisosliklar-shifri' },
      { title: 'Ixtisosliklar röyxati', href: '/ixtisosliklar-royxati' },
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
  { icon: 'book', title: 'Ilmiy naşrlar röyxati', href: '/ilmiy-nashrlar-royxati' },
  { icon: 'award', title: 'Davlat xizmatlari', href: '/davlat-xizmatlari-royxati' },
];

// Hero matnlari (sarlavha ikki qismga bo'lingan: gradient + oq)
export const HERO_TEXT = {
  top: ['Özbekiston Respublikasi', 'Fanlar akademiyasi huzuridagi'],
  accent: 'Oliy attestatsiya',
  main: 'komissiyasi',
  desc: 'Komissiya ilmiy va ilmiy-pedagogik kadrlarni attestatsiyadan ötkaziş, ilmiy darajalar va unvonlar beriş tizimini xalqaro standartlar asosida muvofiqlaştiruvçi markaziy davlat organidir',
  more: '/faoliyatning-huquqiy-asoslari',
};

// Hero chap panelidagi "Bizning platformalar" (havolalarni kerak bo'lsa almashtiring)
export const HERO_PLATFORMS = [
  { icon: 'list', title: 'Davlat xizmatlari', href: '/davlat-xizmatlari-royxati' },
  { icon: 'alert', title: 'Korrupsiyaga qarşi murojaat', href: '/korrupsiyaga-qarshi-murojaat' },
  { icon: 'forum', title: 'Muhokamalar forumi', href: '/muhokamalar-forumi' },
];

// Manba: oak.uz bosh sahifasidagi "O‘zbekiston — 2030" strategiyasi bloki
export const STRATEGY = {
  title: '“Özbekiston — 2030” strategiyasi',
  paragraphs: [
    '“Özbekiston — 2030” strategiyasi mamlakatning 2030-yilgaça bölgan davrdagi taraqqiyotining ustuvor yönalişlari, maqsadlari va aniq körsatkiçlarini belgilab beruvçi asosiy uzoq muddatli dasturiy hujjat hisoblanadi.',
    'Strategiyaning asosiy mohiyati barqaror va inklyuziv taraqqiyotni ta’minlaş, aholi farovonligini oşiriş, davlatga bölgan jamoatçilik işonçini mustahkamlaş hamda islohotlarni “maqsad — harakat — natija” tamoyili asosida izçil davom ettirişdan iborat.',
  ],
  source: 'Özbekiston Respublikasi Prezidentining PF–158-son va PF–21-son Farmonlari',
  sourceNote: '2023-yil 11-sentabrda tasdiqlangan, 2026-yil 16-fevralda yangilangan',
};

// Manba: https://oak.uz/pages/28
export const PUBLICATIONS = {
  title: '«Özbekiston Respublikasi Oliy attestatsiya komissiyasi Byulleteni»',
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
  { icon: 'list', title: 'OAK davlat xizmatlari röyxati', href: '/davlat-xizmatlari-royxati' },
  { icon: 'calendar', title: 'Himoya jarayonlari grafigi reestri', href: '/himoya-jarayonlari-grafigi-reestri' },
  { icon: 'book', title: 'Tavsiya etilgan ilmiy naşrlar röyxati', href: '/ilmiy-nashrlar-royxati' },
  { icon: 'clipboard', title: 'Ixtisosliklar röyxati', href: '/ixtisosliklar-royxati' },
  { icon: 'users', title: 'Rayosat majlislari', href: '/rayosat-majlislari' },
  { icon: 'alert', title: 'Korrupsiya holatlari böyiça onlayn murojaat', href: '/korrupsiyaga-qarshi-murojaat' },
  { icon: 'forum', title: 'Taklif va muhokamalar forumi', href: '/muhokamalar-forumi' },
  { icon: 'help', title: 'Köp beriladigan savollar', href: '/tez-tez-beriladigan-savollarga-javoblar' },
];

// Manba: oak.uz "Ochiq ma’lumotlar" bloki
export const OPEN_DATA = {
  title: 'Oçiq ma’lumotlar',
  items: [
    { color: '#0b4ea2', icon: 'database', title: 'Oçiq ma’lumotlar töplami', text: 'OAK oçiq ma’lumotlar töplami', href: '/ochiq-malumotlar-toplami' },
    { color: '#0a8a9a', icon: 'file', title: 'PF-6247 ijrosi', text: 'Prezidentning 2021 yil 16 iyundagi PF-6247-son Farmoni ijrosi böyiça', href: '/ochiq-malumotlar-pf-6247' },
    { color: '#5f88b8', icon: 'chart', title: 'Byudjet jarayoni oçiqligi', text: 'OAK byudjet jarayoni oçiqligi', href: '/byudjet-jarayoni-ochiqligi' },
    { color: '#4a5d80', icon: 'list', title: 'Davlat xizmatlari reestri', text: 'Davlat xizmatlarini körsatiş böyiça oçiq ma’lumotlar reestri', href: '/davlat-xizmatlari-reestri' },
  ],
};

// Manba: oak.uz "Ko‘rsatkichlar" va "Murojaatlar" bloklari; fan tarmoqlari soni — oak.uz/pages/33
export const STATS = [
  { value: 7535, label: 'Ilmiy darajalarda tasdiqlanganlar', icon: 'cap' },
  { value: 1863, label: 'Fan doktori (DSc)', icon: 'award' },
  { value: 5672, label: 'Falsafa doktori (PhD)', icon: 'book' },
  { value: 5695, label: 'Ilmiy unvonlarda tasdiqlanganlar', icon: 'shield' },
  { value: 140, label: 'Kelib tuşgan murojaatlar', icon: 'mail' },
  { value: 140, label: 'Körib çiqilgan murojaatlar', icon: 'clipboard' },
  { value: 0, label: 'Körib çiqiş jarayonidagi murojaatlar', icon: 'forum' },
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
  { code: '06.00.00', short: 'Qx', title: 'Qişloq xöjaligi fanlari', icon: 'leaf' },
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
  { code: '17.00.00', short: 'San', title: 'San’atşunoslik fanlari', icon: 'palette' },
  { code: '18.00.00', short: 'A', title: 'Arxitektura', icon: 'building' },
  { code: '19.00.00', short: 'P', title: 'Psixologiya fanlari', icon: 'brain' },
  { code: '22.00.00', short: 'S', title: 'Sotsiologiya fanlari', icon: 'users' },
  { code: '23.00.00', short: 'Ss', title: 'Siyosiy fanlar', icon: 'megaphone' },
  { code: '24.00.00', short: 'Isl', title: 'Islomşunoslik fanlari', icon: 'book' },
];

// Manba: oak.uz "Foydali resurslar" bloki (logolar public/useful/ da)
export const PARTNERS = [
  { name: 'gov.uz', desc: 'Özbekiston Respublikasining Hukumat portali', href: 'http://gov.uz', logo: '/useful/1554035300.png' },
  { name: 'senat.uz', desc: 'Özbekiston Respublikasi Oliy Majlisi Senati', href: 'http://senat.uz/', logo: '/useful/1554035560.png' },
  { name: 'parliament.gov.uz', desc: 'Özbekiston Respublikasi Oliy Majlisi Qonunçilik palatasi', href: 'http://parliament.gov.uz/', logo: '/useful/1554035647.png' },
  { name: 'press-service.uz', desc: 'Özbekiston Respublikasi Prezidentining rasmiy veb sayti', href: 'http://press-service.uz/', logo: '/useful/1554035766.png' },
  { name: 'lex.uz', desc: 'Özbekiston Respublikasi Qonun hujjatlari ma’lumotlari milliy bazasi', href: 'https://lex.uz/', logo: '/useful/1601358318.png' },
  { name: 'uzbekcoders.uz', desc: 'Bir million dasturçi', href: 'https://uzbekcoders.uz/', logo: '/useful/programmer.jpg' },
];

// Manba: https://oak.uz/pages/126 — "Ko‘p beriladigan savollar" (javoblar qisqartirilmagan holda)
export const FAQ_URL = '/tez-tez-beriladigan-savollarga-javoblar'; // ichki sahifa (to'liq ro'yxat)
export const FAQ = [
  {
    q: 'Falsafa doktori (PhD) ilmiy darajasini oliş uçun neçta ilmiy maqola çop etilgan bölişi kerak?',
    a: [
      'Falsafa doktori (PhD) ilmiy darajasini oliş uçun tayyorlangan dissertatsiya böyiça e’lon qilingan ilmiy işlarning umumiy soni 7 tadan kam bölmasligi kerak. Ulardan kamida 3 ta ilmiy maqola (jumladan nufuzli xorijiy ilmiy jurnallarda 1 ta maqola).',
      'Dissertatsiya natijalarining xalqaro va respublika ilmiy va ilmiy-amaliy konferensiyalarida keng muhokamasi asosida, jumladan kamida 2 tadan material (maqola, ma’ruza yoki ma’ruza tezisi) xalqaro konferensiya materiallari töplamida e’lon qilingan bölişi şart.',
    ],
  },
  {
    q: 'Fan doktori (DSc) ilmiy darajasini oliş uçun neçta ilmiy maqola çop etilgan bölişi kerak?',
    a: [
      'Fan doktori (DSc) ilmiy darajasini oliş uçun tayyorlangan dissertatsiya böyiça e’lon qilingan ilmiy işlarning umumiy soni 15 tadan kam bölmasligi hamda ulardan Röyxatga kiritilgan ilmiy naşrlarda kamida 10 ta maqola, ulardan 1 tasi tegişli fan tarmoği rivojlangan xorijiy mamlakatlarning nufuzli ixtisoslaşgan ilmiy jurnallarida e’lon qilingan bölişi kerak.',
      'Dissertatsiya natijalarining xalqaro va respublika ilmiy va ilmiy-amaliy konferensiyalarida keng muhokamasi asosida, jumladan kamida 2 tadan material (maqola, ma’ruza yoki ma’ruza tezisi) xalqaro konferensiya materiallari töplamida e’lon qilingan bölişi şart.',
      'Ijtimoiy-gumanitar fanlari sohalari böyiça dissertatsiya natijalari yuzasidan monografiya e’lon qilinişi kerak.',
    ],
  },
  {
    q: 'Dissertatsiya işi neçta bobdan iborat bölişi kerak?',
    a: [
      'Fan doktori (DSc) ilmiy darajasini oliş uçun tayyorlangan dissertatsiya kiriş qismi, kamida törtta bob, asosiy xulosalar va foydalanilgan adabiyotlar röyxatidan iborat bölgan şaklda rasmiylaştiriladi. Dissertatsiyaning matni 100 varaqdan (varaqning oldi va orqa tomoniga matn tuşiriladi) oşmasligi kerak (foydalanilgan adabiyotlar röyxati va ilovalar körsatilgan hajmga kirmaydi).',
      'Falsafa doktori (PhD) ilmiy darajasini oliş uçun tayyorlangan dissertatsiya kiriş qismi, kamida uçta bob, asosiy xulosalar va foydalanilgan adabiyotlar röyxatidan iborat bölgan şaklda rasmiylaştiriladi. Dissertatsiyaning matni 60 varaqdan (varaqning oldi va orqa tomoniga matn tuşiriladi) oşmasligi kerak (foydalanilgan adabiyotlar röyxati va ilovalar körsatilgan hajmga kirmaydi).',
      'Ijtimoiy-gumanitar fanlar sohasidagi dissertatsiya hajmi köpi bilan 30 foizga oşirilişi mumkin.',
    ],
  },
  {
    q: 'Qanday holatda ilmiy ma’ruza şaklida himoya qilişga ruxsat beriladi?',
    a: [
      'Ilmiy ma’ruza şaklida faqat fan doktori (DSc) ilmiy darajasini oliş uçun tayyorlangan dissertatsiyani yoqlaşga ruxsat beriladi.',
      'Ilmiy işning ahamiyati, ilmiy ma’ruza şaklida dissertatsiyani himoya qilişning maqsadga muvofiqligi töğrisidagi xulosalar izlanuvçining asosiy tadqiqotlari ötkazilgan muassasa tomonidan beriladi. Ilmiy ma’ruza şaklidagi dissertatsiyani himoya qiliş uçun OAK Rayosatining ruxsati bölişi zarur.',
    ],
  },
  {
    q: 'Ilmiy daraja olganligi töğrisidagi diplom yöqotilgan taqdirda yangisi beriladimi?',
    a: [
      'Ilmiy darajani tasdiqlovçi diplom yöqolgan yoki yaroqsiz holga kelgan taqdirda, OAK tomonidan manfaatdor şaxsning arizasiga muvofiq uning dublikati beriladi. Arizaga quyidagi hujjatlar ilova qilinadi: fuqarolik pasportining nusxasi; hujjat yöqolganligi töğrisida respublika markaziy gazetasida berilgan e’lon nusxasi (agar yöqolgan bölsa); topilmalar byurosining tegişli ma’lumotnomasi (agar yöqolgan bölsa).',
    ],
  },
  {
    q: 'Ilmiy unvon attestatlari neça kunda rasmiylaştiriladi?',
    a: ['OAK Rayosatining ilmiy unvon beriş töğrisidagi qarori qabul qilingan kundan e’tiboran kuçga kiradi va 1 oy muddatda attestat rasmiylaştiriladi.'],
  },
];

// Manba: oak.uz pastki qism
export const COPYRIGHT_NOTE = 'Veb-saytdan olingan maʼlumotlar çop etilganda veb-saytga havola qiliş majburiy.';
