import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import PageBanner from '../components/PageBanner';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { t } from '../i18n';

/** Mavjud bo'lmagan manzillar uchun (GA'da bosh sahifa sifatida hisoblanmasligi uchun alohida sahifa) */
export default function NotFoundPage() {
  useDocumentTitle(t('nf.title'));
  return (
    <>
      <PageBanner title={t('nf.title')} crumbs={[{ title: '404' }]} />
      <section className="npage">
        <div className="container container--narrow">
          <div className="nempty nf">
            <b className="nf__code">404</b>
            <p>{t('nf.text')}</p>
            <Link to="/" className="nside__btn nf__btn"><Icon name="chevronR" className="flip" />{t('nf.back')}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
