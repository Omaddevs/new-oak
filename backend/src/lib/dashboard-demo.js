// Boshqaruv paneli va batafsil sahifalar uchun namunaviy statistika. Faqat demo akkauntda (yoki DASHBOARD_DEMO=1)
// ko'rsatiladi, panelda "Demo ma'lumotlar" belgisi bilan. Bu raqamlar haqiqiy emas; bazaga yozilmaydi.
// Barcha raqamlar bitta kunlik qatordan olinadi: kartadagi son batafsil sahifadagi bilan bir xil chiqadi.
import { addDays, addMonths, CATS, sum, sumDays } from './stats.js';

/** Takrorlanuvchi "tasodifiy" sonlar: sahifa har ochilganda grafik o'zgarmasin */
function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Og'irliklarni aniq jamiga keltiradi: butun sonlar, yig'indisi aynan total */
function fit(weights, total) {
  const w = sum(weights) || 1;
  const out = weights.map((v) => Math.round((v / w) * total));
  if (out.length) out[out.indexOf(Math.max(...out))] += total - sum(out);
  return out;
}

/** fit bilan bir xil, lekin hech bir qiymat cap dan oshmaydi: ortiqchasi eng kichiklariga o'tadi */
function fitCapped(weights, total, cap) {
  const out = fit(weights, total);
  let over = sum(out.map((v) => Math.max(0, v - cap)));
  if (!over) return out;
  out.forEach((v, i) => { out[i] = Math.min(v, cap); });
  for (let guard = 0; over > 0 && guard < out.length; guard += 1) {
    const i = out.indexOf(Math.min(...out));
    const add = Math.min(over, cap - out[i]);
    if (add <= 0) break;
    out[i] += add;
    over -= add;
  }
  return out;
}

const QUERIES = [
  { query: 'oak uz', clicks: 5000, impressions: 5750, ctr: 0.87, position: 1.1 },
  { query: 'oliy attestatsiya komissiyasi', clicks: 3200, impressions: 5000, ctr: 0.64, position: 1.4 },
  { query: 'phd himoya e’lonlari', clicks: 1700, impressions: 8095, ctr: 0.21, position: 3.6 },
  { query: 'ilmiy daraja beriş', clicks: 1000, impressions: 6250, ctr: 0.16, position: 4.8 },
];
const TAIL_QUERIES = [
  'dsc himoya e’lonlari', 'ilmiy kengaşlar röyxati', 'dissertatsiya talablari', 'oak nomzodlik minimumi', 'oak yangiliklar',
  'dissertatsiya avtoreferati', 'ilmiy unvon beriş tartibi', 'phd dissertatsiya himoyasi', 'ilmiy jurnallar röyxati oak', 'doktorlik diplomi tekşiriş',
  'oak diplom', 'oak murojaat', 'professor unvoni talablari', 'dotsent unvoni hujjatlar', 'ilmiy daraja nostrifikatsiya',
  'oak boş sahifa', 'oak nizomi', 'oak rahbariyati', 'himoya e’lonlari 2026', 'oak böş iş örinlari',
  'ilmiy maqola talablari', 'ixtisoslik pasporti', 'ilmiy daraja reyestri', 'oak telefon raqami',
];
const PAGES = [
  ['/', 0.24], ['/elonlar', 0.13], ['/himoya', 0.12], ['/yangiliklar', 0.09], ['/ilmiy-kengashlar', 0.07],
  ['/hujjatlar', 0.06], ['/jurnallar', 0.05], ['/diplom-tekshirish', 0.04], ['/nizom', 0.03], ['/aloqa', 0.03], ['/rahbariyat', 0.02], ['/murojaat', 0.02],
];
const DEVICES = [['MOBILE', 0.64, 7.9], ['DESKTOP', 0.33, 6.8], ['TABLET', 0.03, 8.6]];
const COUNTRIES = [['uzb', 0.87, 6.2], ['rus', 0.04, 14.8], ['kaz', 0.02, 16.1], ['kgz', 0.015, 15.3], ['tjk', 0.012, 15.9], ['tur', 0.008, 22.4], ['usa', 0.006, 27.5]];

