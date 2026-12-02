'use strict';
const CACHE = 'piano-arioso-v4.2-hands';
const ASSETS = ["./", "./index.html", "./score-flow.js", "./app-compat.js", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/apple-touch-icon.png", "./scores/arioso-page-1.png", "./scores/arioso-page-2.png", "./scores/arioso-right-hand.json", "./scores/arioso-hands.json", "./scores/arioso-ribbon.json", "./scores/ribbon/clefs.png", "./scores/ribbon/bar-01.png", "./scores/ribbon/bar-02.png", "./scores/ribbon/bar-03.png", "./scores/ribbon/bar-04.png", "./scores/ribbon/bar-05.png", "./scores/ribbon/bar-06.png", "./scores/ribbon/bar-07.png", "./scores/ribbon/bar-08.png", "./scores/ribbon/bar-09.png", "./scores/ribbon/bar-10.png", "./scores/ribbon/bar-11.png", "./scores/ribbon/bar-12.png", "./scores/ribbon/bar-13.png", "./scores/ribbon/bar-14.png", "./scores/ribbon/bar-15.png", "./scores/ribbon/bar-16.png", "./scores/ribbon/bar-17.png", "./scores/ribbon/bar-18.png", "./scores/ribbon/bar-19.png", "./scores/ribbon/bar-20.png", "./scores/ribbon/bar-21.png", "./scores/ribbon/bar-22.png"];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => (key.startsWith('piano-landscape-') || key.startsWith('piano-arioso-')) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  // Network first: a deployed fix replaces the cached version; cached copy remains available offline.
  event.respondWith(fetch(event.request).then(response => {
    if (response.ok) { const copy = response.clone(); event.waitUntil(caches.open(CACHE).then(cache => cache.put(event.request, copy))); }
    return response;
  }).catch(async () => (await caches.match(event.request)) || (event.request.mode === 'navigate' ? caches.match('./index.html') : Response.error())));
});
