// Manba: https://oak.uz/page/6 (Voqealar taqvimi — Yangiliklar, 1–3-sahifalar)
// va https://oak.uz/page/5 (E’lonlar, 1-sahifa). 04.11.2026 holatiga.
// type: 'yangilik' | 'elon' — oak.uz dagi bo'lim. image: null bo'lsa logo bilan placeholder.
// views (ko'rishlar soni) oak.uz da berilmaydi — qo'shilsa kartalarda avtomatik ko'rinadi.
export const NEWS_TYPES = [
  { value: 'yangilik', label: 'Yangiliklar', source: 'https://oak.uz/page/6' },
  { value: 'elon', label: 'E’lonlar', source: 'https://oak.uz/page/5' },
];

export const ALL_NEWS = [
  {
    "type": "elon",
    "title": "Rasmiy ma’lumot!",
    "excerpt": "Ayrim ijtimoiy tarmoqlar va telegramm kanallarida Oliy attestatsiya komissiyasi (OAK) faoliyati hamda attestatsiya jarayonlariga oid turli xabarlar tarqalmoqda. Shu munosabat bilan, barcha…",
    "date": "02.11.2026",
    "image": null,
    "href": "https://oak.uz/pages/34284"
  },
  {
    "type": "yangilik",
    "title": "Xalqaro ilmiy hamkorlikni rivojlantirish va tadqiqotlarning dunyoga taqdim etilishida muhim qadam",
    "excerpt": "31 oktyabr kuni Oliy attestatsiya komissiyasi raisi Munira Aminova Germaniyaning \"Leybnis nomidagi o‘tish iqtisodiyotiga ega mamlakatlarda qishloq xo‘jaligini rivojlantirish instituti\" (Leibniz…",
    "date": "31.10.2026",
    "image": "/news/oak-34239.jpg",
    "href": "https://oak.uz/pages/34239"
  },
  {
    "type": "yangilik",
    "title": "OAKda faoliyat samaradorligi va xolislik masalalari muhokama qilindi",
    "excerpt": "Oliy attestatsiya komissiyasi raisi Munira Aminova rahbarligida jamoa a’zolari ishtirokida ishchi yig‘ilish o‘tkazildi. Yig‘ilishda komissiya faoliyatini yanada samarali tashkil etish, jamoatchilikda…",
    "date": "30.10.2026",
    "image": "/news/oak-34145.jpg",
    "href": "https://oak.uz/pages/34145"
  },
  {
    "type": "yangilik",
    "title": "Rayosat yig‘ilishi munozaralarga boy o‘tdi",
    "excerpt": "Oliy attestatsiya komissiyasida navbatdagi Rayosat yig‘ilishi o‘tkazildi. Yig‘ilishda Rayosat a’zolari, OAK rahbariyati, fan yo‘nalishlariga mas’ul bosh inspektorlar hamda mas’ul xodimlar ishtirok…",
    "date": "29.10.2026",
    "image": "/news/oak-34111.jpg",
    "href": "https://oak.uz/pages/34111"
  },
  {
    "type": "yangilik",
    "title": "TAYINLOV",
    "excerpt": "O‘zbekiston Respublikasi Vazirlar Mahkamasining tegishli qarori bilan Aminova Munira Abdugafurovna O‘zbekiston Respublikasi Fanlar akademiyasi huzuridagi Oliy attestatsiya komissiyasi raisi etib…",
    "date": "28.10.2026",
    "image": "/news/oak-34033.jpg",
    "href": "https://oak.uz/pages/34033"
  },
  {
    "type": "yangilik",
    "title": "Favqulodda vaziyatlar vazirligi Akademiyasi professor-o‘qituvchilari bilan uchrashuv",
    "excerpt": "Ta’lim va ilmiy-tadqiqotlar sifatini oshirish hamda professor-o‘qituvchilar va kursantlar uchun yaratilgan shart-sharoitlar bilan tanishish maqsadida O‘zbekiston Respublikasi Fanlar akademiyasi…",
    "date": "25.10.2026",
    "image": "/news/oak-33735.jpg",
    "href": "https://oak.uz/pages/33735"
  },
  {
    "type": "yangilik",
    "title": "QADRING BALAND BO‘LSIN, ONA TILIM!",
    "excerpt": "Oliy attestatsiya komissiyasida \"O‘zbek tili bayrami kuni\" munosabati bilan \"Qadring baland bo‘lsin, ona tilim!\" shiori ostida ma’naviy-marifiy tadbir o‘tkazildi. Unda Oliy attestatsiya komissiyasi…",
    "date": "21.10.2026",
    "image": "/news/oak-33566.jpg",
    "href": "https://oak.uz/pages/33566"
  },
  {
    "type": "yangilik",
    "title": "Lotin yozuviga asoslangan o‘zbek alifbosiga kiritilgan o‘zgarishlar rasman tasdiqlandi",
    "excerpt": "Bugun 21-oktyabr — O‘zbek tili bayrami kuni Prezidentimiz tomonidan lotin yozuviga asoslangan o‘zbek alifbosini takomillashtirishga oid Qonun imzolandi. Nihoyat, uzoq yillik tarixiy xato tuzatildi.…",
    "date": "21.10.2026",
    "image": null,
    "href": "https://oak.uz/pages/33565"
  },
  {
    "type": "yangilik",
    "title": "“OAK. Onlayn maslahat” Telegram boti orqali kelgan murojaatlar doimiy e’tiborda",
    "excerpt": "Oliy attestatsiya komissiyasining «OAK. Onlayn maslahat» boti tadqiqotchilarning ilmiy jarayonda yuzaga kelayotgan tezkor savollariga tezkor javob olishida muhim ahamiyat kasb etmoqda. O‘tgan vaqt…",
    "date": "15.10.2026",
    "image": null,
    "href": "https://oak.uz/pages/33214"
  },
  {
    "type": "yangilik",
    "title": "«Oliy ta’lim a’lochisi» ko‘krak nishoni topshirildi",
    "excerpt": "1 oktyabr — O‘qituvchi va murabbiylar kuni umumxalq bayrami arafasida ta’lim va ilm-fan sohasida ko‘p yillik samarali mehnati, yuksak mas’uliyati va fidoyiligi bilan o‘z kasbiga munosib hissa qo‘shib…",
    "date": "28.09.2026",
    "image": "/news/oak-32427.jpg",
    "href": "https://oak.uz/pages/32427"
  },
  {
    "type": "yangilik",
    "title": "Tadqiqotchilar diqqatiga!",
    "excerpt": "Ijtimoiy tarmoqlardagi tekshirib ko‘rilmasdan anonim ravishda tarqatilgan ba’zi xabarlarga ko‘ra ayrim ilmiy kengashlar a’zolari tomonidan \" ...ilmiy ishlarni himoyaga tayyorlash va Ilmiy kengashdan…",
    "date": "24.09.2026",
    "image": null,
    "href": "https://oak.uz/pages/32296"
  },
  {
    "type": "yangilik",
    "title": "Oliy attestatsiya komissiyasi Rayosatining navbatdagi majlisi bo‘lib o‘tdi",
    "excerpt": "2026 yil 24 sentyabr kuni O‘zbekiston Respublikasi Fanlar akademiyasi huzuridagi Oliy attestatsiya komissiyasi Rayosatining yangi tarkibdagi a’zolari ishtirokida navbatdagi majlisi bo‘lib o‘tdi.…",
    "date": "24.09.2026",
    "image": "/news/oak-32295.jpg",
    "href": "https://oak.uz/pages/32295"
  },
  {
    "type": "yangilik",
    "title": "Ilmiy kengashlar reytingida – ilmiy seminar faoliyati muhim",
    "excerpt": "Dissertatsiya tadqiqotining sifati va ilmiy samaradorligiga eng dastlabki, xolis va professional baho – aynan ilmiy seminar muhokamalarida beriladi. Zero, seminar munozaralarida tadqiqot mavzusi…",
    "date": "22.09.2026",
    "image": "/news/oak-32262.jpg",
    "href": "https://oak.uz/pages/32262"
  },
  {
    "type": "yangilik",
    "title": "Ilmiy kengashlar reytingini baholashda muhim mezon kuchga kirdi",
    "excerpt": "Joriy yilning sentyabr oyidan e’tiboran dissertatsiya himoyasi haqida Oliy attestatsiya komissiyasi veb-saytida e’lon berish uchun taqdim etiladigan attestatsiya hujjatlaridan tashqari dissertatsiya…",
    "date": "21.09.2026",
    "image": "/news/oak-32232.jpg",
    "href": "https://oak.uz/pages/32232"
  },
  {
    "type": "yangilik",
    "title": "“OAK. Onlayn maslahat” Telegram boti faol ishlamoqda",
    "excerpt": "Oliy attestatsiya komissiyasi tomonidan «OAK. Onlayn maslahat» boti ishga tushirilganidan xabaringiz bor. Ikki kun davomida oliy malakali ilmiy va ilmiy-pedagog kadrlar attestatsiyasi sohasi bo‘yicha…",
    "date": "18.09.2026",
    "image": null,
    "href": "https://oak.uz/pages/32183"
  },
  {
    "type": "yangilik",
    "title": "“OAK. Onlayn maslahat” Telegram bot ishga tushirildi",
    "excerpt": "Oliy attestatsiya komissiyasi tomonidan attestatsiya jarayonlarida ochiqlik va shaffoflikni ta’minlash, shuningdek, tadqiqotchilar bilan to‘g‘ridan-to‘g‘ri muloqotni yo‘lga qo‘yish maqsadida \"OAK.…",
    "date": "15.09.2026",
    "image": null,
    "href": "https://oak.uz/pages/32128"
  },
  {
    "type": "yangilik",
    "title": "Oliy attestatsiya komissiyasi Rayosatining yangilangan tarkibi yig‘ilishi bo‘lib o‘tdi",
    "excerpt": "2026 yilning 8 sentyabr kuni Oliy attestatsiya komissiyasi Rayosatining yangilangan tarkibi yig‘ilishi bo‘lib o‘tdi. Rayosat yig‘ilishini Fanlar akademiyasi prezidenti, akademik Sh.Ayupov olib bordi.…",
    "date": "08.09.2026",
    "image": null,
    "href": "https://oak.uz/pages/32090"
  },
  {
    "type": "yangilik",
    "title": "“O‘zbekiston Respublikasi mustaqilligining 35 yilligi” esdalik nishonlari topshirildi",
    "excerpt": "O‘zbekiston Respublikasi mustaqilligining 35 yilligi munosabati bilan mamlakatimiz taraqqiyotiga, davlat va jamiyat hayotining turli sohalarini rivojlantirishga munosib hissa qo‘shib kelayotgan…",
    "date": "26.08.2026",
    "image": null,
    "href": "https://oak.uz/pages/32061"
  },
  {
    "type": "elon",
    "title": "Rayosat majlisiga doir savollarga izoh",
    "excerpt": "Ma’lumki, O‘zbekiston Respublikasi Prezidentining 2026 yil 26 maydagi PF–98-son «Yangi avlod ilmiy kadrlarini tayyorlash va ularni attestatsiya qilish tizimini takomillashtirish to‘g‘risida»gi Farmoni…",
    "date": "17.08.2026",
    "image": null,
    "href": "https://oak.uz/pages/31960"
  },
  {
    "type": "yangilik",
    "title": "“Dissertatsiyalar asosiy ilmiy natijalarini chop etish tavsiya etilgan ilmiy nashrlar ro‘yxati” yanada qulaylashtirildi",
    "excerpt": "Oliy attestatsiya komissiyasining rasmiy veb-saytidagi \"Dissertatsiyalar asosiy ilmiy natijalarini chop etish tavsiya etilgan ilmiy nashrlar ro‘yxati\"ning milliy va xorijiy ilmiy nashrlar bo‘yicha…",
    "date": "07.08.2026",
    "image": null,
    "href": "https://oak.uz/pages/31900"
  },
  {
    "type": "yangilik",
    "title": "Ilmiy kengashlar mas’uliyati va vakolatlari bosqichma-bosqich kengaytirilmoqda",
    "excerpt": "O‘zbekiston Respublikasi Prezidentining 2026 yil 26 maydagi PF–98-son Farmoni bilan yangi avlod ilmiy kadrlarini tayyorlash va ularni attestatsiya qilish tizimini takomillashtirishga qaratilgan…",
    "date": "17.07.2026",
    "image": "/news/oak-31164.jpg",
    "href": "https://oak.uz/pages/31164"
  },
  {
    "type": "elon",
    "title": "Oliy attestatsiya komissiyasi izohi",
    "excerpt": "Ayrim internet manbalarida Oliy attestatsiya komissiyasi faoliyati, jumladan Rayosat qarorlarini e’lon qilish, ilmiy darajalarni tasdiqlash, diplom va attestatlarni rasmiylashtirish hamda boshqa…",
    "date": "16.07.2026",
    "image": null,
    "href": "https://oak.uz/pages/31130"
  },
  {
    "type": "yangilik",
    "title": "Oliy attestatsiya komissiyasi Rayosatining navbatdagi majlisi bo‘lib o‘tdi",
    "excerpt": "2026 yil 10 iyul kuni O‘zbekiston Respublikasi Fanlar akademiyasi huzuridagi Oliy attestatsiya komissiyasi Rayosatining navbatdagi majlisi bo‘lib o‘tdi. Majlis kun tartibiga muvofiq, belgilangan…",
    "date": "10.07.2026",
    "image": null,
    "href": "https://oak.uz/pages/30964"
  },
  {
    "type": "yangilik",
    "title": "RASMIY MUNOSABAT",
    "excerpt": "Ayrim ijtimoiy tarmoqlar va axborot platformalarida Oliy attestatsiya komissiyasi faoliyati, xususan, ilmiy darajalarni tasdiqlash jarayonlari yuzasidan haqiqatga to‘liq mos kelmaydigan hamda asossiz…",
    "date": "10.07.2026",
    "image": null,
    "href": "https://oak.uz/pages/30940"
  },
  {
    "type": "yangilik",
    "title": "Dissertatsiya himoyasi jarayonlarining to‘liq raqamlashtirilishi ochiqlik va shaffoflikni kafolatlaydi",
    "excerpt": "O‘zbekiston Respublikasi Prezidentining 2026 yil 26 maydagi Farmoni ijrosini ta’minlash maqsadida Oliy attestatsiya komissiyasi tomonidan Raqamli texnologiyalar vazirligi hamkorligida dissertatsiya…",
    "date": "09.07.2026",
    "image": null,
    "href": "https://oak.uz/pages/30936"
  },
  {
    "type": "yangilik",
    "title": "Ijtimoiy-gumanitar ixtisosliklarda dolzarb mavzularni tanlash bo‘yicha onlayn seminar o‘tkazildi",
    "excerpt": "Oliy attestatsiya komissiyasi tomonidan «Ijtimoiy-gumanitar ixtisosliklarda dolzarb mavzularni tanlash va ularni shakllantirish masalalari» mavzusida ovozli chat formatida ochiq muloqot tashkil…",
    "date": "09.07.2026",
    "image": null,
    "href": "https://oak.uz/pages/30925"
  },
  {
    "type": "elon",
    "title": "Dissertatsiya himoyasiga doir rasmiy e’lonlar uchun telegram kanali ishga tushirildi",
    "excerpt": "Oliy attestatsiya komissiyasi tomonidan dissertatsiya himoyasiga oid rasmiy ma’lumotlarni keng jamoatchilikka tezkor, ishonchli va ochiq tarzda yetkazish maqsadida «Dissertatsiya himoyasi e’lonlari»…",
    "date": "08.07.2026",
    "image": null,
    "href": "https://oak.uz/pages/30924"
  },
  {
    "type": "yangilik",
    "title": "Pedagogika yo‘nalishidagi ilmiy kengashlar faoliyati tahlil qilindi",
    "excerpt": "Mamlakatimizda ta’lim va fan sohalarini sifat jihatidan yangi bosqichga olib chiqish, ilmiy hamda ilmiy-pedagog kadrlarni tayyorlash va ularni attestatsiya qilish tizimini takomillashtirishga…",
    "date": "07.07.2026",
    "image": "/news/oak-30900.jpg",
    "href": "https://oak.uz/pages/30900"
  },
  {
    "type": "elon",
    "title": "Amaliy seminarga taklif etamiz",
    "excerpt": "9.07.2026 y. sanasida soat 11:00 da Oliy attestatsiya komissiyasining rasmiy telagram kanalida ovozli chat formatida «Ijtimoiy-gumanitar ixtisosliklarda dolzarb mavzularni tanlash va ularni…",
    "date": "07.07.2026",
    "image": null,
    "href": "https://oak.uz/pages/30899"
  },
  {
    "type": "elon",
    "title": "Faqat rasmiy manbalardan axborot oling",
    "excerpt": "O‘zbekiston Respublikasi Prezidentining 2026 yil 26 maydagi PF–98-son «Yangi avlod ilmiy kadrlarini tayyorlash va ularni attestatsiya qilish tizimini takomillashtirish to‘g‘risida»gi Farmoni ijrosini…",
    "date": "06.07.2026",
    "image": "/news/oak-30864.jpg",
    "href": "https://oak.uz/pages/30864"
  },
  {
    "type": "yangilik",
    "title": "Qoraqalpoq davlat universitetida ochiq muloqot va sayyor qabul o‘tkazildi",
    "excerpt": "Oliy attestatsiya komissiyasi raisi v.v.b. A.A.Shermuxamedov tomonidan Qoraqalpoq davlat universitetida Qoraqalpog‘iston Respublikasidagi oliy ta`lim va ilmiy tadqiqot tashkilotlari huzuridagi ilmiy…",
    "date": "02.07.2026",
    "image": "/news/oak-30834.jpg",
    "href": "https://oak.uz/pages/30834"
  },
  {
    "type": "yangilik",
    "title": "Ilmiy kadrlarni tayyorlashda qanday o‘zgarishlar kutilmoqda?",
    "excerpt": "Davlatimiz rahbarining 2026-yil 26-maydagi \"Yangi avlod ilmiy kadrlarini tayyorlash va ularni attestatsiya qilish tizimini takomillashtirish to‘g‘risida\"gi farmoni sohada yangi davrni boshlab…",
    "date": "02.07.2026",
    "image": null,
    "href": "https://oak.uz/pages/30831"
  },
  {
    "type": "yangilik",
    "title": "Ixtiro va seleksiya yutuqlari mualliflari dissertatsiya himoyasisiz ilmiy darajaga ega bo‘lmoqda",
    "excerpt": "Mamlakatning ilmiy-texnik va innovatsion taraqqiyotida ixtiro va seleksiya yutuqlari muhim ahamiyat kasb etadi. Zero, mazkur kashfiyot va tajribalar asosida yangi texnologiyalar, raqobatbardosh…",
    "date": "01.07.2026",
    "image": null,
    "href": "https://oak.uz/pages/30807"
  },
  {
    "type": "elon",
    "title": "E’lon",
    "excerpt": "2026-yil 2-iyul kuni soat 10:00 da Oliy attestatsiya komissiyasi tomonidan Qoraqalpoq davlat universitetida ochiq muloqot va sayyor qabul o‘tkaziladi. Tadbirda O‘zbekiston Respublikasi Prezidentining…",
    "date": "30.06.2026",
    "image": null,
    "href": "https://oak.uz/pages/30782"
  },
  {
    "type": "elon",
    "title": "Yagona elektron platforma yaratish bo‘yicha takliflar qabul qilinadi",
    "excerpt": "O‘zbekiston Respublikasi Prezidentining 2026 yil 26 maydagi PF–98-sonli «Yangi avlod ilmiy kadrlarini tayyorlash va ularni attestatsiya qilish tizimini takomillashtirish to‘g‘risida»gi Farmoni…",
    "date": "26.06.2026",
    "image": "/news/oak-30760.jpg",
    "href": "https://oak.uz/pages/30760"
  },
  {
    "type": "yangilik",
    "title": "Ochiq muloqot va sayyor qabul",
    "excerpt": "Oliy attestatsiya komissiyasi raisi v.v.b. A.A.Shermuxamedov tomonidan Samarqand davlat universitetida viloyatdagi oliy ta`lim va ilmiy tashkilotlar huzuridagi ilmiy kengashlar rahbariyati,…",
    "date": "25.06.2026",
    "image": "/news/oak-30749.jpg",
    "href": "https://oak.uz/pages/30749"
  },
  {
    "type": "yangilik",
    "title": "Korrupsiyaga qarshi kurashishda yangi bosqich",
    "excerpt": "2026 yil 22 iyunda qabul qilingan O‘RQ-1155-son Qonun mamlakatimizda korrupsiyaga qarshi kurashish tizimini yanada kuchaytirish, korrupsiyaviy jinoyatlar uchun javobgarlik muqarrarligini ta’minlash…",
    "date": "24.06.2026",
    "image": null,
    "href": "https://oak.uz/pages/30712"
  },
  {
    "type": "elon",
    "title": "E’LON",
    "excerpt": "25.06.2026 yil soat 10:00 da Oliy attestatsiya komissiyasi tomonidan Samarqand davlat universitetida ochiq muloqot va sayyor qabul o‘tkaziladi. Mazkur tadbir O‘zbekiston Respublikasi Prezidentining…",
    "date": "24.06.2026",
    "image": "/news/oak-30729.jpg",
    "href": "https://oak.uz/pages/30729"
  },
  {
    "type": "yangilik",
    "title": "Ilmiy natijalarning ochiqligi va raqamli makondagi mavjudligi — zamon talabi",
    "excerpt": "Davlatimiz rahbarining 2026 yil 26 maydagi \"Yangi avlod ilmiy kadrlarini tayyorlash va ularni attestatsiya qilish tizimini takomillash-tirish to‘g‘risida\"gi Farmoni mazkur sohada yangi bosqichni…",
    "date": "23.06.2026",
    "image": "/news/oak-30698.jpg",
    "href": "https://oak.uz/pages/30698"
  },
  {
    "type": "elon",
    "title": "Ogohlantirish: maqolalarni faqat ishonchli ilmiy jurnallarda e’lon qiling",
    "excerpt": "Oliy attestatsiya komissiyasi tadqiqotchilarni, ayniqsa yosh olimlar va ilmiy daraja talabgorlarini qalbaki hamda klon jurnallar xizmatidan foydalanish xavflari haqida ogohlantiradi. So‘nggi yillarda…",
    "date": "17.06.2026",
    "image": null,
    "href": "https://oak.uz/pages/30631"
  }
];

// Bosh sahifadagi "Yangiliklar" bloki faqat yangiliklar bo'limidan
export const NEWS = ALL_NEWS.filter((n) => n.type === 'yangilik');

export const NEWS_ALL_URL = '/yangiliklar';

/*
 * Ichki sahifa (/yangiliklar/:id) uchun.
 * Har bir yangilikka ixtiyoriy maydonlar qo'shish mumkin:
 *   body:   ['1-xatboshi', '**qalin** matn va [havola](https://...)', ...]
 *   images: ['/news/a.jpg', '/news/b.jpg', ...]  — matndan keyin galereya
 *           (3 tadan ko'p bo'lsa carousel bo'lib chiqadi)
 *   views:  1245
 * body bo'lmasa excerpt ko'rsatiladi + oak.uz dagi asl manbaga havola.
 */
export const newsId = (item) => item.id ?? item.href.split('/').filter(Boolean).pop();
export const newsUrl = (item) => `${NEWS_ALL_URL}/${newsId(item)}`;
export const getNews = (id) => ALL_NEWS.find((n) => newsId(n) === String(id));
