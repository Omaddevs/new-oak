import Icon from './Icon';
import { t } from '../i18n';

/* "Murojaatlar bilan ishlash" sahifasi bloklari (oak.uz/pages/73).
 *   hotlines — murojaat kanallari: telefon/e-mail kartalari, ish vaqti, reglament PDF
 *   schedule — rahbariyat qabul jadvali (hafta kunlari bo'yicha)
 *   stats    — murojaatlar statistikasi (bir nechta guruh)
 *   contacts — mas'ul xodimlar / devonxona aloqa kartalari */

function Title({ icon, children }) {
  return (
    <h2 className="ipage__h2">
      <span className="ipage__h2-ic"><Icon name={icon} /></span>
      {children}
    </h2>
  );
}

const tel = (p) => `tel:+${p.replace(/\D/g, '')}`;

export function Hotlines({ block }) {
  return (
    <section className="ipage__block">
      <Title icon={block.icon}>{block.title}</Title>
      <ul className="ahot">
        {block.items.map((it) => (
          <li key={it.label} className={`ahot__item${it.accent ? ' ahot__item--accent' : ''}`}>
            <span className="ahot__ic"><Icon name={it.icon} /></span>
            <span className="ahot__label">{it.label}</span>
            {[].concat(it.phone ?? []).map((p) => (
              <a key={p} href={tel(p)} className="ahot__value">{p}</a>
            ))}
            {[].concat(it.email ?? []).map((e) => (
              <a key={e} href={`mailto:${e}`} className="ahot__value ahot__value--mail">{e}</a>
            ))}
            {it.hours && <span className="ahot__hours"><Icon name="clock" size="sm" />{it.hours}</span>}
            {it.file && (
              <a href={it.file.href} className="ahot__file" target="_blank" rel="noopener noreferrer" title={it.file.title}>
                <Icon name="download" size="sm" />{t('appeals.regulation')} <small>PDF</small>
              </a>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Schedule({ block }) {
  return (
    <section className="ipage__block">
      <Title icon={block.icon}>{block.title}</Title>
      <div className="asched">
        <dl className="asched__meta">
          <div>
            <dt><Icon name="award" size="sm" />{block.leadersLabel}</dt>
            {block.leaders.map((l) => (
              <dd key={l.name}><b>{l.name}</b>, {l.role}</dd>
            ))}
          </div>
          <div>
            <dt><Icon name="clock" size="sm" />{block.timeLabel}</dt>
            <dd><b>{block.time}</b></dd>
          </div>
        </dl>
        <div className="asched__head" aria-hidden="true">
          <span>{block.dayLabel}</span>
          <span>{block.staffLabel}</span>
        </div>
        <ol className="asched__days" aria-label={`${block.dayLabel} / ${block.staffLabel}`}>
          {block.rows.map((r) => (
            <li key={r.day} className="asched__day">
              <span className="asched__dname">{r.day}</span>
              <ul className="asched__who">
                {r.who.map((w) => (
                  <li key={w.name}><b>{w.name}</b>{w.role && <span>{w.role}</span>}</li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
      {block.note && (
        <p className="asched__note"><Icon name="alert" size="sm" /><span><b>{t('note')}:</b> {block.note}</span></p>
      )}
    </section>
  );
}

export function Stats({ block }) {
  return (
    <section className="ipage__block">
      <Title icon={block.icon}>{block.title}</Title>
      <div className="astats">
        {block.groups.map((g) => {
          const [total, ...rest] = g.rows;
          return (
            <article key={g.title} className="astat">
              <h3 className="astat__title">{g.title}</h3>
              <p className="astat__total"><b>{total[1]}</b><span>{total[0]}</span></p>
              <dl className="astat__rows">
                {rest.map(([label, n]) => (
                  <div key={label} className={n > 0 ? 'is-on' : ''}>
                    <dt>{label}</dt>
                    <dd>{n}</dd>
                  </div>
                ))}
              </dl>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function Contacts({ block }) {
  return (
    <section className="ipage__block">
      <Title icon={block.icon}>{block.title}</Title>
      <div className="acontacts">
        {block.items.map((c) => (
          <article key={c.title} className="acontact">
            <h3 className="acontact__title">{c.title}</h3>
            {c.name && <p className="acontact__name">{c.name}</p>}
            <ul className="acontact__list">
              {c.hours && <li><Icon name="clock" size="sm" /><span>{c.hours}</span></li>}
              {c.phones?.map((p) => (
                <li key={p.value}>
                  <Icon name="phone" size="sm" />
                  <span><a href={tel(p.value)}>{p.value}</a>{p.note && <small> ({p.note})</small>}</span>
                </li>
              ))}
              {c.email?.map((e) => (
                <li key={e}><Icon name="mail" size="sm" /><a href={`mailto:${e}`}>{e}</a></li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
