// "Korrupsiya haqida xabar beriş" portalining admin tahrirlay oladigan matnlari: standart qiymatlar va maydonlar.
// Yagona manba: sayt (src/i18n/corruption.js) ham, admin panel muharriri ham shu fayldan oladi.
// Hech narsaga bog'liq emas (client, server va Vite build'da ishlaydi).
// Admin o'zgartirgan matn settings jadvalida (kalit: corruption_page) saqlanadi; bo'sh qoldirilgani — shu standart matn.

export const CORRUPTION_PAGE_KEY = 'corruption_page';
export const LANGS = ['uz', 'ru', 'en'];

export const GROUPS = [
  { key: 'popup', label: 'Saytga kirgandagi oyna', icon: 'bell', hint: 'Har bir sahifa yuklanişida çiqadigan taklif oynasi' },
  { key: 'page', label: 'Portal sahifasi', icon: 'pages', hint: '/korrupsiya-haqida-xabar sahifasidagi asosiy matnlar' },
  { key: 'home', label: 'Boş sahifadagi blok', icon: 'home', hint: 'Boş sahifa va “Korrupsiyaga qarşi murojaat” sahifasidagi havola bloki' },
  { key: 'flow', label: 'Jarayon bosqiçlari', icon: 'list', hint: '“Xabaringiz bilan nima böladi?” bloki' },
  { key: 'cases', label: 'Qaysi holatlar haqida', icon: 'info', hint: 'Yon paneldagi holatlar röyxati' },
  { key: 'faq', label: 'Köp beriladigan savollar', icon: 'forum', hint: 'Yon paneldagi savol-javoblar' },
];

export const FIELDS = [
  {
    key: 'kp.pop.title',
    group: 'popup',
    label: 'Sarlavha',
    type: 'text',
    max: 160
  },
  {
    key: 'kp.pop.text',
    group: 'popup',
    label: 'Matn',
    type: 'textarea',
    max: 600
  },
  {
    key: 'kp.title',
    group: 'page',
    label: 'Sahifa sarlavhasi',
    type: 'text',
    max: 160
  },
  {
    key: 'kp.lead',
    group: 'page',
    label: 'Kiriş matni (kök banner)',
    type: 'textarea',
    max: 600
  },
  {
    key: 'kp.privacy.text',
    group: 'page',
    label: '“Maxfiylik kafolati” matni',
    type: 'textarea',
    max: 800
  },
  {
    key: 'kp.confirm',
    group: 'page',
    label: 'Tasdiqlaş belgisi matni',
    type: 'textarea',
    max: 600
  },
  {
    key: 'kp.cta.q',
    group: 'home',
    label: 'Savol',
    type: 'text',
    max: 200
  },
  {
    key: 'kp.cta.text',
    group: 'home',
    label: 'Matn',
    type: 'textarea',
    max: 600
  },
  {
    key: 'kp.flow.title',
    group: 'flow',
    label: 'Sarlavha',
    type: 'text',
    max: 160
  },
  {
    key: 'kp.flow',
    group: 'flow',
    label: 'Bosqiçlar',
    type: 'list',
    max: 300,
    items: 12
  },
  {
    key: 'kp.cases.title',
    group: 'cases',
    label: 'Sarlavha',
    type: 'text',
    max: 160
  },
  {
    key: 'kp.cases',
    group: 'cases',
    label: 'Holatlar',
    type: 'pairs',
    max: 300,
    items: 20,
    a: 'Kim',
    b: 'Qanday holat'
  },
  {
    key: 'kp.faq.title',
    group: 'faq',
    label: 'Sarlavha',
    type: 'text',
    max: 160
  },
  {
    key: 'kp.faq',
    group: 'faq',
    label: 'Savol-javoblar',
    type: 'pairs',
    max: 1500,
    items: 20,
    a: 'Savol',
    b: 'Javob',
    long: true
  }
];

export const OPTIONS_DEFAULT = {
  popupEnabled: true,
  popupDelay: 1.6,
  popupImage: '/corruption-popup.jpg',
  homeEnabled: true,
};

