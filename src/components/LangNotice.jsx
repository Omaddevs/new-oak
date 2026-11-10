import Icon from './Icon';
import { LANG, t } from '../i18n';

/**
 * Rus va ingliz tilida: rasmiy matn (yangilik, hujjat, e'lon) faqat o'zbek tilida e'lon qilinganini bildiradi.
 * Avtomatik (mashina) tarjima qilinmaydi — rasmiy matnda xato tarjima bo'lmasligi uchun.
 */
export default function LangNotice() {
  if (LANG !== 'ru' && LANG !== 'en') return null;
  return (
    <p className="lang-notice" role="note">
      <Icon name="globe" size="sm" />
      <span>{t('news.untranslated')}</span>
    </p>
  );
}
