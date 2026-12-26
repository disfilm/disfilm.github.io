/* Disfilm PWA service worker. Never cache API/authenticated responses. */
const SHELL_CACHE = "disfilm-shell-v1";
const PAGE_THUMB_CACHE = "disfilm-page-thumbnails-v1";
const SHELL_FILES = [
  "./index.html", "./styles.css", "./options.js", "./i18n.js",
  "./app-priorities.js", "./app-defs.js", "./app-taxonomy.subgenres.js",
  "./app-taxonomy.tropes.js", "./app-taxonomy.themes.js", "./app-taxonomy.js",
  "./app-ms.js", "./app-render.js", "./app-2.js", "./user-ui1.js",
  "./user-ui2.js", "./user-ui3.js", "./user-ui4.js", "./diagnostics.js",
  "./data-saver.js", "./manifest.webmanifest", "./assets/source-logos/disfilm.svg",
  "./assets/pwa/disfilm.svg", "./assets/pwa/disfilm-192.png", "./assets/pwa/disfilm-512.png"
];
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    await cache.addAll(SHELL_FILES);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("disfilm-") && ![SHELL_CACHE, PAGE_THUMB_CACHE].includes(key)).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Backend/API endpoints are hosted on a separate origin and are never cached here.

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(SHELL_CACHE);
          cache.put("./index.html", response.clone()).catch(() => {});
        }
        return response;
      } catch {
        return (await caches.match("./index.html")) || new Response("Disfilm çevrimdışı. Daha önce yüklenmiş uygulama kabuğu bulunamadı.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
      }
    })());
    return;
  }

  if (SHELL_FILES.some(path => new URL(path, self.location.href).pathname === url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(SHELL_CACHE);
      const cached = await cache.match(request, { ignoreSearch: true });
      const network = fetch(request).then(response => {
        if (response.ok) cache.put(request, response.clone()).catch(() => {});
        return response;
      }).catch(() => null);
      return cached || await network || new Response("", { status: 504 });
    })());
  }
});
