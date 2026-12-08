const CACHE_NAME = 'hoshizaki-enterprise-portal-v2000';
const CORE_ASSETS = [
  './',
  './index.html',
  './admin.html',
  './manifest.json',
  './hzk_v2000_portal_shell.js',
  './hzk_enterprise_modules.js',
  './hzk_sales_crm_quotation_addon.js',
  './hzk_v1195_sales_mkt_omni_suite.js',
  './hzk_v1196_smart_bi_voice_studio.js',
  './hzk_v1198_unified_sn360_ui_customizer.js',
  './hzk_v1199_360_interactive_spec_viewer.js',
  './hzk_v1200_marketing_summary_hub.js',
  './parts_catalog.json',
  './serial_db.json',
  './quotation_archive.json',
  './live_stock_snapshot_y2026.json',
  './sales_crm_master_db_y2026.json',
  './marketing_fy2026_summary.json',
  './penguin-tech-bg.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        CORE_ASSETS.map((url) => cache.add(url).catch(() => null))
      );
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.includes('script.google.com') || url.hostname.includes('googleapis.com')) {
    return;
  }
  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
