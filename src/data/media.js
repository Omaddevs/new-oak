// Mediateka (/mediateka/:tur) — Foto, Video, Audio bo'limlari.
// Manba: https://oak.uz/media/video, /media/img, /media/audio — 05.11.2026 holatiga
// oak.uz da bu bo'limlar bo'sh, shuning uchun video va audio ro'yxatlari hozircha bo'sh.
import { ALL_NEWS, newsUrl } from './news.js';
import { t } from '../i18n';

export const MEDIA_TABS = [
  { value: 'foto', label: t('media.photo'), icon: 'image' },
  { value: 'video', label: t('media.video'), icon: 'play' },
  { value: 'audio', label: t('media.audio'), icon: 'volume' },
];
export const MEDIA_DEFAULT_TAB = 'video';
export const mediaUrl = (tab = MEDIA_DEFAULT_TAB) => `/mediateka/${tab}`;

/*
 * Videolar. Har bir element:
 *   { title: 'Sarlavha', date: '31.10.2026', youtube: 'dQw4w9WgXcQ' }   — YouTube ID (yoki to'liq havola)
 *   { title: 'Sarlavha', date: '31.10.2026', src: '/media/video.mp4', poster: '/media/poster.jpg' }
 * Ixtiyoriy: poster (muqova rasmi), duration: '3:45', views: 120
 */
export const VIDEOS = [];

/*
 * Audiolar:
 *   { title: 'Sarlavha', date: '31.10.2026', src: '/media/audio.mp3', duration: '12:05' }
 */
export const AUDIOS = [];

/** Fotoalbomlar — rasmi bor yangiliklardan avtomatik yig'iladi (muqova + galereya) */
export const buildAlbums = () => ALL_NEWS
  .map((n) => ({
    title: n.title,
    date: n.date,
    href: newsUrl(n),
    images: [...new Set([n.image, ...(n.images || [])].filter(Boolean))],
  }))
  .filter((a) => a.images.length);

export const ALBUMS = buildAlbums();

/** "https://youtu.be/ID", "youtube.com/watch?v=ID" yoki shunchaki "ID" -> "ID" */
export const youtubeId = (v) => {
  if (!v) return null;
  const m = String(v).match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  if (m) return m[1];
  // Iframe manziliga tushadi: faqat haqiqiy video identifikatori o'tadi
  return /^[\w-]{11}$/.test(String(v)) ? String(v) : null;
};
