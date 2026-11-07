'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FeedbackProvider, Icon, api } from './ui';
import { ROLES, can } from '@/lib/roles';
import { formatPhone } from '@/lib/password-format';

const AdminCtx = createContext(null);
export const useAdmin = () => useContext(AdminCtx);

const COLLAPSED_KEY = 'oak-admin-menu-collapsed';

const NAV = [
  { group: 'Asosiy', icon: 'home', items: [{ href: '/admin', icon: 'home', label: 'Boshqaruv paneli' }] },
  {
    group: 'Kontent',
    icon: 'pages',
    items: [
      { href: '/admin/yangiliklar', icon: 'news', label: 'Yangiliklar va e’lonlar', perm: 'content' },
      { href: '/admin/sahifalar', icon: 'pages', label: 'Sahifalar', perm: 'content' },
      { href: '/admin/tarkibiy-tuzilma', icon: 'org', label: 'Tarkibiy tuzilma', perm: 'content' },
      { href: '/admin/himoya', icon: 'shield', label: 'Himoya e’lonlari', perm: 'content' },
      { href: '/admin/reestrlar', icon: 'registry', label: 'Reestrlar', perm: 'content' },
      { href: '/admin/matbuot', icon: 'press', label: 'Matbuot va nashrlar', perm: 'content' },
      { href: '/admin/arxiv', icon: 'archive', label: 'Eski sayt arxivi', perm: 'content' },
      { href: '/admin/mediateka', icon: 'media', label: 'Mediateka', perm: 'content' },
      { href: '/admin/fayllar', icon: 'files', label: 'Fayllar', perm: 'files' },
    ],
  },
  { group: 'Aloqa', icon: 'appeals', items: [{ href: '/admin/murojaatlar', icon: 'appeals', label: 'Murojaatlar', perm: 'appeals', badge: 'newAppeals' }] },
  {
    group: 'Tizim',
    icon: 'settings',
    items: [
      { href: '/admin/sozlamalar', icon: 'settings', label: 'Sayt sozlamalari', perm: 'settings' },
      { href: '/admin/foydalanuvchilar', icon: 'users', label: 'Foydalanuvchilar', perm: 'users' },
      { href: '/admin/jurnal', icon: 'audit', label: 'Amallar jurnali', perm: 'audit' },
    ],
  },
];

const isActive = (href, path) => (href === '/admin' ? path === '/admin' : path === href || path.startsWith(`${href}/`));
const groupId = (group) => `a-nav-${group.toLowerCase()}`;

export default function AdminShell({ user, siteUrl, newAppeals, children }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const allowed = (p) => !user.mustChangePassword && !user.mustSetupTwoFactor && (!p || can(user, p));
  const groups = NAV.map((g) => ({ ...g, items: g.items.filter((i) => allowed(i.perm)) })).filter((g) => g.items.length);
  const canContent = allowed('content');
  const canAppeals = allowed('appeals');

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

  const showGroup = (group) => {
    if (collapsed) { setCollapsed(false); localStorage.setItem(COLLAPSED_KEY, '0'); }
    requestAnimationFrame(() => document.getElementById(groupId(group))?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
  };

  const logout = async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    window.location.href = '/admin/login';
  };

  return (
    <AdminCtx.Provider value={{ user, siteUrl, can: (p) => can(user, p) }}>
      <FeedbackProvider>
        <a href="#content" className="a-skip">Asosiy mazmunga o‘tish</a>
        <div className={`a-shell${open ? ' is-open' : ''}${collapsed ? ' is-collapsed' : ''}`}>
          <aside className="a-side" aria-label="Asosiy menyu">
            <div className="a-rail">
              <Link href="/admin" className="a-rail__logo" aria-label="Boshqaruv paneli">
                <img src="/logo.png" alt="" width="40" height="40" />
              </Link>
              <div className="a-rail__groups" role="group" aria-label="Bo‘limlar">
                {groups.map((g) => {
                  const here = g.items.some((i) => isActive(i.href, path));
                  return (
                    <button key={g.group} type="button" className={`a-rail__btn${here ? ' is-active' : ''}`} onClick={() => showGroup(g.group)} aria-label={g.group} title={g.group}>
                      <Icon name={g.icon} />
                      {g.group === 'Aloqa' && canAppeals && newAppeals > 0 && <i className="a-rail__dot" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
              {canContent && (
                <Link href="/admin/yangiliklar/yangi" className="a-rail__btn a-rail__add" aria-label="Yangilik qo‘shish" title="Yangilik qo‘shish"><Icon name="plus" /></Link>
              )}
              <button type="button" className="a-rail__btn a-rail__out" onClick={logout} aria-label="Chiqish" title="Chiqish"><Icon name="logout" /></button>
            </div>

            <div className="a-menu">
              <Link href="/admin" className="a-brand"><b>OAK</b><small>Boshqaruv paneli</small></Link>
              <nav className="a-nav">
                {groups.map((g) => (
                  <div key={g.group} id={groupId(g.group)} className="a-nav__group">
                    <h2>{g.group}</h2>
                    <ul>
                      {g.items.map((i) => (
                        <li key={i.href}>
                          <Link href={i.href} className={isActive(i.href, path) ? 'is-active' : ''} aria-current={isActive(i.href, path) ? 'page' : undefined}>
                            <Icon name={i.icon} /><span>{i.label}</span>
                            {i.badge === 'newAppeals' && newAppeals > 0 && <em aria-label={`${newAppeals} ta yangi`}>{newAppeals}</em>}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </nav>
              <div className="a-promo">
                <b>Ochiq sayt</b>
                <p>O‘zgarishlaringiz saytda qanday ko‘rinishini tekshiring.</p>
                <a href={siteUrl} target="_blank" rel="noopener noreferrer" className="a-btn a-btn--sm">Saytni ochish<Icon name="external" /></a>
              </div>
            </div>
          </aside>
          <button type="button" className="a-backdrop" onClick={() => setOpen(false)} aria-label="Menyuni yopish" tabIndex={open ? 0 : -1} />

          <div className="a-main">
            <header className="a-top">
              <button type="button" className="a-top__toggle" onClick={toggleMenu} aria-label="Menyuni ochish yoki yig‘ish" aria-expanded={!collapsed}><Icon name="panel" /></button>
              {canContent && (
                <form action="/admin/yangiliklar" className="a-top__search" role="search">
                  <Icon name="search" />
                  <input type="search" name="q" placeholder="Yangiliklardan izlash" aria-label="Yangiliklardan izlash" />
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
              <a href={siteUrl} target="_blank" rel="noopener noreferrer" className="a-top__ic" aria-label="Saytni ochish" title="Saytni ochish"><Icon name="external" /></a>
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
                <p><b>Demo akkaunt.</b> Parol hammaga ma’lum, haqiqiy foydalanishdan oldin <Link href="/admin/profil">parolni almashtiring</Link>.</p>
              </div>
            )}

            <main id="content" className="a-content" tabIndex={-1}>{children}</main>
          </div>
        </div>
      </FeedbackProvider>
    </AdminCtx.Provider>
  );
}