export const DEFAULTS = {
  "kp.pop.title": {
    "uz": "Korrupsiya holatiga duç keldingizmi?",
    "ru": "Столкнулись с коррупцией?",
    "en": "Have you encountered corruption?"
  },
  "kp.pop.text": {
    "uz": "Dissertatsiya himoyasi, e’lon joylaştiriş, ilmiy daraja yoki unvon uçun noqonuniy tölov talab qilingan bölsa, bu haqda OAKga xabar bering.",
    "ru": "Если от вас требовали незаконную оплату за защиту диссертации, размещение объявления, учёную степень или звание, сообщите об этом в ВАК.",
    "en": "If you were asked for an illegal payment for a dissertation defence, an announcement, a degree or a title, report it to the HAC."
  },
  "kp.title": {
    "uz": "Korrupsiya haqida xabar beriş",
    "ru": "Сообщить о коррупции",
    "en": "Report corruption"
  },
  "kp.lead": {
    "uz": "OAK va ilmiy attestatsiya jarayonlari bilan boğliq korrupsion holatlar haqida maxfiy xabar bering. Anonim xabar uçun ism, telefon yoki OneID söralmaydi.",
    "ru": "Конфиденциально сообщите о коррупции, связанной с ВАК и процессами научной аттестации. Для анонимного сообщения не нужны имя, телефон или OneID.",
    "en": "Confidentially report corruption related to the HAC and academic attestation. Anonymous reports require no name, phone number or OneID."
  },
  "kp.privacy.text": {
    "uz": "Xabar şifrlangan holda saqlanadi va faqat vakolatli antikorrupsiya mas’uliga körinadi. U şikoyat qilingan xodim yoki ilmiy kengaşga heç qaçon yuborilmaydi. Har bir oçiliş jurnalga yoziladi, xabarni öçirib bölmaydi.",
    "ru": "Сообщение хранится в зашифрованном виде и доступно только уполномоченному антикоррупционному сотруднику. Оно никогда не передаётся сотруднику или учёному совету, на которых подана жалоба. Каждый просмотр записывается в журнал, удалить сообщение невозможно.",
    "en": "The report is stored encrypted and is visible only to the authorised anti-corruption officer. It is never forwarded to the staff member or council it concerns. Every access is logged and reports cannot be deleted."
  },
  "kp.confirm": {
    "uz": "Taqdim etayotgan ma’lumotlarim özimga ma’lum bölgan holatlarga asoslanganini tasdiqlayman. Bila turib yolğon xabar beriş qonunga zid ekanidan xabardorman.",
    "ru": "Подтверждаю, что предоставленные сведения основаны на известных мне фактах. Я осознаю, что заведомо ложное сообщение противоречит закону.",
    "en": "I confirm the information is based on facts known to me. I understand that knowingly false reporting is against the law."
  },
  "kp.cta.q": {
    "uz": "OAK faoliyati bilan boğliq korrupsion holatlarga duç keldingizmi?",
    "ru": "Столкнулись с коррупцией, связанной с деятельностью ВАК?",
    "en": "Have you encountered corruption related to the HAC?"
  },
  "kp.cta.text": {
    "uz": "Noqonuniy tölov talab qiliş, vositaçilik, mansab vakolatini suiiste’mol qiliş yoki boşqa korrupsion holatlar haqida xabar bering.",
    "ru": "Сообщите о вымогательстве, посредничестве, злоупотреблении полномочиями или других коррупционных нарушениях.",
    "en": "Report illegal payment demands, brokering, abuse of office or other corruption."
  },
  "kp.flow.title": {
    "uz": "Xabaringiz bilan nima böladi?",
    "ru": "Что происходит с вашим сообщением?",
    "en": "What happens to your report?"
  },
  "kp.flow": {
    "uz": [
      "Xabar şifrlanib, maxsus raqam bilan röyxatga olinadi",
      "Faqat vakolatli antikorrupsiya mas’uli köradi",
      "Dalillar dastlabki örganiladi",
      "OAK vakolati doirasida xizmat tekşiruvi ötkaziladi",
      "Qonunbuzarlik alomatlari bölsa — vakolatli organlarga yuboriladi",
      "Natija qayd etiladi va sizga holat sahifasida ma’lum qilinadi"
    ],
    "ru": [
      "Сообщение шифруется и регистрируется под уникальным номером",
      "Его видит только уполномоченный антикоррупционный сотрудник",
      "Доказательства проходят предварительное изучение",
      "Проводится служебная проверка в пределах полномочий ВАК",
      "При признаках правонарушения — передаётся в компетентные органы",
      "Результат фиксируется и сообщается вам на странице статуса"
    ],
    "en": [
      "The report is encrypted and registered under a unique number",
      "Only the authorised anti-corruption officer can see it",
      "The evidence is assessed",
      "An internal inquiry is conducted within the HAC’s remit",
      "If there are signs of an offence, it is referred to the competent authorities",
      "The outcome is recorded and shown to you on the status page"
    ]
  },
  "kp.cases.title": {
    "uz": "Qaysi holatlar haqida xabar beriş mumkin?",
    "ru": "О чём можно сообщить?",
    "en": "What can be reported?"
  },
  "kp.cases": {
    "uz": [
      [
        "OAK xodimlari",
        "Pul talab qiliş, navbatni tezlaştiriş"
      ],
      [
        "Ilmiy kengaşlar",
        "Himoya yoki e’lon uçun noqonuniy tölovlar"
      ],
      [
        "Ilmiy kotiblar",
        "Hujjat qabul qilişda sun’iy tösiqlar"
      ],
      [
        "Ilmiy rahbarlar",
        "Noqonuniy tölov talab qiliş"
      ],
      [
        "Ekspertlar va opponentlar",
        "Pul evaziga ijobiy xulosa yoki taqriz"
      ],
      [
        "Vositaçilar",
        "“OAKda tanişim bor” deb pul oliş"
      ],
      [
        "Ilmiy unvonlar",
        "Pul evaziga professor yoki dotsent unvoni va’dasi"
      ]
    ],
    "ru": [
      [
        "Сотрудники ВАК",
        "Вымогательство, ускорение очереди за деньги"
      ],
      [
        "Учёные советы",
        "Незаконные платежи за защиту или объявление"
      ],
      [
        "Учёные секретари",
        "Искусственные препятствия при приёме документов"
      ],
      [
        "Научные руководители",
        "Требование незаконной оплаты"
      ],
      [
        "Эксперты и оппоненты",
        "Положительное заключение или отзыв за деньги"
      ],
      [
        "Посредники",
        "Деньги под предлогом «связей в ВАК»"
      ],
      [
        "Учёные звания",
        "Обещание звания профессора или доцента за деньги"
      ]
    ],
    "en": [
      [
        "HAC staff",
        "Demanding money, jumping the queue"
      ],
      [
        "Academic councils",
        "Illegal payments for a defence or announcement"
      ],
      [
        "Academic secretaries",
        "Artificial obstacles to accepting documents"
      ],
      [
        "Supervisors",
        "Demanding illegal payments"
      ],
      [
        "Experts and opponents",
        "A positive opinion or review for money"
      ],
      [
        "Brokers",
        "Taking money claiming “contacts at the HAC”"
      ],
      [
        "Academic titles",
        "Promising a professor or associate professor title for money"
      ]
    ]
  },
  "kp.faq.title": {
    "uz": "Köp beriladigan savollar",
    "ru": "Частые вопросы",
    "en": "Frequently asked questions"
  },
  "kp.faq": {
    "uz": [
      [
        "Anonim xabar haqiqatan anonimmi?",
        "Ha. Ism, telefon, OneID söralmaydi, IP manzilingiz va brauzer ma’lumotlari saqlanmaydi. Rasmlardagi joylaşuv va qurilma ma’lumotlari olib taşlanadi. Faqat xabar matnida özingiz yozgan ma’lumotlar qoladi."
      ],
      [
        "Xabarim himoyamga ta’sir qiladimi?",
        "Yöq. Xabar şikoyat qilingan xodim yoki ilmiy kengaşga yuborilmaydi va dissertatsiya himoyasi jarayoniga ta’sir qilmaydi. Xabar beruvçini ta’qib qiliş qonun bilan taqiqlangan."
      ],
      [
        "Kodni yöqotib qöysam-çi?",
        "Kod faqat bir marta körsatiladi va tiklanmaydi — u bazada ham oçiq holda saqlanmaydi. Yangi xabar yuborib, unda avvalgi xabar raqamini körsating."
      ],
      [
        "Qança vaqtda körib çiqiladi?",
        "Xabarlar qonunçilikda belgilangan muddatlarda örganiladi. Holat özgarişini va mas’ul xodim javobini holat sahifasida kuzatib borasiz."
      ],
      [
        "Xabarlar öçirib yuborilmaydimi?",
        "Yöq. Tizimda xabarni öçiriş yoki mazmunini özgartiriş imkoniyati yöq, har bir amal özgarmas jurnalga yoziladi."
      ]
    ],
    "ru": [
      [
        "Анонимное сообщение действительно анонимно?",
        "Да. Имя, телефон и OneID не запрашиваются, IP-адрес и данные браузера не сохраняются. Геолокация и данные устройства удаляются из фото. Остаётся только то, что вы сами написали в тексте."
      ],
      [
        "Повлияет ли сообщение на мою защиту?",
        "Нет. Сообщение не передаётся сотруднику или совету, на которых подана жалоба, и не влияет на процесс защиты. Преследование заявителя запрещено законом."
      ],
      [
        "Что если я потеряю код?",
        "Код показывается один раз и не восстанавливается — в базе он не хранится в открытом виде. Отправьте новое сообщение и укажите в нём номер предыдущего."
      ],
      [
        "Сколько длится рассмотрение?",
        "Сообщения рассматриваются в установленные законом сроки. Изменения статуса и ответ сотрудника видны на странице статуса."
      ],
      [
        "Могут ли сообщение удалить?",
        "Нет. В системе нет возможности удалить сообщение или изменить его содержание, каждое действие фиксируется в неизменяемом журнале."
      ]
    ],
    "en": [
      [
        "Is an anonymous report really anonymous?",
        "Yes. No name, phone or OneID is required; your IP address and browser data are not stored. Location and device data are removed from photos. Only what you write yourself remains."
      ],
      [
        "Will my report affect my defence?",
        "No. The report is never forwarded to the person or council it concerns and does not affect the defence process. Retaliation against reporters is prohibited by law."
      ],
      [
        "What if I lose the code?",
        "The code is shown once and cannot be recovered — it is not stored in readable form. Submit a new report and mention the previous report number."
      ],
      [
        "How long does the review take?",
        "Reports are reviewed within the time limits set by law. You can follow status changes and the officer’s reply on the status page."
      ],
      [
        "Can reports be deleted?",
        "No. The system has no way to delete a report or change its content; every action is recorded in a tamper-evident log."
      ]
    ]
  }
};
