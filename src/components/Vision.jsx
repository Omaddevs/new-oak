import Reveal from './Reveal';
import { STRATEGY } from '../data/content';
import { t } from '../i18n';

// Manba: oak.uz bosh sahifasidagi "O‘zbekiston — 2030" strategiyasi bloki
export default function Vision() {
  return (
    <section className="section section--white">
      <div className="container">
        <Reveal className="vision">
          <div className="vision__photo">
            <img src="/vision.jpg" alt={t('vision.photoAlt')} className="vision__img" />
          </div>
          <div className="vision__text">
            <h2>{STRATEGY.title}</h2>
            {STRATEGY.paragraphs.map((p) => <p key={p.slice(0, 30)}>{p}</p>)}
            <div className="vision__sign">
              <img src="/strategy-2030.jpg" alt={t('vision.logoAlt')} className="vision__logo" />
              <div>
                <strong>{STRATEGY.source}</strong>
                <em>{STRATEGY.sourceNote}</em>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
