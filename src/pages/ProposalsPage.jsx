import ContactForm from '../components/ContactForm';
import PageAside from '../components/PageAside';
import PageBanner from '../components/PageBanner';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { localizeText, t } from '../i18n';

// Menyudagi nomlar bilan bir xil tarjima bo'lishi uchun kontent lug'ati orqali
const TITLE = localizeText('Taklif va muhokamalar forumi');
const SECTION = localizeText('Raqamli hukumat');

/**
 * Oak.uz dagi forum uforum.uz da edi, u sayt endi ishlamaydi (2026-11-05 holatiga).
 * Takliflar oddiy murojaat sifatida admin paneldagi "Murojaatlar" bo'limiga tushadi; ochiq muhokama yo'q.
 */
export default function ProposalsPage() {
  useDocumentTitle(TITLE, t('proposals.desc'));
  return (
    <>
      <PageBanner title={TITLE} crumbs={[{ title: SECTION }, { title: TITLE }]} />
      <section className="npage">
        <div className="container container--narrow npage__grid">
          <article className="ipage">
            <div className="ipage__text">
              <p>{t('proposals.text')}</p>
            </div>
            <ContactForm title={t('proposals.form')} subject={t('proposals.subject')} okText={t('proposals.ok')} />
          </article>
          <PageAside section={SECTION} activeHref="/muhokamalar-forumi" />
        </div>
      </section>
    </>
  );
}
