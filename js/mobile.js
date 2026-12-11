/* ════════════════════════════════════════════════════════════════════
   KIZUMICHI — MOBILE LAYER
   ════════════════════════════════════════════════════════════════════
   Runs on every page (one <script> tag in each page's <head>) but only
   does anything on phones/tablets: iPhone, iPad (incl. iPadOS, which
   reports itself as a Mac), iPod and Android. On desktop it returns
   immediately — no class, no stylesheet, no behaviour change.

   On a mobile device it:
     • sets window.FC_IS_MOBILE = true (read by engine.js / gamepad.js
       so controller handling stays out of the touch menus)
     • adds  class="fc-mobile"  to <html>
     • loads css/mobile.css (every rule in it is scoped to .fc-mobile)
     • publishes --fc-ui-pad (16:9 UI margin, see below)
     • makes sure the viewport meta has viewport-fit=cover so the
       safe-area insets (notch / home bar) are usable
   ════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var ua = navigator.userAgent || '';
  var isIOS     = /iPhone|iPad|iPod/i.test(ua);
  var isIPadOS  = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1; // iPad "desktop" UA
  var isAndroid = /Android/i.test(ua);
  var mobile = isIOS || isIPadOS || isAndroid;

  window.FC_IS_MOBILE = mobile;
  if (!mobile) return;

  var root = document.documentElement;
  root.classList.add('fc-mobile');
  if (isIOS || isIPadOS) root.classList.add('fc-ios');
  if (isAndroid) root.classList.add('fc-android');

  // ── stylesheet (path is resolved relative to this script, not the page)
  try {
    var here = document.currentScript && document.currentScript.src;
    var href = here ? new URL('../css/mobile.css', here).href : 'css/mobile.css';
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    (document.head || root).appendChild(link);
  } catch (e) {}

  // ── viewport: allow content under the notch/home bar so env(safe-area-*) works
  function fixViewport() {
    var m = document.querySelector('meta[name="viewport"]');
    if (!m) {
      m = document.createElement('meta');
      m.name = 'viewport';
      (document.head || root).appendChild(m);
    }
    var c = m.getAttribute('content') || 'width=device-width, initial-scale=1';
    if (!/viewport-fit/i.test(c)) c += ', viewport-fit=cover';
    m.setAttribute('content', c);
  }
  fixViewport();

  // ── 16:9 UI area ───────────────────────────────────────────────────
  // Backgrounds / art stay full-bleed at the device's native resolution;
  // only the interface is kept inside a centred 16:9 box. --fc-ui-pad is
  // the left/right margin (px) left over when the screen is wider than
  // 16:9 (0 on 16:9 or narrower, incl. portrait). mobile.css reads it.
  function setUiPad() {
    var w = window.innerWidth, h = window.innerHeight;
    var pad = Math.max(0, Math.floor((w - h * 16 / 9) / 2));
    root.style.setProperty('--fc-ui-pad', pad + 'px');
  }
  setUiPad();
  window.addEventListener('resize', setUiPad);
  window.addEventListener('orientationchange', function () { setTimeout(setUiPad, 150); });
})();
