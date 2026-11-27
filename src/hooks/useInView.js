import { useEffect, useRef, useState } from 'react';

/** Element ekranga kirganda bir marta true qaytaradi */
export function useInView(options = { threshold: 0.15 }) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    if (!('IntersectionObserver' in window)) {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    }, options);
    io.observe(el);
    return () => io.disconnect();
  }, [inView]); // eslint-disable-line react-hooks/exhaustive-deps

  return [ref, inView];
}

/** 0 dan target gacha sanovchi animatsiya */
export function useCountUp(rawTarget, start, duration = 1600) {
  // Paneldan matn kelishi mumkin ("7 535", "1,2"): raqam bo'lmasa 0, NaN ko'rinmasin
  const parsed = typeof rawTarget === 'number' ? rawTarget : Number(String(rawTarget ?? '').replace(/[\s ]/g, '').replace(',', '.'));
  const target = Number.isFinite(parsed) ? parsed : 0;
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    let raf;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, target, duration]);
  return value;
}
