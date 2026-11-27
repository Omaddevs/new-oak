import Icon from './Icon';
import Reveal from './Reveal';
import SmartLink from './SmartLink';
import NewsStats from './NewsStats';
import { NEWS, NEWS_ALL_URL, newsUrl } from '../data/news';
import { formatDate, t } from '../i18n';

/** Sana + ko'rishlar va layklar (yengil qator) */
function Meta({ date, views, likes, className = '' }) {
  return (
    <div className={`nmeta ${className}`}>
      <time className="nmeta__date" dateTime={date}><Icon name="calendar" />{formatDate(date)}</time>
      <NewsStats views={views} likes={likes} itemClass="nmeta__stat" />
    </div>
  );
}

function Thumb({ image, title }) {
  return image ? (
    <img src={image} alt={title} loading="lazy" className="nthumb" />
  ) : (
    <span className="nthumb nthumb--empty">
      <img src="/logo.png" alt="" />
    </span>
  );
}

export default function News() {
  const [lead, second, third, ...rest] = NEWS;
  const list = rest.slice(0, 4);
  if (!lead) return null;

  return (
    <section className="section news-section" id="news">
      <div className="container">
        <div className="nhead">
          <h2 className="section__title">{t('news.heading', { a: <span className="accent">{t('news.headingAccent')}</span> })}</h2>
          <SmartLink href={NEWS_ALL_URL} className="nhead__all">
            {t('viewAll')} <span className="nhead__arrow"><Icon name="chevronR" /></span>
          </SmartLink>
        </div>

        <div className="nwrap">
          {/* 1 — bosh yangilik: sarlavha rasm ustida */}
          <Reveal as="article" className="nlead">
            <SmartLink href={newsUrl(lead)} className="nlead__link">
              <span className="nframe"><Thumb image={lead.image} title={lead.title} /></span>
              <span className="nlead__shade" aria-hidden="true" />
              <span className="nlead__body">
                <Meta {...lead} className="nmeta--light" />
                <h3 className="nlead__title">{lead.title}</h3>
                <span className="nlead__more">{t('more')} <Icon name="chevronR" /></span>
              </span>
            </SmartLink>
          </Reveal>

          {/* 2 — o'rtadagi ikki karta */}
          <div className="ncol">
            {[second, third].filter(Boolean).map((n, i) => (
              <Reveal as="article" key={n.href} className="nmid" delay={(i + 1) * 90}>
                <SmartLink href={newsUrl(n)} className="nmid__media" tabIndex={-1} aria-hidden="true">
                  <span className="nframe"><Thumb image={n.image} title="" /></span>
                </SmartLink>
                <Meta {...n} />
                <h3 className="nmid__title"><SmartLink href={newsUrl(n)}>{n.title}</SmartLink></h3>
              </Reveal>
            ))}
          </div>

          {/* 3 — o'ngdagi ixcham ro'yxat */}
          <div className="nlist">
            {list.map((n, i) => (
              <Reveal as="article" key={n.href} className="nitem" delay={(i + 3) * 70}>
                <SmartLink href={newsUrl(n)} className="nitem__media" tabIndex={-1} aria-hidden="true">
                  <span className="nframe"><Thumb image={n.image} title="" /></span>
                </SmartLink>
                <div className="nitem__body">
                  <Meta {...n} />
                  <h3 className="nitem__title"><SmartLink href={newsUrl(n)}>{n.title}</SmartLink></h3>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
