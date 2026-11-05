'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FeedbackProvider, Icon, api } from './ui';
import { ROLES, can } from '@/lib/roles';
import { formatPhone } from '@/lib/password-format';

const AdminCtx = createContext(null);
export const useAdmin = () => useContext(AdminCtx);

const NAV = [
  { group: 'Asosiy', items: [{ href: '/admin', icon: 'home', label: 'Boshqaruv paneli' }] },
  {
    group: 'Kontent',
    items: [
      { href: '/admin/yangiliklar', icon: 'news', label: 'Yangiliklar va e’lonlar', perm: 'content' },
      { href: '/admin/sahifalar', icon: 'pages', label: 'Sahifalar', perm: 'content' },
      { href: '/admin/matbuot', icon: 'press', label: 'Matbuot va nashrlar', perm: 'content' },
      { href: '/admin/mediateka', icon: 'media', label: 'Mediateka', perm: 'content' },
      { href: '/admin/fayllar', icon: 'files', label: 'Fayllar', perm: 'files' },
    ],
  },
  { group: 'Aloqa', items: [{ href: '/admin/murojaatlar', icon: 'appeals', label: 'Murojaatlar', perm: 'appeals', badge: 'newAppeals' }] },
  {
    group: 'Tizim',
    items: [
      { href: '/admin/sozlamalar', icon: 'settings', label: 'Sayt sozlamalari', perm: 'settings' },
      { href: '/admin/foydalanuvchilar', icon: 'users', label: 'Foydalanuvchilar', perm: 'users' },
      { href: '/admin/jurnal', icon: 'audit', label: 'Amallar jurnali', perm: 'audit' },
    ],
  },
];

const isActive = (href, path) => (href === '/admin' ? path === '/admin' : path === href || path.startsWith(`${href}/`));

export default function AdminShell({ user, siteUrl, newAppeals, children }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const allowed = (p) => !p || can(user, p);

  useEffect(() => { setOpen(false); }, [path]);

  const logout = async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => {});
    window.location.href = '/admin/login';
  };

  return (
    <AdminCtx.Provider value={{ user, siteUrl, can: (p) => can(user, p) }}>
      <FeedbackProvider>
        <a href="#content" className="a-skip">Asosiy mazmunga o‘tish</a>
        <div className={`a-shell${open ? ' is-open' : ''}`}>
          <aside className="a-side" aria-label="Asosiy menyu">
            <Link href="/admin" className="a-brand">
              <img src="/logo.png" alt="" width="42" height="42" />
              <span><b>OAK</b><small>Boshqaruv paneli</small></span>
            </Link>
            <nav className="a-nav">
              {NAV.map((g) => {
                const items = g.items.filter((i) => allowed(i.perm));
                if (!items.length) return null;
                return (
                  <div key={g.group} className="a-nav__group">
                    <h2>{g.group}</h2>
                    <ul>
                      {items.map((i) => (
                        <li key={i.href}>
                          <Link href={i.href} className={isActive(i.href, path) ? 'is-active' : ''} aria-current={isActive(i.href, path) ? 'page' : undefined}>
                            <Icon name={i.icon} /><span>{i.label}</span>
                            {i.badge === 'newAppeals' && newAppeals > 0 && <em aria-label={`${newAppeals} ta yangi`}>{newAppeals}</em>}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </nav>
            <a href={siteUrl} target="_blank" rel="noopener noreferrer" className="a-side__site">
              <Icon name="external" /><span>Saytni ochish</span>
            </a>
          </aside>
          <button type="button" className="a-backdrop" onClick={() => setOpen(false)} aria-label="Menyuni yopish" tabIndex={open ? 0 : -1} />

          <div className="a-main">
            <header className="a-top">
              <button type="button" className="a-iconbtn a-top__menu" onClick={() => setOpen(true)} aria-label="Menyu"><Icon name="menu" /></button>
              <div className="a-top__spacer" />
              <Link href="/admin/profil" className="a-top__user">
                <span className="a-avatar" aria-hidden="true">{user.name.slice(0, 1).toUpperCase()}</span>
                <span className="a-top__who">
                  <b>{user.name}</b>
                  <small>{ROLES[user.role]?.label} · {formatPhone(user.phone)}</small>
                </span>
              </Link>
              <button type="button" className="a-iconbtn" onClick={logout} aria-label="Chiqish" title="Chiqish"><Icon name="logout" /></button>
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
