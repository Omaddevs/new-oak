// Kontentni backend'dan (admin panel bazasi) yuklash. Sayt ochilishida bir marta chaqiriladi.
// Statik ma'lumotlar (news.js, pages.js, ...) joyida almashtiriladi, shuning uchun komponentlar o'zgarmaydi.
// Backend ishlamasa yoki javob kechiksa — sayt statik ma'lumotlar bilan ochiladi.
import * as CONTENT from './content';
import { ALL_NEWS, NEWS } from './news';
import { PRESS_LISTS } from './press';
import { PAGES } from './pages';
import { ALBUMS, AUDIOS, VIDEOS, buildAlbums } from './media';

const TIMEOUT = 3000;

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

function apply(data) {
  Object.entries(SETTINGS).forEach(([key, target]) => fill(target, data.settings?.[key]));
  fill(ALL_NEWS, data.news);
  fill(NEWS, ALL_NEWS.filter((n) => n.type === 'yangilik'));
  Object.entries(PRESS_LISTS).forEach(([list, target]) => fill(target, data.press?.[list]));
  fill(PAGES, data.pages);
  fill(VIDEOS, data.videos);
  fill(AUDIOS, data.audios);
  fill(ALBUMS, buildAlbums());
}

export async function loadRemoteContent() {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT);
  try {
    const res = await fetch('/api/public/site', { signal: ctrl.signal, headers: { Accept: 'application/json' } });
    // Statik hostingda SPA fallback index.html qaytarishi mumkin
    if (!res.ok || !res.headers.get('content-type')?.includes('json')) return false;
    const data = await res.json();
    if (!Array.isArray(data.news) || !data.pages) return false;
    apply(data);
    return true;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
