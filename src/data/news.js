// Yangiliklar va e'lonlar. Ro'yxat saytda saqlanmaydi: ochilishda remote.js bazadan to'ldiradi.
// type: 'yangilik' | 'elon'. image bo'sh bo'lsa logo bilan placeholder.
export const NEWS_TYPES = [
  { value: 'yangilik', label: 'Yangiliklar' },
  { value: 'elon', label: 'E’lonlar' },
];

export const ALL_NEWS = [];

// Bosh sahifadagi "Yangiliklar" bloki faqat yangiliklar bo'limidan
export const NEWS = [];

export const NEWS_ALL_URL = '/yangiliklar';

export const newsId = (item) => item.id ?? item.href.split('/').filter(Boolean).pop();
export const newsUrl = (item) => `${NEWS_ALL_URL}/${newsId(item)}`;
export const getNews = (id) => ALL_NEWS.find((n) => newsId(n) === String(id));
