import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageBanner from '../components/PageBanner';
import Icon from '../components/Icon';
import Wizard from '../components/corruption/Wizard';
import StatusCheck from '../components/corruption/StatusCheck';
import Aside from '../components/corruption/Aside';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { t } from '../i18n';
import '../styles/corruption.css';

/** /korrupsiya-haqida-xabar — anonim va maxfiy xabar berish portali (?tab=holat — holatni tekshirish) */
export default function CorruptionPage() {
  useDocumentTitle(t('kp.title'), t('kp.description'));
  const [sp, setSp] = useSearchParams();
  const tab = sp.get('tab') === 'holat' ? 'check' : 'send';
  // Kvitansiyadan o'tilganda raqam va kod faqat xotirada uzatiladi (manzil satriga yozilmaydi)
  const [handoff, setHandoff] = useState(null);

  const switchTo = (next) => {
    const p = new URLSearchParams(sp);
    if (next === 'check') p.set('tab', 'holat'); else p.delete('tab');
    setSp(p, { replace: true });
  };

  return (
    <>
      <PageBanner title={t('kp.title')} crumbs={[{ title: t('kp.section') }, { title: t('kp.title') }]} />
      <section className="kp-page">
        <div className="container container--narrow">
          <div className="kp-intro">
            <span className="kp-intro__ic" aria-hidden="true"><Icon name="shield" /></span>
            <p>{t('kp.lead')}</p>
            <ul className="kp-intro__badges">
              <li><Icon name="incognito" size="sm" />{t('kp.badge.anon')}</li>
              <li><Icon name="lock" size="sm" />{t('kp.badge.encrypted')}</li>
              <li><Icon name="key" size="sm" />{t('kp.badge.track')}</li>
            </ul>
          </div>

          <div className="kp-layout">
            <div className="kp-main">
              <div className="kp-tabs" role="tablist" aria-label={t('kp.title')}>
                <button type="button" role="tab" aria-selected={tab === 'send'} className={tab === 'send' ? 'is-on' : ''} onClick={() => switchTo('send')}>
                  <Icon name="send" size="sm" />{t('kp.tab.send')}
                </button>
                <button type="button" role="tab" aria-selected={tab === 'check'} className={tab === 'check' ? 'is-on' : ''} onClick={() => switchTo('check')}>
                  <Icon name="key" size="sm" />{t('kp.tab.check')}
                </button>
              </div>
              {/* Ikkala oyna ham DOM'da qoladi: tab almashganda yozilgan matn yo'qolmasin */}
              <div hidden={tab !== 'send'}>
                <Wizard onCheckStatus={(r) => { setHandoff({ ...r, n: Date.now() }); switchTo('check'); }} />
              </div>
              <div hidden={tab !== 'check'}>
                <StatusCheck key={handoff?.n ?? 0} initial={handoff} />
              </div>
            </div>
            <Aside />
          </div>
        </div>
      </section>
    </>
  );
}
