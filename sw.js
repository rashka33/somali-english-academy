const CACHE = "sea-f58-robotfix";
const CORE = ["./", "./index.html", "./academy.html", "./about.html", "./academy.css", "./app/core.js", "./app/lessons.js", "./app/learn.js", "./app/speaking.js", "./app/academies.js", "./app/extras.js", "./app/init.js", "./app/home-legacy.js", "./app/placement.js", "./app/design.js", "./app/daily-life.js", "./app/icons.js", "./app/watch.js", "./app/tap-word.js", "./dictionary-client.js", "./academy-ui.js", "./citizenship.js", "./baro-ai.js", "./baro-ai.html", "./games.js", "./world.js", "./data/civics-2025.json", "./data/civics-2008.json", "./tutor.js", "./tutor-config.js", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;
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
