import Icon from './Icon';
import { t } from '../i18n';

/** Band ichidagi bitta qism: matn | { ul, tone? } | { steps } | { dl } */
function Part({ part }) {
  if (typeof part === 'string') return <p>{part}</p>;
  if (part.dl) {
    return (
      <dl className="reg__terms">
        {part.dl.map(([term, def]) => (
          <div key={term} className="reg__term">
            <dt>{term}</dt>
            <dd>{def}</dd>
          </div>
        ))}
      </dl>
    );
  }
  if (part.steps) {
    return (
      <ol className="reg__steps">
        {part.steps.map((t, i) => (
          <li key={t.slice(0, 40)}>
            <span className="reg__step-n" aria-hidden="true">{i + 1}</span>
            <span>{t}</span>
          </li>
        ))}
      </ol>
    );
  }
  const icon = part.tone === 'ok' ? 'check' : part.tone === 'warn' ? 'alert' : null;
  return (
    <ul className={`reg__list${part.tone ? ` reg__list--${part.tone}` : ''}`}>
      {part.ul.map((t) => (
        <li key={t.slice(0, 40)}>
          {icon ? <Icon name={icon} size="sm" /> : <span className="reg__dot" aria-hidden="true" />}
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

/** Nizom matni: sarlavha kartasi, asosiy muddatlar, boblar mundarijasi va
 *  uzluksiz raqamlangan bandlar (#band-N, boblar #bob-I havolalari bilan). */
export default function Regulation({ block }) {
  let n = 0;
  const chapters = block.chapters.map((c) => ({
    ...c,
    items: c.items.map((parts) => ({ n: ++n, parts })),
  }));

  return (
    <section className="reg">
      <header className="reg__head">
        <span className="reg__kind">{block.kind}</span>
        <h2 className="reg__title">{block.title}</h2>
        {block.approved && (
          <p className="reg__approved"><Icon name="award" size="sm" />{block.approved}</p>
        )}
        {block.file && (
          <a href={block.file.href} className="reg__file" download>
            <Icon name="download" size="sm" />
            <span>{t('reg.pdf')}</span>
            {block.file.meta && <small>{block.file.meta}</small>}
          </a>
        )}
      </header>

      {block.facts?.length > 0 && (
        <ul className="reg__facts">
          {block.facts.map((f) => (
            <li key={f.label}>
              <span className="reg__fact-ic"><Icon name={f.icon} /></span>
              <b>{f.value}</b>
              <span>{f.label}</span>
            </li>
          ))}
        </ul>
      )}

      <nav className="reg__toc" aria-label={t('reg.chapters')}>
        <h3><Icon name="list" size="sm" />{t('reg.toc')}</h3>
        <ol>
          {chapters.map((c) => (
            <li key={c.n}>
              <a href={`#bob-${c.n}`}>
                <span className="reg__toc-n">{c.n}</span>
                <span>{c.title}</span>
                <small>{c.items[0].n}–{c.items.at(-1).n}</small>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {chapters.map((c) => (
        <section key={c.n} id={`bob-${c.n}`} className="reg__ch">
          <h3 className="reg__ch-title">
            <span className="reg__ch-n">{c.n}</span>
            {c.title}
          </h3>
          <ol className="reg__items">
            {c.items.map((it) => (
              <li key={it.n} id={`band-${it.n}`} className="reg__item">
                <a href={`#band-${it.n}`} className="reg__n" aria-label={t('reg.item', { n: it.n })}>{it.n}</a>
                <div className="reg__body">
                  {it.parts.map((p, i) => <Part key={i} part={p} />)}
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}

      {block.file && (
        <a href={block.file.href} className="reg__dl" download>
          <span className="reg__dl-ic"><Icon name="file" /></span>
          <span className="reg__dl-body">
            <b>{block.file.title}</b>
            <small>{t('reg.original')} · PDF{block.file.meta ? ` · ${block.file.meta}` : ''}</small>
          </span>
          <Icon name="download" />
        </a>
      )}
    </section>
  );
}
