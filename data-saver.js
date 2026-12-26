/* Disfilm cross-browser data saver and PWA registration. */
(function () {
  "use strict";
  const STORAGE_KEY = "disfilm.dataSaver.mode.v1";
  const STATS_KEY = "disfilm.dataSaver.stats.v1";
  const descriptions = {
    off: "Normal görsel yükleme davranışı. API ve kullanıcı verileri çevrimdışı önbelleğe alınmaz.",
    balanced: "Film afişleri küçük WebP önizlemeler olarak yüklenir. Büyük arka plan görselleri otomatik indirilmez; önizlemeler bu cihazda önbelleğe alınır.",
    max: "Afişler ve arka plan görselleri otomatik indirilmez. Metin ve film bilgileri kullanılmaya devam eder; görseller için Normal veya Tasarruf moduna geçebilirsiniz."
  };
  let mode = "off";
  try { const saved = localStorage.getItem(STORAGE_KEY); if (Object.prototype.hasOwnProperty.call(descriptions, saved)) mode = saved; } catch {}
  const state = { mode, get stats() { return readStats(); }, setMode };
  window.DisfilmDataSaver = state;

  function readStats() {
    try { return JSON.parse(localStorage.getItem(STATS_KEY) || '{"hits":0,"bytes":0}'); }
    catch { return { hits: 0, bytes: 0 }; }
  }
  function writeStats(stats) { try { localStorage.setItem(STATS_KEY, JSON.stringify(stats)); } catch {} }
  function formatBytes(value) {
    const n = Math.max(0, Number(value) || 0);
    if (n < 1024) return `${Math.round(n)} B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
    return `${(n / (1024 * 1024)).toFixed(2)} MB`;
  }
  function updateStats() {
    const target = document.getElementById("dataSaverStats");
    if (!target) return;
    const stats = readStats();
    target.textContent = stats.hits
      ? `Bu cihazdaki görsel önbelleği: ${stats.hits} tekrar kullanım · yaklaşık ${formatBytes(stats.bytes)} yeniden indirme önlendi.`
      : "Görsel önbelleği henüz tekrar kullanılmadı.";
  }
  const THUMB_CACHE = "disfilm-page-thumbnails-v1";
  const MAX_THUMBNAILS = 100;
  const pendingImages = new WeakSet();
  let observedImages = new WeakSet();
  let imageObserver = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) { imageObserver.unobserve(entry.target); loadThumbnail(entry.target); }
  }, { rootMargin: "160px 0px" }) : null;
  function queueThumbnail(img) {
    if (!img?.dataset?.disfilmThumb || mode === "max") return;
    if (img.classList.contains("film-backdrop") && mode !== "off") return;
    if (!imageObserver) { loadThumbnail(img); return; }
    if (observedImages.has(img)) return;
    observedImages.add(img); imageObserver.observe(img);
  }
  async function loadThumbnail(img) {
    const url = img?.dataset?.disfilmThumb;
    if (!url || pendingImages.has(img) || mode === "max") return;
    const isBackdrop = img.classList.contains("film-backdrop");
    if (isBackdrop && mode !== "off") return;
    pendingImages.add(img);
    try {
      // Opera Mini and older browsers keep their native image path when Cache Storage is absent.
      if (!("caches" in window) || typeof fetch !== "function" || typeof URL.createObjectURL !== "function") {
        img.src = url;
        return;
      }
      let cache = null;
      try { cache = await caches.open(THUMB_CACHE); } catch {}
      let response = cache ? await cache.match(url) : null;
      const fromCache = Boolean(response);
      if (!response) {
        response = await fetch(url, { method: "GET", mode: "cors", credentials: "omit" });
        const type = response.headers.get("content-type") || "";
        if (!response.ok || !type.startsWith("image/")) { img.src = url; return; }
        if (cache) {
          try {
            await cache.put(url, response.clone());
            const keys = await cache.keys();
            if (keys.length > MAX_THUMBNAILS) await Promise.all(keys.slice(0, keys.length - MAX_THUMBNAILS).map(key => cache.delete(key)));
          } catch {}
        }
      }
      const blob = await response.blob();
      if (!blob.size || !img.isConnected || mode === "max" || (isBackdrop && mode !== "off")) return;
      const objectUrl = URL.createObjectURL(blob);
      if (img.dataset.disfilmBlobUrl) URL.revokeObjectURL(img.dataset.disfilmBlobUrl);
      img.dataset.disfilmBlobUrl = objectUrl;
      img.src = objectUrl;
      if (fromCache) {
        const stats = readStats(); stats.hits += 1; stats.bytes += blob.size;
        writeStats(stats); updateStats();
      }
    } catch {
      // Preserve the browser's native image request if Cache Storage/CORS is unavailable.
      if (img.isConnected && mode !== "max" && (!isBackdrop || mode === "off")) img.src = url;
    } finally { pendingImages.delete(img); }
  }
  function scanThumbnails(root = document) {
    if (root.matches?.("img[data-disfilm-thumb]")) queueThumbnail(root);
    root.querySelectorAll?.("img[data-disfilm-thumb]").forEach(queueThumbnail);
  }
  function applyMode() {
    document.documentElement.dataset.disfilmDataSaver = mode;
    const desc = document.getElementById("dataSaverDescription");
    if (desc) desc.textContent = descriptions[mode];
    document.querySelectorAll('input[name="disfilm-data-saver"]').forEach(input => { input.checked = input.value === mode; });
    imageObserver?.disconnect(); observedImages = new WeakSet();
    scanThumbnails();
    updateStats();
  }
  function setMode(next) {
    if (!Object.prototype.hasOwnProperty.call(descriptions, next)) return;
    mode = next;
    state.mode = next;
    try { localStorage.setItem(STORAGE_KEY, mode); } catch {}
    applyMode();
    window.dispatchEvent(new CustomEvent("disfilm:data-saver-change", { detail: { mode } }));
  }

  function initControls() {
    document.querySelectorAll('input[name="disfilm-data-saver"]').forEach(input => input.addEventListener("change", () => setMode(input.value)));
    const details = document.getElementById("dataSaverControl");
    document.addEventListener("click", event => {
      if (details?.open && !details.contains(event.target)) details.open = false;
    });
    applyMode();
    updateStats();
  }

  if ("MutationObserver" in window && document.body) {
    const observer = new MutationObserver(records => {
      for (const record of records) for (const node of record.addedNodes) if (node.nodeType === 1) scanThumbnails(node);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
  window.addEventListener("pagehide", () => {
    document.querySelectorAll("[data-disfilm-blob-url]").forEach(img => URL.revokeObjectURL(img.dataset.disfilmBlobUrl));
  });

  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {}), { once: true });
    navigator.serviceWorker.addEventListener("message", event => {
      if (event.data?.type !== "DISFILM_THUMB_CACHE_HIT") return;
      const stats = readStats(); stats.hits += 1; stats.bytes += Number(event.data.bytes) || 0;
      writeStats(stats); updateStats();
    });
  }

  let installPrompt = null;
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault(); installPrompt = event;
    const button = document.getElementById("dataSaverInstall"); if (button) button.hidden = false;
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null; const button = document.getElementById("dataSaverInstall"); if (button) button.hidden = true;
  });
  document.addEventListener("click", async event => {
    const button = event.target.closest?.("#dataSaverInstall");
    if (!button || !installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice.catch(() => null);
    installPrompt = null; button.hidden = true;
  });

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initControls, { once: true });
  else initControls();
})();
