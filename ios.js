(function() {
  'use strict';

  var root = document.documentElement;
  var userAgent = navigator.userAgent || '';
  var query = new URLSearchParams(window.location.search);
  var forced = query.get('platform') === 'ios' || query.get('ios') === '1';
  var dedicatedPage = /\/word-chain-game-ios\.html$/i.test(window.location.pathname);
  var classicIOS = /iPad|iPhone|iPod/i.test(userAgent);
  var desktopClassIPad = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  var isIOS = forced || dedicatedPage || classicIOS || desktopClassIPad;

  if (!isIOS || root.classList.contains('harmony-os') || root.classList.contains('android-os')) return;

  root.classList.add('ios');
  root.dataset.platform = 'ios';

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

    root.style.setProperty('--ios-viewport-height', height + 'px');
    root.classList.toggle('ios-keyboard-open', keyboardOpen);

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

  document.addEventListener('DOMContentLoaded', function() {
    var screen = document.getElementById('startScreen');
    var startButton = document.getElementById('startGameBtn');
    var backButton = document.getElementById('startModeBackBtn');
    var homeButton = document.getElementById('returnHomeBtn');
    if (!screen) return;

    function setModePicking(active) {
      screen.classList.toggle('is-mode-picking', active);
      if (active) screen.scrollTop = 0;
    }

    if (startButton) startButton.addEventListener('click', function() { setModePicking(true); });
    if (backButton) backButton.addEventListener('click', function() { setModePicking(false); });
    if (homeButton) homeButton.addEventListener('click', function() { setModePicking(false); });
  });
})();
