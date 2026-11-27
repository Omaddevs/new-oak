import Icon from './Icon';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faNewspaper, faCalendarDays, faRectangleList, faBuilding } from '@fortawesome/free-regular-svg-icons';
import SmartLink from './SmartLink';
import { HERO_CARDS, HERO_TEXT, HERO_PLATFORMS, PARTNERS, ORG, STATS } from '../data/content';
import { useCountUp, useInView } from '../hooks/useInView';
import { LANG, formatNumber, t } from '../i18n';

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

// Hero'dagi ko'rsatkichlar: bazadagi STATS ning birinchi uchtasi (admin panel: Sayt sozlamalari)
const HERO_STATS = STATS.slice(0, 3);

/** Kursor ortidan yuradigan yorug'lik (kartalarda) — CSS --mx/--my orqali */
function trackGlow(e) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
}

function HeroStats() {
  const [ref, inView] = useInView({ threshold: 0.3 });
  return (
    <dl ref={ref} className="hstats">
      {HERO_STATS.map((s) => <HeroStat key={s.label} {...s} run={inView} />)}
    </dl>
  );
}

function HeroStat({ value, suffix = '', label, run }) {
  const n = useCountUp(value, run);
  return (
    <div className="hstat">
      <dt>{label}</dt>
      <dd>{formatNumber(n)}{suffix}</dd>
    </div>
  );
}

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
      <div className="hero__grid" aria-hidden="true" />
      <div className="hero__glow hero__glow--a" aria-hidden="true" />
      <div className="hero__glow hero__glow--b" aria-hidden="true" />

      <div className="container hero__content">
        {/* Chap ustun — sarlavha */}
        <div className="hero__main">
          <p className="hero__kicker">
            <img src="/logo.png" alt="" aria-hidden="true" />
            <span>{kicker[0]} {kicker[1]}</span>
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

          {HERO_STATS.length > 0 && <HeroStats />}
        </div>

        {/* O'ng ustun — tezkor xizmatlar va platformalar */}
        <div className="hpanel">
          <div className="hpanel__head">
            <h2>{t('hero.quick')}</h2>
            <span className="hpanel__live" aria-hidden="true" />
          </div>
          <div className="hero__cards">
            {HERO_CARDS.map((c, i) => (
              <a
                key={c.title}
                href={c.href}
                className="qcard"
                onMouseMove={trackGlow}
                style={{ animationDelay: `${450 + i * 100}ms` }}
              >
                <span className="qcard__top">
                  <span className="qcard__icon"><FontAwesomeIcon icon={CARD_ICONS[c.icon]} /></span>
                  <span className="qcard__num">{String(i + 1).padStart(2, '0')}</span>
                </span>
                <span className="qcard__title">{c.title}</span>
                <span className="qcard__more">{t('more')} <Icon name="chevronR" /></span>
              </a>
            ))}
          </div>

          {HERO_PLATFORMS.length > 0 && (
            <div className="hplat">
              <h3 className="hplat__title">{t('hero.platforms')}</h3>
              <div className="hplat__box">
                {HERO_PLATFORMS.map((p) => (
                  <a key={p.title} href={p.href} target="_blank" rel="noopener noreferrer" className="hplat__item">
                    <span className="hplat__icon"><Icon name={p.icon} /></span>
                    <span className="hplat__name">{p.title}</span>
                    <Icon name="external" className="hplat__ext" />
                  </a>
                ))}
              </div>
            </div>
          )}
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
