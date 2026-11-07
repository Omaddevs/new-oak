import Icon from './Icon';
import SmartLink from './SmartLink';
import { NAV, SECTION_MENUS } from '../data/content';

/** Sayt xaritasi: menyudan avtomatik quriladi, alohida yuritish shart emas */
export default function SiteMap() {
  const groups = [...NAV, ...SECTION_MENUS];
  const main = [
    { title: 'Bosh sahifa', href: '/' },
    ...groups.filter((g) => !g.children && g.href),
    { title: 'Hujjatlar arxivi', href: '/hujjatlar-arxivi' },
  ];
  return (
    <section className="smap" aria-label="Sayt xaritasi">
      <article className="smap__group">
        <h2>Asosiy</h2>
        <ul>
          {main.map((l) => (
            <li key={l.href}><SmartLink href={l.href}><Icon name="chevronR" size="sm" />{l.title}</SmartLink></li>
          ))}
        </ul>
      </article>
      {groups.filter((g) => g.children).map((g) => (
        <article key={g.title} className="smap__group">
          <h2>{g.title}</h2>
          <ul>
            {g.children.map((c) => (
              <li key={c.href}><SmartLink href={c.href}><Icon name="chevronR" size="sm" />{c.title}</SmartLink></li>
            ))}
          </ul>
        </article>
      ))}
    </section>
  );
}
