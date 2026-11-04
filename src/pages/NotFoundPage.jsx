import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import PageBanner from '../components/PageBanner';
import useDocumentTitle from '../hooks/useDocumentTitle';

/** Mavjud bo'lmagan manzillar uchun (GA'da bosh sahifa sifatida hisoblanmasligi uchun alohida sahifa) */
export default function NotFoundPage() {
  useDocumentTitle('Sahifa topilmadi');
  return (
    <>
      <PageBanner title="Sahifa topilmadi" crumbs={[{ title: '404' }]} />
      <section className="npage">
        <div className="container container--narrow">
          <div className="nempty nf">
            <b className="nf__code">404</b>
            <p>Siz qidirayotgan sahifa mavjud emas yoki boshqa manzilga ko‘chirilgan.</p>
            <Link to="/" className="nside__btn nf__btn"><Icon name="chevronR" className="flip" />Bosh sahifaga qaytish</Link>
          </div>
        </div>
      </section>
    </>
  );
}
