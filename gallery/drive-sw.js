const CHUNK = 4 * 1024 * 1024;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (url.origin !== location.origin || !url.pathname.endsWith("/drive-stream")) return;
  e.respondWith(stream(e.request, url.searchParams));
});

async function stream(request, q) {
  const size = +q.get("s");
  const range = /bytes=(\d*)-(\d*)/.exec(request.headers.get("range") || "");
  const headers = { Authorization: "Bearer " + q.get("t") };
  let start = 0, end = size - 1;
  if (range) {
    if (range[1]) {
      start = +range[1];
      end = Math.min(range[2] ? +range[2] : size - 1, start + CHUNK - 1, size - 1);
    } else {
      start = Math.max(0, size - +range[2]);
    }
    headers.Range = `bytes=${start}-${end}`;
  }
  const res = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(q.get("id"))}?alt=media&supportsAllDrives=true`, { headers, signal: request.signal });
  if (!res.ok) return new Response(null, { status: res.status });
  const out = { "Content-Type": q.get("m"), "Accept-Ranges": "bytes", "Content-Length": String(end - start + 1) };
  if (range) out["Content-Range"] = `bytes ${start}-${end}/${size}`;
  return new Response(res.body, { status: range ? 206 : 200, headers: out });
}
