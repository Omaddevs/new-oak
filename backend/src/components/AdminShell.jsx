'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FeedbackProvider, Icon, api, useFeedback } from './ui';
import { ROLES, can } from '@/lib/roles';
import { formatPhone } from '@/lib/password-format';

const AdminCtx = createContext(null);
export const useAdmin = () => useContext(AdminCtx);

const COLLAPSED_KEY = 'oak-admin-menu-collapsed';

const NAV = [
  { group: 'Asosiy', icon: 'home', items: [{ href: '/admin', icon: 'home', label: 'Boşqaruv paneli', perm: 'dashboard' }] },
  {
    group: 'Kontent',
    icon: 'pages',
    items: [
      { href: '/admin/yangiliklar', icon: 'news', label: 'Yangiliklar va e’lonlar', perm: 'content' },
      { href: '/admin/sahifalar', icon: 'pages', label: 'Sahifalar', perm: 'content' },
      { href: '/admin/korrupsiya-sahifasi', icon: 'shield', label: 'Korrupsiya sahifasi', perm: 'content' },
      { href: '/admin/tarkibiy-tuzilma', icon: 'org', label: 'Tarkibiy tuzilma', perm: 'content' },
      { href: '/admin/himoya', icon: 'shield', label: 'Himoya e’lonlari', perm: 'content' },
      { href: '/admin/reestrlar', icon: 'registry', label: 'Reestrlar', perm: 'content' },
      { href: '/admin/matbuot', icon: 'press', label: 'Matbuot va naşrlar', perm: 'content' },
      { href: '/admin/arxiv', icon: 'archive', label: 'Eski sayt arxivi', perm: 'content' },
      { href: '/admin/mediateka', icon: 'media', label: 'Mediateka', perm: 'content' },
      { href: '/admin/fayllar', icon: 'files', label: 'Fayllar', perm: 'files' },
    ],
  },
  { group: 'Aloqa', icon: 'appeals', items: [{ href: '/admin/murojaatlar', icon: 'appeals', label: 'Murojaatlar', perm: 'appeals', badge: 'newAppeals' }] },
  // Administrator va Super administrator: Ilmiy ekspertlar reyestriga arizalar
  { group: 'Ekspertlar', icon: 'award', items: [{ href: '/admin/ekspertlar', icon: 'award', label: 'Ekspertlik arizalari', perm: 'experts', badge: 'newExperts' }] },
  // Faqat Super administrator: korrupsiya haqidagi xabarlar
  { group: 'Antikorrupsiya', icon: 'shield', items: [{ href: '/admin/korrupsiya', icon: 'shield', label: 'Korrupsiya xabarlari', perm: 'corruption', badge: 'newCorruption' }] },
  {
    group: 'Tizim',
    icon: 'settings',
    items: [
      { href: '/admin/sozlamalar', icon: 'settings', label: 'Sayt sozlamalari', perm: 'settings' },
      { href: '/admin/foydalanuvchilar', icon: 'users', label: 'Foydalanuvçilar', perm: 'users' },
      { href: '/admin/jurnal', icon: 'audit', label: 'Amallar jurnali', perm: 'audit' },
    ],
  },
];

// Sahifa → kerakli ruxsat. Ruxsatsiz sahifa ochilsa qobiq ichida "Ruxsat yo'q" chiqadi (ma'lumotni API baribir bermaydi)
const ROUTE_PERMS = [
  ['/admin/statistika/murojaatlar', 'appeals'], ['/admin/statistika', 'content'],
  ['/admin/korrupsiya-sahifasi', 'content'], ['/admin/yangiliklar', 'content'], ['/admin/sahifalar', 'content'], ['/admin/tarkibiy-tuzilma', 'content'], ['/admin/himoya', 'content'],
  ['/admin/reestrlar', 'content'], ['/admin/matbuot', 'content'], ['/admin/arxiv', 'content'], ['/admin/mediateka', 'content'],
  ['/admin/fayllar', 'files'], ['/admin/murojaatlar', 'appeals'], ['/admin/sozlamalar', 'settings'], ['/admin/foydalanuvchilar', 'users'],
  ['/admin/jurnal', 'audit'], ['/admin/korrupsiya', 'corruption'], ['/admin/ekspertlar', 'experts'],
];
const routePerm = (path) => (path === '/admin' ? 'dashboard' : ROUTE_PERMS.find(([p]) => path === p || path.startsWith(`${p}/`))?.[1]);

