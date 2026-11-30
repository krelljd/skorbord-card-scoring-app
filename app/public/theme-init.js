// Applies the saved theme before first paint (loaded as a plain file because the site's
// Content-Security-Policy only allows scripts from its own origin). Same rules as src/utils/theme.js.
(function () {
  try {
    var mode = localStorage.getItem('skorbord-theme');
    var dark = mode === 'dark' || (mode !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    var root = document.documentElement;
    root.setAttribute('data-theme', dark ? 'skorbord-dark' : 'skorbord-light');
    root.classList.toggle('dark', dark);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute('content', dark ? '#12181b' : '#f4f4f2');
  } catch (e) { /* stay on the markup default */ }
})();
