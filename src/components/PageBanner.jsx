import { Link } from 'react-router-dom';
import Icon from './Icon';

/** Ichki sahifalar uchun sarlavha bloki: breadcrumb + sarlavha */
export default function PageBanner({ title, crumbs = [] }) {
  return (
    <section className="pbanner">
      <div className="pbanner__bg" />
      <div className="container container--narrow pbanner__inner">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/" className="crumbs__home" aria-label="Bosh sahifa">
            <Icon name="home" />
          </Link>
          {crumbs.map((c) => (
            <span key={c.title} className="crumbs__item">
              <Icon name="chevronR" size="sm" />
              {c.href ? <Link to={c.href}>{c.title}</Link> : <span>{c.title}</span>}
            </span>
          ))}
        </nav>
        <h1 className="pbanner__title">{title}</h1>
      </div>
    </section>
  );
}
