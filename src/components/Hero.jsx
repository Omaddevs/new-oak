import Icon from './Icon';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faNewspaper, faCalendarDays, faRectangleList, faBuilding } from '@fortawesome/free-regular-svg-icons';
import SmartLink from './SmartLink';
import { HERO_CARDS, HERO_TEXT, HERO_PLATFORMS, PARTNERS, ORG } from '../data/content';
import { LANG, t } from '../i18n';

// Fon uchun video qo'shish: public/hero.mp4 faylini joylang va HERO_VIDEO ni '/hero.mp4' qiling
const HERO_VIDEO = null;

// Hero kartalari ikonkalari (Font Awesome Regular) — HERO_CARDS dagi icon nomi bo'yicha
const CARD_ICONS = {
  megaphone: faNewspaper,
  calendar: faCalendarDays,
  book: faRectangleList,
  award: faBuilding,
};

// Pastki logolar lentasi (oq-qora ko'rinishda) — faqat PNG logolar
const LOGOS = PARTNERS.filter((p) => p.logo.endsWith('.png'));

// Rus va ingliz tilida "…huzuridagi" tuzilmasi so'z tartibiga to'g'ri kelmaydi: yuqori qator — tashkilot nomi
const KICKER = { ru: ['Академия наук', 'Республики Узбекистан'], en: ['Academy of Sciences', 'of the Republic of Uzbekistan'] };

export default function Hero() {
  const strip = [...LOGOS, ...LOGOS, ...LOGOS, ...LOGOS];
  const kicker = KICKER[LANG] ?? HERO_TEXT.top;
  return (
    <section className="hero">
      {HERO_VIDEO ? (
        <video className="hero__bg hero__bg--video" src={HERO_VIDEO} autoPlay muted loop playsInline />
      ) : (
        <div className="hero__bg" />
      )}
      <div className="hero__overlay" />
      <img src="/logo.png" alt="" className="hero__watermark" aria-hidden="true" />

      {/* Chap panel — platformalar */}
      <aside className="hplat">
        <h3 className="hplat__title">{t('hero.platforms')}</h3>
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
          {kicker[0]}<br />{kicker[1]}
        </p>
        <h1 className="hero__title">
          <span className="hero__accent">{HERO_TEXT.accent}</span>
          <strong>{HERO_TEXT.main}</strong>
        </h1>
        <p className="hero__desc">{HERO_TEXT.desc}</p>

        <div className="hero__btns">
          <SmartLink href={HERO_TEXT.more} className="hbtn hbtn--primary">
            {t('more')} <Icon name="chevronR" />
          </SmartLink>
          <SmartLink href={ORG.contactUrl} className="hbtn hbtn--ghost">
            {t('hero.contact')} <Icon name="chevronR" />
          </SmartLink>
        </div>

        <div className="hero__cards">
          {HERO_CARDS.map((c, i) => (
            <a key={c.title} href={c.href} className="qcard" style={{ animationDelay: `${400 + i * 110}ms` }}>
              <span className="qcard__icon"><FontAwesomeIcon icon={CARD_ICONS[c.icon]} /></span>
              <span className="qcard__title">{c.title}</span>
              <span className="qcard__more">{t('more')} <Icon name="chevronR" /></span>
            </a>
          ))}
        </div>
      </div>

      {/* Pastki logolar lentasi */}
      <div className="hlogos" aria-label={t('hero.resources')}>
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
