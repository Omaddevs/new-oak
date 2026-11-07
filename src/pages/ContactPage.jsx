import Icon from '../components/Icon';
import PageBanner from '../components/PageBanner';
import ConsentFrame from '../components/ConsentFrame';
import ContactForm from '../components/ContactForm';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { ORG } from '../data/content';

const TITLE = 'Bog‘lanish';

// Manba: https://oak.uz/contact
const DIRECT = [
  { icon: 'phone', title: 'Telefon', text: ORG.phone, href: ORG.phoneHref },
  { icon: 'shield', title: 'Ishonch telefoni', text: ORG.trustPhone, href: ORG.trustPhoneHref },
  { icon: 'file', title: 'Fax', text: ORG.fax },
  { icon: 'mail', title: 'E-mail', text: ORG.email, href: `mailto:${ORG.email}` },
];

const VISIT = [
  { icon: 'map', title: 'Manzil', text: ORG.address },
  { icon: 'clock', title: 'Ish kunlari', text: ORG.workHours },
  { icon: 'users', title: 'Transport', text: ORG.transport },
];

function ContactCard({ item }) {
  return (
    <li className="ccard">
      <span className="ccard__ic"><Icon name={item.icon} /></span>
      <div>
        <h3>{item.title}</h3>
        {item.href ? <a href={item.href} className="ccard__link">{item.text}</a> : <p>{item.text}</p>}
      </div>
    </li>
  );
}

/** /boglanish — aloqa ma'lumotlari, murojaat formasi va xarita */
export default function ContactPage() {
  useDocumentTitle(TITLE, `${ORG.fullName} bilan bog‘lanish: telefon, e-mail, manzil, ish kunlari, transport va murojaat formasi.`);

  return (
    <>
      <PageBanner title={TITLE} crumbs={[{ title: TITLE }]} />

      <section className="npage">
        <div className="container container--narrow cpage">
          <div>
            <h2 className="ipage__h2">
              <span className="ipage__h2-ic"><Icon name="phone" /></span>
              Aloqa ma’lumotlari
            </h2>
            <ul className="ccards ccards--4">
              {DIRECT.map((it) => <ContactCard key={it.title} item={it} />)}
            </ul>
            <ul className="ccards ccards--3">
              {VISIT.map((it) => <ContactCard key={it.title} item={it} />)}
            </ul>
          </div>

          <div>
            <h2 className="ipage__h2">
              <span className="ipage__h2-ic"><Icon name="forum" /></span>
              Biz bilan bog‘laning
            </h2>
            <div className="cpage__grid">
              <ContactForm />
              <div className="cmap">
                <ConsentFrame
                  src={ORG.mapEmbed}
                  label={`Xarita: ${ORG.address}`}
                  host="Google Maps"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  allowFullScreen
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
