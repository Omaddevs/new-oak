import Icon from './Icon';
import SmartLink from './SmartLink';
import { HERO_CARDS, HERO_TEXT, HERO_PLATFORMS, PARTNERS, ORG } from '../data/content';

// Fon uchun video qo'shish: public/hero.mp4 faylini joylang va HERO_VIDEO ni '/hero.mp4' qiling
const HERO_VIDEO = null;

// Pastki logolar lentasi (oq-qora ko'rinishda) — faqat PNG logolar
const LOGOS = PARTNERS.filter((p) => p.logo.endsWith('.png'));

export default function Hero() {
  const strip = [...LOGOS, ...LOGOS, ...LOGOS, ...LOGOS];
  return (
    <section className="hero">
      {HERO_VIDEO ? (
        <video className="hero__bg hero__bg--video" src={HERO_VIDEO} autoPlay muted loop playsInline />
      ) : (
        <div className="hero__bg" />
      )}
      <div className="hero__overlay" />
      <img src="/logo.gif" alt="" className="hero__watermark" aria-hidden="true" />

      {/* Chap panel — platformalar */}
      <aside className="hplat">
        <h3 className="hplat__title">Bizning platformalar</h3>
        <div className="hplat__box">
          {HERO_PLATFORMS.map((p) => (
            <a key={p.title} href={p.href} target="_blank" rel="noopener noreferrer" className="hplat__item">
              <span className="hplat__top">
                <span className="hplat__icon"><Icon name={p.icon} /></span>
                <Icon name="external" className="hplat__ext" />
              </span>
              <span className="hplat__name">{p.title}</span>
            </a>
          ))}
        </div>
      </aside>

      <div className="container hero__content">
        <p className="hero__kicker">
          {HERO_TEXT.top[0]}<br />{HERO_TEXT.top[1]}
        </p>
        <h1 className="hero__title">
          <span className="hero__accent">{HERO_TEXT.accent}</span>
          <strong>{HERO_TEXT.main}</strong>
        </h1>
        <p className="hero__desc">{HERO_TEXT.desc}</p>

        <div className="hero__btns">
          <SmartLink href={HERO_TEXT.more} className="hbtn hbtn--primary">
            Batafsil <Icon name="chevronR" />
          </SmartLink>
          <a href={ORG.contactUrl} className="hbtn hbtn--ghost">
            Bog‘lanish <Icon name="chevronR" />
          </a>
        </div>

        <div className="hero__cards">
          {HERO_CARDS.map((c, i) => (
            <a key={c.title} href={c.href} className="qcard" style={{ animationDelay: `${400 + i * 110}ms` }}>
              <span className="qcard__icon"><Icon name={c.icon} /></span>
              <span className="qcard__title">{c.title}</span>
              <span className="qcard__more">Batafsil <Icon name="chevronR" /></span>
            </a>
          ))}
        </div>
      </div>

      {/* Pastki logolar lentasi */}
      <div className="hlogos" aria-label="Foydali resurslar">
        <div className="hlogos__track">
          {strip.map((p, i) => (
            <a
              key={i}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hlogo"
              aria-hidden={i >= LOGOS.length}
              tabIndex={i >= LOGOS.length ? -1 : undefined}
            >
              <img src={p.logo} alt="" loading="lazy" />
              <span>{p.name}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
