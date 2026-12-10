/* はなまる英語:すべてのファイルを端末に保存し、電波がなくても開けるようにする */
const V = 'hanamaru-f4a400f1f9';
const FILES = ["css/app.css", "data/grammar-A1.json", "data/grammar-A2.json", "data/grammar-B1.json", "data/grammar-B2.json", "data/grammar-C1.json", "data/grammar-C2.json", "data/index.json", "data/listening.json", "data/pronunciation.json", "data/reading.json", "data/words-A1.json", "data/words-A2.json", "data/words-B1.json", "data/words-B2.json", "data/words-C1.json", "data/words-C2.json", "data/writing.json", "icon-180.png", "icon-192.png", "icon-512.png", "icon-512m.png", "index.html", "js/app.js", "js/core.js", "js/more.js", "js/pwa.js", "js/study.js", "js/talk.js", "js/views.js", "manifest.webmanifest"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(['./'].concat(FILES).map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'hanamaru-fonts').map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open('hanamaru-fonts').then(c => c.match(r).then(hit => hit || fetch(r).then(res => { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; }))).catch(() => new Response('', { status: 504 })));
    return;
  }
  if (u.origin !== location.origin) return;
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(hit => hit || fetch(r)));
});
