const C = "shell-v1", IMG = "img-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  const ours = u.origin === location.origin && u.href.startsWith(self.registration.scope);
  if (e.request.method !== "GET") return;
  // pictures from other places: use the saved copy, download only once
  if (e.request.destination === "image" && !ours && u.protocol === "https:") {
    e.respondWith(caches.open(IMG).then(async c => {
      const hit = await c.match(e.request);
      if (hit) return hit;
      const r = await fetch(e.request);
      if (r.ok || r.type === "opaque") e.waitUntil(c.put(e.request, r.clone()).catch(() => {}));
      return r;
    }));
    return;
  }
  if (!(ours || u.href.startsWith("https://www.gstatic.com/firebasejs/"))) return;
  // show the saved copy at once, refresh it in the background
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(e.request, { ignoreSearch: ours });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
