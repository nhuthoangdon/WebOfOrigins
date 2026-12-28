/* Theme switch and phone menu for the new header. Load with defer on every page that uses the new layout.
   First paint is handled by the inline script in components/theme-boot.html. */
(function () {
  'use strict';
  var root = document.documentElement;
  var toggles = [].slice.call(document.querySelectorAll('[data-theme-toggle]'));

  function sync() {
    var dark = root.getAttribute('data-theme') === 'dark';
    toggles.forEach(function (t) {
      t.setAttribute(t.getAttribute('role') === 'switch' ? 'aria-checked' : 'aria-pressed', String(dark));
    });
  }
  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    root.classList.toggle('light-mode', theme === 'light'); /* keeps pages that still use the old CSS in step */
    try { localStorage.setItem('theme', theme); } catch (e) {}
    sync();
  }
  toggles.forEach(function (t) {
    t.addEventListener('click', function () {
      setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    });
  });
  sync();

  var btn = document.querySelector('[data-menu-toggle]'), menu = document.getElementById('woo-menu');
  if (!btn || !menu) return;
  var path = btn.querySelector('svg path'), label = btn.querySelector('[data-menu-label]');
  var closedPath = path && path.getAttribute('d');
  function setMenu(open) {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Close' : 'Menu';
    if (path) path.setAttribute('d', open ? 'M5 5l10 10M15 5 5 15' : closedPath);
  }
  btn.addEventListener('click', function () { setMenu(menu.hidden); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !menu.hidden) { setMenu(false); btn.focus(); }
  });
  /* A tap outside the header closes the menu. A click, so scrolling doesn't close it. Listening on each block of the page
     and not on document, because iOS Safari sends no click to document for a tap on plain text. */
  var header = menu.closest('header');
  [].forEach.call(document.body.children, function (el) {
    if (el !== header) el.addEventListener('click', function () { if (!menu.hidden) setMenu(false); });
  });
  if (header) header.addEventListener('click', function (e) {
    if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) setMenu(false);
  });
  /* the menu belongs to the compact layout only */
  window.addEventListener('resize', function () {
    if (!menu.hidden && getComputedStyle(btn).display === 'none') setMenu(false);
  });
})();
