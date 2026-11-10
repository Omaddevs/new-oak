import { useEffect } from 'react';
import { t } from '../i18n';

/** Kontent bazadan olinmaganda ko'rsatiladi. Hamma mijoz bir vaqtda qayta so'ramasligi uchun oraliq tasodifiy */
export default function SiteUnavailable() {
  useEffect(() => {
    const timer = setTimeout(() => window.location.reload(), 20000 + Math.random() * 20000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main className="site-down" role="alert">
      <img src="/logo.png" alt="" width="72" height="72" />
      <h1>{t('down.title')}</h1>
      <p>{t('down.text')}</p>
      <button type="button" onClick={() => window.location.reload()}>{t('retry')}</button>
    </main>
  );
}
