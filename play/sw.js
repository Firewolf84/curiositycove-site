// Robot Lab Breakout offline support: game files come from the cache, the daily puzzle from the network when possible.
const CACHE = "rlb-cc20261209c";
const FILES = ["./", "index.html", "worlds.json", "manifest.webmanifest", "../brand/fonts/fredoka-600.woff2", "../brand/fonts/fredoka-700.woff2", "../brand/fonts/nunito-400.woff2", "../brand/fonts/nunito-700.woff2", "../brand/fonts/nunito-800.woff2", "../brand/wordmark-clear.webp", "../fluent/fluent.js", "../fluent/index.json", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("rlb-") && k !== CACHE && k !== "rlb-voice").map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (url.pathname.endsWith("/voice/index.json")) {  // list of recordings: always ask for the newest
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, {ignoreSearch: true})));
    return;
  }
  if (url.pathname.endsWith(".mp3")) {  // recordings never change (named by their words): keep them for offline play
    e.respondWith(caches.open("rlb-voice").then(c => c.match(e.request).then(h => h || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (url.pathname.endsWith("/daily.json")) {
    const key = new Request(url.origin + url.pathname);
    e.respondWith(fetch(e.request).then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(key, copy)); } return r; }).catch(() => caches.match(key)));
    return;
  }
  if (e.request.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith(".html")) {
    e.respondWith(fetch(e.request).then(r => { if (r.ok && !r.redirected) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(hit => hit || caches.match("index.html"))));
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request).then(r => { if (r.ok && (url.pathname.includes("/play/") || url.pathname.includes("/fluent/") || url.pathname.includes("/brand/"))) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })));
});