const WEEK_CLICKS = [640, 720, 690, 810, 760, 880, 760, 610, 700, 655, 905, 870, 690, 560];
const WEEK = [42610, 23870, 18760];
const PREV_WEEK = [38400, 21900, 15800];
const SEARCH_TOTALS = { clicks: 19400, impressions: 254300 };
const SEARCH_PREVIOUS = { clicks: 17100, impressions: 217900 };
const TOP_COUNTS = [12480, 8340, 5125];
const VIEW_DAYS = 370; // Oylik grafik 12 oyni qamraydi

const dayOf = (iso) => new Date(iso).getUTCDay();
const weekdayFactor = (iso) => ([0, 6].includes(dayOf(iso)) ? 0.62 : 1);

/** Ko'rishlar: { sana: [yangilik, elon, himoya] }. So'nggi ikki hafta kartadagi raqamlarga aniq teng */
export function demoViewDays(today) {
  const rnd = seeded(7741);
  const dates = Array.from({ length: VIEW_DAYS }, (_, k) => addDays(today, -k));
  const perCat = CATS.map((_, c) => {
    const raw = dates.map((d, k) => (PREV_WEEK[c] / 7) * (1 + 0.22 * Math.sin(k / 26 + c)) * weekdayFactor(d) * (0.82 + rnd() * 0.36) * (k === 0 ? 0.5 : 1));
    return [...fit(raw.slice(0, 7), WEEK[c]), ...fit(raw.slice(7, 14), PREV_WEEK[c]), ...raw.slice(14).map(Math.round)];
  });
  return Object.fromEntries(dates.map((d, k) => [d, perCat.map((a) => a[k])]));
}

/** Materiallar: 28 kunlik asos (uchtasi kartadagi "Eng ko'p ko'rilganlar"), boshqa davrlar shundan */
function demoViewItems({ today, from, to, prevFrom, prevTo, news, days }) {
  const rnd = seeded(3301);
  const top = news.filter((n) => n.image).slice(0, 3);
  const topIds = new Set(top.map((n) => n.id));
  const rows = [
    ...top.map((n, i) => ({ news: n, fixed: TOP_COUNTS[i] })),
    ...news.filter((n) => !topIds.has(n.id)).map((n) => ({ news: n })),
    ...Array.from({ length: 40 }, (_, i) => ({ himoya: 1200 + i })),
  ].map((r, i) => ({
    ...r,
    cat: r.himoya ? 2 : r.news.type === 'elon' ? 1 : 0,
    weight: (0.5 + rnd()) / (1 + i * 0.02),
  }));

  const base28 = (c) => {
    const inCat = rows.filter((r) => r.cat === c);
    const total = sumDays(days, addDays(today, -27), today, (v) => v[c]);
    const free = inCat.filter((r) => !r.fixed);
    const spare = total - sum(inCat.map((r) => r.fixed ?? 0));
    // Qolganlari kartadagi uchlikdan oshmaydi: ikkala joyda ham eng ko'p ko'rilganlar bir xil
    fitCapped(free.map((r) => r.weight), spare, TOP_COUNTS[2] - 1).forEach((v, i) => { free[i].base = v; });
    inCat.forEach((r) => { if (r.fixed) r.base = r.fixed; });
  };
  CATS.forEach((_, c) => base28(c));

  // 28 kunda asos o'zgarishsiz; boshqa davrda har material biroz boshqacha, jami esa kunlik qatorga teng
  const window = (start, end, exact) => {
    const out = new Map();
    CATS.forEach((_, c) => {
      const inCat = rows.filter((r) => r.cat === c);
      const total = sumDays(days, start, end, (v) => v[c]);
      fit(inCat.map((r) => r.base * (exact ? 1 : 0.6 + rnd() * 0.8)), total).forEach((v, i) => out.set(inCat[i], v));
    });
    return out;
  };
  const cur = window(from, to, from === addDays(today, -27));
  const prev = window(prevFrom, prevTo, false);

  return rows.map((r) => ({
    key: r.news ? `demo:${r.news.id}` : `demo:himoya:${r.himoya}`,
    title: r.news?.title ?? `Himoya e’loni №${r.himoya}`,
    image: r.news?.image ?? null,
    href: r.news ? `/admin/yangiliklar/${r.news.id}` : null,
    cat: CATS[r.cat].id,
    label: r.himoya ? 'Himoya' : r.cat === 1 ? 'E’lon' : 'Yangilik',
    date: r.news?.date ?? null,
    cur: cur.get(r),
    prev: prev.get(r),
  })).filter((r) => r.cur > 0).sort((a, b) => b.cur - a.cur);
}

