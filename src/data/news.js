// Yangiliklar va e'lonlar. Ro'yxat saytda saqlanmaydi: ochilishda remote.js bazadan to'ldiradi.
// type: 'yangilik' | 'elon'. image bo'sh bo'lsa logo bilan placeholder.
import { t } from '../i18n';

export const NEWS_TYPES = [
  { value: 'yangilik', label: t('list.news') },
  { value: 'elon', label: t('list.elon') },
];

export const ALL_NEWS = [];

// Bosh sahifadagi "Yangiliklar" bloki faqat yangiliklar bo'limidan
export const NEWS = [];

export const NEWS_ALL_URL = '/yangiliklar';

export const newsId = (item) => item.id ?? item.href.split('/').filter(Boolean).pop();
export const newsUrl = (item) => `${NEWS_ALL_URL}/${newsId(item)}`;
export const getNews = (id) => ALL_NEWS.find((n) => newsId(n) === String(id));
