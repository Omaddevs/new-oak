import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/manrope';
import '@fontsource-variable/montserrat';
import './styles/global.css';
import './styles/pages.css';
import './styles/a11y.css';
import { applySettings, loadSettings } from './a11y/settings';
import { loadRemoteContent } from './data/remote';
import SiteUnavailable from './components/SiteUnavailable';

// Saqlangan maxsus imkoniyatlar render'dan oldin qo'llanadi — sahifa "miltillamaydi"
applySettings(loadSettings());

const root = ReactDOM.createRoot(document.getElementById('root'));

// Kontent avval yuklanadi: App ichidagi modullar (qidiruv indeksi va h.k.) yangi ma'lumotdan quriladi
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
