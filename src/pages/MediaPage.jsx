import { useCallback, useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import Lightbox from '../components/Lightbox';
import PageBanner from '../components/PageBanner';
import PageAside from '../components/PageAside';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { ALBUMS, AUDIOS, MEDIA_DEFAULT_TAB, MEDIA_TABS, VIDEOS, mediaUrl, youtubeId } from '../data/media';
import { localizeText, t } from '../i18n';

const SECTION = localizeText('Axborot xizmati');
const TITLE = localizeText('Mediateka');

const ASIDE_HREF = mediaUrl(MEDIA_DEFAULT_TAB); // NAV dagi "Mediateka" havolasi

function Empty({ icon, text }) {
  return (
    <div className="nempty">
      <Icon name={icon} />
      <p>{text}</p>
    </div>
  );
}

/** Videoni oyna ichida ijro etish (YouTube yoki mp4) */
function VideoModal({ video, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const yt = youtubeId(video.youtube);
  return (
    <div className="nlbox" role="dialog" aria-modal="true" aria-label={video.title} onClick={onClose}>
      <div className="mvideo__frame" onClick={(e) => e.stopPropagation()}>
        {yt ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`}
            title={video.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <video src={video.src} poster={video.poster} controls autoPlay playsInline />
        )}
      </div>
      <button type="button" className="nlbox__close" onClick={onClose} aria-label={t('close')}><Icon name="close" /></button>
    </div>
  );
}

function VideoTab() {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  if (!VIDEOS.length) return <Empty icon="play" text={t('media.noVideo')} />;

  return (
    <>
      <div className="ngrid">
        {VIDEOS.map((v, i) => {
          const yt = youtubeId(v.youtube);
          const poster = v.poster || (yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : null);
          return (
            <article key={v.title + i} className="ncard">
              <button type="button" className="ncard__media mcard__play" onClick={() => setOpen(v)} aria-label={t('media.watch', { v: v.title })}>
                <span className="nframe">
                  {poster ? (
                    <img src={poster} alt="" loading="lazy" className="nthumb" />
                  ) : (
                    <span className="nthumb nthumb--empty"><img src="/logo.png" alt="" /></span>
                  )}
                </span>
                <span className="mcard__icon"><Icon name="play" /></span>
                {v.duration && <span className="mcard__dur">{v.duration}</span>}
              </button>
              <div className="ncard__body">
                <h3 className="ncard__title">{v.title}</h3>
                <div className="ncard__meta">
                  {v.date && <span><Icon name="calendar" />{v.date}</span>}
                  {v.views != null && <span><Icon name="eye" />{v.views}</span>}
                </div>
              </div>
            </article>
          );
        })}
      </div>
      {open && <VideoModal video={open} onClose={close} />}
    </>
  );
}

function PhotoTab() {
  const [open, setOpen] = useState(null); // { album, index }
  const close = useCallback(() => setOpen(null), []);
  const move = useCallback(
    (d) => setOpen((o) => ({ ...o, index: (o.index + d + o.album.images.length) % o.album.images.length })),
    [],
  );
  if (!ALBUMS.length) return <Empty icon="image" text={t('media.noPhoto')} />;

  return (
    <>
      <div className="ngrid">
        {ALBUMS.map((a) => (
          <article key={a.href} className="ncard">
            <button type="button" className="ncard__media" onClick={() => setOpen({ album: a, index: 0 })} aria-label={t('media.album', { v: a.title })}>
              <span className="nframe"><img src={a.images[0]} alt="" loading="lazy" className="nthumb" /></span>
              <span className="ncard__tag"><Icon name="image" size="sm" /> {a.images.length}</span>
            </button>
            <div className="ncard__body">
              <h3 className="ncard__title"><Link to={a.href}>{a.title}</Link></h3>
              <div className="ncard__meta"><span><Icon name="calendar" />{a.date}</span></div>
            </div>
          </article>
        ))}
      </div>
      {open && <Lightbox images={open.album.images} index={open.index} onClose={close} onMove={move} />}
    </>
  );
}

function AudioTab() {
  if (!AUDIOS.length) return <Empty icon="volume" text={t('media.noAudio')} />;
  return (
    <ul className="maudio">
      {AUDIOS.map((a, i) => (
        <li key={a.title + i} className="maudio__item">
          <div className="maudio__head">
            <h3>{a.title}</h3>
            <span className="ncard__meta">
              {a.date && <span><Icon name="calendar" />{a.date}</span>}
              {a.duration && <span><Icon name="clock" />{a.duration}</span>}
            </span>
          </div>
          <audio src={a.src} controls preload="none" />
        </li>
      ))}
    </ul>
  );
}

const PANELS = { foto: PhotoTab, video: VideoTab, audio: AudioTab };
const COUNTS = { foto: ALBUMS.length, video: VIDEOS.length, audio: AUDIOS.length };

export default function MediaPage() {
  const { tab = MEDIA_DEFAULT_TAB } = useParams();
  const current = MEDIA_TABS.find((t) => t.value === tab);
  useDocumentTitle(current ? t('media.docTitle', { v: current.label }) : TITLE);
  if (!current) return <Navigate to={mediaUrl()} replace />;
  const Panel = PANELS[tab];

  return (
    <>
      <PageBanner title={TITLE} crumbs={[{ title: SECTION }, { title: TITLE, href: mediaUrl() }, { title: current.label }]} />

      <section className="npage">
        <div className="container container--narrow npage__grid">
          <div className="npage__main">
            <nav className="mtabs" aria-label={t('media.sections')}>
              {MEDIA_TABS.map((t) => (
                <Link
                  key={t.value}
                  to={mediaUrl(t.value)}
                  replace
                  className={`mtabs__tab${t.value === tab ? ' is-active' : ''}`}
                  aria-current={t.value === tab ? 'page' : undefined}
                >
                  <Icon name={t.icon} />{t.label}<span>{COUNTS[t.value]}</span>
                </Link>
              ))}
            </nav>
            <Panel />
          </div>

          <PageAside section={SECTION} activeHref={ASIDE_HREF} showNews={false} />
        </div>
      </section>
    </>
  );
}
