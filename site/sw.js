// Hält die Seite offline verfügbar und zeigt Mitteilungen. Kurse werden nie zwischengespeichert.
const C = 'luk-1', F = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('luk-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin || /(kurse|puls|markt|bilanz|gruende|erklaerung|fassung)\.json|\/[al]\/[A-Z0-9.-]+\.json|\/t\/[A-Z0-9.-]+\.ics/.test(r.url)) return;
  // Die Seite selbst immer beim Server nachfragen, sonst liefert der Browser bis zu zehn Minuten lang die alte Fassung
  e.respondWith((r.mode === 'navigate' ? fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(r)).then(a => { if (a.ok) { const k = a.clone(); e.waitUntil(caches.open(C).then(c => c.put(r.mode === 'navigate' ? './' : r, k))); } return a; }).catch(() => caches.match(r.mode === 'navigate' ? './' : r).then(a => a || Response.error())));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(w => w.length ? w[0].focus() : self.clients.openWindow('./'))); });
