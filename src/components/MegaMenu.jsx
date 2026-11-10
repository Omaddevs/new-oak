import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import Brand from './Brand';
import SmartLink from './SmartLink';
import { NAV, ORG, SECTION_MENUS, SOCIALS } from '../data/content';
import { LANG, LANGS, setLang, t } from '../i18n';
import { T } from '../a11y/strings';
import { NAV_SHORT } from './navShort';

// Pastki qatordagi tezkor kartalar
const CARDS = [
  { key: 'appeal', href: '/#feedback', icon: 'send' },
  { key: 'defense', href: '/himoya-elonlari', icon: 'award' },
  { key: 'open', href: '/ochiq-malumotlar-toplami', icon: 'database' },
];

/**
 * "Barcha bo'limlar" — to'liq ekranli menyu. Ochilishda ko'k parda chapdan o'ngga o'tadi, ortidan oq sahifa ochiladi.
 * onSearch / onA11y — menyuni yopib, qidiruv yoki maxsus imkoniyatlar panelini ochadi
 */
export default function MegaMenu({ open, here, onClose, onSearch, onA11y }) {
  const closeBtn = useRef(null);
  const body = useRef(null);
  const [hot, setHot] = useState(null);
  const [langOpen, setLangOpen] = useState(false);
  const groups = [...NAV, ...SECTION_MENUS].filter((g) => g.children?.length);
  const current = LANGS.find((l) => l.code === LANG);

  useEffect(() => {
    if (open) {
      closeBtn.current?.focus({ preventScroll: true });
      if (body.current) body.current.scrollTop = 0;
    } else {
      setHot(null);
      setLangOpen(false);
    }
  }, [open]);

  // Yuqori qatordagi bo'lim bosilsa — ro'yxatdagi guruhiga silliq o'tadi va ajralib turadi
  const jump = (i) => {
    setHot(i);
    document.getElementById(`mega-g${i}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  return (
    <div
      id="mega-menu"
      className={`mega ${open ? 'is-open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={t('header.allSections')}
      aria-hidden={!open}
    >
      <div className="mega__wipe" aria-hidden="true" />
      <div className="mega__sheet">
        <img className="mega__watermark" src="/logo-emblem.png" alt="" aria-hidden="true" />

        {/* ---------- 1-qator: aloqa, logo, amallar ---------- */}
        <div className="mega__top">
          <div className="mega__wrap mega__top-in">
            <div className="mega__side">
              <button type="button" className="mega__sq mega__sq--soft" onClick={onA11y} title={T.title} aria-label={T.title}>
                <Icon name="access" />
              </button>
              <a href={ORG.trustPhoneHref} className="mega__tl" aria-label={`${t('header.trust')}: +998 ${ORG.trustPhone}`}>
                <Icon name="phone" /><span>+998 {ORG.trustPhone}</span>
              </a>
              <a href={`mailto:${ORG.email}`} className="mega__tl mega__tl--mail" aria-label={t('header.email', { v: ORG.email })}>
                <Icon name="mail" /><span>{ORG.email}</span>
              </a>
            </div>

            <div className="mega__logo" onClick={onClose}><Brand dark className="brand--mega" /></div>

            <div className="mega__side mega__side--end">
              <SmartLink href="/ochiq-malumotlar-toplami" className="mega__tl mega__tl--open" title={t('mega.open.title')} onClick={onClose}>
                <Icon name="database" /><span>{t('mega.open.title')}</span>
              </SmartLink>
              <div className={`mega__lang ${langOpen ? 'is-open' : ''}`}>
                <button
                  type="button"
                  className="mega__tl"
                  onClick={() => setLangOpen((v) => !v)}
                  aria-haspopup="true"
                  aria-expanded={langOpen}
                  aria-label={t('header.lang', { v: current.label })}
                >
                  <Icon name="globe" /><span>{current.label}</span><Icon name="chevron" size="sm" className="mega__chev" />
                </button>
                <div className="mega__lang-menu">
                  {LANGS.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      lang={l.html}
                      className={l.code === LANG ? 'is-active' : ''}
                      aria-current={l.code === LANG ? 'true' : undefined}
                      onClick={() => setLang(l.code)}
                    >
                      {l.label}{l.code === LANG && <Icon name="check" size="sm" />}
                    </button>
                  ))}
                </div>
              </div>
              <SmartLink href="/#feedback" className="mega__cta" title={t('header.appeal')} onClick={onClose}>
                <span>{t('header.appeal')}</span>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </SmartLink>
              <button ref={closeBtn} type="button" className="mega__sq mega__close" onClick={onClose} aria-label={t('close')}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
              </button>
            </div>
          </div>
        </div>

        {/* ---------- 2-qator: qidiruv, bo'limlar, ijtimoiy tarmoqlar ---------- */}
        <div className="mega__bar">
          <div className="mega__wrap mega__bar-in">
            <button type="button" className="mega__search" onClick={onSearch} aria-label={t('header.search')} title={t('header.searchHint')}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M15.8 15.8 21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
            <ul className="mega__nav">
              {NAV.map((item) => {
                const gi = groups.indexOf(item);
                return (
                  <li key={item.title}>
                    {gi >= 0 ? (
                      <button
                        type="button"
                        className={hot === gi ? 'is-hot' : ''}
                        onMouseEnter={() => setHot(gi)}
                        onFocus={() => setHot(gi)}
                        onClick={() => jump(gi)}
                        title={NAV_SHORT[item.title] ? item.title : undefined}
                      >
                        {NAV_SHORT[item.title] ?? item.title}<Icon name="chevron" size="sm" />
                      </button>
                    ) : (
                      <SmartLink href={item.href} onClick={onClose}>{item.title}</SmartLink>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="mega__socials">
              {SOCIALS.map((s) => (
                <a key={s.icon} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}><Icon name={s.icon} /></a>
              ))}
            </div>
          </div>
        </div>

        {/* ---------- Bo'limlar ---------- */}
        <div className="mega__body" ref={body} onMouseLeave={() => setHot(null)}>
          <nav className={`mega__wrap mega__grid ${hot != null ? 'has-hot' : ''}`} aria-label={t('header.allSections')}>
            {groups.map((g, i) => (
              <section
                key={g.title}
                id={`mega-g${i}`}
                className={`mega__col ${hot === i ? 'is-hot' : ''}`}
                style={{ '--i': i }}
                onMouseEnter={() => setHot(i)}
              >
                <h3 className="mega__title">{g.title}</h3>
                <ul className="mega__links">
                  {g.children.map((c) => (
                    <li key={c.title}>
                      <SmartLink
                        href={c.href}
                        className={c.href === here ? 'is-active' : ''}
                        aria-current={c.href === here ? 'page' : undefined}
                        onClick={onClose}
                      >
                        {c.title}
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>
        </div>

        {/* ---------- Tezkor kartalar ---------- */}
        <div className="mega__foot">
          <div className="mega__wrap mega__cards">
            {CARDS.map((c, i) => (
              <SmartLink key={c.key} href={c.href} className="mega__card" style={{ '--i': i }} onClick={onClose}>
                <span className="mega__card-text">
                  <b>{t(`mega.${c.key}.title`)}</b>
                  <small>{t(`mega.${c.key}.text`)}</small>
                  <em>
                    {t(`mega.${c.key}.more`)}
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  </em>
                </span>
                <span className="mega__art" aria-hidden="true">
                  <i className="mega__art-back" />
                  <i className="mega__art-front"><Icon name={c.icon} /></i>
                </span>
              </SmartLink>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
