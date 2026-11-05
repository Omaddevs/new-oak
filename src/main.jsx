import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './styles/global.css';
import './styles/pages.css';
import './styles/a11y.css';
import { applySettings, loadSettings } from './a11y/settings';
import { loadRemoteContent } from './data/remote';

// Saqlangan maxsus imkoniyatlar render'dan oldin qo'llanadi — sahifa "miltillamaydi"
applySettings(loadSettings());

// Kontent avval yuklanadi: App ichidagi modullar (qidiruv indeksi va h.k.) yangi ma'lumotdan quriladi
await loadRemoteContent();
const { default: App } = await import('./App');

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
