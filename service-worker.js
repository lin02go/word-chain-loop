'use strict';

var SHELL_CACHE = 'word-loop-shell-v50';
var SHELL_FILES = [
  './',
  './index.html',
  './word-chain-game.html',
  './word-chain-game-android.html',
  './word-chain-game-ios.html',
  './word-chain-game-harmony.html',
  './word-training.html',
  './reset-password.html',
  './manifest.webmanifest',
  './manifest-android.webmanifest',
  './manifest-ios.webmanifest',
  './manifest-harmony.webmanifest',
  './game.css',
  './campaign.css',
  './daily-challenge.css',
  './word-definitions.css',
  './word-training.css',
  './achievements.css',
  './user-system.css',
  './word-feedback.css',
  './workshop.css',
  './reset-password.css',
  './start-screen.css',
  './home.css',
  './web.css',
  './web.js',
  './web-motion.js',
  './motion.css',
  './page-turn.css',
  './pwa.css',
  './android.css',
  './ios.css',
  './harmony-page.css',
  './dictionary-core.js',
  './dictionary-extended.js',
  './game.js',
  './campaign-levels.js',
  './daily-challenges.js',
  './campaign.js',
  './daily-challenge.js',
  './start-screen.js',
  './achievements.js',
  './user-system.js',
  './word-definitions.js',
  './word-training.js',
  './word-training-page.js',
  './locales.js',
  './word-feedback.js',
  './workshop.js',
  './reset-password.js',
  './motion.js',
  './pwa.js',
  './android.js',
  './ios.js',
  './harmony-page.js',
  './assets/home-rose-watercolor.webp',
  './assets/home-rose-watercolor-still.webp',
  './assets/icons/icon-32.png',
  './assets/icons/icon-180.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png'
];

self.addEventListener('install', function(event) {
  event.waitUntil(caches.open(SHELL_CACHE).then(function(cache) {
    return cache.addAll(SHELL_FILES);
  }));
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.map(function(key) {
        if (key !== SHELL_CACHE && key.indexOf('word-loop-shell-') === 0) {
          return caches.delete(key);
        }
        return Promise.resolve(false);
      }));
    }).then(function() {
      return self.clients.claim();
    })
  );
});

self.addEventListener('message', function(event) {
  if (event.data && event.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('fetch', function(event) {
  var request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (new URL(request.url).pathname.indexOf('/api/') === 0) return;

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then(function(response) {
        if (response.ok) {
          var copy = response.clone();
          caches.open(SHELL_CACHE).then(function(cache) { cache.put(request, copy); });
        }
        return response;
      }).catch(function() {
        return caches.match(request, { ignoreSearch: true }).then(function(cached) {
          if (cached) return cached;
          var pathname = new URL(request.url).pathname;
          var offlinePage = /\/word-training(?:\.html)?\/?$/.test(pathname) ? './word-training.html' : './word-chain-game.html';
          return caches.match(offlinePage);
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then(function(cached) {
      if (cached) return cached;
      return fetch(request).then(function(response) {
        if (response.ok) {
          var copy = response.clone();
          caches.open(SHELL_CACHE).then(function(cache) { cache.put(request, copy); });
        }
        return response;
      });
    })
  );
});
