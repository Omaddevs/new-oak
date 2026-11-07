import { useCallback, useEffect, useRef, useState } from 'react';

const asJson = async (res) => {
  if (!res.ok || !res.headers.get('content-type')?.includes('json')) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

const post = (url, body) => fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
}).then(asJson);

// Bir vaqtdagi takroriy so'rovni birlashtiradi: cookie hali yo'q paytda (birinchi tashrif, StrictMode)
// ikkita so'rov ketsa, bitta odam ikki xil tashrif buyuruvchi bo'lib hisoblanardi
const opening = new Map();
function openNews(id) {
  if (!opening.has(id)) {
    opening.set(id, post('/api/views', { kind: 'news', ref: id }).finally(() => opening.delete(id)));
  }
  return opening.get(id);
}

/**
 * Yangilik sahifasi: ko'rishni yozadi, hisoblagichlar va like holatini beradi.
 * status: 'loading' | 'ready' | 'off' (backend yo'q — like ko'rsatilmaydi)
 */
export function useNewsEngagement(id, item) {
  const [state, setState] = useState({ id: null });
  const busy = useRef(false);

  useEffect(() => {
    if (!item) return undefined;
    let alive = true;
    openNews(id)
      .then((r) => {
        if (!alive) return;
        if (typeof r.likes !== 'number') { setState({ id, status: 'off' }); return; }
        // Ro'yxatga qaytganda kartalar ham yangi sonni ko'rsatadi
        Object.assign(item, { views: r.views, likes: r.likes });
        setState({ id, status: 'ready', views: r.views, likes: r.likes, liked: r.liked });
      })
      .catch(() => { if (alive) setState({ id, status: 'off' }); });
    return () => { alive = false; };
  }, [id, item]);

  const current = state.id === id ? state : { status: 'loading', views: item?.views, likes: item?.likes, liked: false };

  const toggleLike = useCallback(async () => {
    if (busy.current || current.status !== 'ready') return;
    busy.current = true;
    const liked = !current.liked;
    // Javobni kutmasdan ko'rsatiladi; xato bo'lsa oldingi holatga qaytadi
    setState({ ...current, id, liked, likes: Math.max(0, current.likes + (liked ? 1 : -1)) });
    try {
      const r = await post(`/api/news/${encodeURIComponent(id)}/like`, { liked });
      item.likes = r.likes;
      setState((s) => (s.id === id ? { ...s, views: r.views, likes: r.likes, liked: r.liked } : s));
    } catch {
      setState((s) => (s.id === id ? current : s));
    } finally {
      busy.current = false;
    }
  }, [current, id, item]);

  return { ...current, toggleLike };
}
