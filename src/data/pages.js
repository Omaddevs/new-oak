// =====================================================================
// Ichki ma'lumot sahifalari. Kalit — URL slug'i (menyu nomidan yasalgan):
//   /faoliyatning-huquqiy-asoslari -> PAGES['faoliyatning-huquqiy-asoslari']
// `oakId` — oak.uz dagi sahifa raqami; eski /pages/16 manzili shu orqali
// yangi slug manziliga yo'naltiriladi.
// Matnlar o'zgartirilmagan holda oak.uz dan olingan (04.11.2026 holatiga).
//
// Bloklar turlari:
//   checks   — 2 ustunli belgili kartalar (vazifalar, yo'nalishlar)
//   numbered — raqamlangan ro'yxat + ixtiyoriy izoh (note)
//   topics   — ikonkali mavzuli kartalar
//   orgchart — tashkiliy tuzilma sxemasi (rahbar, maslahatchilar, tarmoqlar)
//   figure   — rasm (masalan, asl sxema) + to'liq o'lchamda ochish havolasi
//   note     — izoh bloki
//   leaders  — rahbariyat kartalari (rasm, aloqa, yig'iladigan biografiya)
//   unitnav  — sahifa ichidagi tuzilmalarga tezkor havolalar (#id)
//   unit     — tarkibiy tuzilma: xodimlar kartalari + yig'iladigan vazifalar
//   status   — holat banneri (masalan, "Ayni paytda bo'sh ish joyi yo'q")
//   reqs     — talablar: ikonka + nom + qiymat kartalari, ixtiyoriy izoh (note)
//   apply    — bosqichma-bosqich yo'riqnoma (havola / yuklab olish tugmasi bilan)
//   docs     — normativ hujjatlar ro'yxati: tur belgisi + nom + "To'liq matn" havolasi
//   faq      — savol-javoblar: qidiruv, mavzu filtri, yig'iladigan ro'yxat (#savol-N havolalari)
//   councils — ilmiy kengashlar: muassasa bo'yicha guruhlangan shifrlar, qidiruv, DSc/PhD filtri
//   regulation — nizom matni: boblar (I, II…), uzluksiz raqamlangan bandlar, mundarija, PDF tugmasi.
//               Band — qismlar massivi: matn | { ul, tone? } | { steps } | { dl: [[atama, ta'rif]] }
//   defense  — himoya e'lonlari: oak.uz/page/{list} dan /api/elonlar orqali jonli yuklanadi
//   hotlines — murojaat kanallari: telefon/e-mail kartalari, ish vaqti, reglament PDF
//   schedule — rahbariyat qabul jadvali (hafta kunlari bo'yicha)
//   stats    — murojaatlar statistikasi: guruhlar, rows: [[nom, son]], birinchi qator — jami
//   contacts — mas'ul xodimlar / devonxona aloqa kartalari
//   corruption — korrupsiya holatlari bo'yicha murojaat formasi (/api/corruption ga yuboriladi)
//   table    — jadval: columns, rows, ixtiyoriy search va pageSize; katakda [matn](havola) va **qalin** ishlaydi
//   symbol   — davlat ramzi: rasm, matn, ixtiyoriy nota, she'r bandlari va audio
//   sitemap  — sayt xaritasi: menyudan avtomatik quriladi
//
// `plain: true` — sahifa umumiy oq kartasiz chiqadi (bloklarning o'zi karta bo'lsa)
// =====================================================================

import { EXTRA_PAGES } from './pages-extra.js';

