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
import ComingSoonPage from './pages/ComingSoonPage';
import MediaPage from './pages/MediaPage';
import ContactPage from './pages/ContactPage';
import DefensePage from './pages/DefensePage';
import MaterialPage from './pages/MaterialPage';
import { PAGES, pageHref, slugByOakId } from './data/pages';
import { initAnalytics, trackPageView } from './lib/analytics';
import { A11yProvider } from './a11y/A11yProvider';
import A11yWidget, { SkipLink } from './a11y/A11yWidget';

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
  // Statik sahifa bo'lmasa — himoya e'loni deb qaraladi (boshqa raqamlarga DefensePage 404 ko'rsatadi)
  return <Navigate to={slug ? pageHref(slug) : `/himoya-elonlari/${id}`} replace />;
}

export default function App() {
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  return (
    <A11yProvider>
      <SkipLink />
      <ScrollManager />
      <Header solid={!isHome} />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/yangiliklar" element={<NewsPage />} />
          <Route path="/yangiliklar/:id" element={<NewsDetailPage />} />
          {Object.keys(PAGES).map((slug) => (
            <Route key={slug} path={pageHref(slug)} element={<InfoPage key={slug} slug={slug} />} />
          ))}
          <Route path="/himoya-elonlari/:id" element={<DefensePage />} />
          <Route path="/material/:id" element={<MaterialPage />} />
          <Route path="/mediateka" element={<Navigate to="/mediateka/video" replace />} />
          <Route path="/mediateka/:tab" element={<MediaPage />} />
          <Route path="/muhokamalar-forumi" element={<ComingSoonPage title="Taklif va muhokamalar forumi" />} />
          <Route path="/boglanish" element={<ContactPage />} />
          <Route path="/contact" element={<Navigate to="/boglanish" replace />} />
          <Route path="/map" element={<Navigate to="/sayt-xaritasi" replace />} />
          <Route path="/corruption" element={<Navigate to="/korrupsiyaga-qarshi-murojaat" replace />} />
          <Route path="/pages/:id" element={<LegacyPageRedirect />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      <ToTop />
      <AnalyticsTracker />
      <A11yWidget />
    </A11yProvider>
  );
}
