const CACHE_NAME = 'hoshizaki-enterprise-portal-v2005';
const CORE_ASSETS = ['./', './index.html', './admin.html', './hzk_v2001_portal_shell.js', './hzk_v2000_portal_shell.js', './manifest.json'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(CORE_ASSETS).catch(() => {}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => { if (e.request.method !== 'GET') return; e.respondWith(fetch(e.request).then(r => { const cl = r.clone(); caches.open(CACHE_NAME).then(c => c.put(e.request, cl)).catch(() => {}); return r; }).catch(() => caches.match(e.request))); });
