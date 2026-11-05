// Boshqaruv paneli uchun namunaviy statistika. Faqat demo akkauntda (yoki DASHBOARD_DEMO=1) ko'rsatiladi,
// panelda "Demo ma'lumotlar" belgisi bilan. Bu raqamlar haqiqiy emas; bazaga yozilmaydi.

/** Takrorlanuvchi "tasodifiy" sonlar: sahifa har ochilganda grafik o'zgarmasin */
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

const QUERIES = [
  { query: 'oak uz', clicks: 5000, impressions: 5750, ctr: 0.87, position: 1.1 },
  { query: 'oliy attestatsiya komissiyasi', clicks: 3200, impressions: 5000, ctr: 0.64, position: 1.4 },
  { query: 'phd himoya e’lonlari', clicks: 1700, impressions: 8095, ctr: 0.21, position: 3.6 },
  { query: 'ilmiy daraja berish', clicks: 1000, impressions: 6250, ctr: 0.16, position: 4.8 },
];

const WEEK_CLICKS = [640, 720, 690, 810, 760, 880, 760, 610, 700, 655, 905, 870, 690, 560];

export function demoStats({ today, monthKeys, monthLabel, latestNews, periods }) {
  const rnd = seeded(20261105);
  const day = (k) => new Date(Date.parse(today) - k * 86400000).toISOString().slice(0, 10);

  // Murojaatlar: 30 hafta, o'rtada cho'qqi (rasmdagi to'lqin shakli)
  const weeks = Array.from({ length: 30 }, (_, i) => {
    const wave = Math.exp(-((i - 15) ** 2) / 34);
    return {
      label: `${i + 1}-hafta`,
      up: Math.round(8 + wave * 62 + rnd() * 16),
      down: Math.round(6 + wave * 26 + rnd() * 12),
    };
  });

  const MONTHLY = [
    [52000, 30000, 18000],
    [42000, 26000, 12000],
    [32400, 24900, 15200],
    [32800, 27400, 24400],
    [21000, 12000, 7000],
    [9800, 5400, 3100],
  ];
  const columnsOf = (cols, partsAt) => cols.map(({ label, title }, i) => ({ label, title, parts: partsAt(i) }));
  const randomParts = (base) => [0.5, 0.3, 0.2].map((share) => Math.round(base * share * (0.55 + rnd() * 0.9)));
  const flow = {
    kun: { columns: columnsOf(periods.kun, () => randomParts(2600)), initial: 12 },
    hafta: { columns: columnsOf(periods.hafta, () => randomParts(18000)), initial: 6 },
    oy: { columns: columnsOf(periods.oy, (i) => MONTHLY[i]), initial: 3 },
  };

  const counts = [12480, 8340, 5125];
  const top = latestNews.slice(0, 3).map((n, i) => ({
    key: `demo:${n.id}`,
    title: n.title,
    image: n.image,
    href: `/admin/yangiliklar/${n.id}`,
    category: n.type === 'elon' ? 'E’lon' : 'Yangilik',
    date: n.date,
    count: counts[i],
    news: true,
  }));

  const groupSizes = [109300, 84100, 60900];
  return {
    demo: true,
    views: {
      week: [42610, 23870, 18760],
      prevWeek: [38400, 21900, 15800],
      flow,
      top,
    },
    appeals: {
      columns: weeks,
      labels: [2, 9, 16, 23, 28].map((index, i) => ({ index, text: monthLabel(monthKeys[Math.min(5, i + 1)]) })),
      month: 312,
      prevMonth: 294,
      pending: 6,
    },
    search: {
      totals: { clicks: 19400, impressions: 254300 },
      previous: { clicks: 17100, impressions: 217900 },
      daily: WEEK_CLICKS.map((clicks, i) => ({ date: day(15 - i), clicks, impressions: clicks * 12 })),
      queries: QUERIES,
      topDaily: QUERIES.slice(0, 3).map((q, i) => ({
        query: q.query,
        impressions: groupSizes[i],
        series: Array.from({ length: 14 }, () => Math.round(20 + rnd() * 100)),
      })),
    },
    searchError: null,
    insight: {
      icon: 'eye',
      title: 'E’lonlar ko‘rishlari +18%',
      text: 'Bu hafta e’lonlar o‘tgan haftadagidan 18% ko‘proq ko‘rildi.',
      href: '/admin/yangiliklar',
    },
  };
}
