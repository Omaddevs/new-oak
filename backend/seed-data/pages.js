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
    heading: 'Özbekiston Respublikasi Oliy attestatsiya komissiyasi (OAK) töğrisida',
    description:
      'Özbekiston Respublikasi Oliy attestatsiya komissiyasining maqomi, asosiy vazifalari, huquqlari va faoliyatini taşkil etiş tartibi.',
    updated: '29.03.2019',
    image: '/oak-building.webp',
    imageAlt: 'Oliy attestatsiya komissiyasi binosi',
    lead:
      'Özbekiston Respublikasi Oliy attestatsiya komissiyasi (Özbekiston Respublikasi OAK) oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan ötkaziş masalalari böyiça vakolatli davlat organi hisoblanadi.',
    intro: [
      'OAK öz faoliyati töğrisida Özbekiston Respublikasi Vazirlar Mahkamasiga hisobot beradi.',
      'Özbekiston Respublikasi Oliy attestatsiya komissiyasi Özbekiston Respublikasi Prezidentining 1992-yil 31-martdagi PF–371-son Farmoni bilan taşkil etilgan.',
      'Özbekiston Respublikasi Prezidentining 2017 yil 16 fevraldagi PF–4958-son “Oliy öquv yurtidan keyingi ta’lim tizimini yanada takomillaştiriş töğrisida”gi Farmoni OAK faoliyatini samarali taşkil etişda muhim ahamiyat kasb etdi. Özbekiston Respublikasi Prezidentining mazkur Farmoni bilan 2017 yilning 1 iyulidan boşlab oliy öquv yurtidan keyingi ta’lim ikki poğonali tizimi joriy etildi.',
    ],
    facts: [
      { value: '1992', label: 'PF–371-son Farmon bilan taşkil etilgan' },
      { value: '2017', label: 'PF–4958-son Farmon: ikki poğonali tizim' },
      { value: 'PhD · DSc', label: 'Ilmiy darajalar attestatsiyasi' },
    ],
    blocks: [
      {
        type: 'checks',
        icon: 'clipboard',
        title: 'OAKning asosiy vazifalari',
        items: [
          'Oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan ötkaziş sohasida Özbekiston Respublikasi qonunlari, Özbekiston Respublikasi Prezidentining farmonlari, qarorlari va farmoyişlari, Vazirlar Mahkamasining qarorlari va farmoyişlari hamda boşqa normativ-huquqiy hujjatlarning ijrosini taşkil etiş;',
          'oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan ötkaziş sohasida yagona davlat siyosatini amalga oşiriş, uşbu faoliyatni taşkil etiş, nazorat qiliş va muvofiqlaştiriş;',
          'dissertatsiya işlariga hamda falsafa doktori (Doctor of Philosophy, bundan buyon — PhD), fan doktori (Doctor of Sciences, bundan buyon — DSc) ilmiy darajalari va ilmiy unvonlar talabgorlariga talablarning yagonaligini ta’minlaş;',
          'ilmiy va ilmiy-pedagog kadrlarning sifat tarkibini yaxşilaşga, jamiyat va davlat ehtiyojlarini, fan, ta’lim, texnika va texnologiyalarni rivojlantiriş istiqbollarini hisobga olgan holda ilmiy va ilmiy-pedagog kadrlardan foydalaniş samaradorligini oşirişga kömaklaşiş;',
          'ortiqça byurokratik jarayonlarni yöqotişga yönaltirilgan oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan ötkaziş tizimini doimiy ravişda takomillaştiriş;',
          'oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan ötkazişning barça bosqiçlarida OAK faoliyatining oçiqligi va oşkoraligini ta’minlaş;',
          'oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan ötkazişning barça bosqiçlarida xolislikni ta’minlaş;',
          'falsafa doktori (PhD), fan doktori (DSc) ilmiy darajalari va ilmiy unvonlarga qöyiladigan malaka talablarining xalqaro standartlarga muvofiqligini ta’minlaş.',
        ],
      },
      {
        type: 'numbered',
        icon: 'scale',
        title: 'OAKning huquqlari',
        items: [
          'Fanlar akademiyasi, vazirliklar, idoralar va taşkilotlardan öziga yuklangan vazifalarni bajariş uçun zarur bölgan axborot va materiallarni belgilangan tartibda oliş;',
          'oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan ötkaziş masalalari böyiça davlatlararo muzokaralarda iştirok etiş;',
          'ekspert kengaşlarning qarorlari asosida falsafa doktori (PhD) va fan doktori (DSc) ilmiy darajasini beriş böyiça bir martalik ilmiy kengaşlar taşkil etiş va ularning işini nazorat qiliş;',
          'OAK Rayosati majlislarida iş tajribasini örganiş va umumlaştiriş maqsadida ilmiy darajalar beruvçi ilmiy kengaşlar va ekspert kengaşlar raislarining hisobotlarini eşitiş;',
          'dissertatsiya işlarini ilmiy ekspertizadan ötkaziş va ilmiy darajalar beruvçi ilmiy kengaşlar faoliyatini tekşiriş uçun yuqori malakali mutaxassislarni jalb etiş. Ilmiy darajalar beruvçi ilmiy kengaşlar faoliyatini tekşirişda qatnaşiş, opponent va taqrizçi funksiyalarini bajariş davrida jalb etiladigan olimlar va mutaxassislar doimiy iş joylaridagi iş haqi saqlangan holda öz xizmat vazifalarini bajarişdan ozod etiladi;',
          'malaka imtihonlari röyxatini belgilaş va ularning taşkil etilişi va saviyasini nazorat qiliş;',
          'ilmiy darajalar beruvçi ilmiy kengaşlar işlab turgan taşkilotlardan belgilangan tartibda har yilgi hisobotlarni hamda respublikada oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan ötkaziş tizimini takomillaştiriş böyiça takliflarni işlab çiqiş va tadbirlarni amalga oşiriş uçun vazirliklar va idoralardan zarur axborotni oliş;',
          'oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan ötkaziş tizimini takomillaştiriş, dissertatsiya tadqiqotlarining sifati ilmiy va amaliy ahamiyatini oşiriş bilan boğliq muammolarni hal etiş uçun idoralararo kengaşlarni belgilangan tartibda çaqiriş;',
          'öziga yuklangan vazifalar va funksiyalar doirasida xalqaro hamkorlikni amalga oşiriş, oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan ötkaziş masalalari böyiça xalqaro taşkilotlar, kengaşlar, konferensiyalar işida qatnaşiş;',
          'dissertatsiyalarga qöyiladigan talablarga muvofiq fan va iqtisodiyot tarmoqlari uçun ahamiyati yuzasidan qöşimça xulosa oliş maqsadida dissertatsiya işlarini zarur hollarda ilmiy darajalar beruvçi ilmiy kengaşlarga yuboriş;',
          'oliy ta’lim muassasalari yoki ilmiy-tadqiqot muassasalari ilmiy va tegişli kengaşlarining tavsiyalariga binoan oliy malakali ilmiy va ilmiy-pedagog kadrlarni ilmiy darajalar va ilmiy unvonlardan belgilangan tartibda mahrum qiliş yoki ularni tiklaş.',
        ],
        note: [
          'Şuningdek, OAK öz vakolatlari doirasida vazirliklar, davlat qömitalari, idoralar, mahalliy davlat hokimiyati organlari, taşkilotlar, mansabdor şaxslar va fuqarolar uçun majburiy bölgan normativ-huquqiy hujjatlarni belgilangan tartibda qabul qiliş huquqiga ega.',
          'OAK zarur hollarda boşqa vazirliklar, davlat qömitalari va idoralar bilan birgalikda qöşma qarorlar va boşqa hujjatlarni çiqariş huquqiga ega.',
        ],
      },
      {
        type: 'topics',
        icon: 'building',
        title: 'OAK faoliyatini taşkil etiş',
        items: [
          {
            icon: 'gear',
            title: 'OAK apparati',
            text: 'OAKning apparati uning ijro etuvçi organi hisoblanadi, OAK apparatining tuzilmasi va xodimlarining çeklangan soni Özbekiston Respublikasi Vazirlar Mahkamasi tomonidan tasdiqlanadi.',
          },
          {
            icon: 'users',
            title: 'Rayosat',
            text: 'Rayosat OAKning rahbarlik qiluvçi ijro etuvçi organi hisoblanadi. Rayosatning şaxsiy tarkibi Özbekiston Respublikasi Vazirlar Mahkamasi tomonidan tasdiqlanadi. Rayosat işiga OAK raisi rahbarlik qiladi.',
          },
          {
            icon: 'shield',
            title: 'Tartib-qoida komissiyasi',
            text: 'Oliy malakali ilmiy va ilmiy-pedagogik kadrlarni attestatsiyadan ötkazişga taalluqli attestatsiya işlari va boşqa hujjatlar böyiça qabul qilingan qarorlarning normativ-huquqiy hujjatlarga muvofiqligini ta’minlaş maqsadida, şuningdek OAK faoliyatining kollegial qarorni va uning bajarilişi yuzasidan nazoratni talab etadigan joriy masalalarini körib çiqiş va qaror qabul qiliş uçun OAK raisi, boş ilmiy kotib, ilmiy yönalişlar böyiça boş inspektorlar, şuningdek OAK bölimlari boşliqlaridan iborat tarkibda OAKning Tartib-qoida komissiyasi taşkil etiladi.',
          },
          {
            icon: 'award',
            title: 'Ekspert kengaşlari',
            text: 'Taqdim etilgan dissertatsiyalarni ilmiy ekspertizadan ötkaziş, ilmiy darajalar beruvçi ilmiy kengaşlar işini va attestatsiya ötkazişda talablarning yagonaligi ta’minlanişini nazorat qiliş, ilmiy darajalar va ilmiy unvonlar beriş töğrisidagi taqdimnomalarni körib çiqiş, şuningdek OAK Rayosatiga tavsiyalar tayyorlaş uçun fan, texnika, ta’lim va madaniyat sohalaridagi yetakçi olimlar va mutaxassislardan fan yönalişlari böyiça ekspert kengaşlari taşkil etiladi.',
          },
          {
            icon: 'eye',
            title: 'Oçiqlik va oşkoralik',
            text: 'Oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan ötkazişda oçiqlik va oşkoralikni ta’minlaş maqsadida OAK faoliyati masalalari OAK veb-saytida va «OAK Byulleteni» jurnalida yoritiladi.',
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
    heading: 'Özbekiston Respublikasi Oliy attestatsiya komissiyasi apparati tuzilmasi',
    description:
      'Özbekiston Respublikasi Oliy attestatsiya komissiyasi apparatining taşkiliy tuzilmasi: rahbariyat, kotibiyat, bölim va xizmatlar.',
    updated: '29.03.2019',
    facts: [
      { value: '16 nafar', label: 'Boşqaruv xodimlarining umumiy çeklangan soni' },
      { value: '4 nafar', label: 'Xizmat körsatuvçi va texnik xodimlar soni' },
      { value: '6 ta', label: 'Ilmiy yönalişlar böyiça boş inspektorlar' },
    ],
    blocks: [
      {
        type: 'orgchart',
        icon: 'users',
        title: 'Apparat tuzilmasi',
        head: 'Rais',
        advisers: [
          'Raisning ma’naviy-ma’rifiy işlar samaradorligini oşiriş, davlat tili töğrisidagi qonun hujjatlariga rioya etilişini ta’minlaş masalalari böyiça maslahatçisi',
          'OAK raisining matbuot kotibi – axborot siyosati masalalari böyiça maslahatçisi',
        ],
        // chain: true — tugunlar bir-biriga bo'ysunadi (yuqoridan pastga)
        // chain: false — tugunlar bir xil darajada, bevosita raisga bo'ysunadi
        branches: [
          {
            chain: true,
            nodes: [
              { icon: 'chart', title: 'Axborot-tahlil bölimi', staff: 2 },
              { icon: 'book', title: 'OAK Byulleteni', mark: '*', dashed: true },
            ],
          },
          {
            chain: true,
            nodes: [
              { icon: 'award', title: 'Boş ilmiy kotib' },
              {
                icon: 'clipboard',
                title: 'Kotibiyat',
                subtitle: 'Ilmiy yönalişlar böyiça boş inspektorlar:',
                staff: 7,
                list: [
                  { icon: 'atom', text: 'fizika-matematika fanlari' },
                  { icon: 'flask', text: 'kimyo, biologiya va geologiya-mineralogiya fanlari' },
                  { icon: 'gear', text: 'texnika fanlari' },
                  { icon: 'leaf', text: 'qişloq xöjaligi va veterinariya fanlari' },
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
          '* Xöjalik hisobidan faoliyat yuritadi.',
        ],
      },
      {
        type: 'note',
        title: 'Izoh',
        text: 'Oliy attestatsiya komissiyasida hududiy boşqarmalar va idoraviy böysunuvidagi taşkilotlar mavjud emas.',
      },
      {
        type: 'figure',
        icon: 'file',
        title: 'Tuzilmaning asl sxemasi',
        src: '/pages/oak-tuzilmasi.jpg',
        alt: 'Özbekiston Respublikasi Oliy attestatsiya komissiyasi apparati tuzilmasi sxemasi',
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
      'Özbekiston Respublikasi Oliy attestatsiya komissiyasi rahbariyati: OAK raisi, boş ilmiy kotib va matbuot kotibi — aloqa ma’lumotlari, qabul kunlari, biografiya va asosiy vazifalari.',
    updated: '29.03.2019',
    plain: true,
    lead: 'Oliy attestatsiya komissiyasining rahbariyati OAK raisi, boş ilmiy kotib va maslahatçidan iborat.',
    blocks: [
      {
        type: 'leaders',
        title: 'Rahbariyat',
        items: [
          {
            featured: true,
            name: 'Aminova Munira Abdugafurovna',
            position: 'Özbekiston Respublikasi Oliy attestatsiya komissiyasi raisi',
            photo: '/leaders/aminova.jpg',
            phone: '+998 95 193 11 43',
            phoneHref: 'tel:+998951931143',
            email: 'info@oak.uz',
            bio: [
              'Ma’lumoti oliy, siyosiy fanlar doktori.',
              'Toşkent davlat texnika universiteti, Buyuk Britaniyadagi Birmingem universiteti va Brussel Vrije universitetini tamomlagan.',
              'Mehnat faoliyati davomida Özbekiston Moliya vazirligi, Xalqaro Vestminster universiteti, Birlaşgan Millatlar Taşkiloti (New York), Xalqaro ma’muriy fanlar instituti (Brussel), Evropa Ittifoqi dasturlari hamda Belgiya va Niderlandiyaning nufuzli oliy ta’lim muassasalarida rahbarlik, ilmiy-pedagogik va ekspertlik lavozimlarida faoliyat yuritgan, Şuningdek Buyuk Britaniyaning Qirollik qişloq xöjaligi universiteti bilan hamkorlikda Toşkent şahrida taşkil etilgan Xalqaro qişloq xöjaligi universiteti rektori lavozimida faoliyat körsatgan. Özbekiston Respublikasi Taşqi işlar vazirining maslahatçisi sifatida faoliyat yuritmoqda.',
              'Özbekiston Respublikasi Vazirlar Mahkamasining qaroriga muvofiq OAK raisi lavozimiga tayinlangan.',
            ],
            dutiesTitle: 'OAK raisining asosiy vazifalari',
            duties: [
              'Özbekiston Respublikasi Prezidentining hujjatlari va topşiriqlari, Hukumat qarorlari va topşiriqlarini öz muddatida samarali va natijali ijro etilişi hamda jismoniy va yuridik şaxslarning murojaatlarini taaluqliligi böyiça muddatida sifatli körib çiqilişini ta’minlaş;',
              'OAK vakolatiga kiruvçi masalalar böyiça qarorlar qabul qiladi hamda OAKga yuklangan vazifalar va funksiyalarning bajarilişi yuzasidan şaxsan javob beradi;',
              'OAKning ekspert kengaşlari, bölimlari va boşqa bölinmalari faoliyatini yönaltiradi va nazorat qiladi;',
              'oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan ötkaziş masalalari böyiça öz vakolatlari doirasida OAK qarorlarini, ilmiy darajalar beriş töğrisidagi diplomlarni va ilmiy unvonlar beriş töğrisidagi attestatlarni imzolaydi;',
              'OAK apparatining xodimlari bajarişi majburiy bölgan buyruqlar çiqaradi va körsatmalar beradi;',
              'OAK apparati tarkibiy bölinmalari töğrisidagi nizomni belgilangan tartibda tasdiqlaydi;',
              'OAK apparati xodimlarini belgilangan tartibda lavozimga tayinlaydi va lavozimdan ozod qiladi;',
              'zaruriyat bölganda xodimlarning belgilangan umumiy soni va mehnatga haq tölaş fondi doirasida apparat tuzilmasiga özgartirişlar kiritadi, OAK apparatining ştat jadvalini, şuningdek OAK apparati xarajatlar smetasini tasdiqlaydi;',
              'qonun hujjatlariga muvofiq öz vakolatlari doirasida boşqa vakolatlarni amalga oşiradi.',
            ],
          },
          {
            name: 'Şermuxamedov Abdulaziz Adilxakoviç',
            position: 'Özbekiston Respublikasi Oliy attestatsiya komissiyasi boş ilmiy kotibi',
            photo: '/leaders/shermuxamedov.png',
            phone: '+998 95 193 11 43',
            phoneHref: 'tel:+998951931143',
            email: 'info@oak.uz',
            reception: 'Duşanba–juma, 10:00–17:00',
            bio: [
              'Şermuxamedov Abdulaziz Adilxakoviç – 1964 yilda Toşkent şahrida töğilgan. Ma’lumoti oliy, texnika fanlari doktori, professor.',
              '1986 yilda Toşkent davlat unversitetini tamomlagan.',
              'Mehnat faoliyatini 1986 yilda Özbekiston Respublikasi Fanlar akademiyasi Örozboev nomidagi Mexanika va inşootlar seysmik mustahkamligi instituti laboranti lavozimida boşlagan. Keyinçalik uşbu taşkilotda katta muhandis lavozimida işlagan.',
              '1988-2002 yillarda Özbekiston Respublikasi Fanlar akademiyasi Örozboev nomidagi mexanika va inşootlar seysmik mustahkamligi instituti aspiranti, kiçik ilmiy xodimi, ilmiy xodimi, katta ilmiy xodimi, doktoranti, yetakçi ilmiy xodimi, laboratoriya mudiri vazifasini vaqtinçalik bajaruvçisi, 2002-2005 yillarda Özbekiston Respublikasi Fanlar akademiyasining fizika-matematika va texnika fanlari böyiça vise-prezidenti xizmati rahbari, 2005-2008 yillarda Toşkent avtomobil - yöllar institutining ilmiy işlar böyiça prorektori, 2008-2018 yillarda Toşkent avtomobil - yöllar institutida kafedra mudiri lavozimlarida faoliyat körsatgan.',
              'Özbekiston Respublikasi Vazirlar Mahkamasining 2018 yil 7 fevraldagi 80-sonli qaroriga muvofiq OAK boş ilmiy kotibi lavozimiga tayinlangan.',
            ],
            dutiesTitle: 'OAK boş ilmiy kotibining asosiy vazifalari',
            duties: [
              'Özbekiston Respublikasi Prezidentining hujjatlari va topşiriqlari, Hukumat qarorlari va topşiriqlarini öz muddatida samarali va natijali ijro etilişi hamda jismoniy va yuridik şaxslarning murojaatlarini taaluqliligi böyiça muddatida sifatli körib çiqilişini ta’minlaş;',
              'himoya qilingan dissertatsiyalarning Özbekiston Respublikasi OAK talablariga muvofiqligi yuzasidan javob beradi va ilmiy yönalişlar böyiça boş inspektorlar kiradigan Kotibiyat faoliyatiga rahbarlik qiladi;',
              'falsafa doktori (PhD) va fan doktori (DSc) ilmiy darajalarini beriş böyiça OAKga taqdim etilgan attestatsiya işi (hujjatlari), dissertatsiya va uning avtoreferati, ilmiy kengaş qoşidagi ilmiy seminar bayonnomasi, rasmiy opponentlar taqrizlari, boş inspektorlar tomonidan berilgan me’yoriy-texnik ekspertiza natijasi hamda doktorlik dissertatsiyasiga berilgan ekspert xulosasi va ekspert kengaşi qarorining OAK talablariga muvofiqligini körib çiqadi;',
              'boş inspektorlar faoliyatini taşkil etadi va nazorat qiladi. Ekspert kengaşlari majlislari jadvalini tuzişni taşkil etadi va tasdiqlaydi. Ekspert kengaşlari qarorlari, xulosalari va takliflarining OAK talablariga muvofiqligini körib çiqadi va hujjatlarning muddatida sifatli tayyorlaşni, şuningdek, Tartib-qoida komissiyasiga kiritiladigan hujjatlarni nazorat qiladi;',
              'ilmiy unvonlar beriş böyiça taqdim etilgan attestatsiya işlari, ular ekspertizasi böyiça berilgan xulosa va ekspert kengaşlari tavsiyalarining OAK talablariga muvofiqligini körib çiqadi;',
              'normativ-huquqiy hujjatlarni takomillaştiriş va yangi tahririni tayyorlaş hamda tasdiqlaşga taqdim etiş işlarini taşkil etadi. Ixtisosliklar pasportining yangi tahririni tayyorlaş, ularga tegişli özgartiriş va qöşimçalar kiritiş işlarini taşkil etadi.',
            ],
          },
          {
            name: 'Jovliev Baxodir Xasanoviç',
            position: 'Özbekiston Respublikasi Oliy attestatsiya komissiyasining axborot xizmati rahbari – raisining matbuot kotibi',
            photo: '/leaders/jovliev.jpg',
            phone: '+998 71 233 78 05',
            phoneHref: 'tel:+998712337805',
            email: 'info@oak.uz',
            reception: 'Seşanba va juma, 10:00–17:00',
            bio: [
              'Jovliev Baxodir Xasanoviç – 1978 yilda Qaşqadaryo viloyati, Nişon tumanida tuğilgan. Ma’lumoti oliy, filologiya fanlari böyiça (PhD) falsafa doktori. 2001 yilda Özbekiston Milliy universitetini tamomlagan.',
              'Mehnat faoliyatini Qaşqadaryo viloyatining Nişon tumanidagi 1-maktabda ona tili va adabiyot fani öqituvçisi, yoşlar yetakçisi sifatida boşlagan. 2000-2001 yillarda Nişon tumani hokimligining «Nişon tongi» gazetasida muxbir sifatida ijodiy faoliyat bilan davom ettirgan. 2001 - 2012 yillarda Özbekiston Respublikasi Xalq ta’limi vazirligining «Ma’rifat» gazetasida muxbir, bölim muharriri, mas’ul kotib, boş muharrir örinbosari, boş muharrir vazifasini bajaruvçi lavozimlarida işladi. 2012 - 2024 yillarda Özbekiston Respublikasi Maktabgaça va maktab ta’limi vazirligining “Til va adabiyot ta’limi” – “Prepodavanie yazika i literaturi” – “Language and literature teaching” ilmiy-metodik jurnali boş muharriri lavozimida faoliyat körsatgan.',
              'Özbekiston Respublikasi Prezidenti Administratsiyasi huzuridagi Axborot va ommaviy kommunikatsiyalar agentligining 2024 yil 19 yanvardagi tavsiya xatiga muvofiq Oliy attestatsiya komissiyasining axborot xizmati rahbari – raisining matbuot kotibi lavozimiga tayinlangan.',
            ],
            dutiesTitle: 'Matbuot kotibining asosiy vazifalari',
            duties: [
              'OAK faoliyati haqida ommaviy axborot vositalari, ijtimoiy tarmoqlar, davlat organlari va taşkilotlarining rasmiy veb-saytlari, şuningdek, boşqa axborot resurslari orqali, jumladan, matbuot anjumanlari, brifinglar, mediaturlar taşkil etiş yöli bilan aholiga muntazam, töliq va tezkor ravişda axborot taqdim etib boriş;',
              'OAKda mamlakatimizning ijtimoiy-siyosiy va sotsial-iqtisodiy taraqqiyoti jarayoni haqida axborot beriş va yoritiş böyiça çora-tadbirlar işlab çiqiş va amalga oşiriş;',
              'OAKning ijobiy imijini şakllantiriş va ilgari suriş, ijtimoiy sörovlar ötkaziş va boşqa şakllarda jamoatçilik fikrini örganiş;',
              'axborot siyosati sohasida zimmasiga yuklangan vazifalarni amalga oşirişda Özbekiston Respublikasi Prezidenti Administratsiyasi huzuridagi Axborot va ommaviy kommunikatsiyalar agentligi (keyingi örinlarda — Agentlik) bilan samarali amaliy hamkorlikni yölga qöyiş;',
              'ommaviy axborot vositalari bilan samarali hamkorlik qiliş, axborot xizmatlari bilan doimiy işlovçi jurnalistlar va blogerlar doirasida tezkor ma’lumotlarni tarqatiş, şuningdek, normativ-huquqiy hujjatlar loyihalarini muhokama qilişda keng aholi qatlamlarining iştirokini ta’minlaş maqsadida ekspertlar guruhini şakllantiriş;',
              'muntazam ravişda ommaviy axborot vositalarida davlat OAK rahbarlarining çiqişlarini taşkil etiş;',
              'barça ilmiy yönalişlar böyiça boş inspektorlar bilan birgalikda ilmiy darajalar beruvçi ilmiy kengaşlar, oliy ta’lim va ilmiy taşkilotlar kengaşlarining oliy malakali ilmiy va ilmiy-pedagog kadrlar tayyorlaşga oid faoliyatlarini ilmiy ekspertiza natijalari töğrisidagi ma’lumotlarni OAV hamda ijtimoiy tarmoqlarda olib boriş;',
              'axborot makoni monitoringini olib boriş va tahlil qiliş, tanqidiy va keng muhokama qilinayotgan axborot xurujlariga tezkor munosabat bildiriş, ommaviy axborot vositalari va Internet tarmoğida tegişli davlat organlari va taşkilotlari faoliyatiga aloqador axborotni tarqatiş böyiça işlarni taşkil qiliş;',
              'davlat organlari va taşkilotlari bilan birgalikda mahalliy va xorijiy ommaviy axborot vositalari orqali tarqatiş uçun xabar, ma’lumot, şarh va boşqa axborot-tahliliy materiallar tayyorlaş;',
              'OAK faoliyati töğrisida jamoatçilik fikrini, milliy va xorijiy ommaviy axborot vositalarining pozisiyasini örganiş, dolzarb takliflar işlab çiqiş va ular töğrisida davlat organlari va taşkilotlari rahbariyatiga axborot berib boriş;',
              'OAK faoliyatini xorijiy ommaviy axborot vositalarida sifatli yoritiş maqsadida vakolatli vazirliklar va idoralar orqali Özbekiston Respublikasining xorijdagi diplomatik vakolatxonalarini, şuningdek, xorijiy mamlakatlarning Özbekistondagi diplomatik vakolatxonalarini axborot materiallari (bosma mahsulotlar, foto-, audio-, video materiallar va h.k.) bilan ta’minlaş;',
              'OAK vakolatiga kiruvçi normativ-huquqiy hujjatlarning loyihalari hamda ularning tasdiqlangan matnlarini belgilangan tartibda öz rasmiy veb-saytlarida joylaştiriş;',
              'OAK faoliyatiga aloqador matnli, foto-, audio- va video materiallardan iborat ma’lumotlar bazasini şakllantiriş va yangilab boriş.',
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
      'Oliy attestatsiya komissiyasining tarkibiy tuzilmalari: Kotibiyat, Axborot-tahlil bölimi, yuriskonsult va buxgalteriya — xodimlar va asosiy vazifalar.',
    updated: '29.03.2019',
    lead: 'OAK quyidagi tarkibiy tuzilmalardan iborat: Kotibiyat, Axborot-tahlil bölimi, Buxgalteriya, yuridik maslahatçi.',
    facts: [
      { value: '3 ta', label: 'Tarkibiy tuzilma' },
      { value: '6 nafar', label: 'Ilmiy yönalişlar böyiça boş inspektorlar' },
      { value: '11 nafar', label: 'Tuzilmalar xodimlari' },
    ],
    blocks: [
      {
        type: 'unitnav',
        title: 'Tuzilmalar',
        items: [
          { id: 'kotibiyat', icon: 'clipboard', title: 'Kotibiyat' },
          { id: 'axborot-tahlil', icon: 'chart', title: 'Axborot-tahlil bölimi' },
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
            name: 'Xujakulov Axtam Pardaboeviç',
            role: 'Kimyo, biologiya va geologiya-minerologiya fanlari böyiça boş inspektor',
            degree: 'b.f.n., katta ilmiy xodim',
            photo: '/staff/xujakulov.jpg',
            bio: [
              '1975 yilda Samarqand viloyatida tuğilgan.',
              'Guliston davlat universitetini 1998 yilda kimyo mutaxassisligi böyiça tugatgan.',
              '1998-2013 yillarda Bioorganik kimyo va Mikrobiologiya institutlarida turli lavozimlarda faoliyat körsatgan.',
              '2013 yildan boşlab OAK Kotibiyatida boş inspektor lavozimida faoliyat olib bormoqda.',
            ],
          },
          {
            name: 'Zufarov Aziz Alimdjanoviç',
            role: 'Tibbiyot fanlari böyiça boş inspektor',
            degree: 'tib.f.d.',
            photo: '/staff/zufarov.png',
            bio: [
              '1971 yilda Toşkent şahrida tuğilgan.',
              'Toşkent pediatriya tibbiyot institutini 1994 yilda pediatriya işi mutaxassisligi böyiça tugatgan.',
              '1994-2013 yillarda Toşkent pediatriya tibbiyot institutida turli lavozimlarda faoliyat körsatgan.',
              '2013 yildan boşlab OAK Kotibiyatida boş inspektor lavozimida faoliyat olib bormoqda.',
            ],
          },
          {
            name: 'Mamatmusaev Toxir Şayduloviç',
            role: 'Ijtimoiy-gumanitar fanlar böyiça boş inspektor',
            degree: 'arxitektura fanlari doktori (DSc)',
            photo: '/staff/mamatmusaev.jpg',
            bio: [
              '1982 yilda Surxondaryo viloyatida tuğilgan.',
              '2006 yilda Toşkent arxitektura-quriliş institutini tamomlagan.',
              '2006-2020 yillarda Toşkent arxitektura-quriliş institutida faoliyat körsatgan.',
              '2021 yildan boşlab OAK Kotibiyatida boş inspektor lavozimida faoliyat olib bormoqda.',
            ],
          },
          {
            name: 'Yuldoşev Yusuf Şerlieviç',
            role: 'Fizika-matematika va texnika fanlari böyiça boş inspektor',
            degree: 'texnika fanlari böyiça PhD',
            photo: '/staff/yuldoshev.jpg',
            bio: [
              '1986 yilda Qaşqadaryo viloyatida tuğilgan.',
              '2012 yilda Özbekiston milliy universitetini tamomlagan.',
              '2013-2020 yillarda Muhammad al-Xorazmiy nomidagi Toşkent axborot texnologiyalari universiteti huzuridagi axborot – kommunikatsion texnologiyalari ilmiy – innovatsion markazida fa’oliyat körsatgan.',
              '2021 yildan boşlab OAK Kotibiyatida boş inspektor lavozimida faoliyat olib bormoqda.',
            ],
          },
          {
            name: 'Inoyatova Yulduz Abduvaxabovna',
            role: 'Boş inspektor',
            degree: 'Tibbiyot fanlari nomzodi',
            photo: '/staff/inoyatova.jpg',
            bio: [
              '1974 yili Toşkent şaxrida tuğilgan. Ikkinçi Toşkent davlat tibbiyot institutini 1998 yilda tibbiy-profilaktika işi mutaxassisligi böyiça tugatgan. 1998-2005 yildarda Ikkinçi Toşkent davlat tibbiyot institutida faoliyat körsatgan. 2005 yildan boşlab OAKda faoliyat körsatadi.',
            ],
          },
          {
            name: 'Abduraxmanov Ubaydulla Zulfiqoroviç',
            role: 'Qişloq xöjaligi va veterinariya fanlari böyiça boş inspektor',
            degree: 'Qişloq xöjaligi fanlari doktori (DSc), katta ilmiy xodim',
            photo: '/staff/abduraxmanov.jpg',
            bio: [
              '1984 yilda Surxondaryo viloyatida tuğilgan.',
              '2009 yilda Toşkent davlat agrar universitetini tamomlagan.',
              '2010-2014 yillarda Özbekiston paxtaçilik ilmiy-tadqiqot instituti, 2014-2023 yillarda Paxta seleksiyasi, uruğçiligi va etiştiriş agrotexnologiyalari ilmiy-tadqiqot institutida faoliyat körsatgan.',
              '2020 yildan boşlab OAKda faoliyat körsatadi.',
            ],
          },
        ],
        dutiesTitle: 'Kotibiyatning asosiy vazifalari',
        duties: [
          'Özbekiston Respublikasi Prezidentining hujjatlari va topşiriqlari, Hukumat qarorlari va topşiriqlarini öz muddatida samarali va natijali ijro etilişi hamda jismoniy va yuridik şaxslarning murojaatlarini taaluqliligi böyiça muddatida sifatli körib çiqilişini ta’minlaş;',
          'faoliyat yönalişi böyiça himoya qilingan falsafa doktori (PhD) va fan doktori (DSc) dissertatsiyalarining Özbekiston Respublikasi OAK talablariga muvofiqligi yuzasidan şaxsan javob beradi va OAK Rayosati majlisida belgilangan tartibda hisobot beradi;',
          'yuqori taşkilotlar qaror va topşiriqlari hamda tegişli hisobotlarni öz yönalişida muddatida sifatli ijrosini ta’minlaydi;',
          'mas’ul bölgan ekspert kengaşlari işini taşkil etadi;',
          'hujjatlar, qarorlar, buyruqlar, şuningdek, hisobotlar, statistik şakllar, tahliliy materiallar, elektron bazalar, xatlar, fuqarolar murojaatlariga javoblar va boşqalarni öz vaqtida sifatli tayyorlaydi;',
          'AKTdan samarali foydalanadi va axborot xavfsizligini ta’minlaydi;',
          'dissertatsiyalar himoyalari töğrisidagi ma’lumotlarni OAK veb-sayti va «OAK Byulleteni» jurnalida çop etiş uçun taqdim etilgan hujjatlarni me’yoriy-texnik ekspertizadan ötkazadi va tegişli hujjatlarni OAK Tartib-qoida komissiyasiga muhokamaga va veb-saytga joylaştirişga taqdim etadi;',
          'ilmiy darajalar va ilmiy unvonlar böyiça attestatsiya işlarini me’yoriy-texnik ekspertizadan ötkazadi, ularga xulosa beradi hamda OAK Tartib-qoida komissiyasiga muhokamaga taqdim etadi;',
          'ilmiy darajalar beruvçi ilmiy kengaşlar, ular qoşidagi ilmiy seminarlar va OTM/ITMlari kengaşlari faoliyatini örganişni taşkil etadi va örganiş natijalari böyiça tegişli materiallarni tayyorlanişini ta’minlaydi;',
          'ilmiy darajalar beruvçi ilmiy kengaş (bir martalik ilmiy kengaş)larni tuziş va ular faoliyati bilan boğliq masalalarni körib çiqişni taşkil etadi.',
        ],
      },
      {
        type: 'unit',
        id: 'axborot-tahlil',
        icon: 'chart',
        title: 'OAK Axborot-tahlil bölimi',
        staff: [
          {
            name: 'Mahmanov Orif Qudratoviç',
            role: 'Bölim boşliği',
            degree: 'texnika fanlari doktori (DSc), dotsent',
            photo: '/staff/mahmanov.jpg',
            bio: [
              '1988 yilda Qaşqadaryo viloyatida tuğilgan.',
              '2013 yilda Toşkent axborot texnologiyalari universitetini tamomlagan.',
              '2013-2014 yillarda Toşkent axborot texnologiyalari universiteti huzuridagi Dasturiy mahsulotlar va apparat-dasturiy majmualar yaratiş markazida, 2013-2014 yillarda "OAK AKT joriy etiş va rivojlantiriş markazi"da faoliyat körsatgan.',
              '2024 yildan boşlab OAKda bölim boşliği lavozimida faoliyat olib bormoqda.',
            ],
          },
          {
            name: 'Zulunov Satvoldi Mamatoviç',
            role: 'Boş mutaxassis',
            degree: 'Fizika-matematika fanlari nomzodi, katta ilmiy xodim',
            photo: '/staff/zulunov.jpg',
            bio: [
              '1949 yida Andijon viloyatida tuğilgan. Toşkent davlat universitetini 1971 yilda matematika mutaxassisligi böyiça tugatgan. 1971-1993 yildarda Rossiya FA Sibir bölimida, Özbekiston Respublikasi FA Matematika institutida turli lavozimlarda faoliyat körsatgan. 1993 yildan boşlab OAKda faoliyat körsatadi.',
            ],
          },
        ],
        dutiesTitle: 'OAK Axborot-tahlil bölimining asosiy vazifalari',
        duties: [
          'Özbekiston Respublikasi Prezidentining hujjatlari va topşiriqlari, Hukumat qarorlari va topşiriqlarini öz muddatida samarali va natijali ijro etilişi hamda jismoniy va yuridik şaxslarning murojaatlarini taaluqliligi böyiça muddatida sifatli körib çiqilişini ta’minlaş;',
          'OAK bölinmalaridan tegişli ma’lumotlarni yiğiş, umumlaştiriş asosida çorak va yillik hisobotlarni tayyorlaş va yuqori taşkilotlarga taqdim etiş;',
          'OAK veb-sayti va Yagona interaktiv davlat xizmatlari portali orqali interaktiv davlat xizmatlarini körsatiş işlarini taşkil etiş;',
          'axborot-kommunikatsiya texnologiyalari yönalişidagi nis.egov.uz tizimi savolnomasini muddatida, sifatli va ob’ektiv ma’lumotlar bilan töldirib boriş;',
          'mas’ul xodimlar bilan birgalikda OAK veb-sayti, axborot tizimlar va elektron hujjat aylaniş tizimlarining tegişli ravişda işlaşini ta’minlaş;',
          'oliy malakali ilmiy va ilmiy-pedagog kadrlar attestatsiyasi böyiça ma’lumotlar bazasini yuritiş va yangilab oriş, OAK tegişli bölinmalari bilan birgalikda oylik hisobot ma’lumotlari va statistik axborotlarni tayyorlaş.',
        ],
      },
      {
        type: 'unit',
        id: 'yuriskonsult',
        icon: 'scale',
        title: 'Yuriskonsult',
        staff: [
          {
            name: 'Masaidova Marğuba Muratovna',
            role: 'Yuriskonsult',
            degree: '1-darajali yurist',
            photo: '/staff/masaidova.jpg',
            bio: [
              '1979 yilda Qirğiziston Respublikasi, Öş şahrida tuğilgan.',
              'Toşkent davlat yuridik isntitutini 2008 yilda tugatgan.',
              '2010 yili 2- Toşkent yuridik kolleji mahsus fanlar kafedrasi öqituvçisi lavozimida faoliyat qörsatgan. 2010 yildan Özbekiston Respublikasi Oliy attestatsiya kommissiyasi yuridik maslahatçisi lavozimida faoliyat olib bormoqda.',
            ],
          },
        ],
        dutiesTitle: 'Yuridik maslahatçining asosiy vazifalari',
        duties: [
          'Özbekiston Respublikasi Prezidentining hujjatlari va topşiriqlari, Hukumat qarorlari va topşiriqlarini öz muddatida samarali va natijali ijro etilişi hamda jismoniy va yuridik şaxslarning murojaatlarini taaluqliligi böyiça muddatida sifatli körib çiqilişini ta’minlaş;',
          'OAKning huquqni qöllaş faoliyatida qonun ustuvorligi va qonuniylikni ta’minlaşni taşkil etiş;',
          'OAK tomonidan işlab çiqilayotgan (qabul qilinayotgan) normativ-huquqiy va boşqa hujjatlar loyihalarining qonunçilikka muvofiqligi ustidan nazoratni olib boriş;',
          'OAKning qonun ijodkorligi faoliyatida iştirok etiş, qonunçilikni takomillaştiriş yuzasidan takliflarni tayyorlaş masalalarida tuzilmalar işini muvofiqlaştiriş;',
          'OAK xodimlarining huquqiy madaniyati va huquqiy savodxonligini oşiriş, ularga qabul qilinayotgan normativ-huquqiy hujjatlarning mazmun va ahamiyatini, şu jumladan zamonaviy axborot-kommunikatsiya texnologiyalari orqali yetkazişda iştirok etiş;',
          'şartnomaviy-huquqiy va talabnoma-da’vo işlarini yuritiş, davlat organi va taşkilotining mulkiy va boşqa manfaatlarini işonçli himoya qilinişini ta’minlaş.',
        ],
      },
      {
        type: 'unit',
        id: 'buxgalteriya',
        icon: 'database',
        title: 'Buxgalteriya',
        staff: [
          {
            name: 'Isroilov Zoxid Barotoviç',
            role: 'Boş xisobçi',
            photo: '/staff/isroilov.jpg',
            phone: '(71) 233-11-43',
            phoneHref: 'tel:+998712331143',
            email: 'vakglbux@oak.uz',
            bio: [
              '1983 yilda Jizzax viloyati Baxmal tumanida tuğilgan. Toşkent davlat agrar universitetini 2004 yilda tugatgan.',
              '2005-2010 yillarda Xalq ta’limi vazirligida va vazirlik tasarrufidagi taşkilotlarda hisobçi va boş hisobçi, 2011-2012 yillarda Markaziy davlat arxivida boş hisobçi lavozimida lavozimida faoliyat qörsatgan. 2012 yildan Özbekiston Respublikasi Oliy attestatsiya kommissiyasi boş hisobçi lavozimida faoliyat olib bormoqda.',
            ],
          },
          {
            name: 'Ponomaryova Svetlana Valer’evna',
            role: '1-toifali hisobçi',
            photo: '/staff/ponomaryova.jpg',
            phone: '(71) 233-11-43',
            phoneHref: 'tel:+998712331143',
            email: 'ponomareva.s@oak.uz',
            bio: [
              '1973 yilda Toşkent şahrida tuğilgan. 2008 yilda Toşkent temir yöl transporti kasb-hunar kollejini tugatgan. 2010 yildan Özbekiston Respublikasi Oliy attestatsiya kommissiyasi 1-toifali hisobçisi vazifasida faoliyat olib bormoqda.',
            ],
          },
        ],
        dutiesTitle: 'Buxgalteriyaning asosiy vazifalari',
        duties: [
          'Buxgalteriya hisobi töğrisidagi Özbekiston Respublikasi Qonuni va tegişli normativ-huquqiy hujjatlarga muvofiq holda buxgalteriya işini taşkil etiş;',
          'byudjet va byudjetdan taşqari mablağlarining maqsadli va samarali işlatilişini ta’minlaydi hamda ularning hisob-kitobini olib boriş;',
          'soliq inspeksiyasi, statistika boşqarmasi, bank va nafaqalar jamğarmasiga hisobotlar tayyorlaş va topşiriş;',
          'debitorlik va kreditorlikni doimiy ravişda nazorat qilib boradi; doimiy ravişda kassa inventarizatsiyasini ötkazadi; davlat xaridlari böyiça elektron savdolarni taşkil etiş;',
          'OAK iş haqi va boşqa tölovlar töğrisidagi hisob-kitoblarni yuritiş;',
          'bank va Ğaznaçilik uçun tölov topşiriqnomalarini tayyorlaş;',
          'kassa va haqiqiy xarajatlar hisobotini yuritiş;',
          'mulk hisob-kitobini olib boradi va buxgalteriya hisobi va hisobotini olib boriş;',
          'ğaznaçilikda röyxatdan ötkaziş uçun şartnomalarni tayyorlaş.',
        ],
      },
    ],
  },

  // Manba: https://oak.uz/pages/110 (namuna: oak.uz/userfiles/files/obyektivka-namuna.docx)
  'bosh-ish-orinlari': {
    oakId: 110,
    section: 'Oliy attestatsiya komissiyasi',
    title: 'Böş iş örinlari',
    description:
      'Özbekiston Respublikasi Oliy attestatsiya komissiyasidagi böş iş örinlari, nomzodlarga qöyiladigan talablar va ob’ektiv-ma’lumotnoma yuboriş tartibi.',
    updated: '01.03.2024',
    blocks: [
      {
        type: 'status',
        title: 'Ayni paytda böş iş joyi yöq',
      },
      {
        type: 'reqs',
        icon: 'clipboard',
        title: 'Özbekiston Respublikasi Oliy attestatsiya komissiyasida böş örinlarga qöyiladigan talablar',
        items: [
          {
            icon: 'award',
            label: 'Iş tajribasi',
            value: 'Oliy malakali ilmiy va ilmiy-pedagog kadrlar davlat attestatsiyasi sohasida iş tajribasiga ega bölişi kerak.',
            wide: true,
          },
          { icon: 'cap', label: 'Ma’lumoti', value: 'oliy' },
          { icon: 'users', label: 'Jinsi', value: 'farqi yöq' },
          { icon: 'clock', label: 'Yoşi', value: '50 gaça' },
          { icon: 'heart', label: 'Imkoniyati çeklanganligi', value: 'farqi yöq' },
          { icon: 'building', label: 'Oilaviy şaroiti', value: 'farqi yöq' },
          { icon: 'globe', label: 'Tillarni bilişi', value: 'özbek, rus va imkon qadar ingliz tillari' },
        ],
        note: 'Ilmiy darajaga egaligi qöllab-quvvatlanadi.',
      },
      {
        type: 'apply',
        icon: 'send',
        title: 'Hujjat topşiriş tartibi',
        steps: [
          {
            icon: 'download',
            title: 'Namunani yuklab oling',
            text: 'Ob’ektiv-ma’lumotnoma talablari',
            link: { title: 'obyektivka-namuna.docx', meta: '58,47 Kb', href: '/files/obyektivka-namuna.docx', download: true },
          },
          {
            icon: 'mail',
            title: 'Elektron poçtaga yuboring',
            text: 'Ob’ektiv-ma’lumotnoma info@oak.uz elektron poçtasiga yuborilişi kerak.',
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
      'Yagona interaktiv davlat xizmatlari portali (YaIDXP), mobil ilova, Mobile-ID tizimi, kompozit va ijtimoiy himoya xizmatlari böyiça raqamli hukumat körsatkiçlari.',
    updated: '30.10.2025',
    lead:
      'Yagona interaktiv davlat xizmatlari portali (YaIDXP) orqali 347 turdagi xizmat onlayn şaklda körsatilişi yölga qöyilgan (ötgan yil şu davriga nisbatan ösiş 135 foiz).',
    facts: [
      { value: '347 tur', label: 'YaIDXP orqali onlayn körsatiladigan xizmatlar' },
      { value: '3 mln+', label: 'Portalda röyxatdan ötgan foydalanuvçilar' },
      { value: '9.5 mln', label: 'Yil boşidan xizmatlardan foydalaniş soni' },
    ],
    blocks: [
      {
        type: 'topics',
        icon: 'laptop',
        title: 'Yagona portal va xizmat körsatiş kanallari',
        items: [
          {
            icon: 'globe',
            title: 'Yagona interaktiv davlat xizmatlari portali',
            metric: '370 taga',
            text: [
              'Hisobot davrida 47 ta xizmat joriy qilingan bölsa, yil yakuniga qadar Yagona portaldagi xizmatlar soni 370 taga yetkaziladi. Joriy qilinayotgan barça elektron davlat xizmatlarining tölov jarayonlari Yagona billing tizimiga ulanadi.',
              'Bugungi kunda mazkur portalda röyxatdan ötgan foydalanuvçilar soni 3 milliondan ortgan. Şuningdek, foydalanuvçilar tomonidan portal xizmatlaridan yil boşidan jami 9.5 mln. marotaba foydalanilgan (ötgan yil şu davriga nisbatan ösiş 160 foiz).',
            ],
          },
          {
            icon: 'mobile',
            title: 'Mobil ilova',
            metric: '155 ta',
            text: 'Şu bilan birga, Yagona portalning mobil ilovasida 155 ta (ösiş 375 foiz) elektron davlat xizmatlari aholi va yuridik şaxslarga taqdim etilmoqda.',
          },
          {
            icon: 'mail',
            title: 'Poçta aloqasi ob’ektlari',
            metric: '1037 ta',
            text: 'Aholi va tadbirkorlarga davlat xizmatlarini körsatişda qulayliklar yaratiş maqsadida, hududlarda 1037 ta poçta aloqasi ob’ektlarida YaIDXP platformasidan foydalangan holda 60 turdagi davlat xizmatlarini taqdim etiş yölga qöyilgan.',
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
              'Şuningdek, Davlat xizmatlaridan foydalaniş uçun şaxsni identifikatsiyalaşning mavjud tizim va vositalariga qöşimça ravişda jismoniy şaxsni identifikatsiyalaşning Mobile-ID tizimi joriy etildi.',
              'Mobile-ID tizimi yordamida Yagona portaldagi 61 turdagi elektron davlat xizmatlaridan foydalaniş jarayonida majburiy tartibda Elektron raqamli imzo bilan tasdiqlaş amaliyotidan voz keçiladi.',
              'Mobile-ID tizimida qisqa davrda 30 mingdan ortiq foydalanuvçilar röyxatdan ötdi.',
            ],
          },
          {
            icon: 'file',
            title: 'Elektron tibbiy ma’lumotnoma',
            metric: 'QR-kod',
            text: '2022 yil 1 apreldan Toşkent şahrida, 2022 yil 1 iyuldan esa butun respublika hududida tibbiyot muassasalari tomonidan ölim haqida tibbiy guvohnoma beriş tartibi bekor qilinib, faqat elektron tizim orqali ölim haqida tibbiy ma’lumotnoma şakllantiriş tartibi joriy etildi hamda ölim holati fuqarolik holati dalolatnomalarini yoziş organlarida qayd qilinganligi haqida tibbiyot muassasalari tomonidan berilgan QR-kod (matrik ştrixli kod) tasviri tuşirilgan ma’lumotnoma ölim haqidagi gerbli guvohnomaga tenglaştiriladi hamda davlat organlari va taşkilotlar tomonidan qabul qilişni rad etiş qat’iyan taqiqlandi.',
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
              'Bugungi kunda 19 turdagi davlat xizmatlari kompleks birlaştirilişi natijasida 6 turdagi kompozit şakldagi xizmatlarni körsatiş yölga qöyildi.',
              'Masalan, tuğilganlikni qayd etiş bilan boğliq kompleks davlat xizmatidan foydalaniş natijasida kompozit şaklda bir vaqtning özida bitta sörov orqali tuğilganlikni qayd etiş, oilaviy poliklinikaga hisobga qöyiş, bir martalik nafaqa pulini oliş, ota-onaning doimiy röyxatda turgan manzili böyiça röyxatga qöyiş, bolani boğçaga navbatga qöyiş xizmatlaridan foydalaniş mumkin.',
            ],
          },
          {
            icon: 'heart',
            title: 'Ijtimoiy himoya xizmatlari',
            metric: '200 ming+',
            text: 'Ijtimoiy himoya yagona reestriga kiriş uçun ariza beriş, pensiya haqida ma’lumot, nafaqa tayinlaş uçun ariza beriş va boşqa xizmatlar işga tuşirildi. Uşbu xizmatlardan 2022 yil davomida 200 ming marotabadan köp foydalanilgan bölib, foydalanuvçilarning ortiqça harajatlari va vaqti iqtisod qilingan.',
          },
          {
            icon: 'award',
            title: 'Nafaqa tayinlaş uçun ariza beriş',
            metric: '164 ming+',
            text: 'Yagona interaktiv davlat xizmatlari portalida Nafaqa tayinlaş uçun ariza beriş xizmati orqali pensiya yoşiga etgan biroq etarli iş stajiga ega bölmagan şaxslar, yoşidan qat’i nazar iş stajiga ega bölmagan I va II guruh nogironligi bölgan şaxslar va nogironligi bölgan bolaga qaragan onalarga yoşga doir nafaqalarni oliş uçun ariza beriş imkoniyati yaratildi. Bugungi kunga qadar mazkur xizmat orqali 164 mingdan ortiq nafaqalar tayinlangan.',
          },
        ],
      },
      {
        type: 'note',
        title: 'Natija',
        text: 'Bugungi kunda çora-tadbirlar dasturiga kiritilgan 22 ta xizmat Yagona portalda joriy etildi hamda xizmatlar soni 340 tadan ortiqni taşkil etmoqda.',
        link: { title: 'Manba: digital.uz', href: 'https://digital.uz/oz/activity_page/e_government' },
      },
    ],
  },

  // Manba: https://oak.uz/pages/127 — "ОАК давлат хизматлари рўйхати (30.05.2019)"
  // (asl matn kirill yozuvida; xizmat nomlari lotin yozuviga o'girilgan)
  'davlat-xizmatlari-royxati': {
    oakId: 127,
    section: 'Raqamli hukumat',
    title: 'Davlat xizmatlari röyxati',
    heading: 'OAK davlat xizmatlari röyxati',
    description:
      'Oliy attestatsiya komissiyasi tomonidan interaktiv.oak.uz orqali körsatiladigan davlat xizmatlari va ularning ma’muriy reglamentlari.',
    updated: '30.05.2019',
    lead:
      'Quyidagi davlat xizmatlari OAKning interaktiv xizmatlar portali (interaktiv.oak.uz) orqali elektron şaklda körsatiladi. Har bir xizmat uçun uni körsatiş tartibini belgilovçi reglamentni yuklab olişingiz mumkin.',
    facts: [
      { value: '6 ta', label: 'OAK davlat xizmatlari' },
      { value: 'PhD · DSc', label: 'Ilmiy darajalar beriş' },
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
            title: 'Falsafa doktori (Doctor of Philosophy, PhD) ilmiy darajasini beriş',
            links: [
              { href: 'https://interaktiv.oak.uz/', action: 'Xizmatdan foydalaniş' },
              { href: 'https://oak.uz/userfiles/files/1%20Davlat%20xizmati%20reglamenti%20(PhD).pdf', action: 'Reglament', pdf: true },
            ],
          },
          {
            kind: 'Daraja',
            title: 'Fan doktori (Doctor of Science, DSc) ilmiy darajasini beriş',
            links: [
              { href: 'https://interaktiv.oak.uz/', action: 'Xizmatdan foydalaniş' },
              { href: 'https://oak.uz/userfiles/files/2%20Davlat%20xizmati%20reglamenti%20(DSc).pdf', action: 'Reglament', pdf: true },
            ],
          },
          {
            kind: 'Unvon',
            title: 'Dotsent ilmiy unvonini beriş',
            links: [
              { href: 'https://interaktiv.oak.uz/', action: 'Xizmatdan foydalaniş' },
              { href: 'https://oak.uz/userfiles/files/4%20Davlat%20xizmati%20reglamenti%20(Dotsent).pdf', action: 'Reglament', pdf: true },
            ],
          },
          {
            kind: 'Unvon',
            title: 'Katta ilmiy xodim ilmiy unvonini beriş',
            links: [
              { href: 'https://interaktiv.oak.uz/', action: 'Xizmatdan foydalaniş' },
              { href: 'https://oak.uz/userfiles/files/5%20Davlat%20xizmati%20reglamenti%20(Katta%20ilmiy%20xodim).pdf', action: 'Reglament', pdf: true },
            ],
          },
          {
            kind: 'Unvon',
            title: 'Professor ilmiy unvonini beriş',
            links: [
              { href: 'https://interaktiv.oak.uz/', action: 'Xizmatdan foydalaniş' },
              { href: 'https://oak.uz/userfiles/files/3%20Davlat%20xizmati%20reglamenti%20(Professor).pdf', action: 'Reglament', pdf: true },
            ],
          },
          {
            kind: 'Nostrifikatsiya',
            title: 'Xorijiy davlatlarda ilmiy daraja olganlik töğrisidagi hujjatlarni tan oliş va nostrifikatsiyalaş (ekvivalentligini qayd etiş)',
            links: [
              { href: 'https://interaktiv.oak.uz/', action: 'Xizmatdan foydalaniş' },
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
    title: 'Oçiq ma’lumotlar töplami',
    heading: 'Oçiq ma’lumotlar',
    description:
      'Oliy attestatsiya komissiyasining data.egov.uz oçiq ma’lumotlar portalida e’lon qilingan ma’lumotlar töplamlari (CSV, JSON, XML).',
    updated: '15.07.2026',
    lead:
      'OAKning oçiq ma’lumotlari Özbekiston Respublikasi oçiq ma’lumotlar portalida (data.egov.uz) joylaştirilgan. Har bir töplamni CSV, JSON yoki XML formatida yuklab olişingiz mumkin.',
    facts: [
      { value: '17 ta', label: 'Oçiq ma’lumotlar töplami' },
      { value: 'CSV · JSON · XML', label: 'Yuklab oliş formatlari' },
      { value: 'data.egov.uz', label: 'Oçiq ma’lumotlar portali' },
    ],
    blocks: [
      {
        type: 'docs',
        icon: 'database',
        title: 'Oçiq ma’lumotlar röyxati',
        lead: 'Barça töplamlar: data.egov.uz/organizations/395',
        leadHref: 'https://data.egov.uz/organizations/395',
        items: [
          {
            kind: 'Taşkilot',
            icon: 'database',
            date: '15.07.2026',
            title: 'Раҳбарият билан боғланиш маълумотлари ва уларнинг қабул қилиш вақти',
            links: [
              { href: 'https://data.egov.uz/data/6111267bdb32b99538e08284', action: 'Portalda köriş' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=6111267bdb32b99538e08284&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=6111267bdb32b99538e08284&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=6111267bdb32b99538e08284&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Taşkilot',
            icon: 'database',
            date: '15.07.2026',
            title: 'Ташкилотнинг номи, манзили ва жойлашув маълумотлари',
            links: [
              { href: 'https://data.egov.uz/data/611126b7db32b99538e08286', action: 'Portalda köriş' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=611126b7db32b99538e08286&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=611126b7db32b99538e08286&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=611126b7db32b99538e08286&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Taşkilot',
            icon: 'database',
            date: '15.07.2026',
            title: 'Ташкилот таркибига кирувчи муассасалар рўйхати, уларнинг манзиллари ва бошқа алоқа маълумотлари',
            links: [
              { href: 'https://data.egov.uz/data/61112708db32b99538e08288', action: 'Portalda köriş' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=61112708db32b99538e08288&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=61112708db32b99538e08288&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=61112708db32b99538e08288&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Taşkilot',
            icon: 'database',
            date: '15.07.2026',
            title: 'Мавжуд бўш иш ўринлари ҳақида маълумот',
            links: [
              { href: 'https://data.egov.uz/data/61112749db32b99538e0828a', action: 'Portalda köriş' },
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
              { href: 'https://data.egov.uz/data/6111284edb32b99538e08290', action: 'Portalda köriş' },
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
              { href: 'https://data.egov.uz/data/611127eddb32b99538e0828e', action: 'Portalda köriş' },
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
              { href: 'https://data.egov.uz/data/61112898db32b99538e08292', action: 'Portalda köriş' },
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
              { href: 'https://data.egov.uz/data/61112785db32b99538e0828c', action: 'Portalda köriş' },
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
              { href: 'https://data.egov.uz/data/611128dbdb32b99538e08294', action: 'Portalda köriş' },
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
              { href: 'https://data.egov.uz/data/61112935db32b99538e08296', action: 'Portalda köriş' },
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
              { href: 'https://data.egov.uz/data/6111297ddb32b99538e08298', action: 'Portalda köriş' },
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
              { href: 'https://data.egov.uz/data/611129b8db32b99538e0829a', action: 'Portalda köriş' },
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
              { href: 'https://data.egov.uz/data/611129f7db32b99538e0829c', action: 'Portalda köriş' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=611129f7db32b99538e0829c&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=611129f7db32b99538e0829c&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=611129f7db32b99538e0829c&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Taşkilot',
            icon: 'database',
            date: '15.07.2026',
            title: 'Хизмат автотранспорт воситалари тўғрисидаги маълумотлар',
            links: [
              { href: 'https://data.egov.uz/data/61443494ba3615f6f07cc7e8', action: 'Portalda köriş' },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=4&id=61443494ba3615f6f07cc7e8&lang=1', action: 'CSV', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=1&id=61443494ba3615f6f07cc7e8&lang=1', action: 'JSON', format: true },
              { href: 'https://data.egov.uz/apiData/MainData/GetByFile?fileType=2&id=61443494ba3615f6f07cc7e8&lang=1', action: 'XML', format: true },
            ],
          },
          {
            kind: 'Taşkilot',
            icon: 'database',
            date: '15.07.2026',
            title: 'Мансабдор шахсларнинг хизмат сафарлари тўғрисидаги маълумотлар',
            links: [
              { href: 'https://data.egov.uz/data/61443437ba3615f6f07cc7e6', action: 'Portalda köriş' },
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
              { href: 'https://data.egov.uz/data/614433c9ba3615f6f07cc7e4', action: 'Portalda köriş' },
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
              { href: 'https://data.egov.uz/data/63a3eb174a29670481b348e7', action: 'Portalda köriş' },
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
    title: 'Oçiq ma’lumotlar PF-6247',
    heading: 'Ijtimoiy ahamiyatga molik oçiq ma’lumotlar',
    description:
      'Prezidentning 2021-yil 16-iyundagi PF-6247-son Farmoni 1-ilovasiga muvofiq OAK tomonidan oçiq ma’lumot sifatida joylaştiriladigan ijtimoiy ahamiyatga molik ma’lumotlar röyxati.',
    updated: '02.07.2021',
    lead:
      'Ўзбекистон Республикаси Президентининг 2021 йил 16 июндаги ПФ-6247-сон “Давлат органлари ва ташкилотларининг фаолияти очиқлигини таъминлаш, шунингдек, жамоатчилик назоратини самарали амалга оширишга доир қўшимча чора-тадбирлар тўғрисида”ги Фармони 1-иловаси билан тасдиқланган ОАК томонидан Очиқ маълумотлар сифатида жойлаштирилиши керак бўлган ижтимоий аҳамиятга молик маълумотлар РЎЙХАТИ',
    facts: [
      { value: '14 ta', label: '1-ilova bandlari' },
      { value: '10 ta', label: 'E’lon qilingan hujjatlar' },
      { value: 'PDF', label: 'Yuklab oliş formati' },
    ],
    blocks: [
      {
        type: 'docs',
        icon: 'file',
        title: 'Oçiq ma’lumotlar röyxati',
        items: [
          {
            kind: 'Hisobot',
            icon: 'file',
            title: 'Давлат органлари ва ташкилотларининг ўз фаолиятига оид ҳисоботи (давлат сирлари ва хизматда фойдаланиш учун мўлжалланган маълумотлар бундан мустасно).',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 1-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/Hisobot_2026_II.pdf.pdf', action: 'Yuklab oliş', pdf: true },
            ],
          },
          {
            kind: 'Moliya',
            icon: 'file',
            title: 'Давлат харидлари тўғрисидаги маълумотлар, шу жумладан давлат харидларини амалга оширувчи шахслар томонидан тўғридан-тўғри шартномалар бўйича харид қилинадиган товарлар (ишлар, хизматлар).',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 3-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/3-band_2026-2-kvartal_Davlat_xaridlari.pdf', action: 'Yuklab oliş', pdf: true },
            ],
          },
          {
            kind: 'Moliya',
            icon: 'file',
            title: 'Мансабдор шахсларнинг хизмат сафарлари ва хориждан ташриф буюрган меҳмонларни кутиб олиш харажатлари (хизмат сафарининг ёки ташрифнинг мақсади, суткалик пул, транспорт ва яшаш билан боғлиқ харажатлар (давлат сирлари ва хизматда фойдаланиш учун мўлжалланган маълумотлар бундан мустасно).',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 4-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/4-band_Xizmat_safarlari_II_2026.pdf', action: 'Yuklab oliş', pdf: true },
            ],
          },
          {
            kind: 'Moliya',
            icon: 'file',
            title: 'Давлат бюджети, давлат мақсадли жамғармалари ҳамда бюджет ташкилотларининг бюджетдан ташқари жамғармалари ҳисобига харид қилиниши режалаштирилган товарлар (ишлар, хизматлар) тўғрисидаги маълумотлар (харид эълон қилинишидан камида 6 ой олдин).',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 5-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/5-band_uchun_2026_II_chorak.pdf', action: 'Yuklab oliş', pdf: true },
            ],
          },
          {
            kind: 'Taşkilot',
            icon: 'file',
            title: 'Давлат харидлари ва инвестиция лойиҳалари доирасида ҳамда рухсат этиш хусусиятига эга ҳужжатларни бериш бўйича ташкил этиладиган харид комиссияларининг таркиби тўғрисидаги маълумотлар, шу жумладан: харид комиссияси таркибини тасдиқлаш ҳақидаги қарор; харид комиссияси аъзоларининг маълумотлари (фамилияси, исми ва отасининг исми, иш жойи ва эгаллаб турган лавозими).',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 6-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/1-ilova_6-band_2026-2.pdf', action: 'Yuklab oliş', pdf: true },
            ],
          },
          {
            kind: 'Moliya',
            icon: 'file',
            title: 'Тасдиқланган йиллик харажатлар сметаси билан бир қаторда, унинг ижроси, шу жумладан объектларни қуриш, реконструкция қилиш ва капитал таъмирлаш ишлари, автомототранспорт воситаларини сотиб олиш ва сақлаш харажатлари тўғрисидаги маълумотлар.',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 14-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/14-band_2026-2-kvartal_Harajatlar_ijrosi.pdf', action: 'Yuklab oliş', pdf: true },
            ],
          },
          {
            kind: 'Taşkilot',
            icon: 'file',
            title: 'Давлат органлари ва ташкилотлари тасарруфидаги хизмат автомототранспорт воситалари, хизмат уйлари ва бошқа кўчмас мулклар тўғрисидаги маълумотлар (тезкор-қидирув, ҳарбий ва бошқа махсус хизматларда фойдаланиладиган ашёлар бундан мустасно).',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 15-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/15_band_Xizmat_avtotransport_vositalari_II_2026.pdf', action: 'Yuklab oliş', pdf: true },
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
            kind: 'Taşkilot',
            icon: 'file',
            title: 'Давлат органлари ва ташкилотлари ҳузуридаги жамоатчилик кенгашлари тўғрисидаги маълумотлар, шу жумладан: жамоатчилик кенгашининг тасдиқланган аъзолари ҳақидаги маълумотлар билан бир қаторда уларнинг алоқа маълумотлари (телефон, почта ва электрон манзиллари).',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 29-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/Jamoatchilik_kengashi_saytga_2023-III.pdf', action: 'Yuklab oliş', pdf: true },
            ],
          },
          {
            kind: 'Reja',
            icon: 'file',
            title: 'Давлат органлари ва ташкилотларининг тасдиқланган ярим йиллик ва (ёки) йиллик иш режалари (давлат сирлари ва хизматда фойдаланиш учун мўлжалланган маълумотлар бундан мустасно).',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 30-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/2026_I_yarim_yillik.pdf', action: 'Yuklab oliş (2026-yil I yarim yillik)', pdf: true },
            ],
          },
          {
            kind: 'Taşkilot',
            icon: 'file',
            title: 'Давлат органларига доимий фойдаланиш учун берилган ер майдонлари ва бошқа мол-мулкларни давлат-хусусий шериклик асосида олган юридик ва жисмоний шахслар тўғрисидаги маълумотлар.',
            notes: [{ label: 'Asos', text: 'PF-6247, 1-ilova 31-band' }],
            links: [
              { href: 'https://oak.uz/userfiles/files/%2B31-band_malumot.pdf', action: 'Yuklab oliş', pdf: true },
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
      'Ilmiy darajalar, dissertatsiya, ilmiy naşrlar, ilmiy unvonlar va diplomlar böyiça Oliy attestatsiya komissiyasiga köp beriladigan savollar va ularga rasmiy javoblar.',
    heading: 'Köp beriladigan savollar',
    updated: '30.05.2019',
    blocks: [
      {
        type: 'faq',
        icon: 'help',
        title: 'Köp beriladigan savollar',
        topics: [
          { id: 'dissertatsiya', title: 'Dissertatsiya', icon: 'book' },
          { id: 'nashr', title: 'Ilmiy naşrlar', icon: 'file' },
          { id: 'daraja', title: 'Ilmiy daraja', icon: 'cap' },
          { id: 'unvon', title: 'Ilmiy unvon', icon: 'award' },
          { id: 'hujjat', title: 'Hujjatlar va diplomlar', icon: 'clipboard' },
        ],
        items: [
          {
            tag: 'dissertatsiya',
            q: 'Qanday holatda ilmiy ma’ruza şaklida himoya qilişga ruxsat beriladi?',
            a: [
              'Ilmiy ma’ruza şaklida faqat fan doktori (DSc) ilmiy darajasini oliş uçun tayyorlangan dissertatsiyani yoqlaşga ruxsat beriladi.',
              'Ilmiy ma’ruza şaklidagi dissertatsiya izlanuvçi bajargan ilmiy işlar va asarlarda e’lon qilingan, uşbu fan tarmoğining mutaxassislariga ma’lum bölgan fan va amaliyot uçun katta ahamiyatga molik natijalari umumlaştirilgan bayonidan iborat bölib, doktorlik dissertatsiyasi avtoreferatining ikki barobar hajmida rasmiylaştiriladi.',
              'Ilmiy işning ahamiyati, ilmiy ma’ruza şaklida dissertatsiyani himoya qilişning maqsadga muvofiqligi töğrisidagi xulosalar izlanuvçining asosiy tadqiqotlari ötkazilgan muassasa tomonidan beriladi. Ilmiy ma’ruza şaklidagi dissertatsiyani himoya qiliş uçun OAK Rayosatining ruxsati bölişi zarur.',
            ],
          },
          {
            tag: 'dissertatsiya',
            q: 'Dissertatsiya işi neçta bobdan iborat bölişi kerak?',
            a: [
              'Fan doktori (DSc) ilmiy darajasini oliş uçun tayyorlangan dissertatsiya kiriş qismi, kamida törtta bob, asosiy xulosalar va foydalanilgan adabiyotlar röyxatidan iborat bölgan şaklda rasmiylaştiriladi. Dissertatsiyaning matni 100 varaqdan (varaqning oldi va orqa tomoniga matn tuşiriladi) oşmasligi kerak (foydalanilgan adabiyotlar röyxati va ilovalar körsatilgan hajmga kirmaydi).',
              'Falsafa doktori (PhD) ilmiy darajasini oliş uçun tayyorlangan dissertatsiya kiriş qismi, kamida uçta bob, asosiy xulosalar va foydalanilgan adabiyotlar röyxatidan iborat bölgan şaklda rasmiylaştiriladi. Dissertatsiyaning matni 60 varaqdan (varaqning oldi va orqa tomoniga matn tuşiriladi) oşmasligi kerak (foydalanilgan adabiyotlar röyxati va ilovalar körsatilgan hajmga kirmaydi).',
              'Ijtimoiy-gumanitar fanlar sohasidagi dissertatsiya hajmi köpi bilan 30 foizga oşirilişi mumkin.',
            ],
          },
          {
            tag: 'nashr',
            q: 'Falsafa doktori (PhD) ilmiy darajasini oliş uçun neçta ilmiy maqola çop etilgan bölişi kerak?',
            a: [
              'Falsafa doktori (PhD) ilmiy darajasini oliş uçun tayyorlangan dissertatsiya böyiça e’lon qilingan ilmiy işlarning umumiy soni 7 tadan kam bölmasligi kerak. Ulardan kamida 3 ta ilmiy maqola (jumladan nufuzli xorijiy ilmiy jurnallarda 1 ta maqola).',
              'Dissertatsiya natijalarining xalqaro va respublika ilmiy va ilmiy-amaliy konferensiyalarida keng muhokamasi asosida, jumladan kamida 2 tadan material (maqola, ma’ruza yoki ma’ruza tezisi) xalqaro konferensiya materiallari töplamida e’lon qilingan bölişi şart.',
            ],
          },
          {
            tag: 'nashr',
            q: 'Fan doktori (DSc) ilmiy darajasini oliş uçun neçta ilmiy maqola çop etilgan bölişi kerak?',
            a: [
              'Fan doktori (DSc) ilmiy darajasini oliş uçun tayyorlangan dissertatsiya böyiça e’lon qilingan ilmiy işlarning umumiy soni 15 tadan kam bölmasligi hamda ulardan Röyxatga kiritilgan ilmiy naşrlarda kamida 10 ta maqola, ulardan 1 tasi tegişli fan tarmoği rivojlangan xorijiy mamlakatlarning nufuzli ixtisoslaşgan ilmiy jurnallarida e’lon qilingan bölişi kerak.',
              'Dissertatsiya natijalarining xalqaro va respublika ilmiy va ilmiy-amaliy konferensiyalarida keng muhokamasi asosida, jumladan kamida 2 tadan material (maqola, ma’ruza yoki ma’ruza tezisi) xalqaro konferensiya materiallari töplamida e’lon qilingan bölişi şart.',
              'Ijtimoiy-gumanitar fanlari sohalari böyiça dissertatsiya natijalari yuzasidan monografiya e’lon qilinişi kerak.',
            ],
          },
          {
            tag: 'hujjat',
            q: 'Ilmiy daraja olganligi töğrisidagi diplom yöqotilgan taqdirda yangisi beriladimi?',
            a: [
              'Ilmiy darajani tasdiqlovçi diplom yöqolgan yoki yaroqsiz holga kelgan taqdirda, OAK tomonidan manfaatdor şaxsning arizasiga muvofiq uning dublikati beriladi. Arizaga quyidagi hujjatlar ilova qilinadi:',
              {
                ul: [
                  'fuqarolik pasportining nusxasi;',
                  'hujjat yöqolganligi töğrisida respublika markaziy gazetasida berilgan e’lon nusxasi (agar yöqolgan bölsa);',
                  'topilmalar byurosining tegişli ma’lumotnomasi (agar yöqolgan bölsa).',
                ],
              },
            ],
          },
          {
            tag: 'unvon',
            q: 'Ilmiy unvon attestatlari neça kunda rasmiylaştiriladi?',
            a: ['OAK Rayosatining ilmiy unvon beriş töğrisidagi qarori qabul qilingan kundan e’tiboran kuçga kiradi va 1 oy muddatda attestat rasmiylaştiriladi.'],
          },
          {
            tag: 'hujjat',
            q: 'Oliy malakali ilmiy va ilmiy-pedagog kadrlar attestatsiyasi qanday normativ-hujjatlar asosida tartibga solinadi?',
            a: [
              'Oliy malakali ilmiy va ilmiy-pedagog kadrlar attestatsiyasi, jumladan quyidagi normativ-hujjatlar asosida tartibga solinadi:',
              {
                title: 'Özbekiston Respublikasi qonunlari',
                start: 1,
                ol: [
                  '«Ta’lim töğrisida»gi Qonun.',
                  '«Ilm-fan va ilmiy faoliyat töğrisida»gi Qonun.',
                ],
              },
              {
                title: 'Özbekiston Respublikasi Prezidentining farmonlari',
                start: 3,
                ol: [
                  'Özbekiston Respublikasi Prezidentining 1992 yil 31 martdagi “Özbekiston Respublikasi Vazirlar Mahkamasi huzurida Oliy attestatsiya komissiyasi (Özbekiston Respublikasi OAK)ni taşkil qiliş töğrisida”gi PF-371-son Farmoni.',
                  'Özbekiston Respublikasi Prezidentining 2017 yil 16 fevraldagi “Oliy öquv yurtidan keyingi ta’lim tizimini yanada takomillaştiriş töğrisida”gi PF–4958-son Farmoni.',
                  'Özbekiston Respublikasi Prezidentining 2020 yil 5 oktyabrdagi «Raqamli Özbekiston – 2030» strategiyasini tasdiqlaş va uni samarali amalga oşiriş çora-tadbirlari töğrisida”gi PF-6079-son Farmoni.',
                  'Özbekiston Respublikasi Prezidentining 2020 yil 29 oktyabrdagi «Ilm-fanni 2030 yilgaça rivojlantiriş konsepsiyasini tasdiqlaş töğrisida»gi PF-6097-son Farmoni.',
                  'Özbekiston Respublikasi Prezidentining 2020 yil 6 noyabrdagi “Özbekistonning yangi taraqqiyot davrida ta’lim-tarbiya va ilm-fan sohalarini rivojlantiriş çora-tadbirlari töğrisida”gi PF-6108-son Farmoni.',
                  'Özbekiston Respublikasi Prezidentining 2022 yil 28 yanvardagi “2022–2026 yillarga möljallangan yangi Özbekistonning taraqqiyot strategiyasi töğrisida”gi PF-60-son Farmoni.',
                  'Özbekiston Respublikasi Prezidentining 2022 yil 21 dekabrdagi “Yangi Özbekiston ma’muriy islohotlarini amalga oşiriş çora-tadbirlari töğrisida”gi PF-269-son Farmoni.',
                ],
              },
              {
                title: 'Özbekiston Respublikasi Prezidentining qarorlari',
                start: 10,
                ol: [
                  'Özbekiston Respublikasi Prezidentining 2019 yil 27 iyundagi “Ommaviy axborot vositalari mustaqilligini ta’minlaş hamda davlat organlari va taşkilotlari axborot xizmatlari faoliyatini rivojlantiriş böyiça qöşimça çora-tadbirlar töğrisida” PQ-4366-son Qarori.',
                  'Özbekiston Respublikasi Prezidentining 2020 yil 27 fevraldagi “Pedagogik ta’lim sohasini yanada rivojlantiriş çora-tadbirlari töğrisida”gi PQ-4623-son Qarori.',
                  'Özbekiston Respublikasi Prezidentining 2020 yil 7 maydagi “Matematika sohasidagi ta’lim sifatini oşiriş va ilmiy-tadqiqotlarni rivojlantiriş çora-tadbirlari töğrisida”gi PQ-4708-son Qarori.',
                  'Özbekiston Respublikasi Prezidentining 2021 yil 19 martdagi “Fizika sohasidagi ta’lim sifatini oşiriş va ilmiy tadqiqotlarni rivojlantiriş çora-tadbirlari töğrisida”gi PQ-5032-son Qarori.',
                  'Özbekiston Respublikasi Prezidentining 2021 yil 10 dekabrdagi “Iqtisodiyot tarmoqlari uçun muhandis kadrlarni tayyorlaş tizimini innovatsiya va raqamlaştiriş asosida tubdan takomillaştiriş çora-tadbirlari töğrisida”gi PQ-42-son Qarori.',
                  'Özbekiston Respublikasi Prezidentining 2022 yil 23 iyuldagi “Jahon iqtisodiyoti va diplomatiya universiteti faoliyatini tizimli isloh qiliş çora-tadbirlari töğrisida”gi PQ-330-son Qarori.',
                  'Özbekiston Respublikasi Prezidentining 2022 yil 21 dekabrdagi “Yangi Özbekiston ma’muriy islohotlari doirasida respublika ijro etuvçi hokimiyat organlari faoliyatini samarali taşkil etiş çora-tadbirlari töğrisida”gi PF-447-son Qarori.',
                ],
              },
              {
                title: 'Özbekiston Respublikasi Vazirlar Mahkamasining qarorlari',
                start: 17,
                ol: [
                  'Özbekiston Respublikasi Vazirlar Mahkamasining 1992 yil 9 sentyabrdagi “Özbekiston Respublikasi Vazirlar Mahkamasi huzuridagi Oliy attestatsiya komissiyasi faoliyatini taşkil etiş masalalari töğrisida”gi 421-son qarori.',
                  'Özbekiston Respublikasi Vazirlar Mahkamasining 2000 yil 25 iyuldagi “Rasmiy davlat hujjatlarini tayyorlaş, hisobga oliş, saqlaş, topşiriş hamda ulardan foydalaniş tartibini takomillaştiriş töğrisida”gi 283-son qarori.',
                  'Özbekiston Respublikasi Vazirlar Mahkamasining 2012 yil 28 dekabrdagi “Oliy öquv yurtidan keyingi ta’lim hamda oliy malakali ilmiy va ilmiy-pedagog kadrlarni attestatsiyadan ötkaziş tizimini takomillaştiriş çora-tadbirlari töğrisida”gi 365-son qarori.',
                  'Özbekiston Respublikasi Vazirlar Mahkamasining 2017 yil 22 maydagi “Oliy öquv yurtidan keyingi ta’lim tizimini yanada takomillaştiriş çora-tadbirlari töğrisida”gi 304-son qarori.',
                  'Özbekiston Respublikasi Vazirlar Mahkamasining 2017 yil 22 noyabrdagi “Oliy malakali ilmiy va ilmiy-pedagog kadrlar tayyorlaş va attestatsiyadan ötkaziş tartibini yanada takomillaştiriş çora-tadbirlari töğrisida”gi 937-son qarori.',
                  'Özbekiston Respublikasi Vazirlar Mahkamasining 2020 yil 20 yanvardagi “Mamlakatda davlat tilida iş yuritişni samarali taşkil qiliş çora-tadbirlari töğrisida”gi 34-son qarori.',
                  'Özbekiston Respublikasi Vazirlar Mahkamasining 2020 yil 10 fevraldagi “Binar (ikkitalik) himoya tizimi asosida talabgorlarga fan doktori (DSc) va falsafa doktori (PhD) ilmiy darajalarini berişni taşkil qiliş çora-tadbirlari töğrisida”gi 74-son qarori.',
                ],
              },
              {
                title: 'Idoraviy normativ-huquqiy hujjatlar',
                start: 24,
                ol: [
                  'Ilmiy darajalar beruvçi ilmiy kengaş töğrisidagi nizom.',
                  'Ilmiy darajalar beriş tartibi töğrisidagi nizom.',
                  'Ilmiy unvonlar beriş tartibi töğrisidagi nizom.',
                  'Malakaviy imtihonlarni ötkaziş tartibi töğrisidagi nizom.',
                  'Ekspert kengaşi töğrisidagi nizom.',
                  'Dissertatsiya va dissertatsiya avtoreferatini rasmiylaştiriş qoidalari.',
                  'Dissertatsiyalar ilmiy natijalarining amaliyotga joriy qilinişini baholaş böyiça uslubiy körsatmalar.',
                  'Oliy malakali ilmiy va ilmiy-pedagog kadrlar ixtisosliklar röyxati.',
                ],
              },
            ],
          },
          {
            tag: 'daraja',
            q: 'Fan doktori (DSc) ilmiy darajasini beruvçi ilmiy kengaş tarkibiga falsafa doktori (PhD) ilmiy darajasiga ega bölgan şaxs kiritilişi mumkinmi?',
            a: ['Ilmiy kengaş ilmiy kotibi sifatida faol ilmiy faoliyat olib borayotgan va katta ilmiy-amaliy tajribaga ega bölgan fan nomzodi yoxud falsafa doktori (PhD) yoki unga tenglaştirilgan boşqa ilmiy darajaga ega mutaxassis kiritilişi mumkin.'],
          },
          {
            tag: 'nashr',
            q: 'Dissertatsiya mavzusi böyiça e’lon qilingan ilmiy işlarga qanday talablar qöyiladi?',
            a: [
              'Dissertatsiya mavzusi böyiça e’lon qilingan ilmiy işlarga quyidagi talablar qöyiladi:',
              {
                ul: [
                  'e’lon qilingan ilmiy işlar dissertatsiyaning ilmiy yangiligini aks ettirişi kerak. Dissertatsiya natijalari xalqaro va respublika doirasida ötkazilgan ilmiy konferensiyalarda va seminarlarda aprobatsiyadan (muhokamadan) ötkazilişi şart;',
                  'dissertatsiyaning asosiy ilmiy natijalari davriy ilmiy naşrlarda e’lon qilinişi lozim. Ijtimoiy-gumanitar fanlar sohasida e’lon qilingan asosiy ilmiy işlar yakka mualliflikda bajarilgan bölişi kerak (arxeologiya ixtisosligi bundan mustasno);',
                  'falsafa doktori (PhD) ilmiy darajasini oliş uçun tayyorlangan dissertatsiya böyiça e’lon qilingan ilmiy işlarning umumiy soni 7 tadan kam bölmasligi kerak. Ulardan kamida 3 ta ilmiy maqola (jumladan nufuzli xorijiy ilmiy jurnallarda 1 ta maqola) OAKning dissertatsiyalarni asosiy ilmiy natijalarini çop etiş tavsiya etilgan ilmiy naşrlar röyxatiga (bundan buyon matnda Röyxat deb yuritiladi) kiritilgan naşrlarda çop etilişi lozim;',
                  'fan doktori (DSc) ilmiy darajasini oliş uçun tayyorlangan dissertatsiya böyiça e’lon qilingan ilmiy işlarning umumiy soni 15 tadan kam bölmasligi hamda ulardan Röyxatga kiritilgan ilmiy naşrlarda kamida 10 ta maqola, ulardan 1 tasi tegişli fan tarmoği rivojlangan xorijiy mamlakatlarning nufuzli ixtisoslaşgan ilmiy jurnallarida e’lon qilingan bölişi kerak;',
                  'ijtimoiy-gumanitar fanlari sohalari böyiça dissertatsiya natijalari yuzasidan monografiya e’lon qilinişi kerak.',
                ],
              },
            ],
          },
          {
            tag: 'nashr',
            q: 'Ilmiy naşrlarni OAKning dissertatsiyalar asosiy ilmiy natijalarini çop etiş tavsiya etilgan ilmiy naşrlar Röyxatiga kiritiş uçun qanday talablar bajarilişi kerak?',
            a: [
              'Ilmiy jurnallarni OAKning dissertatsiyalar asosiy ilmiy natijalarini çop etiş tavsiya etilgan ilmiy naşrlar Röyxatiga kiritiş uçun naşr quyidagi talablarga javob berişi kerak.',
              {
                ol: [
                  'Naşrning belgilangan tartibda röyxatdan ötkazilgan bölişi.',
                  'Naşrning tegişli fan tarmoği yönalişida ixtisoslaşgan bölişi.',
                  'Tegişli hollarda ilmiy maqolalarni çop etiş böyiça ilmiy rukunning mavjudligi.',
                  'ISSN (seriyali naşrning xalqaro standart raqami) röyxatga oliş raqamining mavjudligi.',
                  'Jurnalning rasmiy veb-sayti yoki veb-sahifasining mavjudligi.',
                  'Çop etiladigan materiallarni taqrizdan ötkazişning majburiyligi (zarur hollarda Özbekiston Respublikasi OAK sörovi asosida tegişli taqrizni taqdim etişning majburiyligi).',
                  'Tahririyat a’zolari tarkibida tegişli fan tarmoği böyiça kamida 3 nafar fan doktori ilmiy darajasiga ega mutaxassisning mavjudligi.',
                  {
                    text: 'Çop etiladigan ilmiy maqola quyidagi talablarga javob berişi kerak:',
                    ul: [
                      'özbek, ingliz va rus tillarida qisqaça annotatsiyaning mavjudligi; tayanç söz va iboralarning berilganligi;',
                      'foydalanilgan asosiy adabiyotlar röyxatining keltirilişi va ilmiy maqolaning kamida 0,25 b.t. hajmda bölişi;',
                      'muammoning qöyilişi; materialning nazariy-metodologik va uslubiy jihatdan puxtaligi; manbalarning işonçliligi; muammo, xulosa, taklif va tavsiyalarning asosliligi.',
                    ],
                  },
                ],
              },
              'Naşrni röyxatga kiritiş uçun materiallarni ilmiy ekspertizadan ötkaziş uçun tegişli şart-şaroitlar va tuzilmalar (kafedra, laboratoriyalar)ning mavjudligi albatta e’tiborga olinadi.',
            ],
          },
          {
            tag: 'daraja',
            q: 'Dissertatsiya tayyorlamasdan impakt-faktori yuqori bölgan ilmiy naşrlardagi maqolalari asosida ilmiy daraja oliş mumkinmi?',
            a: [
              'OAK Rayosatining 2017 yil 31 maydagi 239/4-son qarori bilan tasdiqlangan “Ilmiy darajalar beriş tartibi töğrisida nizom”ning 5-bandiga muvofiq tadqiqotlar amalga oşirilgan muassasa xulosasi va Ilmiy kengaş taqdimnomasi asosida OAK Rayosati qarori bilan istisno tariqasida, quyidagilarga dissertatsiya tayyorlamasdan ilmiy daraja berilişi mumkinligi körsatib ötilgan:',
              {
                ul: [
                  'salmoqli ilmiy yangiliklar olgan va impakt-faktori tegişli darajada yuqori va röyxat böyiça xalqaro tizimga kirgan ilmiy jurnallarda kamida 12 ta (ijtimoiy-gumanitar fanlar böyiça 8 ta) ilmiy maqola çop ettirgan mutaxassisga eksperiment tariqasida fan doktori (DSc) ilmiy darajasi (ilmiy natijani amaliyotga joriy qiliş böyiça talablar bajarilgan holda);',
                  'muhim ilmiy yangiliklar olgan va impakt-faktori tegişli darajada yuqori va röyxat böyiça xalqaro tizimga kirgan ilmiy jurnallarda kamida 6 ta (ijtimoiy-gumanitar fanlar böyiça 4 ta) ilmiy maqola çop ettirgan mutaxassisga eksperiment tariqasida falsafa doktori (PhD) ilmiy darajasi.',
                ],
              },
            ],
          },
          {
            tag: 'hujjat',
            q: 'Xorijiy mamlakatlarda olingan ilmiy daraja diplomini nostrifikatsiyalaş qanday amalga oşiriladi?',
            a: [
              'Xorijiy davlatlarda ilmiy daraja olganlik töğrisidagi hujjatlarni tan oliş va nostrifikatsiyalaş (ekvivalentligini qayd etiş) tartibi Vazirlar Mahkamasining 2000 yil 25 iyuldagi 283-son qarori bilan (3-ilova) tasdiqlangan Nizom asosida amalga oşiriladi (Nizomda qanday hujjatlar taqdim etilişi körsatib ötilgan).',
              'Özbekiston Respublikasi Prezidentining 2020 yil 29 oktyabrdagi “Ilm-fanni 2030 yilgaça rivojlantiriş konsepsiyasini tasdiqlaş töğrisida”gi PF-6097-son Farmonida oliy ta’limdan keyingi ta’limning bir poğonali tizimi joriy qilingan xorijiy davlatlarning röyxati har yili Oliy va örta maxsus ta’lim vazirligi hamda Ta’lim sifatini nazorat qiliş davlat inspeksiyasining qöşma qarori bilan tasdiqlanadigan xalqaro reytinglarda birinçi 300 ta örindan birini egallagan oliy ta’lim taşkilotlarida olingan falsafa doktori (PhD) yoki fan doktori (DSc) ilmiy darajasi töğrisidagi hujjatlari Özbekiston Respublikasida fan doktori (DSc) sifatida töğridan-töğri tan olinadi va nostrifikatsiya qilinadi (ekvivalentligi qayd etiladi) deb belgilangan. Bu holda quyidagi hujjatlar taqdim etiladi: yöllanma xat (yoki ariza), ilmiy daraja diplomining notarial tasdiqlangan tarjimasi, pasport nusxasi (diplomni rasmiylaştiriş uçun).',
            ],
          },
          {
            tag: 'dissertatsiya',
            q: 'Qanday ilmiy natijalar nazariy ahamiyatga molik dissertatsiyaning ilmiy natijasi bölişi mumkin?',
            a: [
              'Talabgor tomonidan işlab çiqilgan (asoslangan) yoki takomillaştirilgan quyidagi natijalardan biri nazariy ahamiyatga molik dissertatsiyaning ilmiy natijasi bölişi mumkin:',
              {
                ul: [
                  'nazariya, ğoya;',
                  'qonuniyat (kategoriya) va uning öziga xos xususiyatlari;',
                  'metodologiya;',
                  'metodika va usul (usullar tizimi);',
                  'ilmiy xulosa;',
                  'tahlil qiliş va prognozlaştiriş körsatkiçlari (indikatorlari);',
                  'fan tarmoğining (ixtisoslikning) xususiyatidan kelib çiqqan holda boşqa şakllar.',
                ],
              },
            ],
          },
          {
            tag: 'dissertatsiya',
            q: 'Nazariy ahamiyatga molik dissertatsiyaning ilmiy natijasi qanday şakllarda amaliyotga joriy etilişi mumkin?',
            a: [
              'Nazariy ahamiyatga molik dissertatsiyaning ilmiy natijasi, jumladan quyidagi şakllarning biri bilan amaliyotga joriy etilişi mumkin:',
              {
                ul: [
                  'intellektual mulk ob’ektiga mutlaq huquqning e’tirof etilişi – ixtiroga va seleksiya yutuğiga patent hamda falsafa doktori (PhD) ilmiy darajasi uçun foydali modelga patent, sanoat namunasiga patent olingan va u bugungi kunda dolzarb bölganda;',
                  'ilmiy natijaning nufuzli, şu jumladan xorijiy ilmiy markaz (respublika ilmiy seminari) yoki oliy öquv yurtlari tomonidan e’tirof etilişi yohud fan tarmoği rivojlangan xorijiy mamlakatlarning impakt-faktori 0,5 dan yuqori bölgan va xalqaro tizimga kirgan ilmiy jurnallarda kamida 3 ta havola berilişi;',
                  'ilmiy natijadan talabgorning özi qatnaşmagan va tugallangan grantlar böyiça ilmiy loyihada foydalanilişi;',
                  'ilmiy natijalarning Davlat reestriga kiritilganligi;',
                  'ilmiy taklifdan norma ijodkorligi faoliyati jarayonida foydalanilişi;',
                  'ilmiy taklifdan texnik jihatdan tartibga soliş sohasidagi normativ hujjatlar loyihalarida foydalanilişi;',
                  'fan va texnologiyalarning nazariy-konseptual va uslubiy asoslarini rivojlantirişga xizmat qiluvçi ilmiy işlanmaning mavjud bölişi;',
                  'ta’lim jarayoniga tatbiq etilgan davlat ta’lim standarti, darslik yoki pedagogik texnologiyaning (falsafa doktori (PhD) ilmiy darajasi uçun – öquv qöllanmaning) mavjud bölişi;',
                  'ilmiy mahsulotning potensial iste’molçisi bölgan respublika davlat organi yoki xöjalik boşqaruvi organining ilmiy-texnikaviy kengaşi, bunday kengaş bölmagan holda tegişli taşkiliy tuzilmasi tavsiyasi asosida uşbu taşkilot (organ) tomonidan e’tirof etilişi;',
                  'innovatsion ğoyalar, texnologiyalar va loyihalar Respublika yarmarkasida imzolangan şartnomalar;',
                  'innovatsion ğoyalar, texnologiyalar va loyihalar Respublika yarmarkasi natijasiga köra faxriy nominatsiyalarga (“Eng yaxşi innovatsion işlanma”, “Sanoat yönalişi böyiça eng yaxşi innovatsion işlanma”, “Qişloq xöjaligi yönalişi böyiça eng yaxşi innovatsion işlanma”, “Axborot texnologiyalari yönalişi böyiça eng yaxşi innovatsion işlanma”, “Fan va ta’lim yönalişi böyiça eng yaxşi innovatsion işlanma”, “Yoş olimlarning eng yaxşi innovatsion loyihasi”) ega bölganlar (faqat falsafa doktori (PhD) ilmiy darajasi uçun);',
                  'talabgor tomonidan işlab çiqilgan (asoslangan) yoki takomillaştirilgan, iqtisodiyot tarmoqlari va ijtimoiy sohaning dolzarb muammolarining ilmiy eçimi böla oladigan natijalar.',
                  'iş bajarilgan taşkilot va ilmiy mahsulotning potensial iste’molçisi bölgan respublika davlat organi yoki xöjalik boşqaruvi organining ilmiy-texnikaviy kengaşi, bunday kengaş bölmagan holda tegişli taşkiliy tuzilmasi tavsiyasi asosida uşbu taşkilot (organ) tomonidan e’tirof etilişi;',
                  'muayyan fanlarning xususiyatiga köra mazkur Uslubiy körsatmalarning tegişli bandlarida nazarda tutilgan boşqa şakllar.',
                ],
              },
            ],
          },
          {
            tag: 'dissertatsiya',
            q: 'Dissertatsiyani rasmiylaştirişda qanday umumiy talablarga rioya qilinişi kerak?',
            a: [
              'Dissertatsiyani rasmiylaştirişda quyidagi umumiy talablarga rioya qilinişi lozim:',
              {
                ul: [
                  'matn tahririy jihatdan ravon, xatosiz va uni rasmiylaştirişga qöyiladigan talablarga muvofiq hamda mantiqiy boğliqlikda bölişi;',
                  'dissertatsiyaning tarkibiy qismlari bir-biri bilan özaro boğliqlik va aloqadorlikda hamda tuşunarli ravişda mantiqiy izçillikda yoritilişi;',
                  'har bir bobda işning mazmun-mohiyati tadqiqotning maqsadi va vazifalaridan kelib çiqqan holda tizimli ravişda oçib berilişi;',
                  'har bir bobning oxirida tadqiq qilingan muammolar böyiça xulosa va takliflar berilişi;',
                  'bayon qilingan xulosa dissertatsiya tadqiqotining mantiqiy hosilasi sifatida işonçli manbalar asosida aniq va qisqa ifodalanişi, çuqur fikr-mulohazalar, etarli ilmiy dalillar asosida isbotlangan bölişi.',
                ],
              },
            ],
          },
          {
            tag: 'dissertatsiya',
            q: 'Dissertatsiyaning kiriş qismida qanday masalalar yoritib berilişi kerak?',
            a: [
              'Dissertatsiyaning kiriş qismida quyidagilar yoritib berilişi kerak:',
              {
                ul: [
                  'dissertatsiya mavzusining dolzarbligi va zarurati;',
                  'tadqiqotning respublika fan va texnologiyalari rivojlanişining ustuvor yönalişlariga mosligi;',
                  'dissertatsiya mavzusi böyiça xorijiy ilmiy tadqiqotlar şarhi (faqat fan doktori (DSc) dissertatsiyasi uçun);',
                  'muammoning örganilganlik darajasi;',
                  'dissertatsiya tadqiqotining dissertatsiya bajarilgan oliy ta’lim yoki ilmiy-tadqiqot muassasasining ilmiy-tadqiqot işlari rejalari bilan boğliqligi;',
                  'tadqiqotning maqsadi;',
                  'tadqiqotning vazifalari;',
                  'tadqiqotning ob’ekti;',
                  'tadqiqotning predmeti;',
                  'tadqiqotning usullari;',
                  'tadqiqotning ilmiy yangiligi;',
                  'tadqiqotning amaliy natijalari;',
                  'tadqiqot natijalarining joriy qilinişi;',
                  'tadqiqot natijalarining işonçliligi;',
                  'tadqiqot natijalarining ilmiy va amaliy ahamiyati;',
                  'tadqiqot natijalarining aprobatsiyasi;',
                  'tadqiqot natijalarining e’lon qilinganligi;',
                  'dissertatsiyaning tuzilişi va hajmi.',
                ],
              },
            ],
          },
          {
            tag: 'unvon',
            q: 'Ilmiy unvon oliş uçun qanday umumiy talablarni bajariş kerak?',
            a: [
              'Quyidagi umumiy talablarni bajargan şaxslar ilmiy unvonlarga talabgor bölişlari mumkin:',
              {
                ul: [
                  'ilmiy loyiha, davlat granti, xöjalik şartnomasi yoki boşqa loyihalar doirasida ilmiy natijalar olgan;',
                  'ma’naviy-ma’rifiy işlarda samarali iştirok etayotgan;',
                  'oxirgi 2 yil içida oliy ta’lim va oliy öquv yurtidan keyingi ta’lim tizimidagi attestatsiya jarayonida iştirok etgan (taqrizçi, ilmiy seminar, ilmiy darajalar beruvçi ilmiy kengaş, malakaviy imtihonlarni qabul qiliş komissiyasi a’zosi, rasmiy opponent va şu kabi şakllarda);',
                  'zamonaviy öqitiş usullarini egallagan, zamonaviy pedagogik va axborot-kommunikatsiya texnologiyalaridan foydalangan holda, ma’ruza kurslari va seminarlarni yuqori öquv-uslubiy va ilmiy saviyada olib borayotgan (OTT mutaxassislari uçun).',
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
    title: 'Yoşlar siyosati',
    description:
      'Yoşlarga oid davlat siyosati böyiça normativ-huquqiy hujjatlar: qonun, Prezident farmonlari va qarorlari hamda OAKning yoş mutaxassislarni tanlaş dasturi.',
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
            title: '“Yoşlar – kelajagimiz” давлат дастури тўғрисида”ги Ўзбекистон Республикаси Президентининг фармони',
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
      'Xotin-qizlarni qöllab-quvvatlaş, ularning huquqlari kafolatlarini hamda xotin-qizlar va erkaklar uçun teng huquq va imkoniyatlarni ta’minlaş böyiça normativ-huquqiy hujjatlar.',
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
      'OAKning davlat byudjeti hamda byudjetdan taşqari rivojlantiriş jamğarmasi hisobiga xarid qilinişi rejalaştirilgan tovarlar (işlar, xizmatlar) röyxati.',
    updated: '30.10.2025',
    blocks: [
      {
        type: 'docs',
        icon: 'clipboard',
        title: 'Xarid qilinişi rejalaştirilgan tovarlar (işlar, xizmatlar)',
        items: [
          {
            kind: 'Reja',
            date: '30.10.2025',
            title: 'ОАКнинг давлат бюджети ҳамда бюджетдан ташқари ривожлантириш жамғармаси ҳисобига харид қилиниши режалаштирилган товарлар (ишлар, хизматлар)',
            href: 'https://oak.uz/userfiles/files/5-band_uchun_2025_III_chorak.pdf',
            pdf: true,
            action: 'Yuklab oliş',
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
      'Davlat xaridlari töğrisidagi ma’lumotlar, şu jumladan davlat xaridlarini amalga oşiruvçi şaxslar tomonidan töğridan-töğri şartnomalar böyiça xarid qilinadigan tovarlar (işlar, xizmatlar).',
    updated: '30.10.2025',
    blocks: [
      {
        type: 'docs',
        icon: 'clipboard',
        title: 'Davlat xaridlari töğrisidagi ma’lumotlar',
        items: [
          {
            kind: 'Hisobot',
            date: '30.10.2025',
            title: 'Давлат харидлари тўғрисидаги маълумотлар, шу жумладан давлат харидларини амалга оширувчи шахслар томонидан тўғридан-тўғри шартномалар бўйича харид қилинадиган товарлар (ишлар, хизматлар)',
            href: 'https://oak.uz/userfiles/files/3-band_2025-3-kvartal_Davlat_xaridlari.pdf',
            pdf: true,
            action: 'Yuklab oliş',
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
    title: 'Byudjet jarayoni oçiqligi',
    description:
      'Moliya vazirining 2021-yil 27-apreldagi 26-son buyruği asosida OAK tomonidan oçiq ma’lumotlar sifatida joylaştiriladigan moliyaviy hisobotlar.',
    updated: '14.07.2026',
    lead:
      'Ўзбекистон Республикаси Молия вазирининг 2021 йил 27 апрелдаги 26-сон “Бюджет жараёнининг очиқлигини таъминлаш мақсадида расмий веб-сайтларда маълумотларни жойлаштириш тартиби тўғрисидаги низомни тасдиқлаш ҳақида”ги буйруғи юзасидан ОАК томонидан Очиқ маълумотлар сифатида жойлаштирилиши керак бўлган молиявий ҳисоботлар РЎЙХАТИ',
    facts: [
      { value: '7 ta', label: 'Moliyaviy hisobot' },
      { value: '2026 · III çorak', label: 'Hisobot davri' },
      { value: '26-son', label: 'Moliya vazirining 2021-yil 27-apreldagi buyruği' },
    ],
    blocks: [
      {
        type: 'docs',
        icon: 'chart',
        title: 'Moliyaviy hisobotlar röyxati',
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
      'Ilmiy daraja va ilmiy unvon beriş hamda xorijda olingan ilmiy darajani tan oliş va nostrifikatsiyalaş böyiça davlat xizmatlarining oçiq ma’lumotlar reestri.',
    updated: '27.09.2022',
    lead:
      'Илмий даражалар (фалсафа доктори (PhD), фан доктори (DSc)) ва илмий унвонлар (профессор, доцент, катта илмий ходим) бериш ҳамда хорижий давлатларда илмий даража олганлик тўғрисидаги ҳужжатларни тан олиш ва нострификациялаш (эквивалентлигини қайд этиш) бўйича давлат хизматларини амалга ошириш тўғрисида маълумотлар реестри',
    facts: [
      { value: '3 ta', label: 'Davlat xizmati' },
      { value: '12 ta', label: 'Oçiq reestr röyxati' },
    ],
    blocks: [
      {
        type: 'docs',
        icon: 'list',
        title: 'Davlat xizmatlari böyiça reestrlar',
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
      'Oliy attestatsiya komissiyasining «OAK Byulleteni» jurnali: 2016–2026-yillarda çop etilgan sonlarni PDF formatida yuklab oliş.',
    lead:
      'Ўзбекистон Республикаси Олий аттестация комиссияси олий малакали илмий ва илмий-педагог кадрларни аттестациядан ўтказиш масалалари бўйича «ОАК Бюллетени» журналини нашр этади.',
    facts: [
      { value: '42 ta', label: 'Jurnal soni' },
      { value: '2016–2026', label: 'Naşr yillari' },
      { value: '2026 · 2-son', label: 'Sönggi son' },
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
    title: 'Özbekiston Respublikasi Qonunlari',
    description:
      'Oliy attestatsiya komissiyasi faoliyatiga oid Özbekiston Respublikasi qonunlari: “Ta’lim töğrisida”gi va “Ilm-fan va ilmiy faoliyat töğrisida”gi qonunlar.',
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
    title: 'Özbekiston Respublikasi Prezidentining qarorlari va farmonlari',
    description:
      'Oliy attestatsiya komissiyasi faoliyatiga oid Özbekiston Respublikasi Prezidentining farmonlari va qarorlari — 1992-yildagi PF-371-son Farmondan 2026-yildagi PF-98-son Farmongaça.',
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
    title: 'Özbekiston Respublikasi Vazirlar Mahkamasi qarorlari',
    description:
      'Oliy attestatsiya komissiyasi faoliyatiga oid Özbekiston Respublikasi Vazirlar Mahkamasining qarorlari — 1992-yildagi 421-son qarordan 2026-yildagi 161-son qarorgaça.',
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
      'Oliy attestatsiya komissiyasi tomonidan işlab çiqilgan normativ-huquqiy hujjatlar loyihalari — Prezident, Vazirlar Mahkamasi va OAK Rayosati qarorlari loyihalari.',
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
    title: 'Kuçini yöqotgan me’yoriy hujjatlar',
    description:
      'Keyingi qabul qilingan normativ-huquqiy hujjatlar bilan öz kuçini yöqotgan deb topilgan nizomlar va Vazirlar Mahkamasi qarorlari.',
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
      'Ilmiy naşrlar va maqolalarga qöyiladigan texnik talablar, ixtisosliklar pasporti, impakt-faktor mezonlari hamda OAK faoliyatiga oid tartib va qoidalar.',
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
            kind: 'Röyxat',
            date: '02.12.2023',
            title: 'Диссертация автореферати юборилиши шарт бўлган ташкилотлар рўйхати',
            href: 'https://oak.uz/pages/15875',
            action: 'Batafsil',
          },
          {
            kind: 'Yöriqnoma',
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
            kind: 'Tuşuntiriş',
            date: '20.07.2017',
            title: '«Илмий даражалар бериш тартиби тўғрисидаги низом» 5-бандига тушунтириш (4-, 5-, 7-сўзбошлари)',
            href: 'https://oak.uz/pages/4567',
            action: 'Batafsil',
          },
          {
            kind: 'Tuşuntiriş',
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
      'OAK Rayosati tomonidan tasdiqlangan va Özbekiston Respublikasi Adliya vazirligidan röyxatdan ötkazilgan idoraviy normativ hujjatlar: nizomlar, qoidalar va uslubiy körsatmalar.',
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
              { label: 'Röyxatga olingan', text: 'Ўзбекистон Республикаси Адлия вазирлиги томонидан 2017 йил 23 июнда 2893 рақам билан рўйхатдан ўтказилган.' },
            ],
            links: [
              { href: 'https://lex.uz/acts/3244188', action: 'Töliq matn' },
              { href: 'https://oak.uz/userfiles/files/1_%203-47.pdf', pdf: true },
            ],
          },
          {
            kind: 'Nizom',
            title: '“Илмий даражалар бериш тартиби тўғрисида”ги низом',
            notes: [
              { label: 'Tasdiqlangan', text: 'ОАК Раёсатининг 2017 йил 31 майдаги 239/4-сон қарори билан тасдиқланган.' },
              { label: 'Röyxatga olingan', text: 'Ўзбекистон Республикаси Адлия вазирлиги томонидан 2017 йил 23 июнда 2894 рақам билан рўйхатдан ўтказилган.' },
            ],
            links: [
              { href: 'https://lex.uz/acts/3244217', action: 'Töliq matn' },
              { href: 'https://oak.uz/userfiles/files/2_%2048-66.pdf', pdf: true },
            ],
          },
          {
            kind: 'Nizom',
            title: '“Илмий унвонлар бериш тартиби тўғрисида”ги низом',
            notes: [
              { label: 'Tasdiqlangan', text: 'ОАК Раёсатининг 2016 йил 28 апрелдаги 224/8-сон қарори билан тасдиқланган.' },
              { label: 'Özgartirişlar', text: 'ОАК Раёсатининг 2016 йил 9 сентябрдаги 227/5-сон, 2017 йил 31 майдаги 239/5-сон ҳамда 2017 йил 29 августдаги 241/4-сон қарорлари билан қўшимчалар киритилган.' },
              { label: 'Röyxatga olingan', text: 'Ўзбекистон Республикаси Адлия вазирлиги томонидан 2016 йил 3 июнда 2793 рақам, 2016 йил 27 сентябрдаги 2793-1 рақам, 2017 йил 23 июнда 2793-2 рақам ҳамда 2017 йил 12 сентябрдаги 2793-3 рақам билан рўйхатдан ўтказилган.' },
            ],
            links: [
              { href: 'https://lex.uz/acts/2971437', action: 'Töliq matn (№ 2793)' },
              { href: 'https://lex.uz/acts/3035901', action: 'Töliq matn (№ 2793-1)' },
              { href: 'https://lex.uz/docs/3244508', action: 'Töliq matn (№ 2793-2)' },
              { href: 'https://lex.uz/acts/3343480', action: 'Töliq matn (№ 2793-3)' },
              { href: 'https://oak.uz/userfiles/files/3_%2067-89.pdf', pdf: true },
            ],
          },
          {
            kind: 'Nizom',
            title: '“Малакавий имтиҳонларни ўтказиш тартиби тўғрисида”ги низом',
            notes: [
              { label: 'Tasdiqlangan', text: 'ОАК Раёсатининг 2016 йил 28 январдаги 220/2-сон қарори билан тасдиқланган.' },
              { label: 'Özgartirişlar', text: 'ОАК Раёсатининг 2017 йил 31 майдаги 239/6-сон қарорлари билан қўшимчалар киритилган.' },
              { label: 'Röyxatga olingan', text: 'Ўзбекистон Республикаси Адлия вазирлиги томонидан 2016 йил 17 февралда 2764 рақам ҳамда 2017 йил 23 июнда 2764-1 рақам билан рўйхатдан ўтказилган.' },
            ],
            links: [
              { href: 'https://lex.uz/acts/2903347', action: 'Töliq matn (№ 2764)' },
              { href: 'https://lex.uz/acts/3244475', action: 'Töliq matn (№ 2764-1)' },
              { href: 'https://oak.uz/userfiles/files/4_%2090-99.pdf', pdf: true },
            ],
          },
          {
            kind: 'Nizom',
            title: '“Эксперт кенгаши тўғрисида”ги низом',
            notes: [
              { label: 'Tasdiqlangan', text: 'ОАК Раёсатининг 2013 йил 31 январдаги 195/5-сон қарори билан тасдиқланган.' },
              { label: 'Özgartirişlar', text: 'ОАК Раёсатининг 2016 йил 28 январдаги 220/3-сон ҳамда 2017 йил 31 майдаги 239/7-сон қарорлари билан ўзгартиришлар киритилган.' },
              { label: 'Röyxatga olingan', text: 'Ўзбекистон Республикаси Адлия вазирлиги томонидан 2013 йил 25 мартдаги 2443 рақам ва 2016 йил 25 февралдаги 2443-1 рақам ҳамда 2017 йил 23 июндаги 2443-2 рақам билан рўйхатдан ўтказилган.' },
            ],
            links: [
              { href: 'https://lex.uz/acts/2147160', action: 'Töliq matn (№ 2443)' },
              { href: 'https://lex.uz/acts/2906043', action: 'Töliq matn (№ 2443-1)' },
              { href: 'https://lex.uz/acts/3246897', action: 'Töliq matn (№ 2443-2)' },
              { href: 'https://oak.uz/userfiles/files/5_%20100-110.pdf', pdf: true },
            ],
          },
          {
            kind: 'Qoidalar',
            title: 'Диссертация ва диссертация авторефератини расмийлаштириш қоидалари',
            notes: [
              { label: 'Tasdiqlangan', text: 'ОАК Раёсатининг 2015 йил 20 мартдаги 214/8-сон қарори билан тасдиқланган.' },
              { label: 'Özgartirişlar', text: 'ОАК Раёсатининг 2017 йил 31 майдаги 239/8-сон қарори билан ўзгартириш ва қўшимчалар киритилган.' },
              { label: 'Röyxatga olingan', text: 'Ўзбекистон Республикаси Адлия вазирлиги томонидан 2015 йил 14 апрелдаги 2665 рақам ҳамда 2017 йил 23 июндаги 2665-1 рақам билан рўйхатдан ўтказилган.' },
            ],
            links: [
              { href: 'https://lex.uz/acts/2622518', action: 'Töliq matn (№ 2665)' },
              { href: 'https://lex.uz/acts/3244430', action: 'Töliq matn (№ 2665-1)' },
              { href: 'https://oak.uz/userfiles/files/6_%20Amaliyot.pdf', pdf: true },
            ],
          },
          {
            kind: 'Körsatma',
            title: 'Диссертациялар илмий натижаларининг амалиётга жорий қилинишини баҳолаш бўйича услубий кўрсатмалар',
            notes: [
              { label: 'Tasdiqlangan', text: 'ОАК Раёсатининг 2015 йил 20 мартдаги 214/9-сон қарори билан тасдиқланган.' },
              { label: 'Özgartirişlar', text: 'ОАК Раёсатининг 2017 йил 31 майдаги 239/9-сон қарори билан ўзгартиришлар ва қўшимчалар киритилган.' },
              { label: 'Röyxatga olingan', text: 'Ўзбекистон Республикаси Адлия вазирлиги томонидан 2015 йил 14 апрелдаги 2666 рақам ҳамда 2017 йил 23 июндаги 2666-1 рақам билан рўйхатдан ўтказилган.' },
            ],
            links: [
              { href: 'https://lex.uz/acts/2622958', action: 'Töliq matn (№ 2666)' },
              { href: 'https://lex.uz/acts/3244447', action: 'Töliq matn (№ 2666-1)' },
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
    title: 'Özbekiston Respublikasi Hukumatining bitim va xalqaro şartnomalari',
    description:
      'Özbekiston Respublikasi Hukumati tomonidan tuzilgan, ta’lim, malaka va ilmiy darajalarni özaro tan olişga oid bitim va xalqaro şartnomalar.',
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
    section: 'Ilmiy kengaş',
    title: 'Tibbiyot fanlari yönalişi',
    description:
      'Tibbiyot fanlari yönalişi böyiça ilmiy darajalar beruvçi ilmiy kengaşlar röyxati — muassasalar va kengaş şifrlari.',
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
    section: 'Ilmiy kengaş',
    title: 'Ijtimoiy-gumanitar fanlar yönalişi',
    description:
      'Ijtimoiy-gumanitar fanlar yönalişi böyiça ilmiy darajalar beruvçi ilmiy kengaşlar röyxati — muassasalar, kengaş şifrlari va fan tarmoqlari.',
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
    title: 'Matbuot xizmati bilan boğlaniş',
    description:
      'Özbekiston Respublikasi OAK matbuot xizmati bilan boğlaniş: matbuot kotibi, qabul kunlari va vaqti, telefon va elektron poçta.',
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
    title: 'Murojaatlar bilan işlaş',
    heading: 'Жисмоний ва юридик шахслар мурожаатлари билан ишлаш',
    description:
      'OAKga jismoniy va yuridik şaxslar murojaati: yagona telefon va işonç telefoni raqamlari, rahbariyat qabul jadvali, murojaatlar statistikasi va huquqiy asoslar.',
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
    title: 'Veb-saytni yuritiş',
    description:
      'OAK rasmiy veb-saytini yuritiş uçun mas’ul şaxslar: matbuot kotibi va veb-saytga ma’lumotlarni joylaştiriş uçun mas’ul xodim, telefon va elektron poçta.',
    updated: '30.10.2025',
    plain: true,
    lead: 'Расмий веб-сайтга ахборотларни жойлаштириш ва янгилаш бўйича масъул шахслар:',
    blocks: [
      {
        type: 'leaders',
        title: 'Mas’ul şaxslar',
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
    title: 'OAV vakillarini akkreditatsiya qiliş',
    description:
      'OAKda ommaviy axborot vositalari vakillarini akkreditatsiyadan ötkaziş tartibi töğrisidagi Nizom: buyurtmanoma, attestatsiya, guvohnoma, muxbirlarning huquq va majburiyatlari.',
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
    title: 'OAV oliy öquv yurtidan keyingi ta’lim haqida',
    description:
      'Ommaviy axborot vositalarida oliy öquv yurtidan keyingi ta’lim va OAK faoliyati haqida e’lon qilingan materiallar: matbuot anjumanlari, uçraşuvlar va attestatsiya tizimidagi özgarişlar.',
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
    section: 'Ixtisosliklar röyxati',
    title: 'Oliy malakali ilmiy va ilmiy-pedagog kadrlar ixtisosliklari röyxati',
    description:
      'Oliy malakali ilmiy va ilmiy-pedagog kadrlar ixtisosliklari röyxati (nomenklatura): fan tarmoqlari, ixtisoslik guruhlari va ixtisosliklarning şifrlangan kompleks röyxati. 2025-yil naşri, PDF.',
    plain: true,
    lead: 'Олий малакали илмий ва илмий-педагог кадрлар ихтисосликлари рўйхати (номенклатура) – олий малакали илмий ва илмий-педагог кадрларни мақсадли тайёрлаш, уларни аттестациядан ўтказиш, талабгорларнинг илмий даражаси ва илмий унвонларини тасдиқлаш, шунингдек муайян аттестация тадбирларини системали ташкил этиш юзасидан фан тармоқлари, ихтисослик гуруҳлари ва ихтисосликларнинг тизимли равишда шифрланган (рақамланган) комплекс рўйхати.',
    blocks: [
      {
        type: 'docs',
        icon: 'clipboard',
        title: 'Yuklab oliş',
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
    section: 'Ilmiy naşrlar',
    title: 'Ilmiy naşrlar röyxati',
    description:
      'Dissertatsiyalar asosiy ilmiy natijalarini çop etiş tavsiya etilgan ilmiy naşrlar röyxati, unga kiritilgan özgartirişlar va şubhali naşrlar haqidagi ma’lumotlar.',
    updated: '03.08.2026',
    plain: true,
    blocks: [
      {
        type: 'press',
        list: 23,
        title: 'Илмий нашрлар',
        source: 'https://oak.uz/page/23',
        searchLabel: 'Ilmiy naşrlar röyxatidan izlaş',
      },
    ],
  },
  // oakId berilmagan: /page/9 — ro'yxat manzili, /pages/:id yo'naltirishi unga tegishli emas.
  // Materiallar src/data/press.js dagi PRESIDIUM_PRESS da (oak.uz/page/9, 37 ta material).
  'rayosat-majlislari': {
    section: 'Interaktiv xizmatlar',
    title: 'Rayosat majlislari',
    description:
      'Oliy attestatsiya komissiyasi Rayosati majlislari: majlislarni ötkaziş rejalari, navbatdagi majlislar sanasi va kun tartibidagi masalalar.',
    updated: '05.01.2026',
    plain: true,
    blocks: [
      {
        type: 'press',
        list: 9,
        title: 'Раёсат мажлислари',
        source: 'https://oak.uz/page/9',
        searchLabel: 'Rayosat majlislaridan izlaş',
      },
    ],
  },
  // Manba: https://oak.uz/page/8 (ro'yxat sahifasi, 3200+ bet; har kuni yangilanadi).
  // E'lonlar statik saqlanmaydi — server/elonlar.js orqali oak.uz dan jonli olinadi (10 daqiqa kesh).
  'himoya-elonlari': {
    section: 'Himoya e’lonlari',
    title: 'Himoya haqidagi e’lonlar',
    description:
      'Falsafa doktori (PhD) va fan doktori (DSc) ilmiy darajalarini oliş uçun taqdim etilgan dissertatsiyalar himoyasi haqidagi rasmiy e’lonlar.',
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
    title: 'Himoya haqidagi e’lonlar (Mustaqil ilmiy kengaş böyiça)',
    description:
      'Mustaqil ilmiy kengaşlarda böladigan falsafa doktori (PhD) va fan doktori (DSc) dissertatsiyalari himoyasi haqidagi e’lonlar.',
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
    section: 'Ilmiy kengaş',
    title: 'Aniq va tabiiy fanlar yönalişi',
    description:
      'Aniq va tabiiy fanlar yönalişi böyiça ilmiy darajalar beruvçi ilmiy kengaşlar röyxati — muassasalar, kengaş şifrlari va fan tarmoqlari.',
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
    title: 'Xodimlar xatti-harakatiga oid korrupsiyani oldini oliş böyiça murojaat',
    heading: 'Korrupsiyaga qarşi kuraşiş va uning oldini oliş borasida Oliy attestatsiya komissiyasi raisining Murojaatnomasi',
    description:
      'Oliy attestatsiya komissiyasi raisining korrupsiyaga qarşi kuraşiş borasidagi Murojaatnomasi va korrupsiya holatlari böyiça onlayn murojaat yuboriş formasi.',
    lead: 'Hurmatli hamkasblar va OAK a’zolari!',
    intro: [
      'Korrupsiya – jamiyat taraqqiyotiga tösiq bölayotgan eng xavfli illat va buning oqibati esa jamiyatning har bir böğinida özini namoyon etib turadi. Har bir davlatning eng asosiy duşmani, uning buguni va kelajagiga, taraqqiyotiga bolta uradigan illat bu – korrutsiyadur. Biz uzoq yillar davomida bu muammoni tan olmadik, u haqda yetarliça gapirmadik, muhokama qilmadik, yöliga ğov bölmadik. Şu bois korrupsiyaga qarşi kuraş dunyo hamjamiyati oldida turgan dolzarb masalalardan biriga aylangan.',
      'Mamlakatimizda korrupsiyaning oldini oliş va unga qarşi kuraşiş, jamiyatning barça sohalarida korrupsion holatlarni keltirib çiqaruvçi omillarga çek qöyişga qaratilgan keng kölamli islohotlar olib borilmoqda. OAK tomonidan uşbu islohotlar doirasida qator çora-tadbirlar amalga oşirilmoqda. Xususan, bu borada korrupsiyaga qarşi kuraşiş böyiça alohida işçi guruh taşkil etilib, aniq vazifalar belgilab berildi.',
      'Hurmatli hamkasblar! Prezidentimiz ta’biri bilan aytganda, jamiyatimizning barça a’zolari “halollik vaksinasi” bilan emlanmas ekan, öz oldimizga qöygan yuksak marralarga erişa olmaymiz. Şuning uçun barçamiz adolat tamoyillari asosida halol mehnat qilişimiz zarur va şart. Zero, har birimiz umid bildirgan kelajak davomçilarimiz faqat bizdan va faqat bizning amallarimizdan andoza oladi.',
      'Men mazkur murojaatim bilan Sizlarni oliy malakali ilmiy va ilmiy-pedagog kadrlar attestatsiyasi tizimida korrupsion holatlar kuzatilganda yoki şubha tuğdiruvçi va noqonuniy holatlar yuz berganida aloqa kanallarimiz orqali murojaat qilişga çaqirib qolaman.',
    ],
    blocks: [
      { type: 'corruption', icon: 'alert', title: 'Onlayn murojaat yuboriş' },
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
      'Ilmiy darajalar beruvçi ilmiy kengaşlar tomonidan rejalaştirilgan dissertatsiya himoyalari grafigi reestri.',
    blocks: [
      { type: 'status', title: 'Reestr ma’lumotlari hozirça joylaştirilmagan' },
      {
        type: 'note',
        title: 'Izoh',
        text: 'Ma’lumotlar https://interaktiv.oak.uz/ tizimining “Ilmiy darajalar kompleks-tahliliy axborot tizimi”da ilmiy darajalar beruvçi ilmiy kengaşlar tomonidan rejalaştirilgan dissertatsiya himoyalari ma’lumotlari asosida taqdim etilmoqda.',
        link: { title: 'interaktiv.oak.uz tizimiga ötiş', href: 'https://interaktiv.oak.uz/' },
      },
    ],
  },

  ...EXTRA_PAGES,
};
