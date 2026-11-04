import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import PageBanner from '../components/PageBanner';
import PageAside from '../components/PageAside';
import SmartLink from '../components/SmartLink';
import NotFoundPage from './NotFoundPage';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { getNews } from '../data/news';

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
/** "31.10.2026" -> "31 oktyabr, 2026" */
const formatDate = (d) => {
  const [day, month, year] = d.split('.');
  return `${Number(day)} ${MONTHS[Number(month) - 1]}, ${year}`;
};

/** Oddiy inline belgilash: **qalin** va [matn](havola) */
function Rich({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g);
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) return <b key={i}>{p.slice(2, -2)}</b>;
    const link = p.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      const external = /^https?:/.test(link[2]);
      return (
        <SmartLink key={i} href={link[2]} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {link[1]}
        </SmartLink>
      );
    }
    return p;
  });
}

function ShareButton({ title }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch { /* foydalanuvchi bekor qildi */ }
  };
  return (
    <button type="button" className="ndetail__share" onClick={share}>
      <Icon name="share" />{copied ? 'Nusxalandi' : 'Ulashish'}
    </button>
  );
}

/** Rasmni to'liq ekranda ko'rish */
function Lightbox({ images, index, onClose, onMove }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onMove(1);
      if (e.key === 'ArrowLeft') onMove(-1);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose, onMove]);

  return (
    <div className="nlbox" role="dialog" aria-modal="true" aria-label="Rasm" onClick={onClose}>
      <img src={images[index]} alt="" onClick={(e) => e.stopPropagation()} />
      <button type="button" className="nlbox__close" onClick={onClose} aria-label="Yopish"><Icon name="close" /></button>
      {images.length > 1 && (
        <>
          <button type="button" className="nlbox__nav nlbox__nav--prev" onClick={(e) => { e.stopPropagation(); onMove(-1); }} aria-label="Oldingi">
            <Icon name="chevronR" className="flip" />
          </button>
          <button type="button" className="nlbox__nav nlbox__nav--next" onClick={(e) => { e.stopPropagation(); onMove(1); }} aria-label="Keyingi">
            <Icon name="chevronR" />
          </button>
          <span className="nlbox__count">{index + 1} / {images.length}</span>
        </>
      )}
    </div>
  );
}

/** Qo'shimcha rasmlar: 3 tagacha — oddiy setka, 3 tadan ko'p — carousel */
function Gallery({ images, title }) {
  const trackRef = useRef(null);
  const [state, setState] = useState({ atStart: true, atEnd: false, page: 0, pages: 1 });
  const [open, setOpen] = useState(null);
  const isCarousel = images.length > 3;

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const item = el.firstElementChild;
    const step = item ? item.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || 0) : el.clientWidth;
    const perView = Math.max(1, Math.round((el.clientWidth + 1) / step));
    setState({
      atStart: el.scrollLeft <= 2,
      atEnd: el.scrollLeft >= max - 2,
      page: Math.round(el.scrollLeft / step),
      pages: Math.max(1, images.length - perView + 1),
    });
  }, [images.length]);

  useEffect(() => {
    if (!isCarousel) return undefined;
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [isCarousel, measure]);

  const stepWidth = () => {
    const el = trackRef.current;
    const item = el.firstElementChild;
    return item.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || 0);
  };
  const scrollBy = (dir) => trackRef.current?.scrollBy({ left: dir * stepWidth(), behavior: 'smooth' });
  const goTo = (i) => trackRef.current?.scrollTo({ left: i * stepWidth(), behavior: 'smooth' });

  const move = useCallback((d) => setOpen((i) => (i + d + images.length) % images.length), [images.length]);
  const close = useCallback(() => setOpen(null), []);

  return (
    <section className={`ngallery${isCarousel ? ' ngallery--carousel' : ''}`} aria-label="Fotogalereya">
      <div className="ngallery__head">
        <h2>Fotogalereya <span>{images.length}</span></h2>
        {isCarousel && (
          <div className="ngallery__arrows">
            <button type="button" onClick={() => scrollBy(-1)} disabled={state.atStart} aria-label="Oldingi">
              <Icon name="chevronR" className="flip" />
            </button>
            <button type="button" onClick={() => scrollBy(1)} disabled={state.atEnd} aria-label="Keyingi">
              <Icon name="chevronR" />
            </button>
          </div>
        )}
      </div>

      <div
        ref={trackRef}
        className={`ngallery__track ngallery__track--n${Math.min(images.length, 4)}`}
        onScroll={isCarousel ? measure : undefined}
      >
        {images.map((src, i) => (
          <button type="button" key={src + i} className="ngallery__item" onClick={() => setOpen(i)} aria-label={`${i + 1}-rasmni kattalashtirish`}>
            <img src={src} alt={`${title} — ${i + 1}`} loading="lazy" draggable="false" />
          </button>
        ))}
      </div>

      {isCarousel && state.pages > 1 && (
        <div className="ngallery__dots">
          {Array.from({ length: state.pages }, (_, i) => (
            <button
              type="button"
              key={i}
              className={i === Math.min(state.page, state.pages - 1) ? 'is-active' : ''}
              onClick={() => goTo(i)}
              aria-label={`${i + 1}-slayd`}
            />
          ))}
        </div>
      )}

      {open !== null && <Lightbox images={images} index={open} onClose={close} onMove={move} />}
    </section>
  );
}

export default function NewsDetailPage() {
  const { id } = useParams();
  const item = getNews(id);
  useDocumentTitle(item?.title || 'Yangilik');
  if (!item) return <NotFoundPage />;

  const section = item.type === 'elon' ? { title: 'E’lonlar', href: '/yangiliklar?tur=elon' } : { title: 'Yangiliklar', href: '/yangiliklar' };
  const body = item.body?.length ? item.body : [item.excerpt];
  const images = (item.images || []).filter((src) => src && src !== item.image);

  return (
    <>
      <PageBanner title={section.title} crumbs={[{ title: 'Axborot xizmati' }, section]} />

      <section className="npage">
        <div className="container container--narrow npage__grid">
          <article className="ndetail">
            <div className="ndetail__bar">
              <div className="ndetail__meta">
                <span><Icon name="calendar" />{formatDate(item.date)}</span>
                {item.views != null && <span><Icon name="eye" />{item.views}</span>}
              </div>
              <ShareButton title={item.title} />
            </div>

            <h1 className="ndetail__title">{item.title}</h1>

            <figure className="ndetail__hero">
              {item.image ? (
                <>
                  <span className="ndetail__hero-bg" style={{ backgroundImage: `url(${item.image})` }} aria-hidden="true" />
                  <img src={item.image} alt={item.title} />
                </>
              ) : (
                <span className="ndetail__hero-empty"><img src="/logo.gif" alt="" /></span>
              )}
            </figure>

            <div className="ndetail__body">
              {body.map((p, i) => <p key={i}><Rich text={p} /></p>)}
              {!item.body?.length && (
                <a href={item.href} target="_blank" rel="noopener noreferrer" className="ndetail__source">
                  To‘liq matnni oak.uz saytida o‘qish <Icon name="external" size="sm" />
                </a>
              )}
            </div>

            {images.length > 0 && <Gallery images={images} title={item.title} />}

            <SmartLink href={section.href} className="ndetail__back">
              <Icon name="chevronR" size="sm" className="flip" /> Barcha {section.title.toLowerCase()}
            </SmartLink>
          </article>

          <PageAside section="Axborot xizmati" activeHref={section.href} />
        </div>
      </section>
    </>
  );
}
