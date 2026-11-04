// =====================================================================
// Google Analytics 4 (gtag.js) — SPA uchun.
//
// Ulash: loyiha ildizida .env.production fayl yarating:
//   VITE_GA_ID=G-XXXXXXXXXX
// va qayta build qiling. ID bo'lmasa hech narsa yuklanmaydi va xato chiqmaydi.
//
// MUHIM: index.html ga GA snippetini qo'lda qo'shmang (ikki marta hisoblanadi).
// GA4 > Admin > Data streams > Enhanced measurement > Page views >
// "Page changes based on browser history events" ni O'CHIRING — sahifa
// ko'rishlarini o'zimiz to'g'ri sarlavha bilan yuboramiz.
// =====================================================================

const GA_ID = import.meta.env.VITE_GA_ID;
let ready = false;
let lastPath = null;

export function initAnalytics() {
  if (ready || !GA_ID || typeof window === 'undefined') return;
  ready = true;

  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(s);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    // gtag.js aynan `arguments` obyektini kutadi
    window.dataLayer.push(arguments); // eslint-disable-line prefer-rest-params
  };
  window.gtag('js', new Date());
  // Avtomatik page_view o'chirilgan — har bir route o'zgarishida trackPageView yuboradi
  window.gtag('config', GA_ID, { send_page_view: false });
}

/** Route o'zgarganda chaqiriladi. Bir xil URL ketma-ket ikki marta yuborilmaydi (StrictMode). */
export function trackPageView(path) {
  if (!ready || typeof window.gtag !== 'function' || path === lastPath) return;
  lastPath = path;
  window.gtag('event', 'page_view', {
    page_path: path,
    page_location: window.location.href,
    page_title: document.title,
  });
}
