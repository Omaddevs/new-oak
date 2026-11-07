import { QRCodeSVG } from 'qrcode.react';
import Icon from './Icon';
import Brand from './Brand';
import SmartLink from './SmartLink';
import { COPYRIGHT_NOTE, NAV, ORG, QUICK_LINKS, SOCIALS } from '../data/content';

// Manba: https://oak.uz/contact va oak.uz pastki qismi
export default function Footer() {
  const cols = NAV.filter((n) => n.children);
  return (
    <footer className="footer" id="contact">
      <div className="container container--narrow">
        <div className="footer__top">
          <Brand className="brand--footer" />
          <div className="fcontact">
            <span><Icon name="phone" />Telefon:</span>
            <a href={ORG.phoneHref}>{ORG.phone}</a>
            <small>Ishonch telefoni: <a href={ORG.trustPhoneHref}>{ORG.trustPhone}</a></small>
          </div>
          <div className="fcontact">
            <span><Icon name="mail" />E-mail:</span>
            <a href={`mailto:${ORG.email}`}>{ORG.email}</a>
            <small>Fax: {ORG.fax}</small>
          </div>
          <div className="fcontact">
            <span><Icon name="map" />Manzil:</span>
            <SmartLink href={ORG.contactUrl}>{ORG.address}</SmartLink>
            <small>Ish kunlari: {ORG.workHours}</small>
          </div>
          <div className="qr" title={ORG.site}><QRCodeSVG value={ORG.site} size={84} /></div>
        </div>

        <div className="footer__cols">
          <div className="footer__about">
            <p>{ORG.fullName}</p>
            <p><b>Transport:</b> {ORG.transport}</p>
            <div className="footer__socials">
              {SOCIALS.map((s) => (
                <a key={s.icon} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}><Icon name={s.icon} /></a>
              ))}
            </div>
          </div>
          {cols.map((c) => (
            <div key={c.title} className="fcol">
              <h4>{c.title}</h4>
              {c.children.map((l) => <SmartLink key={l.title} href={l.href}>{l.title}</SmartLink>)}
            </div>
          ))}
        </div>

        <nav className="footer__quick" aria-label="Tezkor havolalar">
          {QUICK_LINKS.map((l) => <SmartLink key={l.href} href={l.href}>{l.title}</SmartLink>)}
          <SmartLink href="/hujjatlar-arxivi">Hujjatlar arxivi</SmartLink>
        </nav>

        <div className="footer__bottom">
          <div className="footer__legal">
            <span>© {new Date().getFullYear()} OAK. Barcha huquqlar himoyalangan. {COPYRIGHT_NOTE}</span>
            <span>
              Barcha materiallar <a href="http://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">Creative Commons Attribution 4.0 International</a> litsenziyasi ostida
            </span>
          </div>
          <a className="footer__dev" href="https://fibertech.uz/" target="_blank" rel="noopener noreferrer">
            <span>Ishlab chiquvchi:</span>
            <img src="/fibertech-logo.png" alt="Fibertech" width="1618" height="277" loading="lazy" />
          </a>
        </div>
      </div>
    </footer>
  );
}
