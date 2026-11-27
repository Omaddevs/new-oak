import { useState } from 'react';
import Icon from '../Icon';
import { ORG } from '../../data/content';
import { t } from '../../i18n';

/** Portal yon paneli: jarayon, qaysi holatlar, savollar va ishonch telefoni */
export default function Aside() {
  const [open, setOpen] = useState(0);
  return (
    <aside className="kp-aside">
      <section className="kp-side">
        <h2 className="kp-side__title"><span><Icon name="clipboard" /></span>{t('kp.flow.title')}</h2>
        <ol className="kp-flow">
          {t('kp.flow').map((s, i) => <li key={s}><span>{i + 1}</span>{s}</li>)}
        </ol>
      </section>

      <section className="kp-side">
        <h2 className="kp-side__title"><span><Icon name="search" /></span>{t('kp.cases.title')}</h2>
        <dl className="kp-cases">
          {t('kp.cases').map(([who, what]) => <div key={who}><dt>{who}</dt><dd>{what}</dd></div>)}
        </dl>
      </section>

      <section className="kp-side">
        <h2 className="kp-side__title"><span><Icon name="help" /></span>{t('kp.faq.title')}</h2>
        <div className="kp-faq">
          {t('kp.faq').map(([q, a], i) => (
            <div key={q} className={`kp-faq__item${open === i ? ' is-open' : ''}`}>
              <h3>
                <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                  {q}<Icon name="chevron" size="sm" />
                </button>
              </h3>
              <div className="kp-faq__a" hidden={open !== i}><p>{a}</p></div>
            </div>
          ))}
        </div>
      </section>

      <a className="kp-hotline" href={ORG.trustPhoneHref}>
        <span><Icon name="phone" /></span>
        <div><small>{t('kp.hotline')}</small><b>+998 {ORG.trustPhone}</b></div>
      </a>
    </aside>
  );
}
