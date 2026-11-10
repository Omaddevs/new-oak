import { Link, Navigate, useLocation, useParams } from 'react-router-dom';
import Icon from '../components/Icon';
import MaterialBlocks, { useMaterial } from '../components/MaterialBlocks';
import PageAside from '../components/PageAside';
import LangNotice from '../components/LangNotice';
import PageBanner from '../components/PageBanner';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useTrackView } from '../lib/trackView';
import { PAGES, pageHref } from '../data/pages';
import { oakTarget } from '../lib/oakLinks';
import { ShareButton, formatDate } from './NewsDetailPage';
import NotFoundPage from './NotFoundPage';
import { localizeText, t } from '../i18n';

const DEFENSE_LISTS = [8, 31];
const NEWS_LISTS = [5, 6];

const parentOf = (slug) => ({ section: PAGES[slug].section, title: PAGES[slug].title, href: pageHref(slug) });

/** Material qaysi sahifaga tegishli: ro'yxati press bloki bo'lgan yoki hujjatlar blokida unga havola bergan sahifa */
function parentOfMaterial(id, list) {
  if (NEWS_LISTS.includes(list)) return { section: localizeText('Axborot xizmati'), title: t('list.news'), href: '/yangiliklar' };
  const slugs = Object.keys(PAGES);
  const byList = slugs.find((k) => PAGES[k].blocks?.some((b) => b.type === 'press' && b.list === list));
  if (byList) return parentOf(byList);
  const link = new RegExp(`oak\\.uz/pages/${id}"`);
  const byDoc = slugs.find((k) => PAGES[k].blocks?.some((b) => b.type === 'docs' && link.test(JSON.stringify(b))));
  if (byDoc) return parentOf(byDoc);
  return { section: t('archive'), title: t('archive'), href: list ? `/hujjatlar-arxivi/${list}` : '/hujjatlar-arxivi/0' };
}

/** /material/:id — matbuot, hisobot, tadbir va boshqa materiallar (/api/materiallar/:id) */
export default function MaterialPage() {
  const { id } = useParams();
  const { state: nav } = useLocation();
  const valid = /^\d{1,7}$/.test(id);
  // Saytda o'z sahifasi bor raqam (statik sahifa, yangilik) — o'sha yerga
  const target = valid ? oakTarget(id) : null;
  const redirect = target && target !== `/material/${id}` ? target : null;

  const { status, item, retry } = useMaterial(id, valid && !redirect);
  const missing = !valid || status === 'missing';
  useDocumentTitle(missing ? null : item?.title || t('material.title'));
  useTrackView('material', id, status === 'ok' && !redirect && !DEFENSE_LISTS.includes(item?.list));

  if (redirect) return <Navigate to={redirect} replace />;
  if (missing) return <NotFoundPage />;
  if (DEFENSE_LISTS.includes(item?.list)) return <Navigate to={`/himoya-elonlari/${id}`} replace />;

  const parent = parentOfMaterial(id, item?.list);
  // Ro'yxatdan kelgan bo'lsa — o'sha sahifasiga qaytadi (?sahifa=N)
  const backHref = nav?.from ?? parent.href;

  return (
    <>
      <PageBanner title={parent.title} crumbs={[{ title: parent.section }, { title: parent.title, href: backHref }]} />

      <section className="npage">
        <div className="container container--narrow npage__grid">
          <article className="ndetail" aria-busy={status === 'loading'}>
            {status === 'loading' && <div className="dcard dcard--skel" aria-hidden="true" />}

            {status === 'error' && (
              <div className="nempty">
                <Icon name="alert" />
                <p>{t('material.error')}</p>
                <span className="dlist__err">
                  <button type="button" className="idoc__btn" onClick={retry}>{t('retry')}</button>
                </span>
              </div>
            )}

            {status === 'ok' && (
              <>
                <div className="ndetail__bar">
                  <div className="ndetail__meta">
                    {item.date && <span><Icon name="calendar" />{formatDate(item.date)}</span>}
                  </div>
                  <ShareButton title={item.title} />
                </div>
                <h1 className="ndetail__title">{item.title}</h1>
                <LangNotice />
                {item.blocks.length > 0 ? (
                  <MaterialBlocks blocks={item.blocks} title={item.title} />
                ) : (
                  <p className="mdoc__p">{t('material.empty')}</p>
                )}
              </>
            )}

            <footer className="delon__foot">
              <Link to={backHref} className="delon__back">
                <Icon name="chevronR" size="sm" className="flip" /> {parent.title}
              </Link>
            </footer>
          </article>

          <PageAside section={parent.section} activeHref={parent.href} />
        </div>
      </section>
    </>
  );
}
