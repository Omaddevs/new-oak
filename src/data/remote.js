// Kontentni backend'dan (admin panel bazasi) yuklash. Sayt ochilishida bir marta chaqiriladi.
// Yagona manba — baza: admin o'chirgan narsa saytda qolmasin. Backend javob bermasa sayt ochilmaydi (SiteUnavailable).
import * as CONTENT from './content';
import { ALL_NEWS, NEWS, newsId } from './news';
import { PRESS_LISTS } from './press';
import { PAGES } from './pages';
import { ALBUMS, AUDIOS, VIDEOS, buildAlbums } from './media';
import { localizeData } from '../i18n';
import { applyCorruptionPage } from './corruption';

const TIMEOUT = 15000; // Sekin internetda ham kontent yetib kelsin: boshqa manba yo'q

// Demo build (VITE_DEMO=1, backend'siz): kontent public/demo/ dagi JSON nusxadan olinadi
const DEMO = import.meta.env.VITE_DEMO === '1';
const SITE_URL = DEMO ? '/demo/site.json' : '/api/public/site';
const STATS_URL = DEMO ? '/demo/news-stats.json' : '/api/news/stats';

// Backend sozlama kaliti → content.js eksporti (backend/src/lib/settings-meta.js bilan bir xil)
const SETTINGS = {
  org: CONTENT.ORG,
  socials: CONTENT.SOCIALS,
  nav: CONTENT.NAV,
  section_menus: CONTENT.SECTION_MENUS,
  quick_links: CONTENT.QUICK_LINKS,
  hero_text: CONTENT.HERO_TEXT,
  hero_cards: CONTENT.HERO_CARDS,
  hero_platforms: CONTENT.HERO_PLATFORMS,
  services: CONTENT.SERVICES,
  publications: CONTENT.PUBLICATIONS,
  strategy: CONTENT.STRATEGY,
  open_data: CONTENT.OPEN_DATA,
  stats: CONTENT.STATS,
  fields: CONTENT.FIELDS,
  partners: CONTENT.PARTNERS,
  faq: CONTENT.FAQ,
};

/** Massiv yoki obyektni joyida almashtiradi; shakl mos kelmasa tegmaydi */
function fill(target, source) {
  if (!source || typeof source !== 'object' || Array.isArray(target) !== Array.isArray(source)) return;
  if (Array.isArray(target)) {
    target.length = 0;
    source.forEach((x) => target.push(x));
  } else {
    Object.keys(target).forEach((k) => delete target[k]);
    Object.assign(target, source);
  }
}

function apply(raw) {
  // Korrupsiya portali matnlari xom holda: til bo'yicha tanlov va kirillga o'girish i18n'da
  applyCorruptionPage(raw.settings?.corruption_page);
  // Bazadagi matnlar tanlangan tilga (yozuvga) keltiriladi; havola va identifikatorlar o'zgarmaydi
  const data = localizeData(raw);
  Object.entries(SETTINGS).forEach(([key, target]) => fill(target, data.settings?.[key]));
  fill(ALL_NEWS, data.news);
  fill(NEWS, ALL_NEWS.filter((n) => n.type === 'yangilik'));
  fill(PRESS_LISTS, data.press);
  fill(PAGES, data.pages);
  fill(VIDEOS, data.videos);
  fill(AUDIOS, data.audios);
  fill(ALBUMS, buildAlbums());
}

/** Kartalardagi ko'rishlar va layklar soni. Olinmasa kartalarda shunchaki ko'rinmaydi */
async function fetchNewsStats(signal) {
  try {
    const res = await fetch(STATS_URL, { signal, headers: { Accept: 'application/json' } });
    if (!res.ok || !res.headers.get('content-type')?.includes('json')) return null;
    return (await res.json()).stats ?? null;
  } catch {
    return null;
  }
}

async function fetchSite(signal) {
  const res = await fetch(SITE_URL, { signal, headers: { Accept: 'application/json' } });
  // Statik hostingda SPA fallback index.html qaytarishi mumkin
  if (!res.ok || !res.headers.get('content-type')?.includes('json')) return false;
  const data = await res.json();
  if (!Array.isArray(data.news) || !data.pages || !data.press) return false;
  // Sozlamaning boshqa nusxasi yo'q: bittasi yetishmasa komponentlar buziladi, shuning uchun sayt ochilmaydi
  const complete = Object.entries(SETTINGS).every(([key, target]) => {
    const value = data.settings?.[key];
    return value && typeof value === 'object' && Array.isArray(value) === Array.isArray(target);
  });
  if (!complete) return false;
  apply(data);
  return true;
}

export async function loadRemoteContent() {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const [loaded, stats] = await Promise.all([fetchSite(ctrl.signal), fetchNewsStats(ctrl.signal)]);
    if (stats) ALL_NEWS.forEach((n) => Object.assign(n, stats[newsId(n)]));
    return loaded;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
