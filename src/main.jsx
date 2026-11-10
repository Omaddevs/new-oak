import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/manrope';
import '@fontsource-variable/montserrat';
import './styles/global.css';
import './styles/pages.css';
import './styles/i18n.css';
import './styles/a11y.css';
import './styles/chatbot.css';
import './styles/mega.css';
import './styles/test-badge.css';
import { initI18n } from './i18n';
import { applySettings, loadSettings } from './a11y/settings';
import { loadRemoteContent } from './data/remote';
import SiteUnavailable from './components/SiteUnavailable';

// Saqlangan maxsus imkoniyatlar render'dan oldin qo'llanadi — sahifa "miltillamaydi"
applySettings(loadSettings());

const root = ReactDOM.createRoot(document.getElementById('root'));

// Til lug'ati va kontent avval yuklanadi: App ichidagi modullar (qidiruv indeksi va h.k.) tayyor ma'lumotdan quriladi
await initI18n();
if (await loadRemoteContent()) {
  const { default: App } = await import('./App');
  root.render(
    <React.StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>
  );
} else {
  root.render(<SiteUnavailable />);
}
