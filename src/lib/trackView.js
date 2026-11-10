import { useEffect, useRef } from 'react';

/**
 * Sahifa ko'rilganini backend'ga bildiradi (admin paneldagi statistika uchun). Xato saytga ta'sir qilmaydi.
 * onResult: backend qaytargan joriy hisoblagichlar ({ views, ... }), shu ko'rish ham hisobga olingan
 */
export function useTrackView(kind, ref, enabled = true, onResult) {
  const result = useRef(onResult);
  result.current = onResult;
  useEffect(() => {
    if (!enabled || !ref) return;
    fetch('/api/views', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, ref: String(ref) }),
      keepalive: true,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => { if (data) result.current?.(data); })
      .catch(() => {});
  }, [kind, ref, enabled]);
}
