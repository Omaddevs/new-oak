import { fail, isIsoDate, safeUrlOrFail, str } from './http';

export function mediaPayload(d) {
  const p = {
    kind: d.kind === 'audio' ? 'audio' : 'video',
    status: d.status === 'draft' ? 'draft' : 'published',
    title: str(d.title, 500),
    date: str(d.date, 10),
    youtube: str(d.youtube, 300) || null,
    src: safeUrlOrFail(d.src, 'Fayl manzili') || null,
    poster: safeUrlOrFail(d.poster, 'Muqova manzili') || null,
    duration: str(d.duration, 12) || null,
  };
  if (p.kind === 'audio') { p.youtube = null; p.poster = null; }
  const errors = {};
  if (p.title.length < 3) errors.title = true;
  if (!isIsoDate(p.date)) errors.date = true;
  if (!p.youtube && !p.src) {
    errors.src = true;
    fail(400, p.kind === 'video' ? 'YouTube havolasi yoki video fayl kerak' : 'Audio fayl kerak', errors);
  }
  if (Object.keys(errors).length) fail(400, 'Belgilangan maydonlarni to‘ldiring', errors);
  return p;
}
