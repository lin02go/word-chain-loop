(function() {
  'use strict';

  var root = document.documentElement;
  var userAgent = navigator.userAgent || '';
  var query = new URLSearchParams(window.location.search);
  var forced = /(?:^|\/)word-chain-game-harmony\.html$/.test(window.location.pathname) ||
    query.get('platform') === 'harmony' || query.get('harmony') === '1';
  var harmonyPattern = /HarmonyOS|OpenHarmony|ArkWeb|HuaweiBrowser|HUAWEI/i;
  var isHarmony = forced || harmonyPattern.test(userAgent);

  if (!isHarmony) return;

  root.classList.add('harmony-os');
  root.dataset.platform = 'harmony';

  function viewportHeight() {
    if (window.visualViewport && window.visualViewport.height) {
      return Math.round(window.visualViewport.height);
    }
    return Math.round(window.innerHeight || root.clientHeight);
  }

  function syncViewport() {
    var height = viewportHeight();
    var fullHeight = Math.round(window.innerHeight || root.clientHeight);
    var scale = window.visualViewport ? window.visualViewport.scale : 1;
    var keyboardOpen = scale <= 1.05 && fullHeight - height > 120;

    root.style.setProperty('--harmony-viewport-height', height + 'px');
    root.classList.toggle('harmony-keyboard-open', keyboardOpen);

    if (keyboardOpen && document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) {
      window.requestAnimationFrame(function() {
        document.activeElement.scrollIntoView({ block: 'center', inline: 'nearest' });
      });
    }
  }

  syncViewport();
  window.addEventListener('resize', syncViewport, { passive: true });
  window.addEventListener('orientationchange', syncViewport, { passive: true });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', syncViewport, { passive: true });
    window.visualViewport.addEventListener('scroll', syncViewport, { passive: true });
  }
})();
