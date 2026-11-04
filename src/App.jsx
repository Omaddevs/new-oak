import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import ToTop from './components/ToTop';
import HomePage from './pages/HomePage';
import NewsPage from './pages/NewsPage';
import NewsDetailPage from './pages/NewsDetailPage';
import InfoPage from './pages/InfoPage';
import NotFoundPage from './pages/NotFoundPage';
import { PAGES, pageHref, slugByOakId } from './data/pages';
import { initAnalytics, trackPageView } from './lib/analytics';

/** Sahifa almashganda tepaga (yoki #hash elementiga) o'tkazadi */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 60);
      return () => clearTimeout(t);
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

/**
 * Google Analytics: har bir route o'zgarishida page_view.
 * Daraxtda <Routes> dan KEYIN turadi — shunda sahifalarning useDocumentTitle
 * effekti oldin ishlaydi va GA'ga to'g'ri sarlavha ketadi.
 */
function AnalyticsTracker() {
  const { pathname, search } = useLocation();
  useEffect(() => { initAnalytics(); }, []);
  useEffect(() => { trackPageView(pathname + search); }, [pathname, search]);
  return null;
}

/** Eski /pages/16 manzillari -> yangi /faoliyatning-huquqiy-asoslari */
function LegacyPageRedirect() {
  const { id } = useParams();
  const slug = slugByOakId(id);
  return slug ? <Navigate to={pageHref(slug)} replace /> : <NotFoundPage />;
}

export default function App() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  return (
    <>
      <ScrollManager />
      <Header solid={!isHome} />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/yangiliklar" element={<NewsPage />} />
          <Route path="/yangiliklar/:id" element={<NewsDetailPage />} />
          {Object.keys(PAGES).map((slug) => (
            <Route key={slug} path={pageHref(slug)} element={<InfoPage key={slug} slug={slug} />} />
          ))}
          <Route path="/pages/:id" element={<LegacyPageRedirect />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      <ToTop />
      <AnalyticsTracker />
    </>
  );
}
