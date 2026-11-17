(function() {
  'use strict';

  var root = document.documentElement;
  var userAgent = navigator.userAgent || '';
  var query = new URLSearchParams(window.location.search);
  var forced = root.classList.contains('android-os') || query.get('platform') === 'android' || query.get('android') === '1';
  var isAndroid = forced || /Android/i.test(userAgent);

  if (!isAndroid || root.classList.contains('harmony-os')) return;

  root.classList.add('android-os');
  root.dataset.platform = 'android';

  function visualHeight() {
    if (window.visualViewport && window.visualViewport.height) {
      return Math.round(window.visualViewport.height);
    }
    return Math.round(window.innerHeight || root.clientHeight);
  }

  function syncViewport() {
    var height = visualHeight();
    var fullHeight = Math.round(window.innerHeight || root.clientHeight);
    var scale = window.visualViewport ? window.visualViewport.scale : 1;
    var keyboardOpen = scale <= 1.05 && fullHeight - height > 120;

    root.style.setProperty('--android-viewport-height', height + 'px');
    root.classList.toggle('android-keyboard-open', keyboardOpen);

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
