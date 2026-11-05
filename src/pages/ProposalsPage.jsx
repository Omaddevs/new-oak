import ContactForm from '../components/ContactForm';
import PageAside from '../components/PageAside';
import PageBanner from '../components/PageBanner';
import useDocumentTitle from '../hooks/useDocumentTitle';

const TITLE = 'Taklif va muhokamalar forumi';
const SECTION = 'Raqamli hukumat';

/**
 * Oak.uz dagi forum uforum.uz da edi, u sayt endi ishlamaydi (2026-11-05 holatiga).
 * Takliflar oddiy murojaat sifatida admin paneldagi "Murojaatlar" bo'limiga tushadi; ochiq muhokama yo'q.
 */
export default function ProposalsPage() {
  useDocumentTitle(TITLE, 'Oliy attestatsiya komissiyasi faoliyati va attestatsiya tizimi yuzasidan taklif va fikrlarni yuborish.');
  return (
    <>
      <PageBanner title={TITLE} crumbs={[{ title: SECTION }, { title: TITLE }]} />
      <section className="npage">
        <div className="container container--narrow npage__grid">
          <article className="ipage">
            <div className="ipage__text">
              <p>Oliy attestatsiya komissiyasi faoliyati va attestatsiya tizimi yuzasidan taklif va fikrlaringizni quyidagi forma orqali yuboring. Taklifingiz komissiyaga murojaat sifatida yetib boradi.</p>
            </div>
            <ContactForm title="Taklif yuborish" subject="Taklif: " okText="Taklifingiz qabul qilindi. Rahmat!" />
          </article>
          <PageAside section={SECTION} activeHref="/muhokamalar-forumi" />
        </div>
      </section>
    </>
  );
}
