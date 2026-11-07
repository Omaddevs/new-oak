import { assertSameOrigin, clientKey, fail, limited, readJson, route } from '@/lib/http';
import { newsEngagement, setNewsLike } from '@/lib/news-engagement';
import { visitorOf } from '@/lib/visitor';

// Bitta IP ortida ko'p odam bo'lishi mumkin; bu chegara faqat sun'iy oshirishga to'siq
const MAX_LIKES_PER_IP = 200;
const DAY_MS = 86400000;

/** POST /api/news/:id/like { liked: boolean } → { ok, views, likes, liked } */
export const POST = route(async (req, ctx) => {
  assertSameOrigin(req);
  const ip = clientKey(req);
  if (limited(`likes:${ip}`, 60, 60000)) fail(429, 'Juda ko‘p urinish. Birozdan so‘ng qayta urining');
  const { id } = await ctx.params;
  const { liked } = await readJson(req, 256);
  if (typeof liked !== 'boolean') fail(400, 'Noto‘g‘ri ma’lumot');
  // Cookie sahifa ochilganda beriladi: usiz kelgan so'rov soxta like yaratmasin
  const visitor = visitorOf(req);
  if (visitor.fresh) fail(409, 'Sahifani yangilab, qayta urining');

  const current = newsEngagement(id, visitor.id) ?? fail(404, 'Yangilik topilmadi');
  if (liked !== current.liked) {
    if (liked && limited(`likeip:${ip}|${id}`, MAX_LIKES_PER_IP, DAY_MS)) fail(429, 'Juda ko‘p urinish. Birozdan so‘ng qayta urining');
    setNewsLike(id, visitor.id, liked);
  }
  return { ok: true, ...newsEngagement(id, visitor.id) };
});
