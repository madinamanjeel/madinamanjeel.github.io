const C = "shell-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
// show the saved copy at once, refresh it in the background
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  const ours = u.origin === location.origin && u.href.startsWith(self.registration.scope);
  if (e.request.method !== "GET" || !(ours || u.href.startsWith("https://www.gstatic.com/firebasejs/"))) return;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: ours });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
