// Makes the browser check for a newer copy of pages, styles and scripts every
// time, so nobody has to hard refresh after an update. Unchanged files are not
// downloaded again (the server just answers "not modified"). Nothing to run.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.mode !== 'navigate' && !/\.(html|css|js|json)$/i.test(url.pathname)) return;
  e.respondWith(fetch(req, { cache: 'no-cache' }).catch(() => fetch(req)));
});
