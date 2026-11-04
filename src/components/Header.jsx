import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import Brand from './Brand';
import SmartLink from './SmartLink';
import SearchOverlay from './SearchOverlay';
import { useLocation } from 'react-router-dom';
import { LANGS, NAV, ORG, SOCIALS } from '../data/content';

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

function A11yPanel() {
  const [mode, setMode] = useState('normal');
  const [font, setFont] = useState(0);
  useEffect(() => {
    document.documentElement.dataset.a11y = mode;
  }, [mode]);
  useEffect(() => {
    document.documentElement.style.fontSize = `${100 + font * 10}%`;
  }, [font]);
  return (
    <div className="a11y" onClick={(e) => e.stopPropagation()}>
      <p className="a11y__title">Ko‘rinish</p>
      <div className="a11y__row">
        {['normal', 'gray', 'invert'].map((m) => (
          <button key={m} className={mode === m ? 'is-active' : ''} data-mode={m} onClick={() => setMode(m)}>A</button>
        ))}
      </div>
      <p className="a11y__title">Shrift o‘lchami</p>
      <div className="a11y__row">
        <button onClick={() => setFont((f) => Math.max(f - 1, -1))}>A−</button>
        <button onClick={() => setFont(0)}>A</button>
        <button onClick={() => setFont((f) => Math.min(f + 1, 2))}>A+</button>
      </div>
    </div>
  );
}

export default function Header({ solid = false }) {
  const { pathname, search: query } = useLocation();
  const here = pathname + query;
  const [lang, setLang] = useState(LANGS[0]);
  const [drawer, setDrawer] = useState(false);
  const [search, setSearch] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openSub, setOpenSub] = useState(null);
  const [origin, setOrigin] = useState({ x: 0, y: 0 });
  const searchBtn = useRef(null);

  const openSearch = () => {
    const r = searchBtn.current?.getBoundingClientRect();
    setOrigin(r && r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: window.innerWidth / 2, y: 80 });
    setSearch(true);
  };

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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 160);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawer || search ? 'hidden' : '';
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setDrawer(false);
        setSearch(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawer, search]);

  return (
    <>
      <header className={`header ${solid ? 'header--solid' : ''} ${scrolled ? 'is-scrolled' : ''}`}>
        <div className="container">
          <div className="topbar">
            <Brand />

            <div className="topbar__right">
              <a href={`mailto:${ORG.email}`} className="tlink"><Icon name="mail" />{ORG.email}</a>
              <a href={ORG.trustPhoneHref} className="tlink" title="Ishonch telefoni"><Icon name="phone" />+998 {ORG.trustPhone}</a>

              <div className="tools">
                <Dropdown
                  right
                  trigger={(toggle) => (
                    <button className="tool" onClick={toggle} title="Maxsus imkoniyatlar" aria-label="Maxsus imkoniyatlar">
                      <Icon name="eye" />
                    </button>
                  )}
                >
                  <A11yPanel />
                </Dropdown>
              </div>

              <div className="socials">
                {SOCIALS.map((s) => (
                  <a key={s.icon} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label}><Icon name={s.icon} /></a>
                ))}
              </div>

              <Dropdown
                right
                trigger={(toggle) => (
                  <button className="tlink lang" onClick={toggle}>{lang}<Icon name="chevron" size="sm" /></button>
                )}
              >
                {LANGS.map((l) => (
                  <button key={l} className={l === lang ? 'is-active' : ''} onClick={() => setLang(l)}>{l}</button>
                ))}
              </Dropdown>
            </div>

            <button className="burger-mobile" onClick={() => setDrawer(true)} aria-label="Menyu"><Icon name="menu" /></button>
          </div>

          <nav className="navbar">
            <button className="navbar__burger" onClick={() => setDrawer(true)} aria-label="Barcha bo‘limlar"><Icon name="menu" /></button>
            <ul className="nav">
              {NAV.map((item) => (
                <li key={item.title} className={`nav__item ${item.children?.some((c) => c.href === here) ? 'is-active' : ''}`}>
                  <a href={item.href || '#'} className="nav__link">
                    {item.title}
                    {item.children && <Icon name="chevron" size="sm" />}
                  </a>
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
              <button ref={searchBtn} className={`navbar__search ${search ? 'is-active' : ''}`} onClick={openSearch} aria-label="Qidirish" title="Qidirish (Ctrl+K)"><Icon name="search" /></button>
              <SmartLink href="/#feedback" className="navbar__cta" title="Onlayn murojaat"><Icon name="chat" /><span>Onlayn murojaat</span></SmartLink>
            </div>
          </nav>
        </div>
      </header>

      {/* Qidiruv oynasi */}
      <SearchOverlay open={search} origin={origin} onClose={() => setSearch(false)} />

      {/* Yon menyu */}
      <div className={`drawer ${drawer ? 'is-open' : ''}`} onClick={(e) => e.target === e.currentTarget && setDrawer(false)}>
        <aside className="drawer__panel">
          <div className="drawer__head">
            <Brand className="brand--drawer" />
            <button className="drawer__close" onClick={() => setDrawer(false)} aria-label="Yopish"><Icon name="close" /></button>
          </div>
          <nav className="drawer__nav">
            {NAV.map((item, i) => (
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
                  <a className="drawer__link" href={item.href} onClick={() => setDrawer(false)}>{item.title}</a>
                )}
              </div>
            ))}
          </nav>
          <div className="drawer__contacts">
            <a href={ORG.trustPhoneHref}><Icon name="phone" />Ishonch telefoni: {ORG.trustPhone}</a>
            <a href={`mailto:${ORG.email}`}><Icon name="mail" />{ORG.email}</a>
            <div className="drawer__langs">
              {LANGS.map((l) => (
                <button key={l} className={l === lang ? 'is-active' : ''} onClick={() => setLang(l)}>{l}</button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
