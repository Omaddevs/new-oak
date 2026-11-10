import { useState } from 'react';
import Icon from './Icon';
import SmartLink from './SmartLink';
import ContactForm from './ContactForm';
import Poll from './Poll';
import { FAQ, FAQ_URL } from '../data/content';
import { t } from '../i18n';

export default function Feedback() {
  const [open, setOpen] = useState(0);

  return (
    <section className="section news-section feedback-section" id="feedback">
      <div className="container">
        <h2 className="section__title section__title--center">{t('feedback.title')}</h2>
        <div className="feedback">
          <ContactForm />

          <div className="faq" id="faq">
            {FAQ.map((f, i) => (
              <div key={f.q} className={`faq__item ${open === i ? 'is-open' : ''}`}>
                <button className="faq__q" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
                  <span>{f.q}</span>
                  <Icon name="chevron" />
                </button>
                <div className="faq__a">
                  <div>
                    <div className="faq__body">
                      {f.a.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <SmartLink href={FAQ_URL} className="section__more faq__more">{t('faq.all')} <Icon name="chevronR" size="sm" /></SmartLink>
            <Poll />
          </div>
        </div>
      </div>
    </section>
  );
}
