// Tanlangan til JS yuklanguncha ham ko'rinsin (src/i18n bilan bir xil kalit).
// Alohida fayl: sayt CSP'si (script-src 'self') inline skriptni to'sadi
(function () {
  var m = /[?&]lang=(uz|uzc|ru|en)\b/.exec(location.search), l;
  try { l = (m && m[1]) || localStorage.getItem('oak-lang'); } catch (e) { l = m && m[1]; }
  var L = { uzc: ['uz-Cyrl', 'Юкланмоқда…'], ru: ['ru', 'Загрузка…'], en: ['en', 'Loading…'] }[l];
  if (!L) return;
  document.documentElement.lang = L[0];
  document.documentElement.setAttribute('data-lang', l);
  var p = document.querySelector('.site-loading');
  if (p) p.textContent = L[1];
})();
