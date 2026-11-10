import Icon from './Icon';
import Reveal from './Reveal';
import SmartLink from './SmartLink';
import { PUBLICATIONS, SERVICES } from '../data/content';
import { t } from '../i18n';

export default function Services() {
  return (
    <section className="section section--pattern">
      <div className="container services-wrap">
        <div className="pubs">
          <h2 className="section__title">{t('pubs.title')}</h2>
          <Reveal className="pubs__card">
            <SmartLink href={PUBLICATIONS.allHref} className="pubs__cover">
              <img src={PUBLICATIONS.cover} alt={t('pubs.coverAlt')} className="pubs__book" />
            </SmartLink>
            <h3><SmartLink href={PUBLICATIONS.allHref}>{PUBLICATIONS.title}</SmartLink></h3>
            {PUBLICATIONS.items.map((p) => (
              <a key={p.title} href={p.href} className="pubs__item" target="_blank" rel="noopener noreferrer">
                <span className="pubs__icon"><Icon name="file" /></span>
                <span>
                  <strong>{p.title}</strong>
                  <u>{t('pubs.download')} <Icon name="download" size="sm" /></u>
                </span>
              </a>
            ))}
          </Reveal>
        </div>

        <div className="services">
          <h2 className="section__title">{t('services.title')}</h2>
          <div className="services__grid">
            {SERVICES.map((s, i) => (
              <Reveal as="a" key={s.title} href={s.href} className="scard" delay={i * 50}>
                <span className="scard__icon"><Icon name={s.icon} /></span>
                <span>{s.title}</span>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
