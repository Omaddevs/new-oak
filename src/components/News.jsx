import Icon from './Icon';
import Reveal from './Reveal';
import SmartLink from './SmartLink';
import NewsStats from './NewsStats';
import { NEWS, NEWS_ALL_URL, newsUrl } from '../data/news';

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];

/** "31.10.2026" -> "31 oktyabr, 2026" */
function formatDate(d) {
  const [day, month, year] = d.split('.');
  return `${Number(day)} ${MONTHS[Number(month) - 1]}, ${year}`;
}

/** Rasm ustidagi ko'k "pill"lar: sana (+ ko'rishlar va layklar soni bo'lsa) */
function Pills({ date, views, likes }) {
  return (
    <div className="npills">
      <span className="npill"><Icon name="calendar" />{formatDate(date)}</span>
      <NewsStats views={views} likes={likes} itemClass="npill" />
    </div>
  );
}

/** Ro'yxatdagi ko'k pill'lar: sana (+ ko'rishlar va layklar) */
function Meta({ date, views, likes }) {
  return (
    <div className="nmeta">
      <span className="npill"><Icon name="calendar" />{formatDate(date)}</span>
      <NewsStats views={views} likes={likes} itemClass="npill" />
    </div>
  );
}

function Thumb({ image, title, className = '' }) {
  return image ? (
    <img src={image} alt={title} loading="lazy" className={`nthumb ${className}`} />
  ) : (
    <span className={`nthumb nthumb--empty ${className}`}>
      <img src="/logo.png" alt="" />
    </span>
  );
}

export default function News() {
  const [lead, second, third, ...rest] = NEWS;
  const list = rest.slice(0, 4);

  return (
    <section className="section news-section" id="news">
      <div className="container">
        <div className="nbox">
          <div className="section__head">
            <h2 className="section__title">OAK <span className="accent">Yangiliklari</span></h2>
            <SmartLink href={NEWS_ALL_URL} className="section__more section__more--accent">Barchasi <Icon name="chevronR" size="sm" /></SmartLink>
          </div>

          <div className="nwrap">
            {/* 1 — katta karta */}
            <Reveal as="article" className="nlead">
              <SmartLink href={newsUrl(lead)} className="nlead__media">
                <span className="nframe"><Thumb image={lead.image} title={lead.title} /></span>
                <Pills {...lead} />
              </SmartLink>
              <h3 className="nlead__title"><SmartLink href={newsUrl(lead)}>{lead.title}</SmartLink></h3>
            </Reveal>

            {/* 2 — o'rtadagi ikki karta */}
            <div className="ncol">
              {[second, third].filter(Boolean).map((n, i) => (
                <Reveal as="article" key={n.href} className="nmid" delay={(i + 1) * 90}>
                  <SmartLink href={newsUrl(n)} className="nmid__media">
                    <span className="nframe"><Thumb image={n.image} title={n.title} /></span>
                    <Pills {...n} />
                  </SmartLink>
                  <h3 className="nmid__title"><SmartLink href={newsUrl(n)}>{n.title}</SmartLink></h3>
                </Reveal>
              ))}
            </div>

            {/* 3 — o'ngdagi ro'yxat */}
            <div className="nlist">
              {list.map((n, i) => (
                <Reveal as="article" key={n.href} className="nitem" delay={(i + 3) * 70}>
                  <SmartLink href={newsUrl(n)} className="nitem__media"><Thumb image={n.image} title={n.title} /></SmartLink>
                  <div className="nitem__body">
                    <h3 className="nitem__title"><SmartLink href={newsUrl(n)}>{n.title}</SmartLink></h3>
                    <Meta {...n} />
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
