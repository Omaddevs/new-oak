import { useId, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../components/Icon';
import SmartLink from '../components/SmartLink';
import Councils from '../components/Councils';
import PageBanner from '../components/PageBanner';
import PageAside from '../components/PageAside';
import LangNotice from '../components/LangNotice';
import DefenseList from '../components/DefenseList';
import PressList from '../components/PressList';
import Regulation from '../components/Regulation';
import { Contacts, Hotlines, Schedule, Stats } from '../components/Appeals';
import CorruptionForm from '../components/CorruptionForm';
import DataTable from '../components/DataTable';
import StateSymbol from '../components/StateSymbol';
import SiteMap from '../components/SiteMap';
import NotFoundPage from './NotFoundPage';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getPage, pageHref } from '../data/pages';
import { isRoute, localHref } from '../lib/oakLinks';
import Highlight from '../components/Highlight';
import { foldSearch, t } from '../i18n';

function BlockTitle({ icon, children }) {
  return (
    <h2 className="ipage__h2">
      <span className="ipage__h2-ic"><Icon name={icon} /></span>
      {children}
    </h2>
  );
}

function Checks({ block }) {
  return (
    <section className="ipage__block">
      <BlockTitle icon={block.icon}>{block.title}</BlockTitle>
      <ul className="icheck">
        {block.items.map((t) => (
          <li key={t.slice(0, 48)} className="icheck__item">
            <span className="icheck__box" aria-hidden="true">
              <Icon name="check" />
            </span>
            <p>{t}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Numbered({ block }) {
  return (
    <section className="ipage__block">
      <BlockTitle icon={block.icon}>{block.title}</BlockTitle>
      <ol className="inum">
        {block.items.map((t, i) => (
          <li key={t.slice(0, 48)} className="inum__item">
            <span className="inum__n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <p>{t}</p>
          </li>
        ))}
      </ol>
      {block.note?.length > 0 && (
        <div className="inote">
          <Icon name="alert" />
          <div>{block.note.map((p) => <p key={p.slice(0, 48)}>{p}</p>)}</div>
        </div>
      )}
    </section>
  );
}

function Topics({ block }) {
  return (
    <section className="ipage__block">
      <BlockTitle icon={block.icon}>{block.title}</BlockTitle>
      <div className="itopics">
        {block.items.map((t) => (
          <article key={t.title} className="itopic">
            <span className="itopic__ic"><Icon name={t.icon} /></span>
            <div className="itopic__body">
              <h3>
                {t.title}
                {t.metric && <span className="itopic__metric">{t.metric}</span>}
              </h3>
              {[].concat(t.text).map((p) => <p key={p.slice(0, 48)}>{p}</p>)}
              {t.link && (
                <SmartLink
                  href={t.link.href}
                  className="itopic__link"
                  {...(isRoute(localHref(t.link.href)) ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
                >
                  {t.link.title} <Icon name="chevronR" size="sm" />
                </SmartLink>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function OrgNode({ node }) {
  const cls = ['org__node', node.dashed && 'org__node--dashed'].filter(Boolean).join(' ');
  return (
    <div className={cls}>
      <div className="org__node-head">
        {node.icon && <span className="org__node-ic"><Icon name={node.icon} size="sm" /></span>}
        <h3>{node.title}{node.mark && <sup>{node.mark}</sup>}</h3>
      </div>
      {node.subtitle && <p className="org__node-sub">{node.subtitle}</p>}
      {node.list && (
        <ul className="org__list">
          {node.list.map((it) => (
            <li key={it.text}><Icon name={it.icon} size="sm" />{it.text}</li>
          ))}
        </ul>
      )}
      {node.staff != null && (
        <span className="org__staff" title={t('info.staffUnit')}><Icon name="users" size="sm" />{t('info.people', { n: node.staff })}</span>
      )}
    </div>
  );
}

/** Tashkiliy tuzilma: rahbar + yon maslahatchilar + bo'ysunuvchi tarmoqlar */
function OrgChart({ block }) {
  const [left, right] = block.advisers ?? [];
  return (
    <section className="ipage__block">
      <BlockTitle icon={block.icon}>{block.title}</BlockTitle>
      <div className="org">
        <div className="org__top">
          {left && <p className="org__adviser">{left}</p>}
          <div className="org__head"><img src="/logo.png" alt="" />{block.head}</div>
          {right && <p className="org__adviser">{right}</p>}
        </div>

        <div className="org__branches" style={{ '--cols': block.branches.length }}>
          {block.branches.map((br) => (
            <div key={br.nodes[0].title} className={`org__col${br.chain ? ' org__col--chain' : ''}`}>
              {br.nodes.map((n) => <OrgNode key={n.title} node={n} />)}
            </div>
          ))}
        </div>

        {block.footnotes?.length > 0 && (
          <ul className="org__foot">
            {block.footnotes.map((f) => <li key={f}>{f}</li>)}
          </ul>
        )}
      </div>
    </section>
  );
}

function Note({ block }) {
  return (
    <div className="inote inote--solo">
      <Icon name="alert" />
      <div>
        <p><b>{block.title}:</b> {block.text}</p>
        {block.link && (
          <a href={block.link.href} target="_blank" rel="noopener noreferrer" className="inote__link">
            <Icon name="external" size="sm" />{block.link.title}
          </a>
        )}
      </div>
    </div>
  );
}

function Figure({ block }) {
  return (
    <section className="ipage__block">
      <BlockTitle icon={block.icon}>{block.title}</BlockTitle>
      <figure className="ifig">
        <a href={block.src} target="_blank" rel="noopener noreferrer" aria-label={t('info.openFull')}>
          <img src={block.src} alt={block.alt || ''} width={block.width} height={block.height} loading="lazy" />
        </a>
        <figcaption>
          <a href={block.src} target="_blank" rel="noopener noreferrer"><Icon name="external" size="sm" />{t('info.openFull')}</a>
          <a href={block.src} download><Icon name="download" size="sm" />{t('download')}</a>
        </figcaption>
      </figure>
    </section>
  );
}

/** Muqovalar qatori (masalan, jurnal sonlari) */
function Covers({ block }) {
  return (
    <section className="ipage__block">
      <BlockTitle icon={block.icon}>{block.title}</BlockTitle>
      <ul className="icovers">
        {block.items.map((c) => (
          <li key={c.src}>
            <figure className="icover">
              <img src={c.src} alt={t('info.cover', { v: c.caption })} loading="lazy" />
              <figcaption>{c.caption}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** "(+99871) 233-78-05" -> "tel:+998712337805" */
/** "(71) 233-11-43" -> "tel:+998712331143"; kodi yozilgan raqam o'zgarmaydi */
const telHref = (ph) => {
  const digits = ph.replace(/\D/g, '');
  return `tel:+${digits.length === 9 ? `998${digits}` : digits}`;
};

/** "Маҳманов Ориф" -> "МО" (rasm yo'q bo'lsa) */
const initials = (name) => name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

/** Bitta rahbar kartasi: rasm + lavozim + aloqa + yig'iladigan biografiya */
function Leader({ p }) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  const hasMore = p.bio?.length > 0 || p.duties?.length > 0;

  return (
    <article className={`leader${p.featured ? ' leader--featured' : ''}${open ? ' is-open' : ''}`}>
      <div className={`leader__photo${p.photo ? '' : ' leader__photo--empty'}`}>
        {p.photo ? (
          <img src={p.photo} alt={p.name} loading="lazy" />
        ) : (
          <span className="leader__initials" aria-hidden="true">{initials(p.name)}</span>
        )}
      </div>

      <div className="leader__main">
        <h3 className="leader__name">{p.name}</h3>
        <p className="leader__pos">{p.position}</p>

        <ul className="leader__contacts">
          {[].concat(p.phone ?? []).map((ph, i) => (
            <li key={ph}><a href={i === 0 && p.phoneHref ? p.phoneHref : telHref(ph)}><Icon name="phone" size="sm" />{ph}</a></li>
          ))}
          {[].concat(p.email ?? []).map((e) => (
            <li key={e}><a href={`mailto:${e}`}><Icon name="mail" size="sm" />{e}</a></li>
          ))}
          {p.reception && (
            <li title={t('info.reception')}><Icon name="clock" size="sm" />{p.reception}</li>
          )}
        </ul>

        {hasMore && (
          <button
            type="button"
            className="leader__toggle"
            aria-expanded={open}
            aria-controls={bodyId}
            onClick={() => setOpen((v) => !v)}
          >
            {t('info.bio')} <Icon name="chevron" size="sm" />
          </button>
        )}
      </div>

      {hasMore && (
        <div id={bodyId} className="leader__more" hidden={!open}>
          {p.bio?.length > 0 && (
            <div className="leader__bio">
              <h4>{t('info.bioShort')}</h4>
              {p.bio.map((t) => <p key={t.slice(0, 48)}>{t}</p>)}
            </div>
          )}
          {p.duties?.length > 0 && (
            <div className="leader__duties">
              <h4>{p.dutiesTitle}</h4>
              <ul>
                {p.duties.map((t) => (
                  <li key={t.slice(0, 48)}>
                    <span className="icheck__box" aria-hidden="true">
                      <Icon name="check" />
                    </span>
                    <p>{t}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </article>
  );
}

function Leaders({ block }) {
  return (
    <section className="leaders" aria-label={block.title}>
      {block.items.map((p) => <Leader key={p.name} p={p} />)}
    </section>
  );
}

/** Sahifa ichidagi tuzilmalarga tezkor havolalar */
function UnitNav({ block, page }) {
  // Ro'yxat bo'linmalardan quriladi: yangisi avtomatik qo'shiladi, o'chirilgani yo'qoladi.
  // block.items faqat bo'linma uchun boshqa nom yoki ikonka berishga xizmat qiladi.
  const units = page.blocks.filter((b) => b.type === 'unit');
  if (!units.length) return null;
  return (
    <nav className="unav" aria-label={block.title}>
      {units.map((u) => {
        const it = block.items?.find((x) => x.id === u.id);
        const count = namedStaff(u).length;
        return (
          <a key={u.id} href={`#${u.id}`} className="unav__item">
            <span className="unav__ic"><Icon name={it?.icon || u.icon} /></span>
            <span className="unav__body">
              <b>{it?.title || u.title}</b>
              {count > 0 && <span>{t('info.employees', { n: count })}</span>}
            </span>
            <Icon name="chevron" size="sm" />
          </a>
        );
      })}
    </nav>
  );
}

/** Ism yozilgan xodimlar: admin paneldagi to'ldirilmagan element saytga chiqmaydi */
const namedStaff = (unit) => (unit.staff ?? []).filter((p) => p.name?.trim());
const filled = (list) => (list ?? []).filter((t) => t?.trim());

/** Tuzilma xodimi: rasm + lavozim + ilmiy daraja + yig'iladigan biografiya */
function StaffCard({ p }) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  const bio = filled(p.bio);

  return (
    <article className={`staff${open ? ' is-open' : ''}`}>
      <div className="staff__top">
        <div className="staff__photo">
          {p.photo
            ? <img src={p.photo} alt={p.name} loading="lazy" />
            : <span className="staff__nophoto" aria-hidden="true"><Icon name="users" /></span>}
        </div>
        <div className="staff__main">
          {p.role && <span className="staff__role">{p.role}</span>}
          <h3 className="staff__name">{p.name}</h3>
          {p.degree && <p className="staff__degree">{p.degree}</p>}
          {(p.phone || p.email) && (
            <ul className="staff__contacts">
              {p.phone && <li><a href={p.phoneHref || telHref(p.phone)}><Icon name="phone" size="sm" />{p.phone}</a></li>}
              {p.email && <li><a href={`mailto:${p.email}`}><Icon name="mail" size="sm" />{p.email}</a></li>}
            </ul>
          )}
          {bio.length > 0 && (
            <button
              type="button"
              className="staff__toggle"
              aria-expanded={open}
              aria-controls={bodyId}
              onClick={() => setOpen((v) => !v)}
            >
              {t('info.bio')} <Icon name="chevron" size="sm" />
            </button>
          )}
        </div>
      </div>
      {bio.length > 0 && (
        <div id={bodyId} className="staff__bio" hidden={!open}>
          {bio.map((t, i) => <p key={i}>{t}</p>)}
        </div>
      )}
    </article>
  );
}

/** Tarkibiy tuzilma: sarlavha + xodimlar + yig'iladigan asosiy vazifalar */
function Unit({ block }) {
  const staff = namedStaff(block);
  const duties = filled(block.duties);
  return (
    <section className="ipage__block unit" id={block.id}>
      <BlockTitle icon={block.icon}>
        {block.title}
        {staff.length > 0 && <span className="unit__count">{t('info.people', { n: staff.length })}</span>}
      </BlockTitle>

      {staff.length > 0 && (
        <div className="staff-grid">
          {staff.map((p, i) => <StaffCard key={`${i}-${p.name}`} p={p} />)}
        </div>
      )}

      {duties.length > 0 && (
        <details className="unit__duties">
          <summary>
            <Icon name="list" />
            <span>{block.dutiesTitle || t('info.duties')}</span>
            <em>{t('info.n', { n: duties.length })}</em>
            <Icon name="chevron" size="sm" />
          </summary>
          <ul className="unit__list">
            {duties.map((t, i) => (
              <li key={i}>
                <span className="icheck__box" aria-hidden="true">
                  <Icon name="check" />
                </span>
                <p>{t}</p>
              </li>
            ))}
          </ul>
        </details>
      )}
    </section>
  );
}

/** Holat banneri */
function Status({ block }) {
  return (
    <div className="istatus" role="status">
      <span className="istatus__ic"><Icon name="alert" /></span>
      <div>
        <p className="istatus__title">{block.title}</p>
        {block.text && <p className="istatus__text">{block.text}</p>}
      </div>
    </div>
  );
}

/** Talablar: nom + qiymat kartalari */
function Reqs({ block }) {
  return (
    <section className="ipage__block">
      <BlockTitle icon={block.icon}>{block.title}</BlockTitle>
      <ol className="ireqs">
        {block.items.map((it, i) => (
          <li key={it.label} className={`ireq${it.wide ? ' ireq--wide' : ''}`}>
            <span className="ireq__ic"><Icon name={it.icon} /></span>
            <div>
              <span className="ireq__label"><em>{i + 1}.</em> {it.label}</span>
              <p className="ireq__value">{it.value}</p>
            </div>
          </li>
        ))}
      </ol>
      {block.note && (
        <p className="ireqs__note"><Icon name="award" />{block.note}</p>
      )}
    </section>
  );
}

/** Bosqichma-bosqich yo'riqnoma */
function Apply({ block }) {
  return (
    <section className="ipage__block">
      <BlockTitle icon={block.icon}>{block.title}</BlockTitle>
      <ol className="isteps">
        {block.steps.map((s, i) => (
          <li key={s.title} className="istep">
            <span className="istep__n" aria-hidden="true">{i + 1}</span>
            <div className="istep__body">
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              {s.link && (
                <a
                  href={s.link.href}
                  className="istep__btn"
                  {...(s.link.download ? { download: true } : {})}
                >
                  <Icon name={s.icon} size="sm" />
                  {s.link.title}
                  {s.link.meta && <small>{s.link.meta}</small>}
                </a>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Qidiruv uchun: yozuv, harf kattaligi va apostroflar ahamiyatsiz */
const norm = (s) => foldSearch(s);

/** Javob bo'laklarini bitta matnga yig'ish (qidiruv uchun) */
const flatText = (parts) =>
  parts.map((p) => {
    if (typeof p === 'string') return p;
    const list = (p.ul ?? p.ol ?? []).map((it) => (typeof it === 'string' ? it : `${it.text} ${it.ul.join(' ')}`));
    return [p.title, ...list].filter(Boolean).join(' ');
  }).join(' ');

function FaqAnswer({ parts }) {
  return parts.map((p, i) => {
    if (typeof p === 'string') return <p key={i}>{p}</p>;
    const items = p.ul ?? p.ol;
    const Tag = p.ol ? 'ol' : 'ul';
    return (
      <div key={i} className="ifaq__list">
        {p.title && <h4>{p.title}</h4>}
        <Tag className={p.ol ? 'ifaq__ol' : 'ifaq__ul'} start={p.start}>
          {items.map((it) => (typeof it === 'string' ? (
            <li key={it.slice(0, 48)}>{it}</li>
          ) : (
            <li key={it.text.slice(0, 48)}>
              {it.text}
              <ul className="ifaq__ul">{it.ul.map((s) => <li key={s.slice(0, 48)}>{s}</li>)}</ul>
            </li>
          )))}
        </Tag>
      </div>
    );
  });
}

function FaqItem({ item, n, open, onToggle, q }) {
  const bodyId = useId();
  return (
    <li id={`savol-${n}`} className={`ifaq__item${open ? ' is-open' : ''}`}>
      <h3>
        <button type="button" className="ifaq__q" aria-expanded={open} aria-controls={bodyId} onClick={onToggle}>
          <span className="ifaq__n" aria-hidden="true">{String(n).padStart(2, '0')}</span>
          <span className="ifaq__text"><Highlight text={item.q} q={q} /></span>
          <Icon name="chevron" />
        </button>
      </h3>
      <div id={bodyId} className="ifaq__a" aria-hidden={!open}>
        <div>
          <div className="ifaq__body"><FaqAnswer parts={item.a} /></div>
        </div>
      </div>
    </li>
  );
}

/** Savol-javoblar: qidiruv + mavzu filtri + yig'iladigan ro'yxat */
function Faq({ block }) {
  const all = block.items.map((it, i) => ({ ...it, n: i + 1, hay: norm(`${it.q} ${flatText(it.a)}`) }));
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState('');
  const [open, setOpen] = useState(() => {
    const m = typeof window !== 'undefined' && window.location.hash.match(/^#savol-(\d+)$/);
    return new Set([m ? Number(m[1]) : 1]);
  });

  const q = norm(query.trim());
  const byTopic = topic ? all.filter((it) => it.tag === topic) : all;
  const shown = q ? byTopic.filter((it) => it.hay.includes(q)) : byTopic;
  const allOpen = shown.length > 0 && shown.every((it) => open.has(it.n));
  const count = (id) => all.filter((it) => it.tag === id).length;

  const toggle = (n) => setOpen((s) => {
    const next = new Set(s);
    if (next.has(n)) next.delete(n); else next.add(n);
    return next;
  });
  const toggleAll = () => setOpen(allOpen ? new Set() : new Set(shown.map((it) => it.n)));
  const reset = () => { setQuery(''); setTopic(''); };

  return (
    <section className="ifaq" aria-label={block.title}>
      <div className="ifaq__tools">
        <label className="nfield nfield--search">
          <Icon name="search" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('info.faqSearch')}
            aria-label={t('info.faqSearch')}
          />
        </label>
        <div className="ifaq__chips" role="group" aria-label={t('info.topics')}>
          <button type="button" className={`ifaq__chip${topic ? '' : ' is-active'}`} aria-pressed={!topic} onClick={() => setTopic('')}>
            {t('all')} <em>{all.length}</em>
          </button>
          {block.topics.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`ifaq__chip${topic === t.id ? ' is-active' : ''}`}
              aria-pressed={topic === t.id}
              onClick={() => setTopic(topic === t.id ? '' : t.id)}
            >
              <Icon name={t.icon} size="sm" />{t.title} <em>{count(t.id)}</em>
            </button>
          ))}
        </div>
      </div>

      <div className="nresult" role="status">
        <span>{t('info.faqFound', { n: <b>{shown.length}</b> })}</span>
        <span className="ifaq__actions">
          {(q || topic) && <button type="button" onClick={reset}>{t('clear')} <Icon name="close" size="sm" /></button>}
          {shown.length > 0 && (
            <button type="button" onClick={toggleAll}>
              {allOpen ? t('info.closeAll') : t('info.openAll')} <Icon name="chevron" size="sm" />
            </button>
          )}
        </span>
      </div>

      {shown.length > 0 ? (
        <ol className="ifaq__list-root">
          {shown.map((it) => (
            <FaqItem key={it.n} item={it} n={it.n} q={q} open={open.has(it.n)} onToggle={() => toggle(it.n)} />
          ))}
        </ol>
      ) : (
        <div className="nempty">
          <Icon name="search" />
          <p>{t('nothingFound')}</p>
        </div>
      )}
    </section>
  );
}

/** Hujjat havolasi tugmasi (lex.uz matni yoki PDF yuklab olish) */
function DocLink({ link, ghost }) {
  const { pathname } = useLocation();
  const to = localHref(link.href);
  if (isRoute(to)) {
    return (
      <Link to={to} state={{ from: pathname }} className={`idoc__btn${ghost ? ' idoc__btn--ghost' : ''}`}>
        {link.action ?? t('fullText')} <Icon name="chevronR" size="sm" />
      </Link>
    );
  }
  return (
    <a
      href={to}
      className={`idoc__btn${ghost ? ' idoc__btn--ghost' : ''}${link.format ? ' idoc__btn--fmt' : ''}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      <Icon name={link.pdf || link.format ? 'download' : 'external'} size="sm" />
      {link.action ?? (link.pdf ? t('download') : t('fullText'))}
      {link.pdf && <small>PDF</small>}
    </a>
  );
}

/** Normativ-huquqiy hujjatlar ro'yxati.
 *  Oddiy element: { kind, title, href, pdf?, date?, action? } — bitta tugma.
 *  Kengaytirilgan: { kind, title, notes: [{ label, text }], links: [{ href, action?, pdf?, format? }] }
 *  `format: true` — fayl formati tugmasi (CSV/JSON/XML), `icon` — chap ikonka.
 *  — tasdiqlash/ro'yxatga olish ma'lumotlari va bir nechta havola. */
function Docs({ block }) {
  return (
    <section className="ipage__block">
      <BlockTitle icon={block.icon}>{block.title}</BlockTitle>
      {block.lead && (
        <p className="idocs__lead">
          {block.leadHref
            ? <a href={block.leadHref} target="_blank" rel="noopener noreferrer">{block.lead}</a>
            : block.lead}
        </p>
      )}
      <ol className="idocs">
        {block.items.map((d) => {
          const rich = Boolean(d.links || d.notes);
          return (
            <li key={`${d.href ?? ''}|${d.title}`} className={`idoc${rich ? ' idoc--rich' : ''}`}>
              <span className="idoc__ic"><Icon name={d.icon ?? (d.pdf ? 'file' : 'book')} /></span>
              <div className="idoc__body">
                <span className="idoc__meta">
                  <span className={`idoc__kind idoc__kind--${foldSearch(d._kind ?? d.kind).replace(/ş/g, 'sh').replace(/ç/g, 'ch').replace(/ö/g, 'o').replace(/ğ/g, 'g')}`}>{d.kind}</span>
                  {d.date && <span className="idoc__date"><Icon name="calendar" size="sm" />{d.date}</span>}
                </span>
                <p className="idoc__title">{d.title}</p>
                {d.notes && (
                  <dl className="idoc__notes">
                    {d.notes.map((n) => (
                      <div key={n.label} className="idoc__note">
                        <dt>{n.label}</dt>
                        <dd>{n.text}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {d.links && (
                  <div className="idoc__links">
                    {d.links.map((l) => <DocLink key={l.href} link={l} ghost={!l.pdf && !l.format} />)}
                  </div>
                )}
              </div>
              {!d.links && d.href && <DocLink link={d} />}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

// Matni asosan o'zbek tilida qoladigan bloklar (rus/ingliz tilida ogohlantirish chiqadi)
const UZ_ONLY = new Set(['checks', 'numbered', 'topics', 'leaders', 'unit', 'faq', 'docs', 'regulation', 'press', 'defense', 'councils', 'symbol', 'table']);

const RENDER = {
  checks: Checks, numbered: Numbered, topics: Topics, orgchart: OrgChart, note: Note, figure: Figure, covers: Covers,
  leaders: Leaders, unitnav: UnitNav, unit: Unit, status: Status, reqs: Reqs, apply: Apply, faq: Faq, docs: Docs,
  defense: DefenseList, councils: Councils, press: PressList, regulation: Regulation,
  hotlines: Hotlines, schedule: Schedule, stats: Stats, contacts: Contacts, corruption: CorruptionForm,
  table: DataTable, symbol: StateSymbol, sitemap: SiteMap,
};

/** /:slug — ma'lumot sahifasi (dsba.uz "Akademiya haqida" uslubida) */
export default function InfoPage({ slug }) {
  const page = getPage(slug);
  useDocumentTitle(page ? page.title : null, page?.description);

  if (!page) return <NotFoundPage />;

  return (
    <>
      <PageBanner title={page.title} crumbs={[{ title: page.section }, { title: page.title }]} />

      <section className="npage">
        <div className="container container--narrow npage__grid">
          <article className={`ipage${page.plain ? ' ipage--plain' : ''}`}>
            {page.image && (
              <figure className="ipage__media">
                <img src={page.image} alt={page.imageAlt || ''} fetchpriority="high" />
              </figure>
            )}

            {page.heading && <h2 className="ipage__heading">{page.heading}</h2>}
            {(page.intro?.length > 0 || page.blocks.some((b) => UZ_ONLY.has(b.type))) && <LangNotice />}
            {page.lead && <p className="ipage__lead">{page.lead}</p>}

            {page.facts?.length > 0 && (
              <ul className="ifacts">
                {page.facts.map((f) => (
                  <li key={f.value}><b>{f.value}</b><span>{f.label}</span></li>
                ))}
              </ul>
            )}

            {page.intro?.length > 0 && (
              <div className="ipage__text">
                {page.intro.map((p) => <p key={p.slice(0, 48)}>{p}</p>)}
              </div>
            )}

            {page.blocks.map((b) => {
              const Block = RENDER[b.type];
              return Block ? <Block key={b.id ?? `${b.type}|${b.title}`} block={b} page={page} /> : null;
            })}

            {page.updated && (
              <p className="ipage__updated"><Icon name="calendar" size="sm" />{t('info.updated', { d: page.updated })}</p>
            )}
          </article>

          <PageAside section={page.section} activeHref={pageHref(slug)} />
        </div>
      </section>
    </>
  );
}
