/* Lets the app open with no signal. You don't need to edit this file. */
const CACHE = 'workout-app-1';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'icon.png']))); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('workout-app-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
const save = async (key, res) => { if (res.ok) (await caches.open(CACHE)).put(key, res.clone()); return res; };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.host === 'www.gstatic.com' && u.pathname.startsWith('/firebasejs/'))
    return e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => save(r, res))));
  if (u.origin !== location.origin) return;
  const key = r.mode === 'navigate' ? './' : r;           // newest version if online, saved copy if not
  const net = fetch(r.url, {cache: 'no-cache'}).then(res => save(key, res));
  const slow = new Promise((_, no) => setTimeout(no, 3500));
  net.catch(() => {});
  e.respondWith(Promise.race([net, slow]).catch(async () => (await caches.match(key)) || net));
});
