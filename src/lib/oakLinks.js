// oak.uz manzillarini saytning o'z manzillariga aylantirish. Havola chiqaradigan
// barcha joy shu fayldan foydalanadi: ma'lumotlardagi asl oak.uz manzili o'zgarmaydi.
import { pageHref, slugByOakId } from '../data/pages';
import { getNews, newsUrl } from '../data/news';

const OAK = String.raw`^https?:\/\/(?:www\.)?oak\.uz\/+`;
const OAK_PAGE = new RegExp(`${OAK}pages\\/(\\d{1,7})\\/?$`, 'i');
const OAK_OPEN_DATA = new RegExp(`${OAK}open-data-(degree|rank|nostrification)\\/([1-4])\\/?$`, 'i');

/** oak.uz sahifa raqami → saytdagi manzil: statik sahifa, yangilik yoki material */
export function oakTarget(id) {
  const slug = slugByOakId(id);
  if (slug) return pageHref(slug);
  const news = getNews(id);
  return news ? newsUrl(news) : `/material/${id}`;
}

/** Saytda mos sahifasi bor oak.uz manzili → ichki manzil; qolgani o'zgarmaydi */
export function localHref(href) {
  const url = String(href ?? '');
  const page = url.match(OAK_PAGE);
  if (page) return oakTarget(page[1]);
  const open = url.match(OAK_OPEN_DATA);
  return open ? `/ochiq-malumotlar/${open[1].toLowerCase()}/${open[2]}` : url;
}

/** Fayl manzili (/files/a.pdf, /oak-fayl/..., /uploads/...): router sahifasi emas */
const isFilePath = (path) => /^\/(oak-fayl|uploads)\//.test(path) || /\.[a-z0-9]{2,5}$/i.test(path.split(/[?#]/)[0]);

/** Router ochadigan ichki sahifa manzilimi */
export const isRoute = (href) => href.startsWith('/') && !href.startsWith('//') && !isFilePath(href);
