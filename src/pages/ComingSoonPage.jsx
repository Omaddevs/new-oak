import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import PageBanner from '../components/PageBanner';
import useDocumentTitle from '../hooks/useDocumentTitle';

/** Hali ishga tushmagan bo'limlar uchun "Tez orada" sahifasi */
export default function ComingSoonPage({ title, icon = 'forum' }) {
  useDocumentTitle(title);
  return (
    <>
      <PageBanner title={title} crumbs={[{ title }]} />
      <section className="npage">
        <div className="container container--narrow">
          <div className="nempty nf soon">
            <span className="soon__icon"><Icon name={icon} /></span>
            <b className="soon__title">Tez orada</b>
            <p>Ushbu bo‘lim ustida ish olib borilmoqda va yaqin kunlarda ishga tushiriladi.</p>
            <Link to="/" className="nside__btn nf__btn"><Icon name="chevronR" className="flip" />Bosh sahifaga qaytish</Link>
          </div>
        </div>
      </section>
    </>
  );
}
