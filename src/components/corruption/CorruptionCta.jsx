import { Link } from 'react-router-dom';
import Icon from '../Icon';
import { t } from '../../i18n';
import { PORTAL_HREF, STATUS_HREF } from './meta';
import { CORRUPTION_OPTIONS } from '../../data/corruption';
import '../../styles/corruption.css';

/**
 * "Korrupsiya haqida xabar beriş" havolasi.
 * variant="home" — bosh sahifadagi alohida bo'lim; aks holda ma'lumot sahifasidagi blok (block — sahifa ma'lumoti).
 */
export default function CorruptionCta({ variant }) {
  const card = (
    <div className="kp-cta">
      <div className="kp-cta__body">
        <span className="kp-cta__ic" aria-hidden="true"><Icon name="shield" /></span>
        <h2 className="kp-cta__title">{t('kp.title')}</h2>
        <p className="kp-cta__q">{t('kp.cta.q')}</p>
        <p className="kp-cta__text">{t('kp.cta.text')}</p>
        <p className="kp-cta__safe"><Icon name="lock" size="sm" />{t('kp.cta.safe')}</p>
      </div>
      <div className="kp-cta__side">
        <ul className="kp-cta__feats">
          <li><Icon name="incognito" />{t('kp.cta.f1')}</li>
          <li><Icon name="lock" />{t('kp.cta.f2')}</li>
          <li><Icon name="key" />{t('kp.cta.f3')}</li>
        </ul>
        <Link to={PORTAL_HREF} className="kp-btn kp-btn--lg kp-cta__go">{t('kp.cta.btn')}<Icon name="arrowR" size="sm" /></Link>
        <Link to={STATUS_HREF} className="kp-cta__status"><Icon name="key" size="sm" />{t('kp.tab.check')}</Link>
      </div>
    </div>
  );
  if (variant === 'home') {
    if (!CORRUPTION_OPTIONS.homeEnabled) return null; // admin panelda o'chirilgan
    return <section className="kp-home" aria-label={t('kp.title')}><div className="container">{card}</div></section>;
  }
  return <section className="ipage__block" id="murojaat">{card}</section>;
}
