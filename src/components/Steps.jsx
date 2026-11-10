import Icon from './Icon';
import Reveal from './Reveal';
import { useCountUp, useInView } from '../hooks/useInView';
import { OPEN_DATA, STATS } from '../data/content';
import { formatNumber, t } from '../i18n';

function Stat({ value, suffix = '', label, icon, delay }) {
  const [ref, inView] = useInView({ threshold: 0.4 });
  const n = useCountUp(value, inView);
  return (
    <div ref={ref} className={`stat reveal ${inView ? 'is-in' : ''}`} style={{ transitionDelay: `${delay}ms` }}>
      <div>
        <b>{formatNumber(n)}{suffix}</b>
        <span>{label}</span>
      </div>
      <i><Icon name={icon} /></i>
    </div>
  );
}

export default function Steps() {
  return (
    <section className="section section--pattern">
      <div className="container">
        <h2 className="section__title section__title--center">{OPEN_DATA.title}</h2>
        <div className="steps">
          {OPEN_DATA.items.map((s, i) => (
            <Reveal as="a" key={s.title} href={s.href} className="step" delay={i * 120} style={{ '--c': s.color }}>
              <div className="step__ring"><Icon name={s.icon} /></div>
              <span className="step__num">{i + 1}</span>
              <div className="step__box">
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <h2 className="section__title stats__title">{t('stats.title')}</h2>
        <div className="stats">
          {STATS.map((s, i) => <Stat key={s.label} {...s} delay={(i % 4) * 80} />)}
        </div>
      </div>
    </section>
  );
}
