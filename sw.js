const CACHE = "sea-f64-item2";
// vocabulary photos: kept out of CORE, cached on first view (cache-first) and kept across CACHE bumps
const IMG_CACHE = "sea-images";
const CORE = ["./", "./index.html", "./academy.html", "./about.html", "./academy.css", "./app/core.js", "./app/pictures.js", "./app/lessons.js", "./app/lessons-real.js", "./app/real-lessons-apply.js", "./app/learn.js", "./app/speaking.js", "./app/academies.js", "./app/extras.js", "./app/init.js", "./app/home-legacy.js", "./app/placement.js", "./app/design.js", "./app/daily-life.js", "./app/icons.js", "./app/watch.js", "./app/tap-word.js", "./dictionary-client.js", "./academy-ui.js", "./app/esl-map.js", "./citizenship.js", "./baro-ai.js", "./baro-ai.html", "./data/civics-2025.json", "./data/civics-2008.json", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== IMG_CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
  // picture files under /images/ (not the registry JSON, which stays network-first so a new batch shows up)
  if (/\/images\/.+\.(webp|jpe?g|png|avif)$/i.test(new URL(req.url).pathname)) {
    e.respondWith((async () => {
      const cache = await caches.open(IMG_CACHE);
      const hit = await cache.match(req);
      if (hit) return hit;
      try {
        const response = await fetch(req);
        if (response.ok) await cache.put(req, response.clone());
        return response;
      } catch {
        return Response.error();
      }
    })());
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(req, { cache: 'no-cache' });
      if (response.ok) {
        await cache.put(req, response.clone());
        return response;
      }
      return (await cache.match(req)) || response;
    } catch {
      return (await cache.match(req)) || Response.error();
    }
  })());
});
