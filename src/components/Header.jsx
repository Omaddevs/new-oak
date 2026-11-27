import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Icon from './Icon';
import Brand from './Brand';
import SmartLink from './SmartLink';
import SearchOverlay from './SearchOverlay';
import MegaMenu from './MegaMenu';
import { NAV_SHORT } from './navShort';
import { useLocation } from 'react-router-dom';
import { NAV, ORG, SECTION_MENUS, SOCIALS } from '../data/content';
import { LANG, LANGS, setLang, t } from '../i18n';
import { useA11y } from '../a11y/A11yProvider';
import { speechSupported } from '../a11y/speech';
import { T } from '../a11y/strings';

/** Ovozli yordamchi: yoqilganda bosilgan/fokuslangan element ovoz chiqarib o'qiladi (src/a11y) */
function SpeakButton() {
  const { settings, toggleVoice } = useA11y();
  if (!speechSupported) return null;
  const on = settings.voice;
  const label = on ? t('header.voiceOff') : t('header.voiceOn');
  return (
    <button className={`tool ${on ? 'is-on' : ''}`} onClick={toggleVoice} title={label} aria-label={label} aria-pressed={on}>
      <Icon name="volume" />
    </button>
  );
}


/** Tashqariga bosilganda yopiladigan dropdown */
function Dropdown({ trigger, children, right = false, className = '' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const onDoc = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('click', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, []);
  return (
    <div className={`dropdown ${open ? 'is-open' : ''}`} ref={ref}>
      {trigger(() => setOpen((o) => !o), open)}
      <div className={`dropdown__menu ${right ? 'dropdown__menu--right' : ''} ${className}`} onClick={() => setOpen(false)}>
        {children}
      </div>
    </div>
  );
}

export default function Header({ solid = false }) {
  const { pathname, search: query } = useLocation();
  const here = pathname + query;
  const current = LANGS.find((l) => l.code === LANG);
  const [drawer, setDrawer] = useState(false);
  const [mega, setMega] = useState(false);
  const burgerRef = useRef(null);
  const [search, setSearch] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openSub, setOpenSub] = useState(null);
  const searchBtn = useRef(null);
  const barRef = useRef(null);
  const navRef = useRef(null);
  const [compact, setCompact] = useState(false);
  const a11y = useA11y();

  const openSearch = () => setSearch(true);

  // Ctrl/Cmd + K yoki "/" — qidiruvni ochish
  useEffect(() => {
    const onKey = (e) => {
      const typing = /input|textarea|select/i.test(e.target.tagName) || e.target.isContentEditable;
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) {
        e.preventDefault();
        openSearch();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // Menyu bandlari navbar'ga sig'masa (uzun tarjima, tor ekran) — menyu yon panelga o'tadi.
  // Bandlarning tabiiy kengligi o'lchanadi, shuning uchun til va shrift o'lchamidan qat'i nazar ishlaydi
  useLayoutEffect(() => {
    const bar = barRef.current;
    const nav = navRef.current;
    if (!bar || !nav) return undefined;
    const check = () => {
      if (getComputedStyle(nav).display === 'none') return setCompact(false); // tor ekran: CSS o'zi yashiradi
      const burger = bar.querySelector('.navbar__burger')?.offsetWidth ?? 0;
      const search = bar.querySelector('.navbar__search')?.offsetWidth ?? 0;
      const cta = bar.querySelector('.navbar__cta');
      // CTA keng ekranda matnli, 1660px dan torda faqat ikonka
      const ctaWidth = window.innerWidth > 1660 && cta ? cta.scrollWidth : 66;
      // .nav flex:1 — o'zi bo'sh joyni egallaydi, shuning uchun bandlarning o'z kengligi yig'iladi
      const items = [...nav.children].reduce((sum, li) => sum + li.getBoundingClientRect().width, 0);
      const need = items + parseFloat(getComputedStyle(nav).paddingLeft) + burger + search + ctaWidth + 8;
      setCompact(need > bar.clientWidth);
    };
    check();
    const ro = new ResizeObserver(check);
    ro.observe(bar);
    document.fonts?.ready.then(check);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 160);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawer || search || mega ? 'hidden' : '';
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setDrawer(false);
        setSearch(false);
        setMega(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawer, search, mega]);

  // Keng ekranli menyu: burger yashiringan o'lchamga o'tilsa yopiladi
  useEffect(() => {
    if (!mega) return undefined;
    const onResize = () => {
      const burger = burgerRef.current;
      if (!burger || getComputedStyle(burger).display === 'none') setMega(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [mega]);

  // Menyu ochiqligida suzuvchi tugmalar (chat, maxsus imkoniyatlar) yashiriladi
  useEffect(() => {
    document.documentElement.classList.toggle('is-mega-open', mega);
  }, [mega]);

  const closeMega = () => {
    setMega(false);
    burgerRef.current?.focus({ preventScroll: true });
  };

  // Boshqa sahifaga o'tilganda yopiladi
  useEffect(() => setMega(false), [pathname, query]);

  return (
    <>
      <header className={`header ${solid ? 'header--solid' : ''} ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="container">
          <div className="topbar">
            <Brand dark={solid} />

            <div className="topbar__mid">
              <span className="test-badge" role="status" title={t('header.testMode')} aria-label={t('header.testMode')}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M10.3 3.9 2.4 17.6A2 2 0 0 0 4.1 20.6h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                  <path d="M12 9.2v4.6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                  <circle cx="12" cy="17" r="1.1" fill="currentColor" />
                </svg>
                <span className="test-badge__full" aria-hidden="true">{t('header.testMode')}</span>
                <span className="test-badge__short" aria-hidden="true">{t('header.testShort')}</span>
                <span className="test-badge__tiny" aria-hidden="true">{t('header.testTiny')}</span>
              </span>
            </div>

            <div className="topbar__right">
              <a href={`mailto:${ORG.email}`} className="tlink tlink--contact" title={ORG.email} aria-label={t('header.email', { v: ORG.email })}><Icon name="mail" /><span className="tlink__text">{ORG.email}</span></a>
              <a href={ORG.trustPhoneHref} className="tlink tlink--contact" title={`${t('header.trust')}: +998 ${ORG.trustPhone}`} aria-label={`${t('header.trust')}: +998 ${ORG.trustPhone}`}><Icon name="phone" /><span className="tlink__text">+998 {ORG.trustPhone}</span></a>

              <div className="tools">
                <div className="dropdown">
                  <button
                    className="tool"
                    onClick={(e) => a11y.toggleToolbar(e.currentTarget)}
                    title={T.title}
                    aria-label={T.title}
                    aria-expanded={a11y.open}
                    aria-controls="a11y-panel"
                  >
                    <Icon name="eye" />
                  </button>
                </div>
                <SpeakButton />
              </div>

              <div className="socials">
                {SOCIALS.map((s) => (
                  <a key={s.icon} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}><Icon name={s.icon} /></a>
                ))}
              </div>

              <Dropdown
                right
                className="dropdown__menu--lang"
                trigger={(toggle, open) => (
                  <button
                    className="tlink lang"
                    onClick={toggle}
                    aria-haspopup="true"
                    aria-expanded={open}
                    aria-label={t('header.lang', { v: current.label })}
                  >
                    <Icon name="globe" size="sm" className="lang__globe" />
                    <span className="lang__label">{current.label}</span>
                    <Icon name="chevron" size="sm" />
                  </button>
                )}
              >
                {LANGS.map((l) => (
                  <button
                    key={l.code}
                    lang={l.html}
                    className={l.code === LANG ? 'is-active' : ''}
                    aria-current={l.code === LANG ? 'true' : undefined}
                    onClick={() => setLang(l.code)}
                  >
                    {l.label}
                    {l.code === LANG && <Icon name="check" size="sm" className="lang__check" />}
                  </button>
                ))}
              </Dropdown>
            </div>

            <button className="burger-mobile" onClick={() => setDrawer(true)} aria-label={t('header.menu')}><Icon name="menu" /></button>
          </div>

          <nav className={`navbar${compact ? ' navbar--compact' : ''}`} ref={barRef}>
            <button
              ref={burgerRef}
              className={`navbar__burger ${mega ? 'is-open' : ''}`}
              onClick={() => setMega((m) => !m)}
              aria-label={mega ? t('close') : t('header.allSections')}
              aria-expanded={mega}
              aria-controls="mega-menu"
            >
              <span className="burger-lines" aria-hidden="true"><i /><i /><i /></span>
            </button>
            <ul className="nav" ref={navRef} aria-hidden={compact || undefined}>
              {NAV.map((item) => (
                <li key={item.title} className={`nav__item ${item.href === here || item.children?.some((c) => c.href === here) ? 'is-active' : ''}`}>
                  <SmartLink href={item.href || '#'} className="nav__link" title={NAV_SHORT[item.title] ? item.title : undefined}>
                    {NAV_SHORT[item.title] ?? item.title}
                    {item.children && <Icon name="chevron" size="sm" />}
                  </SmartLink>
                  {item.children && (
                    <ul className="nav__sub">
                      {item.children.map((c) => (
                        <li key={c.title}>
                          <SmartLink href={c.href} className={c.href === here ? 'is-active' : ''}>{c.title}</SmartLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
            <div className="navbar__actions">
              <button ref={searchBtn} className={`navbar__search ${search ? 'is-active' : ''}`} onClick={openSearch} aria-label={t('header.search')} title={t('header.searchHint')}>
                <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
                  <circle cx="10.5" cy="10.5" r="7" />
                  <path d="M15.8 15.8 21 21" />
                </svg>
              </button>
              {/* Doimiy havola: korrupsiya haqida anonim xabar */}
              <SmartLink href="/korrupsiya-haqida-xabar" className="navbar__corr" title={t('kp.nav')} aria-label={t('kp.nav')}>
                <Icon name="shield" />
              </SmartLink>
              <SmartLink href="/#feedback" className="navbar__cta" title={t('header.appeal')}>
                <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="currentColor" d="M6.5 2h11A4.5 4.5 0 0 1 22 6.5v7a4.5 4.5 0 0 1-4.5 4.5h-3.7L12 21.2 10.2 18H6.5A4.5 4.5 0 0 1 2 13.5v-7A4.5 4.5 0 0 1 6.5 2z" />
                  <path fill="#fff" fillOpacity=".22" d="M6.5 2h11A4.5 4.5 0 0 1 22 6.5V9C17 6 9 6 2 10V6.5A4.5 4.5 0 0 1 6.5 2z" />
                </svg>
                <span>{t('header.appeal')}</span>
              </SmartLink>
            </div>
          </nav>
        </div>
      </header>

      {/* Barcha bo'limlar (keng ekran) */}
      <MegaMenu
        open={mega}
        here={here}
        onClose={closeMega}
        onSearch={() => { setMega(false); openSearch(); }}
        onA11y={() => { setMega(false); a11y.toggleToolbar(burgerRef.current); }}
      />

      {/* Qidiruv oynasi */}
      <SearchOverlay open={search} onClose={() => setSearch(false)} />

      {/* Yon menyu */}
      <div className={`drawer ${drawer ? 'is-open' : ''}`} onClick={(e) => e.target === e.currentTarget && setDrawer(false)}>
        <aside className="drawer__panel">
          <div className="drawer__head">
            <Brand className="brand--drawer" />
            <button className="drawer__close" onClick={() => setDrawer(false)} aria-label={t('close')}><Icon name="close" /></button>
          </div>
          <nav className="drawer__nav">
            {[...NAV, ...SECTION_MENUS].map((item, i) => (
              <div key={item.title} className={`drawer__group ${openSub === i ? 'is-open' : ''}`}>
                {item.children ? (
                  <>
                    <button className="drawer__link" onClick={() => setOpenSub(openSub === i ? null : i)}>
                      {item.title}<Icon name="chevron" size="sm" />
                    </button>
                    <div className="drawer__sub">
                      {item.children.map((c) => <SmartLink key={c.title} href={c.href} onClick={() => setDrawer(false)}>{c.title}</SmartLink>)}
                    </div>
                  </>
                ) : (
                  <SmartLink className="drawer__link" href={item.href} onClick={() => setDrawer(false)}>{item.title}</SmartLink>
                )}
              </div>
            ))}
          </nav>
          <div className="drawer__contacts">
            <SmartLink className="drawer__corr" href="/korrupsiya-haqida-xabar" onClick={() => setDrawer(false)}><Icon name="shield" />{t('kp.nav')}</SmartLink>
            <a href={ORG.trustPhoneHref}><Icon name="phone" />{t('header.trust')}: {ORG.trustPhone}</a>
            <a href={`mailto:${ORG.email}`}><Icon name="mail" />{ORG.email}</a>
            <div className="drawer__langs" role="group" aria-label={t('header.lang', { v: current.label })}>
              {LANGS.map((l) => (
                <button
                  key={l.code}
                  lang={l.html}
                  className={l.code === LANG ? 'is-active' : ''}
                  aria-pressed={l.code === LANG}
                  onClick={() => setLang(l.code)}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
