import { PARTNERS } from '../data/content';
import { t } from '../i18n';

// Manba: oak.uz "Foydali resurslar" bloki
function Row({ items, reverse }) {
  // Marquee uzluksiz bo'lishi uchun ro'yxat to'rt marta takrorlanadi (6 ta element kam)
  const list = [...items, ...items, ...items, ...items];
  return (
    <div className={`marquee ${reverse ? 'marquee--reverse' : ''}`}>
      <div className="marquee__track">
        {list.map((p, i) => (
          <a
            key={i}
            href={p.href}
            target="_blank"
            rel="noopener noreferrer"
            className="partner"
            aria-hidden={i >= items.length}
            tabIndex={i >= items.length ? -1 : undefined}
          >
            <img src={p.logo} alt="" className="partner__logo" loading="lazy" />
            <span>
              <b>{p.name}</b>
              <small>{p.desc}</small>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}

export default function Partners() {
  const half = Math.ceil(PARTNERS.length / 2);
  const row2 = [...PARTNERS.slice(half), ...PARTNERS.slice(0, half)];
  return (
    <section className="partners">
      <h2 className="section__title section__title--light section__title--center">{t('partners.title')}</h2>
      <Row items={PARTNERS} />
      <Row items={row2} reverse />
    </section>
  );
}
