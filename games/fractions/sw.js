// Fraction Feast offline support (built by tools/build_games.py)
const CACHE = "cc-fractions-b70e5a6632";
const VOICE = "cc-fractions-voice-bella";  // renamed when the English voice changed (18 Dec 2026), so phones drop the old recordings
const FILES = ["./", "index.html", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "../../play/fonts/Baloo2-700.ttf", "../../play/fonts/Baloo2-800.ttf", "../../play/fonts/Nunito-400.ttf", "../../play/fonts/Nunito-700.ttf", "../../play/fonts/Nunito-800.ttf"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("cc-fractions-") && k !== CACHE && k !== VOICE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  if (e.request.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith(".html") || url.pathname.endsWith(".json")) {
    e.respondWith(fetch(e.request).then(r => { if (r.ok && !r.redirected) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
      .catch(() => caches.match(e.request, {ignoreSearch: true}).then(h => h || (url.pathname.endsWith(".json") ? new Response("{}", {headers: {"Content-Type": "application/json"}}) : caches.match("index.html")))));
    return;
  }
  if (url.pathname.endsWith(".mp3")) {
    e.respondWith(caches.open(VOICE).then(c => c.match(e.request).then(h => h || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }))));
    return;
  }
  e.respondWith(caches.match(e.request).then(h => h || fetch(e.request)));
});
