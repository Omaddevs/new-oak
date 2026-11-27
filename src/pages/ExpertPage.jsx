import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageBanner from '../components/PageBanner';
import PageAside from '../components/PageAside';
import Icon from '../components/Icon';
import ExpertForm from '../components/expert/ExpertForm';
import StatusCheck from '../components/expert/StatusCheck';
import { L } from '../components/expert/ui';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { NAV } from '../data/content';
import '../styles/expert.css';

export const EXPERT_HREF = '/ekspert-bolish-uchun-ariza';

/** /ekspert-bolish-uchun-ariza — Ilmiy ekspertlar milliy reyestriga ariza (?tab=holat — ariza holati) */
export default function ExpertPage() {
  // Menyu bazadan keladi: sahifa qaysi guruhda bo'lsa, yon panel o'sha guruhni ko'rsatadi
  const group = NAV.find((g) => g.children?.some((c) => c.href === EXPERT_HREF));
  const item = group?.children.find((c) => c.href === EXPERT_HREF);
  const title = item?.title ?? L('Ekspert böliş uçun ariza');
  useDocumentTitle(title, L('Ilmiy ekspertlarni röyxatga oliş va PhD/DSc dissertatsiyalarini ilmiy baholaş milliy elektron platformasi: ekspert böliş uçun ariza.'));

  const [sp, setSp] = useSearchParams();
  const tab = sp.get('tab') === 'holat' ? 'check' : 'send';
  const [handoff, setHandoff] = useState(null);
  const switchTo = (next) => {
    const p = new URLSearchParams(sp);
    if (next === 'check') p.set('tab', 'holat'); else p.delete('tab');
    setSp(p, { replace: true });
  };

  return (
    <>
      <PageBanner title={title} crumbs={[...(group ? [{ title: group.title }] : []), { title }]} />
      <section className="npage xp-page">
        <div className="container container--narrow npage__grid">
          <div className="xp-main">
            <div className="xp-intro">
              <span className="xp-intro__ic" aria-hidden="true"><Icon name="award" /></span>
              <div>
                <b>{L('Ilmiy ekspertlar milliy reyestri')}</b>
                <p>{L('PhD va DSc dissertatsiyalarini ilmiy baholaşda iştirok etiş istagingiz va tajribangiz bölsa, ariza qoldiring. Ariza 10–15 daqiqa vaqt oladi.')}</p>
              </div>
            </div>

            <div className="xp-tabs" role="tablist" aria-label={title}>
              <button type="button" role="tab" aria-selected={tab === 'send'} className={tab === 'send' ? 'is-on' : ''} onClick={() => switchTo('send')}>
                <Icon name="file" size="sm" />{L('Ariza topşiriş')}
              </button>
              <button type="button" role="tab" aria-selected={tab === 'check'} className={tab === 'check' ? 'is-on' : ''} onClick={() => switchTo('check')}>
                <Icon name="clipboard" size="sm" />{L('Ariza holati')}
              </button>
            </div>

            {/* Ikkala oyna ham DOM'da qoladi: tab almashganda yozilganlar yo'qolmasin */}
            <div hidden={tab !== 'send'}>
              <ExpertForm onCheckStatus={(r) => { setHandoff({ ...r, n: Date.now() }); switchTo('check'); }} />
            </div>
            <div hidden={tab !== 'check'}>
              <StatusCheck key={handoff?.n ?? 0} initial={handoff} />
            </div>
          </div>
          <PageAside section={group?.title} activeHref={EXPERT_HREF} showNews={false} />
        </div>
      </section>
    </>
  );
}