const isActive = (href, path) => (href === '/admin' ? path === '/admin' : path === href || path.startsWith(`${href}/`));
const groupId = (group) => `a-nav-${group.toLowerCase()}`;
const ADD_HREF = '/admin/yangiliklar/yangi';

/**
 * Ikonkalar ustuni qoidalari:
 * - bitta sahifali guruh (Asosiy, Aloqa) to'g'ridan-to'g'ri o'sha sahifani ochadi;
 * - ko'p sahifali guruh: menyu ochiq bo'lsa, menyudagi guruhga o'tib uni yoritadi,
 *   menyu yig'ilgan bo'lsa, yonida ro'yxat (flyout) ochiladi: Esc, tashqariga bosish yoki sahifa almashsa yopiladi;
 * - faol bo'lim chap chiziq bilan belgilanadi, har tugmada yorliq (tooltip) chiqadi;
 * - chiqishdan oldin tasdiq so'raladi.
 */
function Rail({ groups, path, collapsed, canContent, badges }) {
  const { confirm } = useFeedback();
  const [fly, setFly] = useState(null); // { group, top }
  const [leaving, setLeaving] = useState(false);
  const flyRef = useRef(null);
  const flashTimer = useRef(0);

  useEffect(() => { setFly(null); }, [path, collapsed]);

  // Flyout: tashqariga bosish, Esc, oyna o'lchami o'zgarishi bilan yopiladi; ochilganda birinchi havolaga fokus
  useEffect(() => {
    if (!fly) return undefined;
    const onDown = (e) => {
      if (flyRef.current?.contains(e.target) || e.target.closest?.(`[data-rail-group="${fly.group}"]`)) return;
      setFly(null);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') {
        document.querySelector(`[data-rail-group="${fly.group}"]`)?.focus();
        setFly(null);
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const links = [...(flyRef.current?.querySelectorAll('a') ?? [])];
        if (!links.length) return;
        e.preventDefault();
        const i = links.indexOf(document.activeElement);
        const next = e.key === 'ArrowDown' ? (i + 1) % links.length : (i - 1 + links.length) % links.length;
        links[next].focus();
      }
    };
    const close = () => setFly(null);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', close);
    requestAnimationFrame(() => flyRef.current?.querySelector('a')?.focus({ preventScroll: true }));
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', close);
    };
  }, [fly]);

  useEffect(() => () => clearTimeout(flashTimer.current), []);

  // Menyu ko'rinib turibdimi: telefonda menyu doim rail yonida chiqadi
  const menuVisible = () => !collapsed || window.matchMedia('(max-width: 900px)').matches;

  const openGroup = (g, e) => {
    if (!menuVisible()) {
      if (fly?.group === g.group) { setFly(null); return; }
      const r = e.currentTarget.getBoundingClientRect();
      const height = 56 + g.items.length * 44;
      setFly({ group: g.group, top: Math.max(12, Math.min(r.top - 6, window.innerHeight - height - 12)) });
      return;
    }
    const el = document.getElementById(groupId(g.group));
    if (!el) return;
    el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    el.classList.remove('is-flash');
    void el.offsetWidth; // animatsiya qaytadan boshlansin
    el.classList.add('is-flash');
    clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => el.classList.remove('is-flash'), 1300);
    el.querySelector('a')?.focus({ preventScroll: true });
  };

  const logout = async () => {
    const ok = await confirm({ title: 'Tizimdan çiqiş', text: 'Joriy sessiya yakunlanadi. Saqlanmagan özgarişlar yöqoladi.', action: 'Çiqiş' });
    if (!ok) return;
    setLeaving(true);
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    window.location.href = '/admin/login';
  };

  const flyGroup = fly && groups.find((g) => g.group === fly.group);

  return (
    <nav className="a-rail" aria-label="Bölimlar">
      <Link href="/admin" className="a-rail__logo" aria-label="Boşqaruv paneli">
        <img src="/logo.png" alt="" width="40" height="40" />
      </Link>
      <ul className="a-rail__groups">
        {groups.map((g) => {
          const here = g.items.some((i) => isActive(i.href, path));
          const count = g.items.reduce((s, i) => s + (i.badge ? badges[i.badge] ?? 0 : 0), 0);
          const dot = count > 0;
          const tip = dot ? `${g.group} · ${count} ta yangi` : g.group;
          const cls = `a-rail__btn${here ? ' is-active' : ''}${fly?.group === g.group ? ' is-open' : ''}`;
          const inner = <><Icon name={g.icon} />{dot && <i className="a-rail__dot" aria-hidden="true" />}</>;
          // Bitta sahifali guruh: to'g'ridan-to'g'ri havola
          if (g.items.length === 1) {
            const only = g.items[0];
            return (
              <li key={g.group}>
                <Link href={only.href} className={cls} data-tip={tip} aria-label={dot ? `${only.label}: ${count} ta yangi` : only.label} aria-current={isActive(only.href, path) ? 'page' : undefined}>{inner}</Link>
              </li>
            );
          }
          return (
            <li key={g.group}>
              <button
                type="button"
                className={cls}
                data-tip={tip}
                data-rail-group={g.group}
                onClick={(e) => openGroup(g, e)}
                aria-label={g.group}
                aria-haspopup={collapsed ? 'menu' : undefined}
                aria-expanded={collapsed ? fly?.group === g.group : undefined}
              >
                {inner}
              </button>
            </li>
          );
        })}
      </ul>
      {canContent && (
        <Link href={ADD_HREF} className={`a-rail__btn a-rail__add${path === ADD_HREF ? ' is-active' : ''}`} data-tip="Yangilik qöşiş" aria-label="Yangilik qöşiş"><Icon name="plus" /></Link>
      )}
      <button type="button" className="a-rail__btn a-rail__out" data-tip="Çiqiş" onClick={logout} disabled={leaving} aria-label="Tizimdan çiqiş"><Icon name={leaving ? 'spin' : 'logout'} spin={leaving} /></button>

      {flyGroup && (
        <div className="a-fly" ref={flyRef} style={{ top: fly.top }} role="menu" aria-label={flyGroup.group}>
          <div className="a-fly__title">{flyGroup.group}</div>
          {flyGroup.items.map((i) => (
            <Link key={i.href} href={i.href} role="menuitem" className={isActive(i.href, path) ? 'is-active' : ''} aria-current={isActive(i.href, path) ? 'page' : undefined} onClick={() => setFly(null)}>
              <Icon name={i.icon} /><span>{i.label}</span>
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}

export default function AdminShell({ user, siteUrl, newAppeals, newCorruption = 0, newExperts = 0, children }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const allowed = (p) => !user.mustChangePassword && !user.mustSetupTwoFactor && (!p || can(user, p));
  const groups = NAV.map((g) => ({ ...g, items: g.items.filter((i) => allowed(i.perm)) })).filter((g) => g.items.length);
  const canContent = allowed('content');
  const canAppeals = allowed('appeals');
  // Parol yoki 2FA sozlanayotganda layout o'z ekranini ko'rsatadi: uni yashirmaymiz
  const blocked = !user.mustChangePassword && !user.mustSetupTwoFactor && Boolean(routePerm(path)) && !can(user, routePerm(path));
  const badges = { newAppeals: canAppeals ? newAppeals : 0, newCorruption: allowed('corruption') ? newCorruption : 0, newExperts: allowed('experts') ? newExperts : 0 };

  useEffect(() => { setOpen(false); }, [path]);
  // Server HTML'i bilan farq qilmasligi uchun tanlov brauzerda ochilgandan keyin o'qiladi
  useEffect(() => { setCollapsed(localStorage.getItem(COLLAPSED_KEY) === '1'); }, []);

  const toggleMenu = () => {
    // Telefonda menyu surilib chiqadi, kompyuterda yig'iladi
    if (window.matchMedia('(max-width: 900px)').matches) { setOpen(true); return; }
    setCollapsed((v) => {
      localStorage.setItem(COLLAPSED_KEY, v ? '0' : '1');
      return !v;
    });
  };

  return (
    <AdminCtx.Provider value={{ user, siteUrl, can: (p) => can(user, p) }}>
      <FeedbackProvider>
        <a href="#content" className="a-skip">Asosiy mazmunga ötiş</a>
        <div className={`a-shell${open ? ' is-open' : ''}${collapsed ? ' is-collapsed' : ''}`}>
          <aside className="a-side" aria-label="Asosiy menyu">
            <Rail groups={groups} path={path} collapsed={collapsed} canContent={canContent} badges={badges} />

            <div className="a-menu">
              <Link href="/admin" className="a-brand"><b>OAK</b><small>Boşqaruv paneli</small></Link>
              <nav className="a-nav">
                {groups.map((g) => (
                  <div key={g.group} id={groupId(g.group)} className="a-nav__group">
                    <h2>{g.group}</h2>
                    <ul>
                      {g.items.map((i) => (
                        <li key={i.href}>
                          <Link href={i.href} className={isActive(i.href, path) ? 'is-active' : ''} aria-current={isActive(i.href, path) ? 'page' : undefined}>
                            <Icon name={i.icon} /><span>{i.label}</span>
                            {i.badge && badges[i.badge] > 0 && <em aria-label={`${badges[i.badge]} ta yangi`}>{badges[i.badge]}</em>}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </nav>
              <div className="a-promo">
                <b>Oçiq sayt</b>
                <p>Özgarişlaringiz saytda qanday körinişini tekşiring.</p>
                <a href={siteUrl} target="_blank" rel="noopener noreferrer" className="a-btn a-btn--sm">Saytni oçiş<Icon name="external" /></a>
              </div>
            </div>
          </aside>
          <button type="button" className="a-backdrop" onClick={() => setOpen(false)} aria-label="Menyuni yopiş" tabIndex={open ? 0 : -1} />

          <div className="a-main">
            <header className="a-top">
              <button type="button" className="a-top__toggle" onClick={toggleMenu} aria-label="Menyuni oçiş yoki yiğiş" aria-expanded={!collapsed}><Icon name="panel" /></button>
              {canContent && (
                <form action="/admin/yangiliklar" className="a-top__search" role="search">
                  <Icon name="search" />
                  <input type="search" name="q" placeholder="Yangiliklardan izlaş" aria-label="Yangiliklardan izlaş" />
                </form>
              )}
              {canAppeals && (
                <Link href="/admin/murojaatlar?status=new" className="a-top__pill">Yangi murojaatlar<b>{newAppeals}</b></Link>
              )}
              <div className="a-top__spacer" />
              {canAppeals && (
                <Link href="/admin/murojaatlar" className="a-top__ic" aria-label={newAppeals > 0 ? `Murojaatlar: ${newAppeals} ta yangi` : 'Murojaatlar'} title="Murojaatlar">
                  <Icon name="bell" />{newAppeals > 0 && <i className="a-rail__dot" aria-hidden="true" />}
                </Link>
              )}
              <a href={siteUrl} target="_blank" rel="noopener noreferrer" className="a-top__ic" aria-label="Saytni oçiş" title="Saytni oçiş"><Icon name="external" /></a>
              <Link href="/admin/profil" className="a-top__user">
                <span className="a-top__who">
                  <b>{user.name}</b>
                  <small>{ROLES[user.role]?.label} · {formatPhone(user.phone)}</small>
                </span>
                <span className="a-avatar" aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</span>
              </Link>
            </header>

            {user.isDemo === 1 && (
              <div className="a-demo" role="note">
                <Icon name="alert" />
                <p><b>Demo akkaunt.</b> Parol hammaga ma’lum, haqiqiy foydalanişdan oldin <Link href="/admin/profil">parolni almaştiring</Link>.</p>
              </div>
            )}

            <main id="content" className="a-content" tabIndex={-1}>
              {!blocked ? children : (
                <div className="a-empty a-empty--err" role="alert">
                  <Icon name="lock" />
                  <p>Bu bölim sizning rolingiz uçun yopiq.</p>
                  {groups[0]?.items[0] && <Link href={groups[0].items[0].href} className="a-btn">{groups[0].items[0].label}<Icon name="arrowRight" /></Link>}
                </div>
              )}
            </main>
          </div>
        </div>
      </FeedbackProvider>
    </AdminCtx.Provider>
  );
}
