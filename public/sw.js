self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

// (Optional but recommended) simple offline-first cache:
const CACHE = "aps-cache-v1";
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      try {
        const res = await fetch(event.request);
        if (res.ok && res.type === "basic")
          cache.put(event.request, res.clone());
        return res;
      } catch {
        return cache.match(event.request);
      }
    })
  );
});