export function demoViewsDetail({ today, from, to, prevFrom, prevTo, news }) {
  const byDay = demoViewDays(today);
  return { byDay, items: demoViewItems({ today, from, to, prevFrom, prevTo, news, days: byDay }) };
}

/** Google: kunlar qatori (eski → yangi). So'nggi 28 va undan oldingi 28 kun jami kartadagiga aniq teng */
function demoSearchDaily(today, length = 182) {
  const rnd = seeded(9127);
  const end = addDays(today, -2);
  const dates = Array.from({ length }, (_, k) => addDays(end, -k));
  const noise = (d) => weekdayFactor(d) * (0.85 + rnd() * 0.3);
  const fromEnd = dates.map(noise);
  const clicks = [
    ...[...WEEK_CLICKS].reverse(),
    ...fit(fromEnd.slice(14, 28), SEARCH_TOTALS.clicks - sum(WEEK_CLICKS)),
    ...fit(fromEnd.slice(28, 56), SEARCH_PREVIOUS.clicks),
    ...fromEnd.slice(56).map((n) => Math.round(580 * n)),
  ];
  const ratio = clicks.map(() => 12 + rnd() * 2.2);
  const shows = clicks.map((c, k) => c * ratio[k]);
  const impressions = [
    ...fit(shows.slice(0, 28), SEARCH_TOTALS.impressions),
    ...fit(shows.slice(28, 56), SEARCH_PREVIOUS.impressions),
    ...shows.slice(56).map(Math.round),
  ];
  return dates.map((date, k) => ({
    date,
    clicks: clicks[k],
    impressions: impressions[k],
    ctr: clicks[k] / Math.max(1, impressions[k]),
    position: 7.2 + rnd() * 1.6 + k * 0.004,
  })).reverse();
}

/** So'rovlar va boshqa kesimlar 28 kunlik asosdan, tanlangan davr jamiga mutanosib */
export function demoSearchDetail({ today, days }) {
  const rnd = seeded(5521 + days);
  const all = demoSearchDaily(today);
  const daily = all.slice(-days * 2);
  const cur = daily.slice(-days);
  const prev = daily.slice(0, days);
  const total = (rows) => {
    const clicks = sum(rows.map((d) => d.clicks));
    const impressions = sum(rows.map((d) => d.impressions));
    return { clicks, impressions, ctr: clicks / Math.max(1, impressions), position: sum(rows.map((d) => d.position * d.impressions)) / Math.max(1, impressions) };
  };
  const totals = total(cur);
  const previous = total(prev);
  const exact = days === 28;
  const clickK = totals.clicks / SEARCH_TOTALS.clicks;
  const showK = totals.impressions / SEARCH_TOTALS.impressions;
  const tailRnd = seeded(1423);
  const base = [
    ...QUERIES,
    ...TAIL_QUERIES.map((query, i) => {
      const clicks = Math.round(900 / (1 + i * 0.28) * (0.85 + tailRnd() * 0.3));
      return { query, clicks, impressions: Math.round(clicks * (14 + tailRnd() * 22)), position: 3 + i * 0.55 + tailRnd() * 2 };
    }),
  ];
  const scaled = (r, spread) => {
    const jc = spread ? 0.75 + rnd() * 0.5 : 1;
    const ji = spread ? 0.8 + rnd() * 0.4 : 1;
    const clicks = Math.max(0, Math.round(r.clicks * clickK * jc));
    const impressions = Math.max(clicks, Math.round(r.impressions * showK * ji));
    return { clicks, impressions, ctr: clicks / Math.max(1, impressions), position: spread ? r.position * (0.92 + rnd() * 0.16) : r.position };
  };
  const queries = base.map((r) => {
    const now = scaled(r, !exact);
    // Oldingi davr: asos jami nisbatida (scaled o'zi joriy davrga ko'paytiradi)
    const before = scaled({ ...r, clicks: r.clicks * (previous.clicks / totals.clicks), impressions: r.impressions * (previous.impressions / totals.impressions) }, true);
    return { query: r.query, ...now, prev: before };
  });
  const share = (name, s, position) => {
    const clicks = Math.round(totals.clicks * s);
    const impressions = Math.round(totals.impressions * s);
    return { key: name, clicks, impressions, ctr: clicks / Math.max(1, impressions), position };
  };
  const pageSite = 'https://oak.uz';
  return {
    site: 'sc-domain:oak.uz',
    range: { start: cur[0].date, end: cur.at(-1).date },
    previousRange: { start: prev[0].date, end: prev.at(-1).date },
    daily: cur,
    totals,
    previous,
    queries,
    pages: PAGES.map(([path, s], i) => share(`${pageSite}${path}`, s, 3 + i * 0.9)),
    devices: DEVICES.map(([d, s, p]) => share(d, s, p)),
    countries: COUNTRIES.map(([c, s, p]) => share(c, s, p)),
  };
}