export const PAGES = {
  // Manba: https://oak.uz/pages/16
  'faoliyatning-huquqiy-asoslari': {
    oakId: 16,
    section: 'Oliy attestatsiya komissiyasi',
    title: 'Faoliyatning huquqiy asoslari',
    heading: 'O‘zbekiston Respublikasi Oliy attestatsiya komissiyasi (OAK) to‘g‘risida',
    description:
      'O‘zbekiston Respublikasi Oliy attestatsiya komissiyasining maqomi, asosiy vazifalari, huquqlari va faoliyatini tashkil etish tartibi.',
    updated: '29.03.2019',
    image: '/oak-building.webp',
    imageAlt: 'Oliy attestatsiya komissiyasi binosi',
    lead:
      'O‘zbekiston Respublikasi Oliy attestatsiya komissiyasi (O‘zbekiston Respublikasi OAK) oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan o‘tkazish masalalari bo‘yicha vakolatli davlat organi hisoblanadi.',
    intro: [
      'OAK o‘z faoliyati to‘g‘risida O‘zbekiston Respublikasi Vazirlar Mahkamasiga hisobot beradi.',
      'O‘zbekiston Respublikasi Oliy attestatsiya komissiyasi O‘zbekiston Respublikasi Prezidentining 1992-yil 31-martdagi PF–371-son Farmoni bilan tashkil etilgan.',
      'O‘zbekiston Respublikasi Prezidentining 2017 yil 16 fevraldagi PF–4958-son “Oliy o‘quv yurtidan keyingi ta’lim tizimini yanada takomillashtirish to‘g‘risida”gi Farmoni OAK faoliyatini samarali tashkil etishda muhim ahamiyat kasb etdi. O‘zbekiston Respublikasi Prezidentining mazkur Farmoni bilan 2017 yilning 1 iyulidan boshlab oliy o‘quv yurtidan keyingi ta’lim ikki pog‘onali tizimi joriy etildi.',
    ],
    facts: [
      { value: '1992', label: 'PF–371-son Farmon bilan tashkil etilgan' },
      { value: '2017', label: 'PF–4958-son Farmon: ikki pog‘onali tizim' },
      { value: 'PhD · DSc', label: 'Ilmiy darajalar attestatsiyasi' },
    ],
    blocks: [
      {
        type: 'checks',
        icon: 'clipboard',
        title: 'OAKning asosiy vazifalari',
        items: [
          'Oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan o‘tkazish sohasida O‘zbekiston Respublikasi qonunlari, O‘zbekiston Respublikasi Prezidentining farmonlari, qarorlari va farmoyishlari, Vazirlar Mahkamasining qarorlari va farmoyishlari hamda boshqa normativ-huquqiy hujjatlarning ijrosini tashkil etish;',
          'oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan o‘tkazish sohasida yagona davlat siyosatini amalga oshirish, ushbu faoliyatni tashkil etish, nazorat qilish va muvofiqlashtirish;',
          'dissertatsiya ishlariga hamda falsafa doktori (Doctor of Philosophy, bundan buyon — PhD), fan doktori (Doctor of Sciences, bundan buyon — DSc) ilmiy darajalari va ilmiy unvonlar talabgorlariga talablarning yagonaligini ta’minlash;',
          'ilmiy va ilmiy-pedagog kadrlarning sifat tarkibini yaxshilashga, jamiyat va davlat ehtiyojlarini, fan, ta’lim, texnika va texnologiyalarni rivojlantirish istiqbollarini hisobga olgan holda ilmiy va ilmiy-pedagog kadrlardan foydalanish samaradorligini oshirishga ko‘maklashish;',
          'ortiqcha byurokratik jarayonlarni yo‘qotishga yo‘naltirilgan oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan o‘tkazish tizimini doimiy ravishda takomillashtirish;',
          'oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan o‘tkazishning barcha bosqichlarida OAK faoliyatining ochiqligi va oshkoraligini ta’minlash;',
          'oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan o‘tkazishning barcha bosqichlarida xolislikni ta’minlash;',
          'falsafa doktori (PhD), fan doktori (DSc) ilmiy darajalari va ilmiy unvonlarga qo‘yiladigan malaka talablarining xalqaro standartlarga muvofiqligini ta’minlash.',
        ],
      },
      {
        type: 'numbered',
        icon: 'scale',
        title: 'OAKning huquqlari',
        items: [
          'Fanlar akademiyasi, vazirliklar, idoralar va tashkilotlardan o‘ziga yuklangan vazifalarni bajarish uchun zarur bo‘lgan axborot va materiallarni belgilangan tartibda olish;',
          'oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan o‘tkazish masalalari bo‘yicha davlatlararo muzokaralarda ishtirok etish;',
          'ekspert kengashlarning qarorlari asosida falsafa doktori (PhD) va fan doktori (DSc) ilmiy darajasini berish bo‘yicha bir martalik ilmiy kengashlar tashkil etish va ularning ishini nazorat qilish;',
          'OAK Rayosati majlislarida ish tajribasini o‘rganish va umumlashtirish maqsadida ilmiy darajalar beruvchi ilmiy kengashlar va ekspert kengashlar raislarining hisobotlarini eshitish;',
          'dissertatsiya ishlarini ilmiy ekspertizadan o‘tkazish va ilmiy darajalar beruvchi ilmiy kengashlar faoliyatini tekshirish uchun yuqori malakali mutaxassislarni jalb etish. Ilmiy darajalar beruvchi ilmiy kengashlar faoliyatini tekshirishda qatnashish, opponent va taqrizchi funksiyalarini bajarish davrida jalb etiladigan olimlar va mutaxassislar doimiy ish joylaridagi ish haqi saqlangan holda o‘z xizmat vazifalarini bajarishdan ozod etiladi;',
          'malaka imtihonlari ro‘yxatini belgilash va ularning tashkil etilishi va saviyasini nazorat qilish;',
          'ilmiy darajalar beruvchi ilmiy kengashlar ishlab turgan tashkilotlardan belgilangan tartibda har yilgi hisobotlarni hamda respublikada oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan o‘tkazish tizimini takomillashtirish bo‘yicha takliflarni ishlab chiqish va tadbirlarni amalga oshirish uchun vazirliklar va idoralardan zarur axborotni olish;',
          'oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan o‘tkazish tizimini takomillashtirish, dissertatsiya tadqiqotlarining sifati ilmiy va amaliy ahamiyatini oshirish bilan bog‘liq muammolarni hal etish uchun idoralararo kengashlarni belgilangan tartibda chaqirish;',
          'o‘ziga yuklangan vazifalar va funksiyalar doirasida xalqaro hamkorlikni amalga oshirish, oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan o‘tkazish masalalari bo‘yicha xalqaro tashkilotlar, kengashlar, konferensiyalar ishida qatnashish;',
          'dissertatsiyalarga qo‘yiladigan talablarga muvofiq fan va iqtisodiyot tarmoqlari uchun ahamiyati yuzasidan qo‘shimcha xulosa olish maqsadida dissertatsiya ishlarini zarur hollarda ilmiy darajalar beruvchi ilmiy kengashlarga yuborish;',
          'oliy ta’lim muassasalari yoki ilmiy-tadqiqot muassasalari ilmiy va tegishli kengashlarining tavsiyalariga binoan oliy malakali ilmiy va ilmiy-pedagog kadrlarni ilmiy darajalar va ilmiy unvonlardan belgilangan tartibda mahrum qilish yoki ularni tiklash.',
        ],
        note: [
          'Shuningdek, OAK o‘z vakolatlari doirasida vazirliklar, davlat qo‘mitalari, idoralar, mahalliy davlat hokimiyati organlari, tashkilotlar, mansabdor shaxslar va fuqarolar uchun majburiy bo‘lgan normativ-huquqiy hujjatlarni belgilangan tartibda qabul qilish huquqiga ega.',
          'OAK zarur hollarda boshqa vazirliklar, davlat qo‘mitalari va idoralar bilan birgalikda qo‘shma qarorlar va boshqa hujjatlarni chiqarish huquqiga ega.',
        ],
      },
      {
        type: 'topics',
        icon: 'building',
        title: 'OAK faoliyatini tashkil etish',
        items: [
          {
            icon: 'gear',
            title: 'OAK apparati',
            text: 'OAKning apparati uning ijro etuvchi organi hisoblanadi, OAK apparatining tuzilmasi va xodimlarining cheklangan soni O‘zbekiston Respublikasi Vazirlar Mahkamasi tomonidan tasdiqlanadi.',
          },
          {
            icon: 'users',
            title: 'Rayosat',
            text: 'Rayosat OAKning rahbarlik qiluvchi ijro etuvchi organi hisoblanadi. Rayosatning shaxsiy tarkibi O‘zbekiston Respublikasi Vazirlar Mahkamasi tomonidan tasdiqlanadi. Rayosat ishiga OAK raisi rahbarlik qiladi.',
          },
          {
            icon: 'shield',
            title: 'Tartib-qoida komissiyasi',
            text: 'Oliy malakali ilmiy va ilmiy-pedagogik kadrlarni attestatsiyadan o‘tkazishga taalluqli attestatsiya ishlari va boshqa hujjatlar bo‘yicha qabul qilingan qarorlarning normativ-huquqiy hujjatlarga muvofiqligini ta’minlash maqsadida, shuningdek OAK faoliyatining kollegial qarorni va uning bajarilishi yuzasidan nazoratni talab etadigan joriy masalalarini ko‘rib chiqish va qaror qabul qilish uchun OAK raisi, bosh ilmiy kotib, ilmiy yo‘nalishlar bo‘yicha bosh inspektorlar, shuningdek OAK bo‘limlari boshliqlaridan iborat tarkibda OAKning Tartib-qoida komissiyasi tashkil etiladi.',
          },
          {
            icon: 'award',
            title: 'Ekspert kengashlari',
            text: 'Taqdim etilgan dissertatsiyalarni ilmiy ekspertizadan o‘tkazish, ilmiy darajalar beruvchi ilmiy kengashlar ishini va attestatsiya o‘tkazishda talablarning yagonaligi ta’minlanishini nazorat qilish, ilmiy darajalar va ilmiy unvonlar berish to‘g‘risidagi taqdimnomalarni ko‘rib chiqish, shuningdek OAK Rayosatiga tavsiyalar tayyorlash uchun fan, texnika, ta’lim va madaniyat sohalaridagi yetakchi olimlar va mutaxassislardan fan yo‘nalishlari bo‘yicha ekspert kengashlari tashkil etiladi.',
          },
          {
            icon: 'eye',
            title: 'Ochiqlik va oshkoralik',
            text: 'Oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan o‘tkazishda ochiqlik va oshkoralikni ta’minlash maqsadida OAK faoliyati masalalari OAK veb-saytida va «OAK Byulleteni» jurnalida yoritiladi.',
            link: { title: '«OAK Byulleteni»', href: '/oak-byulleteni' },
          },
        ],
      },
    ],
  },

  // Manba: https://oak.uz/pages/17 (asl sxema: /userfiles/files/tuzilma_uzb_.jpg)
  'oak-tuzilmasi': {
    oakId: 17,
    section: 'Oliy attestatsiya komissiyasi',
    title: 'OAK tuzilmasi',
    heading: 'O‘zbekiston Respublikasi Oliy attestatsiya komissiyasi apparati tuzilmasi',
    description:
      'O‘zbekiston Respublikasi Oliy attestatsiya komissiyasi apparatining tashkiliy tuzilmasi: rahbariyat, kotibiyat, bo‘lim va xizmatlar.',
    updated: '29.03.2019',
    facts: [
      { value: '16 nafar', label: 'Boshqaruv xodimlarining umumiy cheklangan soni' },
      { value: '4 nafar', label: 'Xizmat ko‘rsatuvchi va texnik xodimlar soni' },
      { value: '6 ta', label: 'Ilmiy yo‘nalishlar bo‘yicha bosh inspektorlar' },
    ],
    blocks: [
      {
        type: 'orgchart',
        icon: 'users',
        title: 'Apparat tuzilmasi',
        head: 'Rais',
        advisers: [
          'Raisning ma’naviy-ma’rifiy ishlar samaradorligini oshirish, davlat tili to‘g‘risidagi qonun hujjatlariga rioya etilishini ta’minlash masalalari bo‘yicha maslahatchisi',
          'OAK raisining matbuot kotibi – axborot siyosati masalalari bo‘yicha maslahatchisi',
        ],
        // chain: true — tugunlar bir-biriga bo'ysunadi (yuqoridan pastga)
        // chain: false — tugunlar bir xil darajada, bevosita raisga bo'ysunadi
        branches: [
          {
            chain: true,
            nodes: [
              { icon: 'chart', title: 'Axborot-tahlil bo‘limi', staff: 2 },
              { icon: 'book', title: 'OAK Byulleteni', mark: '*', dashed: true },
            ],
          },
          {
            chain: true,
            nodes: [
              { icon: 'award', title: 'Bosh ilmiy kotib' },
              {
                icon: 'clipboard',
                title: 'Kotibiyat',
                subtitle: 'Ilmiy yo‘nalishlar bo‘yicha bosh inspektorlar:',
                staff: 7,
                list: [
                  { icon: 'atom', text: 'fizika-matematika fanlari' },
                  { icon: 'flask', text: 'kimyo, biologiya va geologiya-mineralogiya fanlari' },
                  { icon: 'gear', text: 'texnika fanlari' },
                  { icon: 'leaf', text: 'qishloq xo‘jaligi va veterinariya fanlari' },
                  { icon: 'globe', text: 'ijtimoiy-gumanitar fanlar' },
                  { icon: 'pill', text: 'tibbiyot va farmasevtika fanlari' },
                ],
              },
            ],
          },
          {
            chain: false,
            nodes: [
              { icon: 'database', title: 'Buxgalteriya', staff: 2 },
              { icon: 'scale', title: 'Yuriskonsult', staff: 1 },
            ],
          },
        ],
        footnotes: [
          '* Xo‘jalik hisobidan faoliyat yuritadi.',
        ],
      },
      {
        type: 'note',
        title: 'Izoh',
        text: 'Oliy attestatsiya komissiyasida hududiy boshqarmalar va idoraviy bo‘ysunuvidagi tashkilotlar mavjud emas.',
      },
      {
        type: 'figure',
        icon: 'file',
        title: 'Tuzilmaning asl sxemasi',
        src: '/pages/oak-tuzilmasi.jpg',
        alt: 'O‘zbekiston Respublikasi Oliy attestatsiya komissiyasi apparati tuzilmasi sxemasi',
        width: 1203,
        height: 667,
      },
    ],
  },

  // Manba: https://oak.uz/pages/18 (rasmlar: oak.uz/userfiles/files/...)
  rahbariyat: {
    oakId: 18,
    section: 'Oliy attestatsiya komissiyasi',
    title: 'Rahbariyat',
    description:
      'O‘zbekiston Respublikasi Oliy attestatsiya komissiyasi rahbariyati: OAK raisi, bosh ilmiy kotib va matbuot kotibi — aloqa ma’lumotlari, qabul kunlari, biografiya va asosiy vazifalari.',
    updated: '29.03.2019',
    plain: true,
    lead: 'Oliy attestatsiya komissiyasining rahbariyati OAK raisi, bosh ilmiy kotib va maslahatchidan iborat.',
    blocks: [
      {
        type: 'leaders',
        title: 'Rahbariyat',
        items: [
          {
            featured: true,
            name: 'Aminova Munira Abdugafurovna',
            position: 'O‘zbekiston Respublikasi Oliy attestatsiya komissiyasi raisi',
            photo: '/leaders/aminova.jpg',
            phone: '+998 95 193 11 43',
            phoneHref: 'tel:+998951931143',
            email: 'info@oak.uz',
            bio: [
              'Ma’lumoti oliy, siyosiy fanlar doktori.',
              'Toshkent davlat texnika universiteti, Buyuk Britaniyadagi Birmingem universiteti va Brussel Vrije universitetini tamomlagan.',
              'Mehnat faoliyati davomida O‘zbekiston Moliya vazirligi, Xalqaro Vestminster universiteti, Birlashgan Millatlar Tashkiloti (New York), Xalqaro ma’muriy fanlar instituti (Brussel), Evropa Ittifoqi dasturlari hamda Belgiya va Niderlandiyaning nufuzli oliy ta’lim muassasalarida rahbarlik, ilmiy-pedagogik va ekspertlik lavozimlarida faoliyat yuritgan, Shuningdek Buyuk Britaniyaning Qirollik qishloq xo‘jaligi universiteti bilan hamkorlikda Toshkent shahrida tashkil etilgan Xalqaro qishloq xo‘jaligi universiteti rektori lavozimida faoliyat ko‘rsatgan. O‘zbekiston Respublikasi Tashqi ishlar vazirining maslahatchisi sifatida faoliyat yuritmoqda.',
              'O‘zbekiston Respublikasi Vazirlar Mahkamasining qaroriga muvofiq OAK raisi lavozimiga tayinlangan.',
            ],
            dutiesTitle: 'OAK raisining asosiy vazifalari',
            duties: [
              'O‘zbekiston Respublikasi Prezidentining hujjatlari va topshiriqlari, Hukumat qarorlari va topshiriqlarini o‘z muddatida samarali va natijali ijro etilishi hamda jismoniy va yuridik shaxslarning murojaatlarini taaluqliligi bo‘yicha muddatida sifatli ko‘rib chiqilishini ta’minlash;',
              'OAK vakolatiga kiruvchi masalalar bo‘yicha qarorlar qabul qiladi hamda OAKga yuklangan vazifalar va funksiyalarning bajarilishi yuzasidan shaxsan javob beradi;',
              'OAKning ekspert kengashlari, bo‘limlari va boshqa bo‘linmalari faoliyatini yo‘naltiradi va nazorat qiladi;',
              'oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan o‘tkazish masalalari bo‘yicha o‘z vakolatlari doirasida OAK qarorlarini, ilmiy darajalar berish to‘g‘risidagi diplomlarni va ilmiy unvonlar berish to‘g‘risidagi attestatlarni imzolaydi;',
              'OAK apparatining xodimlari bajarishi majburiy bo‘lgan buyruqlar chiqaradi va ko‘rsatmalar beradi;',
              'OAK apparati tarkibiy bo‘linmalari to‘g‘risidagi nizomni belgilangan tartibda tasdiqlaydi;',
              'OAK apparati xodimlarini belgilangan tartibda lavozimga tayinlaydi va lavozimdan ozod qiladi;',
              'zaruriyat bo‘lganda xodimlarning belgilangan umumiy soni va mehnatga haq to‘lash fondi doirasida apparat tuzilmasiga o‘zgartirishlar kiritadi, OAK apparatining shtat jadvalini, shuningdek OAK apparati xarajatlar smetasini tasdiqlaydi;',
              'qonun hujjatlariga muvofiq o‘z vakolatlari doirasida boshqa vakolatlarni amalga oshiradi.',
            ],
          },
          {
            name: 'Shermuxamedov Abdulaziz Adilxakovich',
            position: 'O‘zbekiston Respublikasi Oliy attestatsiya komissiyasi bosh ilmiy kotibi',
            photo: '/leaders/shermuxamedov.png',
            phone: '+998 95 193 11 43',
            phoneHref: 'tel:+998951931143',
            email: 'info@oak.uz',
            reception: 'Dushanba–juma, 10:00–17:00',
            bio: [
              'Shermuxamedov Abdulaziz Adilxakovich – 1964 yilda Toshkent shahrida to‘g‘ilgan. Ma’lumoti oliy, texnika fanlari doktori, professor.',
              '1986 yilda Toshkent davlat unversitetini tamomlagan.',
              'Mehnat faoliyatini 1986 yilda O‘zbekiston Respublikasi Fanlar akademiyasi O‘rozboev nomidagi Mexanika va inshootlar seysmik mustahkamligi instituti laboranti lavozimida boshlagan. Keyinchalik ushbu tashkilotda katta muhandis lavozimida ishlagan.',
              '1988-2002 yillarda O‘zbekiston Respublikasi Fanlar akademiyasi O‘rozboev nomidagi mexanika va inshootlar seysmik mustahkamligi instituti aspiranti, kichik ilmiy xodimi, ilmiy xodimi, katta ilmiy xodimi, doktoranti, yetakchi ilmiy xodimi, laboratoriya mudiri vazifasini vaqtinchalik bajaruvchisi, 2002-2005 yillarda O‘zbekiston Respublikasi Fanlar akademiyasining fizika-matematika va texnika fanlari bo‘yicha vise-prezidenti xizmati rahbari, 2005-2008 yillarda Toshkent avtomobil - yo‘llar institutining ilmiy ishlar bo‘yicha prorektori, 2008-2018 yillarda Toshkent avtomobil - yo‘llar institutida kafedra mudiri lavozimlarida faoliyat ko‘rsatgan.',
              'O‘zbekiston Respublikasi Vazirlar Mahkamasining 2018 yil 7 fevraldagi 80-sonli qaroriga muvofiq OAK bosh ilmiy kotibi lavozimiga tayinlangan.',
            ],
            dutiesTitle: 'OAK bosh ilmiy kotibining asosiy vazifalari',
            duties: [
              'O‘zbekiston Respublikasi Prezidentining hujjatlari va topshiriqlari, Hukumat qarorlari va topshiriqlarini o‘z muddatida samarali va natijali ijro etilishi hamda jismoniy va yuridik shaxslarning murojaatlarini taaluqliligi bo‘yicha muddatida sifatli ko‘rib chiqilishini ta’minlash;',
              'himoya qilingan dissertatsiyalarning O‘zbekiston Respublikasi OAK talablariga muvofiqligi yuzasidan javob beradi va ilmiy yo‘nalishlar bo‘yicha bosh inspektorlar kiradigan Kotibiyat faoliyatiga rahbarlik qiladi;',
              'falsafa doktori (PhD) va fan doktori (DSc) ilmiy darajalarini berish bo‘yicha OAKga taqdim etilgan attestatsiya ishi (hujjatlari), dissertatsiya va uning avtoreferati, ilmiy kengash qoshidagi ilmiy seminar bayonnomasi, rasmiy opponentlar taqrizlari, bosh inspektorlar tomonidan berilgan me’yoriy-texnik ekspertiza natijasi hamda doktorlik dissertatsiyasiga berilgan ekspert xulosasi va ekspert kengashi qarorining OAK talablariga muvofiqligini ko‘rib chiqadi;',
              'bosh inspektorlar faoliyatini tashkil etadi va nazorat qiladi. Ekspert kengashlari majlislari jadvalini tuzishni tashkil etadi va tasdiqlaydi. Ekspert kengashlari qarorlari, xulosalari va takliflarining OAK talablariga muvofiqligini ko‘rib chiqadi va hujjatlarning muddatida sifatli tayyorlashni, shuningdek, Tartib-qoida komissiyasiga kiritiladigan hujjatlarni nazorat qiladi;',
              'ilmiy unvonlar berish bo‘yicha taqdim etilgan attestatsiya ishlari, ular ekspertizasi bo‘yicha berilgan xulosa va ekspert kengashlari tavsiyalarining OAK talablariga muvofiqligini ko‘rib chiqadi;',
              'normativ-huquqiy hujjatlarni takomillashtirish va yangi tahririni tayyorlash hamda tasdiqlashga taqdim etish ishlarini tashkil etadi. Ixtisosliklar pasportining yangi tahririni tayyorlash, ularga tegishli o‘zgartirish va qo‘shimchalar kiritish ishlarini tashkil etadi.',
            ],
          },
          {
            name: 'Jovliev Baxodir Xasanovich',
            position: 'O‘zbekiston Respublikasi Oliy attestatsiya komissiyasining axborot xizmati rahbari – raisining matbuot kotibi',
            photo: '/leaders/jovliev.jpg',
            phone: '+998 71 233 78 05',
            phoneHref: 'tel:+998712337805',
            email: 'info@oak.uz',
            reception: 'Seshanba va juma, 10:00–17:00',
            bio: [
              'Jovliev Baxodir Xasanovich – 1978 yilda Qashqadaryo viloyati, Nishon tumanida tug‘ilgan. Ma’lumoti oliy, filologiya fanlari bo‘yicha (PhD) falsafa doktori. 2001 yilda O‘zbekiston Milliy universitetini tamomlagan.',
              'Mehnat faoliyatini Qashqadaryo viloyatining Nishon tumanidagi 1-maktabda ona tili va adabiyot fani o‘qituvchisi, yoshlar yetakchisi sifatida boshlagan. 2000-2001 yillarda Nishon tumani hokimligining «Nishon tongi» gazetasida muxbir sifatida ijodiy faoliyat bilan davom ettirgan. 2001 - 2012 yillarda O‘zbekiston Respublikasi Xalq ta’limi vazirligining «Ma’rifat» gazetasida muxbir, bo‘lim muharriri, mas’ul kotib, bosh muharrir o‘rinbosari, bosh muharrir vazifasini bajaruvchi lavozimlarida ishladi. 2012 - 2024 yillarda O‘zbekiston Respublikasi Maktabgacha va maktab ta’limi vazirligining “Til va adabiyot ta’limi” – “Prepodavanie yazika i literaturi” – “Language and literature teaching” ilmiy-metodik jurnali bosh muharriri lavozimida faoliyat ko‘rsatgan.',
              'O‘zbekiston Respublikasi Prezidenti Administratsiyasi huzuridagi Axborot va ommaviy kommunikatsiyalar agentligining 2024 yil 19 yanvardagi tavsiya xatiga muvofiq Oliy attestatsiya komissiyasining axborot xizmati rahbari – raisining matbuot kotibi lavozimiga tayinlangan.',
            ],
            dutiesTitle: 'Matbuot kotibining asosiy vazifalari',
            duties: [
              'OAK faoliyati haqida ommaviy axborot vositalari, ijtimoiy tarmoqlar, davlat organlari va tashkilotlarining rasmiy veb-saytlari, shuningdek, boshqa axborot resurslari orqali, jumladan, matbuot anjumanlari, brifinglar, mediaturlar tashkil etish yo‘li bilan aholiga muntazam, to‘liq va tezkor ravishda axborot taqdim etib borish;',
              'OAKda mamlakatimizning ijtimoiy-siyosiy va sotsial-iqtisodiy taraqqiyoti jarayoni haqida axborot berish va yoritish bo‘yicha chora-tadbirlar ishlab chiqish va amalga oshirish;',
              'OAKning ijobiy imijini shakllantirish va ilgari surish, ijtimoiy so‘rovlar o‘tkazish va boshqa shakllarda jamoatchilik fikrini o‘rganish;',
              'axborot siyosati sohasida zimmasiga yuklangan vazifalarni amalga oshirishda O‘zbekiston Respublikasi Prezidenti Administratsiyasi huzuridagi Axborot va ommaviy kommunikatsiyalar agentligi (keyingi o‘rinlarda — Agentlik) bilan samarali amaliy hamkorlikni yo‘lga qo‘yish;',
              'ommaviy axborot vositalari bilan samarali hamkorlik qilish, axborot xizmatlari bilan doimiy ishlovchi jurnalistlar va blogerlar doirasida tezkor ma’lumotlarni tarqatish, shuningdek, normativ-huquqiy hujjatlar loyihalarini muhokama qilishda keng aholi qatlamlarining ishtirokini ta’minlash maqsadida ekspertlar guruhini shakllantirish;',
              'muntazam ravishda ommaviy axborot vositalarida davlat OAK rahbarlarining chiqishlarini tashkil etish;',
              'barcha ilmiy yo‘nalishlar bo‘yicha bosh inspektorlar bilan birgalikda ilmiy darajalar beruvchi ilmiy kengashlar, oliy ta’lim va ilmiy tashkilotlar kengashlarining oliy malakali ilmiy va ilmiy-pedagog kadrlar tayyorlashga oid faoliyatlarini ilmiy ekspertiza natijalari to‘g‘risidagi ma’lumotlarni OAV hamda ijtimoiy tarmoqlarda olib borish;',
              'axborot makoni monitoringini olib borish va tahlil qilish, tanqidiy va keng muhokama qilinayotgan axborot xurujlariga tezkor munosabat bildirish, ommaviy axborot vositalari va Internet tarmog‘ida tegishli davlat organlari va tashkilotlari faoliyatiga aloqador axborotni tarqatish bo‘yicha ishlarni tashkil qilish;',
              'davlat organlari va tashkilotlari bilan birgalikda mahalliy va xorijiy ommaviy axborot vositalari orqali tarqatish uchun xabar, ma’lumot, sharh va boshqa axborot-tahliliy materiallar tayyorlash;',
              'OAK faoliyati to‘g‘risida jamoatchilik fikrini, milliy va xorijiy ommaviy axborot vositalarining pozisiyasini o‘rganish, dolzarb takliflar ishlab chiqish va ular to‘g‘risida davlat organlari va tashkilotlari rahbariyatiga axborot berib borish;',
              'OAK faoliyatini xorijiy ommaviy axborot vositalarida sifatli yoritish maqsadida vakolatli vazirliklar va idoralar orqali O‘zbekiston Respublikasining xorijdagi diplomatik vakolatxonalarini, shuningdek, xorijiy mamlakatlarning O‘zbekistondagi diplomatik vakolatxonalarini axborot materiallari (bosma mahsulotlar, foto-, audio-, video materiallar va h.k.) bilan ta’minlash;',
              'OAK vakolatiga kiruvchi normativ-huquqiy hujjatlarning loyihalari hamda ularning tasdiqlangan matnlarini belgilangan tartibda o‘z rasmiy veb-saytlarida joylashtirish;',
              'OAK faoliyatiga aloqador matnli, foto-, audio- va video materiallardan iborat ma’lumotlar bazasini shakllantirish va yangilab borish.',
            ],
          },
        ],
      },
    ],
  },

  // Manba: https://oak.uz/pages/19 (lotin yozuvidagi varianti; rasmlar: oak.uz/userfiles/files/...)
  'tarkibiy-tuzilma': {
    oakId: 19,
    section: 'Oliy attestatsiya komissiyasi',
    title: 'Tarkibiy tuzilma',
    heading: 'OAKning tarkibiy tuzilmalari',
    description:
      'Oliy attestatsiya komissiyasining tarkibiy tuzilmalari: Kotibiyat, Axborot-tahlil bo‘limi, yuriskonsult va buxgalteriya — xodimlar va asosiy vazifalar.',
    updated: '29.03.2019',
    lead: 'OAK quyidagi tarkibiy tuzilmalardan iborat: Kotibiyat, Axborot-tahlil bo‘limi, Buxgalteriya, yuridik maslahatchi.',
    facts: [
      { value: '3 ta', label: 'Tarkibiy tuzilma' },
      { value: '6 nafar', label: 'Ilmiy yo‘nalishlar bo‘yicha bosh inspektorlar' },
      { value: '11 nafar', label: 'Tuzilmalar xodimlari' },
    ],
    blocks: [
      {
        type: 'unitnav',
        title: 'Tuzilmalar',
        items: [
          { id: 'kotibiyat', icon: 'clipboard', title: 'Kotibiyat' },
          { id: 'axborot-tahlil', icon: 'chart', title: 'Axborot-tahlil bo‘limi' },
          { id: 'yuriskonsult', icon: 'scale', title: 'Yuriskonsult' },
          { id: 'buxgalteriya', icon: 'database', title: 'Buxgalteriya' },
        ],
      },
      {
        type: 'unit',
        id: 'kotibiyat',
        icon: 'clipboard',
        title: 'Kotibiyat',
        staff: [
          {
            name: 'Xujakulov Axtam Pardaboevich',
            role: 'Kimyo, biologiya va geologiya-minerologiya fanlari bo‘yicha bosh inspektor',
            degree: 'b.f.n., katta ilmiy xodim',
            photo: '/staff/xujakulov.jpg',
            bio: [
              '1975 yilda Samarqand viloyatida tug‘ilgan.',
              'Guliston davlat universitetini 1998 yilda kimyo mutaxassisligi bo‘yicha tugatgan.',
              '1998-2013 yillarda Bioorganik kimyo va Mikrobiologiya institutlarida turli lavozimlarda faoliyat ko‘rsatgan.',
              '2013 yildan boshlab OAK Kotibiyatida bosh inspektor lavozimida faoliyat olib bormoqda.',
            ],
          },
          {
            name: 'Zufarov Aziz Alimdjanovich',
            role: 'Tibbiyot fanlari bo‘yicha bosh inspektor',
            degree: 'tib.f.d.',
            photo: '/staff/zufarov.png',
            bio: [
              '1971 yilda Toshkent shahrida tug‘ilgan.',
              'Toshkent pediatriya tibbiyot institutini 1994 yilda pediatriya ishi mutaxassisligi bo‘yicha tugatgan.',
              '1994-2013 yillarda Toshkent pediatriya tibbiyot institutida turli lavozimlarda faoliyat ko‘rsatgan.',
              '2013 yildan boshlab OAK Kotibiyatida bosh inspektor lavozimida faoliyat olib bormoqda.',
            ],
          },
          {
            name: 'Mamatmusaev Toxir Shaydulovich',
            role: 'Ijtimoiy-gumanitar fanlar bo‘yicha bosh inspektor',
            degree: 'arxitektura fanlari doktori (DSc)',
            photo: '/staff/mamatmusaev.jpg',
            bio: [
              '1982 yilda Surxondaryo viloyatida tug‘ilgan.',
              '2006 yilda Toshkent arxitektura-qurilish institutini tamomlagan.',
              '2006-2020 yillarda Toshkent arxitektura-qurilish institutida faoliyat ko‘rsatgan.',
              '2021 yildan boshlab OAK Kotibiyatida bosh inspektor lavozimida faoliyat olib bormoqda.',
            ],
          },
          {
            name: 'Yuldoshev Yusuf Sherlievich',
            role: 'Fizika-matematika va texnika fanlari bo‘yicha bosh inspektor',
            degree: 'texnika fanlari bo‘yicha PhD',
            photo: '/staff/yuldoshev.jpg',
            bio: [
              '1986 yilda Qashqadaryo viloyatida tug‘ilgan.',
              '2012 yilda O‘zbekiston milliy universitetini tamomlagan.',
              '2013-2020 yillarda Muhammad al-Xorazmiy nomidagi Toshkent axborot texnologiyalari universiteti huzuridagi axborot – kommunikatsion texnologiyalari ilmiy – innovatsion markazida fa’oliyat ko‘rsatgan.',
              '2021 yildan boshlab OAK Kotibiyatida bosh inspektor lavozimida faoliyat olib bormoqda.',
            ],
          },
          {
            name: 'Inoyatova Yulduz Abduvaxabovna',
            role: 'Bosh inspektor',
            degree: 'Tibbiyot fanlari nomzodi',
            photo: '/staff/inoyatova.jpg',
            bio: [
              '1974 yili Toshkent shaxrida tug‘ilgan. Ikkinchi Toshkent davlat tibbiyot institutini 1998 yilda tibbiy-profilaktika ishi mutaxassisligi bo‘yicha tugatgan. 1998-2005 yildarda Ikkinchi Toshkent davlat tibbiyot institutida faoliyat ko‘rsatgan. 2005 yildan boshlab OAKda faoliyat ko‘rsatadi.',
            ],
          },
          {
            name: 'Abduraxmanov Ubaydulla Zulfiqorovich',
            role: 'Qishloq xo‘jaligi va veterinariya fanlari bo‘yicha bosh inspektor',
            degree: 'Qishloq xo‘jaligi fanlari doktori (DSc), katta ilmiy xodim',
            photo: '/staff/abduraxmanov.jpg',
            bio: [
              '1984 yilda Surxondaryo viloyatida tug‘ilgan.',
              '2009 yilda Toshkent davlat agrar universitetini tamomlagan.',
              '2010-2014 yillarda O‘zbekiston paxtachilik ilmiy-tadqiqot instituti, 2014-2023 yillarda Paxta seleksiyasi, urug‘chiligi va etishtirish agrotexnologiyalari ilmiy-tadqiqot institutida faoliyat ko‘rsatgan.',
              '2020 yildan boshlab OAKda faoliyat ko‘rsatadi.',
            ],
          },
        ],
        dutiesTitle: 'Kotibiyatning asosiy vazifalari',
        duties: [
          'O‘zbekiston Respublikasi Prezidentining hujjatlari va topshiriqlari, Hukumat qarorlari va topshiriqlarini o‘z muddatida samarali va natijali ijro etilishi hamda jismoniy va yuridik shaxslarning murojaatlarini taaluqliligi bo‘yicha muddatida sifatli ko‘rib chiqilishini ta’minlash;',
          'faoliyat yo‘nalishi bo‘yicha himoya qilingan falsafa doktori (PhD) va fan doktori (DSc) dissertatsiyalarining O‘zbekiston Respublikasi OAK talablariga muvofiqligi yuzasidan shaxsan javob beradi va OAK Rayosati majlisida belgilangan tartibda hisobot beradi;',
          'yuqori tashkilotlar qaror va topshiriqlari hamda tegishli hisobotlarni o‘z yo‘nalishida muddatida sifatli ijrosini ta’minlaydi;',
          'mas’ul bo‘lgan ekspert kengashlari ishini tashkil etadi;',
          'hujjatlar, qarorlar, buyruqlar, shuningdek, hisobotlar, statistik shakllar, tahliliy materiallar, elektron bazalar, xatlar, fuqarolar murojaatlariga javoblar va boshqalarni o‘z vaqtida sifatli tayyorlaydi;',
          'AKTdan samarali foydalanadi va axborot xavfsizligini ta’minlaydi;',
          'dissertatsiyalar himoyalari to‘g‘risidagi ma’lumotlarni OAK veb-sayti va «OAK Byulleteni» jurnalida chop etish uchun taqdim etilgan hujjatlarni me’yoriy-texnik ekspertizadan o‘tkazadi va tegishli hujjatlarni OAK Tartib-qoida komissiyasiga muhokamaga va veb-saytga joylashtirishga taqdim etadi;',
          'ilmiy darajalar va ilmiy unvonlar bo‘yicha attestatsiya ishlarini me’yoriy-texnik ekspertizadan o‘tkazadi, ularga xulosa beradi hamda OAK Tartib-qoida komissiyasiga muhokamaga taqdim etadi;',
          'ilmiy darajalar beruvchi ilmiy kengashlar, ular qoshidagi ilmiy seminarlar va OTM/ITMlari kengashlari faoliyatini o‘rganishni tashkil etadi va o‘rganish natijalari bo‘yicha tegishli materiallarni tayyorlanishini ta’minlaydi;',
          'ilmiy darajalar beruvchi ilmiy kengash (bir martalik ilmiy kengash)larni tuzish va ular faoliyati bilan bog‘liq masalalarni ko‘rib chiqishni tashkil etadi.',
        ],
      },
      {
        type: 'unit',
        id: 'axborot-tahlil',
        icon: 'chart',
        title: 'OAK Axborot-tahlil bo‘limi',
        staff: [
          {
            name: 'Mahmanov Orif Qudratovich',
            role: 'Bo‘lim boshlig‘i',
            degree: 'texnika fanlari doktori (DSc), dotsent',
            photo: '/staff/mahmanov.jpg',
            bio: [
              '1988 yilda Qashqadaryo viloyatida tug‘ilgan.',
              '2013 yilda Toshkent axborot texnologiyalari universitetini tamomlagan.',
              '2013-2014 yillarda Toshkent axborot texnologiyalari universiteti huzuridagi Dasturiy mahsulotlar va apparat-dasturiy majmualar yaratish markazida, 2013-2014 yillarda "OAK AKT joriy etish va rivojlantirish markazi"da faoliyat ko‘rsatgan.',
              '2024 yildan boshlab OAKda bo‘lim boshlig‘i lavozimida faoliyat olib bormoqda.',
            ],
          },
          {
            name: 'Zulunov Satvoldi Mamatovich',
            role: 'Bosh mutaxassis',
            degree: 'Fizika-matematika fanlari nomzodi, katta ilmiy xodim',
            photo: '/staff/zulunov.jpg',
            bio: [
              '1949 yida Andijon viloyatida tug‘ilgan. Toshkent davlat universitetini 1971 yilda matematika mutaxassisligi bo‘yicha tugatgan. 1971-1993 yildarda Rossiya FA Sibir bo‘limida, O‘zbekiston Respublikasi FA Matematika institutida turli lavozimlarda faoliyat ko‘rsatgan. 1993 yildan boshlab OAKda faoliyat ko‘rsatadi.',
            ],
          },
        ],
        dutiesTitle: 'OAK Axborot-tahlil bo‘limining asosiy vazifalari',
        duties: [
          'O‘zbekiston Respublikasi Prezidentining hujjatlari va topshiriqlari, Hukumat qarorlari va topshiriqlarini o‘z muddatida samarali va natijali ijro etilishi hamda jismoniy va yuridik shaxslarning murojaatlarini taaluqliligi bo‘yicha muddatida sifatli ko‘rib chiqilishini ta’minlash;',
          'OAK bo‘linmalaridan tegishli ma’lumotlarni yig‘ish, umumlashtirish asosida chorak va yillik hisobotlarni tayyorlash va yuqori tashkilotlarga taqdim etish;',
          'OAK veb-sayti va Yagona interaktiv davlat xizmatlari portali orqali interaktiv davlat xizmatlarini ko‘rsatish ishlarini tashkil etish;',
          'axborot-kommunikatsiya texnologiyalari yo‘nalishidagi nis.egov.uz tizimi savolnomasini muddatida, sifatli va ob’ektiv ma’lumotlar bilan to‘ldirib borish;',
          'mas’ul xodimlar bilan birgalikda OAK veb-sayti, axborot tizimlar va elektron hujjat aylanish tizimlarining tegishli ravishda ishlashini ta’minlash;',
          'oliy malakali ilmiy va ilmiy-pedagog kadrlar attestatsiyasi bo‘yicha ma’lumotlar bazasini yuritish va yangilab orish, OAK tegishli bo‘linmalari bilan birgalikda oylik hisobot ma’lumotlari va statistik axborotlarni tayyorlash.',
        ],
      },
      {
        type: 'unit',
        id: 'yuriskonsult',
        icon: 'scale',
        title: 'Yuriskonsult',
        staff: [
          {
            name: 'Masaidova Marg‘uba Muratovna',
            role: 'Yuriskonsult',
            degree: '1-darajali yurist',
            photo: '/staff/masaidova.jpg',
            bio: [
              '1979 yilda Qirg‘iziston Respublikasi, O‘sh shahrida tug‘ilgan.',
              'Toshkent davlat yuridik isntitutini 2008 yilda tugatgan.',
              '2010 yili 2- Toshkent yuridik kolleji mahsus fanlar kafedrasi o‘qituvchisi lavozimida faoliyat qo‘rsatgan. 2010 yildan O‘zbekiston Respublikasi Oliy attestatsiya kommissiyasi yuridik maslahatchisi lavozimida faoliyat olib bormoqda.',
            ],
          },
        ],
        dutiesTitle: 'Yuridik maslahatchining asosiy vazifalari',
        duties: [
          'O‘zbekiston Respublikasi Prezidentining hujjatlari va topshiriqlari, Hukumat qarorlari va topshiriqlarini o‘z muddatida samarali va natijali ijro etilishi hamda jismoniy va yuridik shaxslarning murojaatlarini taaluqliligi bo‘yicha muddatida sifatli ko‘rib chiqilishini ta’minlash;',
          'OAKning huquqni qo‘llash faoliyatida qonun ustuvorligi va qonuniylikni ta’minlashni tashkil etish;',
          'OAK tomonidan ishlab chiqilayotgan (qabul qilinayotgan) normativ-huquqiy va boshqa hujjatlar loyihalarining qonunchilikka muvofiqligi ustidan nazoratni olib borish;',
          'OAKning qonun ijodkorligi faoliyatida ishtirok etish, qonunchilikni takomillashtirish yuzasidan takliflarni tayyorlash masalalarida tuzilmalar ishini muvofiqlashtirish;',
          'OAK xodimlarining huquqiy madaniyati va huquqiy savodxonligini oshirish, ularga qabul qilinayotgan normativ-huquqiy hujjatlarning mazmun va ahamiyatini, shu jumladan zamonaviy axborot-kommunikatsiya texnologiyalari orqali yetkazishda ishtirok etish;',
          'shartnomaviy-huquqiy va talabnoma-da’vo ishlarini yuritish, davlat organi va tashkilotining mulkiy va boshqa manfaatlarini ishonchli himoya qilinishini ta’minlash.',
        ],
      },
      {
        type: 'unit',
        id: 'buxgalteriya',
        icon: 'database',
        title: 'Buxgalteriya',
        staff: [
          {
            name: 'Isroilov Zoxid Barotovich',
            role: 'Bosh xisobchi',
            photo: '/staff/isroilov.jpg',
            phone: '(71) 233-11-43',
            phoneHref: 'tel:+998712331143',
            email: 'vakglbux@oak.uz',
            bio: [
              '1983 yilda Jizzax viloyati Baxmal tumanida tug‘ilgan. Toshkent davlat agrar universitetini 2004 yilda tugatgan.',
              '2005-2010 yillarda Xalq ta’limi vazirligida va vazirlik tasarrufidagi tashkilotlarda hisobchi va bosh hisobchi, 2011-2012 yillarda Markaziy davlat arxivida bosh hisobchi lavozimida lavozimida faoliyat qo‘rsatgan. 2012 yildan O‘zbekiston Respublikasi Oliy attestatsiya kommissiyasi bosh hisobchi lavozimida faoliyat olib bormoqda.',
            ],
          },
          {
            name: 'Ponomaryova Svetlana Valer’evna',
            role: '1-toifali hisobchi',
            photo: '/staff/ponomaryova.jpg',
            phone: '(71) 233-11-43',
            phoneHref: 'tel:+998712331143',
            email: 'ponomareva.s@oak.uz',
            bio: [
              '1973 yilda Toshkent shahrida tug‘ilgan. 2008 yilda Toshkent temir yo‘l transporti kasb-hunar kollejini tugatgan. 2010 yildan O‘zbekiston Respublikasi Oliy attestatsiya kommissiyasi 1-toifali hisobchisi vazifasida faoliyat olib bormoqda.',
            ],
          },
        ],
        dutiesTitle: 'Buxgalteriyaning asosiy vazifalari',
        duties: [
          'Buxgalteriya hisobi to‘g‘risidagi O‘zbekiston Respublikasi Qonuni va tegishli normativ-huquqiy hujjatlarga muvofiq holda buxgalteriya ishini tashkil etish;',
          'byudjet va byudjetdan tashqari mablag‘larining maqsadli va samarali ishlatilishini ta’minlaydi hamda ularning hisob-kitobini olib borish;',
          'soliq inspeksiyasi, statistika boshqarmasi, bank va nafaqalar jamg‘armasiga hisobotlar tayyorlash va topshirish;',
          'debitorlik va kreditorlikni doimiy ravishda nazorat qilib boradi; doimiy ravishda kassa inventarizatsiyasini o‘tkazadi; davlat xaridlari bo‘yicha elektron savdolarni tashkil etish;',
          'OAK ish haqi va boshqa to‘lovlar to‘g‘risidagi hisob-kitoblarni yuritish;',
          'bank va G‘aznachilik uchun to‘lov topshiriqnomalarini tayyorlash;',
          'kassa va haqiqiy xarajatlar hisobotini yuritish;',
          'mulk hisob-kitobini olib boradi va buxgalteriya hisobi va hisobotini olib borish;',
          'g‘aznachilikda ro‘yxatdan o‘tkazish uchun shartnomalarni tayyorlash.',
        ],
      },
    ],
  },

  // Manba: https://oak.uz/pages/110 (namuna: oak.uz/userfiles/files/obyektivka-namuna.docx)
  'bosh-ish-orinlari': {
    oakId: 110,
    section: 'Oliy attestatsiya komissiyasi',
    title: 'Bo‘sh ish o‘rinlari',
    description:
      'O‘zbekiston Respublikasi Oliy attestatsiya komissiyasidagi bo‘sh ish o‘rinlari, nomzodlarga qo‘yiladigan talablar va ob’ektiv-ma’lumotnoma yuborish tartibi.',
    updated: '01.03.2024',
    blocks: [
      {
        type: 'status',
        title: 'Ayni paytda bo‘sh ish joyi yo‘q',
      },
      {
        type: 'reqs',
        icon: 'clipboard',
        title: 'O‘zbekiston Respublikasi Oliy attestatsiya komissiyasida bo‘sh o‘rinlarga qo‘yiladigan talablar',
        items: [
          {
            icon: 'award',
            label: 'Ish tajribasi',
            value: 'Oliy malakali ilmiy va ilmiy-pedagog kadrlar davlat attestatsiyasi sohasida ish tajribasiga ega bo‘lishi kerak.',
            wide: true,
          },
          { icon: 'cap', label: 'Ma’lumoti', value: 'oliy' },
          { icon: 'users', label: 'Jinsi', value: 'farqi yo‘q' },
          { icon: 'clock', label: 'Yoshi', value: '50 gacha' },
          { icon: 'heart', label: 'Imkoniyati cheklanganligi', value: 'farqi yo‘q' },
          { icon: 'building', label: 'Oilaviy sharoiti', value: 'farqi yo‘q' },
          { icon: 'globe', label: 'Tillarni bilishi', value: 'o‘zbek, rus va imkon qadar ingliz tillari' },
        ],
        note: 'Ilmiy darajaga egaligi qo‘llab-quvvatlanadi.',
      },
      {
        type: 'apply',
        icon: 'send',
        title: 'Hujjat topshirish tartibi',
        steps: [
          {
            icon: 'download',
            title: 'Namunani yuklab oling',
            text: 'Ob’ektiv-ma’lumotnoma talablari',
            link: { title: 'obyektivka-namuna.docx', meta: '58,47 Kb', href: '/files/obyektivka-namuna.docx', download: true },
          },
          {
            icon: 'mail',
            title: 'Elektron pochtaga yuboring',
            text: 'Ob’ektiv-ma’lumotnoma info@oak.uz elektron pochtasiga yuborilishi kerak.',
            link: { title: 'info@oak.uz', href: 'mailto:info@oak.uz' },
          },
        ],
      },
    ],
  },

  // Manba: https://oak.uz/pages/25536 (lotin yozuvidagi varianti; asl manba: digital.uz)
  'raqamli-hukumat': {
    oakId: 25536,
    section: 'Faoliyat',
    title: 'Raqamli hukumat',
    heading: 'Elektron davlat xizmatlari: Yagona interaktiv davlat xizmatlari portali',
    description:
      'Yagona interaktiv davlat xizmatlari portali (YaIDXP), mobil ilova, Mobile-ID tizimi, kompozit va ijtimoiy himoya xizmatlari bo‘yicha raqamli hukumat ko‘rsatkichlari.',
    updated: '30.10.2025',
    lead:
      'Yagona interaktiv davlat xizmatlari portali (YaIDXP) orqali 347 turdagi xizmat onlayn shaklda ko‘rsatilishi yo‘lga qo‘yilgan (o‘tgan yil shu davriga nisbatan o‘sish 135 foiz).',
    facts: [
      { value: '347 tur', label: 'YaIDXP orqali onlayn ko‘rsatiladigan xizmatlar' },
      { value: '3 mln+', label: 'Portalda ro‘yxatdan o‘tgan foydalanuvchilar' },
      { value: '9.5 mln', label: 'Yil boshidan xizmatlardan foydalanish soni' },
    ],
    blocks: [
      {
        type: 'topics',
        icon: 'laptop',
        title: 'Yagona portal va xizmat ko‘rsatish kanallari',
        items: [
          {
            icon: 'globe',
            title: 'Yagona interaktiv davlat xizmatlari portali',
            metric: '370 taga',
            text: [
              'Hisobot davrida 47 ta xizmat joriy qilingan bo‘lsa, yil yakuniga qadar Yagona portaldagi xizmatlar soni 370 taga yetkaziladi. Joriy qilinayotgan barcha elektron davlat xizmatlarining to‘lov jarayonlari Yagona billing tizimiga ulanadi.',
              'Bugungi kunda mazkur portalda ro‘yxatdan o‘tgan foydalanuvchilar soni 3 milliondan ortgan. Shuningdek, foydalanuvchilar tomonidan portal xizmatlaridan yil boshidan jami 9.5 mln. marotaba foydalanilgan (o‘tgan yil shu davriga nisbatan o‘sish 160 foiz).',
            ],
          },
          {
            icon: 'mobile',
            title: 'Mobil ilova',
            metric: '155 ta',
            text: 'Shu bilan birga, Yagona portalning mobil ilovasida 155 ta (o‘sish 375 foiz) elektron davlat xizmatlari aholi va yuridik shaxslarga taqdim etilmoqda.',
          },
          {
            icon: 'mail',
            title: 'Pochta aloqasi ob’ektlari',
            metric: '1037 ta',
            text: 'Aholi va tadbirkorlarga davlat xizmatlarini ko‘rsatishda qulayliklar yaratish maqsadida, hududlarda 1037 ta pochta aloqasi ob’ektlarida YaIDXP platformasidan foydalangan holda 60 turdagi davlat xizmatlarini taqdim etish yo‘lga qo‘yilgan.',
          },
        ],
      },
      {
        type: 'topics',
        icon: 'shield',
        title: 'Identifikatsiya va elektron hujjatlar',
        items: [
          {
            icon: 'shield',
            title: 'Mobile-ID tizimi',
            metric: '30 ming+',
            text: [
              'Shuningdek, Davlat xizmatlaridan foydalanish uchun shaxsni identifikatsiyalashning mavjud tizim va vositalariga qo‘shimcha ravishda jismoniy shaxsni identifikatsiyalashning Mobile-ID tizimi joriy etildi.',
              'Mobile-ID tizimi yordamida Yagona portaldagi 61 turdagi elektron davlat xizmatlaridan foydalanish jarayonida majburiy tartibda Elektron raqamli imzo bilan tasdiqlash amaliyotidan voz kechiladi.',
              'Mobile-ID tizimida qisqa davrda 30 mingdan ortiq foydalanuvchilar ro‘yxatdan o‘tdi.',
            ],
          },
          {
            icon: 'file',
            title: 'Elektron tibbiy ma’lumotnoma',
            metric: 'QR-kod',
            text: '2022 yil 1 apreldan Toshkent shahrida, 2022 yil 1 iyuldan esa butun respublika hududida tibbiyot muassasalari tomonidan o‘lim haqida tibbiy guvohnoma berish tartibi bekor qilinib, faqat elektron tizim orqali o‘lim haqida tibbiy ma’lumotnoma shakllantirish tartibi joriy etildi hamda o‘lim holati fuqarolik holati dalolatnomalarini yozish organlarida qayd qilinganligi haqida tibbiyot muassasalari tomonidan berilgan QR-kod (matrik shtrixli kod) tasviri tushirilgan ma’lumotnoma o‘lim haqidagi gerbli guvohnomaga tenglashtiriladi hamda davlat organlari va tashkilotlar tomonidan qabul qilishni rad etish qat’iyan taqiqlandi.',
          },
        ],
      },
      {
        type: 'topics',
        icon: 'users',
        title: 'Kompozit va ijtimoiy xizmatlar',
        items: [
          {
            icon: 'list',
            title: 'Kompozit xizmatlar',
            metric: '19 → 6',
            text: [
              'Bugungi kunda 19 turdagi davlat xizmatlari kompleks birlashtirilishi natijasida 6 turdagi kompozit shakldagi xizmatlarni ko‘rsatish yo‘lga qo‘yildi.',
              'Masalan, tug‘ilganlikni qayd etish bilan bog‘liq kompleks davlat xizmatidan foydalanish natijasida kompozit shaklda bir vaqtning o‘zida bitta so‘rov orqali tug‘ilganlikni qayd etish, oilaviy poliklinikaga hisobga qo‘yish, bir martalik nafaqa pulini olish, ota-onaning doimiy ro‘yxatda turgan manzili bo‘yicha ro‘yxatga qo‘yish, bolani bog‘chaga navbatga qo‘yish xizmatlaridan foydalanish mumkin.',
            ],
          },
          {
            icon: 'heart',
            title: 'Ijtimoiy himoya xizmatlari',
            metric: '200 ming+',
            text: 'Ijtimoiy himoya yagona reestriga kirish uchun ariza berish, pensiya haqida ma’lumot, nafaqa tayinlash uchun ariza berish va boshqa xizmatlar ishga tushirildi. Ushbu xizmatlardan 2022 yil davomida 200 ming marotabadan ko‘p foydalanilgan bo‘lib, foydalanuvchilarning ortiqcha harajatlari va vaqti iqtisod qilingan.',
          },
          {
            icon: 'award',
            title: 'Nafaqa tayinlash uchun ariza berish',
            metric: '164 ming+',
            text: 'Yagona interaktiv davlat xizmatlari portalida Nafaqa tayinlash uchun ariza berish xizmati orqali pensiya yoshiga etgan biroq etarli ish stajiga ega bo‘lmagan shaxslar, yoshidan qat’i nazar ish stajiga ega bo‘lmagan I va II guruh nogironligi bo‘lgan shaxslar va nogironligi bo‘lgan bolaga qaragan onalarga yoshga doir nafaqalarni olish uchun ariza berish imkoniyati yaratildi. Bugungi kunga qadar mazkur xizmat orqali 164 mingdan ortiq nafaqalar tayinlangan.',
          },
        ],
      },
      {
        type: 'note',
        title: 'Natija',
        text: 'Bugungi kunda chora-tadbirlar dasturiga kiritilgan 22 ta xizmat Yagona portalda joriy etildi hamda xizmatlar soni 340 tadan ortiqni tashkil etmoqda.',
        link: { title: 'Manba: digital.uz', href: 'https://digital.uz/oz/activity_page/e_government' },
      },
    ],
  },

  // Manba: https://oak.uz/pages/127 — "ОАК давлат хизматлари рўйхати (30.05.2019)"
  // (asl matn kirill yozuvida; xizmat nomlari lotin yozuviga o'girilgan)
  'davlat-xizmatlari-royxati': {
    oakId: 127,
    section: 'Raqamli hukumat',
    title: 'Davlat xizmatlari ro‘yxati',
    heading: 'OAK davlat xizmatlari ro‘yxati',
    description:
      'Oliy attestatsiya komissiyasi tomonidan interaktiv.oak.uz orqali ko‘rsatiladigan davlat xizmatlari va ularning ma’muriy reglamentlari.',
    updated: '30.05.2019',
    lead:
      'Quyidagi davlat xizmatlari OAKning interaktiv xizmatlar portali (interaktiv.oak.uz) orqali elektron shaklda ko‘rsatiladi. Har bir xizmat uchun uni ko‘rsatish tartibini belgilovchi reglamentni yuklab olishingiz mumkin.',
    facts: [
      { value: '6 ta', label: 'OAK davlat xizmatlari' },
      { value: 'PhD · DSc', label: 'Ilmiy darajalar berish' },
      { value: 'Onlayn', label: 'interaktiv.oak.uz orqali' },
    ],
    blocks: [
      {
        type: 'docs',
        icon: 'list',
        title: 'Davlat xizmatlari',
        items: [
          {
            kind: 'Daraja',
            title: 'Falsafa doktori (Doctor of Philosophy, PhD) ilmiy darajasini berish',
            links: [
              { href: 'https://interaktiv.oak.uz/', action: 'Xizmatdan foydalanish' },
              { href: 'https://oak.uz/userfiles/files/1%20Davlat%20xizmati%20reglamenti%20(PhD).pdf', action: 'Reglament', pdf: true },
            ],
          },
          {
            kind: 'Daraja',
            title: 'Fan doktori (Doctor of Science, DSc) ilmiy darajasini berish',
            links: [
              { href: 'https://interaktiv.oak.uz/', action: 'Xizmatdan foydalanish' },
              { href: 'https://oak.uz/userfiles/files/2%20Davlat%20xizmati%20reglamenti%20(DSc).pdf', action: 'Reglament', pdf: true },
            ],
          },
          {
            kind: 'Unvon',
            title: 'Dotsent ilmiy unvonini berish',
            links: [
              { href: 'https://interaktiv.oak.uz/', action: 'Xizmatdan foydalanish' },
              { href: 'https://oak.uz/userfiles/files/4%20Davlat%20xizmati%20reglamenti%20(Dotsent).pdf', action: 'Reglament', pdf: true },
            ],
          },
          {
            kind: 'Unvon',
            title: 'Katta ilmiy xodim ilmiy unvonini berish',
            links: [
              { href: 'https://interaktiv.oak.uz/', action: 'Xizmatdan foydalanish' },
              { href: 'https://oak.uz/userfiles/files/5%20Davlat%20xizmati%20reglamenti%20(Katta%20ilmiy%20xodim).pdf', action: 'Reglament', pdf: true },
            ],
          },
          {
            kind: 'Unvon',
            title: 'Professor ilmiy unvonini berish',
            links: [
              { href: 'https://interaktiv.oak.uz/', action: 'Xizmatdan foydalanish' },
              { href: 'https://oak.uz/userfiles/files/3%20Davlat%20xizmati%20reglamenti%20(Professor).pdf', action: 'Reglament', pdf: true },
            ],
          },
          {
            kind: 'Nostrifikatsiya',
            title: 'Xorijiy davlatlarda ilmiy daraja olganlik to‘g‘risidagi hujjatlarni tan olish va nostrifikatsiyalash (ekvivalentligini qayd etish)',
            links: [
              { href: 'https://interaktiv.oak.uz/', action: 'Xizmatdan foydalanish' },
              { href: 'https://oak.uz/userfiles/files/6%20Davlat%20xizmati%20reglamenti%20(Nostrifikatsiya).pdf', action: 'Reglament', pdf: true },
            ],
          },
        ],
      },
    ],
  },

  // Manba: https://oak.uz/pages/131 — "Очиқ маълумотлар (18.02.2020)".
  // Ma'lumotlar to'plami nomlari asl kirill yozuvida qoldirilgan; fayllar data.egov.uz dan.
  // `kind` — mavzu bo'yicha guruh (oak.uz da yo'q, sahifani o'qishni yengillatish uchun).
  'ochiq-malumotlar-toplami': {
    oakId: 131,
    section: 'Raqamli hukumat',
    title: 'Ochiq ma’lumotlar to‘plami',
    heading: 'Ochiq ma’lumotlar',
    description:
      'Oliy attestatsiya komissiyasining data.egov.uz ochiq ma’lumotlar portalida e’lon qilingan ma’lumotlar to‘plamlari (CSV, JSON, XML).',
    updated: '15.07.2026',
    lead:
      'OAKning ochiq ma’lumotlari O‘zbekiston Respublikasi ochiq ma’lumotlar portalida (data.egov.uz) joylashtirilgan. Har bir to‘plamni CSV, JSON yoki XML formatida yuklab olishingiz mumkin.',
    facts: [
      { value: '17 ta', label: 'Ochiq ma’lumotlar to‘plami' },
      { value: 'CSV · JSON · XML', label: 'Yuklab olish formatlari' },
      { value: 'data.egov.uz', label: 'Ochiq ma’lumotlar portali' },
    ],
    blocks: [
      {
        type: 'docs',
        icon: 'database',
        title: 'Ochiq ma’lumotlar ro‘yxati',
        lead: 'Barcha to‘plamlar: data.egov.uz/organizations/395',
        leadHref: 'https://data.egov.uz/organizations/395',
        items: [
          {
            kind: 'Tashkilot',
            icon: 'database',
            date: '15.07.2026',
            title: 'Раҳбарият билан боғланиш маълумотлари ва уларнинг қабул қилиш вақти',
            links: [
              { href: 'https://data.egov.uz/data/6111267bdb32b99538e08284', action: 'Portalda ko‘rish' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=6111267bdb32b99538e08284&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=6111267bdb32b99538e08284&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=6111267bdb32b99538e08284&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Tashkilot',
            icon: 'database',
            date: '15.07.2026',
            title: 'Ташкилотнинг номи, манзили ва жойлашув маълумотлари',
            links: [
              { href: 'https://data.egov.uz/data/611126b7db32b99538e08286', action: 'Portalda ko‘rish' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=611126b7db32b99538e08286&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=611126b7db32b99538e08286&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=611126b7db32b99538e08286&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Tashkilot',
            icon: 'database',
            date: '15.07.2026',
            title: 'Ташкилот таркибига кирувчи муассасалар рўйхати, уларнинг манзиллари ва бошқа алоқа маълумотлари',
            links: [
              { href: 'https://data.egov.uz/data/61112708db32b99538e08288', action: 'Portalda ko‘rish' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=61112708db32b99538e08288&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=61112708db32b99538e08288&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=61112708db32b99538e08288&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Tashkilot',
            icon: 'database',
            date: '15.07.2026',
            title: 'Мавжуд бўш иш ўринлари ҳақида маълумот',
            links: [
              { href: 'https://data.egov.uz/data/61112749db32b99538e0828a', action: 'Portalda ko‘rish' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=61112749db32b99538e0828a&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=61112749db32b99538e0828a&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=61112749db32b99538e0828a&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Attestatsiya',
            icon: 'database',
            date: '15.07.2026',
            title: 'Олий малакали илмий ва илмий-педагог кадрлар ихтисосликлари рўйхати',
            links: [
              { href: 'https://data.egov.uz/data/6111284edb32b99538e08290', action: 'Portalda ko‘rish' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=6111284edb32b99538e08290&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=6111284edb32b99538e08290&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=6111284edb32b99538e08290&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Attestatsiya',
            icon: 'database',
            date: '15.07.2026',
            title: 'Фан доктори (DSc) ва фалсафа доктори (PhD) илмий даражасини берувчи илмий кенгашлар рўйхати',
            links: [
              { href: 'https://data.egov.uz/data/611127eddb32b99538e0828e', action: 'Portalda ko‘rish' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=611127eddb32b99538e0828e&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=611127eddb32b99538e0828e&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=611127eddb32b99538e0828e&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Attestatsiya',
            icon: 'database',
            date: '15.07.2026',
            title: 'Илмий даража ва илмий унвонларда тасдиқланганлар сони',
            links: [
              { href: 'https://data.egov.uz/data/61112898db32b99538e08292', action: 'Portalda ko‘rish' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=61112898db32b99538e08292&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=61112898db32b99538e08292&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=61112898db32b99538e08292&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Murojaat',
            icon: 'database',
            date: '15.07.2026',
            title: 'Фуқароларнинг мурожаатларини кўриб чиқиш натижалари ва мурожаат каналлари бўйича маълумот (телефон, ёзма равишда, веб-сайт ва электрон почта орқали)',
            links: [
              { href: 'https://data.egov.uz/data/61112785db32b99538e0828c', action: 'Portalda ko‘rish' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=61112785db32b99538e0828c&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=61112785db32b99538e0828c&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=61112785db32b99538e0828c&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Attestatsiya',
            icon: 'database',
            date: '15.07.2026',
            title: 'Фан доктори (DSc) илмий даражасида тасдиқланганлар рўйхати',
            links: [
              { href: 'https://data.egov.uz/data/611128dbdb32b99538e08294', action: 'Portalda ko‘rish' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=611128dbdb32b99538e08294&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=611128dbdb32b99538e08294&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=611128dbdb32b99538e08294&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Attestatsiya',
            icon: 'database',
            date: '15.07.2026',
            title: 'Фалсафа доктори (PhD) илмий даражасида тасдиқланганлар рўйхати',
            links: [
              { href: 'https://data.egov.uz/data/61112935db32b99538e08296', action: 'Portalda ko‘rish' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=61112935db32b99538e08296&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=61112935db32b99538e08296&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=61112935db32b99538e08296&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Attestatsiya',
            icon: 'database',
            date: '15.07.2026',
            title: 'Профессор илмий унвонида тасдиқланганлар рўйхати',
            links: [
              { href: 'https://data.egov.uz/data/6111297ddb32b99538e08298', action: 'Portalda ko‘rish' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=6111297ddb32b99538e08298&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=6111297ddb32b99538e08298&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=6111297ddb32b99538e08298&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Attestatsiya',
            icon: 'database',
            date: '15.07.2026',
            title: 'Доцент илмий унвонида тасдиқланганлар рўйхати',
            links: [
              { href: 'https://data.egov.uz/data/611129b8db32b99538e0829a', action: 'Portalda ko‘rish' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=611129b8db32b99538e0829a&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=611129b8db32b99538e0829a&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=611129b8db32b99538e0829a&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Attestatsiya',
            icon: 'database',
            date: '15.07.2026',
            title: 'Катта илмий ходим илмий унвонида тасдиқланганлар рўйхати',
            links: [
              { href: 'https://data.egov.uz/data/611129f7db32b99538e0829c', action: 'Portalda ko‘rish' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=611129f7db32b99538e0829c&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=611129f7db32b99538e0829c&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=611129f7db32b99538e0829c&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Tashkilot',
            icon: 'database',
            date: '15.07.2026',
            title: 'Хизмат автотранспорт воситалари тўғрисидаги маълумотлар',
            links: [
              { href: 'https://data.egov.uz/data/61443494ba3615f6f07cc7e8', action: 'Portalda ko‘rish' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=61443494ba3615f6f07cc7e8&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=61443494ba3615f6f07cc7e8&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=61443494ba3615f6f07cc7e8&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Tashkilot',
            icon: 'database',
            date: '15.07.2026',
            title: 'Мансабдор шахсларнинг хизмат сафарлари тўғрисидаги маълумотлар',
            links: [
              { href: 'https://data.egov.uz/data/61443437ba3615f6f07cc7e6', action: 'Portalda ko‘rish' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=61443437ba3615f6f07cc7e6&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=61443437ba3615f6f07cc7e6&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=61443437ba3615f6f07cc7e6&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Moliya',
            icon: 'database',
            date: '15.07.2026',
            title: 'Давлат харидлари тўғрисидаги маълумотлар',
            links: [
              { href: 'https://data.egov.uz/data/614433c9ba3615f6f07cc7e4', action: 'Portalda ko‘rish' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=614433c9ba3615f6f07cc7e4&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=614433c9ba3615f6f07cc7e4&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=614433c9ba3615f6f07cc7e4&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Moliya',
            icon: 'database',
            date: '15.07.2026',
            title: 'Таслиқланган йиллик ҳаражатлар сметаси ва унинг ижроси',
            links: [
              { href: 'https://data.egov.uz/data/63a3eb174a29670481b348e7', action: 'Portalda ko‘rish' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=63a3eb174a29670481b348e7&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=63a3eb174a29670481b348e7&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=63a3eb174a29670481b348e7&lang=1', action: 'XML', format: true },
            ],
          },
        ],
      },
    ],
  },


  // Manba: https://oak.uz/pages/6820 — PF-6247 Farmoni 1-ilovasi bo'yicha ochiq ma'lumotlar (02.07.2021).
  // Band matnlari asl kirill yozuvida qoldirilgan; fayllar oak.uz/userfiles dan.
  // `kind` — mavzu bo'yicha guruh, `Izoh` — OAKga taalluqli bo'lmagan bandlar (havolasiz).
  'ochiq-malumotlar-pf-6247': {
    oakId: 6820,
    section: 'Raqamli hukumat',
    title: 'Ochiq ma’lumotlar PF-6247',
    heading: 'Ijtimoiy ahamiyatga molik ochiq ma’lumotlar',
    description:
      'Prezidentning 2021-yil 16-iyundagi PF-6247-son Farmoni 1-ilovasiga muvofiq OAK tomonidan ochiq ma’lumot sifatida joylashtiriladigan ijtimoiy ahamiyatga molik ma’lumotlar ro‘yxati.',
    updated: '02.07.2021',
    lead:
      'Ўзбекистон Республикаси Президентининг 2021 йил 16 июндаги ПФ-6247-сон “Давлат органлари ва ташкилотларининг фаолияти очиқлигини таъминлаш, шунингдек, жамоатчилик назоратини самарали амалга оширишга доир қўшимча чора-тадбирлар тўғрисида”ги Фармони 1-иловаси билан тасдиқланган ОАК томонидан Очиқ маълумотлар сифатида жойлаштирилиши керак бўлган ижтимоий аҳамиятга молик маълумотлар РЎЙХАТИ',
    facts: [
      { value: '14 ta', label: '1-ilova bandlari' },
      { value: '10 ta', label: 'E’lon qilingan hujjatlar' },
      { value: 'PDF', label: 'Yuklab olish formati' },
    ],
    blocks: [
      {
        type: 'docs',
        icon: 'file',
        title: 'Ochiq ma’lumotlar ro‘yxati',
        items: [
          {
            kind: 'Hisobot',
            icon: 'file',
            title: 'Давлат органлари ва ташкилотларининг ўз фаолиятига оид ҳисоботи (давлат сирлари ва хизматда фойдаланиш учун мўлжалланган маълумотлар бундан мустасно).',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 1-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/Hisobot_2026_II.pdf.pdf', action: 'Yuklab olish', pdf: true },
            ],
          },
          {
            kind: 'Moliya',
            icon: 'file',
            title: 'Давлат харидлари тўғрисидаги маълумотлар, шу жумладан давлат харидларини амалга оширувчи шахслар томонидан тўғридан-тўғри шартномалар бўйича харид қилинадиган товарлар (ишлар, хизматлар).',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 3-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/3-band_2026-2-kvartal_Davlat_xaridlari.pdf', action: 'Yuklab olish', pdf: true },
            ],
          },
          {
            kind: 'Moliya',
            icon: 'file',
            title: 'Мансабдор шахсларнинг хизмат сафарлари ва хориждан ташриф буюрган меҳмонларни кутиб олиш харажатлари (хизмат сафарининг ёки ташрифнинг мақсади, суткалик пул, транспорт ва яшаш билан боғлиқ харажатлар (давлат сирлари ва хизматда фойдаланиш учун мўлжалланган маълумотлар бундан мустасно).',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 4-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/4-band_Xizmat_safarlari_II_2026.pdf', action: 'Yuklab olish', pdf: true },
            ],
          },
          {
            kind: 'Moliya',
            icon: 'file',
            title: 'Давлат бюджети, давлат мақсадли жамғармалари ҳамда бюджет ташкилотларининг бюджетдан ташқари жамғармалари ҳисобига харид қилиниши режалаштирилган товарлар (ишлар, хизматлар) тўғрисидаги маълумотлар (харид эълон қилинишидан камида 6 ой олдин).',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 5-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/5-band_uchun_2026_II_chorak.pdf', action: 'Yuklab olish', pdf: true },
            ],
          },
          {
            kind: 'Tashkilot',
            icon: 'file',
            title: 'Давлат харидлари ва инвестиция лойиҳалари доирасида ҳамда рухсат этиш хусусиятига эга ҳужжатларни бериш бўйича ташкил этиладиган харид комиссияларининг таркиби тўғрисидаги маълумотлар, шу жумладан: харид комиссияси таркибини тасдиқлаш ҳақидаги қарор; харид комиссияси аъзоларининг маълумотлари (фамилияси, исми ва отасининг исми, иш жойи ва эгаллаб турган лавозими).',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 6-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/1-ilova_6-band_2026-2.pdf', action: 'Yuklab olish', pdf: true },
            ],
          },
          {
            kind: 'Moliya',
            icon: 'file',
            title: 'Тасдиқланган йиллик харажатлар сметаси билан бир қаторда, унинг ижроси, шу жумладан объектларни қуриш, реконструкция қилиш ва капитал таъмирлаш ишлари, автомототранспорт воситаларини сотиб олиш ва сақлаш харажатлари тўғрисидаги маълумотлар.',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 14-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/14-band_2026-2-kvartal_Harajatlar_ijrosi.pdf', action: 'Yuklab olish', pdf: true },
            ],
          },
          {
            kind: 'Tashkilot',
            icon: 'file',
            title: 'Давлат органлари ва ташкилотлари тасарруфидаги хизмат автомототранспорт воситалари, хизмат уйлари ва бошқа кўчмас мулклар тўғрисидаги маълумотлар (тезкор-қидирув, ҳарбий ва бошқа махсус хизматларда фойдаланиладиган ашёлар бундан мустасно).',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 15-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/15_band_Xizmat_avtotransport_vositalari_II_2026.pdf', action: 'Yuklab olish', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2403_01-13_2403.pdf', action: 'Ma’lumotnoma', pdf: true },
            ],
          },
          {
            kind: 'Izoh',
            icon: 'alert',
            title: 'ОАКда лицензия ва рухсат этиш хусусиятига эга ҳужжатларни бериш ваколатлари мавжуд эмас.',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 16-band' }],
          },
          {
            kind: 'Izoh',
            icon: 'alert',
            title: 'ОАКда лицензия ва рухсат этиш хусусиятига эга ҳужжатларни бериш ваколатлари мавжуд эмас.',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 17-band' }],
          },
          {
            kind: 'Tashkilot',
            icon: 'file',
            title: 'Давлат органлари ва ташкилотлари ҳузуридаги жамоатчилик кенгашлари тўғрисидаги маълумотлар, шу жумладан: жамоатчилик кенгашининг тасдиқланган аъзолари ҳақидаги маълумотлар билан бир қаторда уларнинг алоқа маълумотлари (телефон, почта ва электрон манзиллари).',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 29-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/Jamoatchilik_kengashi_saytga_2023-III.pdf', action: 'Yuklab olish', pdf: true },
            ],
          },
          {
            kind: 'Reja',
            icon: 'file',
            title: 'Давлат органлари ва ташкилотларининг тасдиқланган ярим йиллик ва (ёки) йиллик иш режалари (давлат сирлари ва хизматда фойдаланиш учун мўлжалланган маълумотлар бундан мустасно).',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 30-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/2026_I_yarim_yillik.pdf', action: 'Yuklab olish (2026-yil I yarim yillik)', pdf: true },
            ],
          },
          {
            kind: 'Tashkilot',
            icon: 'file',
            title: 'Давлат органларига доимий фойдаланиш учун берилган ер майдонлари ва бошқа мол-мулкларни давлат-хусусий шериклик асосида олган юридик ва жисмоний шахслар тўғрисидаги маълумотлар.',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 31-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/%2B31-band_malumot.pdf', action: 'Yuklab olish', pdf: true },
            ],
          },
          {
            kind: 'Izoh',
            icon: 'alert',
            title: 'ОАКда инвестициялар дастурлари мавжуд эмас.',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 32-band' }],
          },
          {
            kind: 'Izoh',
            icon: 'alert',
            title: 'ОАК таркибига кирувчи давлат муассасалари мавжуд эмас.',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 34-band' }],
          },
        ],
      },
    ],
  },
  // Manba: https://oak.uz/pages/126 — "Ko‘p beriladigan savollar" (lotin yozuvidagi versiya).
  // Javob qismlari: matn (string) | { ul: [...] } | { ol: [...], start?, title? }
  //   ol elementi string yoki { text, ul } (ichki ro'yxat bilan) bo'lishi mumkin.
  // `tag` — mavzu filtri uchun (FAQ_TOPICS kalitlaridan biri).
  'tez-tez-beriladigan-savollarga-javoblar': {
    oakId: 126,
    section: 'Faoliyat',
    title: 'Tez-tez beriladigan savollarga javoblar',
    description:
      'Ilmiy darajalar, dissertatsiya, ilmiy nashrlar, ilmiy unvonlar va diplomlar bo‘yicha Oliy attestatsiya komissiyasiga ko‘p beriladigan savollar va ularga rasmiy javoblar.',
    heading: 'Ko‘p beriladigan savollar',
    updated: '30.05.2019',
    blocks: [
      {
        type: 'faq',
        icon: 'help',
        title: 'Ko‘p beriladigan savollar',
        topics: [
          { id: 'dissertatsiya', title: 'Dissertatsiya', icon: 'book' },
          { id: 'nashr', title: 'Ilmiy nashrlar', icon: 'file' },
          { id: 'daraja', title: 'Ilmiy daraja', icon: 'cap' },
          { id: 'unvon', title: 'Ilmiy unvon', icon: 'award' },
          { id: 'hujjat', title: 'Hujjatlar va diplomlar', icon: 'clipboard' },
        ],
        items: [
          {
            tag: 'dissertatsiya',
            q: 'Qanday holatda ilmiy ma’ruza shaklida himoya qilishga ruxsat beriladi?',
            a: [
              'Ilmiy ma’ruza shaklida faqat fan doktori (DSc) ilmiy darajasini olish uchun tayyorlangan dissertatsiyani yoqlashga ruxsat beriladi.',
              'Ilmiy ma’ruza shaklidagi dissertatsiya izlanuvchi bajargan ilmiy ishlar va asarlarda e’lon qilingan, ushbu fan tarmog‘ining mutaxassislariga ma’lum bo‘lgan fan va amaliyot uchun katta ahamiyatga molik natijalari umumlashtirilgan bayonidan iborat bo‘lib, doktorlik dissertatsiyasi avtoreferatining ikki barobar hajmida rasmiylashtiriladi.',
              'Ilmiy ishning ahamiyati, ilmiy ma’ruza shaklida dissertatsiyani himoya qilishning maqsadga muvofiqligi to‘g‘risidagi xulosalar izlanuvchining asosiy tadqiqotlari o‘tkazilgan muassasa tomonidan beriladi. Ilmiy ma’ruza shaklidagi dissertatsiyani himoya qilish uchun OAK Rayosatining ruxsati bo‘lishi zarur.',
            ],
          },
          {
            tag: 'dissertatsiya',
            q: 'Dissertatsiya ishi nechta bobdan iborat bo‘lishi kerak?',
            a: [
              'Fan doktori (DSc) ilmiy darajasini olish uchun tayyorlangan dissertatsiya kirish qismi, kamida to‘rtta bob, asosiy xulosalar va foydalanilgan adabiyotlar ro‘yxatidan iborat bo‘lgan shaklda rasmiylashtiriladi. Dissertatsiyaning matni 100 varaqdan (varaqning oldi va orqa tomoniga matn tushiriladi) oshmasligi kerak (foydalanilgan adabiyotlar ro‘yxati va ilovalar ko‘rsatilgan hajmga kirmaydi).',
              'Falsafa doktori (PhD) ilmiy darajasini olish uchun tayyorlangan dissertatsiya kirish qismi, kamida uchta bob, asosiy xulosalar va foydalanilgan adabiyotlar ro‘yxatidan iborat bo‘lgan shaklda rasmiylashtiriladi. Dissertatsiyaning matni 60 varaqdan (varaqning oldi va orqa tomoniga matn tushiriladi) oshmasligi kerak (foydalanilgan adabiyotlar ro‘yxati va ilovalar ko‘rsatilgan hajmga kirmaydi).',
              'Ijtimoiy-gumanitar fanlar sohasidagi dissertatsiya hajmi ko‘pi bilan 30 foizga oshirilishi mumkin.',
            ],
          },
          {
            tag: 'nashr',
            q: 'Falsafa doktori (PhD) ilmiy darajasini olish uchun nechta ilmiy maqola chop etilgan bo‘lishi kerak?',
            a: [
              'Falsafa doktori (PhD) ilmiy darajasini olish uchun tayyorlangan dissertatsiya bo‘yicha e’lon qilingan ilmiy ishlarning umumiy soni 7 tadan kam bo‘lmasligi kerak. Ulardan kamida 3 ta ilmiy maqola (jumladan nufuzli xorijiy ilmiy jurnallarda 1 ta maqola).',
              'Dissertatsiya natijalarining xalqaro va respublika ilmiy va ilmiy-amaliy konferensiyalarida keng muhokamasi asosida, jumladan kamida 2 tadan material (maqola, ma’ruza yoki ma’ruza tezisi) xalqaro konferensiya materiallari to‘plamida e’lon qilingan bo‘lishi shart.',
            ],
          },
          {
            tag: 'nashr',
            q: 'Fan doktori (DSc) ilmiy darajasini olish uchun nechta ilmiy maqola chop etilgan bo‘lishi kerak?',
            a: [
              'Fan doktori (DSc) ilmiy darajasini olish uchun tayyorlangan dissertatsiya bo‘yicha e’lon qilingan ilmiy ishlarning umumiy soni 15 tadan kam bo‘lmasligi hamda ulardan Ro‘yxatga kiritilgan ilmiy nashrlarda kamida 10 ta maqola, ulardan 1 tasi tegishli fan tarmog‘i rivojlangan xorijiy mamlakatlarning nufuzli ixtisoslashgan ilmiy jurnallarida e’lon qilingan bo‘lishi kerak.',
              'Dissertatsiya natijalarining xalqaro va respublika ilmiy va ilmiy-amaliy konferensiyalarida keng muhokamasi asosida, jumladan kamida 2 tadan material (maqola, ma’ruza yoki ma’ruza tezisi) xalqaro konferensiya materiallari to‘plamida e’lon qilingan bo‘lishi shart.',
              'Ijtimoiy-gumanitar fanlari sohalari bo‘yicha dissertatsiya natijalari yuzasidan monografiya e’lon qilinishi kerak.',
            ],
          },
          {
            tag: 'hujjat',
            q: 'Ilmiy daraja olganligi to‘g‘risidagi diplom yo‘qotilgan taqdirda yangisi beriladimi?',
            a: [
              'Ilmiy darajani tasdiqlovchi diplom yo‘qolgan yoki yaroqsiz holga kelgan taqdirda, OAK tomonidan manfaatdor shaxsning arizasiga muvofiq uning dublikati beriladi. Arizaga quyidagi hujjatlar ilova qilinadi:',
              {
                ul: [
                  'fuqarolik pasportining nusxasi;',
                  'hujjat yo‘qolganligi to‘g‘risida respublika markaziy gazetasida berilgan e’lon nusxasi (agar yo‘qolgan bo‘lsa);',
                  'topilmalar byurosining tegishli ma’lumotnomasi (agar yo‘qolgan bo‘lsa).',
                ],
              },
            ],
          },
          {
            tag: 'unvon',
            q: 'Ilmiy unvon attestatlari necha kunda rasmiylashtiriladi?',
            a: ['OAK Rayosatining ilmiy unvon berish to‘g‘risidagi qarori qabul qilingan kundan e’tiboran kuchga kiradi va 1 oy muddatda attestat rasmiylashtiriladi.'],
          },
          {
            tag: 'hujjat',
            q: 'Oliy malakali ilmiy va ilmiy-pedagog kadrlar attestatsiyasi qanday normativ-hujjatlar asosida tartibga solinadi?',
            a: [
              'Oliy malakali ilmiy va ilmiy-pedagog kadrlar attestatsiyasi, jumladan quyidagi normativ-hujjatlar asosida tartibga solinadi:',
              {
                title: 'O‘zbekiston Respublikasi qonunlari',
                start: 1,
                ol: [
                  '«Ta’lim to‘g‘risida»gi Qonun.',
                  '«Ilm-fan va ilmiy faoliyat to‘g‘risida»gi Qonun.',
                ],
              },
              {
                title: 'O‘zbekiston Respublikasi Prezidentining farmonlari',
                start: 3,
                ol: [
                  'O‘zbekiston Respublikasi Prezidentining 1992 yil 31 martdagi “O‘zbekiston Respublikasi Vazirlar Mahkamasi huzurida Oliy attestatsiya komissiyasi (O‘zbekiston Respublikasi OAK)ni tashkil qilish to‘g‘risida”gi PF-371-son Farmoni.',
                  'O‘zbekiston Respublikasi Prezidentining 2017 yil 16 fevraldagi “Oliy o‘quv yurtidan keyingi ta’lim tizimini yanada takomillashtirish to‘g‘risida”gi PF–4958-son Farmoni.',
                  'O‘zbekiston Respublikasi Prezidentining 2020 yil 5 oktyabrdagi «Raqamli O‘zbekiston – 2030» strategiyasini tasdiqlash va uni samarali amalga oshirish chora-tadbirlari to‘g‘risida”gi PF-6079-son Farmoni.',
                  'O‘zbekiston Respublikasi Prezidentining 2020 yil 29 oktyabrdagi «Ilm-fanni 2030 yilgacha rivojlantirish konsepsiyasini tasdiqlash to‘g‘risida»gi PF-6097-son Farmoni.',
                  'O‘zbekiston Respublikasi Prezidentining 2020 yil 6 noyabrdagi “O‘zbekistonning yangi taraqqiyot davrida ta’lim-tarbiya va ilm-fan sohalarini rivojlantirish chora-tadbirlari to‘g‘risida”gi PF-6108-son Farmoni.',
                  'O‘zbekiston Respublikasi Prezidentining 2022 yil 28 yanvardagi “2022–2026 yillarga mo‘ljallangan yangi O‘zbekistonning taraqqiyot strategiyasi to‘g‘risida”gi PF-60-son Farmoni.',
                  'O‘zbekiston Respublikasi Prezidentining 2022 yil 21 dekabrdagi “Yangi O‘zbekiston ma’muriy islohotlarini amalga oshirish chora-tadbirlari to‘g‘risida”gi PF-269-son Farmoni.',
                ],
              },
              {
                title: 'O‘zbekiston Respublikasi Prezidentining qarorlari',
                start: 10,
                ol: [
                  'O‘zbekiston Respublikasi Prezidentining 2019 yil 27 iyundagi “Ommaviy axborot vositalari mustaqilligini ta’minlash hamda davlat organlari va tashkilotlari axborot xizmatlari faoliyatini rivojlantirish bo‘yicha qo‘shimcha chora-tadbirlar to‘g‘risida” PQ-4366-son Qarori.',
                  'O‘zbekiston Respublikasi Prezidentining 2020 yil 27 fevraldagi “Pedagogik ta’lim sohasini yanada rivojlantirish chora-tadbirlari to‘g‘risida”gi PQ-4623-son Qarori.',
                  'O‘zbekiston Respublikasi Prezidentining 2020 yil 7 maydagi “Matematika sohasidagi ta’lim sifatini oshirish va ilmiy-tadqiqotlarni rivojlantirish chora-tadbirlari to‘g‘risida”gi PQ-4708-son Qarori.',
                  'O‘zbekiston Respublikasi Prezidentining 2021 yil 19 martdagi “Fizika sohasidagi ta’lim sifatini oshirish va ilmiy tadqiqotlarni rivojlantirish chora-tadbirlari to‘g‘risida”gi PQ-5032-son Qarori.',
                  'O‘zbekiston Respublikasi Prezidentining 2021 yil 10 dekabrdagi “Iqtisodiyot tarmoqlari uchun muhandis kadrlarni tayyorlash tizimini innovatsiya va raqamlashtirish asosida tubdan takomillashtirish chora-tadbirlari to‘g‘risida”gi PQ-42-son Qarori.',
                  'O‘zbekiston Respublikasi Prezidentining 2022 yil 23 iyuldagi “Jahon iqtisodiyoti va diplomatiya universiteti faoliyatini tizimli isloh qilish chora-tadbirlari to‘g‘risida”gi PQ-330-son Qarori.',
                  'O‘zbekiston Respublikasi Prezidentining 2022 yil 21 dekabrdagi “Yangi O‘zbekiston ma’muriy islohotlari doirasida respublika ijro etuvchi hokimiyat organlari faoliyatini samarali tashkil etish chora-tadbirlari to‘g‘risida”gi PF-447-son Qarori.',
                ],
              },
              {
                title: 'O‘zbekiston Respublikasi Vazirlar Mahkamasining qarorlari',
                start: 17,
                ol: [
                  'O‘zbekiston Respublikasi Vazirlar Mahkamasining 1992 yil 9 sentyabrdagi “O‘zbekiston Respublikasi Vazirlar Mahkamasi huzuridagi Oliy attestatsiya komissiyasi faoliyatini tashkil etish masalalari to‘g‘risida”gi 421-son qarori.',
                  'O‘zbekiston Respublikasi Vazirlar Mahkamasining 2000 yil 25 iyuldagi “Rasmiy davlat hujjatlarini tayyorlash, hisobga olish, saqlash, topshirish hamda ulardan foydalanish tartibini takomillashtirish to‘g‘risida”gi 283-son qarori.',
                  'O‘zbekiston Respublikasi Vazirlar Mahkamasining 2012 yil 28 dekabrdagi “Oliy o‘quv yurtidan keyingi ta’lim hamda oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan o‘tkazish tizimini takomillashtirish chora-tadbirlari to‘g‘risida”gi 365-son qarori.',
                  'O‘zbekiston Respublikasi Vazirlar Mahkamasining 2017 yil 22 maydagi “Oliy o‘quv yurtidan keyingi ta’lim tizimini yanada takomillashtirish chora-tadbirlari to‘g‘risida”gi 304-son qarori.',
                  'O‘zbekiston Respublikasi Vazirlar Mahkamasining 2017 yil 22 noyabrdagi “Oliy malakali ilmiy va ilmiy-pedagog kadrlar tayyorlash va attestatsiyadan o‘tkazish tartibini yanada takomillashtirish chora-tadbirlari to‘g‘risida”gi 937-son qarori.',
                  'O‘zbekiston Respublikasi Vazirlar Mahkamasining 2020 yil 20 yanvardagi “Mamlakatda davlat tilida ish yuritishni samarali tashkil qilish chora-tadbirlari to‘g‘risida”gi 34-son qarori.',
                  'O‘zbekiston Respublikasi Vazirlar Mahkamasining 2020 yil 10 fevraldagi “Binar (ikkitalik) himoya tizimi asosida talabgorlarga fan doktori (DSc) va falsafa doktori (PhD) ilmiy darajalarini berishni tashkil qilish chora-tadbirlari to‘g‘risida”gi 74-son qarori.',
                ],
              },
              {
                title: 'Idoraviy normativ-huquqiy hujjatlar',
                start: 24,
                ol: [
                  'Ilmiy darajalar beruvchi ilmiy kengash to‘g‘risidagi nizom.',
                  'Ilmiy darajalar berish tartibi to‘g‘risidagi nizom.',
                  'Ilmiy unvonlar berish tartibi to‘g‘risidagi nizom.',
                  'Malakaviy imtihonlarni o‘tkazish tartibi to‘g‘risidagi nizom.',
                  'Ekspert kengashi to‘g‘risidagi nizom.',
                  'Dissertatsiya va dissertatsiya avtoreferatini rasmiylashtirish qoidalari.',
                  'Dissertatsiyalar ilmiy natijalarining amaliyotga joriy qilinishini baholash bo‘yicha uslubiy ko‘rsatmalar.',
                  'Oliy malakali ilmiy va ilmiy-pedagog kadrlar ixtisosliklar ro‘yxati.',
                ],
              },
            ],
          },
          {
            tag: 'daraja',
            q: 'Fan doktori (DSc) ilmiy darajasini beruvchi ilmiy kengash tarkibiga falsafa doktori (PhD) ilmiy darajasiga ega bo‘lgan shaxs kiritilishi mumkinmi?',
            a: ['Ilmiy kengash ilmiy kotibi sifatida faol ilmiy faoliyat olib borayotgan va katta ilmiy-amaliy tajribaga ega bo‘lgan fan nomzodi yoxud falsafa doktori (PhD) yoki unga tenglashtirilgan boshqa ilmiy darajaga ega mutaxassis kiritilishi mumkin.'],
          },
          {
            tag: 'nashr',
            q: 'Dissertatsiya mavzusi bo‘yicha e’lon qilingan ilmiy ishlarga qanday talablar qo‘yiladi?',
            a: [
              'Dissertatsiya mavzusi bo‘yicha e’lon qilingan ilmiy ishlarga quyidagi talablar qo‘yiladi:',
              {
                ul: [
                  'e’lon qilingan ilmiy ishlar dissertatsiyaning ilmiy yangiligini aks ettirishi kerak. Dissertatsiya natijalari xalqaro va respublika doirasida o‘tkazilgan ilmiy konferensiyalarda va seminarlarda aprobatsiyadan (muhokamadan) o‘tkazilishi shart;',
                  'dissertatsiyaning asosiy ilmiy natijalari davriy ilmiy nashrlarda e’lon qilinishi lozim. Ijtimoiy-gumanitar fanlar sohasida e’lon qilingan asosiy ilmiy ishlar yakka mualliflikda bajarilgan bo‘lishi kerak (arxeologiya ixtisosligi bundan mustasno);',
                  'falsafa doktori (PhD) ilmiy darajasini olish uchun tayyorlangan dissertatsiya bo‘yicha e’lon qilingan ilmiy ishlarning umumiy soni 7 tadan kam bo‘lmasligi kerak. Ulardan kamida 3 ta ilmiy maqola (jumladan nufuzli xorijiy ilmiy jurnallarda 1 ta maqola) OAKning dissertatsiyalarni asosiy ilmiy natijalarini chop etish tavsiya etilgan ilmiy nashrlar ro‘yxatiga (bundan buyon matnda Ro‘yxat deb yuritiladi) kiritilgan nashrlarda chop etilishi lozim;',
                  'fan doktori (DSc) ilmiy darajasini olish uchun tayyorlangan dissertatsiya bo‘yicha e’lon qilingan ilmiy ishlarning umumiy soni 15 tadan kam bo‘lmasligi hamda ulardan Ro‘yxatga kiritilgan ilmiy nashrlarda kamida 10 ta maqola, ulardan 1 tasi tegishli fan tarmog‘i rivojlangan xorijiy mamlakatlarning nufuzli ixtisoslashgan ilmiy jurnallarida e’lon qilingan bo‘lishi kerak;',
                  'ijtimoiy-gumanitar fanlari sohalari bo‘yicha dissertatsiya natijalari yuzasidan monografiya e’lon qilinishi kerak.',
                ],
              },
            ],
          },
          {
            tag: 'nashr',
            q: 'Ilmiy nashrlarni OAKning dissertatsiyalar asosiy ilmiy natijalarini chop etish tavsiya etilgan ilmiy nashrlar Ro‘yxatiga kiritish uchun qanday talablar bajarilishi kerak?',
            a: [
              'Ilmiy jurnallarni OAKning dissertatsiyalar asosiy ilmiy natijalarini chop etish tavsiya etilgan ilmiy nashrlar Ro‘yxatiga kiritish uchun nashr quyidagi talablarga javob berishi kerak.',
              {
                ol: [
                  'Nashrning belgilangan tartibda ro‘yxatdan o‘tkazilgan bo‘lishi.',
                  'Nashrning tegishli fan tarmog‘i yo‘nalishida ixtisoslashgan bo‘lishi.',
                  'Tegishli hollarda ilmiy maqolalarni chop etish bo‘yicha ilmiy rukunning mavjudligi.',
                  'ISSN (seriyali nashrning xalqaro standart raqami) ro‘yxatga olish raqamining mavjudligi.',
                  'Jurnalning rasmiy veb-sayti yoki veb-sahifasining mavjudligi.',
                  'Chop etiladigan materiallarni taqrizdan o‘tkazishning majburiyligi (zarur hollarda O‘zbekiston Respublikasi OAK so‘rovi asosida tegishli taqrizni taqdim etishning majburiyligi).',
                  'Tahririyat a’zolari tarkibida tegishli fan tarmog‘i bo‘yicha kamida 3 nafar fan doktori ilmiy darajasiga ega mutaxassisning mavjudligi.',
                  {
                    text: 'Chop etiladigan ilmiy maqola quyidagi talablarga javob berishi kerak:',
                    ul: [
                      'o‘zbek, ingliz va rus tillarida qisqacha annotatsiyaning mavjudligi; tayanch so‘z va iboralarning berilganligi;',
                      'foydalanilgan asosiy adabiyotlar ro‘yxatining keltirilishi va ilmiy maqolaning kamida 0,25 b.t. hajmda bo‘lishi;',
                      'muammoning qo‘yilishi; materialning nazariy-metodologik va uslubiy jihatdan puxtaligi; manbalarning ishonchliligi; muammo, xulosa, taklif va tavsiyalarning asosliligi.',
                    ],
                  },
                ],
              },
              'Nashrni ro‘yxatga kiritish uchun materiallarni ilmiy ekspertizadan o‘tkazish uchun tegishli shart-sharoitlar va tuzilmalar (kafedra, laboratoriyalar)ning mavjudligi albatta e’tiborga olinadi.',
            ],
          },
          {
            tag: 'daraja',
            q: 'Dissertatsiya tayyorlamasdan impakt-faktori yuqori bo‘lgan ilmiy nashrlardagi maqolalari asosida ilmiy daraja olish mumkinmi?',
            a: [
              'OAK Rayosatining 2017 yil 31 maydagi 239/4-son qarori bilan tasdiqlangan “Ilmiy darajalar berish tartibi to‘g‘risida nizom”ning 5-bandiga muvofiq tadqiqotlar amalga oshirilgan muassasa xulosasi va Ilmiy kengash taqdimnomasi asosida OAK Rayosati qarori bilan istisno tariqasida, quyidagilarga dissertatsiya tayyorlamasdan ilmiy daraja berilishi mumkinligi ko‘rsatib o‘tilgan:',
              {
                ul: [
                  'salmoqli ilmiy yangiliklar olgan va impakt-faktori tegishli darajada yuqori va ro‘yxat bo‘yicha xalqaro tizimga kirgan ilmiy jurnallarda kamida 12 ta (ijtimoiy-gumanitar fanlar bo‘yicha 8 ta) ilmiy maqola chop ettirgan mutaxassisga eksperiment tariqasida fan doktori (DSc) ilmiy darajasi (ilmiy natijani amaliyotga joriy qilish bo‘yicha talablar bajarilgan holda);',
                  'muhim ilmiy yangiliklar olgan va impakt-faktori tegishli darajada yuqori va ro‘yxat bo‘yicha xalqaro tizimga kirgan ilmiy jurnallarda kamida 6 ta (ijtimoiy-gumanitar fanlar bo‘yicha 4 ta) ilmiy maqola chop ettirgan mutaxassisga eksperiment tariqasida falsafa doktori (PhD) ilmiy darajasi.',
                ],
              },
            ],
          },
          {
            tag: 'hujjat',
            q: 'Xorijiy mamlakatlarda olingan ilmiy daraja diplomini nostrifikatsiyalash qanday amalga oshiriladi?',
            a: [
              'Xorijiy davlatlarda ilmiy daraja olganlik to‘g‘risidagi hujjatlarni tan olish va nostrifikatsiyalash (ekvivalentligini qayd etish) tartibi Vazirlar Mahkamasining 2000 yil 25 iyuldagi 283-son qarori bilan (3-ilova) tasdiqlangan Nizom asosida amalga oshiriladi (Nizomda qanday hujjatlar taqdim etilishi ko‘rsatib o‘tilgan).',
              'O‘zbekiston Respublikasi Prezidentining 2020 yil 29 oktyabrdagi “Ilm-fanni 2030 yilgacha rivojlantirish konsepsiyasini tasdiqlash to‘g‘risida”gi PF-6097-son Farmonida oliy ta’limdan keyingi ta’limning bir pog‘onali tizimi joriy qilingan xorijiy davlatlarning ro‘yxati har yili Oliy va o‘rta maxsus ta’lim vazirligi hamda Ta’lim sifatini nazorat qilish davlat inspeksiyasining qo‘shma qarori bilan tasdiqlanadigan xalqaro reytinglarda birinchi 300 ta o‘rindan birini egallagan oliy ta’lim tashkilotlarida olingan falsafa doktori (PhD) yoki fan doktori (DSc) ilmiy darajasi to‘g‘risidagi hujjatlari O‘zbekiston Respublikasida fan doktori (DSc) sifatida to‘g‘ridan-to‘g‘ri tan olinadi va nostrifikatsiya qilinadi (ekvivalentligi qayd etiladi) deb belgilangan. Bu holda quyidagi hujjatlar taqdim etiladi: yo‘llanma xat (yoki ariza), ilmiy daraja diplomining notarial tasdiqlangan tarjimasi, pasport nusxasi (diplomni rasmiylashtirish uchun).',
            ],
          },
          {
            tag: 'dissertatsiya',
            q: 'Qanday ilmiy natijalar nazariy ahamiyatga molik dissertatsiyaning ilmiy natijasi bo‘lishi mumkin?',
            a: [
              'Talabgor tomonidan ishlab chiqilgan (asoslangan) yoki takomillashtirilgan quyidagi natijalardan biri nazariy ahamiyatga molik dissertatsiyaning ilmiy natijasi bo‘lishi mumkin:',
              {
                ul: [
                  'nazariya, g‘oya;',
                  'qonuniyat (kategoriya) va uning o‘ziga xos xususiyatlari;',
                  'metodologiya;',
                  'metodika va usul (usullar tizimi);',
                  'ilmiy xulosa;',
                  'tahlil qilish va prognozlashtirish ko‘rsatkichlari (indikatorlari);',
                  'fan tarmog‘ining (ixtisoslikning) xususiyatidan kelib chiqqan holda boshqa shakllar.',
                ],
              },
            ],
          },
          {
            tag: 'dissertatsiya',
            q: 'Nazariy ahamiyatga molik dissertatsiyaning ilmiy natijasi qanday shakllarda amaliyotga joriy etilishi mumkin?',
            a: [
              'Nazariy ahamiyatga molik dissertatsiyaning ilmiy natijasi, jumladan quyidagi shakllarning biri bilan amaliyotga joriy etilishi mumkin:',
              {
                ul: [
                  'intellektual mulk ob’ektiga mutlaq huquqning e’tirof etilishi – ixtiroga va seleksiya yutug‘iga patent hamda falsafa doktori (PhD) ilmiy darajasi uchun foydali modelga patent, sanoat namunasiga patent olingan va u bugungi kunda dolzarb bo‘lganda;',
                  'ilmiy natijaning nufuzli, shu jumladan xorijiy ilmiy markaz (respublika ilmiy seminari) yoki oliy o‘quv yurtlari tomonidan e’tirof etilishi yohud fan tarmog‘i rivojlangan xorijiy mamlakatlarning impakt-faktori 0,5 dan yuqori bo‘lgan va xalqaro tizimga kirgan ilmiy jurnallarda kamida 3 ta havola berilishi;',
                  'ilmiy natijadan talabgorning o‘zi qatnashmagan va tugallangan grantlar bo‘yicha ilmiy loyihada foydalanilishi;',
                  'ilmiy natijalarning Davlat reestriga kiritilganligi;',
                  'ilmiy taklifdan norma ijodkorligi faoliyati jarayonida foydalanilishi;',
                  'ilmiy taklifdan texnik jihatdan tartibga solish sohasidagi normativ hujjatlar loyihalarida foydalanilishi;',
                  'fan va texnologiyalarning nazariy-konseptual va uslubiy asoslarini rivojlantirishga xizmat qiluvchi ilmiy ishlanmaning mavjud bo‘lishi;',
                  'ta’lim jarayoniga tatbiq etilgan davlat ta’lim standarti, darslik yoki pedagogik texnologiyaning (falsafa doktori (PhD) ilmiy darajasi uchun – o‘quv qo‘llanmaning) mavjud bo‘lishi;',
                  'ilmiy mahsulotning potensial iste’molchisi bo‘lgan respublika davlat organi yoki xo‘jalik boshqaruvi organining ilmiy-texnikaviy kengashi, bunday kengash bo‘lmagan holda tegishli tashkiliy tuzilmasi tavsiyasi asosida ushbu tashkilot (organ) tomonidan e’tirof etilishi;',
                  'innovatsion g‘oyalar, texnologiyalar va loyihalar Respublika yarmarkasida imzolangan shartnomalar;',
                  'innovatsion g‘oyalar, texnologiyalar va loyihalar Respublika yarmarkasi natijasiga ko‘ra faxriy nominatsiyalarga (“Eng yaxshi innovatsion ishlanma”, “Sanoat yo‘nalishi bo‘yicha eng yaxshi innovatsion ishlanma”, “Qishloq xo‘jaligi yo‘nalishi bo‘yicha eng yaxshi innovatsion ishlanma”, “Axborot texnologiyalari yo‘nalishi bo‘yicha eng yaxshi innovatsion ishlanma”, “Fan va ta’lim yo‘nalishi bo‘yicha eng yaxshi innovatsion ishlanma”, “Yosh olimlarning eng yaxshi innovatsion loyihasi”) ega bo‘lganlar (faqat falsafa doktori (PhD) ilmiy darajasi uchun);',
                  'talabgor tomonidan ishlab chiqilgan (asoslangan) yoki takomillashtirilgan, iqtisodiyot tarmoqlari va ijtimoiy sohaning dolzarb muammolarining ilmiy echimi bo‘la oladigan natijalar.',
                  'ish bajarilgan tashkilot va ilmiy mahsulotning potensial iste’molchisi bo‘lgan respublika davlat organi yoki xo‘jalik boshqaruvi organining ilmiy-texnikaviy kengashi, bunday kengash bo‘lmagan holda tegishli tashkiliy tuzilmasi tavsiyasi asosida ushbu tashkilot (organ) tomonidan e’tirof etilishi;',
                  'muayyan fanlarning xususiyatiga ko‘ra mazkur Uslubiy ko‘rsatmalarning tegishli bandlarida nazarda tutilgan boshqa shakllar.',
                ],
              },
            ],
          },
          {
            tag: 'dissertatsiya',
            q: 'Dissertatsiyani rasmiylashtirishda qanday umumiy talablarga rioya qilinishi kerak?',
            a: [
              'Dissertatsiyani rasmiylashtirishda quyidagi umumiy talablarga rioya qilinishi lozim:',
              {
                ul: [
                  'matn tahririy jihatdan ravon, xatosiz va uni rasmiylashtirishga qo‘yiladigan talablarga muvofiq hamda mantiqiy bog‘liqlikda bo‘lishi;',
                  'dissertatsiyaning tarkibiy qismlari bir-biri bilan o‘zaro bog‘liqlik va aloqadorlikda hamda tushunarli ravishda mantiqiy izchillikda yoritilishi;',
                  'har bir bobda ishning mazmun-mohiyati tadqiqotning maqsadi va vazifalaridan kelib chiqqan holda tizimli ravishda ochib berilishi;',
                  'har bir bobning oxirida tadqiq qilingan muammolar bo‘yicha xulosa va takliflar berilishi;',
                  'bayon qilingan xulosa dissertatsiya tadqiqotining mantiqiy hosilasi sifatida ishonchli manbalar asosida aniq va qisqa ifodalanishi, chuqur fikr-mulohazalar, etarli ilmiy dalillar asosida isbotlangan bo‘lishi.',
                ],
              },
            ],
          },
          {
            tag: 'dissertatsiya',
            q: 'Dissertatsiyaning kirish qismida qanday masalalar yoritib berilishi kerak?',
            a: [
              'Dissertatsiyaning kirish qismida quyidagilar yoritib berilishi kerak:',
              {
                ul: [
                  'dissertatsiya mavzusining dolzarbligi va zarurati;',
                  'tadqiqotning respublika fan va texnologiyalari rivojlanishining ustuvor yo‘nalishlariga mosligi;',
                  'dissertatsiya mavzusi bo‘yicha xorijiy ilmiy tadqiqotlar sharhi (faqat fan doktori (DSc) dissertatsiyasi uchun);',
                  'muammoning o‘rganilganlik darajasi;',
                  'dissertatsiya tadqiqotining dissertatsiya bajarilgan oliy ta’lim yoki ilmiy-tadqiqot muassasasining ilmiy-tadqiqot ishlari rejalari bilan bog‘liqligi;',
                  'tadqiqotning maqsadi;',
                  'tadqiqotning vazifalari;',
                  'tadqiqotning ob’ekti;',
                  'tadqiqotning predmeti;',
                  'tadqiqotning usullari;',
                  'tadqiqotning ilmiy yangiligi;',
                  'tadqiqotning amaliy natijalari;',
                  'tadqiqot natijalarining joriy qilinishi;',
                  'tadqiqot natijalarining ishonchliligi;',
                  'tadqiqot natijalarining ilmiy va amaliy ahamiyati;',
                  'tadqiqot natijalarining aprobatsiyasi;',
                  'tadqiqot natijalarining e’lon qilinganligi;',
                  'dissertatsiyaning tuzilishi va hajmi.',
                ],
              },
            ],
          },
          {
            tag: 'unvon',
            q: 'Ilmiy unvon olish uchun qanday umumiy talablarni bajarish kerak?',
            a: [
              'Quyidagi umumiy talablarni bajargan shaxslar ilmiy unvonlarga talabgor bo‘lishlari mumkin:',
              {
                ul: [
                  'ilmiy loyiha, davlat granti, xo‘jalik shartnomasi yoki boshqa loyihalar doirasida ilmiy natijalar olgan;',
                  'ma’naviy-ma’rifiy ishlarda samarali ishtirok etayotgan;',
                  'oxirgi 2 yil ichida oliy ta’lim va oliy o‘quv yurtidan keyingi ta’lim tizimidagi attestatsiya jarayonida ishtirok etgan (taqrizchi, ilmiy seminar, ilmiy darajalar beruvchi ilmiy kengash, malakaviy imtihonlarni qabul qilish komissiyasi a’zosi, rasmiy opponent va shu kabi shakllarda);',
                  'zamonaviy o‘qitish usullarini egallagan, zamonaviy pedagogik va axborot-kommunikatsiya texnologiyalaridan foydalangan holda, ma’ruza kurslari va seminarlarni yuqori o‘quv-uslubiy va ilmiy saviyada olib borayotgan (OTT mutaxassislari uchun).',
                ],
              },
            ],
          },
        ],
      },
    ],
  },

  // Manba: https://oak.uz/pages/5230 (hujjat nomlari asl kirill yozuvida qoldirilgan)
  'yoshlar-siyosati': {
    oakId: 5230,
    section: 'Faoliyat',
    title: 'Yoshlar siyosati',
    description:
      'Yoshlarga oid davlat siyosati bo‘yicha normativ-huquqiy hujjatlar: qonun, Prezident farmonlari va qarorlari hamda OAKning yosh mutaxassislarni tanlash dasturi.',
    updated: '14.10.2020',
    blocks: [
      {
        type: 'docs',
        icon: 'scale',
        title: 'Ёшларга оид давлат сиёсати бўйича норматив-ҳуқуқий ҳужжатлар',
        items: [
          {
            kind: 'Qonun',
            title: '“Ёшларга оид давлат сиёсати тўғрисида”ги Ўзбекистон Республикасининг Қонуни',
            href: 'https://lex.uz/docs/3026246',
          },
          {
            kind: 'Farmon',
            title: '“Ёшларга оид давлат сиёсати самарадорлигини ошириш ва Ўзбекистон Ёшлар иттифоқи фаолиятини қўллаб-қувватлаш тўғрисида”ги Ўзбекистон Республикаси Президентининг фармони',
            href: 'https://lex.uz/docs/3255680',
          },
          {
            kind: 'Farmon',
            title: '“Yoshlar – kelajagimiz” давлат дастури тўғрисида”ги Ўзбекистон Республикаси Президентининг фармони',
            href: 'https://lex.uz/docs/3826820',
          },
          {
            kind: 'Farmon',
            title: '“Ўзбекистон Республикасида ёшларга оид давлат сиёсатини тубдан ислоҳ қилиш ва янги босқичга олиб чиқиш чора-тадбирлари тўғрисида”ги Ўзбекистон Республикаси Президентининг фармони',
            href: 'https://lex.uz/docs/4880189',
          },
          {
            kind: 'Qaror',
            title: '“Ўзбекистон Республикаси ёшлар ишлари агентлиги фаолиятини ташкил этиш тўғрисида”ги Ўзбекистон Республикаси Президентининг қарори',
            href: 'https://lex.uz/docs/4880129',
          },
          {
            kind: 'Dastur',
            title: 'Ўзбекистон Республикаси Вазирлар Маҳкамаси ҳузуридаги Олий аттестация комиссияси томонидан ёш мутахассисларни танлаш дастури',
            href: 'https://oak.uz/userfiles/files/Tanlash_dasturi.pdf',
            pdf: true,
          },
        ],
      },
    ],
  },

  // Manba: https://oak.uz/pages/9423 (hujjat nomlari asl kirill yozuvida qoldirilgan)
  'gender-tenglik': {
    oakId: 9423,
    section: 'Faoliyat',
    title: 'Gender tenglik',
    description:
      'Xotin-qizlarni qo‘llab-quvvatlash, ularning huquqlari kafolatlarini hamda xotin-qizlar va erkaklar uchun teng huquq va imkoniyatlarni ta’minlash bo‘yicha normativ-huquqiy hujjatlar.',
    updated: '18.05.2022',
    blocks: [
      {
        type: 'docs',
        icon: 'scale',
        title: 'Хотин-қизларни қўллаб-қувватлаш, уларнинг ҳуқуқлари кафолатларини таъминлаш ҳамда хотин-қизлар ва эркаклар учун тенг ҳуқуқ ҳамда имкониятларни таъминлаш бўйича норматив-ҳуқуқий ҳужжатлар',
        items: [
          {
            kind: 'Qonun',
            title: 'Ўзбекистон Республикасининг 2019 йил 2 сентябрдаги ЎРҚ-562-сон “Хотин-қизлар ва эркаклар учун тенг ҳуқуқ ҳамда имкониятлар кафолатлари тўғрисида”ги қонуни',
            href: 'https://lex.uz/docs/4494849',
          },
          {
            kind: 'Qonun',
            title: 'Ўзбекистон Республикасининг 2021 йил 9 декабрдаги ЎРҚ-736-сон “Оғир ижтимоий аҳволда қолган хотин-қизлар ҳуқуқлари кафолатларини таъминлаш бўйича қўшимча чора-тадбирлар қабул қилинганлиги муносабати билан Ўзбекистон Республикасининг айрим қонун ҳужжатларига қўшимча ва ўзгартишлар киритиш тўғрисида”ги қонуни',
            href: 'https://lex.uz/docs/5766205',
          },
          {
            kind: 'Farmon',
            title: 'Ўзбекистон Республикаси Президентининг 2020 йил 18 февралдаги ПФ-5938-сон “Жамиятда ижтимоий-маънавий муҳитни соғломлаштириш, маҳалла институтини янада қўллаб-қувватлаш ҳамда оила ва хотин-қизлар билан ишлаш тизимини янги даражага олиб чиқиш чора-тадбирлари тўғрисида”ги фармони',
            href: 'https://lex.uz/docs/4740345',
          },
          {
            kind: 'Farmon',
            title: 'Ўзбекистон Республикаси Президентининг 2022 йил 7 мартдаги ПФ-87-сон “Оила ва хотин-қизларни тизимли қўллаб-қувватлашга доир ишларни янада жадаллаштириш чора-тадбирлари тўғрисида”ги фармони',
            href: 'https://lex.uz/docs/5899498',
          },
          {
            kind: 'Qaror',
            title: 'Ўзбекистон Республикаси Президентининг 2019 йил 7 мартдаги ПҚ-4235-сон “Хотин-қизларнинг меҳнат ҳуқуқлари кафолатларини янада кучайтириш ва тадбиркорлик фаолиятини қўллаб-қувватлашга оид чора-тадбирлар тўғрисида”ги қарори',
            href: 'https://lex.uz/docs/4230944',
          },
          {
            kind: 'Qaror',
            title: 'Ўзбекистон Республикаси Президентининг 2021 йил 5 мартдаги ПҚ-5020-сон “Хотин-қизларни қўллаб-қувватлаш, уларнинг жамият ҳаётидаги фаол иштирокини таъминлаш тизимини янада такомиллаштириш чора-тадбирлари тўғрисида”ги қарори',
            href: 'https://lex.uz/docs/5320582',
          },
          {
            kind: 'Qaror',
            title: 'Ўзбекистон Республикаси Олий Мажлиси Сенати кенгашининг 2022 йил 4 мартдаги КҚ-311/1-IV-сон “Хотин-қизларнинг жамиятдаги ролини ошириш, гендер тенглик ва оила масалалари бўйича республика комиссиясини ташкил этиш тўғрисида”ги қарори',
            href: 'https://lex.uz/docs/5949556',
          },
        ],
      },
    ],
  },

  // Manba: https://oak.uz/pages/25539 (hujjat nomi asl kirill yozuvida qoldirilgan)
  'tanlovlar-va-tenderlar': {
    oakId: 25539,
    section: 'Faoliyat',
    title: 'Tanlovlar va tenderlar',
    description:
      'OAKning davlat byudjeti hamda byudjetdan tashqari rivojlantirish jamg‘armasi hisobiga xarid qilinishi rejalashtirilgan tovarlar (ishlar, xizmatlar) ro‘yxati.',
    updated: '30.10.2025',
    blocks: [
      {
        type: 'docs',
        icon: 'clipboard',
        title: 'Xarid qilinishi rejalashtirilgan tovarlar (ishlar, xizmatlar)',
        items: [
          {
            kind: 'Reja',
            date: '30.10.2025',
            title: 'ОАКнинг давлат бюджети ҳамда бюджетдан ташқари ривожлантириш жамғармаси ҳисобига харид қилиниши режалаштирилган товарлар (ишлар, хизматлар)',
            href: 'https://oak.uz/userfiles/files/5-band_uchun_2025_III_chorak.pdf',
            pdf: true,
            action: 'Yuklab olish',
          },
        ],
      },
    ],
  },

  // Manba: https://oak.uz/pages/25540 (hujjat nomi asl kirill yozuvida qoldirilgan)
  'davlat-xaridlari': {
    oakId: 25540,
    section: 'Faoliyat',
    title: 'Davlat xaridlari',
    description:
      'Davlat xaridlari to‘g‘risidagi ma’lumotlar, shu jumladan davlat xaridlarini amalga oshiruvchi shaxslar tomonidan to‘g‘ridan-to‘g‘ri shartnomalar bo‘yicha xarid qilinadigan tovarlar (ishlar, xizmatlar).',
    updated: '30.10.2025',
    blocks: [
      {
        type: 'docs',
        icon: 'clipboard',
        title: 'Davlat xaridlari to‘g‘risidagi ma’lumotlar',
        items: [
          {
            kind: 'Hisobot',
            date: '30.10.2025',
            title: 'Давлат харидлари тўғрисидаги маълумотлар, шу жумладан давлат харидларини амалга оширувчи шахслар томонидан тўғридан-тўғри шартномалар бўйича харид қилинадиган товарлар (ишлар, хизматлар)',
            href: 'https://oak.uz/userfiles/files/3-band_2025-3-kvartal_Davlat_xaridlari.pdf',
            pdf: true,
            action: 'Yuklab olish',
          },
        ],
      },
    ],
  },

  // Manba: https://oak.uz/pages/8754 — "Бюджет жараёни очиқлиги (14.07.2026)".
  // Hisobot nomlari asl kirill yozuvida qoldirilgan; fayllar 2026-yil III chorak uchun.
  'byudjet-jarayoni-ochiqligi': {
    oakId: 8754,
    section: 'Raqamli hukumat',
    title: 'Byudjet jarayoni ochiqligi',
    description:
      'Moliya vazirining 2021-yil 27-apreldagi 26-son buyrug‘i asosida OAK tomonidan ochiq ma’lumotlar sifatida joylashtiriladigan moliyaviy hisobotlar.',
    updated: '14.07.2026',
    lead:
      'Ўзбекистон Республикаси Молия вазирининг 2021 йил 27 апрелдаги 26-сон “Бюджет жараёнининг очиқлигини таъминлаш мақсадида расмий веб-сайтларда маълумотларни жойлаштириш тартиби тўғрисидаги низомни тасдиқлаш ҳақида”ги буйруғи юзасидан ОАК томонидан Очиқ маълумотлар сифатида жойлаштирилиши керак бўлган молиявий ҳисоботлар РЎЙХАТИ',
    facts: [
      { value: '7 ta', label: 'Moliyaviy hisobot' },
      { value: '2026 · III chorak', label: 'Hisobot davri' },
      { value: '26-son', label: 'Moliya vazirining 2021-yil 27-apreldagi buyrug‘i' },
    ],
    blocks: [
      {
        type: 'docs',
        icon: 'chart',
        title: 'Moliyaviy hisobotlar ro‘yxati',
        items: [
          {
            kind: 'Hisobot',
            title: 'Баланс',
            href: 'https://oak.uz/userfiles/files/1_2026-3-kvartal_Balans.pdf',
            pdf: true,
          },
          {
            kind: 'Hisobot',
            title: 'Харажатлар сметасининг ижроси ҳақидаги ҳисобот',
            href: 'https://oak.uz/userfiles/files/2_2026-3-kvartal_Harajatlar_ijrosi.pdf',
            pdf: true,
          },
          {
            kind: 'Hisobot',
            title: 'Бюджет ташкилотларининг бюджетдан ташқари жамғармалари бўйича пул маблағлари ҳаракати тўғрисидаги ҳисобот',
            href: 'https://oak.uz/userfiles/files/3_2026-3-kvartal_Byudjetdan_tashqari.pdf',
            pdf: true,
          },
          {
            kind: 'Hisobot',
            icon: 'file',
            title: 'Ўзбекистон Республикаси Давлат бюджети ва бюджет ташкилотларининг бюджетдан ташқари маблағлари ҳисобидан мавжуд дебиторлик ва кредиторлик қарзлари тўғрисидаги маълумот',
            links: [
              { href: 'https://oak.uz/userfiles/files/4_2026-3_kvartal_debitor.pdf', action: 'Debitor', pdf: true },
              { href: 'https://oak.uz/userfiles/files/4_2026-3_kvartal_kreditor.pdf', action: 'Kreditor', pdf: true },
            ],
          },
          {
            kind: 'Hisobot',
            title: 'Давлат мақсадли жамғармаларининг ҳамда Ўзбекистон Республикаси Тикланиш ва тараққиёт жамғармасининг даромадлари ҳамда харажатлари ижроси ҳақидаги маълумотлар',
            href: 'https://oak.uz/userfiles/files/6_2026-3-kvartal_Davlat_xaridlari_.pdf',
            pdf: true,
          },
          {
            kind: 'Hisobot',
            title: 'Бюджет ташкилотларининг тармоқ, штатлар ва контингентлар режаларининг бажарилиши тўғрисидаги ҳисоботлар',
            href: 'https://oak.uz/userfiles/files/7_2026-3_kvartal_Shtatlar_kontingenti.pdf',
            pdf: true,
          },
          {
            kind: 'Ilova',
            icon: 'database',
            title: 'Бюджет жараёнининг очиқлигини таъминлаш мақсадида расмий веб-сайтларда маълумотларни жойлаштириш тартиби тўғрисидаги низомнинг 1-6-иловалари',
            links: [
              { href: 'https://oak.uz/userfiles/files/8_2026-3_kvartal_1-6-ilovalar.xlsx', action: 'XLSX', format: true },
            ],
          },
        ],
      },
    ],
  },

  // Manba: https://oak.uz/pages/10780 — "Давлат хизматларини кўрсатиш бўйича очиқ маълумотлар реестри (27.09.2022)".
  // Nomlar asl kirill yozuvida qoldirilgan; ro'yxatlar oak.uz da jonli yuritiladi, shu sababli faqat havola beriladi.
  'davlat-xizmatlari-reestri': {
    oakId: 10780,
    section: 'Raqamli hukumat',
    title: 'Davlat xizmatlari reestri',
    description:
      'Ilmiy daraja va ilmiy unvon berish hamda xorijda olingan ilmiy darajani tan olish va nostrifikatsiyalash bo‘yicha davlat xizmatlarining ochiq ma’lumotlar reestri.',
    updated: '27.09.2022',
    lead:
      'Илмий даражалар (фалсафа доктори (PhD), фан доктори (DSc)) ва илмий унвонлар (профессор, доцент, катта илмий ходим) бериш ҳамда хорижий давлатларда илмий даража олганлик тўғрисидаги ҳужжатларни тан олиш ва нострификациялаш (эквивалентлигини қайд этиш) бўйича давлат хизматларини амалга ошириш тўғрисида маълумотлар реестри',
    facts: [
      { value: '3 ta', label: 'Davlat xizmati' },
      { value: '12 ta', label: 'Ochiq reestr ro‘yxati' },
    ],
    blocks: [
      {
        type: 'docs',
        icon: 'list',
        title: 'Davlat xizmatlari bo‘yicha reestrlar',
        items: [
          {
            kind: 'Daraja',
            icon: 'cap',
            title: 'Илмий даражалар (фалсафа доктори (Doctor of Philosophy, PhD), фан доктори (Doctor of Science, DSc)) бериш давлат хизмати бўйича',
            links: [
              { href: 'https://oak.uz/open-data-degree/1', action: 'Кўриш жараёнидаги ишлар' },
              { href: 'https://oak.uz/open-data-degree/2', action: 'Кўришдан тўхтатилган ишлар' },
              { href: 'https://oak.uz/open-data-degree/3', action: 'Рад этилган ишлар' },
              { href: 'https://oak.uz/open-data-degree/4', action: 'Илмий даражаларда тасдиқланганлар' },
            ],
          },
          {
            kind: 'Unvon',
            icon: 'award',
            title: 'Илмий унвонлар (профессор, доцент, катта илмий ходим) бериш давлат хизмати бўйича',
            links: [
              { href: 'https://oak.uz/open-data-rank/1', action: 'Кўриш жараёнидаги ишлар' },
              { href: 'https://oak.uz/open-data-rank/2', action: 'Кўришдан тўхтатилган ишлар' },
              { href: 'https://oak.uz/open-data-rank/3', action: 'Рад этилган ишлар' },
              { href: 'https://oak.uz/open-data-rank/4', action: 'Илмий унвонларда тасдиқланганлар' },
            ],
          },
          {
            kind: 'Nostrifikatsiya',
            icon: 'globe',
            title: 'Хорижий давлатларда илмий даража олганлик тўғрисидаги ҳужжатларни тан олиш ва нострификациялаш (эквивалентлигини қайд этиш) давлат хизмати бўйича',
            links: [
              { href: 'https://oak.uz/open-data-nostrification/1', action: 'Кўриш жараёнидаги ишлар' },
              { href: 'https://oak.uz/open-data-nostrification/2', action: 'Кўришдан тўхтатилган ишлар' },
              { href: 'https://oak.uz/open-data-nostrification/3', action: 'Рад этилган ишлар' },
              { href: 'https://oak.uz/open-data-nostrification/4', action: 'Илмий даража олганлик тўғрисидаги ҳужжатлари нострификацияланганлар' },
            ],
          },
        ],
      },
    ],
  },

  // Manba: https://oak.uz/pages/28 — "«Ўзбекистон Республикаси Олий аттестация комиссияси Бюллетени»".
  // Matn asl kirill yozuvida qoldirilgan. 2017-yil 3 va 4-sonlari bitta faylda chiqqan.
  // oak.uz dagi sana (04.04.2019) ko'rsatilmaydi: sahifada 2026-yil sonlari ham bor.
  'oak-byulleteni': {
    oakId: 28,
    section: 'Axborot xizmati',
    title: 'OAK Byulleteni',
    heading: '«Ўзбекистон Республикаси Олий аттестация комиссияси Бюллетени»',
    description:
      'Oliy attestatsiya komissiyasining «OAK Byulleteni» jurnali: 2016–2026-yillarda chop etilgan sonlarni PDF formatida yuklab olish.',
    lead:
      'Ўзбекистон Республикаси Олий аттестация комиссияси олий малакали илмий ва илмий-педагог кадрларни аттестациядан ўтказиш масалалари бўйича «ОАК Бюллетени» журналини нашр этади.',
    facts: [
      { value: '42 ta', label: 'Jurnal soni' },
      { value: '2016–2026', label: 'Nashr yillari' },
      { value: '2026 · 2-son', label: 'So‘nggi son' },
    ],
    intro: [
      '«ОАК Бюллетени» журналида изланувчиларнинг диссертация тадқиқотлари мавзулари, диссертация аннотацияси билан биргаликда докторлик диссертациялари ҳимоя қилиниши, талабгорларга илмий даражалар берилиши ҳамда илмий унвонлар берилиши тўғрисидаги ахборот ва бошқа маълумотлар ҳам берилади. «ОАК Бюллетени» журнали ўз харажатларини ўзи қоплаш асосида нашр этилади.',
      'Олий малакали илмий ва илмий-педагог кадрларни аттестациядан ўтказишда очиқлик ва ошкораликни таъминлаш мақсадида ОАК фаолияти масалалари ОАК веб-сайтида ва «ОАК Бюллетени» журналида ёритилади.',
    ],
    blocks: [
      {
        type: 'covers',
        icon: 'image',
        title: 'Jurnal muqovalari',
        items: [
          { src: '/byulleten.jpg', caption: '2019-yil, 1-son' },
          { src: '/byulleten-2018-4.jpg', caption: '2018-yil, 4-son' },
          { src: '/byulleten-2016-4.jpg', caption: '2016-yil, 4-son' },
          { src: '/byulleten-2016-1.jpg', caption: '2016-yil, 1-son' },
        ],
      },
      {
        type: 'docs',
        icon: 'book',
        title: 'Jurnal sonlari',
        items: [
          {
            kind: 'Jurnal',
            icon: 'book',
            title: '2026-yil',
            links: [
              { href: 'https://oak.uz/userfiles/files/2026-1-son.pdf', action: '1-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2026-2-son.pdf', action: '2-son', pdf: true },
            ],
          },
          {
            kind: 'Jurnal',
            icon: 'book',
            title: '2025-yil',
            links: [
              { href: 'https://oak.uz/userfiles/files/2025-1-son.pdf', action: '1-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2025-2-son.pdf', action: '2-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2025-3-son.pdf', action: '3-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2025-4-son.pdf', action: '4-son', pdf: true },
            ],
          },
          {
            kind: 'Jurnal',
            icon: 'book',
            title: '2024-yil',
            links: [
              { href: 'https://oak.uz/userfiles/files/2024-1-son.pdf', action: '1-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2024-2-son.pdf', action: '2-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2024-3-son.pdf', action: '3-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2024-4-son.pdf', action: '4-son', pdf: true },
            ],
          },
          {
            kind: 'Jurnal',
            icon: 'book',
            title: '2023-yil',
            links: [
              { href: 'https://oak.uz/userfiles/files/2023-1-son.pdf', action: '1-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2023-2-son.pdf', action: '2-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2023-3-son.pdf', action: '3-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2023-4-son.pdf', action: '4-son', pdf: true },
            ],
          },
          {
            kind: 'Jurnal',
            icon: 'book',
            title: '2022-yil',
            links: [
              { href: 'https://oak.uz/userfiles/files/2022-1-son.pdf', action: '1-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2022-2-son.pdf', action: '2-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2022-3.pdf', action: '3-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2022-4.pdf', action: '4-son', pdf: true },
            ],
          },
          {
            kind: 'Jurnal',
            icon: 'book',
            title: '2021-yil',
            links: [
              { href: 'https://oak.uz/userfiles/files/2021-1-son.pdf', action: '1-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2021-2-soni.pdf', action: '2-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2021-3-son.pdf', action: '3-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2021-4-son.pdf', action: '4-son', pdf: true },
            ],
          },
          {
            kind: 'Jurnal',
            icon: 'book',
            title: '2020-yil',
            links: [
              { href: 'https://oak.uz/userfiles/files/2020-1.pdf', action: '1-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2020-2.pdf', action: '2-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2020-3.pdf', action: '3-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2020-4.pdf', action: '4-son', pdf: true },
            ],
          },
          {
            kind: 'Jurnal',
            icon: 'book',
            title: '2019-yil',
            links: [
              { href: 'https://oak.uz/userfiles/files/2019-1-son.pdf', action: '1-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2019-2-son.pdf', action: '2-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2019-3-son.pdf', action: '3-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2019-4-son.pdf', action: '4-son', pdf: true },
            ],
          },
          {
            kind: 'Jurnal',
            icon: 'book',
            title: '2018-yil',
            links: [
              { href: 'https://oak.uz/userfiles/files/2018-1-son.pdf', action: '1-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2018-2-son.pdf', action: '2-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2018-3%20son.pdf', action: '3-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2018-4%20son.pdf', action: '4-son', pdf: true },
            ],
          },
          {
            kind: 'Jurnal',
            icon: 'book',
            title: '2017-yil',
            links: [
              { href: 'https://oak.uz/userfiles/files/2017-1-son.pdf', action: '1-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2017-2-son.pdf', action: '2-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2017-3-4-son.pdf', action: '3–4-son', pdf: true },
            ],
          },
          {
            kind: 'Jurnal',
            icon: 'book',
            title: '2016-yil',
            links: [
              { href: 'https://oak.uz/userfiles/files/2016-1-son.pdf', action: '1-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2016-2-son.pdf', action: '2-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2016-3%20son.pdf', action: '3-son', pdf: true },
              { href: 'https://oak.uz/userfiles/files/2016-4-son.pdf', action: '4-son', pdf: true },
            ],
          },
        ],
      },
    ],
  },

  // Manba: https://oak.uz/pages/21 (hujjat nomlari asl kirill yozuvida qoldirilgan)
  'ozbekiston-respublikasi-qonunlari': {
    oakId: 21,
    section: 'Hujjatlar',
    title: 'O‘zbekiston Respublikasi Qonunlari',
    description:
      'Oliy attestatsiya komissiyasi faoliyatiga oid O‘zbekiston Respublikasi qonunlari: “Ta’lim to‘g‘risida”gi va “Ilm-fan va ilmiy faoliyat to‘g‘risida”gi qonunlar.',
    updated: '30.03.2019',
    blocks: [
      {
        type: 'docs',
        icon: 'scale',
        title: 'Ўзбекистон Республикаси Қонунлари',
        items: [
          {
            kind: 'Qonun',
            title: 'Ўзбекистон Республикаси “Таълим тўғрисида”ги Қонуни',
            href: 'https://lex.uz/acts/5013007',
          },
          {
            kind: 'Qonun',
            title: 'Ўзбекистон Республикаси “Илм-фан ва илмий фаолият тўғрисида”ги Қонуни',
            href: 'https://lex.uz/acts/4571490',
          },
        ],
      },
    ],
  },
  // Manba: https://oak.uz/pages/25 (hujjat nomlari asl kirill yozuvida qoldirilgan;
  // tur belgisi hujjat raqamiga qarab: ПФ — Farmon, ПҚ — Qaror)
  'prezident-qarorlari-va-farmonlari': {
    oakId: 25,
    section: 'Hujjatlar',
    title: 'O‘zbekiston Respublikasi Prezidentining qarorlari va farmonlari',
    description:
      'Oliy attestatsiya komissiyasi faoliyatiga oid O‘zbekiston Respublikasi Prezidentining farmonlari va qarorlari — 1992-yildagi PF-371-son Farmondan 2026-yildagi PF-98-son Farmongacha.',
    updated: '31.03.2019',
    blocks: [
      {
        type: 'docs',
        icon: 'scale',
        title: 'Ўзбекистон Республикаси Президентининг қарорлари ва фармонлари',
        items: [
          {
            kind: 'Farmon',
            title: '“Ўзбекистон Республикасининг Вазирлар Маҳкамаси ҳузурида Олий аттестация комиссияси (Ўзбекистон Республикаси ОАК) ни ташкил қилиш тўғрисида”ги фармон (1992 йил 31 мартдаги ПФ-371-сон)',
            href: 'https://lex.uz/docs/166841',
          },
          {
            kind: 'Farmon',
            title: '"Ўзбекистон Республикасини янада ривожлантириш бўйича Ҳаракатлар стратегияси тўғрисида"ги фармони (2017 йил 7 февралдаги ПФ-4947-сон)',
            href: 'https://lex.uz/docs/3107036',
          },
          {
            kind: 'Farmon',
            title: '"Олий ўқув юртидан кейинги таълим тизимини янада такомиллаштириш тўғрисида"ги фармон (2017 йил 16 февралдаги ПФ-4958-сон)',
            href: 'https://lex.uz/docs/3119699',
          },
          {
            kind: 'Farmon',
            title: '“Ўзбекистон Республикасида маъмурий ислоҳотлар концепциясини тасдиқлаш тўғрисида”ги фармони (2017 йил 8 сентябрдаги ПФ-5185-сон)',
            href: 'https://lex.uz/docs/3331174',
          },
          {
            kind: 'Farmon',
            title: '“Ўзбекистон Республикасида коррупцияга қарши курашиш тизимини янада такомиллаштириш чора-тадбирлари тўғрисида”ги фармони (2019 йил 27 майдаги ПФ-5729-сон)',
            href: 'https://lex.uz/docs/4355387',
          },
          {
            kind: 'Qaror',
            title: '“Олий ва ўрта махсус таълим тизимига бошқарувнинг янги тамойилларини жорий этиш чора-тадбирлари тўғрисида”ги қарори (2019 йил 11 июлдаги ПҚ-4391-сон)',
            href: 'https://lex.uz/docs/4415478',
          },
          {
            kind: 'Farmon',
            title: '“Ўзбекистон Республикаси олий таълим тизимини 2030 йилгача ривожлантириш концепциясини тасдиқлаш тўғрисида”ги фармони (2019 йил 8 октябрдаги ПФ-5847-сон)',
            href: 'https://lex.uz/docs/4545884',
          },
          {
            kind: 'Qaror',
            title: '“Педагогик таълим соҳасини янада ривожлантириш чора-тадбирлари тўғрисида”ги қарори (2020 йил 27 февралдаги ПҚ-4623-сон)',
            href: 'https://lex.uz/docs/4749364',
          },
          {
            kind: 'Farmon',
            title: '“2017–2021 йилларда Ўзбекистон Республикасини ривожлантиришнинг бешта устувор йўналиши бўйича Ҳаракатлар стратегиясини «Илм, маърифат ва рақамли иқтисодиётни ривожлантириш йили»да амалга оширишга оид давлат дастури тўғрисида”ги фармони (2020 йил 2 мартдаги ПФ-5953-сон)',
            href: 'https://lex.uz/docs/4751561',
          },
          {
            kind: 'Qaror',
            title: '“Рақамли иқтисодиёт ва электрон ҳукуматни кенг жорий этиш чора-тадбирлари тўғрисида”ги қарори (2020 йил 28 апрелдаги ПҚ-4699-сон)',
            href: 'https://lex.uz/docs/4800657',
          },
          {
            kind: 'Qaror',
            title: '“Математика соҳасидаги таълим сифатини ошириш ва илмий-тадқиқотларни ривожлантириш чора-тадбирлари тўғрисида”ги қарори (2020 йил 7 майдаги ПҚ-4708-сон)',
            href: 'https://lex.uz/docs/4807552',
          },
          {
            kind: 'Farmon',
            title: '“«Рақамли Ўзбекистон – 2030» стратегиясини тасдиқлаш ва уни самарали амалга ошириш чора-тадбирлари тўғрисида”ги қарори (2020 йил 5 октябрдаги ПФ-6079-сон)',
            href: 'https://lex.uz/docs/5030957',
          },
          {
            kind: 'Farmon',
            title: '“Илм-фанни 2030 йилгача ривожлантириш концепциясини тасдиқлаш тўғрисида”ги қарори (2020 йил 29 октябрдаги ПФ-6097-сон)',
            href: 'https://lex.uz/docs/5073447',
          },
          {
            kind: 'Farmon',
            title: '“Ўзбекистоннинг янги тараққиёт даврида таълим-тарбия ва илм-фан соҳаларини ривожлантириш чора-тадбирлари тўғрисида”ги қарори (2020 йил 6 ноябрдаги ПФ-6108-сон)',
            href: 'https://lex.uz/docs/5085999',
          },
          {
            kind: 'Qaror',
            title: '“Физика соҳасидаги таълим сифатини ошириш ва илмий тадқиқотларни ривожлантириш чора-тадбирлари тўғрисида”ги қарори (2021 йил 19 мартдаги ПҚ-5032-сон)',
            href: 'https://lex.uz/docs/5338558',
          },
          {
            kind: 'Qaror',
            title: '“Иқтисодиёт тармоқлари учун муҳандис кадрларни тайёрлаш тизимини инновация ва рақамлаштириш асосида тубдан такомиллаштириш чора-тадбирлари тўғрисида”ги қарори (2021 йил 10 декабрдаги ПҚ-42-сон)',
            href: 'https://lex.uz/docs/5767189',
          },
          {
            kind: 'Farmon',
            title: '“2022 – 2026 йилларга мўлжалланган Янги Ўзбекистоннинг тараққиёт стратегияси тўғрисида”ги фармони (2022 йил 28 январдаги ПФ-60-сон)',
            href: 'https://lex.uz/docs/5841063',
          },
          {
            kind: 'Farmon',
            title: '“Янги Ўзбекистон маъмурий ислоҳотларини амалга ошириш чора-тадбирлари тўғрисида”ги фармони (2022 йил 21 декабрдаги ПФ-269-сон)',
            href: 'https://lex.uz/docs/6324756',
          },
          {
            kind: 'Qaror',
            title: '“Янги Ўзбекистон маъмурий ислоҳотлари доирасида республика ижро этувчи ҳокимият органлари фаолиятини самарали ташкил этиш чора-тадбирлари тўғрисида”ги қарори (2022 йил 21 январдаги ПҚ-447-сон)',
            href: 'https://lex.uz/docs/6324754',
          },
          {
            kind: 'Qaror',
            title: '“Республиканинг ҳудуд, соҳа ва тармоқларида рақамли технологиялар жорий этилишини янада жадаллаштириш чора-тадбирлари тўғрисида”ги қарори (2025 йил 16 сентябрдаги ПҚ-286-сон)',
            href: 'https://lex.uz/docs/7730357',
          },
          {
            kind: 'Farmon',
            title: '“Янги авлод илмий кадрларини тайёрлаш ва уларни аттестация қилиш тизимини такомиллаштириш тўғрисида”ги фармони (2026 йил 26 майдаги ПФ-98-сон)',
            href: 'https://lex.uz/uz/docs/8236683',
          },
        ],
      },
    ],
  },

  // Manba: https://oak.uz/pages/26 (hujjat nomlari asl kirill yozuvida qoldirilgan)
  'vazirlar-mahkamasi-qarorlari': {
    oakId: 26,
    section: 'Hujjatlar',
    title: 'O‘zbekiston Respublikasi Vazirlar Mahkamasi qarorlari',
    description:
      'Oliy attestatsiya komissiyasi faoliyatiga oid O‘zbekiston Respublikasi Vazirlar Mahkamasining qarorlari — 1992-yildagi 421-son qarordan 2026-yildagi 161-son qarorgacha.',
    updated: '31.03.2019',
    blocks: [
      {
        type: 'docs',
        icon: 'scale',
        title: 'Ўзбекистон Республикаси Вазирлар Маҳкамаси қарорлари',
        items: [
          {
            kind: 'Qaror',
            title: '“Бинар (иккиталик) ҳимоя тизими асосида талабгорларга фан доктори (DSc) ва фалсафа доктори (РhD) илмий даражаларини беришни ташкил қилиш чора-тадбирлари тўғрисида”ги қарор (2020 йил 10 февралдаги 74-сонли)',
            href: 'https://lex.uz/docs/4730279',
          },
          {
            kind: 'Qaror',
            title: '“Ўзбекистон Республикаси Вазирлар Маҳкамаси ҳузуридаги Олий аттестация комиссияси фаолиятини ташкил этиш масалалари” (1992 йил 9 сентябрдаги 421-сонли)',
            href: 'https://lex.uz/docs/495108',
          },
          {
            kind: 'Qaror',
            title: '“Олий ўқув юртидан кейинги таълим ҳамда олий малакали илмий ва илмий-педагог кадрларни аттестациядан ўтказиш тизимини такомиллаштириш чора-тадбирлари тўғрисида”ги қарор (2012 йил 28 декабрдаги 365-сонли)',
            href: 'https://lex.uz/docs/2111824',
          },
          {
            kind: 'Qaror',
            title: '“Олий ўқув юртидан кейинги таълим тизимини янада такомиллаштириш чора-тадбирлари тўғрисида”ги қарор (2017 йил 22 майдаги 304-сонли)',
            href: 'https://lex.uz/docs/3213410',
          },
          {
            kind: 'Qaror',
            title: '“Олий малакали илмий ва илмий-педагог кадрларни тайёрлаш ва аттестациядан ўтказиш тартибини янада такомиллаштириш чора-тадбирлари тўғрисида”ги қарор (2017 йил 22 ноябрдаги 937-сонли)',
            href: 'https://lex.uz/docs/3422662',
          },
          {
            kind: 'Qaror',
            title: '“Хорижий давлатларда илмий даража олганлик тўғрисидаги ҳужжатларни тан олиш бўйича давлат хизматини кўрсатишнинг маъмурий регламентини тасдиқлаш ҳақида”ги қарор (2026 йил 9 апрелдаги 161-сонли)',
            href: 'https://lex.uz/uz/docs/8128883',
          },
        ],
      },
    ],
  },
  // Manba: https://oak.uz/page/15 (ro'yxat sahifasi; hujjat nomlari asl kirill yozuvida qoldirilgan).
  // oakId berilmagan: oak.uz dagi /pages/15 boshqa sahifa, /page/15 esa ro'yxat manzili.
  'hujjat-loyihalari': {
    section: 'Hujjatlar',
    title: 'Hujjat loyihalari',
    description:
      'Oliy attestatsiya komissiyasi tomonidan ishlab chiqilgan normativ-huquqiy hujjatlar loyihalari — Prezident, Vazirlar Mahkamasi va OAK Rayosati qarorlari loyihalari.',
    updated: '01.11.2022',
    blocks: [
      {
        type: 'docs',
        icon: 'clipboard',
        title: 'Ҳужжат лойиҳалари',
        items: [
          {
            kind: 'Qaror loyihasi',
            date: '01.11.2022',
            title: 'Ўзбекистон Республикаси Президенти "Олий малакали илмий ва илмий-педагог кадрларни аттестациядан ўтказиш тизимини янада такомиллаштириш чора-тадбирлари тўғрисида"ги Қарори лойиҳаси',
            href: 'https://oak.uz/pages/12775',
            action: 'Batafsil',
          },
          {
            kind: 'Qaror loyihasi',
            date: '11.06.2022',
            title: 'Ўзбекистон Республикаси Вазирлар Маҳкамаси "Хорижий давлатларда илмий даражалар олганлик тўғрисидаги ҳужжатларни тан олиш тартибини такомиллаштириш ва давлат хизматини кўрсатишдан фойдаланиш имкониятларини кенгайтириш тўғрисида"ги Қарори лойиҳаси',
            href: 'https://oak.uz/pages/12774',
            action: 'Batafsil',
          },
          {
            kind: 'Qaror loyihasi',
            date: '28.05.2022',
            title: 'Ўзбекистон Республикаси Вазирлар Маҳкамаси "Илмий даража ва илмий унвон бўйича давлат намунасидаги ҳужжатларни тақдим этиш давлат хизматини кўрсатишнинг маъмурий регламентини тасдиқлаш тўғрисида"ги Қарори лойиҳаси',
            href: 'https://oak.uz/pages/12773',
            action: 'Batafsil',
          },
          {
            kind: 'Qaror loyihasi',
            date: '04.03.2022',
            title: 'Ўзбекистон Республикаси Вазирлар Маҳкамаси ҳузуридаги Олий аттестация комиссияси Раёсатининг “Илмий даражалар бериш тартиби тўғрисидаги низомга ўзгартиришлар киритиш ҳақида”ги қарори лойиҳаси',
            href: 'https://oak.uz/pages/8967',
            action: 'Batafsil',
          },
          {
            kind: 'Qaror loyihasi',
            date: '04.03.2022',
            title: 'Ўзбекистон Республикаси Вазирлар Маҳкамаси ҳузуридаги Олий аттестация комиссияси Раёсатининг “Илмий унвонлар бериш тартиби тўғрисидаги низомга ўзгартириш киритиш ҳақида”ги қарори лойиҳаси',
            href: 'https://oak.uz/pages/8966',
            action: 'Batafsil',
          },
          {
            kind: 'Qaror loyihasi',
            date: '04.11.2021',
            title: 'Ўзбекистон Республикаси Вазирлар Маҳкамаси ҳузуридаги Олий аттестация комиссияси Раёсатининг “Илмий даражалар берувчи илмий кенгаш тўғрисидаги низомга ўзгартиришлар киритиш ҳақида”ги қарори лойиҳаси',
            href: 'https://oak.uz/pages/8965',
            action: 'Batafsil',
          },
          {
            kind: 'Qaror loyihasi',
            date: '04.07.2020',
            title: 'Ўзбекистон Республикаси Вазирлар Маҳкамасининг “Хорижий давлатларда илмий унвонлар олганлик тўғрисидаги ҳужжатларни тан олиш тартиби тўғрисидаги низомни тасдиқлаш ҳақида”ги қарори лойиҳаси',
            href: 'https://oak.uz/pages/8964',
            action: 'Batafsil',
          },
          {
            kind: 'Qaror loyihasi',
            date: '04.11.2019',
            title: 'Ўзбекистон Республикаси Вазирлар Маҳкамасининг “Хорижий давлатларда илмий даража ва унвонлар олганлик тўғрисидаги ҳужжатларни тан олиш тартиби тўғрисидаги низоми” қарори лойиҳаси',
            href: 'https://oak.uz/pages/8963',
            action: 'Batafsil',
          },
          {
            kind: 'Qaror loyihasi',
            date: '15.10.2019',
            title: 'Ўзбекистон Республикаси Вазирлар Маҳкамасининг "Ўзбекистон Республикаси Вазирлар Маҳкамаси ҳузуридаги Олий аттестация комиссияси низомлари" қарори лойиҳаси',
            href: 'https://oak.uz/pages/8962',
            action: 'Batafsil',
          },
          {
            kind: 'Qaror loyihasi',
            date: '23.05.2019',
            title: 'Ўзбекистон Республикаси Вазирлар Маҳкамасининг "Олий малакали илмий ва илмий-педагог кадрлар аттестацияси тизимини янада такомиллаштириш чора-тадбирлари тўғрисидаги" Қарори лойиҳаси',
            href: 'https://oak.uz/pages/109',
            action: 'Batafsil',
          },
        ],
      },
    ],
  },
  // Manba: https://oak.uz/page/13 (ro'yxat sahifasi; hujjat nomlari asl kirill yozuvida qoldirilgan).
  // oakId berilmagan: /page/13 — ro'yxat manzili, /pages/13 emas.
  'kuchini-yoqotgan-meyoriy-hujjatlar': {
    section: 'Hujjatlar',
    title: 'Kuchini yo‘qotgan me’yoriy hujjatlar',
    description:
      'Keyingi qabul qilingan normativ-huquqiy hujjatlar bilan o‘z kuchini yo‘qotgan deb topilgan nizomlar va Vazirlar Mahkamasi qarorlari.',
    updated: '20.08.2026',
    blocks: [
      {
        type: 'docs',
        icon: 'clipboard',
        title: 'Кучини йўқотган меъёрий ҳужжатлар',
        items: [
          {
            kind: 'Nizom',
            date: '20.08.2026',
            title: 'Хорижий давлатларда илмий даража олганлик тўғрисидаги ҳужжатларни тан олиш ва нострификациялаш (эквивалентлигини қайд этиш) тартиби тўғрисида низом',
            href: 'https://oak.uz/pages/31994',
            action: 'Batafsil',
          },
          {
            kind: 'Nizom',
            date: '15.04.2019',
            title: 'Талабгорларнинг илмий ва илмий-педагогик фаолиятга лаёқатини аниқлаш бўйича тест ўтказиш тартиби тўғрисидаги низом',
            href: 'https://oak.uz/pages/41',
            action: 'Batafsil',
          },
          {
            kind: 'Qaror',
            date: '04.04.2019',
            title: 'Ўзбекистон Республикаси Вазирлар Маҳкамасининг 1998 йил 4 июлдаги “Ўзбекистон Республикаси Вазирлар Маҳкамаси ҳузуридаги Олий аттестация комиссияси Раёсати ва илмий кенгаши таркибини тасдиқлаш тўғрисида”ги 282-сон қарори',
            href: 'https://oak.uz/pages/8956',
            action: 'Batafsil',
          },
          {
            kind: 'Qaror',
            date: '05.03.2019',
            title: 'Ўзбекистон Республикаси Вазирлар Маҳкамасининг 1995 йил 25 июлдаги “Ўзбекистон Республикаси Вазирлар Маҳкамаси ҳузуридаги Олий аттестация комиссияси Президиуми ва Илмий кенгаши таркиблари тўғрисида” ги 288-сон қарори',
            href: 'https://oak.uz/pages/8957',
            action: 'Batafsil',
          },
          {
            kind: 'Qaror',
            date: '04.03.2019',
            title: 'Ўзбекистон Республикаси Вазирлар Маҳкамасининг 1994 йил 31 мартдаги “Диссертация ишларининг ҳимояси ва экспертизаси билан боғлиқ бўлган молиявий харажатлар ҳақида”ги 176-сон қарори',
            href: 'https://oak.uz/pages/8958',
            action: 'Batafsil',
          },
        ],
      },
    ],
  },
  // Manba: https://oak.uz/page/12 (ro'yxat sahifasi, 2 bet / 17 ta hujjat; nomlar asl kirill yozuvida qoldirilgan).
  // oakId berilmagan: /page/12 — ro'yxat manzili, /pages/12 emas.
  'meyoriy-texnik-hujjatlar': {
    section: 'Hujjatlar',
    title: 'Me’yoriy-texnik hujjatlar',
    description:
      'Ilmiy nashrlar va maqolalarga qo‘yiladigan texnik talablar, ixtisosliklar pasporti, impakt-faktor mezonlari hamda OAK faoliyatiga oid tartib va qoidalar.',
    updated: '15.06.2026',
    blocks: [
      {
        type: 'docs',
        icon: 'clipboard',
        title: 'Меъёрий-техник ҳужжатлар',
        items: [
          {
            kind: 'Talablar',
            date: '15.06.2026',
            title: 'Илмий фаолият натижаларини нашр этиш учун тавсия этилган нашрлар рўйхатига киритиш учун илмий нашрларга қўйиладиган илмий этикет талаблари ҳамда илмий журналларда чоп этиладиган илмий мақолалар мазмуни ва сифатига бўлган умумий техник талаблар',
            href: 'https://oak.uz/pages/30616',
            action: 'Batafsil',
          },
          {
            kind: 'Qaror',
            date: '10.05.2025',
            title: 'Ихтисослик рўйхатига ўзгартириш киритиш тўғрисида',
            href: 'https://oak.uz/pages/22843',
            action: 'Batafsil',
          },
          {
            kind: 'Pasport',
            date: '10.01.2024',
            title: 'Олий малакали илмий ва илмий-педагог кадрлар ихтисосликлари паспорти',
            links: [
              { href: 'https://oak.uz/pages/16484', action: 'Batafsil' },
              { href: 'https://oak.uz/userfiles/files/Ixtisosliklar%20pasporti.pdf', pdf: true },
            ],
          },
          {
            kind: 'Qaror',
            date: '09.01.2024',
            title: 'Диссертация ҳимояси тўғрисидаги маълумотлар бўйича оммавий ахборот воситаларида эълон бериш ҳақида',
            href: 'https://oak.uz/pages/16285',
            action: 'Batafsil',
          },
          {
            kind: 'Ro‘yxat',
            date: '02.12.2023',
            title: 'Диссертация автореферати юборилиши шарт бўлган ташкилотлар рўйхати',
            href: 'https://oak.uz/pages/15875',
            action: 'Batafsil',
          },
          {
            kind: 'Yo‘riqnoma',
            date: '15.01.2023',
            title: 'Веб-сайтда олий малакали илмий ва илмий-педагог кадрлар аттестацияси бўйича атамалар маъносидан фойдаланиш бўйича йўриқнома',
            href: 'https://oak.uz/pages/13083',
            action: 'Batafsil',
          },
          {
            kind: 'Reja',
            date: '11.11.2021',
            title: 'Ўзбекистон Республикаси Олий аттестация комиссиясида “Яшил макон” умуммиллий лойиҳасини амалга ошириш чора-тадбирлари тўғрисида',
            href: 'https://oak.uz/pages/8826',
            action: 'Batafsil',
          },
          {
            kind: 'Mezon',
            date: '04.12.2020',
            title: 'Иқтисодиёт фанлари бўйича халқаро илмий-техник базалар рўйхатидаги ихтисослашган илмий нашрлар импакт-факторининг тегишли даражаси тўғрисида',
            href: 'https://oak.uz/pages/12961',
            action: 'Batafsil',
          },
          {
            kind: 'Mezon',
            date: '06.09.2020',
            title: 'Физика, кимё ва биология фанлари бўйича халқаро илмий-техник базалар рўйхатидаги ихтисослашган илмий нашрлар импакт-факторининг тегишли даражаси тўғрисида',
            href: 'https://oak.uz/pages/12960',
            action: 'Batafsil',
          },
          {
            kind: 'Dastur',
            date: '05.08.2020',
            title: '“Эл-юрт умиди” жамғармаси ва Олий аттестация комиссиясининг қўшма ҳаракатлар дастури',
            href: 'https://oak.uz/pages/8825',
            action: 'Batafsil',
          },
          {
            kind: 'Tartib',
            date: '23.05.2019',
            title: 'Ўзбекистон Республикаси Вазирлар Маҳкамаси ҳузуридаги Олий аттестация комиссияси фаолияти бўйича маълумотларни олиш ТАРТИБИ',
            href: 'https://oak.uz/pages/101',
            action: 'Batafsil',
          },
          {
            kind: 'Tartib',
            date: '23.05.2019',
            title: 'Ўзбекистон Республикаси Вазирлар Маҳкамаси ҳузуридаги Олий аттестация комиссияси коллегиал органлари очиқ мажлисларида ахборотдан фойдаланувчиларнинг ҳозир бўлиши ТАРТИБИ',
            href: 'https://oak.uz/pages/100',
            action: 'Batafsil',
          },
          {
            kind: 'Qoidalar',
            date: '23.05.2019',
            title: 'Ўзбекистон Республикаси Вазирлар Маҳкамаси ҳузуридаги Олий аттестация комиссияси хизмат сири ҳисобланган материаллар ва уларни ошкор этмаслик тўғрисидаги қоидалар',
            href: 'https://oak.uz/pages/99',
            action: 'Batafsil',
          },
          {
            kind: 'Tartib',
            date: '23.05.2019',
            title: 'Ўзбекистон Республикаси Вазирлар Маҳкамаси ҳузуридаги Олий аттестация комиссияси фаолияти бўйича ахборот олиш тўғрисидаги сўровларни кўриб чиқиш тартиби',
            href: 'https://oak.uz/pages/98',
            action: 'Batafsil',
          },
          {
            kind: 'Mezon',
            date: '23.05.2019',
            title: 'Математика ихтисосликлар гуруҳи бўйича халқаро тизимга кирган илмий журналлар импакт-факторининг тегишли даражаси тўғрисида',
            href: 'https://oak.uz/pages/91',
            action: 'Batafsil',
          },
          {
            kind: 'Tushuntirish',
            date: '20.07.2017',
            title: '«Илмий даражалар бериш тартиби тўғрисидаги низом» 5-бандига тушунтириш (4-, 5-, 7-сўзбошлари)',
            href: 'https://oak.uz/pages/4567',
            action: 'Batafsil',
          },
          {
            kind: 'Tushuntirish',
            date: '12.07.2017',
            title: '«Илмий даражалар бериш тартиби тўғрисидаги низом» 5-бандига тушунтириш',
            href: 'https://oak.uz/pages/4566',
            action: 'Batafsil',
          },
        ],
      },
    ],
  },
  // Manba: https://oak.uz/pages/27 (hujjat nomlari va izohlar asl kirill yozuvida qoldirilgan)
  'idoraviy-normativ-huquqiy-hujjatlar': {
    oakId: 27,
    section: 'Hujjatlar',
    title: 'Idoraviy normativ-huquqiy hujjatlar',
    description:
      'OAK Rayosati tomonidan tasdiqlangan va O‘zbekiston Respublikasi Adliya vazirligidan ro‘yxatdan o‘tkazilgan idoraviy normativ hujjatlar: nizomlar, qoidalar va uslubiy ko‘rsatmalar.',
    updated: '31.03.2019',
    blocks: [
      {
        type: 'docs',
        icon: 'scale',
        title: 'Адлия вазирлигидан рўйхатдан ўтказилган меъёрий ҳужжатлар',
        items: [
          {
            kind: 'Nizom',
            title: '“Илмий даражалар берувчи илмий кенгаш тўғрисида”ги низом',
            notes: [
              { label: 'Tasdiqlangan', text: 'Ўзбекистон Республикаси Вазирлар Маҳкамаси ҳузуридаги Олий аттестация комиссияси (ОАК) Раёсатининг 2017 йил 31 майдаги 239/3-сон қарори билан тасдиқланган.' },
              { label: 'Ro‘yxatga olingan', text: 'Ўзбекистон Республикаси Адлия вазирлиги томонидан 2017 йил 23 июнда 2893 рақам билан рўйхатдан ўтказилган.' },
            ],
            links: [
              { href: 'https://lex.uz/acts/3244188', action: 'To‘liq matn' },
              { href: 'https://oak.uz/userfiles/files/1_%203-47.pdf', pdf: true },
            ],
          },
          {
            kind: 'Nizom',
            title: '“Илмий даражалар бериш тартиби тўғрисида”ги низом',
            notes: [
              { label: 'Tasdiqlangan', text: 'ОАК Раёсатининг 2017 йил 31 майдаги 239/4-сон қарори билан тасдиқланган.' },
              { label: 'Ro‘yxatga olingan', text: 'Ўзбекистон Республикаси Адлия вазирлиги томонидан 2017 йил 23 июнда 2894 рақам билан рўйхатдан ўтказилган.' },
            ],
            links: [
              { href: 'https://lex.uz/acts/3244217', action: 'To‘liq matn' },
              { href: 'https://oak.uz/userfiles/files/2_%2048-66.pdf', pdf: true },
            ],
          },
          {
            kind: 'Nizom',
            title: '“Илмий унвонлар бериш тартиби тўғрисида”ги низом',
            notes: [
              { label: 'Tasdiqlangan', text: 'ОАК Раёсатининг 2016 йил 28 апрелдаги 224/8-сон қарори билан тасдиқланган.' },
              { label: 'O‘zgartirishlar', text: 'ОАК Раёсатининг 2016 йил 9 сентябрдаги 227/5-сон, 2017 йил 31 майдаги 239/5-сон ҳамда 2017 йил 29 августдаги 241/4-сон қарорлари билан қўшимчалар киритилган.' },
              { label: 'Ro‘yxatga olingan', text: 'Ўзбекистон Республикаси Адлия вазирлиги томонидан 2016 йил 3 июнда 2793 рақам, 2016 йил 27 сентябрдаги 2793-1 рақам, 2017 йил 23 июнда 2793-2 рақам ҳамда 2017 йил 12 сентябрдаги 2793-3 рақам билан рўйхатдан ўтказилган.' },
            ],
            links: [
              { href: 'https://lex.uz/acts/2971437', action: 'To‘liq matn (№ 2793)' },
              { href: 'https://lex.uz/acts/3035901', action: 'To‘liq matn (№ 2793-1)' },
              { href: 'https://lex.uz/docs/3244508', action: 'To‘liq matn (№ 2793-2)' },
              { href: 'https://lex.uz/acts/3343480', action: 'To‘liq matn (№ 2793-3)' },
              { href: 'https://oak.uz/userfiles/files/3_%2067-89.pdf', pdf: true },
            ],
          },
          {
            kind: 'Nizom',
            title: '“Малакавий имтиҳонларни ўтказиш тартиби тўғрисида”ги низом',
            notes: [
              { label: 'Tasdiqlangan', text: 'ОАК Раёсатининг 2016 йил 28 январдаги 220/2-сон қарори билан тасдиқланган.' },
              { label: 'O‘zgartirishlar', text: 'ОАК Раёсатининг 2017 йил 31 майдаги 239/6-сон қарорлари билан қўшимчалар киритилган.' },
              { label: 'Ro‘yxatga olingan', text: 'Ўзбекистон Республикаси Адлия вазирлиги томонидан 2016 йил 17 февралда 2764 рақам ҳамда 2017 йил 23 июнда 2764-1 рақам билан рўйхатдан ўтказилган.' },
            ],
            links: [
              { href: 'https://lex.uz/acts/2903347', action: 'To‘liq matn (№ 2764)' },
              { href: 'https://lex.uz/acts/3244475', action: 'To‘liq matn (№ 2764-1)' },
              { href: 'https://oak.uz/userfiles/files/4_%2090-99.pdf', pdf: true },
            ],
          },
          {
            kind: 'Nizom',
            title: '“Эксперт кенгаши тўғрисида”ги низом',
            notes: [
              { label: 'Tasdiqlangan', text: 'ОАК Раёсатининг 2013 йил 31 январдаги 195/5-сон қарори билан тасдиқланган.' },
              { label: 'O‘zgartirishlar', text: 'ОАК Раёсатининг 2016 йил 28 январдаги 220/3-сон ҳамда 2017 йил 31 майдаги 239/7-сон қарорлари билан ўзгартиришлар киритилган.' },
              { label: 'Ro‘yxatga olingan', text: 'Ўзбекистон Республикаси Адлия вазирлиги томонидан 2013 йил 25 мартдаги 2443 рақам ва 2016 йил 25 февралдаги 2443-1 рақам ҳамда 2017 йил 23 июндаги 2443-2 рақам билан рўйхатдан ўтказилган.' },
            ],
            links: [
              { href: 'https://lex.uz/acts/2147160', action: 'To‘liq matn (№ 2443)' },
              { href: 'https://lex.uz/acts/2906043', action: 'To‘liq matn (№ 2443-1)' },
              { href: 'https://lex.uz/acts/3246897', action: 'To‘liq matn (№ 2443-2)' },
              { href: 'https://oak.uz/userfiles/files/5_%20100-110.pdf', pdf: true },
            ],
          },
          {
            kind: 'Qoidalar',
            title: 'Диссертация ва диссертация авторефератини расмийлаштириш қоидалари',
            notes: [
              { label: 'Tasdiqlangan', text: 'ОАК Раёсатининг 2015 йил 20 мартдаги 214/8-сон қарори билан тасдиқланган.' },
              { label: 'O‘zgartirishlar', text: 'ОАК Раёсатининг 2017 йил 31 майдаги 239/8-сон қарори билан ўзгартириш ва қўшимчалар киритилган.' },
              { label: 'Ro‘yxatga olingan', text: 'Ўзбекистон Республикаси Адлия вазирлиги томонидан 2015 йил 14 апрелдаги 2665 рақам ҳамда 2017 йил 23 июндаги 2665-1 рақам билан рўйхатдан ўтказилган.' },
            ],
            links: [
              { href: 'https://lex.uz/acts/2622518', action: 'To‘liq matn (№ 2665)' },
              { href: 'https://lex.uz/acts/3244430', action: 'To‘liq matn (№ 2665-1)' },
              { href: 'https://oak.uz/userfiles/files/6_%20Amaliyot.pdf', pdf: true },
            ],
          },
          {
            kind: 'Ko‘rsatma',
            title: 'Диссертациялар илмий натижаларининг амалиётга жорий қилинишини баҳолаш бўйича услубий кўрсатмалар',
            notes: [
              { label: 'Tasdiqlangan', text: 'ОАК Раёсатининг 2015 йил 20 мартдаги 214/9-сон қарори билан тасдиқланган.' },
              { label: 'O‘zgartirishlar', text: 'ОАК Раёсатининг 2017 йил 31 майдаги 239/9-сон қарори билан ўзгартиришлар ва қўшимчалар киритилган.' },
              { label: 'Ro‘yxatga olingan', text: 'Ўзбекистон Республикаси Адлия вазирлиги томонидан 2015 йил 14 апрелдаги 2666 рақам ҳамда 2017 йил 23 июндаги 2666-1 рақам билан рўйхатдан ўтказилган.' },
            ],
            links: [
              { href: 'https://lex.uz/acts/2622958', action: 'To‘liq matn (№ 2666)' },
              { href: 'https://lex.uz/acts/3244447', action: 'To‘liq matn (№ 2666-1)' },
              { href: 'https://oak.uz/userfiles/files/7_%2019-29.pdf', pdf: true },
            ],
          },
        ],
      },
    ],
  },

  // Manba: https://oak.uz/pages/8820 (hujjat nomi asl kirill yozuvida qoldirilgan)
  'hukumat-bitim-va-xalqaro-shartnomalari': {
    oakId: 8820,
    section: 'Hujjatlar',
    title: 'O‘zbekiston Respublikasi Hukumatining bitim va xalqaro shartnomalari',
    description:
      'O‘zbekiston Respublikasi Hukumati tomonidan tuzilgan, ta’lim, malaka va ilmiy darajalarni o‘zaro tan olishga oid bitim va xalqaro shartnomalar.',
    updated: '15.02.2022',
    blocks: [
      {
        type: 'docs',
        icon: 'scale',
        title: 'Ўзбекистон Республикаси Ҳукуматининг битим ва халқаро шартномалари',
        items: [
          {
            kind: 'Bitim',
            date: '30.05.2019',
            title: 'Ўзбекистон Республикаси Ҳукумати билан Россия Федерацияси Ҳукумати ўртасида “Таълим, малака ва илмий даражаларни ўзаро тан олиш тўғрисида”ги Битим (2019 йил 30 май)',
            href: 'https://lex.uz/docs/4374996',
          },
        ],
      },
    ],
  },
  // Manba: https://oak.uz/pages/38 (muassasa nomlari va ta'rif asl kirill yozuvida qoldirilgan)
  'tibbiyot-fanlari-yonalishi': {
    oakId: 38,
    section: 'Ilmiy kengash',
    title: 'Tibbiyot fanlari yo‘nalishi',
    description:
      'Tibbiyot fanlari yo‘nalishi bo‘yicha ilmiy darajalar beruvchi ilmiy kengashlar ro‘yxati — muassasalar va kengash shifrlari.',
    lead:
      'Илмий кенгаш – муайян фан тармоғининг (тармоқларининг) тегишли ихтисосликлари йўналишида талабгорлар учун кўзда тутилган аттестация тадбирларини амалга оширишни ташкил этиш юзасидан Ўзбекистон Республикаси Олий аттестация комиссияси (бундан буён матнда ОАК деб юритилади) қарори билан етакчи олий таълим ёки илмий-тадқиқот муассасаси ҳузурида муайян муддат давомида жамоатчилик асосида фаолият кўрсатиш учун тузилган илмий-ташкилий тузилма.',
    plain: true,
    blocks: [
      {
        type: 'councils',
        icon: 'heart',
        title: 'Тиббиёт фанлари йўналиши бўйича илмий кенгашлар',
        field: 'Тиббиёт фанлари',
        items: [
          { org: 'Академик В.Воҳидов номидаги Республика ихтисослаштирилган хирургия ИАТМ', code: 'DSc.06/2025.27.12.Tib.08.01' },
          { org: 'Андижон давлат тиббиёт институти', code: 'DSc.06/2025.27.12.Tib.02.01' },
          { org: 'Андижон давлат тиббиёт институти', code: 'DSc.06/2025.27.12.Tib.02.02' },
          { org: 'Андижон давлат тиббиёт институти', code: 'DSc.06/2025.27.12.Tib.02.03' },
          { org: 'Андижон давлат тиббиёт институти', code: 'DSc.06/2025.27.12.Tib.02.04' },
          { org: 'Болалар миллий тиббиёт маркази', code: 'DSc.06/2025.27.12.Tib.07.01' },
          { org: 'Болалар онкологияси, гематологияси ва иммунологияси ИАТМ', code: 'DSc.06/2025.27.12.Tib.06.01' },
          { org: 'Бухоро давлат тиббиёт институти', code: 'DSc.06/2025.27.12.Tib.05.01' },
          { org: 'Бухоро давлат тиббиёт институти', code: 'DSc.06/2025.27.12.Tib.05.02' },
          { org: 'Бухоро давлат тиббиёт институти', code: 'DSc.06/2025.27.12.Tib.05.03' },
          { org: 'Бухоро давлат тиббиёт институти', code: 'DSc.06/2025.27.12.Tib.05.04' },
          { org: 'Иммунология ва инсон геномикаси институти', code: 'DSc.05/2025.27.12.Tib.26.01' },
          { org: 'Қорақалпоғистон тиббиёт институти', code: 'PhD.06/2025.27.12.Tib.26.01' },
          { org: 'Қорақалпоғистон тиббиёт институти', code: 'PhD.06/2025.27.12.Tib.26.02' },
          { org: 'Миллий тиббиёт маркази', code: 'DSc.06/2025.27.12.Tib.13.01' },
          { org: 'Республика ихтисослаштирилган аллергология ва иммунология ИАТМ', code: 'DSc.06/2025.27.12.Tib.04.01' },
          { org: 'Республика ихтисослаштирилган кардиология ИАТМ', code: 'DSc.06/2025.27.12.Tib.09.01' },
          { org: 'Республика ихтисослаштирилган кўз микрохирургияси ИАТМ', code: 'DSc.06/2025.27.12.Tib.12.01' },
          { org: 'Республика ихтисослаштирилган нейрохирургия ИАТМ', code: 'DSc.06/2025.27.12.Tib.14.01' },
          { org: 'Республика ихтисослаштирилган она ва бола саломатлиги ИАТМ', code: 'DSc.06/2025.27.12.Tib.03.01' },
          { org: 'Республика ихтисослаштирилган онколгия ва радиология ИАТМ', code: 'DSc.06/2025.27.12.Tib.15.01' },
          { org: 'Республика ихтисослаштирилган руҳий саломатлик ИАТМ', code: 'DSc.06/2025.27.12.Tib.16.01' },
          { org: 'Республика ихтисослаштирилган травматология ва ортопедия ИАТМ', code: 'DSc.06/2025.27.12.Tib.19.01' },
          { org: 'Республика ихтисослаштирилган фтизиатрия ва пулмонология ИАТМ', code: 'DSc.06/2025.27.12.Tib.22.01' },
          { org: 'Республика ихтисослаштирилган эндокринология илмий-амалий тиббиёт маркази', code: 'DSc.06/2025.27.12.Tib.10.01' },
          { org: 'Республика спорт тиббиёти ИАТМ', code: 'PhD.35/2025.27.12.Tib.01.01' },
          { org: 'Республика шошилинч тиббий ёрдам ИМ', code: 'DSc.06/2025.27.12.Tib.18.01' },
          { org: 'Самарқанд давлат тиббиёт университети', code: 'DSc.06/2025.27.12.Tib.17.01' },
          { org: 'Самарқанд давлат тиббиёт университети', code: 'DSc.06/2025.27.12.Tib.17.02' },
          { org: 'Самарқанд давлат тиббиёт университети', code: 'DSc.06/2025.27.12.Tib.17.03' },
          { org: 'Самарқанд давлат тиббиёт университети', code: 'DSc.06/2025.27.12.Tib.17.04' },
          { org: 'Самарқанд давлат тиббиёт университети', code: 'DSc.06/2025.27.12.Tib.17.05' },
          { org: 'Тиббиёт ходимларининг касбий малакасини ривожлантириш маркази', code: 'DSc.06/2025.27.12.Tib.11.01' },
          { org: 'Тошкент давлат тиббиёт университети', code: 'DSc.06/2025.27.12.Tib.01.02' },
          { org: 'Тошкент давлат тиббиёт университети', code: 'DSc.06/2025.27.12.Tib.01.03' },
          { org: 'Тошкент давлат тиббиёт университети', code: 'DSc.06/2025.27.12.Tib.01.04' },
          { org: 'Тошкент давлат тиббиёт университети', code: 'DSc.06/2025.27.12.Tib.01.05' },
          { org: 'Тошкент давлат тиббиёт университети', code: 'DSc.06/2025.27.12.Tib.01.06' },
          { org: 'Тошкент давлат тиббиёт университети', code: 'DSc.06/2025.27.12.Tib.01.07' },
          { org: 'Тошкент давлат тиббиёт университети', code: 'DSc.06/2025.27.12.Tib.01.08' },
          { org: 'Тошкент давлат тиббиёт университети, Республика ихтисослаштирилган эпидемиология, микробиология, юқумли ва паразитар касалликлар илмий - амалий тиббиёт маркази', code: 'DSc.06/2025.27.12.Tib.01.01' },
          { org: 'Тошкент Кимё халқаро университети', code: 'DSc.03/2025.27.12.Tib.29.01' },
          { org: 'Урганч давлат тиббиёт институти', code: 'PhD.06/2025.27.12.Tib.20.01' },
          { org: 'Фарғона жамоат саломатлиги тиббиёт институти', code: 'PhD.06/2025.27.12.Tib.21.01' },
          { org: 'Фарғона жамоат саломатлиги тиббиёт институти', code: 'PhD.06/2025.27.12.Tib.21.02' },
          { org: 'Ҳарбий хавфсизлик ва Мудофаа университетининг Ҳарбий тиббиёт институти', code: 'DSc.33/2025.27.12.Tib.01.01' },
        ],
      },
    ],
  },
  // Manba: https://oak.uz/pages/37 (29.01.2026 holati; muassasa nomlari, fan tarmoqlari va ta'rif
  // asl kirill yozuvida qoldirilgan; shifrlardagi ortiqcha bo'shliqlar olib tashlangan)
  'ijtimoiy-gumanitar-fanlar-yonalishi': {
    oakId: 37,
    section: 'Ilmiy kengash',
    title: 'Ijtimoiy-gumanitar fanlar yo‘nalishi',
    description:
      'Ijtimoiy-gumanitar fanlar yo‘nalishi bo‘yicha ilmiy darajalar beruvchi ilmiy kengashlar ro‘yxati — muassasalar, kengash shifrlari va fan tarmoqlari.',
    lead:
      'Илмий кенгаш – муайян фан тармоғининг (тармоқларининг) тегишли ихтисосликлари йўналишида талабгорлар учун кўзда тутилган аттестация тадбирларини амалга оширишни ташкил этиш юзасидан Ўзбекистон Республикаси Олий аттестация комиссияси қарори билан етакчи олий таълим ёки илмий-тадқиқот муассасаси ҳузурида муайян муддат давомида жамоатчилик асосида фаолият кўрсатиш учун тузилган илмий-ташкилий тузилма.',
    updated: '29.01.2026',
    plain: true,
    blocks: [
      {
        type: 'councils',
        icon: 'globe',
        title: 'Ижтимоий-гуманитар фанлар йўналиши бўйича илмий кенгашлар',
        fields: [
          'Тарих фанлари', 'Иқтисодиёт фанлари', 'Фалсафа фанлари', 'Филология фанлари', 'Юридик фанлар',
          'Педагогика фанлари', 'Санъатшунослик фанлари', 'Архитектура', 'Психология фанлари',
          'Социология фанлари', 'Сиёсий фанлар', 'Исломшунослик фанлари',
        ],
        items: [
          { org: 'Андижон давлат университети', code: 'DSc.03/2025.27.12.Tar.07.01', fields: ['Тарих фанлари'] },
          { org: 'Бухоро давлат университети', code: 'DSc.03/2025.27.12.Tar.08.01', fields: ['Тарих фанлари'] },
          { org: 'Қарши давлат университети', code: 'DSc.03/2025.27.12.Tar.11.01', fields: ['Тарих фанлари'] },
          { org: 'Қорақалпоқ давлат университети', code: 'DSc.03/2025.27.12.Tar.04.04', fields: ['Тарих фанлари'] },
          { org: 'Миллий археология маркази (Антропология институти)', code: 'DSc.05/2025.27.12.Tar.04.01', fields: ['Тарих фанлари'] },
          { org: 'Низомий номидаги Ўзбекистон миллий педагогика университети', code: 'DSc.01/2025.27.12.Tar.03.01', fields: ['Тарих фанлари'] },
          { org: 'Самарқанд давлат университети', code: 'DSc.03/2025.27.12.Tar.09.01', fields: ['Тарих фанлари'] },
          { org: 'Тарих институти', code: 'DSc.05/2025.27.12.Tar.05.01', fields: ['Тарих фанлари'] },
          { org: 'Термиз давлат университети', code: 'PhD.03/2025.27.12.Tar.12.01', fields: ['Тарих фанлари'] },
          { org: 'Термиз иқтисодиёт ва сервис университети', code: 'PhD.03/2025.27.12.Tar.13.01', fields: ['Тарих фанлари'] },
          { org: 'Тошкент давлат шарқшунослик университети', code: 'DSc.03/2025.27.12.Tar.05.01', fields: ['Тарих фанлари'] },
          { org: 'Ўзбекистон миллий университети', code: 'DSc.03/2025.27.12.Tar.01.01', fields: ['Тарих фанлари'] },
          { org: 'Ўзбекистон тарихи давлат музейи', code: 'PhD.05/2025.27.12.Tar.07.01', fields: ['Тарих фанлари'] },
          { org: 'Урганч давлат университети', code: 'DSc.03/2025.27.12.Tar.06.01', fields: ['Тарих фанлари'] },
          { org: 'Фарғона давлат университети', code: 'PhD.03/2025.27.12.Tar.10.01', fields: ['Тарих фанлари'] },
          { org: 'Шарқшунослик институти', code: 'DSc.05/2025.27.12.Tar.06.01', fields: ['Тарих фанлари'] },
          { org: 'Я. Ғуломов номидаги Самарқанд археология институти', code: 'DSc.13/2025.27.12.Tar.02.01', fields: ['Тарих фанлари'] },
          { org: '“Ипак йўли” туризм ва маданий мерос халқаро университети', code: 'DSc.22/2025.27.12.I.01.01', fields: ['Иқтисодиёт фанлари'] },
          { org: '«Alfraganus University» НОТТ', code: 'PhD.03/2025.27.12.I.31.03', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Андижон давлат университети', code: 'DSc.03/2025.27.12.I.07.02', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Андижон қишлоқ хўжалиги ва агротехнологиялар институти', code: 'PhD.08/2025.27.12.I.03.03', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Бизнес ва тадбиркорлик олий мактаби', code: 'DSc.16/2025.27.12.I.01.01', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Бухоро давлат техника университети', code: 'DSc.03/2025.27.12.I.16.06', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Бухоро давлат университети', code: 'DSc.03/2025.27.12.I.08.03', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Г.В.Плеханов номидаги Россия иқтисодиёт университетининг Тошкент шаҳридаги филиали', code: 'DSc.03/2025.27.12.I.24.01', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Давлат сиёсати ва бошқаруви академияси', code: 'DSc.04/2025.27.12.I.01.03', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Кадрлар малакасини ошириш ва статистик тадқиқотлар институти', code: 'DSc.23/2025.27.12.I.01.01', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Қарши давлат университети', code: 'DSc.03/2025.27.12.I.11.03', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Қорақалпоқ давлат университети', code: 'PhD.03/2025.27.12.I.04.12', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Қўқон университети', code: 'PhD.03/2025.27.12.I.25.01', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Макроиқтисодий ва ҳудудий тадқиқотлар институти', code: 'DSc.16/2025.27.12.I.02.01', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Наманган давлат техника университети', code: 'PhD.03/2025.27.12.I.15.07', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Самарқанд агроинновациялар ва тадқиқотлар институти', code: 'DSc.08/2025.27.12.I.07.02', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Самарқанд иқтисодиёт ва сервис институти', code: 'DSc.03/2025.27.12.I.27.01', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Сингапур менежментни ривожлантириш институти', code: 'DSc.03/2025.27.12.I.44.01', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Термиз давлат университети', code: 'PhD.03/2025.27.12.I.12.02', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Тошкент давлат иқтисодиёт университети', code: 'DSc.03/2025.27.12.I.23.01', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Тошкент давлат иқтисодиёт университети', code: 'DSc.03/2025.27.12.I.23.02', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Тошкент давлат иқтисодиёт университети', code: 'DSc.03/2025.27.12.I.23.03', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Тошкент давлат иқтисодиёт университети', code: 'DSc.03/2025.27.12.I.23.04', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Тошкент давлат иқтисодиёт университети', code: 'DSc.03/2025.27.12.I.23.05', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Тошкент давлат техника университети', code: 'DSc.03/2025.27.12.I.02.05', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Тошкент давлат транспорт университети', code: 'DSc.10/2025.27.12.I.01.09', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Тошкент Кимё халқаро университети', code: 'DSc.03/2025.27.12.I.29.02', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Тошкент тўқимачилик ва енгил саноат институти', code: 'PhD.03/2025.27.12.I.21.02', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Тошкент халқаро университети', code: 'DSc.03/2025.27.12.I.30.01', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Тошкент шаҳридаги Халқаро Вестминстер университети', code: 'DSc.03/2025.27.12.I.28.01', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Туризмни ривожлантириш илмий-тадқиқот институти', code: 'PhD.22/2025.27.12.I.02.01', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Ўзбекистон миллий университети', code: 'DSc.03/2025.27.12.I.01.10', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Урганч давлат университети', code: 'DSc.03/2025.27.12.I.06.04', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Фарғона давлат техника университети', code: 'DSc.03/2025.27.12.I.19.05', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Халқаро қишлоқ хўжалиги университети', code: 'PhD.08/2025.27.12.I.15.01', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Халқаро Нордик университети', code: 'DSc.03/2025.27.12.I.26.01', fields: ['Иқтисодиёт фанлари'] },
          { org: 'Бухоро давлат университети', code: 'DSc.03/2025.27.12.F.08.02', fields: ['Фалсафа фанлари'] },
          { org: 'Наманган давлат университети', code: 'PhD.03/2025.27.12.F.22.01', fields: ['Фалсафа фанлари'] },
          { org: 'Республика Маънавият ва маърифат маркази Ижтимоий-маънавий тадқиқотлар институти', code: 'DSc.21/2025.27.12.F.01.01', fields: ['Фалсафа фанлари'] },
          { org: 'Самарқанд давлат педагогика институти', code: 'DSc.01/2025.27.12.F.10.02', fields: ['Фалсафа фанлари'] },
          { org: 'Ўзбекистон миллий университети', code: 'DSc.03/2025.27.12.F.01.07', fields: ['Фалсафа фанлари'] },
          { org: 'Ўзбекистон миллий университети', code: 'DSc.03/2025.27.12.F.01.08', fields: ['Фалсафа фанлари'] },
          { org: 'Фарғона давлат университети', code: 'PhD.03/2025.27.12.F.10.02', fields: ['Фалсафа фанлари'] },
          { org: '«Alfraganus University» НОТТ', code: 'PhD.03/2025.27.12.Fil.31.02', fields: ['Филология фанлари'] },
          { org: 'Андижон давлат университети', code: 'DSc.03/2025.27.12.Fil.07.03', fields: ['Филология фанлари'] },
          { org: 'Андижон давлат чeт тиллари институти', code: 'DSc.03/2025.27.12.Fil.32.02', fields: ['Филология фанлари'] },
          { org: 'Бухоро давлат университети', code: 'DSc.03/2025.27.12.Fil.08.07', fields: ['Филология фанлари'] },
          { org: 'Бухоро давлат университети', code: 'DSc.03/2025.27.12.Fil.08.08', fields: ['Филология фанлари'] },
          { org: 'Гулистон давлат университети', code: 'PhD.03/2025.27.12.Fil.38.01', fields: ['Филология фанлари'] },
          { org: 'Жиззах давлат педагогика университети', code: 'PhD.01/2025.27.12.Fil.06.02', fields: ['Филология фанлари'] },
          { org: 'Қарши давлат университети', code: 'DSc.03/2025.27.12.Fil.11.05', fields: ['Филология фанлари'] },
          { org: 'Қорақалпоқ гуманитар фанлар ИТИ', code: 'DSc.05/2025.27.12.Fil.16.01', fields: ['Филология фанлари'] },
          { org: 'Қорақалпоқ давлат университети', code: 'DSc.03/2025.27.12.Fil.04.06', fields: ['Филология фанлари'] },
          { org: 'Қорақалпоқ давлат университети', code: 'PhD.03/2025.27.12.Fil.04.07', fields: ['Филология фанлари'] },
          { org: 'Қўқон давлат унверситети', code: 'PhD.03/2025.27.12.Fil.34.02', fields: ['Филология фанлари'] },
          { org: 'Қўқон университети', code: 'PhD.03/2025.27.12.Fil.25.03', fields: ['Филология фанлари'] },
          { org: 'Навоий давлат университети', code: 'DSc.03/2025.27.12.Fil.40.01', fields: ['Филология фанлари'] },
          { org: 'Наманган давлат университети', code: 'PhD.03/2025.27.12.Fil.22.03', fields: ['Филология фанлари'] },
          { org: 'Наманган давлат университети', code: 'PhD.03/2025.27.12.Fil.22.04', fields: ['Филология фанлари'] },
          { org: 'Наманган давлат чет тиллари институти', code: 'PhD.03/2025.27.12.Fil.35.02', fields: ['Филология фанлари'] },
          { org: 'Самарқанд давлат университети', code: 'DSc.03/2025.27.12.Fil.09.07', fields: ['Филология фанлари'] },
          { org: 'Самарқанд давлат университети', code: 'DSc.03/2025.27.12.Fil.09.08', fields: ['Филология фанлари'] },
          { org: 'Самарқанд давлат чет тиллар институти', code: 'PhD.03/2025.27.12.Fil.37.02', fields: ['Филология фанлари'] },
          { org: 'Термиз давлат университети', code: 'PhD.03/2025.27.12.Fil.12.04', fields: ['Филология фанлари'] },
          { org: 'Термиз иқтисодиёт ва сервис университети', code: 'PhD.03/2025.27.12.Fil.13.02', fields: ['Филология фанлари'] },
          { org: 'Тошкент давлат ўзбек тили ва адабиёти университети', code: 'DSc.03/2025.27.12.Fil.41.01', fields: ['Филология фанлари'] },
          { org: 'Тошкент давлат шарқшунослик университети', code: 'DSc.03/2025.27.12.Fil.05.03', fields: ['Филология фанлари'] },
          { org: 'Турон университети (Қарши)', code: 'PhD.03/2025.27.12.Fil.39.01', fields: ['Филология фанлари'] },
          { org: 'Ўзбек тили, адабиёти ва фольклори институти', code: 'DSc.05/2025.27.12.Fil.15.01', fields: ['Филология фанлари'] },
          { org: 'Ўзбек тили, адабиёти ва фольклори институти', code: 'DSc.05/2025.27.12.Fil.15.02', fields: ['Филология фанлари'] },
          { org: 'Ўзбек тили, адабиёти ва фольклори институти', code: 'DSc.05/2025.27.12.Fil.15.03', fields: ['Филология фанлари'] },
          { org: 'Ўзбекистон журналистика ва оммавий коммуникациялар университети', code: 'DSc.03/2025.27.12.Fil.03.01', fields: ['Филология фанлари'] },
          { org: 'Ўзбекистон миллий университети', code: 'DSc.03/2025.27.12.Fil.01.11', fields: ['Филология фанлари'] },
          { org: 'Ўзбекистон миллий университети', code: 'DSc.03/2025.27.12.Fil.01.12', fields: ['Филология фанлари'] },
          { org: 'Урганч давлат университети', code: 'PhD.03/2025.27.12.Fil.06.05', fields: ['Филология фанлари'] },
          { org: 'Фарғона давлат университети', code: 'DSc.03/2025.27.12.Fil.10.05', fields: ['Филология фанлари'] },
          { org: 'Инсон ҳуқуқлари бўйича Ўзбекистон Республикаси Миллий маркази', code: 'DSc.26/2025.27.12.Yu/S.01.01', fields: ['Юридик фанлар', 'Социология фанлари'] },
          { org: 'Жамоат хавфсизлиги университети', code: 'DSc.25/2025.27.12.Yu.01.01', fields: ['Юридик фанлар'] },
          { org: 'Жамоат хавфсизлиги университети', code: 'DSc.25/2025.27.12.Yu.01.02', fields: ['Юридик фанлар'] },
          { org: 'Жаҳон иқтисодиёти ва дипломатия университети', code: 'DSc.14/2025.27.12.Yu.01.01', fields: ['Юридик фанлар'] },
          { org: 'Ички ишлар вазирлиги академияси', code: 'DSc.20/2025.27.12.Yu.02.02', fields: ['Юридик фанлар'] },
          { org: 'Ички ишлар вазирлиги академияси', code: 'DSc.20/2025.27.12.Yu.02.01', fields: ['Юридик фанлар'] },
          { org: 'Ички ишлар вазирлиги Малака ошириш институти', code: 'PhD.20/2025.27.12.Yu.01.02', fields: ['Юридик фанлар'] },
          { org: 'Криминология тадқиқот институти', code: 'DSc.20/2025.27.12.Yu.03.01', fields: ['Юридик фанлар'] },
          { org: 'Қорақалпоқ давлат университети', code: 'PhD.03/2025.27.12.Yu.04.05', fields: ['Юридик фанлар'] },
          { org: 'Судьялар олий кенгаши Одил судлов академияси', code: 'DSc.27/2025.27.12.Yu.01.01', fields: ['Юридик фанлар'] },
          { org: 'Судьялар олий кенгаши Одил судлов академияси', code: 'PhD.27/2025.27.12.Yu.01.02', fields: ['Юридик фанлар'] },
          { org: 'Тошкент давлат юридик университети', code: 'DSc.07/2025.05.12.Yu.01.01', fields: ['Юридик фанлар'] },
          { org: 'Тошкент давлат юридик университети', code: 'DSc.07/2025.27.12.Yu.01.02', fields: ['Юридик фанлар'] },
          { org: 'Тошкент давлат юридик университети', code: 'DSc.07/2025.27.12.Yu.01.03', fields: ['Юридик фанлар'] },
          { org: 'Тошкент давлат юридик университети', code: 'DSc.07/2025.27.12.Yu.01.04', fields: ['Юридик фанлар'] },
          { org: 'Х.Сулаймонова номидаги Республика суд экспертизаси маркази', code: 'DSc.07/2025.27.12.Yu.03.01', fields: ['Юридик фанлар'] },
          { org: 'Ҳуқуқни муҳофаза қилиш Академияси', code: 'DSc.24/2025.27.12.Yu.01.01', fields: ['Юридик фанлар'] },
          { org: 'Юристлар малакасини ошириш маркази', code: 'DSc.07/2025.27.12.Yu.02.01', fields: ['Юридик фанлар'] },
          { org: '“Оила ва гендер” ИТИ', code: 'PhD.29/2025.27.12.Ped.01.01', fields: ['Педагогика фанлари'] },
          { org: '«Alfraganus University» НОТТ', code: 'PhD.03/2025.27.12.Ped.31.01', fields: ['Педагогика фанлари'] },
          { org: 'А.Авлоний номидаги педагогик маҳорат миллий институти', code: 'DSc.01/2025.27.12.Ped.01.01', fields: ['Педагогика фанлари'] },
          { org: 'Андижон давлат педагогика институти', code: 'PhD.01/2025.27.12.Ped.05.01', fields: ['Педагогика фанлари'] },
          { org: 'Андижон давлат чeт тиллари институти', code: 'PhD.03/2025.27.12.Ped.32.01', fields: ['Педагогика фанлари'] },
          { org: 'Бухоро давлат педагогика институти', code: 'DSc.01/2025.27.12.Ped.13.01', fields: ['Педагогика фанлари'] },
          { org: 'Бухоро давлат университети', code: 'PhD.03/2025.27.12.Ped.08.04', fields: ['Педагогика фанлари'] },
          { org: 'Бухоро давлат университети', code: 'PhD.03/2025.27.12.Ped.08.05', fields: ['Педагогика фанлари'] },
          { org: 'Жиззах давлат педагогика университети', code: 'PhD.01/2025.27.12.Ped.06.01', fields: ['Педагогика фанлари'] },
          { org: 'Жисмоний тарбия ва спорт илмий тадқиқотлар институти', code: 'DSc.28/2025.27.12.Ped.01.01', fields: ['Педагогика фанлари'] },
          { org: 'Касбий таълимни ривожлантириш институти', code: 'DSc.02/2025.27.12.Ped.01.01', fields: ['Педагогика фанлари'] },
          { org: 'Қарши давлат университети', code: 'PhD.03/2025.27.12.Ped.11.04', fields: ['Педагогика фанлари'] },
          { org: 'Қори Ниёзий номидаги Тарбия педагогикаси миллий институти', code: 'DSc.01/2025.27.12.Ped.02.01', fields: ['Педагогика фанлари'] },
          { org: 'Қори Ниёзий номидаги Тарбия педагогикаси миллий институти', code: 'DSc.01/2025.27.12.Ped.02.02', fields: ['Педагогика фанлари'] },
          { org: 'Қўқон давлат унверситети', code: 'PhD.03/2025.27.12.Ped.34.01', fields: ['Педагогика фанлари'] },
          { org: 'Қўқон университети', code: 'PhD.03/2025.27.12.Ped.25.02', fields: ['Педагогика фанлари'] },
          { org: 'Мактабгача таълим ташкилотлари директор ва мутахассисларини қайта тайёрлаш ва уларнинг малакасини ошириш институти', code: 'PhD.01/2025.27.12.Ped.07.01', fields: ['Педагогика фанлари'] },
          { org: 'Наманган давлат педагогика институти', code: 'PhD.01/2025.27.12.Ped.08.01', fields: ['Педагогика фанлари'] },
          { org: 'Наманган давлат университети', code: 'PhD.03/2025.27.12.Ped.22.02', fields: ['Педагогика фанлари'] },
          { org: 'Наманган давлат чет тиллари институти', code: 'PhD.03/2025.27.12.Ped.35.01', fields: ['Педагогика фанлари'] },
          { org: 'Низомий номидаги Ўзбекистон миллий педагогика университети', code: 'DSc.01/2025.27.12.Ped.03.03', fields: ['Педагогика фанлари'] },
          { org: 'Низомий номидаги Ўзбекистон миллий педагогика университети', code: 'DSc.01/2025.27.12.Ped.03.04', fields: ['Педагогика фанлари'] },
          { org: 'Низомий номидаги Ўзбекистон миллий педагогика университети', code: 'DSc.01/2025.27.12.Ped.03.05', fields: ['Педагогика фанлари'] },
          { org: 'Нукус давлат педагогика институти', code: 'DSc.01/2025.27.12.Ped.09.01', fields: ['Педагогика фанлари'] },
          { org: 'Олий таълим тизими кадрларини қайта тайёрлаш ва уларнинг малакасини ошириш институти', code: 'PhD.03/2025.27.12.Ped.33.01', fields: ['Педагогика фанлари'] },
          { org: 'Ориентал университети', code: 'PhD.03/2025.27.12.Ped.36.01', fields: ['Педагогика фанлари'] },
          { org: 'Самарқанд давлат педагогика институти', code: 'PhD.01/2025.27.12.Ped.10.01', fields: ['Педагогика фанлари'] },
          { org: 'Самарқанд давлат чет тиллар институти', code: 'PhD.03/2025.27.12.Ped.37.01', fields: ['Педагогика фанлари'] },
          { org: 'Термиз давлат педагогика институти', code: 'PhD.01/2025.27.12.Ped.11.01', fields: ['Педагогика фанлари'] },
          { org: 'Термиз давлат университети', code: 'PhD.03/2025.27.12.Ped.12.03', fields: ['Педагогика фанлари'] },
          { org: 'Ўзбекистон давлат жисмоний тарбия ва спорт университети', code: 'DSc.28/2025.27.12.Ped.02.01', fields: ['Педагогика фанлари'] },
          { org: 'Урганч давлат педагогика институти', code: 'PhD.01/2025.27.12.Ped.12.01', fields: ['Педагогика фанлари'] },
          { org: 'Фарғона давлат университети', code: 'PhD.03/2025.27.12.Ped.10.03', fields: ['Педагогика фанлари'] },
          { org: 'Чирчиқ давлат педагогика университети', code: 'DSc.01/2025.27.12.Ped.04.02', fields: ['Педагогика фанлари'] },
          { org: 'Чирчиқ давлат педагогика университети', code: 'PhD.01/2025.27.12.Ped.04.03', fields: ['Педагогика фанлари'] },
          { org: 'Миллий рассомлик ва дизайн институти', code: 'PhD.12/2025.27.12.San.01.01', fields: ['Санъатшунослик фанлари'] },
          { org: 'Ўзбекистон давлат консерваторияси', code: 'PhD.11/2025.27.12.San.01.01', fields: ['Санъатшунослик фанлари'] },
          { org: 'Ўзбекистон давлат санъат ва маданият институти', code: 'PhD.11/2025.27.12.San.02.01', fields: ['Санъатшунослик фанлари'] },
          { org: 'Ўзбекистон давлат санъат музейи', code: 'PhD.13/2025.27.12.San.01.01', fields: ['Санъатшунослик фанлари'] },
          { org: 'Юнус Ражабий номидаги Ўзбек миллий мусиқа санъати институти', code: 'PhD.11/2025.27.12.San.03.01', fields: ['Санъатшунослик фанлари'] },
          { org: 'Қорақалпоқ давлат университети', code: 'PhD.03/2025.27.12.A.04.01', fields: ['Архитектура'] },
          { org: 'Бухоро давлат университети', code: 'DSc.03/2025.27.12.P.08.10', fields: ['Психология фанлари'] },
          { org: 'Бухоро халқаро университети', code: 'PhD.03/2025.27.12.P.43.01', fields: ['Психология фанлари'] },
          { org: 'Низомий номидаги Ўзбекистон миллий педагогика университети', code: 'DSc.01/2025.27.12.P.03.02', fields: ['Психология фанлари'] },
          { org: 'Ўзбекистон миллий университети', code: 'PhD.03/2025.27.12.P.01.18', fields: ['Психология фанлари'] },
          { org: 'Давлат сиёсати ва бошқаруви академияси', code: 'DSc.04/2025.27.12.S.01.02', fields: ['Социология фанлари'] },
          { org: 'Давлат сиёсати ва бошқаруви академияси', code: 'DSc.04/2025.27.12.Ss.01.01', fields: ['Сиёсий фанлар'] },
          { org: 'Ички ишлар вазирлиги Малака ошириш институти', code: 'DSc.20/2025.27.12.Ss.01.01', fields: ['Сиёсий фанлар'] },
          { org: 'Санъатшунослик институти', code: 'DSc.05/2025.27.12.San.03.01', fields: ['Сиёсий фанлар'] },
          { org: 'Тошкент давлат шарқшунослик университети', code: 'DSc.03/2025.27.12.Ss.05.02', fields: ['Сиёсий фанлар'] },
          { org: 'Ўзбекистон миллий университети', code: 'DSc.03/2025.27.12.Ss.01.09', fields: ['Сиёсий фанлар'] },
          { org: 'Ўзбекистон халқаро исломшунослик академияси', code: 'DSc.15/2025.27.12.Isl/Tar.01.01', fields: ['Исломшунослик фанлари', 'Тарих фанлари'] },
          { org: 'Ўзбекистондаги Ислом цивилизацияси маркази', code: 'DSc.16/2025.27.12.Isl/Tar.03.01', fields: ['Исломшунослик фанлари', 'Тарих фанлари'] },
        ],
      },
    ],
  },
  // Manba: https://oak.uz/pages/72 (27.04.2019; asl matn kirill yozuvida)
  'matbuot-xizmati-bilan-boglanish': {
    oakId: 72,
    section: 'Axborot xizmati',
    title: 'Matbuot xizmati bilan bog‘lanish',
    description:
      'O‘zbekiston Respublikasi OAK matbuot xizmati bilan bog‘lanish: matbuot kotibi, qabul kunlari va vaqti, telefon va elektron pochta.',
    updated: '27.04.2019',
    plain: true,
    lead: 'Ўзбекистон Республикаси Олий таълим, фан ва инновациялар вазирлиги ҳузуридаги Олий аттестация комиссияси раисининг ахборот сиёсати масалалари бўйича маслаҳатчиси - матбуот котиби:',
    blocks: [
      {
        type: 'leaders',
        title: 'Matbuot xizmati',
        items: [
          {
            featured: true,
            name: 'Жовлиев Баходир Хасанович',
            position: 'ОАК раисининг ахборот сиёсати масалалари бўйича маслаҳатчиси - матбуот котиби',
            photo: '/leaders/jovliev.jpg',
            phone: '(+99871) 233-78-05',
            phoneHref: 'tel:+998712337805',
            email: ['info@oak.uz', 'oak@exat.uz'],
            reception: 'Сешанба, жума 10:00-17:00',
          },
        ],
      },
    ],
  },
  // Manba: https://oak.uz/pages/73
  'murojaatlar-bilan-ishlash': {
    oakId: 73,
    section: 'Axborot xizmati',
    title: 'Murojaatlar bilan ishlash',
    heading: 'Жисмоний ва юридик шахслар мурожаатлари билан ишлаш',
    description:
      'OAKga jismoniy va yuridik shaxslar murojaati: yagona telefon va ishonch telefoni raqamlari, rahbariyat qabul jadvali, murojaatlar statistikasi va huquqiy asoslar.',
    updated: '27.04.2019',
    blocks: [
      {
        type: 'hotlines',
        icon: 'phone',
        title: 'Мурожаатларни қабул қилиш',
        items: [
          {
            icon: 'phone',
            label: 'Жисмоний ва юридик шахслар мурожаатларини қабул қилиш телефон рақами (Қабулхона)',
            phone: '(+99895) 146-28-83',
          },
          {
            icon: 'phone',
            label: 'Ўзбекистон Республикаси ОАК Ягона телефон рақами',
            phone: '(+99871) 200-02-07',
            hours: 'Ишлаш вақти: 10:00 – 19:00',
            file: {
              href: '/files/yagona-telefon-reglamenti.pdf',
              title: 'Ўзбекистон Республикаси ОАК "Ягона телефони"га фуқаролардан келиб тушган мурожаатларини қабул қилиш, расмийлаштириш ва ижроси тўғрисидаги Регламент',
            },
          },
          {
            icon: 'shield',
            accent: true,
            label: 'Ўзбекистон Республикаси ОАК "Ишонч телефони" рақами',
            phone: '(+99895) 193-11-43',
            hours: 'Ишлаш вақти: 10:00 – 19:00',
            file: {
              href: '/files/ishonch-telefoni-reglamenti.pdf',
              title: 'Ўзбекистон Республикаси ОАК "Ишонч телефони"га фуқаролардан келиб тушган мурожаатларини қабул қилиш, расмийлаштириш ва ижроси тўғрисидаги Регламент',
            },
          },
          {
            icon: 'mail',
            label: 'e-mail',
            email: ['info@oak.uz', 'oak@exat.uz'],
          },
        ],
      },
      {
        type: 'schedule',
        icon: 'calendar',
        title: 'Ўзбекистон Республикаси Олий аттестация комиссияси раҳбарияти томонидан жисмоний ва юридик шахсларни қабул қилиш жадвали',
        leadersLabel: 'Қабулга масъул раҳбар',
        leaders: [
          { name: 'А.Юсупов', role: 'ОАК раиси' },
          { name: 'А.Шермухамедов', role: 'ОАК бош илмий котиби' },
        ],
        timeLabel: 'Қабул қилиш вақти',
        time: 'Ҳар куни 10:00 – 17:00',
        dayLabel: 'Қабул қилиш куни',
        staffLabel: 'Қабулни ташкил қилишга масъул ходимлар',
        rows: [
          { day: 'Душанба', who: [{ name: 'С.Зулунов' }] },
          { day: 'Сешанба', who: [{ name: 'А.Хўжакулов', role: 'Бош инспектор' }] },
          { day: 'Чоршанба', who: [{ name: 'А.Зуфаров', role: 'Бош инспектор' }] },
          { day: 'Пайшанба', who: [{ name: 'Ю.Юлдашов', role: 'Бош инспектор' }] },
          { day: 'Жума', who: [{ name: 'З.Таджиходжаев' }, { name: 'О.Махманов' }] },
        ],
        note: 'Ўзбекистон Республикаси Олий аттестация комиссиясида (ОАК) жисмоний ва юридик шахсларни қабул қилиш ОАК биносида раҳбарият томонидан тасдиқланган жадвал асосида ташкил этилади.',
      },
      {
        type: 'stats',
        icon: 'chart',
        title: 'Статистика',
        groups: [
          {
            title: 'Мурожаатлар статистикаси',
            rows: [
              ['ЖАМИ', 140],
              ['Жараёнда', 0],
              ['Муддати ўтказилганлари', 0],
              ['Рад этилганлари', 0],
              ['Кўриб чиқилганлари', 140],
              ['Муддати ўтказилиб кўриб чиқилганлари', 0],
            ],
          },
          {
            title: 'Ишонч телефонига келиб тушган мурожаатлар статистикаси',
            rows: [
              ['ЖАМИ', 0],
              ['Жараёнда', 0],
              ['Муддати ўтказилганлари', 0],
              ['Рад этилганлари', 0],
              ['Кўриб чиқилганлари', 0],
              ['Муддати ўтказилиб кўриб чиқилганлари', 0],
            ],
          },
        ],
      },
      {
        type: 'contacts',
        icon: 'users',
        title: 'Масъул ходимлар',
        items: [
          {
            title: 'Ўзбекистон Республикаси ОАК девонхонаси',
            name: 'Қорабоев Муслим',
            hours: 'Қабул кунлари ва вақти: Душанба - жума 10:00-19:00',
            phones: [
              { value: '(+99895) 146-28-83' },
              { value: '(+99895) 193-11-43', note: 'ОАК ишонч телефон рақами, Душанба - жума 10:00-19:00' },
            ],
            email: ['info@oak.uz', 'oak@exat.uz'],
          },
          {
            title: 'Ўзбекистон Республикаси ОАК расмий веб-сайтига ахборотларни жойлаштириш ва ўзгартиришлар киритиш бўйича масъул ходим',
            phones: [{ value: '(+99895) 193-11-43' }],
            email: ['stat@oak.uz'],
          },
        ],
      },
      {
        type: 'docs',
        icon: 'book',
        title: 'Ҳуқуқий асос',
        lead: 'Мурожаатлар қуйидаги ҳужжатлар асосида кўриб чиқилади ва тақдим этилади:',
        items: [
          {
            kind: 'Qonun',
            title: '"Жисмоний ва юридик шахсларнинг мурожаатлари тўғрисида"ги Ўзбекистон Республикасининг Қонуни, 2017 йил 11 сентябрь, ЎРҚ-445-сон',
            href: 'https://lex.uz/docs/3336169',
          },
          {
            kind: 'Qonun',
            title: 'Ўзбекистон Республикасининг "Ахборот эркинлиги принциплари ва кафолатлари тўғрисида"ги Қонуни',
            href: 'https://lex.uz/docs/52268',
          },
          {
            kind: 'Qonun',
            title: 'Ўзбекистон Республикасининг "Ахборот олиш кафолатлари ва эркинлиги тўғрисида"ги Қонуни',
            href: 'https://lex.uz/docs/1319',
          },
          {
            kind: 'Tartib',
            title: 'ОАКда таклиф, ариза ва шикоятларни кўриб чиқиш тартиби',
            href: '/files/murojaatlarni-korib-chiqish-tartibi.pdf',
            pdf: true,
          },
        ],
      },
    ],
  },

  // Manba: https://oak.uz/pages/25537 (30.10.2025; asl matn kirill yozuvida, o'zgartirilmagan)
  'veb-saytni-yuritish': {
    oakId: 25537,
    section: 'Axborot xizmati',
    title: 'Veb-saytni yuritish',
    description:
      'OAK rasmiy veb-saytini yuritish uchun mas’ul shaxslar: matbuot kotibi va veb-saytga ma’lumotlarni joylashtirish uchun mas’ul xodim, telefon va elektron pochta.',
    updated: '30.10.2025',
    plain: true,
    lead: 'Расмий веб-сайтга ахборотларни жойлаштириш ва янгилаш бўйича масъул шахслар:',
    blocks: [
      {
        type: 'leaders',
        title: 'Mas’ul shaxslar',
        items: [
          {
            featured: true,
            name: 'Жовлиев Баходир Хасанович',
            position:
              'Ўзбекистон Республикаси Олий таълим, фан ва инновациялар вазирлиги ҳузуридаги Олий аттестация комиссияси раисининг ахборот сиёсати масалалари бўйича маслаҳатчиси - матбуот котиби',
            photo: '/leaders/jovliev.jpg',
            phone: ['(+99895) 193-11-43', '(+99871) 233-78-05'],
            email: ['info@oak.uz', 'oak@exat.uz'],
          },
          {
            name: 'Маҳманов Ориф',
            position: 'Расмий веб-сайтга ахборотларни жойлаштириш ва янгилаш учун масъул шахс',
            phone: '(+99895) 193-11-43',
            email: ['info@oak.uz', 'oak@exat.uz'],
          },
        ],
      },
    ],
  },
  // Manba: https://oak.uz/pages/63 (24.04.2019; asl matn kirill yozuvida, o'zgartirilmagan).
  // PDF nusxasi public/files/ ga ko'chirilgan (asli: oak.uz/userfiles/files/Akkreditaciyadan_otkazish.pdf).
  'oav-vakillarini-akkreditatsiya-qilish': {
    oakId: 63,
    section: 'Axborot xizmati',
    title: 'OAV vakillarini akkreditatsiya qilish',
    description:
      'OAKda ommaviy axborot vositalari vakillarini akkreditatsiyadan o‘tkazish tartibi to‘g‘risidagi Nizom: buyurtmanoma, attestatsiya, guvohnoma, muxbirlarning huquq va majburiyatlari.',
    updated: '24.04.2019',
    plain: true,
    blocks: [
      {
        type: 'regulation',
        kind: 'Низом',
        title:
          'Ўзбекистон Республикаси Олий аттестация комиссиясида аккредитациядан ўтказилаётган оммавий ахборот воситалари вакилларини аккредитациядан ўтказиш тартиби тўғрисидаги НИЗОМ',
        approved: 'Ўзбекистон Республикаси ОАК Раёсатининг 2018 йил 30 майдаги 253/8-сон қарори билан тасдиқланган',
        facts: [
          { icon: 'clock', value: '1 ой', label: 'буюртманомани кўриб чиқиш' },
          { icon: 'award', value: '2 йил', label: 'гувоҳноманинг амал қилиш муддати' },
          { icon: 'calendar', value: '1 ой олдин', label: 'янги муддатга буюртманома' },
        ],
        file: { title: 'Akkreditaciyadan_otkazish.pdf', meta: '149 Kb', href: '/files/akkreditatsiya-nizomi.pdf' },
        chapters: [
          {
            n: 'I',
            title: 'Умумий қоидалар',
            items: [
              ['Ўзбекистон Республикаси Олий аттестация комиссияси (ОАК) фаолиятини ўз вақтида ва холисона ёритиш учун зарур шарт-шароитлар яратиш мақсадида Ўзбекистон Республикаси оммавий ахборот воситалари вакиллари аккредитация қилинади.'],
              ['Оммавий ахборот воситаларининг аккредитация қилинган вакилларининг (кейинги ўринларда "мухбирлар" деб аталади) ҳуқуқий мақоми ва касб фаолияти принциплари Ўзбекистон Республикаси Конституцияси, “Оммавий ахборот воситалари тўғрисида”, “Ахборот эркинлиги принциплари ва кафолатлари тўғрисида”ги Ўзбекистон Республикаси қонунлари, мазкур Низом ҳамда аккредитация қиладиган органларнинг низомлари билан белгиланади.'],
            ],
          },
          {
            n: 'II',
            title: 'Аккредитация қилишнинг асосий тушунчалари ва принциплари',
            items: [
              [
                'Мазкур Низомда қуйидаги тушунчалардан фойдаланилади:',
                {
                  dl: [
                    ['мухбир', 'меҳнат шартномалари ва бошқа шартномавий муносабатлар асосида оммавий ахборот воситалари таҳририятлари учун хабарлар ва материалларни қидириш, тўплаш, қайта ишлаш ва тайёрлаш касби билан шуғулланадиган жисмоний шахс;'],
                    ['аккредитация', 'мухбирнинг ваколатларини ОАК томонидан эътироф этиш тартиботи бўлиб, унинг натижаларига кўра ОАК фаолиятини оммавий ахборот воситаларида ёритиш учун оммавий ахборот воситаси (кейинги ўринларда “таҳририят” деб аталади) вакилининг ўз соҳасини билишини тасдиқловчи аккредитация қилиш тўғрисидаги гувоҳномани беради;'],
                    ['аккредитация қилувчи орган', 'аккредитация тартиботини ташкил этадиган, аккредитацияни ўтказадиган Ўзбекистон Республикаси Олий аттестация комиссияси.'],
                  ],
                },
              ],
              [
                'Аккредитация уни ўтказишга жалб этилган мутахассисларнинг ўз ишини пухта билиши ва мухбирларнинг мустақиллиги принципларига асосланади.',
                'Аккредитацияни ўтказишда ўз ишини пухта билиш кадрларни тегишли равишда танлаш, аккредитация тартиботида қатнашадиган экспертларни тайёрлаш тизими ва, зарурият бўлганда, билимларнинг алоҳида соҳалари бўйича мутахассисларни жалб этиш йўли билан таъминланади.',
              ],
              ['Мухбирнинг аккредитация қилинишида унинг ўз ишини пухта билишини аниқлаш мезони ОАК ва оммавий ахборот воситалари вакили фаолиятининг ўзига хослиги ҳисобга олинган ҳолда, ОАКнинг норматив ҳужжатлари билан белгиланади.'],
              ['ОАК ҳузурида ўз мухбирини аккредитация қилиш ҳуқуқига расмий равишда рўйхатдан ўтказилган оммавий ахборот воситалари эгадир.'],
            ],
          },
          {
            n: 'III',
            title: 'Мухбирларни аккредитация қилиш',
            items: [
              ['ОАК ҳузурида оммавий ахборот воситаси мухбирини аккредитация қилиш учун таҳририят ўзининг расмий бланкасида бош муҳаррирининг имзоси қўйилган, муҳр билан тасдиқланган буюртманома тақдим этади.'],
              [
                'Таҳририятнинг буюртманомасида қуйидагилар кўрсатилиши керак:',
                {
                  ul: [
                    'оммавий ахборот воситасининг номи ва тури;',
                    'ихтисослашуви;',
                    'тарқалиш ҳудуди;',
                    'электрон почта манзили;',
                    'таҳририятнинг телефонлари ва факслари рақамлари;',
                    'аккредитацияга тақдим этилган мухбирнинг фамилияси, исми ва отасининг исми;',
                    'касб вазифаларини бажариш учун ушбу мухбир ўзи билан бирга олиб юриши зарур бўлган аппаратлар.',
                  ],
                },
                'Буюртманомага батафсил маълумотлар (мухбирнинг хизмат мавқеи, паспортига оид маълумотлар, дипломи нусхаси, электрон почта манзили, телефон ва факс рақами) мавжуд бўлган маълумотнома ҳамда белгиланган шаклдаги тўртта фотосурат илова қилинади.',
              ],
              ['Мухбирни аккредитация қилиш тўғрисидаги буюртманома ОАК томонидан тегишли мурожаат олинган кундан бошлаб бир ой мобайнида кўриб чиқилади.'],
              ['Аккредитация қилинадиган мухбирлар сони таҳририят томонидан ОАК билан биргаликда белгиланади.'],
              [
                'Аккредитация тартиботи қуйидаги асосий тадбирлардан иборат бўлади:',
                {
                  steps: [
                    'буюртманомани ва тақдим этилган ҳужжатларни кўриб чиқиш;',
                    'мухбирларни аттестациядан ўтказиш;',
                    'аккредитация қилиш тўғрисида ёки аккредитация қилишни рад этиш тўғрисида қарор қабул қилиш, аккредитация тўғрисидаги гувоҳномани расмийлаштириш ва бериш.',
                  ],
                },
              ],
              ['Оммавий ахборот воситаси таҳририяти томонидан тақдим этилган буюртманомалар ва ҳужжатларни кўриб чиқишни ОАК тузадиган эксперт гуруҳи амалга оширади. Ҳужжатларни кўриб чиқиш натижалари ариза тушган пайтдан бошлаб ўн кун муддатда эксперт хулосаси билан расмийлаштирилади.'],
              [
                'Аттестацияни ОАК томонидан расмий равишда тузиладиган комиссия ўтказади. Комиссия таркиби ва аттестацияни ўтказиш муддатлари таҳририят билан келишилиши керак. Таҳририят комиссиянинг айрим аъзолари иштирок этиши ва аттестация ўтказилиши муддатлари юзасидан эътироз сабабларини асослаган ҳолда таклиф билдиришга ҳақлидир.',
                'Комиссия аттестацияни ОАК тасдиқлаган дастурга мувофиқ ўтказади. Мухбирнинг касбий сифатлари ва лаёқатини тавсифлаш бўйича тақдим этилган ҳужжатларни кўриб чиқиш натижалари тўғрисидаги эксперт хулосаси, шунингдек экспертиза ва аттестация жараёнида олинган бошқа ахборотлар аттестация комиссиясининг қарор қабул қилиши учун асос ҳисобланади. Аттестация натижалари аттестация далолатномаси билан расмийлаштирилади.',
              ],
              [
                'ОАК аттестация далолатномасини кўриб чиқиш натижалари асосида мухбирни аккредитация қилиш ёки аккредитация қилишни рад этиш тўғрисида қарор қабул қилади.',
                'Оммавий ахборот воситалари мухбирларини аккредитация қилиш тўғрисидаги буюртманома мазкур Низомнинг 1-иловасига мувофиқ схемага биноан кўриб чиқилади.',
              ],
              ['Ижобий қарор чиқарилган тақдирда ОАК қарор қабул қилингандан кейин бир ҳафта муддатда мазкур Низомнинг 2-иловасига мувофиқ шакл бўйича Ўзбекистон Республикаси оммавий ахборот воситаси мухбирини аккредитация қилиш тўғрисидаги гувоҳномани расмийлаштиради ва беради.'],
              [
                'ОАК аккредитация қилинган мухбирга 2 йил муддатда амал қиладиган аккредитация тўғрисида гувоҳнома беради.',
                'Аккредитация қилиш тўғрисидаги гувоҳнома ОАК реестрида рўйхатдан ўтказилган санадан бошлаб амал қилади.',
              ],
              ['Аккредитацияга тааллуқли барча ҳужжатлар (буюртманомалар, қарорлар, далолатномалар, аккредитация қилиш тўғрисидаги гувоҳнома ва шу кабилар) давлат тилида расмийлаштирилади.'],
              ['ОАК Ўзбекистон Республикасининг тегишли қонунлари ёки мазкур Низом асосида журналистни аккредитация қилишни рад этиши мумкин. ОАК бундай қарорнинг сабаблари тўғрисида уч кун муддатда оммавий ахборот воситаси таҳририятини ёзма шаклда хабардор қилади.'],
              ['Зарур ҳолларда ОАК ҳузурида вақтинчалик ёхуд доимий мухбирлик пунктлари ташкил этилиши мумкин.'],
            ],
          },
          {
            n: 'IV',
            title: 'Аккредитация қилинган мухбирларнинг асосий ҳуқуқлари ва мажбуриятлари',
            items: [
              [
                'Аккредитация қилинган мухбирлар касб фаолияти даврида Ўзбекистон Республикаси қонун ҳужжатларида назарда тутилган ҳуқуқлардан фойдаланадилар ва мажбуриятларни бажарадилар.',
                'ОАК мухбирни мажлислар, кенгашлар ва бошқа тадбирлар тўғрисида олдиндан хабардор қилади, стенограммалар, протоколлар ва бошқа ҳужжатлар билан таъминлайди.',
              ],
              ['Аккредитация мухбирнинг расмий шахслар ташрифлари давридаги тадбирларда бевосита қатнашишини кафолатламайди. Ўзбекистон Республикасининг ёки хорижий давлатларнинг расмий шахслари ташрифлари вақтида мухбирларни махсус аккредитация қилиш тартиби қонун ҳужжатлари, шунингдек ушбу тадбирни тайёрлаш ва ўтказиш учун масъул хизматлар талабларига биноан белгиланади.'],
              [
                'Аккредитация қилинган мухбир қуйидаги ҳуқуқларга эга:',
                {
                  tone: 'ok',
                  ul: [
                    'бўлажак мажлислар, кенгашлар ва бошқа тадбирлар тўғрисида олдиндан ахборот олиш;',
                    'ОАКнинг бинолари (хоналари) ва объектларига тегишли гувоҳнома (рухсатнома) асосида, ОАК томонидан белгиланган тартибда кириш;',
                    'уни ОАК томонидан ўтказиладиган мажлислар, йиғилишлар, брифинглар (матбуот конференциялари) ва бошқа тадбирларда қатнашиш, ёпиқ тадбир ўтказилиши тўғрисида қарор қабул қилинган ҳоллар бундан мустасно;',
                    'ОАКнинг масъул шахсларидан зарур ҳужжатлар ва материалларни сўраш ва олиш, кириш эркин бўлган тадбирларнинг ёзувлари билан танишиш ва улардан нусха олиш;',
                    'ёзувлардан, матнли материаллар тайёрлашда, аккредитация қилинган оммавий ахборот воситаларининг теле-, радиодастурларида фойдаланиш;',
                    'аудио-, видео- ёки киносуратга олиш, овоз ёзиш учун зарур бўлган техник аппаратлардан, шунингдек компьютер техникаси воситаларидан фақат ОАКнинг фаолиятини ёритиш мақсадларида фойдаланиш.',
                  ],
                },
              ],
              [
                'Аккредитация қилинган мухбир қуйидагиларга мажбур:',
                {
                  tone: 'warn',
                  ul: [
                    'ОАКнинг биносида бўлишда унинг ички тартиб-қоидаларига ва ишларини ташкил этиш талабларига риоя қилиш;',
                    'ўзи иштирок этаётган тадбирларнинг ўтказилишига аралашмаслик (агар тадбир матбуот учун махсус ташкил этилмаган бўлса);',
                    'ОАКнинг фаолияти тўғрисида холисона ахборот бериш;',
                    'махсус тадбирларни ўтказиш қоидаларига риоя қилиш;',
                    'ОАКнинг фаолиятини оммавий ахборот воситаларида ёритиш тўғрисидаги қонун ҳужжатларига мувофиқ бошқа талабларни бажариш.',
                  ],
                },
              ],
            ],
          },
          {
            n: 'V',
            title: 'Мухбирнинг аккредитациясини тўхтатиш ва уни аккредитациядан маҳрум қилиш тартиби',
            items: [
              [
                'Қуйидагилар аккредитациянинг тўхтатилиши учун асос ҳисобланади:',
                {
                  ul: [
                    'мухбирнинг таҳририятдан ишдан бўшатилиши (ушбу ҳолда таҳририят бошқа вакилни аккредитация қилиш тўғрисидаги ариза билан ОАКга мурожаат қилишга ҳақлидир);',
                    'мухбир вакили бўлган оммавий ахборот воситаси фаолиятининг тўхтатилиши;',
                    'таҳририят раҳбарияти томонидан мухбирни ОАКнинг фаолиятини ёритишдан четлатиш тўғрисида қарор қабул қилиниши (расмий билдиришнома асосида).',
                  ],
                },
              ],
              ['Мухбир амалдаги қонун ҳужжатларини ва мазкур Низомни мунтазам равишда бузганда аккредитациядан маҳрум этилиши мумкин.'],
              [
                'Мухбирни аккредитациядан маҳрум этиш тўғрисидаги қарор ОАК томонидан қабул қилинади. Қарор асосланган, ёзма шаклда расмийлаштирилган, оммавий ахборот воситалари тўғрисидаги қонун ҳужжатлари билан далилланган бўлиши керак.',
                'ОАК аккредитациядан маҳрум қилинган мухбирнинг таҳририятига қарор қабул қилинган вақтдан бошлаб беш кун муддатдан кечикмай расмий билдиришнома юборади. Бундай қарор кучга кирган вақтдан бошлаб аккредитация тўғрисидаги гувоҳнома ҳақиқий эмас деб ҳисобланади ва у таҳририят томонидан ОАКга қайтарилиши керак.',
              ],
            ],
          },
          {
            n: 'VI',
            title: 'Янги муддатга аккредитация қилиш',
            items: [
              ['Аккредитация қилинган мухбирни янги муддатга аккредитация қилиш аккредитация тўғрисидаги гувоҳноманинг амал қилиш муддати тугагандан кейин таҳририят томонидан тақдим этилган буюртманома асосида ўтказилади.'],
              [
                'Таҳририят ОАКга аккредитация тўғрисидаги гувоҳноманинг амал қилиш муддати тугашидан бир ой олдин буюртманома бериши керак.',
                'Янги муддатга аккредитация қилиш аккредитация қилинган мухбирнинг олдинги аккредитацияси давридаги бенуқсон фаолиятини ҳисобга олган ҳолда соддалаштирилган тартибот бўйича амалга оширилиши мумкин.',
              ],
            ],
          },
          {
            n: 'VII',
            title: 'Техник ходимлар ва хизмат кўрсатувчи ходимлар',
            items: [
              ['Таржимонлар, телеоператорлар, фотомухбирлар, теле-, кино- ва видеоаппаратларга, алоқа воситаларига хизмат кўрсатувчи мутахассислар таҳририятнинг мухбирларга бириктирилган техник ходимлари бўлиши мумкин.'],
              [
                'Аккредитация қилинган мухбирлар техник ва хизмат кўрсатувчи ходимларни ишга ёллаши мумкин.',
                'Жалб этиладиган техник ходимларнинг шахсий таркиби ОАК билан келишилади. Уларга ўз фаолиятини амалга оширишлари учун ОАК томонидан тегишли гувоҳнома берилади.',
              ],
              ['Аккредитация қилинган мухбирнинг техник ва хизмат кўрсатувчи ходимларига журналистлик фаолияти билан шуғулланиш тақиқланади.'],
            ],
          },
          {
            n: 'VIII',
            title: 'Якуний қоидалар',
            items: [
              ['ОАК ҳузуридаги аккредитацияни амалга ошириш тартиби билан боғлиқ низоли масалалар пайдо бўлган тақдирда манфаатдор томон қонун ҳужжатларида белгиланган тартибда улар юзасидан судга шикоят қилиши мумкин.'],
              ['ОАК ва оммавий ахборот воситаларининг мухбирлари мазкур Низом ҳамда оммавий ахборот воситалари соҳасидаги қонун ҳужжатлари талабларига риоя қилиниши учун жавоб берадилар.'],
            ],
          },
        ],
      },
    ],
  },
  // oakId berilmagan: /page/18 — "Matbuot" ro'yxat manzili, /pages/18 esa "Rahbariyat".
  // Materiallar src/data/press.js da (oak.uz/page/18 ning 7 betidan yig'ilgan).
  matbuot: {
    section: 'Axborot xizmati',
    title: 'Matbuot',
    description:
      'Oliy attestatsiya komissiyasining matbuot materiallari: rasmiy bayonot va munosabatlar, matbuot anjumanlari, attestatsiya natijalari va OAK faoliyatiga oid maqolalar.',
    updated: '19.07.2025',
    plain: true,
    blocks: [
      {
        type: 'press',
        list: 18,
        title: 'Матбуот',
        source: 'https://oak.uz/page/18',
      },
    ],
  },
  // oakId berilmagan: /page/27 — ro'yxat manzili, /pages/27 esa "Idoraviy normativ-huquqiy hujjatlar".
  // Materiallar src/data/press.js dagi OAV_PRESS da (oak.uz/page/27, 4 ta material).
  'oav-oliy-oquv-yurtidan-keyingi-talim-haqida': {
    section: 'Axborot xizmati',
    title: 'OAV oliy o‘quv yurtidan keyingi ta’lim haqida',
    description:
      'Ommaviy axborot vositalarida oliy o‘quv yurtidan keyingi ta’lim va OAK faoliyati haqida e’lon qilingan materiallar: matbuot anjumanlari, uchrashuvlar va attestatsiya tizimidagi o‘zgarishlar.',
    updated: '06.06.2019',
    plain: true,
    blocks: [
      {
        type: 'press',
        list: 27,
        title: 'ОАВ олий ўқув юртидан кейинги таълим ҳақида',
        source: 'https://oak.uz/page/27',
      },
    ],
  },
  // Manba: https://oak.uz/pages/35 (asl matn kirill yozuvida). Ro'yxatning o'zi PDF'da (2025-yil nashri, 168 bet).
  // Manbadagi muqova rasmi eski nashrniki (Vazirlar Mahkamasi huzuridagi OAK davri), shuning uchun qo'yilmadi.
  'ixtisosliklar-royxati': {
    oakId: 35,
    section: 'Ixtisosliklar ro‘yxati',
    title: 'Oliy malakali ilmiy va ilmiy-pedagog kadrlar ixtisosliklari ro‘yxati',
    description:
      'Oliy malakali ilmiy va ilmiy-pedagog kadrlar ixtisosliklari ro‘yxati (nomenklatura): fan tarmoqlari, ixtisoslik guruhlari va ixtisosliklarning shifrlangan kompleks ro‘yxati. 2025-yil nashri, PDF.',
    plain: true,
    lead: 'Олий малакали илмий ва илмий-педагог кадрлар ихтисосликлари рўйхати (номенклатура) – олий малакали илмий ва илмий-педагог кадрларни мақсадли тайёрлаш, уларни аттестациядан ўтказиш, талабгорларнинг илмий даражаси ва илмий унвонларини тасдиқлаш, шунингдек муайян аттестация тадбирларини системали ташкил этиш юзасидан фан тармоқлари, ихтисослик гуруҳлари ва ихтисосликларнинг тизимли равишда шифрланган (рақамланган) комплекс рўйхати.',
    blocks: [
      {
        type: 'docs',
        icon: 'clipboard',
        title: 'Yuklab olish',
        items: [
          {
            kind: 'Nomenklatura',
            icon: 'file',
            title: 'Олий малакали илмий ва илмий-педагог кадрлар ихтисосликлари рўйхати (2025)',
            href: 'https://oak.uz/userfiles/files/Ixtisosliklar_ro%27yxati_2025.pdf',
            pdf: true,
          },
        ],
      },
    ],
  },
  // oakId berilmagan: /page/23 — ro'yxat manzili, /pages/:id yo'naltirishi unga tegishli emas.
  // Materiallar src/data/press.js dagi JOURNALS_PRESS da (oak.uz/page/23, 18 ta material).
  'ilmiy-nashrlar-royxati': {
    section: 'Ilmiy nashrlar',
    title: 'Ilmiy nashrlar ro‘yxati',
    description:
      'Dissertatsiyalar asosiy ilmiy natijalarini chop etish tavsiya etilgan ilmiy nashrlar ro‘yxati, unga kiritilgan o‘zgartirishlar va shubhali nashrlar haqidagi ma’lumotlar.',
    updated: '03.08.2026',
    plain: true,
    blocks: [
      {
        type: 'press',
        list: 23,
        title: 'Илмий нашрлар',
        source: 'https://oak.uz/page/23',
        searchLabel: 'Ilmiy nashrlar ro‘yxatidan izlash',
      },
    ],
  },
  // oakId berilmagan: /page/9 — ro'yxat manzili, /pages/:id yo'naltirishi unga tegishli emas.
  // Materiallar src/data/press.js dagi PRESIDIUM_PRESS da (oak.uz/page/9, 37 ta material).
  'rayosat-majlislari': {
    section: 'Interaktiv xizmatlar',
    title: 'Rayosat majlislari',
    description:
      'Oliy attestatsiya komissiyasi Rayosati majlislari: majlislarni o‘tkazish rejalari, navbatdagi majlislar sanasi va kun tartibidagi masalalar.',
    updated: '05.01.2026',
    plain: true,
    blocks: [
      {
        type: 'press',
        list: 9,
        title: 'Раёсат мажлислари',
        source: 'https://oak.uz/page/9',
        searchLabel: 'Rayosat majlislaridan izlash',
      },
    ],
  },
  // Manba: https://oak.uz/page/8 (ro'yxat sahifasi, 3200+ bet; har kuni yangilanadi).
  // E'lonlar statik saqlanmaydi — server/elonlar.js orqali oak.uz dan jonli olinadi (10 daqiqa kesh).
  'himoya-elonlari': {
    section: 'Himoya e’lonlari',
    title: 'Himoya haqidagi e’lonlar',
    description:
      'Falsafa doktori (PhD) va fan doktori (DSc) ilmiy darajalarini olish uchun taqdim etilgan dissertatsiyalar himoyasi haqidagi rasmiy e’lonlar.',
    plain: true,
    blocks: [
      {
        type: 'defense',
        list: 8,
        title: 'Диссертация ҳимояси ҳақидаги эълонлар',
        source: 'https://oak.uz/page/8',
      },
    ],
  },
  // Manba: https://oak.uz/page/31 (ro'yxat sahifasi, 100+ bet; har kuni yangilanadi).
  // E'lonlar statik saqlanmaydi — server/elonlar.js orqali oak.uz dan jonli olinadi (10 daqiqa kesh).
  'himoya-elonlari-mustaqil-ilmiy-kengash': {
    section: 'Himoya e’lonlari',
    title: 'Himoya haqidagi e’lonlar (Mustaqil ilmiy kengash bo‘yicha)',
    description:
      'Mustaqil ilmiy kengashlarda bo‘ladigan falsafa doktori (PhD) va fan doktori (DSc) dissertatsiyalari himoyasi haqidagi e’lonlar.',
    plain: true,
    blocks: [
      {
        type: 'defense',
        list: 31,
        title: 'Диссертация ҳимояси ҳақидаги эълонлар',
        source: 'https://oak.uz/page/31',
      },
    ],
  },
  // Manba: https://oak.uz/pages/36 (29.01.2026 holati; muassasa nomlari va shifrlar asl kirill yozuvida)
  'aniq-va-tabiiy-fanlar-yonalishi': {
    oakId: 36,
    section: 'Ilmiy kengash',
    title: 'Aniq va tabiiy fanlar yo‘nalishi',
    description:
      'Aniq va tabiiy fanlar yo‘nalishi bo‘yicha ilmiy darajalar beruvchi ilmiy kengashlar ro‘yxati — muassasalar, kengash shifrlari va fan tarmoqlari.',
    lead:
      'Илмий кенгаш – муайян фан тармоғининг (тармоқларининг) тегишли ихтисосликлари йўналишида талабгорлар учун кўзда тутилган аттестация тадбирларини амалга оширишни ташкил этиш юзасидан Ўзбекистон Республикаси Олий аттестация комиссияси (бундан буён матнда ОАК деб юритилади) қарори билан етакчи олий таълим ёки илмий-тадқиқот муассасаси ҳузурида муайян муддат давомида жамоатчилик асосида фаолият кўрсатиш учун тузилган илмий-ташкилий тузилма.',
    updated: '29.01.2026',
    plain: true,
    blocks: [
      {
        type: 'councils',
        icon: 'atom',
        title: 'Аниқ ва табиий фанлар йўналиши бўйича илмий кенгашлар (29.01.2026)',
        fields: [
          'Физика-математика фанлари',
          'Кимё фанлари',
          'Биология фанлари',
          'Геология-минералогия фанлари',
          'Техника фанлари',
          'Қишлоқ хўжалиги фанлари',
          'География фанлари',
          'Фармацевтика фанлари',
          'Ветеринария фанлари',
        ],
        items: [
          { org: 'Астрономия институти', code: 'DSc.05/2025.27.12.FM.08.01', fields: ['Физика-математика фанлари'] },
          { org: 'Бухоро давлат техника университети', code: 'PhD.03/2025.27.12.FM/T.16.02', fields: ['Физика-математика фанлари', 'Техника фанлари'] },
          { org: 'Бухоро давлат университети', code: 'PhD.03/2025.27.12.FM.08.06', fields: ['Физика-математика фанлари'] },
          { org: 'Ион-плазма ва лазер технологиялари институти', code: 'DSc.05/2025.27.12. FM/T.09.01', fields: ['Физика-математика фанлари', 'Техника фанлари'] },
          { org: 'Қарши давлат университети', code: 'PhD.03/2025.27.12.FM.11.02', fields: ['Физика-математика фанлари'] },
          { org: 'Математика институти', code: 'DSc.05/2025.27.12.FM.11.01', fields: ['Физика-математика фанлари'] },
          { org: 'Наманган давлат техника университети', code: 'PhD.03/2025.27.12.FM/T.15.05', fields: ['Физика-математика фанлари', 'Техника фанлари'] },
          { org: 'С.А.Азимов номидаги Физика техника институти', code: 'DSc.05/2025.28.11.FM/T.01.01', fields: ['Физика-математика фанлари', 'Техника фанлари'] },
          { org: 'Самарқанд давлат университети', code: 'DSc.03/2025.27.12.FM.09.04', fields: ['Физика-математика фанлари'] },
          { org: 'Самарқанд давлат университети', code: 'DSc.03/2025.27.12.FM.09.05', fields: ['Физика-математика фанлари'] },
          { org: 'Самарқанд давлат университети', code: 'DSc.03/2025.27.12.FM/T.09.03', fields: ['Физика-математика фанлари', 'Техника фанлари'] },
          { org: 'Тошкент давлат техника университети', code: 'DSc.03/2025.28.11.FM.02.02', fields: ['Физика-математика фанлари'] },
          { org: 'Тошкент давлат транспорт университети', code: 'PhD.10/2025.27.12.FM/T.01.08', fields: ['Физика-математика фанлари', 'Техника фанлари'] },
          { org: 'Ўзбекистон миллий университети', code: 'DSc.03/2025.27.12.FM.01.02', fields: ['Физика-математика фанлари'] },
          { org: 'Ўзбекистон миллий университети', code: 'DSc.03/2025.27.12.FM.01.05', fields: ['Физика-математика фанлари'] },
          { org: 'Ўзбекистон миллий университети', code: 'DSc.03/2025.27.12.FM.01.03', fields: ['Физика-математика фанлари'] },
          { org: 'Ўзбекистон миллий университети', code: 'DSc.03/2025.27.12.FM.01.04', fields: ['Физика-математика фанлари'] },
          { org: 'Ўзбекистон Миллий университети ҳузуридаги Яримўтказгичлар физикаси ва микроэлектроника ИТИ', code: 'DSc.03/2025.27.12.FM/T.01.06', fields: ['Физика-математика фанлари', 'Техника фанлари'] },
          { org: 'Урганч давлат университети', code: 'PhD.03/2025.27.12.FM.06.02', fields: ['Физика-математика фанлари'] },
          { org: 'Урганч давлат университети', code: 'PhD.03/2025.27.12.FM.06.03', fields: ['Физика-математика фанлари'] },
          { org: 'Фарғона давлат техника университети', code: 'PhD.03/2025.27.12.FM.19.04', fields: ['Физика-математика фанлари'] },
          { org: 'Фарғона давлат университети', code: 'PhD.03/2025.27.12.FM.10.04', fields: ['Физика-математика фанлари'] },
          { org: 'Чирчиқ давлат педагогика университети', code: 'PhD.01/2025.27.12.FM.04.01', fields: ['Физика-математика фанлари'] },
          { org: 'Ядро физикаси институти', code: 'DSc.05/2025.27.12.FM/T.13.01', fields: ['Физика-математика фанлари', 'Техника фанлари'] },
          { org: 'Андижон давлат университети', code: 'DSc.03/2025.27.12.K/T.07.04', fields: ['Кимё фанлари', 'Техника фанлари'] },
          { org: 'Биоорганик кимё институти', code: 'DSc.05/2025.27.12.K/В.18.01', fields: ['Кимё фанлари', 'Биология фанлари'] },
          { org: 'Гулистон давлат университети', code: 'DSc.03/2025.27.12.K/B.38.02', fields: ['Кимё фанлари', 'Биология фанлари'] },
          { org: 'Қўқон давлат унверситети', code: 'PhD.03/2025.27.12.К/Т.34.03', fields: ['Кимё фанлари', 'Техника фанлари'] },
          { org: 'Наманган давлат техника университети', code: 'DSc.03/2025.27.12.К/Т.15.08', fields: ['Кимё фанлари', 'Техника фанлари'] },
          { org: 'Полимерлар кимёси ва физикаси институти', code: 'DSc.05/2025.27.12.K/FM/T.17.01.М', fields: ['Кимё фанлари', 'Физика-математика фанлари', 'Техника фанлари'] },
          { org: 'Самарқанд давлат университети', code: 'PhD.03/2025.27.12.K.09.09', fields: ['Кимё фанлари'] },
          { org: 'Термиз давлат университети', code: 'DSc.03/2025.27.12.К/Т.12.05', fields: ['Кимё фанлари', 'Техника фанлари'] },
          { org: 'Тошкент кимё-технология илмий-тадқиқот институти', code: 'DSc.30/2025.27.12. К/Т.01.01', fields: ['Кимё фанлари', 'Техника фанлари'] },
          { org: 'Ўзбекистон миллий университети', code: 'DSc.03/2025.27.12.К.01.13.М', fields: ['Кимё фанлари'] },
          { org: 'Умумий ва ноорганик кимё институти', code: 'DSc.05/2025.27.12.K/T.19.01', fields: ['Кимё фанлари', 'Техника фанлари'] },
          { org: 'Ўсимлик моддалари кимёси институти', code: 'DSc.05/2025.27.12.K/T.20.01.М', fields: ['Кимё фанлари', 'Техника фанлари'] },
          { org: 'Фарғона давлат университети', code: 'PhD.03/2025.27.12.K.10.06', fields: ['Кимё фанлари'] },
          { org: 'Чирчиқ давлат педагогика университети', code: 'DSc.01/2025.27.12.K.04.04', fields: ['Кимё фанлари'] },
          { org: 'Ботаника институти', code: 'DSc.05/2025.27.12.B.23.01.М', fields: ['Биология фанлари'] },
          { org: 'Бухоро давлат университети', code: 'PhD.03/2025.27.12.B.08.09', fields: ['Биология фанлари'] },
          { org: 'Генетика ва ўсимликлар экспериментал биологияси институти', code: 'DSc.05/2025.27.12.B.24.01', fields: ['Биология фанлари'] },
          { org: 'Гулистон давлат университети', code: 'PhD.03/2025.27.12.B.38.03', fields: ['Биология фанлари'] },
          { org: 'Доривор ўсимликларни етиштириш ва қайта ишлаш ИИЧМ', code: 'PhD.32/2025.27.12.В/Qx.01.01', fields: ['Биология фанлари', 'Қишлоқ хўжалиги фанлари'] },
          { org: 'Зоология институти', code: 'DSc.05/2025.27.12.B.22.01', fields: ['Биология фанлари'] },
          { org: 'Илғор технологиялар маркази', code: 'DSc.05/2025.27.12.B.27.01', fields: ['Биология фанлари'] },
          { org: 'Қарши давлат университети', code: 'PhD.03/2025.27.12.B.11.06', fields: ['Биология фанлари'] },
          { org: 'Қорақалпоқ давлат университети', code: 'PhD.03/2025.27.12.B.04.09.М', fields: ['Биология фанлари'] },
          { org: 'Қорақалпоқ давлат университети', code: 'PhD.03/2025.27.12.B.04.10', fields: ['Биология фанлари'] },
          { org: 'Қорақалпоқ табиий фанлар ИТИ', code: 'DSc.05/2025.27.12.B.14.02', fields: ['Биология фанлари'] },
          { org: 'Микробиология институти', code: 'DSc.05/2025.27.12.B.21.01', fields: ['Биология фанлари'] },
          { org: 'Наманган давлат университети', code: 'PhD.03/2025.27.12.B.22.05', fields: ['Биология фанлари'] },
          { org: 'Самарқанд давлат ветеринария медицинаси, чорвачилик ва биотехнологиялар университети', code: 'PhD.08/2025.27.12.B.11.02', fields: ['Биология фанлари'] },
          { org: 'Самарқанд давлат университети', code: 'PhD.03/2025.27.12.B.09.10', fields: ['Биология фанлари'] },
          { org: 'Тошкент давлат аграр университети', code: 'PhD.08/2025.27.12.B.02.04', fields: ['Биология фанлари'] },
          { org: 'Ўзбекистон миллий университети', code: 'DSc.03/2025.27.12.B.01.15', fields: ['Биология фанлари'] },
          { org: 'Ўзбекистон миллий университети', code: 'DSc.03/2025.27.12.В/Qx.01.16', fields: ['Биология фанлари', 'Қишлоқ хўжалиги фанлари'] },
          { org: 'Ўзбекистон миллий университети Биофизика ва биокимё институти', code: 'DSc.03/2025.27.12.B.01.14.М', fields: ['Биология фанлари'] },
          { org: 'Фарғона давлат университети', code: 'DSc.03/2025.27.12.B.10.07', fields: ['Биология фанлари'] },
          { org: 'Фарғона давлат университети', code: 'PhD.03/2025.27.12.B.10.08', fields: ['Биология фанлари'] },
          { org: 'Хоразм Маъмун академияси', code: 'PhD.05/2025.27.12.B.25.01', fields: ['Биология фанлари'] },
          { org: 'Чирчиқ давлат педагогика университети', code: 'PhD.01/2025.27.12.B.04.05', fields: ['Биология фанлари'] },
          { org: 'Геология ва геофизика институти', code: 'DSc.31/2025.27.12.GM.06.01', fields: ['Геология-минералогия фанлари'] },
          { org: 'Гидрогеология ва инженерлик геологияси институти', code: 'DSc.31/2025.27.12.GM.05.01', fields: ['Геология-минералогия фанлари'] },
          { org: 'Минерал ресурслар институти ДМ', code: 'DSc.31/2025.27.12.GM.02.01.М', fields: ['Геология-минералогия фанлари'] },
          { org: 'Нефть ва газ конлари геологияси ҳамда қидируви институти', code: 'DSc.31/2025.27.12.GM.03.01', fields: ['Геология-минералогия фанлари'] },
          { org: 'Сейсмология институти', code: 'DSc.05/2025.27.12.GM/FM.12.02', fields: ['Геология-минералогия фанлари', 'Физика-математика фанлари'] },
          { org: '“ЎЗЛИТИНEФТГАЗ” АЖ', code: 'DSc.36/2025.27.12.T.01.01', fields: ['Техника фанлари'] },
          { org: 'Андижон давлат техника институти', code: 'PhD.03/2025.27.12.T.18.01', fields: ['Техника фанлари'] },
          { org: 'Андижон қишлоқ хўжалиги ва агротехнологиялар институти', code: 'PhD.08/2025.27.12.T.03.02', fields: ['Техника фанлари'] },
          { org: 'Атроф-муҳит ва табиатни муҳофаза қилиш технологиялари ИТИ', code: 'PhD.18/2025.27.12.T.01.01', fields: ['Техника фанлари'] },
          { org: 'Бухоро давлат техника университети', code: 'DSc.03/2025.27.12 T.16.05', fields: ['Техника фанлари'] },
          { org: 'Бухоро давлат техника университети', code: 'PhD.03/2025.27.12.T.16.03', fields: ['Техника фанлари'] },
          { org: 'Бухоро давлат техника университети', code: 'PhD.03/2025.27.12.T.16.04', fields: ['Техника фанлари'] },
          { org: 'Бухоро давлат техника университети', code: 'PhD.03/2025.28.11.T.16.01', fields: ['Техника фанлари'] },
          { org: 'Жиззах политехника институти', code: 'PhD.03/2025.27.12.T.20.01', fields: ['Техника фанлари'] },
          { org: 'Ирригация ва сув муаммолари ИТИ', code: 'DSc.17/2025.27.12.T.01.01', fields: ['Техника фанлари'] },
          { org: 'Камбағалликни қисқартириш ва бандлик вазирлиги ходимларининг малакасини ошириш маркази', code: 'PhD.34/2025.27.12.T.01.01', fields: ['Техника фанлари'] },
          { org: 'Қарши давлат техника университети', code: 'PhD.03/2025.27.12.T.17.02', fields: ['Техника фанлари'] },
          { org: 'Қарши давлат техника университети', code: 'PhD.03/2025.27.12.T.17.03', fields: ['Техника фанлари'] },
          { org: 'Қарши давлат техника университети', code: 'PhD.03/2025.27.12.T.17.04', fields: ['Техника фанлари'] },
          { org: 'Қарши давлат техника университети', code: 'PhD.03/2025.28.11.T.17.01', fields: ['Техника фанлари'] },
          { org: 'Қишлоқ хўжалигини механизациялаш ИТИ', code: 'DSc.08/2025.27.12.T.13.01', fields: ['Техника фанлари'] },
          { org: 'Қорақалпоқ давлат университети', code: 'DSc.03/2025.27.12.T.04.08', fields: ['Техника фанлари'] },
          { org: 'Қорақалпоқ давлат университети', code: 'PhD.03/2025.27.12.T.04.02', fields: ['Техника фанлари'] },
          { org: 'Қорақалпоқ давлат университети', code: 'PhD.03/2025.27.12.T.04.03', fields: ['Техника фанлари'] },
          { org: 'Қорақалпоқ табиий фанлар ИТИ', code: 'PhD.05/2025.27.12.T.14.01', fields: ['Техника фанлари'] },
          { org: 'Механика ва иншоотлар сейсмик мустаҳкамлиги институти', code: 'DSc.05/2025.27.12.T.10.02', fields: ['Техника фанлари'] },
          { org: 'Механика ва иншоотлар сейсмик мустаҳкамлиги институти', code: 'DSc.05/2025.27.12.T/FM.10.01', fields: ['Техника фанлари', 'Физика-математика фанлари'] },
          { org: 'Миллий технологик тадқиқотлар университети «МИСиС»нинг Олмалиқ шаҳридаги филиали', code: 'DSc.31/2025.27.12.T.04.01', fields: ['Техника фанлари'] },
          { org: 'Навоий давлат кончилик ва технологиялар университети', code: 'DSc.31/2025.27.12.Т.01.01', fields: ['Техника фанлари'] },
          { org: 'Навоий давлат кончилик ва технологиялар университети', code: 'DSc.31/2025.27.12.Т.01.02', fields: ['Техника фанлари'] },
          { org: 'Навоий давлат кончилик ва технологиялар университети', code: 'DSc.31/2025.27.12.Т.01.03', fields: ['Техника фанлари'] },
          { org: 'Наманган давлат техника университети', code: 'DSc.03/2025.27.12.T.15.02', fields: ['Техника фанлари'] },
          { org: 'Наманган давлат техника университети', code: 'DSc.03/2025.27.12.T.15.03', fields: ['Техника фанлари'] },
          { org: 'Наманган давлат техника университети', code: 'PhD.03/2025.27.12. T.15.06', fields: ['Техника фанлари'] },
          { org: 'Наманган давлат техника университети', code: 'PhD.03/2025.27.12.T.15.01', fields: ['Техника фанлари'] },
          { org: 'Наманган давлат техника университети', code: 'PhD.03/2025.27.12.T.15.04', fields: ['Техника фанлари'] },
          { org: 'Рақамли технологиялар ва сунъий интеллектни ривожлантириш ИТИ', code: 'DSc.09/2025.27.12.T.02.01', fields: ['Техника фанлари'] },
          { org: 'Самарқанд давлат университети', code: 'PhD.03/2025.27.12.T.09.06', fields: ['Техника фанлари'] },
          { org: 'Сейсмология институти', code: 'DSc.05/2025.27.12.T.12.01', fields: ['Техника фанлари'] },
          { org: 'Термиз давлат муҳандислик ва агротехнологиялар университети', code: 'PhD.03/2025.27.12.T.14.02', fields: ['Техника фанлари'] },
          { org: 'Толали экинлар илмий тадқиқот институти', code: 'DSc.08/2025.27.12.T.14.01', fields: ['Техника фанлари'] },
          { org: 'Тошкент ахборот технологиялари университети', code: 'DSc.09/2025.27.12.T.01.01', fields: ['Техника фанлари'] },
          { org: 'Тошкент ахборот технологиялари университети', code: 'DSc.09/2025.27.12.T.01.02', fields: ['Техника фанлари'] },
          { org: 'Тошкент ахборот технологиялари университети', code: 'DSc.09/2025.27.12.T.01.03', fields: ['Техника фанлари'] },
          { org: 'Тошкент давлат техника университети «Фан ва тараққиёт» ДМ', code: 'DSc.03/2025.27.12.T.02.06', fields: ['Техника фанлари'] },
          { org: 'Тошкент давлат техника университети', code: 'DSc.03/2025.27.12.T.02.03', fields: ['Техника фанлари'] },
          { org: 'Тошкент давлат техника университети', code: 'DSc.03/2025.27.12.T.02.04', fields: ['Техника фанлари'] },
          { org: 'Тошкент давлат техника университети', code: 'DSc.03/2025.28.11.T.02.01', fields: ['Техника фанлари'] },
          { org: 'Тошкент давлат техника университети', code: 'PhD.03/2025.27.12.T.02.07', fields: ['Техника фанлари'] },
          { org: 'Тошкент давлат транспорт университети', code: 'DSc.10/2025.27.12.T.01.01', fields: ['Техника фанлари'] },
          { org: 'Тошкент давлат транспорт университети', code: 'DSc.10/2025.27.12.T.01.02', fields: ['Техника фанлари'] },
          { org: 'Тошкент давлат транспорт университети', code: 'DSc.10/2025.27.12.T.01.03', fields: ['Техника фанлари'] },
          { org: 'Тошкент давлат транспорт университети', code: 'DSc.10/2025.27.12.T.01.04', fields: ['Техника фанлари'] },
          { org: 'Тошкент давлат транспорт университети', code: 'DSc.10/2025.27.12.T.01.05', fields: ['Техника фанлари'] },
          { org: 'Тошкент давлат транспорт университети', code: 'PhD.10/2025.27.12.T.01.06', fields: ['Техника фанлари'] },
          { org: 'Тошкент давлат транспорт университети', code: 'PhD.10/2025.27.12.T.01.07', fields: ['Техника фанлари'] },
          { org: 'Тошкент кимё-технология институти', code: 'DSc.03/2025.27.12.T.42.01', fields: ['Техника фанлари'] },
          { org: 'Тошкент тўқимачилик ва енгил саноат институти', code: 'DSc.03/2025.27.12.T.21.01', fields: ['Техника фанлари'] },
          { org: 'Фавқулодда вазиятлар вазирлиги академияси', code: 'DSc.19/2025.27.12.T.01.01', fields: ['Техника фанлари'] },
          { org: 'Фарғона давлат техника университети', code: 'DSc.03/2025.27.12.T.19.06', fields: ['Техника фанлари'] },
          { org: 'Фарғона давлат техника университети', code: 'PhD.03/2025.27.12.T.19.01', fields: ['Техника фанлари'] },
          { org: 'Фарғона давлат техника университети', code: 'PhD.03/2025.27.12.T.19.02', fields: ['Техника фанлари'] },
          { org: 'Фарғона давлат техника университети', code: 'PhD.03/2025.27.12.T.19.03', fields: ['Техника фанлари'] },
          { org: 'Энергетика институти', code: 'DSc.05/2025.28.11.T.02.01', fields: ['Техника фанлари'] },
          { org: 'Андижон қишлоқ хўжалиги ва агротехнологиялар институти', code: 'PhD.08/2025.27.12.Qх.03.01', fields: ['Қишлоқ хўжалиги фанлари'] },
          { org: 'Дон ва дуккакли экинлар илмий-тадқиқот институти', code: 'PhD.08/2025.27.12.Qх.04.01', fields: ['Қишлоқ хўжалиги фанлари'] },
          { org: 'Ипакчилик ИТИ', code: 'PhD.08/2025.27.12.Qх.08.01', fields: ['Қишлоқ хўжалиги фанлари'] },
          { org: 'Қорақалпоғистон қишлоқ хўжалиги ва агротехнологиялар институти', code: 'PhD.08/2025.27.12.Qх.10.01', fields: ['Қишлоқ хўжалиги фанлари'] },
          { org: 'Лалмикор деҳқончилик илмий-тадқиқот институти', code: 'PhD.08/2025.27.12.Qх.09.01', fields: ['Қишлоқ хўжалиги фанлари'] },
          { org: 'Пахта селекцияси, уруғчилиги ва етиштириш агротехнологиялари ИТИ', code: 'DSc.08/2025.27.12.Qх.01.01', fields: ['Қишлоқ хўжалиги фанлари'] },
          { org: 'Пахта селекцияси, уруғчилиги ва етиштириш агротехнологиялари ИТИ', code: 'DSc.08/2025.27.12.Qх.01.02', fields: ['Қишлоқ хўжалиги фанлари'] },
          { org: 'Сабзавот, полиз экинлари ва картошкачилик илмий-тадқиқот институти', code: 'PhD.08/2025.27.12.Qх.05.01', fields: ['Қишлоқ хўжалиги фанлари'] },
          { org: 'Самарқанд агроинновациялар ва тадқиқотлар институти', code: 'PhD.08/2025.27.12.Qх.07.01', fields: ['Қишлоқ хўжалиги фанлари'] },
          { org: 'Самарқанд давлат университети', code: 'PhD.03/2025.27.12.Qх.09.02', fields: ['Қишлоқ хўжалиги фанлари'] },
          { org: 'Термиз давлат муҳандислик ва агротехнологиялар университети', code: 'PhD.03/2025.27.12.Qх.14.01', fields: ['Қишлоқ хўжалиги фанлари'] },
          { org: 'Тошкент давлат аграр университети', code: 'DSc.08/2025.27.12.Qх.02.01', fields: ['Қишлоқ хўжалиги фанлари'] },
          { org: 'Тошкент давлат аграр университети', code: 'DSc.08/2025.27.12.Qх.02.02', fields: ['Қишлоқ хўжалиги фанлари'] },
          { org: 'Тошкент давлат аграр университети', code: 'PhD.08/2025.27.12.Qх.02.03', fields: ['Қишлоқ хўжалиги фанлари'] },
          { org: 'Тупроқшунослик ва агрокимёвий тадқиқотлар институти', code: 'DSc.08/2025.27.12.Qх.06.01', fields: ['Қишлоқ хўжалиги фанлари'] },
          { org: 'Гидрометеорология ИТИ', code: 'DSc.18/2025.27.12.Gr.02.01', fields: ['География фанлари'] },
          { org: 'Қорақалпоқ давлат университети', code: 'PhD.03/2025.27.12.Gr.04.11', fields: ['География фанлари'] },
          { org: 'Самарқанд давлат университети', code: 'DSc.03/2025.27.12.Gr.09.11', fields: ['География фанлари'] },
          { org: 'Ўзбекистон миллий университети', code: 'DSc.03/2025.27.12.Gr.01.17', fields: ['География фанлари'] },
          { org: 'Тошкент вакцина ва зардоблар ИТИ', code: 'DSc.06/2025.27.12.Far.24.01', fields: ['Фармацевтика фанлари'] },
          { org: 'Тошкент фармацевтика институти', code: 'DSc.06/2025.27.12.Far.23.01', fields: ['Фармацевтика фанлари'] },
          { org: 'Фармацевтика таълим ва тадқиқот институти', code: 'DSc.06/2025.27.12.Far.25.01', fields: ['Фармацевтика фанлари'] },
          { org: 'Ветеринария илмий-тадқиқот институти', code: 'PhD.08/2025.27.12. V.12.01', fields: ['Ветеринария фанлари'] },
          { org: 'Самарқанд давлат ветеринария медицинаси, чорвачилик ва биотехнологиялар университети', code: 'DSc.08/2025.27.12. V.11.01', fields: ['Ветеринария фанлари'] },
        ],
      },
    ],
  },

  // Manba: https://oak.uz/corruption (eski /corruption manzili shu sahifaga yo'naltiriladi)
  'korrupsiyaga-qarshi-murojaat': {
    section: 'Antikorrupsiya',
    title: 'Xodimlar xatti-harakatiga oid korrupsiyani oldini olish bo‘yicha murojaat',
    heading: 'Korrupsiyaga qarshi kurashish va uning oldini olish borasida Oliy attestatsiya komissiyasi raisining Murojaatnomasi',
    description:
      'Oliy attestatsiya komissiyasi raisining korrupsiyaga qarshi kurashish borasidagi Murojaatnomasi va korrupsiya holatlari bo‘yicha onlayn murojaat yuborish formasi.',
    lead: 'Hurmatli hamkasblar va OAK a’zolari!',
    intro: [
      'Korrupsiya – jamiyat taraqqiyotiga to‘siq bo‘layotgan eng xavfli illat va buning oqibati esa jamiyatning har bir bo‘g‘inida o‘zini namoyon etib turadi. Har bir davlatning eng asosiy dushmani, uning buguni va kelajagiga, taraqqiyotiga bolta uradigan illat bu – korrutsiyadur. Biz uzoq yillar davomida bu muammoni tan olmadik, u haqda yetarlicha gapirmadik, muhokama qilmadik, yo‘liga g‘ov bo‘lmadik. Shu bois korrupsiyaga qarshi kurash dunyo hamjamiyati oldida turgan dolzarb masalalardan biriga aylangan.',
      'Mamlakatimizda korrupsiyaning oldini olish va unga qarshi kurashish, jamiyatning barcha sohalarida korrupsion holatlarni keltirib chiqaruvchi omillarga chek qo‘yishga qaratilgan keng ko‘lamli islohotlar olib borilmoqda. OAK tomonidan ushbu islohotlar doirasida qator chora-tadbirlar amalga oshirilmoqda. Xususan, bu borada korrupsiyaga qarshi kurashish bo‘yicha alohida ishchi guruh tashkil etilib, aniq vazifalar belgilab berildi.',
      'Hurmatli hamkasblar! Prezidentimiz ta’biri bilan aytganda, jamiyatimizning barcha a’zolari “halollik vaksinasi” bilan emlanmas ekan, o‘z oldimizga qo‘ygan yuksak marralarga erisha olmaymiz. Shuning uchun barchamiz adolat tamoyillari asosida halol mehnat qilishimiz zarur va shart. Zero, har birimiz umid bildirgan kelajak davomchilarimiz faqat bizdan va faqat bizning amallarimizdan andoza oladi.',
      'Men mazkur murojaatim bilan Sizlarni oliy malakali ilmiy va ilmiy-pedagog kadrlar attestatsiyasi tizimida korrupsion holatlar kuzatilganda yoki shubha tug‘diruvchi va noqonuniy holatlar yuz berganida aloqa kanallarimiz orqali murojaat qilishga chaqirib qolaman.',
    ],
    blocks: [
      { type: 'corruption', icon: 'alert', title: 'Onlayn murojaat yuborish' },
    ],
  },

  // Manba: https://oak.uz/pages/27327 — asl sahifada jadval yo'q, faqat sarlavha va izoh bor;
  // ma'lumot manbasi interaktiv.oak.uz esa tizimga kirishni talab qiladi
  'himoya-jarayonlari-grafigi-reestri': {
    oakId: 27327,
    section: 'Himoya e’lonlari',
    title: 'Himoya jarayonlari grafigi reestri',
    heading: 'Himoya jarayonlari grafigi reestri (29.12.2025)',
    description:
      'Ilmiy darajalar beruvchi ilmiy kengashlar tomonidan rejalashtirilgan dissertatsiya himoyalari grafigi reestri.',
    blocks: [
      { type: 'status', title: 'Reestr ma’lumotlari hozircha joylashtirilmagan' },
      {
        type: 'note',
        title: 'Izoh',
        text: 'Ma’lumotlar https://interaktiv.oak.uz/ tizimining “Ilmiy darajalar kompleks-tahliliy axborot tizimi”da ilmiy darajalar beruvchi ilmiy kengashlar tomonidan rejalashtirilgan dissertatsiya himoyalari ma’lumotlari asosida taqdim etilmoqda.',
        link: { title: 'interaktiv.oak.uz tizimiga o‘tish', href: 'https://interaktiv.oak.uz/' },
      },
    ],
  },

  ...EXTRA_PAGES,
};

/** Slug bo'yicha sahifa */
export const getPage = (slug) => (Object.hasOwn(PAGES, slug) ? PAGES[slug] : null);

/** Sahifaning ichki manzili: '/faoliyatning-huquqiy-asoslari' */
export const pageHref = (slug) => `/${slug}`;

/** Eski oak.uz raqami bo'yicha slug (masalan 16 -> 'faoliyatning-huquqiy-asoslari') */
export const slugByOakId = (id) =>
  Object.keys(PAGES).find((k) => String(PAGES[k].oakId) === String(id)) ?? null;
