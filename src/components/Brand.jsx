import SmartLink from './SmartLink';
import { useA11y } from '../a11y/A11yProvider';
import { LANG, t } from '../i18n';

// Logotip rasmidagi yozuv o'zbekcha (kirill): rasm faqat kirill tilida. Qolgan tillarda emblema + tanlangan tildagi matn
const TEXT_LOGO = LANG !== 'uzc';

// dark — oq fonda (ichki sahifalar headeri) to'q matnli logo
export default function Brand({ className = '', dark = false }) {
  // Maxsus imkoniyatlar rang rejimida fon har doim och yoki qora — logo shunga moslanadi
  const color = useA11y()?.settings.color;
  if (color === 'contrast' || color === 'sepia') dark = true;
  else if (color === 'dark') dark = false;
  if (TEXT_LOGO) {
    return (
      <SmartLink href="/" className={`brand brand--text ${dark ? 'brand--dark' : ''} ${className}`} aria-label={t('brand.alt')}>
        <img src="/logo-emblem.png" alt="" className="brand__emblem" />
        <span className="brand__words" aria-hidden="true">
          {/* Qisqartma logotipning bir qismi: barcha tillarda o'zgarmaydi, faqat ostidagi nom tarjima qilinadi */}
          <img src={dark ? '/logo-abbr.png' : '/logo-abbr-light.png'} alt="" className="brand__abbr" />
          <span className="brand__name">{t('brand.line1')}<br />{t('brand.line2')}</span>
          <i className="brand__flag" />
        </span>
      </SmartLink>
    );
  }
  return (
    <SmartLink href="/" className={`brand ${className}`}>
      <img src={dark ? '/logo-full.png' : '/logo-full-light.png'} alt={t('brand.alt')} className="brand__logo" />
    </SmartLink>
  );
}
