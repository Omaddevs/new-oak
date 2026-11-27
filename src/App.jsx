import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useParams } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import ToTop from './components/ToTop';
import ChatBot from './components/ChatBot';
import HomePage from './pages/HomePage';
import NewsPage from './pages/NewsPage';
import NewsDetailPage from './pages/NewsDetailPage';
import ArchivePage from './pages/ArchivePage';
import InfoPage from './pages/InfoPage';
import NotFoundPage from './pages/NotFoundPage';
import ProposalsPage from './pages/ProposalsPage';
import MediaPage from './pages/MediaPage';
import ContactPage from './pages/ContactPage';
import DefensePage from './pages/DefensePage';
import MaterialPage from './pages/MaterialPage';
import OpenDataPage from './pages/OpenDataPage';
import SubscriptionPage from './pages/SubscriptionPage';
import CorruptionPage from './pages/CorruptionPage';
import ExpertPage from './pages/ExpertPage';
import CorruptionPopup from './components/corruption/CorruptionPopup';
import { PAGES, pageHref } from './data/pages';
import { oakTarget } from './lib/oakLinks';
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

/** Eski /pages/16 manzillari -> sahifa, yangilik yoki material (himoya e'lonini MaterialPage yo'naltiradi) */
function LegacyPageRedirect() {
  const { id } = useParams();
  return <Navigate to={oakTarget(id)} replace />;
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
          <Route path="/hujjatlar-arxivi" element={<ArchivePage />} />
          <Route path="/hujjatlar-arxivi/:list" element={<ArchivePage />} />
          <Route path="/ochiq-malumotlar/:kind/:n" element={<OpenDataPage />} />
          <Route path="/mediateka" element={<Navigate to="/mediateka/video" replace />} />
          <Route path="/mediateka/:tab" element={<MediaPage />} />
          <Route path="/muhokamalar-forumi" element={<ProposalsPage />} />
          <Route path="/boglanish" element={<ContactPage />} />
          <Route path="/obuna" element={<SubscriptionPage />} />
          <Route path="/korrupsiya-haqida-xabar" element={<CorruptionPage />} />
          <Route path="/ekspert-bolish-uchun-ariza" element={<ExpertPage />} />
          <Route path="/contact" element={<Navigate to="/boglanish" replace />} />
          <Route path="/map" element={<Navigate to="/sayt-xaritasi" replace />} />
          <Route path="/corruption" element={<Navigate to="/korrupsiya-haqida-xabar" replace />} />
          <Route path="/pages/:id" element={<LegacyPageRedirect />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      <ToTop />
      <ChatBot />
      <CorruptionPopup />
      <AnalyticsTracker />
      <A11yWidget />
    </A11yProvider>
  );
}