/** Oylar bo'yicha kelgan murojaatlar: 0 — joriy oy, 1 — o'tgan oy, ... */
const APPEAL_MONTHS = [312, 294, 283, 247, 261, 238, 226, 241, 219, 205, 212, 198];

export function demoAppealsDetail({ from, to, prevFrom, prevTo, months }) {
  const rnd = seeded(6143);
  const spread = (start, end, total) => {
    const dates = [];
    for (let d = start; d <= end; d = addDays(d, 1)) dates.push(d);
    return Object.fromEntries(fit(dates.map((d) => weekdayFactor(d) * (0.7 + rnd() * 0.6)), total).map((v, i) => [dates[i], v]));
  };
  const came = sum(APPEAL_MONTHS.slice(0, months));
  const before = sum(APPEAL_MONTHS.slice(months, months * 2));
  const closedNow = Math.round(came * 0.96);
  const closedBefore = Math.round(before * 0.94);
  const pending = 6;
  const finished = came - pending;
  const rejected = Math.round(finished * 0.09);
  const corruption = Math.round(came * 0.07);
  return {
    came: { ...spread(prevFrom, prevTo, before), ...spread(from, to, came) },
    closed: { ...spread(prevFrom, prevTo, closedBefore), ...spread(from, to, closedNow) },
    byStatus: { new: 2, in_progress: 4, done: finished - rejected, rejected },
    byKind: { contact: came - corruption, chat: corruption },
    pending,
    avgCloseHours: 31.4,
  };
}

/** Auditoriya (7 kun): sahifalar, davlatlar, manbalar. Har ro'yxat jami kartadagi haftalik ko'rishlarga teng */
const AUD_PAGES = [
  ['/', 'Boş sahifa', 0.27], ['/himoya-elonlari', null, 0.16], ['/yangiliklar', 'Yangiliklar', 0.12],
  ['/hujjatlar-arxivi', null, 0.08], ['/ochiq-malumotlar', null, 0.05], ['/mediateka/video', null, 0.04],
  ['/boglanish', null, 0.03], ['/korrupsiyaga-qarshi-murojaat', null, 0.02],
];
const AUD_COUNTRIES = [
  ['UZ', 'Özbekiston', 0.842], ['RU', 'Rossiya', 0.046], ['KZ', 'Qozoğiston', 0.024], ['US', 'AQŞ', 0.018],
  ['TJ', 'Tojikiston', 0.012], ['KG', 'Qirğiziston', 0.011], ['TR', 'Turkiya', 0.009], ['DE', 'Germaniya', 0.007],
  ['KR', 'Janubiy Koreya', 0.006], ['GB', 'Buyuk Britaniya', 0.004],
];
const AUD_SOURCES = [
  ['direct', 'Töğridan-töğri kirganlar', 0.46], ['search', 'Qidiruv tizimlari', 0.36],
  ['social', 'Ijtimoiy tarmoqlar', 0.13], ['referral', 'Boşqa saytlar', 0.05],
];
const AUD_REFERRERS = [['google.com', 0.31], ['t.me', 0.09], ['yandex.ru', 0.05], ['facebook.com', 0.025], ['edu.uz', 0.018], ['instagram.com', 0.012]];

