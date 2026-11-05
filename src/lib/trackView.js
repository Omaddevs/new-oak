import { useEffect } from 'react';

/** Sahifa ko'rilganini backend'ga bildiradi (admin paneldagi statistika uchun). Xato saytga ta'sir qilmaydi */
export function useTrackView(kind, ref, enabled = true) {
  useEffect(() => {
    if (!enabled || !ref) return;
    fetch('/api/views', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, ref: String(ref) }),
      keepalive: true,
    }).catch(() => {});
  }, [kind, ref, enabled]);
}
