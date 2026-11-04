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
//
// `plain: true` — sahifa umumiy oq kartasiz chiqadi (bloklarning o'zi karta bo'lsa)
// =====================================================================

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
            link: { title: '«OAK Byulleteni»', href: 'https://oak.uz/pages/28' },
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
};

/** Slug bo'yicha sahifa */
export const getPage = (slug) => (Object.hasOwn(PAGES, slug) ? PAGES[slug] : null);

/** Sahifaning ichki manzili: '/faoliyatning-huquqiy-asoslari' */
export const pageHref = (slug) => `/${slug}`;

/** Eski oak.uz raqami bo'yicha slug (masalan 16 -> 'faoliyatning-huquqiy-asoslari') */
export const slugByOakId = (id) =>
  Object.keys(PAGES).find((k) => String(PAGES[k].oakId) === String(id)) ?? null;