export function demoAudience(total) {
  const pages = fit(AUD_PAGES.map((p) => p[2]), Math.round(total * 0.77));
  const countries = fit(AUD_COUNTRIES.map((c) => c[2]), Math.round(total * 0.979));
  const sources = fit(AUD_SOURCES.map((s) => s[2]), total);
  return {
    pages: AUD_PAGES.map(([path, label], i) => ({ key: path, label: label ?? path, value: pages[i] })),
    countries: AUD_COUNTRIES.map(([code, label], i) => ({ key: code, code, label, value: countries[i] })),
    sources: AUD_SOURCES.map(([key, label], i) => ({ key, label, value: sources[i] })),
    referrers: AUD_REFERRERS.map(([host, s]) => ({ key: host, label: host, value: Math.round(total * s) })),
  };
}

/** Oylar bo'yicha rad etilgan murojaatlar ulushi: 0 — joriy oy */
const REJECT_SHARE = [0.09, 0.07, 0.1, 0.08, 0.06, 0.09, 0.14, 0.12, 0.15, 0.11, 0.13, 0.16];

export function demoStats({ today, monthKeys, monthLabel, monthTitle, latestNews, periods }) {
  const days = demoViewDays(today);
  const columnsOf = (cols) => cols.map(({ label, title, from, to }) => ({
    label,
    title,
    parts: CATS.map((_, c) => sumDays(days, from, to, (v) => v[c])),
  }));
  const flow = Object.fromEntries(Object.entries(periods).map(([id, cols]) => [id, { columns: columnsOf(cols), initial: cols.length - 2 }]));

  const top = latestNews.slice(0, 3).map((n, i) => ({
    key: `demo:${n.id}`,
    title: n.title,
    image: n.image,
    href: `/admin/yangiliklar/${n.id}`,
    category: n.type === 'elon' ? 'E’lon' : 'Yangilik',
    date: n.date,
    count: TOP_COUNTS[i],
    news: true,
  }));

  const daily = demoSearchDaily(today).slice(-28);
  const pending = 6;
  // Faqat joriy oyda ochiq murojaatlar bor; monthKeys eski → yangi tartibda
  const months = monthKeys.map((key, i) => {
    const back = monthKeys.length - 1 - i;
    const came = APPEAL_MONTHS[back] ?? 0;
    const open = back === 0 ? pending : 0;
    const rejected = Math.round((came - open) * REJECT_SHARE[back]);
    return { key, label: monthLabel(key), title: monthTitle(key), done: came - open - rejected, rejected, open };
  });
  const thisMonth = months.at(-1);
  return {
    demo: true,
    views: {
      week: WEEK,
      prevWeek: PREV_WEEK,
      flow,
      top,
      days: Object.fromEntries(Object.entries(days).map(([d, v]) => [d, sum(v)])),
    },
    appeals: {
      month: APPEAL_MONTHS[0],
      prevMonth: APPEAL_MONTHS[1],
      byStatus: { new: 2, in_progress: 4, done: thisMonth.done, rejected: thisMonth.rejected },
      statusScope: 'Bu oy',
      months,
    },
    search: {
      totals: SEARCH_TOTALS,
      previous: SEARCH_PREVIOUS,
      range: { start: daily[0].date, end: daily.at(-1).date },
      daily,
      queries: QUERIES,
    },
    searchError: null,
    audience: demoAudience(sum(WEEK)),
  };
}
