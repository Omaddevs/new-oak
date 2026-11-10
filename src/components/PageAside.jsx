import { Link } from 'react-router-dom';
import Icon from './Icon';
import SmartLink from './SmartLink';
import { NAV, ORG, SECTION_MENUS } from '../data/content';
import { ALL_NEWS, newsUrl } from '../data/news';
import { t } from '../i18n';

const typeLabel = (v) => (v === 'elon' ? t('type.elon') : t('type.news'));

/** Ichki sahifalar yon paneli: bo'lim menyusi + bog'lanish + so'nggi yangilik */
export default function PageAside({ section, activeHref, showNews = true }) {
  const group = [...NAV, ...SECTION_MENUS].find((n) => n.title === section);
  const latest = showNews ? ALL_NEWS[0] : null;

  return (
    <aside className="nside">
      {group?.children && (
        <nav className="nside__menu" aria-label={group.title}>
          <h2>{group.title}</h2>
          <ul>
            {group.children.map((c) => {
              const active = c.href === activeHref;
              return (
                <li key={c.title}>
                  <SmartLink href={c.href} className={active ? 'is-active' : ''} aria-current={active ? 'page' : undefined}>
                    {active && <img src="/logo.png" alt="" />}
                    {c.title}
                  </SmartLink>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <div className="nside__ask">
        <h3>{t('aside.ask')}</h3>
        <p>{t('aside.askText')}</p>
        <a href={`mailto:${ORG.email}`}><Icon name="mail" />{ORG.email}</a>
        <a href={ORG.phoneHref}><Icon name="phone" />{ORG.phone}</a>
        <a href={ORG.trustPhoneHref}><Icon name="phone" />{ORG.trustPhone}</a>
        <SmartLink href="/#feedback" className="nside__btn"><Icon name="send" />{t('aside.send')}</SmartLink>
      </div>

      {latest && (
        <div className="nside__news">
          <div className="nside__news-head">
            <h3>{t('aside.latest')}</h3>
            <Link to="/yangiliklar">{t('viewAll')} <Icon name="chevronR" size="sm" /></Link>
          </div>
          <Link to={newsUrl(latest)} className="lcard">
            {latest.image ? (
              <img src={latest.image} alt="" loading="lazy" className="lcard__img" />
            ) : (
              <span className="lcard__img lcard__img--empty"><img src="/logo.png" alt="" /></span>
            )}
            <span className="lcard__tag">{typeLabel(latest.type)}</span>
            <span className="lcard__body">
              <span className="lcard__title">{latest.title}</span>
              <span className="lcard__meta"><Icon name="calendar" size="sm" />{latest.date}</span>
            </span>
          </Link>
        </div>
      )}
    </aside>
  );
}
