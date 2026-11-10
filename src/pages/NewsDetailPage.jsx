import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import PageBanner from '../components/PageBanner';
import PageAside from '../components/PageAside';
import SmartLink from '../components/SmartLink';
import RichText from '../components/RichText';
import Lightbox from '../components/Lightbox';
import LangNotice from '../components/LangNotice';
import MaterialBlocks, { useMaterial, withoutFirstImage } from '../components/MaterialBlocks';
import NotFoundPage from './NotFoundPage';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { LikeButton, formatCount } from '../components/NewsStats';
import { useNewsEngagement } from '../lib/newsEngagement';
import { getNews } from '../data/news';
import { formatDate, localizeText, t } from '../i18n';

export { formatDate };
const SECTION = localizeText('Axborot xizmati');

export function ShareButton({ title }) {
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
      <Icon name="share" />{copied ? t('news.copied') : t('news.share')}
    </button>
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
    <section className={`ngallery${isCarousel ? ' ngallery--carousel' : ''}`} aria-label={t('news.gallery')}>
      <div className="ngallery__head">
        <h2>{t('news.gallery')} <span>{images.length}</span></h2>
        {isCarousel && (
          <div className="ngallery__arrows">
            <button type="button" onClick={() => scrollBy(-1)} disabled={state.atStart} aria-label={t('prev')}>
              <Icon name="chevronR" className="flip" />
            </button>
            <button type="button" onClick={() => scrollBy(1)} disabled={state.atEnd} aria-label={t('next')}>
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
          <button type="button" key={src + i} className="ngallery__item" onClick={() => setOpen(i)} aria-label={t('news.zoom', { n: i + 1 })}>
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
              aria-label={t('news.slide', { n: i + 1 })}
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
  const material = useMaterial(id, Boolean(item) && !item.body?.length && /oak\.uz\/+pages\/\d+/.test(item.href ?? ''));
  useDocumentTitle(item?.title || t('type.news'));
  const engagement = useNewsEngagement(id, item);
  if (!item) return <NotFoundPage />;

  const section = item.type === 'elon'
    ? { title: t('list.elon'), href: '/yangiliklar?tur=elon', back: t('news.backAllElon') }
    : { title: t('list.news'), href: '/yangiliklar', back: t('news.backAll') };
  const hasBody = item.body?.length > 0;
  const body = hasBody ? item.body : [item.excerpt];
  const images = (item.images || []).filter((src) => src && src !== item.image);
  // Admin paneldan matn kiritilmagan yangilik: to'liq matn eski saytdan ko'chirilgan materialdan
  const live = material.status === 'ok' && material.item.blocks.length > 0
    ? (item.image ? withoutFirstImage(material.item.blocks) : material.item.blocks)
    : null;
  const canLike = engagement.status !== 'off';
  const likeProps = {
    likes: engagement.likes,
    liked: engagement.liked,
    disabled: engagement.status !== 'ready',
    onToggle: engagement.toggleLike,
  };

  return (
    <>
      <PageBanner title={section.title} crumbs={[{ title: SECTION }, { title: section.title, href: section.href }]} />

      <section className="npage">
        <div className="container container--narrow npage__grid">
          <article className="ndetail">
            <div className="ndetail__bar">
              <div className="ndetail__meta">
                <span><Icon name="calendar" />{formatDate(item.date)}</span>
                {engagement.views != null && (
                  <span title={t('news.views', { n: engagement.views })}><Icon name="eye" />{formatCount(engagement.views)}</span>
                )}
              </div>
              <div className="ndetail__actions">
                {canLike && <LikeButton {...likeProps} />}
                <ShareButton title={item.title} />
              </div>
            </div>

            <h1 className="ndetail__title">{item.title}</h1>
            <LangNotice />

            <figure className="ndetail__hero">
              {item.image ? (
                <>
                  <span className="ndetail__hero-bg" style={{ backgroundImage: `url(${item.image})` }} aria-hidden="true" />
                  <img src={item.image} alt={item.title} />
                </>
              ) : (
                <span className="ndetail__hero-empty"><img src="/logo.png" alt="" /></span>
              )}
            </figure>

            {live ? (
              <MaterialBlocks blocks={live} title={item.title} />
            ) : (
              <div className="ndetail__body" aria-busy={material.status === 'loading'}>
                {body.map((p, i) => <p key={i}><RichText text={p} /></p>)}
              </div>
            )}

            {images.length > 0 && <Gallery images={images} title={item.title} />}

            {canLike && (
              <div className="nreact">
                <p>{t('news.likeQ')}</p>
                <LikeButton {...likeProps} label={t('news.like')} />
              </div>
            )}

            <SmartLink href={section.href} className="ndetail__back">
              <Icon name="chevronR" size="sm" className="flip" /> {section.back}
            </SmartLink>
          </article>

          <PageAside section={SECTION} activeHref={section.href} />
        </div>
      </section>
    </>
  );
}
