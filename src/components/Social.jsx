import Icon from './Icon';
import { SOCIALS, ORG } from '../data/content';
import { useInView } from '../hooks/useInView';
import { t } from '../i18n';

// oak.uz da faqat Facebook va Telegram sahifalari bor — telefonlar shu ikkisiga bog'langan
const tg = SOCIALS.find((s) => s.icon === 'telegram');
const fb = SOCIALS.find((s) => s.icon === 'facebook');
const NAME = ORG.line3 + ' ' + ORG.line4; // "Oliy attestatsiya komissiyasi"
const img = (n) => `/news/${n}.jpg`;

/* ---------- Telefon ekranlari (CSS bilan chizilgan maketlar) ---------- */

function FbPost() {
  return (
    <div className="scr scr--fb">
      <div className="fb-top"><b>facebook</b><span>Log in</span></div>
      <div className="fb-post">
        <div className="fb-post__head">
          <img src="/logo.png" alt="" className="scr__ava" />
          <span><b>{NAME}</b><small>@oakuzbekistan</small></span>
        </div>
        <span className="scr__line scr__line--d" /><span className="scr__line scr__line--d scr__line--s" />
        <img src={img('oak-31164')} alt="" className="fb-post__img" />
        <div className="fb-post__acts"><i /><i /><i /></div>
      </div>
      <img src={img('oak-30900')} alt="" className="fb-post__img" />
    </div>
  );
}

// Haqiqiy skrinshot (public/social/) — telefon ekraniga to'liq joylanadi
function Shot({ src, alt }) {
  return (
    <span className="scr scr--shot">
      <img src={src} alt={alt} loading="lazy" />
    </span>
  );
}
const TgShot = () => <Shot src="/social/telegram.jpg" alt={t('social.tgAlt')} />;
const TgProfileShot = () => <Shot src="/social/telegram-profile.jpg" alt={t('social.tgProfileAlt')} />;
const FbShot = () => <Shot src="/social/facebook.jpg" alt={t('social.fbAlt')} />;

// 1–3 telefonlarda haqiqiy skrinshotlar, 4-sida — Facebook post maketi
const PHONES = [
  { Screen: TgProfileShot, link: tg },
  { Screen: TgShot, link: tg },
  { Screen: FbShot, link: fb },
  { Screen: FbPost, link: fb },
];

export default function Social() {
  const [ref, inView] = useInView({ threshold: 0.25 });
  return (
    <section className={`social ${inView ? 'is-in' : ''}`} ref={ref}>
      <div className="social__phones">
        {PHONES.map(({ Screen, link }, i) => (
          <a
            key={i}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`sphone sphone--${i + 1}`}
            aria-label={t('social.page', { name: link.label })}
          >
            <span className="sphone__float">
              <span className="sphone__frame">
                <span className="sphone__island" />
                <Screen />
              </span>
            </span>
          </a>
        ))}
      </div>

      <div className="social__body">
        <h2>{t('social.title')}</h2>
        <div className="social__btns">
          {SOCIALS.map((s, i) => (
            <a key={s.icon} href={s.href} target="_blank" rel="noopener noreferrer" style={{ '--d': `${750 + i * 90}ms` }}>
              <Icon name={s.icon} />{s.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
