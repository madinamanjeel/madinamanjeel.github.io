const CACHE = "fam-pics";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

// ছবি ক্যাশে থাকলে সাথে সাথে সেখান থেকে, না থাকলে নেটওয়ার্ক থেকে
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || e.request.destination !== "image") return;
  e.respondWith(caches.open(CACHE)
    .then(c => c.match(e.request.url, { ignoreVary: true }))
    .then(hit => hit || fetch(e.request)));
});

async function update(cache, url) {
  const opt = { referrerPolicy: "no-referrer", cache: "no-cache" };
  try {
    let res;
    try { res = await fetch(url, opt); if (!res.ok) return; } // এরর হলে পুরনো ছবিই থাকবে
    catch (e) { res = await fetch(url, { ...opt, mode: "no-cors" }); } // CORS না দিলে
    await cache.put(url, res);
  } catch (e) {} // অফলাইন হলে পুরনো ছবিই থাকবে
}

self.addEventListener("message", e => {
  const { all, fresh } = e.data || {};
  if (!all) return;
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const req of await cache.keys()) if (!all.includes(req.url)) await cache.delete(req); // বাদ যাওয়া ছবি মুছে ফেলা
    for (let i = 0; i < fresh.length; i += 4) await Promise.all(fresh.slice(i, i + 4).map(u => update(cache, u)));
  })());
});
