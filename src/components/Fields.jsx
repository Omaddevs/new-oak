import Icon from './Icon';
import SmartLink from './SmartLink';
import { FIELDS, FIELDS_URL, SPECIALTIES_URL } from '../data/content';
import { t } from '../i18n';

// Manba: https://oak.uz/pages/33 — Fan tarmoqlari (shifr, nom, qisqartma)
export default function Fields() {
  // Uzluksiz aylanish uchun ro'yxat ikki marta takrorlanadi
  const items = [...FIELDS, ...FIELDS];
  return (
    <section className="section section--tight">
      <div className="container container--narrow">
        <div className="section__head">
          <h2 className="section__title">{t('fields.title')}</h2>
          <a href={SPECIALTIES_URL} className="section__more">{t('fields.specialties')} <Icon name="chevronR" size="sm" /></a>
        </div>
      </div>
      <div className="marquee marquee--fields">
        <div className="marquee__track">
          {items.map((f, i) => (
            <SmartLink key={i} href={FIELDS_URL} className="field-card" aria-hidden={i >= FIELDS.length} tabIndex={i >= FIELDS.length ? -1 : undefined}>
              <span className="field-card__code">{f.code}</span>
              <span className="field-card__short">{f.short}</span>
              <span className="field-card__icon"><Icon name={f.icon} /></span>
              <span className="field-card__title">{f.title}</span>
            </SmartLink>
          ))}
        </div>
      </div>
    </section>
  );
}
