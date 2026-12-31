// Newest files when online, saved copies when offline.
const C = "telecom-path", FILES = ["./", "content.js", "icon.svg", "icon.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin) return;
  // One saved copy for each file, whatever version is asked for (content.js?v=...)
  const key = e.request.mode === "navigate" ? "./" : u.origin + u.pathname;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(key, k))); } return r; }).catch(() => caches.open(C).then(c => c.match(key)).then(r => r || Response.error())));
});
