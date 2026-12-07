// Service Worker: macht die App installierbar und hält gesehene Pflanzenbilder offline bereit.
const IMG_CACHE = "pflanzen-bilder-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // Bilder: aus dem Cache, sonst laden und merken
  if (url.pathname.includes("/pflanzen-bilder/")) {
    e.respondWith(
      caches.open(IMG_CACHE).then(async (c) => {
        const hit = await c.match(e.request);
        if (hit) return hit;
        const res = await fetch(e.request);
        if (res.ok) c.put(e.request, res.clone());
        return res;
      })
    );
  }
  // alles andere (Seite, Code) immer frisch aus dem Netz, damit Updates sofort ankommen
});
