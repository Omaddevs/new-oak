import Reveal from './Reveal';
import { STRATEGY } from '../data/content';
import { t } from '../i18n';

// Sarlavhadagi "2030" ajratib ko'rsatiladi (barcha tillarda bir xil raqam)
function Title({ text = '' }) {
  const parts = text.split(/(2030)/);
  return (
    <h2 className="vision__title">
      {parts.map((p, i) => (p === '2030' ? <span key={i} className="vision__year">{p}</span> : p))}
    </h2>
  );
}

// Manba: oak.uz bosh sahifasidagi "O‘zbekiston — 2030" strategiyasi bloki
export default function Vision() {
  const [lead, ...rest] = STRATEGY.paragraphs ?? [];
  return (
    <section className="section vsec">
      <div className="container">
        <div className="vision">
          <Reveal className="vision__media">
            <div className="vision__frame">
              <img src="/vision.jpg" alt={t('vision.photoAlt')} className="vision__img" />
            </div>
            <div className="vision__badge">
              <img src="/strategy-2030.jpg" alt="" aria-hidden="true" />
              <span>{t('vision.photoAlt')}</span>
            </div>
          </Reveal>

          <Reveal className="vision__body" delay={120}>
            <span className="vision__bgnum" aria-hidden="true">2030</span>
            <p className="vision__eyebrow"><i aria-hidden="true" />{t('vision.eyebrow')}</p>
            <Title text={STRATEGY.title} />
            {lead && <p className="vision__lead">{lead}</p>}
            {rest.map((p, i) => <p key={i} className="vision__p">{p}</p>)}

            <div className="vision__sign">
              <img src="/strategy-2030.jpg" alt={t('vision.logoAlt')} className="vision__logo" />
              <div>
                <strong>{STRATEGY.source}</strong>
                <em>{STRATEGY.sourceNote}</em>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
