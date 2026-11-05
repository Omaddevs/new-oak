import Icon from './Icon';
import RichText from './RichText';

/**
 * Davlat ramzi bloki.
 *   { type: 'symbol', id, title, image?, imageAlt?, paragraphs: [], credits?: [], notes?, notesAlt?,
 *     stanzas?: ['qator\nqator'], audio?: { src, title } }
 */
export default function StateSymbol({ block }) {
  return (
    <section className="ipage__block isym" id={block.id}>
      <h2 className="ipage__h2">
        <span className="ipage__h2-ic"><Icon name={block.icon ?? 'award'} /></span>
        {block.title}
      </h2>

      <div className={`isym__main${block.image ? ' isym__main--media' : ''}`}>
        {block.image && (
          <figure className="isym__figure">
            <img src={block.image} alt={block.imageAlt ?? ''} loading="lazy" />
          </figure>
        )}
        <div className="ipage__text">
          {block.paragraphs.map((p) => <p key={p.slice(0, 48)}><RichText text={p} /></p>)}
        </div>
      </div>

      {block.credits?.length > 0 && (
        <p className="isym__credits">{block.credits.map((c) => <span key={c}>{c}</span>)}</p>
      )}

      {block.notes && (
        <figure className="isym__notes">
          <img src={block.notes} alt={block.notesAlt ?? ''} loading="lazy" />
        </figure>
      )}

      {block.stanzas?.length > 0 && (
        <div className="isym__stanzas">
          {block.stanzas.map((s, i) => {
            const [first, ...rest] = s.split('\n');
            const isChorus = first.endsWith(':');
            return (
              <p key={i} className={isChorus ? 'isym__stanza isym__stanza--chorus' : 'isym__stanza'}>
                {isChorus ? <b>{first}</b> : first}
                {rest.map((l) => <span key={l}>{l}</span>)}
              </p>
            );
          })}
        </div>
      )}

      {block.audio && (
        <div className="isym__audio">
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <audio controls preload="none" src={block.audio.src} aria-label={block.title} />
          <a href={block.audio.src} className="idoc__btn" download target="_blank" rel="noopener noreferrer">
            <Icon name="download" size="sm" />{block.audio.title}
          </a>
        </div>
      )}
    </section>
  );
}
