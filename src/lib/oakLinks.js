// Eski oak.uz manzillarini saytning o'z manzillariga aylantirish. Havola chiqaradigan
// barcha joy shu fayldan foydalanadi: ma'lumotlardagi asl oak.uz manzili o'zgarmaydi.
import { PAGES, pageHref, slugByOakId } from '../data/pages';
import { getNews, newsUrl } from '../data/news';

const OAK = String.raw`^https?:\/\/(?:www\.)?oak\.uz`;
const OAK_PAGE = new RegExp(`${OAK}\\/+pages\\/(\\d{1,7})\\/?$`, 'i');
const OAK_OPEN_DATA = new RegExp(`${OAK}\\/+open-data-(degree|rank|nostrification)\\/([1-4])\\/?$`, 'i');
const OAK_LIST = new RegExp(`${OAK}\\/+page\\/(\\d{1,4})\\/?$`, 'i');
const OAK_FILE = new RegExp(`${OAK}\\/+((?:userfiles|images)\\/.+)$`, 'i');
const OAK_HOME = new RegExp(`${OAK}\\/*$`, 'i');
const OAK_OTHER = new RegExp(`${OAK}\\/+(contact|map|corruption|media\\/video|media\\/audio|media\\/img)\\/?$`, 'i');
const OTHER_ROUTES = { contact: '/boglanish', map: '/sayt-xaritasi', corruption: '/korrupsiyaga-qarshi-murojaat', 'media/video': '/mediateka/video', 'media/audio': '/mediateka/audio', 'media/img': '/mediateka/foto' };

/** oak.uz sahifa raqami → saytdagi manzil: statik sahifa, yangilik yoki material */
export function oakTarget(id) {
  const slug = slugByOakId(id);
  if (slug) return pageHref(slug);
  const news = getNews(id);
  return news ? newsUrl(news) : `/material/${id}`;
}

/** Eski ro'yxat raqami → shu ro'yxatni ko'rsatadigan sahifa */
function listTarget(list) {
  if (list === 6) return '/yangiliklar';
  if (list === 5) return '/yangiliklar?tur=elon';
  const slug = Object.keys(PAGES).find((k) => PAGES[k].blocks?.some((b) => (b.type === 'press' || b.type === 'defense') && b.list === list));
  return slug ? pageHref(slug) : `/hujjatlar-arxivi/${list}`;
}

/** Saytda mos sahifasi bor oak.uz manzili → ichki manzil; qolgani o'zgarmaydi */
export function localHref(href) {
  const url = String(href ?? '');
  // Brauzer tab va boshqaruv belgilarini olib tashlaydi: "java\tscript:" ham skript hisoblanadi
  if (/^(javascript|vbscript|data):/i.test(url.replace(/[\u0000- \u007f-\u009f]/g, ''))) return '#';
  const page = url.match(OAK_PAGE);
  if (page) return oakTarget(page[1]);
  const open = url.match(OAK_OPEN_DATA);
  if (open) return `/ochiq-malumotlar/${open[1].toLowerCase()}/${open[2]}`;
  const list = url.match(OAK_LIST);
  if (list) return listTarget(Number(list[1]));
  const file = url.match(OAK_FILE);
  if (file) return `/oak-fayl/${file[1]}`;
  if (OAK_HOME.test(url)) return '/';
  const other = url.match(OAK_OTHER);
  return other ? OTHER_ROUTES[other[1].toLowerCase()] : url;
}

/** Fayl manzili (/files/a.pdf, /oak-fayl/..., /uploads/...): router sahifasi emas */
const isFilePath = (path) => /^\/(oak-fayl|uploads)\//.test(path) || /\.[a-z0-9]{2,5}$/i.test(path.split(/[?#]/)[0]);

/** Router ochadigan ichki sahifa manzilimi */
export const isRoute = (href) => href.startsWith('/') && !href.startsWith('//') && !isFilePath(href);
