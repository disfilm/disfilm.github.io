/* Disfilm PWA service worker. Never cache API/authenticated responses. */
const SHELL_CACHE = "disfilm-shell-v2";
const PAGE_THUMB_CACHE = "disfilm-page-thumbnails-v1";
const SHELL_FILES = [
  "./index.html", "./styles.css", "./options.js", "./i18n.js",
  "./app-priorities.js", "./app-defs.js", "./app-taxonomy.subgenres.js",
  "./app-taxonomy.tropes.js", "./app-taxonomy.themes.js", "./app-taxonomy.js",
  "./app-ms.js", "./app-render.js", "./app-2.js", "./user-ui1.js",
  "./user-ui2.js", "./user-ui3.js", "./user-ui4.js", "./diagnostics.js",
  "./data-saver.js", "./sw-update.js", "./manifest.webmanifest", "./assets/source-logos/disfilm.svg",
  "./assets/pwa/disfilm.svg", "./assets/pwa/disfilm-192.png", "./assets/pwa/disfilm-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(SHELL_CACHE);
    // Revalidate against the origin while installing a new shell version. The
    // browser HTTP cache may satisfy unchanged assets with a validated 304.
    const requests = SHELL_FILES.map(path => new Request(path, { cache: "no-cache" }));
    await cache.addAll(requests);
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("disfilm-shell-") && key !== SHELL_CACHE).map(key => caches.delete(key)));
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
        const response = await fetch(request, { cache: "no-cache" });
        if (response.ok) {
          const cache = await caches.open(SHELL_CACHE);
          await cache.put("./index.html", response.clone());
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
      try {
        // Network-first with HTTP revalidation prevents a stale Cache API entry
        // or a long-lived HTTP cache entry from masking a deployed release.
        const response = await fetch(request, { cache: "no-cache" });
        if (response.ok) await cache.put(request, response.clone());
        return response;
      } catch {
        // Ignore query strings only for the offline fallback; never prefer this
        // possibly older copy while a network response is available.
        return (await cache.match(request)) || (await cache.match(request, { ignoreSearch: true })) || new Response("", { status: 504 });
      }
    })());
  }
});
