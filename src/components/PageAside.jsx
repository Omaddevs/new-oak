import { Link } from 'react-router-dom';
import Icon from './Icon';
import SmartLink from './SmartLink';
import { NAV, ORG, SECTION_MENUS } from '../data/content';
import { ALL_NEWS, newsUrl } from '../data/news';

const typeLabel = (v) => (v === 'elon' ? 'E’lon' : 'Yangilik');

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
        <h3>Savolingiz bormi?</h3>
        <p>Bizga qo‘ng‘iroq qilishingiz yoki xabar yuborishingiz mumkin</p>
        <a href={`mailto:${ORG.email}`}><Icon name="mail" />{ORG.email}</a>
        <a href={ORG.phoneHref}><Icon name="phone" />{ORG.phone}</a>
        <a href={ORG.trustPhoneHref}><Icon name="phone" />Ishonch telefoni: {ORG.trustPhone}</a>
        <SmartLink href="/#feedback" className="nside__btn"><Icon name="send" />Murojaat yuborish</SmartLink>
      </div>

      {latest && (
        <div className="nside__news">
          <div className="nside__news-head">
            <h3>So‘nggi yangiliklar</h3>
            <Link to="/yangiliklar">Barchasi <Icon name="chevronR" size="sm" /></Link>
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
