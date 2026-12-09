/* Sets html[data-theme] before first paint. Follows the device setting until the user picks one. */
(function () {
  var KEY = 'reverse-theme';
  var META = { light: '#faf8f5', dark: '#14181c' };
  var root = document.documentElement;

  function apply(theme) {
    root.setAttribute('data-theme', theme);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', META[theme]);
    var btn = document.querySelector('.theme-toggle');
    if (btn) btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }

  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) { /* ignore */ }
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var system = function () { return mq && mq.matches ? 'dark' : 'light'; };
  root.setAttribute('data-theme', saved === 'dark' || saved === 'light' ? saved : system());

  if (mq && mq.addEventListener) {
    mq.addEventListener('change', function () {
      var stored = null;
      try { stored = localStorage.getItem(KEY); } catch (e) { /* ignore */ }
      if (stored) return;
      apply(system());
      window.dispatchEvent(new Event('themechange'));
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    apply(root.getAttribute('data-theme'));
    var btn = document.querySelector('.theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      apply(next);
      try { localStorage.setItem(KEY, next); } catch (e) { /* ignore */ }
      window.dispatchEvent(new Event('themechange'));
    });
  });
})();
