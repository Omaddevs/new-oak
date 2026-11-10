import { useEffect } from 'react';
import { t } from '../i18n';

const ABBR = t('site.abbr');
const SITE = `${t('site.name')} | ${ABBR}`;

/**
 * Sahifa sarlavhasi va meta description'ni o'rnatadi.
 * title === null bo'lsa hech narsa qilmaydi.
 * Google Analytics page_view to'g'ri sarlavha bilan ketishi uchun kerak.
 */
export default function useDocumentTitle(title, description) {
  useEffect(() => {
    if (title === null) return undefined; // null — sarlavhani ichki komponent (masalan 404) o'rnatadi
    document.title = title ? `${title} | ${ABBR}` : SITE;
    if (description) {
      const meta = document.querySelector('meta[name="description"]');
      const prev = meta?.getAttribute('content');
      meta?.setAttribute('content', description);
      return () => { if (meta && prev != null) meta.setAttribute('content', prev); };
    }
    return undefined;
  }, [title, description]);
}
