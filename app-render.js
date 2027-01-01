// app-render.js — Faz F: poster palette strip kaldırıldı (analiz arka planda devam eder)
// ✅ FAZ H: formatFamilyContent — propaganda details + freeText gösterimi.
function bringOverlayToFront(modal) {
  if (!modal || typeof document === "undefined") return;
  const selector = ".imdb-person-modal, .imdb-vote-modal, .modal-overlay, .lightbox";
  let maxZ = 999;
  for (const item of document.querySelectorAll(selector)) {
    if (item === modal) continue;
    const style = getComputedStyle(item);
    if (style.display === "none" || style.visibility === "hidden" || item.hidden) continue;
    const value = Number.parseInt(style.zIndex, 10);
    if (Number.isFinite(value)) maxZ = Math.max(maxZ, value);
  }
  modal.style.zIndex = String(maxZ + 1);
  // Re-appending an already topmost modal on every pointerdown resets its
  // scroll position on mobile WebViews. Move it only when it is not topmost.
  if (modal.parentElement === document.body && modal !== document.body.lastElementChild) document.body.appendChild(modal);
}
if (typeof document !== "undefined") {
  document.addEventListener("pointerdown", event => {
    const modal = event.target?.closest?.(".imdb-person-modal, .imdb-vote-modal, .modal-overlay, .lightbox");
    if (modal) bringOverlayToFront(modal);
  }, true);
}
const GALLERY_SOURCE_LABELS = { crawlora: "IMDb / Crawlora", tmdb: "TMDB", kinopoisk: "Kinopoisk", commons: "Wikimedia Commons", wikidata: "Wikidata", artwork: "Diğer görseller", internet: "İnternet", tavily: "İnternet", europeana: "Europeana" };
const GALLERY_SOURCE_ORDER = ["crawlora", "tmdb", "kinopoisk", "commons", "wikidata", "artwork", "internet"];
const GALLERY_CATEGORY_ORDER = ["still_frame", "behind_the_scenes", "event", "publicity", "poster", "product", "production_art", "unknown"];
const GALLERY_SOURCE_CATEGORIES = { crawlora: GALLERY_CATEGORY_ORDER, tmdb: ["still_frame", "poster", "unknown"], kinopoisk: ["still_frame"], commons: ["still_frame"], wikidata: ["still_frame"], artwork: ["poster", "unknown"], internet: ["still_frame"] };
const GALLERY_CATEGORY_LABELS = { still_frame: "Sahne", behind_the_scenes: "Sahne Arkası", event: "Etkinlik", publicity: "Tanıtım", poster: "Poster", product: "Ürün", production_art: "Yapım", unknown: "Diğer" };

const familyGuideSourceCache = new Map();
function familyGuideMovieKey(movie) {
  const id = String(movie?.imdbID || movie?.imdb_id || movie?.id || movie?.tmdb_id || movie?.tmdbId || "").trim();
  return id ? id.toLowerCase() : `${String(movie?.title || movie?.original_title || "").trim().toLocaleLowerCase("tr-TR")}::${String(movie?.year || movie?.release_date || "").slice(0, 4)}`;
}
function clearFamilyGuideSourceCache(movie) {
  const prefix = `${familyGuideMovieKey(movie)}::`;
  for (const key of familyGuideSourceCache.keys()) if (key.startsWith(prefix)) familyGuideSourceCache.delete(key);
}
window.__clearDisfilmFamilyGuideSourceCache = clearFamilyGuideSourceCache;
function getStoredFamilyGuideSourceHtml(source, movie) {
  const marker = movie?._family_guide_sources?.[source];
  const hasLegacyData = source === "ai" ? movie?.family_content != null
    : source === "imdb" ? movie?.imdb_parents_guide != null
    : source === "doesthedogdie" ? movie?.doesthedogdie_info != null
    : false;
  if (marker?.status !== "complete" && (marker || !hasLegacyData)) return null;
  if (source === "ai") return formatFamilyContent(movie?.family_content, movie?.adult) || `<p>Yapay zeka değerlendirmesi bu film için görüntülenebilir içerik döndürmedi.</p>`;
  if (source === "imdb") return formatIMDbFamilyGuide(movie?.imdb_parents_guide?.data || movie?.imdb_parents_guide || {}) || `<p>IMDb bu film için görüntülenebilir ebeveyn rehberi verisi döndürmedi.</p>`;
  if (source === "doesthedogdie") return formatDoesTheDogDie(movie?.doesthedogdie_info, movie?.id) || `<p>DoesTheDogDie bu film için görüntülenebilir konu bildirimi döndürmedi.</p>`;
  return null;
}
let imdbGuideTranslationCounter = 0;
const galleryBrowserPageCache = new Map();
const galleryThumbnailDataCache = new Map();
const galleryThumbnailLoadPromises = new WeakMap();
const gallerySimilarityHashes = new Map();
const galleryAnalysisRequests = new Set();
const galleryHistorySessions = window.__disfilmGalleryHistorySessions || (window.__disfilmGalleryHistorySessions = new Map());
function readGalleryHashMarker() {
  const raw = String(location.hash || "").slice(1);
  const encoded = raw.split("&").find(part => part.startsWith("__disfilmGallery="))?.slice("__disfilmGallery=".length);
  if (!encoded) return null;
  try {
    const value = decodeURIComponent(encoded);
    const splitAt = value.lastIndexOf(":");
    if (splitAt < 1) return null;
    const index = Number(value.slice(splitAt + 1));
    return Number.isInteger(index) ? { id: value.slice(0, splitAt), index } : null;
  } catch { return null; }
}
function routeGalleryHistory(state) {
  const hashMarker = readGalleryHashMarker();
  const hashSession = hashMarker && galleryHistorySessions.get(hashMarker.id);
  const marker = hashSession?.mode === "hash" ? hashMarker : (state?.__disfilmGallery || hashMarker);
  const activeSession = marker && galleryHistorySessions.get(marker.id);
  for (const [id, session] of galleryHistorySessions) if (id !== marker?.id) session.closeIfOpen();
  if (activeSession && Number.isInteger(marker.index)) activeSession.restore(marker.index);
}
if (!window.__disfilmGalleryHistoryRouterBound) {
  window.__disfilmGalleryHistoryRouterBound = true;
  window.addEventListener("popstate", event => routeGalleryHistory(event.state));
  window.addEventListener("hashchange", () => routeGalleryHistory(history.state));
}
function galleryIdentityKey(identity, isPerson) {
  return `${isPerson ? "person" : "movie"}:${identity.imdbId || identity.tmdbId || identity.title}`.toLowerCase();
}
function galleryNormalizedUrl(value) {
  let key = String(value || "").trim();
  if (!key) return "";
  try { const parsed = new URL(key); parsed.search = ""; parsed.hash = ""; key = parsed.toString().replace(/\/$/, "").toLowerCase(); } catch { key = key.split(/[?#]/)[0].replace(/\/$/, "").toLowerCase(); }
  return key;
}
async function galleryPerceptualHash(dataUrl) {
  const image = new Image();
  image.src = dataUrl;
  await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = () => reject(new Error("Görsel benzerlik analizi için küçük resim okunamadı.")); });
  const size = 32;
  const canvas = document.createElement("canvas"); canvas.width = size; canvas.height = size;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Görsel hash bağlamı oluşturulamadı.");
  context.drawImage(image, 0, 0, size, size);
  const pixels = context.getImageData(0, 0, size, size).data;
  const gray = new Float64Array(size * size);
  for (let i = 0, p = 0; i < pixels.length; i += 4, p++) gray[p] = (pixels[i] * 299 + pixels[i + 1] * 587 + pixels[i + 2] * 114) / 1000;
  const cosX = Array.from({ length: 8 }, (_, u) => Array.from({ length: size }, (_, x) => Math.cos(((2 * x + 1) * u * Math.PI) / (2 * size))));
  const cosY = Array.from({ length: 8 }, (_, v) => Array.from({ length: size }, (_, y) => Math.cos(((2 * y + 1) * v * Math.PI) / (2 * size))));
  const coefficients = [];
  for (let v = 0; v < 8; v++) for (let u = 0; u < 8; u++) {
    let sum = 0;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) sum += gray[y * size + x] * cosX[u][x] * cosY[v][y];
    coefficients.push(sum * (u === 0 ? 1 / Math.SQRT2 : 1) * (v === 0 ? 1 / Math.SQRT2 : 1));
  }
  const sorted = coefficients.slice(1).sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)];
  return coefficients.map((value, index) => index === 0 ? "0" : value >= median ? "1" : "0").join("");
}
function galleryHashDistance(a, b) {
  if (!a || !b || a.length !== b.length) return 64;
  let distance = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) distance++;
  return distance;
}
async function isSimilarGalleryImage(dataUrl, identityKey) {
  try {
    const hash = await galleryPerceptualHash(dataUrl);
    if (!hash) return true;
    const hashes = gallerySimilarityHashes.get(identityKey) || [];
    if (hashes.some(existing => galleryHashDistance(hash, existing) <= 8)) return true;
    hashes.push(hash);
    if (hashes.length > 500) hashes.shift();
    gallerySimilarityHashes.set(identityKey, hashes);
    if (gallerySimilarityHashes.size > 40) gallerySimilarityHashes.delete(gallerySimilarityHashes.keys().next().value);
  } catch (error) { console.warn("[gallery-similarity] görsel güvenle sınıflandırılamadı; gösterilmeyecek:", error); return true; }
  return false;
}
function updateGalleryStepCount(modal) {
  const grid = modal?.querySelector("[data-gallery-step-grid]");
  const status = modal?.querySelector(".gallery-step-status");
  if (!grid || !status) return;
  const count = grid.querySelectorAll(".gallery-item").length;
  status.textContent = count ? `${count} görsel gösteriliyor` : "Benzer görseller elendi; gösterilecek farklı görsel kalmadı.";
}
async function loadGalleryThumbnail(image, identityKey) {
  if (!image?.dataset.thumbUrl) return false;
  if (image.dataset.fullSrc) return true;
  const pending = galleryThumbnailLoadPromises.get(image);
  if (pending) return pending;
  image.dataset.thumbLoading = "1";
  const loadPromise = (async () => {
    try {
      let dataUrl = galleryThumbnailDataCache.get(image.dataset.thumbUrl);
      if (!dataUrl) {
        const response = await fetch(image.dataset.thumbUrl, { credentials: "include", cache: "no-store" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const type = (response.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
        const length = Number(response.headers.get("content-length") || 0);
        if (type !== "image/webp" || response.headers.get("x-image-verified") !== "1" || length > 30720) throw new Error("WebP önizleme doğrulaması başarısız.");
        const blob = await response.blob();
        if (blob.size > 30720 || (blob.type && !blob.type.includes("webp"))) throw new Error("Önizleme boyutu sınırı aşıldı.");
        dataUrl = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result || "")); reader.onerror = () => reject(new Error("Önizleme okunamadı.")); reader.readAsDataURL(blob); });
        galleryThumbnailDataCache.set(image.dataset.thumbUrl, dataUrl);
        if (galleryThumbnailDataCache.size > 600) galleryThumbnailDataCache.delete(galleryThumbnailDataCache.keys().next().value);
      }
      if (await isSimilarGalleryImage(dataUrl, identityKey)) {
        const modal = image.closest(".gallery-step-modal");
        image.closest(".gallery-item")?.remove();
        updateGalleryStepCount(modal);
        return false;
      }
      image.src = dataUrl;
      image.dataset.fullSrc = dataUrl;
      image.dataset.verifiedBytes = "cached";
      return true;
    } catch (error) {
      const modal = image.closest(".gallery-step-modal");
      image.closest(".gallery-item")?.remove();
      updateGalleryStepCount(modal);
      console.warn("[gallery-thumbnail-rejected]", error);
      return false;
    } finally {
      delete image.dataset.thumbLoading;
      galleryThumbnailLoadPromises.delete(image);
    }
  })();
  galleryThumbnailLoadPromises.set(image, loadPromise);
  return loadPromise;
}
function observeGalleryModalImages(grid, identityKey) {
  const images = [...grid.querySelectorAll("img[data-thumb-url]:not([data-thumb-loading])")];
  if (typeof IntersectionObserver !== "undefined") {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) { observer.unobserve(entry.target); loadGalleryThumbnail(entry.target, identityKey); }
    }, { root: grid, rootMargin: "120px", threshold: 0.01 });
    images.forEach(image => observer.observe(image));
  } else images.forEach(image => loadGalleryThumbnail(image, identityKey));
}
function galleryModal(title, bodyHtml, id) {
  const modal = document.createElement("div"); modal.id = id; modal.className = "lightbox gallery-step-modal";
  modal.innerHTML = `<div class="source-info-modal gallery-step-panel"><div class="source-info-header"><button type="button" class="gallery-step-back" data-gallery-step-back aria-label="Önceki pencere" disabled>‹</button><button type="button" class="gallery-step-forward" data-gallery-step-forward aria-label="Sonraki pencere" disabled>›</button><strong data-gallery-step-title>${esc(title)}</strong><button type="button" class="lightbox-close" aria-label="Kapat">✕</button></div><div class="gallery-step-body">${bodyHtml}</div></div>`;
  document.body.appendChild(modal); modal.classList.add("open"); bringOverlayToFront(modal); return modal;
}
function gallerySourceAvailable(source, identity, isPerson) {
  if (source === "crawlora") return isPerson ? /^nm\d{5,12}$/i.test(identity.imdbId) : /^tt\d{5,12}$/i.test(identity.imdbId);
  if (source === "tmdb") return /^\d+$/.test(identity.tmdbId);
  if (source === "kinopoisk") return !isPerson && Boolean(identity.kinopoiskId);
  if (source === "commons" || source === "wikidata") return !isPerson && /^tt\d{5,12}$/i.test(identity.imdbId);
  if (source === "artwork") return !isPerson && /^\d+$/.test(identity.tmdbId);
  if (source === "internet") return !isPerson && Boolean(identity.title);
  return false;
}
function galleryImageThumbUrl(item, identity, source, page) {
  const path = item.thumbnailPath || `/image/thumbnail?src=${encodeURIComponent(item.url || "")}`;
  const join = path.includes("?") ? "&" : "?";
  return `${API_BASE}${path}${join}movie_id=${encodeURIComponent(identity.tmdbId || identity.imdbId)}&gallery_source=${encodeURIComponent(source)}&gallery_page=${encodeURIComponent(page)}`;
}
async function openGalleryBrowser(identityInput, title = "Görseller", isPerson = false, referenceElement = null) {
  const identity = { tmdbId: String(identityInput?.tmdbId || ""), imdbId: String(identityInput?.imdbId || ""), kinopoiskId: String(identityInput?.kinopoiskId || ""), title: String(identityInput?.title || title || "") };
  const identityKey = galleryIdentityKey(identity, isPerson);
  const sources = GALLERY_SOURCE_ORDER.filter(source => gallerySourceAvailable(source, identity, isPerson));
  const sourceBody = sources.length ? `<div class="gallery-source-choice-list">${sources.map(source => `<button type="button" data-gallery-step-source="${source}">${esc(GALLERY_SOURCE_LABELS[source] || source)} <span>›</span></button>`).join("")}</div>` : `<p class="detail-empty">Bu kart için desteklenen görsel kaynağı kimliği bulunamadı.</p>`;
  const modalId = `galleryBrowser-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
  const dedupeKey = `${identityKey}:${modalId}`;
  const modal = galleryModal(`${title} · Görseller`, sourceBody, modalId);
  modal.classList.add("gallery-host", isPerson ? "gallery-step-person" : "gallery-step-film");
  const referenceNode = referenceElement?.closest?.(".film-card, .imdb-person-card") || referenceElement;
  const panel = modal.querySelector(".gallery-step-panel");
  const updatePanelWidth = () => {
    if (!modal.isConnected) return;
    const referenceWidth = Number(referenceNode?.getBoundingClientRect?.().width || 0);
    const viewportWidth = Number(window.visualViewport?.width || document.documentElement.clientWidth || window.innerWidth || 0);
    const targetWidth = Math.max(1, Math.floor(Math.min(referenceWidth > 2 ? referenceWidth - 2 : viewportWidth - 2, viewportWidth - 2)));
    if (panel) panel.style.setProperty("--gallery-step-width", `${targetWidth}px`);
  };
  updatePanelWidth();
  window.addEventListener("resize", updatePanelWidth, { passive: true });
  window.visualViewport?.addEventListener?.("resize", updatePanelWidth, { passive: true });
  const body = modal.querySelector(".gallery-step-body");
  const titleNode = modal.querySelector("[data-gallery-step-title]");
  const backButton = modal.querySelector("[data-gallery-step-back]");
  const forwardButton = modal.querySelector("[data-gallery-step-forward]");
  const states = [{ screen: "sources", title: `${title} · Görseller`, html: sourceBody }];
  let currentIndex = 0;
  let closed = false;
  const historyKey = "__disfilmGallery";
  let historyMode = "pushState";
  const markerFromHash = () => {
    const raw = String(location.hash || "").slice(1);
    const encoded = raw.split("&").find(part => part.startsWith(`${historyKey}=`))?.slice(historyKey.length + 1);
    if (!encoded) return null;
    try {
      const value = decodeURIComponent(encoded);
      const splitAt = value.lastIndexOf(":");
      if (splitAt < 1) return null;
      const index = Number(value.slice(splitAt + 1));
      return Number.isInteger(index) ? { id: value.slice(0, splitAt), index } : null;
    } catch { return null; }
  };
  const currentHistoryMarker = state => historyMode === "hash" ? (markerFromHash() || state?.[historyKey]) : (state?.[historyKey] || markerFromHash());
  const writeHashHistory = index => {
    const parts = String(location.hash || "").slice(1).split("&").filter(part => part && !part.startsWith(`${historyKey}=`));
    parts.push(`${historyKey}=${encodeURIComponent(`${modalId}:${index}`)}`);
    const nextHash = `#${parts.join("&")}`;
    if (location.hash !== nextHash) location.hash = nextHash;
    return true;
  };
  const writeHistory = index => {
    if (historyMode === "hash") {
      try { return writeHashHistory(index); }
      catch (error) {
        historyMode = "none";
        console.warn("[gallery-history] URL geçmişi yedeği kullanılamadı; pencere içi gezinme etkin.", error);
        return false;
      }
    }
    const next = { ...(history.state && typeof history.state === "object" ? history.state : {}), [historyKey]: { id: modalId, index } };
    try {
      history.pushState(next, "", location.href);
      return true;
    } catch (error) {
      historyMode = "hash";
      console.warn("[gallery-history] pushState kullanılamadı; yerel URL geçmişi yedeğine geçiliyor.", error);
      try { return writeHashHistory(index); }
      catch (fallbackError) {
        historyMode = "none";
        console.warn("[gallery-history] Tarayıcı geçmişi yedeği de kullanılamadı; yalnızca pencere içi gezinme etkin.", fallbackError);
        return false;
      }
    }
  };
  const updateNavigation = () => {
    backButton.disabled = currentIndex <= 0;
    forwardButton.disabled = currentIndex >= states.length - 1;
  };
  const closeModal = () => {
    if (closed) return;
    closed = true;
    modal.remove();
  };
  const closeThroughHistory = () => {
    const marker = currentHistoryMarker(history.state);
    if (historyMode !== "none" && marker?.id === modalId) history.go(-(currentIndex + 1));
    else closeModal();
  };
  const renderState = async index => {
    if (index < 0 || index >= states.length) return;
    currentIndex = index;
    const state = states[index];
    titleNode.textContent = state.title;
    body.innerHTML = state.html;
    updateNavigation();
    if (state.screen === "images") {
      const grid = body.querySelector("[data-gallery-step-grid]");
      if (grid && state.loaded) {
        renderImageRows(grid, state.items || [], state.source, state.page);
        const status = body.querySelector(".gallery-step-status");
        const more = body.querySelector("[data-gallery-step-more]");
        if (status) status.textContent = state.items?.length ? `${state.items.length} görsel gösteriliyor` : "Bu kategoride görsel bulunamadı.";
        if (more) more.hidden = !state.hasMore;
      }
      if (!state.loaded && !state.loading) await fetchImagePage(state, 1);
    }
  };
  const pushState = state => {
    states.splice(currentIndex + 1);
    states.push(state);
    writeHistory(states.length - 1);
    renderState(states.length - 1);
  };
  const renderImageRows = (grid, rows, source, page) => {
    const html = rows.map(item => {
      const thumb = galleryImageThumbUrl(item, identity, source, item._galleryPage || page);
      return `<div class="gallery-item"><img src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" alt="${esc(item.title || "")}" title="${esc(item.title || GALLERY_SOURCE_LABELS[source] || source)}" loading="lazy" referrerpolicy="no-referrer" data-source="${esc(item.source || source)}" data-thumb-url="${esc(thumb)}"><span class="gallery-source">${esc((GALLERY_SOURCE_LABELS[source] || source).slice(0,2))}</span></div>`;
    }).join("");
    grid.innerHTML = html || `<div class="gallery-empty">Bu kategoride görsel bulunamadı.</div>`;
    observeGalleryModalImages(grid, dedupeKey);
  };
  const fetchImagePage = async (state, page) => {
    const cacheKey = `${identityKey}|${state.source}|${state.category}|${page}`;
    const cache = galleryBrowserPageCache.get(cacheKey);
    state.loading = true;
    const status = body.querySelector(".gallery-step-status");
    const grid = body.querySelector("[data-gallery-step-grid]");
    const more = body.querySelector("[data-gallery-step-more]");
    try {
      let payload = cache;
      if (!payload) {
        const params = new URLSearchParams({ id: identity.tmdbId, imdb_id: identity.imdbId, person_id: isPerson ? identity.imdbId : "", tmdb_id: isPerson ? identity.tmdbId : "", kind: isPerson ? "person" : "title", title: identity.title, original_title: identity.title, kinopoisk_id: identity.kinopoiskId, source: state.source, type: state.category, page: String(page), limit: "50" });
        const response = await fetch(`${API_BASE}/gallery/source?${params}`, { credentials: "include", cache: "no-store" });
        payload = await response.json();
        if (!response.ok || !payload.ok) throw new Error(payload.error || `Görsel kaynağı HTTP ${response.status}`);
        galleryBrowserPageCache.set(cacheKey, payload);
        if (galleryBrowserPageCache.size > 250) galleryBrowserPageCache.delete(galleryBrowserPageCache.keys().next().value);
      }
      const seen = new Set((state.items || []).map(item => galleryNormalizedUrl(item.url)));
      const incoming = Array.isArray(payload.images) ? payload.images : [];
      const uniqueRows = incoming.filter(item => { const key = galleryNormalizedUrl(item.url); if (!key || seen.has(key)) return false; seen.add(key); return true; });
      const taggedRows = uniqueRows.map(item => ({ ...item, _galleryPage: page }));
      state.items = page === 1 ? taggedRows : [...(state.items || []), ...taggedRows];
      state.page = page; state.hasMore = payload.paging?.hasMore === true; state.loaded = true;
      if (!isPerson && page === 1 && state.category === "still_frame" && (payload.analysisEligible === true || payload.analysisFallbackEligible === true)) {
        const analysisKey = `${identityKey}:${state.source}`;
        if (!galleryAnalysisRequests.has(analysisKey)) {
          galleryAnalysisRequests.add(analysisKey);
          const analysisPath = payload.analysisEligible === true ? "/visual/analyze" : "/visual/analyze-fallback";
          fetch(`${API_BASE}${analysisPath}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ movieId: identity.tmdbId }) })
            .then(async response => { const result = await response.json(); if (!response.ok) throw new Error(result.error || `Analiz HTTP ${response.status}`); })
            .catch(error => { galleryAnalysisRequests.delete(analysisKey); console.warn("[visual-analysis]", error); });
        }
      }
      const activeState = states[currentIndex] === state && !closed;
      const activeGrid = activeState ? body.querySelector("[data-gallery-step-grid]") : null;
      const activeStatus = activeState ? body.querySelector(".gallery-step-status") : null;
      const activeMore = activeState ? body.querySelector("[data-gallery-step-more]") : null;
      if (activeGrid) renderImageRows(activeGrid, state.items, state.source, page);
      if (activeStatus) activeStatus.textContent = state.items.length ? `${state.items.length} görsel gösteriliyor${payload.paging?.total ? ` · Toplam: ${payload.paging.total}` : ""}` : "Bu kategoride görsel bulunamadı.";
      if (activeMore) activeMore.hidden = !state.hasMore;
    } catch (error) {
      if (status?.isConnected) status.textContent = `Görseller alınamadı: ${error.message || error}`;
    } finally { state.loading = false; }
  };
  modal.addEventListener("click", async event => {
    const galleryImage = event.target.closest?.("[data-gallery-step-grid] img[data-thumb-url]");
    if (galleryImage) {
      event.preventDefault();
      event.stopPropagation();
      const loaded = await loadGalleryThumbnail(galleryImage, dedupeKey);
      if (!loaded || !galleryImage.isConnected || !galleryImage.dataset.fullSrc) return;
      const grid = galleryImage.closest("[data-gallery-step-grid]");
      const images = [...(grid?.querySelectorAll("img[data-thumb-url][data-full-src]") || [])];
      const items = images.map(image => ({ src: image.dataset.fullSrc, alt: image.alt || "" }));
      const index = images.indexOf(galleryImage);
      if (items.length && index >= 0) ensureLightbox().open(items, index);
      return;
    }
    if (event.target === modal) { closeThroughHistory(); return; }
    if (event.target.closest(".lightbox-close")) { closeThroughHistory(); return; }
    if (event.target.closest("[data-gallery-step-back]")) {
      if (currentIndex > 0) {
        if (historyMode !== "none") history.back();
        else renderState(currentIndex - 1);
      } else closeThroughHistory();
      return;
    }
    if (event.target.closest("[data-gallery-step-forward]")) {
      if (currentIndex < states.length - 1) {
        if (historyMode !== "none") history.forward();
        else renderState(currentIndex + 1);
      }
      return;
    }
    const sourceButton = event.target.closest("[data-gallery-step-source]");
    if (sourceButton) {
      const source = sourceButton.dataset.galleryStepSource;
      const categories = (GALLERY_SOURCE_CATEGORIES[source] || GALLERY_CATEGORY_ORDER).slice();
      const html = `<div class="gallery-category-choice-list">${categories.map(type => `<button type="button" data-gallery-step-category="${type}">${esc(GALLERY_CATEGORY_LABELS[type] || type)} <span>›</span></button>`).join("")}</div>`;
      pushState({ screen: "categories", source, title: `${GALLERY_SOURCE_LABELS[source] || source} · Kategoriler`, html }); return;
    }
    const categoryButton = event.target.closest("[data-gallery-step-category]");
    if (categoryButton) {
      const category = categoryButton.dataset.galleryStepCategory;
      const source = states[currentIndex].source;
      const html = `<div class="gallery-step-status">Görseller yükleniyor…</div><div class="film-image-gallery gallery-modal-grid" data-gallery-step-grid></div><button type="button" class="gallery-more" data-gallery-step-more hidden>Diğer görselleri gör</button>`;
      pushState({ screen: "images", source, category, title: `${GALLERY_SOURCE_LABELS[source] || source} · ${GALLERY_CATEGORY_LABELS[category] || category}`, html, page: 0, hasMore: false, items: [], loaded: false, loading: false }); return;
    }
    if (event.target.closest("[data-gallery-step-more]")) {
      const state = states[currentIndex]; const more = event.target.closest("[data-gallery-step-more]");
      if (state?.screen !== "images" || state.loading || !state.hasMore) return;
      more.disabled = true; more.textContent = "Yükleniyor…";
      await fetchImagePage(state, Number(state.page || 1) + 1);
      if (more.isConnected) { more.disabled = false; more.textContent = "Diğer görselleri gör"; }
    }
  });
  galleryHistorySessions.set(modalId, {
    get mode() { return historyMode; },
    closeIfOpen: closeModal,
    restore(index) {
      if (index < 0 || index >= states.length) return;
      const wasClosed = closed;
      if (closed) { closed = false; document.body.appendChild(modal); modal.classList.add("open"); bringOverlayToFront(modal); }
      if (wasClosed || currentIndex !== index) renderState(index);
    }
  });
  while (galleryHistorySessions.size > 32) galleryHistorySessions.delete(galleryHistorySessions.keys().next().value);
  writeHistory(0);
}

function galleryImageType(item) {
  const raw = String(item?.image_type || item?.type || item?.category || item?.source_type || "unknown").toLowerCase().replace(/[\s-]+/g, "_");
  if (["still_frame", "behind_the_scenes", "event", "publicity", "poster", "product", "production_art", "unknown"].includes(raw)) return raw;
  if (["still", "scene", "backdrop", "screenshot", "frame", "film_still"].includes(raw)) return "still_frame";
  if (["behindthescenes", "behind_scenes", "bts"].includes(raw)) return "behind_the_scenes";
  if (["promotional", "promo", "press"].includes(raw)) return "publicity";
  if (["cover", "movie_poster"].includes(raw)) return "poster";
  return "unknown";
}
function galleryCategories(rows, source = "") {
  if (GALLERY_SOURCE_CATEGORIES[source]) return GALLERY_SOURCE_CATEGORIES[source].slice();
  const present = new Set((Array.isArray(rows) ? rows : []).map(galleryImageType));
  return GALLERY_CATEGORY_ORDER.filter(type => present.has(type));
}
function galleryToolbarHtml(source, groups, activeCategory) {
  const sources = GALLERY_SOURCE_ORDER.filter(key => Object.prototype.hasOwnProperty.call(groups || {}, key));
  const categories = galleryCategories(groups?.[source], source);
  return `<div class="gallery-source-toolbar"><div class="gallery-category-tabs">${categories.map(type => `<button type="button" data-gallery-category="${type}" class="${type === activeCategory ? "is-active" : ""}">${GALLERY_CATEGORY_LABELS[type]}</button>`).join("")}</div><label class="gallery-source-picker"><span>Kaynak</span><select data-gallery-source-select>${sources.map(key => `<option value="${esc(key)}" ${key === source ? "selected" : ""}>${esc(GALLERY_SOURCE_LABELS[key] || key)}</option>`).join("")}</select></label></div>`;
}
function maybeStartGalleryAnalysis(host, movieId, source, category) {
  if (!host || category !== "still_frame" || host.dataset.analysisStarted === "1") return;
  const eligibility = host._galleryAnalysisEligibility || {};
  const key = `${source}:${category}`;
  const state = eligibility[key] || {};
  const path = source === "crawlora" && state.crawlora === true
    ? "/visual/analyze"
    : (source !== "crawlora" && state.fallback === true ? "/visual/analyze-fallback" : "");
  if (!path) return;
  host.dataset.analysisStarted = "1";
  fetch(`${API_BASE}${path}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ movieId }) })
    .then(async response => { const result = await response.json(); if (!response.ok) throw new Error(result.error || `Analiz HTTP ${response.status}`); })
    .catch(error => { console.warn("[visual-analysis]", error); host.dataset.analysisStarted = "0"; });
}

async function ensureGallerySourceLoaded(host, source, category, groups, movie, card) {
  const loaded = host._galleryLoadedSources || (host._galleryLoadedSources = new Set());
  const key = `${source}:${category}`;
  if (loaded.has(key)) return;
  const isPerson = host?.classList.contains("imdb-person-images");
  const button = card?.querySelector("[data-images-id]");
  if (!button && !isPerson) return;
  const params = new URLSearchParams({ id: isPerson ? "" : (button.dataset.imagesId || ""), title: button?.dataset.imagesTitle || "", original_title: button?.dataset.imagesOriginal || "", imdb_id: isPerson ? (host.dataset.personId || "") : (button?.dataset.imagesImdb || ""), person_id: isPerson ? (host.dataset.personId || "") : "", tmdb_id: isPerson && /^\d+$/.test(host.dataset.tmdbPersonId || "") ? host.dataset.tmdbPersonId : "", kinopoisk_id: button?.dataset.imagesKp || "", source, type: category });
  const response = await fetch(`${API_BASE}/gallery/source?${params}`, { credentials: "include", cache: "no-store" });
  const payload = await response.json();
  if (!response.ok || !payload.ok) throw new Error(payload.error || `Görsel kaynağı HTTP ${response.status}`);
  const rows = Array.isArray(payload.images) ? payload.images : [];
  host._galleryAnalysisEligibility = host._galleryAnalysisEligibility || {};
  host._galleryAnalysisEligibility[key] = { crawlora: payload.analysisEligible === true, fallback: payload.analysisFallbackEligible === true };
  groups[source] = [...(Array.isArray(groups[source]) ? groups[source] : []), ...rows.filter(row => !(groups[source] || []).some(old => old.url === row.url))];
  host._galleryPaging = host._galleryPaging || {};
  host._galleryPaging[source] = host._galleryPaging[source] || {};
  host._galleryPaging[source][category] = payload.paging || { page: 1, hasMore: false, total: rows.length };
  loaded.add(key);
}

async function renderGallerySourceView(gallery, source, groups, page = 1, movieId = "", category = "") {
  gallery._galleryDedupeKey = gallery.closest(".imdb-person-images")?.dataset.personId || gallery.closest(".film-card")?.dataset.movieId || String(movieId || "");
  const sourceRows = Array.isArray(groups?.[source]) ? groups[source] : [];
  const categories = galleryCategories(sourceRows, source);
  const activeCategory = categories.includes(category || gallery.dataset.galleryCategory) ? (category || gallery.dataset.galleryCategory) : (categories[0] || "unknown");
  gallery.dataset.galleryCategory = activeCategory;
  const rows = sourceRows.filter(item => galleryImageType(item) === activeCategory);
  const startIndex = Math.max(0, (Number(page || 1) - 1) * 20);
  const endIndex = Math.min(rows.length, Number(page || 1) * 20);
  const visible = rows.slice(startIndex, endIndex);
  const sourceLabels = { crawlora: ["Cl", "Crawlora"], tmdb: ["Tm", "TMDB"], commons: ["Cm", "Wikimedia Commons"], wikidata: ["Wd", "Wikidata"], kinopoisk: ["Kp", "Kinopoisk"], artwork: ["Di", "Diğer görseller"], internet: ["In", "İnternet"], tavily: ["Tv", "Tavily"], europeana: ["Eu", "Europeana"] };
  const html = visible.map(img => {
    const info = sourceLabels[String(img.source || source).toLowerCase()] || ["?", "Bilinmeyen kaynak"];
    const thumbBase = `${API_BASE}${img.thumbnailPath || `/image/thumbnail?src=${encodeURIComponent(img.url)}`}`;
    const thumb = `${thumbBase}&movie_id=${encodeURIComponent(movieId)}&gallery_source=${encodeURIComponent(source)}&gallery_page=${encodeURIComponent(page)}`;
    return `<div class="gallery-item"><img src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" alt="${esc(img.title || "")}" title="${esc(img.title || info[1])}" loading="lazy" referrerpolicy="no-referrer" data-source="${esc(img.source || source)}" ${String(img.source || source).toLowerCase() === "tavily" ? `data-external-src="${esc(img.url || "")}"` : ""} data-thumb-url="${esc(thumb)}"><span class="gallery-source" title="${esc(info[1])}">${info[0]}</span></div>`;
  }).join("");
  let grid = gallery.querySelector(".film-image-gallery[data-gallery-source-grid]");
  const isNewView = !grid || grid.dataset.gallerySourceGrid !== source || grid.dataset.galleryCategory !== activeCategory || Number(page) === 1;
  let newlyAdded = [];
  if (isNewView) {
    gallery.innerHTML = `<div class="film-image-gallery" data-gallery-source-grid="${esc(source)}" data-gallery-category="${esc(activeCategory)}">${html || `<div class="gallery-empty">${esc(GALLERY_CATEGORY_LABELS[activeCategory] || "Diğer")} kategorisinde bu kaynakta görsel bulunamadı.</div>`}</div>`;
    grid = gallery.querySelector(".film-image-gallery[data-gallery-source-grid]");
    newlyAdded = [...grid.querySelectorAll("img[data-thumb-url]")];
  } else if (html) {
    const existingCount = grid.children.length;
    grid.insertAdjacentHTML("beforeend", html);
    newlyAdded = [...grid.children].slice(existingCount).flatMap(item => [...item.querySelectorAll("img[data-thumb-url]")]);
  }
  gallery.querySelector("[data-gallery-more]")?.remove();
  const sourcePaging = gallery._galleryPaging?.[source]?.[activeCategory] || {};
  const crawloraMore = false;
  const providerMore = false;
  if (rows.length > endIndex || crawloraMore || providerMore) gallery.insertAdjacentHTML("beforeend", `<button type="button" class="gallery-more" data-gallery-more="1" data-gallery-page="${Number(page) + 1}" data-gallery-source="${esc(source)}" data-gallery-category="${esc(activeCategory)}" data-gallery-fetch-more="${crawloraMore || providerMore ? "1" : "0"}">Diğer görselleri gör</button>`);
  const loadThumbnail = image => loadGalleryThumbnail(image, gallery._galleryDedupeKey || gallery.closest(".gallery-host")?.dataset.personId || gallery.closest(".film-card")?.dataset.movieId || movieId);
  if (newlyAdded.length && typeof IntersectionObserver !== "undefined") {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) { observer.unobserve(entry.target); loadThumbnail(entry.target); }
    }, { root: grid, rootMargin: "0px", threshold: 0.01 });
    newlyAdded.forEach(image => observer.observe(image));
  } else newlyAdded.forEach(loadThumbnail);
}

async function fetchNextGallerySourcePage(host, view, groups, source, category, identity) {
  const paging = view?._galleryPaging || host?._galleryPaging || {};
  const state = paging[source]?.[category];
  if (!state?.hasMore) return false;
  const nextPage = Math.max(2, Number(state.page || 1) + 1);
  const card = host?.closest(".film-card");
  const button = card?.querySelector("[data-images-id]");
  if (!button) return false;
  const params = new URLSearchParams({ id: button.dataset.imagesId || identity, title: button.dataset.imagesTitle || "", original_title: button.dataset.imagesOriginal || "", imdb_id: button.dataset.imagesImdb || "", kinopoisk_id: button.dataset.imagesKp || "", source, type: category, page: String(nextPage) });
  const response = await fetch(`${API_BASE}/gallery/source?${params}`, { credentials: "include", cache: "no-store" });
  const payload = await response.json();
  if (!response.ok || !payload.ok) throw new Error(payload.error || `Ek görseller HTTP ${response.status}`);
  const incoming = Array.isArray(payload.images) ? payload.images : [];
  const rows = Array.isArray(groups[source]) ? groups[source] : (groups[source] = []);
  const seen = new Set(rows.map(item => String(item.url || "")));
  for (const item of incoming) { const key = String(item.url || ""); if (key && !seen.has(key)) { seen.add(key); rows.push(item); } }
  const nextPaging = { ...paging, [source]: { ...(paging[source] || {}), [category]: payload.paging || { page: nextPage, hasMore: false, total: rows.length } } };
  view._galleryPaging = nextPaging; if (host) host._galleryPaging = nextPaging;
  return true;
}

async function fetchNextCrawloraGalleryPage(host, view, groups, category, identity) {
  const paging = view?._galleryPaging || host?._galleryPaging || {};
  const typeState = paging.crawlora?.[category];
  if (!typeState?.hasMore) return false;
  const nextPage = Math.max(2, Number(typeState.page || 1) + 1);
  const kind = host?.classList.contains("imdb-person-images") ? "person" : "title";
  const params = new URLSearchParams({ kind, id: identity, type: category, page: String(nextPage), limit: "50" });
  const response = await fetch(`${API_BASE}/gallery/more?${params}`, { credentials: "include", cache: "no-store" });
  const payload = await response.json();
  if (!response.ok || !payload.ok) throw new Error(payload.error || `Ek görseller HTTP ${response.status}`);
  const incoming = Array.isArray(payload.images) ? payload.images : [];
  const rows = Array.isArray(groups.crawlora) ? groups.crawlora : (groups.crawlora = []);
  const seen = new Set(rows.map(item => String(item.url || "")));
  for (const item of incoming) { const key = String(item.url || ""); if (key && !seen.has(key)) { seen.add(key); rows.push(item); } }
  const nextPaging = { ...paging, crawlora: { ...(paging.crawlora || {}), [category]: payload.paging || { page: nextPage, hasMore: false, total: rows.length } } };
  view._galleryPaging = nextPaging; if (host) host._galleryPaging = nextPaging;
  return true;
}

if (typeof document !== "undefined") document.addEventListener("change", async event => {
  const select = event.target?.closest?.("[data-gallery-source-select]"); if (!select) return;
  const host = select.closest(".gallery-host"); const card = select.closest(".film-card"); const movie = card ? (ARTICLE_MOVIE.get(card) || {}) : {};
  const groups = host?._gallerySourceGroups || movie._visual_source_groups; if (!host || !groups) return;
  const source = select.value; const content = host.querySelector(".gallery-source-content"); if (!content) return;
  const category = galleryCategories(groups[source], source)[0] || "unknown";
  try { await ensureGallerySourceLoaded(host, source, category, groups, movie, card); } catch (error) { console.warn("[gallery-source]", error); }
  const tabs = host.querySelector(".gallery-category-tabs"); if (tabs) tabs.innerHTML = galleryCategories(groups[source], source).map(type => `<button type="button" data-gallery-category="${type}" class="${type === category ? "is-active" : ""}">${GALLERY_CATEGORY_LABELS[type]}</button>`).join("");
  const view = host.classList.contains("imdb-person-images") ? host.querySelector(".gallery-source-content-inner") : content;
  view._galleryPaging = host._galleryPaging || content._galleryPaging || {};
  await renderGallerySourceView(view, source, groups, 1, String(movie.id || movie.imdb_id || movie.imdbID || host.dataset.personId || card?.dataset.movieId || ""), category);
  maybeStartGalleryAnalysis(host, String(card?.querySelector("[data-images-id]")?.dataset.imagesId || ""), source, category);
});

function langLabel(code) {
  if (!code) return "";
  const lang = window.DISFILM_LANGUAGE || "tr";
  try { const display = new Intl.DisplayNames([lang === "ar" ? "ar" : lang === "en" ? "en" : "tr"], { type: "language" }).of(String(code)); if (display && display !== code) return display; } catch {}
  const opt = (STATIC_OPTIONS.original_language || []).find(o => String(o.id) === String(code));
  return opt?.label || code;
}
const COUNTRY_CODES_FOR_DISPLAY = {"ABD":"US","Amerika Birleşik Devletleri":"US","United States":"US","United States of America":"US","Birleşik Krallık":"GB","İngiltere":"GB","United Kingdom":"GB","Türkiye":"TR","Turkey":"TR","Fransa":"FR","France":"FR","Almanya":"DE","Germany":"DE","İtalya":"IT","Italy":"IT","İspanya":"ES","Spain":"ES","Japonya":"JP","Japan":"JP","Güney Kore":"KR","South Korea":"KR","Çin":"CN","China":"CN","Rusya":"RU","Russia":"RU","Kanada":"CA","Canada":"CA","Avustralya":"AU","Australia":"AU","Hindistan":"IN","India":"IN","Brezilya":"BR","Brazil":"BR","Meksika":"MX","Mexico":"MX","Arjantin":"AR","Argentina":"AR","İsveç":"SE","Sweden":"SE","Norveç":"NO","Norway":"NO","Danimarka":"DK","Denmark":"DK","Finlandiya":"FI","Finland":"FI","Hollanda":"NL","Netherlands":"NL","Belçika":"BE","Belgium":"BE","İsviçre":"CH","Switzerland":"CH","Avusturya":"AT","Austria":"AT","Polonya":"PL","Poland":"PL","Portekiz":"PT","Portugal":"PT","Yunanistan":"GR","Greece":"GR","İrlanda":"IE","Ireland":"IE","İran":"IR","Iran":"IR","İsrail":"IL","Israel":"IL","Mısır":"EG","Egypt":"EG","Güney Afrika":"ZA","South Africa":"ZA","Yeni Zelanda":"NZ","New Zealand":"NZ","Tayland":"TH","Thailand":"TH","Endonezya":"ID","Indonesia":"ID","Pakistan":"PK","Ukraine":"UA","Ukrayna":"UA","Romanya":"RO","Romania":"RO","Macaristan":"HU","Hungary":"HU","Çekya":"CZ","Czechia":"CZ","Bulgaristan":"BG","Bulgaria":"BG","Mısır":"EG","Egypt":"EG","Moritanya":"MR","Morocco":"MA","Fas":"MA","Norway":"NO","Iceland":"IS","İzlanda":"IS","Suudi Arabistan":"SA","Saudi Arabia":"SA","Birleşik Arap Emirlikleri":"AE","United Arab Emirates":"AE","Mısır":"EG","Nigeria":"NG","Nijerya":"NG","Kenya":"KE","Kenya":"KE","Etiyopya":"ET","Ethiopia":"ET","Şili":"CL","Chile":"CL","Kolombiya":"CO","Colombia":"CO","Peru":"PE","Peru":"PE","Venezuela":"VE","Venezuela":"VE","Küba":"CU","Cuba":"CU","Singapur":"SG","Singapore":"SG","Malezya":"MY","Malaysia":"MY","Vietnam":"VN","Vietnam":"VN","Filipinler":"PH","Philippines":"PH","Hong Kong":"HK","Tayvan":"TW","Taiwan":"TW","Ukrayna":"UA","Ukraine":"UA","Sırbistan":"RS","Serbia":"RS","Hırvatistan":"HR","Croatia":"HR","Slovenya":"SI","Slovenia":"SI","Slovakya":"SK","Slovakia":"SK","Estonya":"EE","Estonia":"EE","Letonya":"LV","Latvia":"LV","Litvanya":"LT","Lithuania":"LT","İzlanda":"IS","Iceland":"IS"};
function localizedCountry(value) {
  const lang = window.DISFILM_LANGUAGE || "tr";
  const raw = String(value || "");
  if (lang === "tr") return raw;
  const code = COUNTRY_CODES_FOR_DISPLAY[raw] || (/^[A-Z]{2}$/.test(raw) ? raw : "");
  if (!code) return raw;
  try { return new Intl.DisplayNames([lang === "ar" ? "ar" : "en"], { type: "region" }).of(code) || raw; } catch { return raw; }
}
const STORY_DIMENSION_LABELS = {
  has_sequel: "Devam filmi var",
  is_sequel: "Devam filmi (önceki filmin doğrudan devamı)",
  series_sequel: "Bir dizideki hikâyenin devamı",
  series_prequel: "Bir dizideki hikâyenin öncesi",
  series_spinoff: "Bir dizideki karakterlerin farklı hikâyesi",
  reboot: "Yeniden başlatma",
  film_franchise: "Film serisi / ortak evren",
  remake: "Yeniden çevrim",
  similar_script_version: "Benzer senaryoyla anlatılan aynı hikâye",
  same_plot_diff_script: "Farklı senaryoyla anlatılan aynı hikâye",
  same_plot_diff_angle: "Aynı hikâyenin farklı açıdan anlatımı"
};
function enumLabel(field, value) {
  if (value == null) return null;
  const opts = STATIC_OPTIONS[field] || [];
  const arr = Array.isArray(value) ? value : [value];
  const labels = arr.map(v => {
    const o = opts.find(x => String(x.id) === String(v));
    const raw = o ? o.label : (field === "story_dimensions" && STORY_DIMENSION_LABELS[String(v)] ? STORY_DIMENSION_LABELS[String(v)] : String(v));
    return window.disfilmTranslate ? window.disfilmTranslate(raw) : raw;
  }).filter(Boolean);
  return labels.length ? labels.join(", ") : null;
}
function relatedFilmEntries(movie) {
  const detailed = Array.isArray(movie?.related_films_detail) ? movie.related_films_detail : [];
  const basic = Array.isArray(movie?.related_films) ? movie.related_films : (typeof movie?.related_films === "string" ? [movie.related_films] : []);
  const knownRelationSlugs = new Set(Object.keys(STORY_DIMENSION_LABELS));
  const byKey = new Map();
  for (const raw of [...detailed, ...basic]) {
    const item = typeof raw === "string" ? { title: raw } : (raw && typeof raw === "object" ? raw : null);
    if (!item) continue;
    const title = String(item.title || item.original_title || item.name || item.film_title || "").trim();
    if (!title || /^(?:null|undefined|none|n\/?a|unknown)$/i.test(title) || knownRelationSlugs.has(title.toLowerCase())) continue;
    // Filtre slug'larını film adı gibi aratıp Google'a yönlendirmeyi önle.
    if (/^[a-z][a-z0-9_]{2,}$/.test(title) && title.includes("_")) continue;
    const year = item.year == null ? "" : String(item.year).slice(0, 4);
    const source = String(item.source || item.source_name || item.provider || item.source_label || "").trim();
    const titleKey = title.toLocaleLowerCase("tr-TR");
    const prev = [...byKey.values()].find(x => x.title.toLocaleLowerCase("tr-TR") === titleKey && (!year || !x.year || x.year === year));
    if (!prev) byKey.set(`${titleKey}::${year}`, { title, year, source, reason: item.reason || item.relation || item.description || "", tmdb_id: item.tmdb_id || item.tmdbId || item.ids?.tmdb || null, imdb_id: item.imdb_id || item.imdbId || item.ids?.imdb || null });
    else {
      if (!prev.year && year) prev.year = year;
      if (!prev.reason && (item.reason || item.relation || item.description)) prev.reason = item.reason || item.relation || item.description;
      if (!prev.source && source) prev.source = source;
      if (!prev.tmdb_id) prev.tmdb_id = item.tmdb_id || item.tmdbId || item.ids?.tmdb || null;
      if (!prev.imdb_id) prev.imdb_id = item.imdb_id || item.imdbId || item.ids?.imdb || null;
    }
  }
  return [...byKey.values()].slice(0, window.FILM_OPTIONS.ui.resultGalleryMaxImages);
}
function traktRelatedFilmEntries(movie) {
  const stored = movie?.trakt_related_films;
  const values = Array.isArray(stored) ? stored : (Array.isArray(stored?.items) ? stored.items : []);
  const seen = new Set();
  return values.map(item => typeof item === "string" ? { title: item } : ({ ...item, tmdb_id: item?.tmdb_id || item?.ids?.tmdb || null, imdb_id: item?.imdb_id || item?.ids?.imdb || null }))
    .filter(item => item && item.title && !/^(?:null|undefined|none|n\/?a|unknown)$/i.test(String(item.title).trim()))
    .filter(item => {
      const key = `${String(item.title).toLocaleLowerCase("tr-TR")}::${item.year || ""}`;
      if (seen.has(key)) return false;
      seen.add(key); return true;
    }).slice(0, window.FILM_OPTIONS.ui.resultGalleryMaxImages);
}
function similarFilmEntries(movie) {
  const values = [...(Array.isArray(movie?.similar_films) ? movie.similar_films : []), ...(Array.isArray(movie?.imdb_similar_films?.items) ? movie.imdb_similar_films.items.map(item => ({ ...item, imdb_id: item.id || item.imdb_id || item.url || null, source: "imdb" })) : [])];
  const seen = new Set();
  return values.map(item => typeof item === "string" ? { title: item } : ({ ...item, tmdb_id: item?.tmdb_id || item?.id || item?.ids?.tmdb || null, imdb_id: item?.imdb_id || item?.ids?.imdb || null }))
    .filter(item => item && item.title && !/^(?:null|undefined|none|n\/?a|unknown)$/i.test(String(item.title).trim()))
    .filter(item => {
      const key = `${String(item.title).toLocaleLowerCase("tr-TR")}::${item.year || ""}`;
      if (seen.has(key)) return false;
      seen.add(key); return true;
    }).slice(0, window.FILM_OPTIONS.ui.resultGalleryMaxImages);
}
function formatCreditsFlag(value) {
  if (typeof value !== "boolean") return null;
  return window.disfilmTranslate ? window.disfilmTranslate(value ? "Var" : "Yok") : (value ? "Var" : "Yok");
}

function formatDoesTheDogDie(info, movieId = "") {
  if (!info?.found) return "";
  const stats = (Array.isArray(info.topicItemStats) ? info.topicItemStats : []).map(item => {
    const yes = Number(item.yesSum || 0), no = Number(item.noSum || 0);
    const severity = item.severity && Array.isArray(item.severity.levels) ? item.severity : { levels: [], counts: [] };
    const levels = severity.levels.map((label, index) => ({ label, count: Number(severity.counts?.[index] || 0) })).filter(entry => entry.count > 0);
    const total = yes + no;
    const comments = Number(item.numComments || 0);
    return { ...item, yes, no, total, comments, levels, severityWinner: levels.reduce((best, entry) => !best || entry.count > best.count ? entry : best, null) };
  }).filter(item => item.total > 0 || item.levels.length > 0 || item.comments > 0)
    .sort((a, b) => b.yes - a.yes || b.total - a.total || b.no - a.no || (b.severityWinner?.count || 0) - (a.severityWinner?.count || 0));
  if (!stats.length) return "";
  const lang = window.DISFILM_LANGUAGE || "tr";
  const uiLabels = ({ tr: { yes:"Evet", no:"Hayır", comments:"Yorum", details:"Ayrıntılar", heading:"DoesTheDogDie ayrıntıları", more:"Daha fazla" }, ar: { yes:"نعم", no:"لا", comments:"التعليقات", details:"التفاصيل", heading:"تفاصيل DoesTheDogDie", more:"عرض المزيد" }, en: { yes:"Yes", no:"No", comments:"Comments", details:"Details", heading:"DoesTheDogDie details", more:"Show more" } })[lang] || { yes:"Evet", no:"Hayır", comments:"Yorum", details:"Ayrıntılar", heading:"DoesTheDogDie ayrıntıları", more:"Daha fazla" };
  const localize = value => window.dtddLocalizedLabel ? window.dtddLocalizedLabel(value, lang) : (window.disfilmTranslate ? window.disfilmTranslate(value) : value);
  const rowHtml = item => {
    const yesClass = item.yes > item.no ? " dtdd-result-winner" : "";
    const noClass = item.no > item.yes ? " dtdd-result-winner" : "";
    const voteHtml = item.total ? `<span class="dtdd-vote-result"><span class="dtdd-vote-yes${yesClass}">${esc(uiLabels.yes)}: ${item.yes}</span><span class="dtdd-vote-no${noClass}">${esc(uiLabels.no)}: ${item.no}</span></span>` : "";
    const severityHtml = item.severityWinner ? `<span class="dtdd-severity-winner">${esc(localize(item.severityWinner.label))}: ${item.severityWinner.count}</span>` : "";
    const otherLevels = item.levels.filter(level => level !== item.severityWinner).map(level => `${esc(localize(level.label))}: ${level.count}`).join(" · ");
    const category = item.topicCategoryName ? `<small class="dtdd-category-name">${esc(localize(item.topicCategoryName))}</small>` : "";
    const comments = item.comments ? `<button type="button" class="dtdd-comments" data-dtdd-itemid="${esc(String(info.id || info.itemId || ""))}" data-dtdd-topicid="${esc(String(item.topicId || ""))}" data-dtdd-movieid="${esc(String(movieId || ""))}" aria-label="${esc(uiLabels.comments)}">${esc(uiLabels.comments)} (${item.comments})</button>` : "";
    return `<div class="family-guide-item dtdd-result-item"><div class="dtdd-result-title"><strong>${esc(localize(item.topicName || "İçerik uyarısı"))}</strong>${category}</div><span class="dtdd-result-data">${voteHtml}${severityHtml}${otherLevels ? `<span class="dtdd-severity-other">${otherLevels}</span>` : ""}${comments}</span></div>`;
  };
  const first = stats.slice(0, 10);
  const remaining = stats.slice(10);
  const moreHtml = remaining.length ? `<template class="dtdd-lazy-template">${remaining.map(rowHtml).join("")}</template><div class="dtdd-lazy-list"></div><button type="button" class="dtdd-more-button" data-dtdd-more>${esc(uiLabels.more)}</button>` : "";
  return `<div class="dtdd-result-section"><div class="dtdd-initial-list">${first.map(rowHtml).join("")}</div>${moreHtml}<div class="dtdd-attribution"><a href="https://www.doesthedogdie.com" target="_blank" rel="noopener noreferrer">Powered by DoesTheDogDie.com</a></div></div>`;
}

function formatEuropeanaInfo(info) {
  const items = Array.isArray(info?.items) ? info.items : [];
  if (!items.length) return null;
  return `<div class="detail-subheading">Europeana arşiv ve tarihsel materyalleri</div><div class="europeana-record-list">${items.map(item => {
    const title = esc(item.title || "Arşiv kaydı"); const link = item.record_url ? `<a href="${esc(item.record_url)}" target="_blank" rel="noopener noreferrer">${title}</a>` : title;
    const rights = item.rights ? (item.reusable ? `Açık lisans: ${esc(item.rights)}` : `Medya kullanım hakkı: ${esc(item.rights)}`) : "Medya lisansı belirtilmemiş";
    const description = item.description ? `<p>${esc(item.description)}</p>` : "";
    const image = item.image_url ? `<a href="${esc(item.image_url)}" target="_blank" rel="noopener noreferrer">Görsel</a> · ` : "";
    return `<div class="family-guide-item"><strong>${link}</strong><span>${image}${rights}${description}</span></div>`;
  }).join("")}</div><small>Kaynak: <a href="https://www.europeana.eu" target="_blank" rel="noopener noreferrer">Europeana</a>. Görseller yalnızca kayıt üzerindeki açık yeniden kullanım hakkı doğrulandığında kullanılır.</small>`;
}
function formatFamilyContent(fc, adult) {
  fc = fc && typeof fc === "object" ? fc : {};
  const traits = Array.isArray(FAMILY_TRAITS) ? FAMILY_TRAITS : [];
  const detailedTraits = Array.isArray(FAMILY_DETAILED_TRAITS) ? FAMILY_DETAILED_TRAITS : [];
  const allTraits = [...traits, ...detailedTraits];
  const orderedKeys = allTraits.map(t => t.key);
  const known = new Set(orderedKeys.length ? orderedKeys : ["tobacco","alcohol","drugs","sex_nudity","violence","crimes_against_humanity","terror","illegal","lgbt","pedophilia","unmarried","profanity","disturbing","racism","propaganda"]);
  const rows = [];
  const tr = value => window.disfilmTranslate ? window.disfilmTranslate(value) : value;
  const contentLabels = { none:"İçerik bulunmuyor", few:"Bir veya birkaç kısa sahnede", side:"Yan konu; belirgin biçimde işleniyor", main:"Ana konu; yoğun biçimde işleniyor" };
  const approachLabels = { bad:"Kötü gösteriyor", neutral:"Tarafsız / onaylamadan aktarıyor", legit:"Olumlayan veya normalleştiren biçimde sunuyor" };
  const refreshQuestion = `<button type="button" class="field-refresh-empty family-guide-refresh-question" data-field-refresh="family_content" title="Aile Rehberi AI değerlendirmesini yenile" aria-label="Aile Rehberi değerlendirmesini yenile">?</button>`;
  const renderTraitValue = value => {
    if (value == null || value === "") return "";
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return esc(String(value));
    if (Array.isArray(value)) return value.map(renderTraitValue).filter(Boolean).join(", ");
    if (typeof value === "object") return Object.entries(value).filter(([k,v]) => v != null && v !== "" && !["source","source_url","confidence","evidence_url"].includes(k)).map(([k,v]) => `${esc(tr(k.replace(/[_-]+/g," ")))}: ${renderTraitValue(v)}`).filter(Boolean).join(" · ");
    return "";
  };
  const allKeys = [...(orderedKeys.length ? orderedKeys : Object.keys(fc)), ...Object.keys(fc).filter(key => !known.has(key))];
  for (const key of allKeys) {
    const val = fc[key];
    const label = tr((allTraits.find(t => t.key === key)?.label) || TRAIT_TR[key] || key.replace(/[_-]+/g, " ").replace(/\b\w/g, c => c.toUpperCase()));
    if (val == null || val === "") {
      if (known.has(key) && Object.prototype.hasOwnProperty.call(fc, key)) rows.push(`<div class="family-guide-item"><strong>${esc(label)}</strong><div class="family-guide-value"><span class="family-guide-part"><strong>İçerik:</strong> ${refreshQuestion}</span><span class="family-guide-part"><strong>Yaklaşım:</strong> ${refreshQuestion}</span><span class="family-guide-part"><strong>Açıklama:</strong> ${refreshQuestion}</span></div></div>`);
      continue;
    }
    if (!known.has(key)) {
      const details = renderTraitValue(val);
      if (details) rows.push(`<div class="family-guide-item family-guide-ai-extra"><strong>${esc(label)}</strong><span>${details}</span></div>`);
      continue;
    }
    if (typeof val !== "object" || Array.isArray(val)) {
      const details = renderTraitValue(val);
      if (details) rows.push(`<div class="family-guide-item"><strong>${esc(label)}</strong><span>${details}</span></div>`);
      continue;
    }
    const intensity = ["none","few","side","main"].includes(String(val.intensity || "").toLowerCase()) ? String(val.intensity).toLowerCase() : "";
    const approach = ["bad","neutral","legit"].includes(String(val.approach || "").toLowerCase()) ? String(val.approach).toLowerCase() : "";
    const contentDescription = val.content || val.description || val.summary || val.evidence || "";
    const noContent = intensity === "none";
    const approachDetail = ({ bad:"Film bu içeriği olumsuz sonuçlarıyla veya eleştirel bir çerçevede sunar.", neutral:"Film içeriği onaylamadan ya da kınamadan, gözlemci/betimleyici bir çerçevede aktarır.", legit:"Film içeriği olumlayan, romantikleştiren, normalleştiren veya teşvik eden bir çerçevede sunar." })[approach] || "";
    const parts = [
      `<span class="family-guide-part"><strong>İçerik:</strong> ${intensity ? esc(contentLabels[intensity]) : refreshQuestion}</span>`,
      `<span class="family-guide-part"><strong>Yaklaşım:</strong> ${noContent ? "İçerik yok." : approach ? `${esc(approachLabels[approach])}${approachDetail ? ` — ${esc(approachDetail)}` : ""}` : refreshQuestion}</span>`,
      `<span class="family-guide-part"><strong>Açıklama:</strong> ${noContent || !contentDescription ? "İçerik yok." : renderTraitValue(contentDescription)}</span>`
    ];
    if (key === "sex_nudity") {
      const rawDetails = Array.isArray(val.details) ? val.details : (Array.isArray(val.details?.include) ? val.details.include : []);
      const details = rawDetails.map(item => {
        if (item && typeof item === "object") {
          if (item.label) return item.label;
          const id = String(item.id || "");
          return (STATIC_OPTIONS.sex_details || []).find(o => String(o.id) === id)?.label || id;
        }
        const id = String(item || "");
        return (STATIC_OPTIONS.sex_details || []).find(o => String(o.id) === id)?.label || id;
      }).filter(Boolean);
      if (details.length) parts.push(`<span class="family-guide-part"><strong>Özel ayrıntılar:</strong> ${details.map(item => esc(tr(item))).join(", ")}</span>`);
      const adultValue = typeof adult === "boolean" ? esc(tr(adult ? "Var" : "Yok")) : `<button type="button" class="field-refresh-empty" data-field-refresh="adult" title="Yetişkin içerik bilgisini yenile">?</button>`;
      const adultRow = `<div class="family-guide-subitem family-adult-summary" data-adult-field><strong>Yetişkin içerik <button type="button" class="rating-refresh field-refresh-label" data-field-refresh="adult" title="Yetişkin içerik bilgisini yenile" aria-label="Yetişkin içerik bilgisini yenile">↻</button><button type="button" class="field-source-info" data-field-source="adult" title="Yetişkin içerik bilgisinin kaynağını göster">i</button></strong><span>${adultValue}</span></div>`;
      parts.push(adultRow);
    }
    if (key === "propaganda") {
      const types = (val.details?.include || []).map(d => d.label || d.id).filter(Boolean);
      if (types.length) parts.push(`<span class="family-guide-part"><strong>Propaganda türü:</strong> ${types.map(item => esc(tr(item))).join(", ")}</span>`);
      const direction = String(val.direction || val.details?.direction || "").toLowerCase();
      const directionLabel = ({ pro:"Destekleyici / teşvik edici", anti:"Karşı-propaganda / karşı-reklam", mixed:"Hem destekleyici hem karşıt" })[direction];
      if (directionLabel) parts.push(`<span class="family-guide-part"><strong>Yön:</strong> ${esc(directionLabel)}</span>`);
    }
    rows.push(`<div class="family-guide-item"><strong>${esc(label)}</strong><div class="family-guide-value">${parts.join("")}</div></div>`);
  }
  return `<div class="family-guide-list">${rows.length ? rows.join("") : `<p class="family-guide-empty">Henüz AI değerlendirmesi yok. <button type="button" class="field-refresh-empty" data-field-refresh="family_content" title="Aile Rehberi değerlendirmesini yenile">?</button></p>`}</div>`;
}

function familySourceLabel(value) {
  return String(value || "").replace(/[_-]+/g, " ").replace(/\b\w/g, char => char.toLocaleUpperCase("tr-TR"));
}
function renderFamilySourceTree(value, depth = 0) {
  if (value == null || value === "" || depth > 3) return "";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return `<span>${esc(String(value))}</span>`;
  if (Array.isArray(value)) {
    const entries = value.map(item => renderFamilySourceTree(item, depth + 1)).filter(Boolean);
    return entries.length ? `<ul>${entries.map(item => `<li>${item}</li>`).join("")}</ul>` : "";
  }
  const rows = Object.entries(value).filter(([key, item]) => item != null && item !== "" && !["source","fetched_at","raw","raw_data","accountNo","updated_at"].includes(key)).map(([key, item]) => {
    const rendered = renderFamilySourceTree(item, depth + 1);
    return rendered ? `<div class="family-source-row"><strong>${esc(familySourceLabel(key))}</strong><div>${rendered}</div></div>` : "";
  }).filter(Boolean);
  return rows.length ? `<div class="family-source-tree">${rows.join("")}</div>` : "";
}
function formatIMDbFamilyGuide(data) {
  const root = data?.data && typeof data.data === "object" ? data.data : data;
  const rawRows = root?.categories?.items || root?.categories || root?.items || root?.results || [];
  const categories = Array.isArray(rawRows) ? rawRows : [];
  const severityLabels = { none:"Yok", mild:"Hafif", moderate:"Orta", severe:"Şiddetli" };
  const categoryLabels = {
    "sex & nudity":"Cinsel içerik ve çıplaklık", "sex and nudity":"Cinsel içerik ve çıplaklık",
    "violence & gore":"Şiddet ve kanlı sahneler", "violence and gore":"Şiddet ve kanlı sahneler",
    "profanity":"Küfür ve argo",
    "alcohol, drugs & smoking":"Alkol, uyuşturucu ve sigara", "alcohol drugs smoking":"Alkol, uyuşturucu ve sigara",
    "frightening & intense scenes":"Korkutucu ve yoğun sahneler", "frightening and intense scenes":"Korkutucu ve yoğun sahneler"
  };
  const translateControl = (text, targetId) => `<button type="button" class="imdb-guide-translate" data-imdb-text-translate="1" data-translate-target="${targetId}" data-translate-source="${esc(String(text))}">Çevir</button>`;
  const rows = categories.map(item => {
    if (!item || typeof item !== "object") return "";
    const rawName = String(item.name || item.category || item.title || "İçerik kategorisi");
    const name = categoryLabels[rawName.toLowerCase().replace(/\s+/g, " ").trim()] || rawName;
    const rawSeverity = String(item.severity || item.level || item.rating || item.severity_level || "");
    const severityKey = rawSeverity.toLowerCase().replace(/[^a-z]/g, "");
    const severity = severityLabels[severityKey] || rawSeverity;
    const description = item.description || item.summary || item.detail || "";
    const descriptionId = `imdb-guide-text-${++imdbGuideTranslationCounter}`;
    const descriptionHtml = description ? `<p class="imdb-guide-description"><strong>Açıklama:</strong> <span class="imdb-guide-translation-target" id="${descriptionId}" data-translate-source="${esc(String(description))}">${esc(String(description))}</span> ${translateControl(description, descriptionId)}</p>` : "";
    const rawItems = item.items || item.entries || item.examples || item.scenes || item.content || item.details || [];
    const entries = (Array.isArray(rawItems) ? rawItems : [rawItems]).map(entry => {
      const text = typeof entry === "string" ? entry : (entry?.text || entry?.description || entry?.content || entry?.title || entry?.summary || entry?.detail || "");
      if (!text) return "";
      const isSpoiler = Boolean(entry && typeof entry === "object" && (entry.spoiler || entry.is_spoiler));
      const cleanText = String(text).replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
      const targetId = `imdb-guide-text-${++imdbGuideTranslationCounter}`;
      return `<li>${isSpoiler ? `<strong>Spoiler:</strong> ` : ""}<span class="imdb-guide-translation-target" id="${targetId}" data-translate-source="${esc(cleanText)}">${esc(cleanText)}</span>${isSpoiler ? ` ${translateControl(cleanText, targetId)}` : ""}</li>`;
    }).filter(Boolean);
    const categoryTranslate = (description || entries.length) ? ` <button type="button" class="imdb-guide-translate" data-imdb-category-translate="1">Çevir</button>` : "";
    return `<section class="family-source-section"><h4>${esc(String(name))}${severity ? ` <span class="family-source-severity">${esc(severity)}</span>` : ""}${categoryTranslate}</h4>${descriptionHtml}${entries.length ? `<ul>${entries.join("")}</ul>` : `<p>Bu kategori için ayrıntılı örnek verilmedi.</p>`}</section>`;
  }).filter(Boolean);
  if (rows.length) return `${rows.join("")}<small class="family-source-attribution">Kaynak: <a href="https://www.imdb.com" target="_blank" rel="noopener noreferrer">IMDb</a> · Crawlora üzerinden alınmıştır.</small>`;
  const fallback = renderFamilySourceTree(root);
  return fallback || `<p>IMDb bu film için görüntülenebilir Aile Rehberi kaydı döndürmedi.</p>`;
}

const FIELD_SOURCE_MAP = {
  tmdb: ["genres","genres_ids","spoken_languages","spoken_languages_ids","original_language","production_countries","production_countries_ids","runtime","adult","budget","revenue","watch_providers","production_companies","production_companies_ids","original_poster_path","director","director_ids","writers","writers_ids","producers","cast","cast_ids","keywords","keywords_ids","vote_average","vote_count","poster_path","overview","release_date","title","original_title","actor_count","similar_films"],
  streaming: ["watch_availability"],
  doesthedogdie: ["doesthedogdie_info"],
  europeana: ["europeana_info", "europeana_poster"],
  internet_archive: ["internet_archive"],
  fanart: ["fanart_images"],
  kinopoisk: ["kinopoisk_info"],
  trakt: ["trakt","trakt_ratings","after_credits","during_credits","poster_colors","trakt_subgenres","trakt_related_films"],
  mdblist: ["mdblist","mdblist_ratings","parents_guide","awards_won","awards_nominated","reviews","formats","justwatch","release_dates_digital","release_dates_physical","rotten_tomatoes_tomatometer","rotten_tomatoes_popcornmeter","metacritic_metascore","metacritic_user_score","letterboxd","rogerebert"],
  imdb: ["imdbRating","imdbVotes","imdbID","imdb_id","rated","metascore","runtime","imdb_original_title","imdb_parents_guide","imdb_family_content","imdb_source_data","imdb_technical_specs","imdb_interests","imdb_keywords","imdb_credits","imdb_filming_locations","imdb_company_credits","imdb_taxonomy_matches","imdb_awards","imdb_box_office","imdb_connections","imdb_reviews","imdb_similar_films","imdb_ratings","imdb_extra_fields","imdb_poster_url","imdb_backdrop_url"],
  omdb: ["omdb_directors","actors","awards","boxOffice","omdb_poster","omdb_ratings"],
  crawlora: ["crawlora_ratings","rotten_tomatoes_tomatometer","rotten_tomatoes_popcornmeter","metacritic_metascore","metacritic_user_score","letterboxd"],
  site: ["site_rating","site_rating_count"],
  wikidata: ["original_work","filming_locations","filming_countries","awards_ids","nominated_ids"],
  llm: ["story_locations","related_films","related_films_detail","location_mode","location_count","story_period","story_geography","character_traits","narrative_style","narrative_pace","production_category","cinema_approach","technical_style","sound","reality","story_dimensions","family_content","night_ratio","day_ratio","indoor_ratio","dialogue_density","color_ratio","aspect_ratio","season","color_style","subgenres","tropes","themes"],
  subtitles: ["dialogue_density_subtitle"],
  filmmap: ["filmmap_locations"],
  metatake: ["metatake_locations","metatake_confidence"],
  commons: ["commons_images"],
  tavily: ["web_evidence","streaming_custom_results"],
  user: ["user_rating"]
};
function fieldSourceOf(field, movie = null) {
  const recorded = movie?._field_sources?.[field];
  if (recorded) return recorded;
  for (const [src, fields] of Object.entries(FIELD_SOURCE_MAP)) if (fields.includes(field)) return src;
  return "unknown";
}

const POSTER_PLACEHOLDER_SVG = "data:image/svg+xml;charset=utf-8,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22185%22 height=%22278%22%3E%3Crect width=%22185%22 height=%22278%22 fill=%22%23374151%22/%3E%3C/svg%3E";

function translateOmdbAwards(value) {
  let text = String(value || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (!text || text === "N/A") return text;
  text = text.replace(/Won\s+(\d+)\s+Oscars?/gi, (_, count) => `${count} Oscar kazandı`);
  text = text.replace(/(\d+)\s+wins?\s*&\s*(\d+)\s+nominations?\s+total/gi, (_, wins, nominations) => `Toplamda ${nominations} adaylık ve ${wins} ödül`);
  text = text.replace(/(\d+)\s+wins?\s*&\s*(\d+)\s+nominations?/gi, (_, wins, nominations) => `${wins} ödül ve ${nominations} adaylık`);
  text = text.replace(/(\d+)\s+wins?/gi, (_, count) => `${count} ödül`);
  text = text.replace(/(\d+)\s+nominations?/gi, (_, count) => `${count} adaylık`);
  return text.replace(/\s*\.\s*/g, ". ").trim();
}

function renderFilmCard(m, filters = {}) {
  const uiLang = window.DISFILM_LANGUAGE || "tr";
  const recordLanguage = String(m.localized_language || m._localized_language || "").toLowerCase().slice(0,2);
  // The original title is language-neutral; localized fields are never borrowed from another locale.
  const original = m.original_title || m.title_original || ((!recordLanguage && m.title) ? m.title : "") || m.imdbID || m.imdb_id || (m.id != null ? `TMDB #${m.id}` : "Bilinmeyen Film");
  const localizedTitle = m[`title_${uiLang}`] || (recordLanguage === uiLang ? (m.title || "") : "");
  const imdbPlotFallback = String(m.imdb_extra_fields?.Plot || m.imdb_extra_fields?.plot || m.imdb_extra_fields?.description || "").trim();
  let localizedOverview = m[`overview_${uiLang}`] || (recordLanguage === uiLang ? (m.overview || "") : "") || imdbPlotFallback;
  // Never leak an Arabic synopsis into Turkish/English cards when upstream language metadata is wrong.
  if (uiLang !== "ar" && /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/.test(String(localizedOverview))) localizedOverview = "";
  const trTitle = localizedTitle && localizedTitle !== original ? localizedTitle : "";
  const year = yearOf(m);
  const imdb = m.imdbRating || m.trakt_ratings?.imdb?.value || null;
  const imdbVotesFmt = formatVotes(m.imdbVotes || m.trakt_ratings?.imdb?.votes);
  const imdbIdForLink = m.imdbID || m.imdb_id || "";
  const uniqueLocalized = values => {
    const seen = new Set(); const out = [];
    for (const raw of (Array.isArray(values) ? values : [])) {
      const value = String(raw && typeof raw === "object" ? (raw.name || raw.label || raw.value || "") : raw ?? "").trim(); if (!value) continue;
      const localized = window.disfilmTranslate ? window.disfilmTranslate(value) : value;
      const key = String(localized).normalize("NFKC").toLocaleLowerCase(uiLang || "tr").replace(/[\s_-]+/g, " ").trim();
      if (!seen.has(key)) { seen.add(key); out.push(String(localized)); }
    }
    return out;
  };
  const genreAliases = {
    action: ["action", "aksiyon", "боевик"], adventure: ["adventure", "macera", "приключения"], animation: ["animation", "animated", "animasyon", "мультфильм", "анимация"], comedy: ["comedy", "komedi", "комедия"], crime: ["crime", "suç", "криминал"], documentary: ["documentary", "belgesel", "документальный", "документальное", "документальный фильм", "документальное кино"], drama: ["drama", "dram", "драма"], family: ["family", "aile", "семейный", "семейное"], fantasy: ["fantasy", "fantastik", "фэнтези"], history: ["history", "tarih", "история", "исторический"], horror: ["horror", "korku", "ужасы"], music: ["music", "müzik", "музыка"], mystery: ["mystery", "gizem", "детектив", "тайна"], romance: ["romance", "romantic", "romantik", "мелодрама", "романтика"], science_fiction: ["science fiction", "sci fi", "sci-fi", "bilim kurgu", "фантастика", "научная фантастика"], thriller: ["thriller", "gerilim", "триллер"], war: ["war", "savaş", "военный", "военное"], western: ["western", "vahşi batı", "вестерн"], reality_tv: ["reality tv", "reality", "реалити-шоу", "реалити", "реальное тв"], news: ["news", "haber", "новости"], sport: ["sport", "sports", "spor", "спорт"], talk_show: ["talk show", "sohbet programı", "ток-шоу", "ток шоу"], game_show: ["game show", "reality competition", "reality competition show", "reality competition / yarışma programı", "yarışma programı", "телевикторина", "телеигра", "игра"], tv_movie: ["tv movie", "tv film", "телефильм"], eastern: ["eastern", "восточный"], fan_film: ["fan film", "фан фильм", "фан-фильм"], indie: ["indie", "independent", "независимый фильм"], special_interest: ["special interest", "специальный интерес"], ceremonies: ["ceremonies", "ceremony", "церемонии", "церемония"], games: ["games", "game", "игры"], superhero: ["superhero", "супергерой"], anime: ["anime", "аниме"], film_noir: ["film noir", "noir", "нуар", "фильм нуар", "фильм-нуар"], disaster: ["disaster", "катастрофа", "фильм катастрофа", "фильм-катастрофа"], holiday: ["holiday", "праздник"], sporting_event: ["sporting event", "спортивное событие"], suspense: ["suspense", "саспенс"], short: ["short", "short film", "короткометражки", "короткометражка", "короткометражный фильм"], biography: ["biography", "биография", "биографический фильм"], kids: ["kids", "children", "детский", "дети"], concerts: ["concert", "concerts", "концерт", "концерты"], donghua: ["donghua", "дунхуа"], musical: ["musical", "мюзикл"], adult: ["adult", "эротика", "для взрослых"], other: ["other", "none", "другое", "прочее", "без жанра", "неизвестно"]
  };
  const genreOrder = ["action", "adventure", "animation", "comedy", "crime", "documentary", "drama", "family", "fantasy", "history", "horror", "music", "mystery", "romance", "science_fiction", "thriller", "war", "western", "adult", "tv_movie", "eastern", "fan_film", "indie", "special_interest", "ceremonies", "games", "superhero", "anime", "disaster", "holiday", "sporting_event", "suspense", "short", "biography", "kids", "concerts", "donghua", "musical", "game_show", "reality_tv", "news", "sport", "talk_show", "film_noir", "other"];
  const genreLabels = {
    tr: { action: "Aksiyon", adventure: "Macera", animation: "Animasyon", comedy: "Komedi", crime: "Suç", documentary: "Belgesel", drama: "Dram", family: "Aile", fantasy: "Fantastik", history: "Tarih", horror: "Korku", music: "Müzik", mystery: "Gizem", romance: "Romantik", science_fiction: "Bilim Kurgu", thriller: "Gerilim", war: "Savaş", western: "Vahşi Batı", adult: "Yetişkin", tv_movie: "TV Filmi", eastern: "Doğu Sineması", biography: "Biyografik Dram", kids: "Çocuk", concerts: "Konserler", fan_film: "Hayran Filmi", indie: "Bağımsız Film", special_interest: "Özel İlgi", ceremonies: "Törenler", games: "Oyunlar", superhero: "Süper Kahraman", anime: "Anime", disaster: "Felaket", holiday: "Tatil", sporting_event: "Spor Etkinliği", suspense: "Merak", short: "Kısa Film", donghua: "Çin Animasyonu", musical: "Müzikal", game_show: "Yarışma Programı", reality_tv: "Gerçeklik Programı", news: "Haber", sport: "Spor", talk_show: "Söyleşi Programı", film_noir: "Kara Film", other: "Diğer" },
    en: { action: "Action", adventure: "Adventure", animation: "Animation", comedy: "Comedy", crime: "Crime", documentary: "Documentary", drama: "Drama", family: "Family", fantasy: "Fantasy", history: "History", horror: "Horror", music: "Music", mystery: "Mystery", romance: "Romance", science_fiction: "Science Fiction", thriller: "Thriller", war: "War", western: "Western", adult: "Adult", tv_movie: "TV Movie", eastern: "Eastern", fan_film: "Fan Film", indie: "Independent Film", special_interest: "Special Interest", ceremonies: "Ceremonies", games: "Games", superhero: "Superhero", anime: "Anime", disaster: "Disaster", holiday: "Holiday", sporting_event: "Sporting Event", suspense: "Suspense", short: "Short Film", biography: "Biography", kids: "Kids", concerts: "Concerts", donghua: "Donghua", musical: "Musical", game_show: "Game Show", reality_tv: "Reality TV", news: "News", sport: "Sport", talk_show: "Talk Show", film_noir: "Film Noir", other: "Other" },
    ar: { action: "أكشن", adventure: "مغامرة", animation: "رسوم متحركة", comedy: "كوميديا", crime: "جريمة", documentary: "وثائقي", drama: "دراما", family: "عائلي", fantasy: "خيال", history: "تاريخ", horror: "رعب", music: "موسيقى", mystery: "غموض", romance: "رومانسي", science_fiction: "خيال علمي", thriller: "تشويق", war: "حرب", western: "ويسترن", game_show: "مسابقة", reality_tv: "تلفزيون الواقع", news: "أخبار", sport: "رياضة", talk_show: "برنامج حواري" }
  };
  const normalizeGenre = value => String(value || "").normalize("NFKC").toLocaleLowerCase().replace(/[\s_-]+/g, " ").trim();
  const genreKeyByAlias = new Map(Object.entries(genreAliases).flatMap(([key, aliases]) => aliases.map(alias => [normalizeGenre(alias), key])));
  const rawGenres = (Array.isArray(m.genres) ? m.genres : []).map(item => typeof item === "string" ? item : item?.name || item?.label || "").filter(Boolean);
  const genreKeys = new Set(); const unknownGenres = [];
  for (const value of rawGenres) { const key = genreKeyByAlias.get(normalizeGenre(value)); if (key) genreKeys.add(key); else { const label = window.disfilmTranslate ? window.disfilmTranslate(value) : value; if (!unknownGenres.some(item => normalizeGenre(item) === normalizeGenre(label))) unknownGenres.push(label); } }
  const genreLocale = String(uiLang || "tr").slice(0,2);
  const genres = [...genreOrder.filter(key => genreKeys.has(key)).map(key => genreLabels[genreLocale]?.[key] || genreLabels.en[key]), ...unknownGenres].join(", ");
  const countries = uniqueLocalized((Array.isArray(m.production_countries) ? m.production_countries : []).map(x => localizedCountry(shortCountry(x)))).join(", ");
  const langs = Array.isArray(m.spoken_languages) ? m.spoken_languages.join(", ") : "";
  const origLangCode = m.original_language || "";
  const origLangLabel = langLabel(origLangCode);
  const directors = Array.isArray(m.director) && m.director.length ? m.director : (m.omdb_directors ? m.omdb_directors.split(",").map(s => ({ name: s.trim(), profile_path: null })) : []);
  const writers = Array.isArray(m.writers) ? m.writers : [];
  const actors = Array.isArray(m.cast) && m.cast.length ? m.cast : (Array.isArray(m.actors) ? m.actors.map(n => ({ name: n, profile_path: null })) : []);
  const producers = Array.isArray(m.producers) ? m.producers : [];
  const companies = Array.isArray(m.production_companies) ? m.production_companies : [];
  const keywords = Array.isArray(m.keywords) ? m.keywords : [];
  const userRating = m.user_rating != null ? m.user_rating : null;
  const siteRating = m.site_rating != null ? Number(m.site_rating) : null;
  const siteRatingCount = m.site_rating_count != null ? Number(m.site_rating_count) : 0;
  const topRows = [];
  const sourceInfoButton = (field, label) => `<button type="button" class="field-source-info" data-field-source="${esc(field)}" title="${esc(label)} bilgisinin kaynağını göster" aria-label="${esc(label)} kaynak bilgisi">i</button>`;
  const refreshIcon = (field, label) => `<button type="button" class="rating-refresh" data-field-refresh="${esc(field)}" title="${esc(label)} alanını yenile" aria-label="${esc(label)} alanını yenile">↻</button>${sourceInfoButton(field, label)}`;
  const yearHtml = year
    ? `<span class="film-year">${esc(year)} ${refreshIcon("release_date", "Yıl")}</span>`
    : `<span class="film-year"><button type="button" class="field-refresh-empty" data-field-refresh="release_date" title="Yılı yenile">?</button>${sourceInfoButton("release_date", "Yıl")}</span>`;
  const runtimeHtml = m.runtime != null
    ? `<span class="film-runtime">${esc(m.runtime)} ${uiLang === "ar" ? "دقيقة" : uiLang === "en" ? "min" : "dk"} ${refreshIcon("runtime", "Süre")}</span>`
    : `<span class="film-runtime"><button type="button" class="field-refresh-empty" data-field-refresh="runtime" title="Süreyi yenile">?</button>${sourceInfoButton("runtime", "Süre")}</span>`;
  topRows.push(`<span class="film-year-runtime">${yearHtml}<span class="film-year-runtime-separator" aria-hidden="true">•</span>${runtimeHtml}</span>`);
  const imdbVotesMissingClass = (m._field_sources?.imdbVotes || m.omdb_ratings) ? "rating-no-score" : "rating-not-fetched";
  const imdbVotesHtml = imdbVotesFmt
    ? `<button type="button" class="rating-votes imdb-votes" style="font-weight:700;" data-imdb-vote-distribution="1" data-imdb-id="${esc(imdbIdForLink)}" title="IMDb oy dağılımını göster">${esc(imdbVotesFmt)}</button>`
    : `<button type="button" class="rating-votes imdb-votes rating-votes-missing field-refresh-empty" data-field-refresh="imdb_rating_bundle" title="IMDb oy sayısını yenile">?</button>`;
  if (imdb) {
    const imdbScoreGroup = `<span class="imdb-score-group"><span class="imdb-brand">IMDb</span><span class="imdb-score-separator">•</span><span class="imdb-score-value">${esc(imdb)}</span></span>`;
    const imdbScore = imdbIdForLink ? `<a class="imdb-score-link" href="https://www.imdb.com/title/${esc(imdbIdForLink)}/" target="_blank" rel="noopener">${imdbScoreGroup}</a>` : imdbScoreGroup;
    topRows.push(`<span class="rating-badge-wrap imdb-rating-wrap"><span class="imdb-rating" style="display:inline-flex;align-items:center;gap:5px;padding:2px 6px;border-radius:4px;background:#F5C518;color:#000;font-family:Roboto,sans-serif;font-weight:700;">${imdbScore}${imdbVotesHtml}</span>${refreshIcon("imdb_rating_bundle", "IMDb puanı ve oy sayısı")}</span>`);
  } else {
    const missingClass = (m._field_sources?.imdbRating || m.omdb_ratings) ? "rating-no-score" : "rating-not-fetched";
    const missingScore = `<span class="imdb-rating imdb-rating-missing ${missingClass}" style="display:inline-flex;align-items:center;padding:2px 6px;border-radius:4px;background:#F5C518;color:#000;font-family:Roboto,sans-serif;font-weight:700;"><span class="imdb-score-group"><span class="imdb-brand">IMDb</span><span class="imdb-score-separator">•</span><button type="button" class="imdb-score-value rating-score-missing field-refresh-empty" data-field-refresh="imdb_rating_bundle" title="IMDb puanını yenile">?</button></span></span>`;
    topRows.push(`<span class="rating-badge-wrap imdb-rating-wrap"><span class="imdb-rating" style="display:inline-flex;align-items:center;gap:5px;padding:2px 6px;border-radius:4px;">${missingScore}${imdbVotesHtml}</span>${refreshIcon("imdb_rating_bundle", "IMDb puanı ve oy sayısı")}</span>`);
  }
  const ratingValue = key => {
    if (key === "trakt" && m.trakt_ratings?.trakt?.value != null) return m.trakt_ratings.trakt;
    const aliases = {
      rotten_tomatoes_tomatometer: ["tomatometer", "tomatoes", "rottentomatoes", "rottentomatoestomatometer"],
      rotten_tomatoes_popcornmeter: ["popcornmeter", "rottentomatoespopcornmeter"],
      metacritic_metascore: ["metascore", "metacritic", "metacriticmetascore"],
      metacritic_user_score: ["userscore", "metacriticuser", "metacriticuserscore", "userscoremetacritic"],
      letterboxd: ["letterboxd"], trakt: ["trakt"], rogerebert: ["rogerebert"]
    };
    const mdRatings = m.mdblist?.ratings || m.mdblist_ratings?.ratings || m.mdblist_ratings || {};
    const traktRatings = m.trakt_ratings || {};
    const mdblistValue = mdRatings[key] ?? (aliases[key] || []).map(alias => mdRatings[alias]).find(value => value != null) ?? m.mdblist?.[key] ?? (aliases[key] || []).map(alias => m.mdblist?.[alias]).find(value => value != null);
    if (mdblistValue != null && mdblistValue !== "") {
      if (typeof mdblistValue !== "object") return { value: mdblistValue, source: "mdblist" };
      const normalizedMDBListRating = { ...mdblistValue, value: mdblistValue.value ?? mdblistValue.rating ?? mdblistValue.score ?? null };
      if (normalizedMDBListRating.value != null || normalizedMDBListRating.votes != null) return normalizedMDBListRating;
    }
    if (key === "metacritic_metascore" && m.metascore != null && m.metascore !== "N/A") return { value: String(m.metascore), votes: m.metascore_votes ?? null, source: "imdb" };
    const omdbValue = m.omdb_ratings?.[key];
    if (omdbValue != null && omdbValue !== "N/A") return { value: String(omdbValue).replace(/%/g, ""), votes: null, source: "omdb" };
    const traktValue = traktRatings[key] ?? (aliases[key] || []).map(alias => traktRatings[alias]).find(value => value != null);
    if (traktValue?.value != null) return traktValue;
    const crawloraValue = m.crawlora_ratings?.[key];
    if (crawloraValue?.value != null) return crawloraValue;
    return null;
  };
  const scoreNumber = rating => {
    if (rating?.value == null) return null;
    const numericText = String(rating.value).replace(/[^0-9.+-]/g, "");
    return numericText ? Number(numericText) : NaN;
  };
  const scoreText = (rating, suffix = "", prefix = "") => rating?.value == null || !Number.isFinite(scoreNumber(rating)) ? "?" : `${prefix}${rating.value}${suffix}`;
  const scoreTextOneDecimal = rating => rating?.value == null || !Number.isFinite(scoreNumber(rating)) ? "?" : scoreNumber(rating).toFixed(1);
  const missingScoreButton = (field, label) => `<button type="button" class="rating-score-missing field-refresh-empty" data-field-refresh="${esc(field)}" title="${esc(label)} puanını yenile">?</button>`;
  const scoreDisplay = (rating, text, field, label) => rating?.value == null || !Number.isFinite(scoreNumber(rating)) ? missingScoreButton(field, label) : esc(text);
  const ratingState = key => {
    const rating = ratingValue(key);
    const sourceKnown = !!rating || m._field_sources?.[key] === "mdblist" || m._field_sources?.[key] === "trakt" || !!m.crawlora_ratings?.[key];
    const hasScore = !!rating && Number.isFinite(scoreNumber(rating));
    return { rating, stateClass: sourceKnown && !hasScore ? "rating-no-score" : (!sourceKnown ? "rating-not-fetched" : "") };
  };
  const voteCount = rating => rating?.votes != null ? formatVotes(rating.votes) : null;
  const cardRefresh = (field, label) => `<button type="button" class="rating-refresh score-card-refresh" data-field-refresh="${esc(field)}" title="${esc(label)} puanını yenile" aria-label="${esc(label)} puanını yenile">↻</button>${sourceInfoButton(field, label)}`;
  const scoreCard = ({ key, label, logo, logoText = "", secondaryLogo = "", href, className, stateClass = "", scoreHtml, count, countColor = "#666666", countIcon = "🗳️", borderColor = null, refreshKey = key, reviewSource = "", reviewType = "", hideBrand = false, hideLogo = false, groupedChild = false, countLabel = null, description = "" }) => {
    const border = borderColor ? `border-color:${borderColor};` : "";
    const logoMarkup = hideLogo ? "" : (logoText
      ? `<a class="score-card-meta-logo${hideBrand ? " score-card-meta-logo-only" : ""}" href="${href}" target="_blank" rel="noopener">${hideBrand ? "" : `<img class="score-card-metacritic-brand" src="${logo}" alt="Metacritic" loading="lazy">`}<img class="score-card-meta-source" src="${secondaryLogo}" alt="${esc(logoText)}" loading="lazy">${description ? `<span class="score-card-meta-description">${esc(description)}</span>` : ""}</a>`
      : `<a class="score-card-logo" href="${href}" target="_blank" rel="noopener"><img src="${logo}" alt="${esc(label)}" loading="lazy"></a>`);
    const countText = count == null ? "?" : String(count);
    const countValue = count == null ? "" : `<span class="score-card-count-number">${esc(countText)}</span>`;
    const cleanCountIcon = typeof countIcon === "string" ? countIcon.trim() : "";
    const countMarkup = countLabel
      ? (count == null ? "" : `<span class="score-card-count-wrap score-card-count-text-label">${countValue}${String(key).startsWith("metacritic_") ? " " : ""}<span class="score-card-count-label">${esc(countLabel)}</span></span>`)
      : (cleanCountIcon
        ? (count == null && cleanCountIcon !== "✒️" ? "" : `<span class="score-card-count-wrap ${countText ? "" : "score-card-count-no-number"} ${cleanCountIcon === "✒️" ? "score-card-count-centered-icon" : ""}">${countValue}<span class="score-card-count-icon" aria-hidden="true">${esc(cleanCountIcon)}</span></span>`)
        : countValue);
    const reviewsButton = ""; // Yorumlar tek merkezî film-kartı sekmesinden, kaynak bazında talep üzerine açılır.
    return `<article class="score-card ${className} ${stateClass}${groupedChild ? " score-card-grouped-child" : ""}" data-rating-source="${esc(key)}" style="${border}">
      ${logoMarkup}
      <div class="score-card-middle">${scoreHtml}${reviewsButton}</div>
      <div class="score-card-footer">${cardRefresh(refreshKey, label)}<span class="score-card-count" style="color:${countColor};">${countMarkup}</span><span class="score-card-footer-spacer" aria-hidden="true"></span></div>
    </article>`;
  };

  const rt = ratingState("rotten_tomatoes_tomatometer");
  const rtN = scoreNumber(rt.rating);
  const rtBorder = rtN == null ? "#E6E6E6" : rtN >= 75 ? "#F2C718" : rtN >= 60 ? "#FFE400" : "#0AC855";
  const asObject = value => value && typeof value === "object" ? value : null;
  const mdRatingRoot = m.mdblist?.ratings || m.mdblist_ratings?.ratings || m.mdblist_ratings || {};
  const rtDetail = m.crawlora_ratings?.rotten_tomatoes_detail || m.rotten_tomatoes_detail || {};
  const rtAudience = rtDetail.audience_score || rtDetail.audience || {};
  const rtCritics = rtDetail.critics_score || rtDetail.critics || {};
  const rtScores = rtDetail.scores || {};
  const rtRoots = [
    rt.rating,
    mdRatingRoot.rotten_tomatoes_tomatometer, mdRatingRoot.tomatometer, mdRatingRoot.tomatoes,
    m.mdblist?.rotten_tomatoes_tomatometer, m.mdblist?.tomatometer,
    m.trakt_ratings?.rotten_tomatoes_tomatometer, m.trakt_ratings?.tomatometer, m.trakt_ratings?.rotten_tomatoes?.critics,
    m.omdb_ratings?.rotten_tomatoes_tomatometer, m.omdb_ratings?.tomatometer,
    m.crawlora_ratings?.rotten_tomatoes_tomatometer, m.rotten_tomatoes_tomatometer,
    rtCritics, rtDetail, m.crawlora_ratings?.rotten_tomatoes_search_result
  ].map(asObject).filter(Boolean);
  const sourceMetadataRoots = [mdRatingRoot, m.mdblist, m.mdblist_ratings, m.trakt_ratings, m.omdb_ratings, m.crawlora_ratings].map(asObject).filter(Boolean);
  const popRoots = [
    mdRatingRoot.rotten_tomatoes_popcornmeter, mdRatingRoot.popcornmeter,
    m.mdblist?.rotten_tomatoes_popcornmeter, m.mdblist?.popcornmeter,
    m.trakt_ratings?.rotten_tomatoes_popcornmeter, m.trakt_ratings?.popcornmeter, m.trakt_ratings?.rotten_tomatoes?.audience,
    m.omdb_ratings?.rotten_tomatoes_popcornmeter, m.omdb_ratings?.popcornmeter,
    m.crawlora_ratings?.rotten_tomatoes_popcornmeter, m.rotten_tomatoes_popcornmeter,
    rtAudience, rtDetail, rtScores.audience_verified, rtScores.audience_all
  ].map(asObject).filter(Boolean);
  const hasTrueFlag = (roots, keys) => {
    const seen = new Set();
    const visit = (value, depth = 0) => {
      if (!value || typeof value !== "object" || depth > 4 || seen.has(value)) return false;
      seen.add(value);
      for (const [key, child] of Object.entries(value)) {
        if (keys.includes(key) && (child === true || child === 1 || ["true", "1", "yes"].includes(String(child || "").trim().toLowerCase()))) return true;
        if (child && typeof child === "object" && visit(child, depth + 1)) return true;
      }
      return false;
    };
    return roots.some(root => visit(root));
  };
  const maxNumber = values => {
    const numbers = values.map(value => {
      if (value == null || value === "") return NaN;
      if (typeof value === "number") return value;
      const match = String(value).replace(/,/g, "").match(/\d+(?:\.\d+)?/);
      return match ? Number(match[0]) : NaN;
    }).filter(value => Number.isFinite(value) && value >= 0);
    return numbers.length ? Math.max(...numbers) : null;
  };
  const releaseKinds = roots => roots.flatMap(root => [root.release_type, root.releaseType, root.theatrical_release_type, root.release_category, root.distribution_type, root.release?.type, root.theatrical_release?.type]).filter(value => typeof value === "string").map(value => value.toLowerCase());
  const releaseThreshold = roots => {
    const kinds = releaseKinds(roots);
    if (kinds.some(value => /limited|platform|streaming/.test(value))) return 40;
    return 80;
  };
  const rtReviewCount = maxNumber([
    rt.rating?.review_count, rt.rating?.reviews, rt.rating?.critic_reviews, rt.rating?.votes, ...rtRoots.flatMap(root => [root.review_count, root.reviews, root.critic_reviews, root.critics_review_count, root.votes, root.count]),
    rtScores.critics_all?.review_count, rtScores.critics_all?.count, rtScores.all_critics?.review_count
  ]) ?? 0;
  const rtTopCriticCount = maxNumber([
    ...[...rtRoots, ...sourceMetadataRoots].flatMap(root => [root.top_critic_review_count, root.top_critics_review_count, root.top_critics_reviews, root.top_critics_count, root.top_critics?.review_count, root.top_critics?.count, root.top_critics?.reviews, root.top_critics]),
    rtScores.top_critics?.review_count, rtScores.top_critics?.count, rtDetail.top_critics?.review_count
  ]);
  const rtCertifiedDirect = hasTrueFlag([...rtRoots, mdRatingRoot, m.mdblist, m.mdblist_ratings, m.trakt_ratings, m.omdb_ratings, m.crawlora_ratings], ["certified_fresh", "certifiedFresh", "certified"]);
  const rtCertifiedFallback = rtN != null && rtN >= 75 && rtReviewCount >= releaseThreshold([...rtRoots, ...sourceMetadataRoots]) && (rtTopCriticCount == null || rtTopCriticCount >= 5);
  const rtCertifiedFresh = rtN != null && (rtCertifiedDirect || rtCertifiedFallback);
  const rtIcon = rtN == null ? "" : rtCertifiedFresh ? "certified_fresh.svg" : rtN >= 60 ? "rt_rt.svg" : "rt_gt.svg";
  const rtScore = `<div class="score-card-rt-row">${rtIcon ? `<img class="score-card-rt-icon${rtCertifiedFresh ? " score-card-special-badge" : ""}" src="/assets/source-logos/${rtIcon}" alt="${rtCertifiedFresh ? "Certified Fresh" : ""}">` : ""}<strong class="score-card-rt-value${rtN === 100 ? " score-card-perfect-100" : ""}">${scoreDisplay(rt.rating, scoreText(rt.rating, "%"), "rotten_tomatoes_tomatometer", "Tomatometer")}</strong></div><span class="score-card-label">Tomatometer</span>`;

  const popcornState = ratingState("rotten_tomatoes_popcornmeter");
  // Crawlora may return the audience score only inside its detail payload on the
  // initial movie response; normalize that nested value before rendering the card.
  const popDetailCandidates = [
    popcornState.rating,
    rtAudience,
    rtScores.audience_verified,
    rtScores.audience_all,
    rtDetail
  ].filter(value => value && typeof value === "object");
  const popDetailRating = popDetailCandidates.find(value =>
    value.value != null || value.rating != null || value.score != null || value.percentage != null
  );
  const popcornRating = popcornState.rating || (popDetailRating ? {
    ...popDetailRating,
    value: popDetailRating.value ?? popDetailRating.rating ?? popDetailRating.score ?? popDetailRating.percentage,
    votes: popDetailRating.votes ?? popDetailRating.vote_count ?? popDetailRating.rating_count ?? popDetailRating.verified_votes ?? null,
    source: "crawlora"
  } : null);
  const popcorn = { ...popcornState, rating: popcornRating,
    stateClass: popcornRating && Number.isFinite(scoreNumber(popcornRating)) ? "" : popcornState.stateClass };
  if (popcorn.rating) popRoots.unshift(popcorn.rating);
  const popN = scoreNumber(popcorn.rating);
  const popBorder = popN == null ? "#E6E6E6" : popN >= 90 ? "#22A7A1" : popN >= 60 ? "#FFE400" : "#516464";
  const popVerifiedDirect = hasTrueFlag([
    ...popRoots, mdRatingRoot, m.mdblist, m.mdblist_ratings, m.trakt_ratings, m.omdb_ratings,
    m.crawlora_ratings, m.crawlora_ratings?.rotten_tomatoes_detail,
    m.crawlora_ratings?.rotten_tomatoes_detail?.audience_score,
    m.crawlora_ratings?.rotten_tomatoes_detail?.scores?.audience_verified
  ], ["verified_hot", "verifiedHot"]);
  const popVerifiedVotes = maxNumber([
    popcorn.rating?.verified_votes, popcorn.rating?.verified_vote_count, popcorn.rating?.verified_rating_count, popcorn.rating?.verified_ratings,
    ...[...popRoots, ...sourceMetadataRoots].flatMap(root => [root.verified_votes, root.verified_vote_count, root.verified_rating_count, root.verified_ratings, root.banded_rating_count, root.audience_verified?.banded_rating_count, root.audience_verified?.verified_votes, root.audience_verified?.verified_vote_count, root.audience_verified?.review_count, root.audience_verified?.rating_count, root.audience_verified?.votes]),
    rtAudience.banded_rating_count, rtAudience.verified_votes, rtAudience.verified_vote_count, rtAudience.verified_rating_count, rtAudience.verified_ratings,
    rtScores.audience_verified?.banded_rating_count, rtScores.audience_verified?.verified_votes, rtScores.audience_verified?.verified_vote_count, rtScores.audience_verified?.review_count, rtScores.audience_verified?.rating_count, rtScores.audience_verified?.votes
  ]);
  const popVerifiedSignal = [...popRoots, ...sourceMetadataRoots].some(root => root.verified === true || root.verified === 1 || ["true", "1", "yes"].includes(String(root.verified || "").trim().toLowerCase()) || root.score_type === "VERIFIED" || root.rating_type === "VERIFIED") || rtAudience.score_type === "VERIFIED" || (popVerifiedVotes != null && popVerifiedVotes > 0);
  const popFallbackVotes = popVerifiedVotes ?? (popVerifiedSignal ? maxNumber([...popRoots, ...sourceMetadataRoots].flatMap(root => [root.votes, root.rating_count, root.vote_count])) : null);
  const popVoteThreshold = releaseThreshold([...popRoots, ...sourceMetadataRoots]) === 40 ? 250 : 500;
  const popVerifiedHot = popVerifiedDirect || (popN != null && popN >= 90 && popFallbackVotes != null && popFallbackVotes >= popVoteThreshold);
  const popIcon = popN == null ? "" : popVerifiedHot ? "verified_hot.png" : popN >= 60 ? "rt_rp.svg" : "rt_gp.svg";
  const popScore = `<div class="score-card-rt-row">${popIcon ? `<img class="score-card-rt-icon${popVerifiedHot ? " score-card-special-badge" : ""}" src="/assets/source-logos/${popIcon}" alt="${popVerifiedHot ? "Verified Hot" : ""}">` : ""}<strong class="score-card-rt-value${popN === 100 ? " score-card-perfect-100" : ""}">${scoreDisplay(popcorn.rating, scoreText(popcorn.rating, "%"), "rotten_tomatoes_popcornmeter", "Popcornmeter")}</strong></div><span class="score-card-label">Popcornmeter</span>`;

  const meta = ratingState("metacritic_metascore");
  const metaN = scoreNumber(meta.rating);
  const metaTone = metaN == null ? "score-neutral" : metaN >= 61 ? "score-green" : metaN >= 40 ? "score-yellow" : "score-red";
  const sentimentText = (score, scale, votes) => {
    if (score == null || !Number.isFinite(score) || Number(votes || 0) < 4) return "";
    let key = score >= (scale === 100 ? 81 : 8.1) ? "universal" : score >= (scale === 100 ? 61 : 6.1) ? "favorable" : score >= (scale === 100 ? 40 : 4.0) ? "mixed" : score >= (scale === 100 ? 20 : 2.0) ? "unfavorable" : "dislike";
    const labels = {
      universal: { tr: "Evrensel Beğeni", en: "Universal Acclaim", ar: "إشادة عالمية" },
      favorable: { tr: "Genel Olumlu", en: "Generally Favorable", ar: "إيجابي عموماً" },
      mixed: { tr: "Karışık veya Ortalama", en: "Mixed or Average", ar: "مختلط أو متوسط" },
      unfavorable: { tr: "Genel Olumsuz", en: "Generally Unfavorable", ar: "سلبي عموماً" },
      dislike: { tr: "Aşırı Olumsuz", en: "Overwhelming Dislike", ar: "رفض شديد" }
    };
    return labels[key][uiLang === "ar" ? "ar" : uiLang === "en" ? "en" : "tr"];
  };
  const metaSentiment = sentimentText(metaN, 100, meta.rating?.votes);
  const userScore = ratingState("metacritic_user_score");
  const userN = scoreNumber(userScore.rating);
  const userTone = userN == null ? "score-neutral" : userN >= 7.5 ? "score-green" : userN >= 5 ? "score-yellow" : "score-red";
  const userSentiment = sentimentText(userN, 10, userScore.rating?.votes);
  const metaRoots = [
    meta.rating,
    mdRatingRoot.metacritic_metascore, mdRatingRoot.metascore, mdRatingRoot.metacritic,
    m.mdblist?.metacritic_metascore, m.mdblist?.metascore,
    m.trakt_ratings?.metacritic_metascore, m.trakt_ratings?.metascore,
    m.omdb_ratings?.metacritic_metascore, m.omdb_ratings?.metascore,
    m.crawlora_ratings?.metacritic_metascore, m.metacritic_metascore,
    m.crawlora_ratings?.metacritic_detail, m.metacritic_detail,
    m.mdblist?.metacritic_detail, m.mdblist_ratings?.metacritic_detail, m.trakt_ratings?.metacritic_detail, m.omdb_ratings?.metacritic_detail
  ].map(asObject).filter(Boolean);
  const mustSeeDirect = hasTrueFlag([...metaRoots, mdRatingRoot, m.mdblist, m.mdblist_ratings, m.trakt_ratings, m.omdb_ratings, m.crawlora_ratings], ["must_see", "mustSee"]);
  const metaReviewCount = maxNumber([meta.rating?.review_count, meta.rating?.votes, ...metaRoots.flatMap(root => [root.review_count, root.reviews, root.critic_reviews, root.votes, root.count, root.metascore_review_count])]);
  const mustSee = mustSeeDirect || (metaN != null && metaN >= 81 && metaReviewCount != null && metaReviewCount >= 15);
  const metaScore = `<div class="score-card-meta-score-row">${mustSee ? `<img class="score-card-must-see" src="/assets/source-logos/must_see.svg" alt="Must See" title="Must See">` : ""}<strong class="score-card-metacritic ${metaTone}${metaN === 100 ? " score-card-perfect-100" : ""}">${scoreDisplay(meta.rating, scoreText(meta.rating), "metacritic_metascore", "Metascore")}</strong></div>`;
  const userScoreHtml = `<strong class="score-card-metacritic score-card-user ${userTone}">${scoreDisplay(userScore.rating, scoreTextOneDecimal(userScore.rating), "metacritic_user_score", "User Score")}</strong>`;

  const letterboxd = ratingState("letterboxd");
  const lbN = scoreNumber(letterboxd.rating);
  const lbStars = Array.from({ length: 5 }, (_, i) => {
    const fill = lbN == null ? 0 : Math.max(0, Math.min(1, lbN - i));
    return `<span class="score-card-lb-star" style="--star-fill:${fill * 100}%">★</span>`;
  }).join("");
  const lbScore = `<strong class="score-card-letterboxd">${scoreDisplay(letterboxd.rating, scoreTextOneDecimal(letterboxd.rating), "letterboxd", "Letterboxd")}</strong><div class="score-card-lb-stars">${lbStars}</div>`;

  const tmdbRaw = m.vote_average == null ? (m.trakt_ratings?.tmdb?.value == null ? null : Number(m.trakt_ratings.tmdb.value)) : Number(m.vote_average);
  const tmdbPercent = tmdbRaw != null && Number.isFinite(tmdbRaw) && tmdbRaw > 0 && tmdbRaw <= 10 ? Math.round(tmdbRaw * 10) : null;
  const tmdbColor = tmdbPercent == null ? "#FFFFFF" : tmdbPercent >= 70 ? "#21D07A" : tmdbPercent >= 40 ? "#D2D531" : "#DB2360";
  const tmdbTrack = tmdbPercent == null ? "#45515C" : tmdbPercent >= 70 ? "#204529" : tmdbPercent >= 40 ? "#423D0F" : "#571435";
  const tmdbCirc = 113.1;
  const tmdbOffset = tmdbPercent == null ? tmdbCirc : tmdbCirc - (tmdbCirc * tmdbPercent) / 100;
  const tmdbScore = `<div class="score-card-tmdb-ring"><svg viewBox="0 0 42 42" aria-hidden="true"><circle cx="21" cy="21" r="18" fill="none" stroke="${tmdbTrack}" stroke-width="3.5"></circle><circle cx="21" cy="21" r="18" fill="none" stroke="${tmdbColor}" stroke-width="3.5" stroke-dasharray="${tmdbCirc}" stroke-dashoffset="${tmdbOffset}" stroke-linecap="round"></circle></svg><strong class="${tmdbPercent === 100 ? "score-card-perfect-100" : ""}">${tmdbPercent == null ? missingScoreButton("tmdb_rating_bundle", "TMDB") : `${tmdbPercent}<sup>%</sup>`}</strong></div>`;
  const tmdbStateClass = tmdbPercent == null ? (m.id != null ? "rating-no-score" : "rating-not-fetched") : "";

  const trakt = ratingState("trakt");
  const traktScore = `<div class="score-card-trakt-row"><svg class="score-card-trakt-heart" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg><strong class="score-card-trakt-value${scoreNumber(trakt.rating) === 100 ? " score-card-perfect-100" : ""}">${scoreDisplay(trakt.rating, scoreText(trakt.rating, "%"), "trakt", "Trakt")}</strong></div>`;

  const rogerebert = ratingState("rogerebert");
  const reN = scoreNumber(rogerebert.rating);
  const reStars = Array.from({ length: 4 }, (_, i) => {
    const fill = reN == null ? 0 : Math.max(0, Math.min(1, reN - i));
    const starId = `ebert-star-${esc(m.id)}-${i}`;
    return `<svg class="score-card-ebert-star" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${starId}" x1="0" y1="0" x2="100%" y2="0"><stop offset="${fill * 100}%" stop-color="#C5A059"/><stop offset="${fill * 100}%" stop-color="transparent"/></linearGradient></defs><path d="M12 1.8 14.9 8.4 22.1 9.1 16.7 13.9 18.2 21 12 17.3 5.8 21 7.3 13.9 1.9 9.1 9.1 8.4Z" fill="url(#${starId})" stroke="#C5A059" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
  }).join("");
  const reScore = `<div class="score-card-ebert-stars">${reStars}</div><strong class="score-card-ebert-value">${scoreDisplay(rogerebert.rating, scoreText(rogerebert.rating, " / 4"), "rogerebert", "Roger Ebert")}</strong>`;

  const ratingStripHtml = [
    `<section class="score-card-panel score-card-panel-rt"><a class="score-card-panel-logo" href="https://rottentomatoes.com" target="_blank" rel="noopener"><img src="/assets/source-logos/rt_logo.png" alt="Rotten Tomatoes" loading="lazy"></a><div class="score-card-panel-items score-card-panel-items-rt">${scoreCard({ key: "rotten_tomatoes_tomatometer", label: "Tomatometer", logo: "/assets/source-logos/rt_logo.png", href: "https://rottentomatoes.com", className: "score-card-rt", stateClass: rt.stateClass, scoreHtml: rtScore, count: voteCount(rt.rating), countColor: "#2B71C4", countLabel: "Görüş", reviewSource: "rottentomatoes", reviewType: "critics", hideLogo: true, groupedChild: true })}${scoreCard({ key: "rotten_tomatoes_popcornmeter", label: "Popcornmeter", logo: "/assets/source-logos/rt_logo.png", href: "https://rottentomatoes.com", className: "score-card-rt", stateClass: popcorn.stateClass, scoreHtml: popScore, count: voteCount(popcorn.rating), countColor: "#2B71C4", countLabel: "Oy", reviewSource: "rottentomatoes", reviewType: "audience", hideLogo: true, groupedChild: true })}</div></section>`,
    `<section class="score-card-panel score-card-panel-meta"><a class="score-card-panel-logo" href="https://metacritic.com" target="_blank" rel="noopener"><img src="/assets/source-logos/metacritic_1.png" alt="Metacritic" loading="lazy"></a><div class="score-card-panel-items score-card-panel-items-meta">${scoreCard({ key: "metacritic_metascore", label: "Metascore", logo: "/assets/source-logos/metacritic_1.png", secondaryLogo: "/assets/source-logos/metascore.svg", logoText: "Metascore", href: "https://metacritic.com", className: "score-card-meta", stateClass: meta.stateClass, scoreHtml: metaScore, hideBrand: true, count: voteCount(meta.rating), countColor: "#1B6EC2", countLabel: "Eleştiri", description: metaSentiment, reviewSource: "metacritic", reviewType: "critic", groupedChild: true })}${scoreCard({ key: "metacritic_user_score", label: "User Score", logo: "/assets/source-logos/metacritic_1.png", secondaryLogo: "/assets/source-logos/userscore.svg", logoText: "User Score", href: "https://metacritic.com", className: "score-card-meta", stateClass: userScore.stateClass, scoreHtml: userScoreHtml, hideBrand: true, count: voteCount(userScore.rating), countColor: "#1B6EC2", countLabel: "oy", description: userSentiment, reviewSource: "metacritic", reviewType: "user", groupedChild: true })}</div></section>`,
    scoreCard({ key: "tmdb", label: "TMDB", logo: "/assets/source-logos/tmdb2.svg", href: "https://themoviedb.org", className: "score-card-tmdb", stateClass: tmdbStateClass, scoreHtml: tmdbScore, count: (m.vote_count ?? m.trakt_ratings?.tmdb?.votes) != null ? formatVotes(m.vote_count ?? m.trakt_ratings?.tmdb?.votes) : null, countColor: "#01B4E4", countIcon: "🗳️", refreshKey: "tmdb_rating_bundle" }),
    scoreCard({ key: "letterboxd", label: "Letterboxd", logo: "/assets/source-logos/letterboxd_logo.png", href: "https://letterboxd.com", className: "score-card-lb", stateClass: letterboxd.stateClass, scoreHtml: lbScore, count: voteCount(letterboxd.rating), countColor: "#40BCF4", countIcon: "🗳️", reviewSource: "letterboxd", reviewType: "" }),
    scoreCard({ key: "trakt", label: "Trakt", logo: "/assets/source-logos/trakt-logo.svg", href: "https://trakt.tv", className: "score-card-trakt", stateClass: trakt.stateClass, scoreHtml: traktScore, count: voteCount(trakt.rating), countColor: "#39264D", countIcon: "🗳️", reviewSource: "trakt", reviewType: "" }),
    scoreCard({ key: "rogerebert", label: "Roger Ebert", logo: "/assets/source-logos/refl.png", href: "https://rogerebert.com", className: "score-card-ebert", stateClass: rogerebert.stateClass, scoreHtml: reScore, count: "", countColor: "#666666", countIcon: "✒️" })
  ].join("");
  topRows.push(genres ? `<span class="film-genres">${esc(genres)} ${refreshIcon("genres", "Tür")}</span>` : `<span class="film-genres"><button type="button" class="field-refresh-empty" data-field-refresh="genres" title="Film türlerini yenile">?</button>${sourceInfoButton("genres", "Film türleri")}</span>`);
  const countriesRow = `<div class="film-meta-line film-meta-line-countries"><span class="film-countries">${countries ? `${esc(countries)} ${refreshIcon("production_countries", "Yapım ülkesi")}` : `<button type="button" class="field-refresh-empty" data-field-refresh="production_countries" title="Yapım ülkelerini yenile">?</button>${sourceInfoButton("production_countries", "Yapım ülkeleri")}`}</span></div>`;
  if (directors.length) topRows.push(`<span class="film-director">${window.disfilmTranslate ? window.disfilmTranslate("Yönetmen") : "Yönetmen"}: ${personList(directors, true, "Yönetmen")} ${refreshIcon("director", "Yönetmen")}</span>`);
  else topRows.push(`<span class="film-director">${window.disfilmTranslate ? window.disfilmTranslate("Yönetmen") : "Yönetmen"}: <button type="button" class="field-refresh-empty" data-field-refresh="director" title="Yönetmeni yenile">?</button>${sourceInfoButton("director", "Yönetmen")}</span>`);
  const listBadges = renderMovieLists(m) + (m._sortLabel ? `<span class="list-badge" style="background:rgba(96,165,250,0.15);color:#60a5fa;">${esc(m._sortLabel)}</span>` : "");
  const tmdbUrl = m.id != null ? `https://www.themoviedb.org/movie/${m.id}` : "";
  const tmdbRatingHtml = m.vote_average != null ? `<a href="${tmdbUrl}" target="_blank" rel="noopener" style="color:#34d399;text-decoration:none;font-weight:700;">${Number(m.vote_average).toFixed(1)}</a> <em style="font-style:italic;opacity:0.75;font-weight:400;">(${m.vote_count != null ? formatVotes(m.vote_count) + (uiLang === "ar" ? " صوت" : uiLang === "en" ? " votes" : " oy") : "—"})</em>` : null;
  const imdbIdDisplay = imdbIdForLink ? (imdbIdForLink.startsWith("tt") ? imdbIdForLink : `tt${imdbIdForLink}`) : null;
  const siteRatingDetail = siteRating != null && siteRatingCount > 0
    ? `<span class="site-rating-badge" data-rating-stats-id="${esc(m.id)}" data-rating-stats-imdb="${esc(imdbIdForLink)}" style="color:#f472b6;font-weight:700;cursor:pointer;" title="Puan dağılımını gör">${esc(siteRating)} <em style="font-style:italic;opacity:0.75;font-weight:400;">(${siteRatingCount} oy)</em></span>`
    : null;

  const imdbSpecs = m.imdb_technical_specs?.data || m.imdb_technical_specs || {};
  const specValues = (root, keyPattern) => {
    const found = [];
    const visit = (value, depth = 0) => {
      if (depth > 4 || value == null) return;
      if (Array.isArray(value)) { for (const item of value) visit(item, depth + 1); return; }
      if (typeof value !== "object") return;
      for (const [key, child] of Object.entries(value)) {
        if (keyPattern.test(String(key).toLowerCase())) {
          const values = Array.isArray(child) ? child : [child];
          for (const item of values) {
            const text = typeof item === "string" || typeof item === "number" ? String(item) : item && typeof item === "object" ? String(item.name || item.value || item.format || item.description || "") : "";
            if (text && !found.includes(text)) found.push(text);
          }
        } else if (child && typeof child === "object") visit(child, depth + 1);
      }
    };
    visit(root); return found;
  };
  const imdbCameraFacts = specValues(imdbSpecs, /camera|cinematograph|shooting|film.?format|negative.?format|print.?format/);
  const imdbSoundFacts = specValues(imdbSpecs, /sound.?mix|sound.?format|audio.?format/);
  const imdbTechExtra = imdbCameraFacts.length ? `<div class="imdb-tech-facts"><strong>IMDb teknik bilgileri:</strong> ${imdbCameraFacts.map(esc).join(" · ")}</div>` : "";
  const imdbSoundExtra = imdbSoundFacts.length ? `<div class="imdb-tech-facts"><strong>IMDb ses formatı:</strong> ${imdbSoundFacts.map(esc).join(" · ")}</div>` : "";
  const imdbLocationRows = Array.isArray(m.imdb_filming_locations?.items) ? m.imdb_filming_locations.items : [];
  const locationText = item => {
    const raw = typeof item === "string" ? item : String(item?.location || item?.name || item?.place || item?.text || item?.description || "");
    return raw.replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/\s+/g, " ").trim();
  };
  const uniqueText = values => [...new Map(values.map(value => [value.normalize("NFKC").toLocaleLowerCase("tr-TR"), value])).values()];
  const imdbLocationText = uniqueText(imdbLocationRows.map(locationText).filter(Boolean));
  const otherLocationRows = uniqueText((Array.isArray(m.filming_locations) ? m.filming_locations : []).map(locationText).filter(Boolean));
  const locationSource = String(m._field_sources?.filming_locations || "").toLowerCase();
  const filmingLocationHtml = [
    imdbLocationText.length ? `<div><strong>IMDb'nin orijinal çekim yeri listesi:</strong> ${imdbLocationText.map(esc).join(", ")}</div>` : "",
    otherLocationRows.length && locationSource !== "imdb" ? `<div><strong>Diğer kaynakların değerlendirmesi:</strong> ${otherLocationRows.map(esc).join(", ")}</div>` : (!imdbLocationText.length && otherLocationRows.length ? otherLocationRows.map(esc).join(", ") : "")
  ].filter(Boolean).join("");
  const detailRows = [
    ["Filmin ana dili (original)", origLangLabel || null],
    ["Filmde konuşulan diller (spoken)", langs || null],
    ["IMDb ID", imdbIdDisplay ? `<a href="https://www.imdb.com/title/${esc(imdbIdDisplay)}/" target="_blank" rel="noopener" style="color:#fbbf24;text-decoration:none;">${esc(imdbIdDisplay)}</a>` : null, true],
    ["Site Puanı", siteRatingDetail, true],
    ["Üye puanı", userRating != null ? String(userRating) : null],
    ["Senarist", writers.length ? personList(writers, true, "Senarist") : null, true],
    ["Oyuncular", actors.length ? personList(actors, true, "Oyuncu") : null, true],
    ["Yapımcı", producers.length ? personList(producers, true, "Yapımcı") : null, true],
    ["Yapım Şirketleri", companies.length ? companies.map(esc).join(", ") : null],
    ["Yapım Ülkeleri", countries || null],
    ["Tür", genres || null],
    ["Alt Türler", enumLabel("subgenres", m.subgenres)],
    ["Klişeler / Anlatı Motifleri", enumLabel("tropes", m.tropes)],
    ["Temalar", enumLabel("themes", m.themes)],
    ["Anahtar Kelimeler", keywords.length ? keywords.map(esc).join(", ") : null],
    ["Yaş Sınırı", m.rated ?? null],
    ["Jenerik sırasında ek sahne", formatCreditsFlag(m.during_credits)],
    ["Jenerik sonrası ek sahne", formatCreditsFlag(m.after_credits)],
    ["Karakterler", Array.isArray(m.imdb_character_facts) && m.imdb_character_facts.length ? m.imdb_character_facts.map(item => [item.name, item.character].filter(Boolean).join(" — ")).join(" · ") : null],
    ["Ödüller", (() => { const imdbAwards = m.imdb_awards?.data || m.imdb_awards || null; const imdbId = m.imdbID || m.imdb_id || ""; const imdbText = imdbAwards ? renderImdbStructuredDetails(imdbAwards, "awards") : ""; const lazy = !imdbText && /^tt\d{5,12}$/i.test(String(imdbId)) ? `<details class="imdb-awards-details"><summary><button type="button" data-imdb-section="awards" data-imdb-id="${esc(imdbId)}">Ödül ayrıntıları</button></summary><div class="imdb-lazy-output"></div></details>` : ""; return [m.awards ? esc(translateOmdbAwards(m.awards)) : "", imdbText ? `<details class="imdb-awards-details"><summary>Ödül ayrıntıları</summary>${imdbText}</details>` : lazy].filter(Boolean).join(""); })() || null, true],
    ["Oyuncu sayısı", m.actor_count ?? m.mdblist?.actor_count ?? null],

    ["Bütçe", m.budget > 0 ? new Intl.NumberFormat(uiLang === "ar" ? "ar-SA" : uiLang === "en" ? "en-US" : "tr-TR", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(m.budget) : null],
    ["Hasılat", (() => { const rawValue = m.boxOffice && m.boxOffice !== "N/A" ? m.boxOffice : m.revenue; const raw = rawValue && typeof rawValue === "object" ? (rawValue.amount ?? rawValue.value ?? rawValue.total ?? rawValue.gross ?? rawValue.worldwide ?? "") : rawValue; const numericText = String(raw ?? "").replace(/[^0-9.,-]/g, "").replace(/,(?=\d{3}(?:\D|$))/g, "").replace(/,(?=\d{1,2}$)/g, "."); const n = Number(numericText); const gross = raw == null || raw === "" ? "" : (Number.isFinite(n) && n > 0 ? new Intl.NumberFormat(uiLang === "ar" ? "ar-SA" : uiLang === "en" ? "en-US" : "tr-TR", { style: "currency", currency: String(rawValue?.currency || "USD").toUpperCase(), maximumFractionDigits: 0 }).format(n) : (typeof raw === "string" ? raw : "")); const extra = m.imdb_box_office?.data ? `<details class="imdb-box-office-details"><summary>Gişe ayrıntıları</summary>${renderImdbStructuredDetails(m.imdb_box_office.data, "box-office")}</details>` : (/^tt\d{5,12}$/i.test(String(imdbIdForLink || "")) ? `<details class="imdb-box-office-details"><summary><button type="button" data-imdb-section="box-office" data-imdb-id="${esc(imdbIdForLink)}">Gişe ayrıntıları</button></summary><div class="imdb-lazy-output"></div></details>` : ""); return gross || extra ? `${esc(gross)}${extra}` : null; })(), true],
    ["İzleme Platformları", (() => { const availability = Array.isArray(m.watch_availability?.items) ? m.watch_availability.items : []; const ps = availability.length ? availability : (Array.isArray(m.watch_providers) ? m.watch_providers.map(x => ({ ...x, url: x.link, free: (x.types || []).some(type => type === "free" || type === "ads") })) : []); const iaItems = Array.isArray(m.internet_archive?.items) ? m.internet_archive.items : []; const customResults = Array.isArray(m.streaming_custom_results) ? m.streaming_custom_results.filter(item => item?.matched && item?.url) : []; const info = sourceInfoButton("watch_availability", "İzleme Platformları"); if (!ps.length && !iaItems.length && !customResults.length) return `<span class="streaming-not-loaded">Henüz yüklenmedi</span>${info}<details class="streaming-motn-lazy" data-motn-movie="${esc(m.id)}"><summary>Movie of the Night</summary><div class="streaming-motn-result">Ayrıntıları görmek için açın; kaynak yalnızca talep edildiğinde sorgulanır.</div></details>`; const grouped = new Map(); for (const item of ps) { const key = `${String(item.name || "").toLowerCase()}|${String(item.country || "TR")}`; const previous = grouped.get(key); if (!previous || (!previous.free && item.free)) grouped.set(key, item); } const trLabel = value => window.disfilmTranslate ? window.disfilmTranslate(value) : value; const links = [...grouped.values()].map(x => { const name = `${esc(x.name || "Platform")}${x.free === true ? ` (${esc(trLabel("Ücretsiz"))})` : ""}${x.country && x.country !== "TR" ? ` · ${esc(localizedCountry(x.country))}` : ""}`; const url = x.url || x.link || ""; const mediaBits = []; if (Array.isArray(x.audio_languages) && x.audio_languages.length) mediaBits.push(`Dublaj: ${esc(x.audio_languages.map(langLabel).join(", "))}`); if (Array.isArray(x.subtitle_languages) && x.subtitle_languages.length) mediaBits.push(`Altyazı: ${esc(x.subtitle_languages.map(langLabel).join(", "))}`); if (x.quality) mediaBits.push(`Kalite: ${esc(x.quality)}`); const mediaInfo = mediaBits.length ? `<small class="streaming-media-info">(${mediaBits.join(" · ")})</small>` : ""; return `${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${name}</a>` : name}${mediaInfo}`; }).join(", "); const iaLinks = iaItems.map(item => { const verified = item.license_status === "verified_open"; const label = `Internet Archive${verified ? ` (${esc(trLabel("Ücretsiz"))})` : item.license_status === "restricted" ? " (Lisans kısıtlı)" : " (Lisans doğrulanamadı)"}`; return `<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${label}</a>`; }).join(", "); const customLinks = customResults.map(item => { const bits = []; if (item.audio_languages?.length) bits.push(`Dublaj: ${esc(item.audio_languages.map(langLabel).join(", "))}`); if (item.subtitle_languages?.length) bits.push(`Altyazı: ${esc(item.subtitle_languages.map(langLabel).join(", "))}`); if (item.quality) bits.push(`Kalite: ${esc(item.quality)}`); return `<a href="${esc(item.url)}" target="_blank" rel="noopener noreferrer">${esc(item.platform || item.domain || "Özel kaynak")}</a>${bits.length ? `<small class="streaming-media-info">(${bits.join(" · ")})</small>` : ""}`; }).join(", "); const usedSources = new Set(ps.flatMap(x => Array.isArray(x.sources) ? x.sources : [x.source]).filter(Boolean)); const credits = []; if (usedSources.has("streaming_availability")) credits.push(`<a href="https://www.movieofthenight.com/" target="_blank" rel="noopener noreferrer">Movie of the Night</a>`); if (usedSources.has("watchmode")) credits.push(`<a href="https://www.watchmode.com/" target="_blank" rel="noopener noreferrer">Watchmode</a>`); return `${[links, customLinks, iaLinks].filter(Boolean).join(", ")}${info}${iaItems.some(item => item.license_status === "unverified") ? `<div class="ia-license-warning">Lisans doğrulanamadı; ancak bu, içeriğin lisansının bulunmadığı anlamına gelmez. Kullanım sorumluluğu kullanıcıya aittir.</div>` : ""}${credits.length ? `<div class="streaming-source-attribution">Veri: ${credits.join(" · ")}</div>` : ""}<details class="streaming-motn-lazy" data-motn-movie="${esc(m.id)}"><summary>Movie of the Night</summary><div class="streaming-motn-result">Ayrıntıları görmek için açın; kaynak yalnızca talep edildiğinde sorgulanır.</div></details>`; })(), true],
    ["Diğer izleme kaynakları", (() => { const rs = Array.isArray(m.streaming_custom_results) ? m.streaming_custom_results : []; if (!rs.length) return null; return rs.map(r => { const statusTitle = ({ not_matched: "AI doğrulaması: eşleşme bulunamadı", inconclusive: "Araştırma kesin sonuca ulaşmadı; bağlantıları elle kontrol edin", no_results: "Arama sonuçlarında kayıt bulunamadı", error: "Arama servisi hata verdi; bağlantıları elle kontrol edin" })[r.status] || "Doğrudan eşleşme bulunamadı"; const media = [...(r.audio_languages?.length ? [`Dublaj: ${r.audio_languages.map(langLabel).join(", ")}`] : []), ...(r.subtitle_languages?.length ? [`Altyazı: ${r.subtitle_languages.map(langLabel).join(", ")}`] : []), ...(r.quality ? [`Kalite: ${r.quality}`] : [])]; const mediaHtml = media.length ? `<small class="streaming-media-info">(${esc(media.join(" · "))})</small>` : ""; return r.matched && r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.platform)}</a>${mediaHtml}` : `<span title="${esc(statusTitle)}">${esc(r.platform)} <a href="${esc(r.google_original)}" target="_blank" rel="noopener" aria-label="Orijinal adla alan adında ara" title="Orijinal ad + yıl + özel kaynak"><span aria-hidden="true">🔎</span></a> <a href="${esc(r.google_localized)}" target="_blank" rel="noopener" aria-label="Yerel adla alan adında ara" title="Yerel ad + yıl + özel kaynak"><span aria-hidden="true">🔎</span></a></span>`; }).join(", "); })(), true],
    ["Hikâye Dönemi", enumLabel("story_period", m.story_period)],
    ["Coğrafya", enumLabel("story_geography", m.story_geography)],
    ["Hikâye Yeri", enumLabel("story_locations", m.story_locations)],
    ["Çekim Yeri", filmingLocationHtml || null],
    ["Mevsim", enumLabel("season", m.season)],
    ["Karakter Niteliği", enumLabel("character_traits", m.character_traits)],
    ["Anlatım Tarzı (Yapı)", enumLabel("narrative_style", m.narrative_style)],
    ["Anlatım Temposu", enumLabel("narrative_pace", m.narrative_pace)],
    ["Yapım Kategorisi", enumLabel("production_category", m.production_category)],
    ["Sinemasal Yaklaşım", enumLabel("cinema_approach", m.cinema_approach)],
    ["Teknik Stil", `${enumLabel("technical_style", m.technical_style) || ""}${imdbTechExtra}` || null],
    ["Ses", `${enumLabel("sound", m.sound) || ""}${imdbSoundExtra}` || null],
    ["Gerçeklik", enumLabel("reality", m.reality)],
    ["Kinopoisk bilgileri", (() => { const kp = m.kinopoisk_info; if (!kp || typeof kp !== "object") return null; const rows = []; const trLabel = value => window.disfilmTranslate ? window.disfilmTranslate(value) : value; if (kp.year != null) rows.push(`${esc(trLabel("Yıl"))}: ${esc(kp.year)}`); if (Number(kp.ratingKinopoisk) > 0 && Number(kp.ratingKinopoiskVoteCount) > 0) rows.push(`Kinopoisk: ${esc(kp.ratingKinopoisk)}${kp.ratingKinopoiskVoteCount != null ? ` (${esc(formatVotes(kp.ratingKinopoiskVoteCount))})` : ""}`); if (Number(kp.ratingImdb) > 0 && Number(kp.ratingImdbVoteCount) > 0) rows.push(`IMDb: ${esc(kp.ratingImdb)}${kp.ratingImdbVoteCount != null ? ` (${esc(formatVotes(kp.ratingImdbVoteCount))})` : ""}`); if (Number(kp.ratingFilmCritics) > 0 && Number(kp.ratingFilmCriticsVoteCount) > 0) rows.push(`${esc(trLabel("Film eleştirmenleri"))}: ${esc(kp.ratingFilmCritics)}${kp.ratingFilmCriticsVoteCount != null ? ` (${esc(formatVotes(kp.ratingFilmCriticsVoteCount))})` : ""}`); if (kp.ratingGoodReview != null && Number(kp.ratingGoodReviewVoteCount) > 0) rows.push(`${esc(trLabel("Olumlu eleştiri"))}: ${esc(kp.ratingGoodReview)}%${kp.ratingGoodReviewVoteCount != null ? ` (${esc(formatVotes(kp.ratingGoodReviewVoteCount))})` : ""}`); if (Number(kp.ratingRfCritics) > 0 && Number(kp.ratingRfCriticsVoteCount) > 0) rows.push(`${esc(trLabel("Rus eleştirmenleri"))}: ${esc(kp.ratingRfCritics)}${kp.ratingRfCriticsVoteCount != null ? ` (${esc(formatVotes(kp.ratingRfCriticsVoteCount))})` : ""}`); if (kp.reviewsCount != null) rows.push(`${esc(trLabel("İnceleme sayısı"))}: ${esc(formatVotes(kp.reviewsCount))}`); if (kp.ratingAgeLimits) rows.push(`${esc(trLabel("Yaş sınırı"))}: ${esc(kp.ratingAgeLimits)}`); if (kp.productionStatus) rows.push(`${esc(trLabel("Yapım durumu"))}: ${esc(kp.productionStatus)}`); if (Number(kp.ratingAwait) > 0 && Number(kp.ratingAwaitCount) > 0) rows.push(`${esc(trLabel("Beklenti puanı"))}: ${esc(kp.ratingAwait)}`); if (kp.ratingMpaa) rows.push(`MPAA: ${esc(kp.ratingMpaa)}`); if (kp.slogan) rows.push(`${esc(trLabel("Slogan"))}: ${esc(kp.slogan)}`); if (kp.webUrl) rows.push(`<a href="${esc(kp.webUrl)}" target="_blank" rel="noopener noreferrer">${esc(trLabel("Kinopoisk sayfası"))}</a>`); return rows.length ? rows.join(" · ") : null; })(), true],
    ["Filmin diğer filmlerle ilgisi", (() => { const values = (Array.isArray(m.story_dimensions) ? m.story_dimensions : [m.story_dimensions]).filter(v => v != null && !/^(?:null|undefined|none)$/i.test(String(v).trim())); const dims = enumLabel("story_dimensions", values); const sourceButton = (key, label) => `<div class="related-source-group"><button type="button" class="related-source-open" data-related-source-open="1" data-related-source="${key}" data-related-source-label="${label}" data-related-movie-id="${esc(m.id || "")}" data-related-imdb-id="${esc(m.imdbID || m.imdb_id || "")}" data-related-movie-title="${esc(m.original_title || m.title || "")}" data-related-movie-year="${esc(String(m.release_date || m.year || "").slice(0,4))}">${label}</button></div>`; return `<section class="related-films-content"><div class="relation-types">${dims ? `Eşleşen seçenekler: ${esc(dims)}` : "Eşleşen seçenek yok."}</div><div class="detail-subheading">Benzer ve İlişkili filmler</div><div class="related-source-grid">${sourceButton("ai", "Yapay Zeka")}${sourceButton("imdb", "IMDb")}${sourceButton("tmdb", "TMDB")}${sourceButton("trakt", "Trakt")}</div></section>`; })(), true],
    ["Renk Stili", enumLabel("color_style", m.color_style)],
    ["En-Boy Oranı", enumLabel("aspect_ratio", m.aspect_ratio)],
    ["Gece/Gündüz", m.day_ratio != null ? `${100 - m.day_ratio}% ${window.disfilmTranslate ? window.disfilmTranslate("Gece") : "gece"} / ${m.day_ratio}% ${window.disfilmTranslate ? window.disfilmTranslate("Gündüz") : "gündüz"}` : null],
    ["İç/Dış Mekân", m.indoor_ratio != null ? `${m.indoor_ratio}% ${window.disfilmTranslate ? window.disfilmTranslate("İç mekân") : "iç"} / ${100 - m.indoor_ratio}% ${window.disfilmTranslate ? window.disfilmTranslate("Dış mekân") : "dış"}` : null],
    ["Diyalog Yoğunluğu", (() => { const tr = key => window.disfilmTranslate ? window.disfilmTranslate(key) : key; const ai = m.dialogue_density != null ? `${tr("YZ analizi")}: ${m.dialogue_density}%` : `<button type="button" class="field-refresh-empty" data-field-refresh="dialogue_density" title="YZ diyalog yoğunluğunu yenile">YZ ?</button>${sourceInfoButton("dialogue_density", "Diyalog Yoğunluğu")}`; const sub = m.dialogue_density_subtitle != null ? `${tr("Altyazı analizi")}: ${m.dialogue_density_subtitle}%` : `<button type="button" class="field-refresh-empty" data-field-refresh="dialogue_density_subtitle" title="Altyazı diyalog yoğunluğunu yenile">Altyazı ?</button>${sourceInfoButton("dialogue_density_subtitle", "Altyazı Diyalog Yoğunluğu")}`; return `${ai} · ${sub}`; })(), true],
    ["Mekân Sayısı", m.location_count != null ? `${m.location_count}${m.location_count_source === "ai" || m.location_count_source === "ai-mode" ? " (YZ)" : m.location_count_source === "imdb_keyword" ? " (IMDb anahtar kelimesi)" : m.location_count_source ? " (tahmini)" : ""}` : null],
    ["Aile Rehberi", (() => { const buttons = [["ai","Yapay Zeka"],["imdb","IMDb"],["doesthedogdie","DoesTheDogDie"]]; return `<div class="family-guide-source-actions" aria-label="Aile Rehberi kaynakları">${buttons.map(([source,label]) => `<button type="button" data-family-guide-source="${source}">${label}</button>`).join("")}</div>`; })(), true],
    ["Arşiv ve tarihsel materyaller", formatEuropeanaInfo(m.europeana_info), true],
    ["Özgün Eser", m.original_work == null ? null : (typeof m.original_work === "boolean" ? (m.original_work ? "Evet" : "Hayır") : m.original_work)],
  ];
  const EMPTY_DETAIL_FIELDS = {
    "Filmin ana dili (original)":"original_language", "Filmde konuşulan diller (spoken)":"spoken_languages", "IMDb ID":"imdbID", "Site Puanı":"site_rating",
    "Senarist":"writers", "Yönetmen":"director", "Oyuncular":"cast", "Yapımcı":"producers", "Yapım Şirketleri":"production_companies",
    "Yapım Ülkeleri":"production_countries", "Tür":"genres", "Alt Türler":"subgenres", "Klişeler / Anlatı Motifleri":"tropes",
    "Temalar":"themes", "Anahtar Kelimeler":"keywords", "Yaş Sınırı":"rated", "Karakterler":"imdb_character_facts", "Ödüller":"awards", "Metascore":"metascore", "Kinopoisk bilgileri":"kinopoisk_info",
    "Jenerik sırasında ek sahne":"during_credits", "Jenerik sonrası ek sahne":"after_credits",
    
    "Süre":"runtime", "Oyuncu sayısı":"actor_count", 
    
    "Hasılat":"revenue", "Bütçe":"budget", "İzleme Platformları":"watch_availability",
    "Diğer izleme kaynakları":"streaming_custom_results", "Hikâye Dönemi":"story_period", "Coğrafya":"story_geography",
    "Hikâye Yeri":"story_locations", "Çekim Yeri":"filming_locations", "Mevsim":"season", "Karakter Niteliği":"character_traits",
    "Anlatım Tarzı (Yapı)":"narrative_style", "Anlatım Temposu":"narrative_pace", "Yapım Kategorisi":"production_category",
    "Sinemasal Yaklaşım":"cinema_approach", "Teknik Stil":"technical_style", "Ses":"sound", "Gerçeklik":"reality",
    "Filmin diğer filmlerle ilgisi":"related_films", "Renk Stili":"color_style", "En-Boy Oranı":"aspect_ratio",
    "Gece/Gündüz":"day_ratio", "İç/Dış Mekân":"indoor_ratio", "Diyalog Yoğunluğu":"dialogue_density",
    "Mekân Sayısı":"location_count", "Aile Rehberi":"family_content", "DoesTheDogDie ayrıntıları":"doesthedogdie_info", "Arşiv ve tarihsel materyaller":"europeana_info", "Özgün Eser":"original_work"
  };
  const detailHtml = detailRows.filter(([label, value]) => label !== "Kinopoisk bilgileri" || value != null).map(([label, value, isHtml]) => {
    const field = EMPTY_DETAIL_FIELDS[label];
    const missing = value == null || value === "";
    const refresh = field && !missing && label !== "Aile Rehberi" ? `<button type="button" class="rating-refresh field-refresh-label" data-field-refresh="${esc(field)}" title="${esc(label)} alanını yenile" aria-label="${esc(label)} alanını yenile">↻</button>${sourceInfoButton(field, label)}` : "";
    const empty = missing && field ? `<button type="button" class="field-refresh-empty" data-field-refresh="${esc(field)}" title="Bu alanı kaynaktan yenile" aria-label="${esc(label)} alanını yenile">?</button>${sourceInfoButton(field, label)}` : "";
    const baseInner = missing ? empty : (isHtml ? value : esc(value));
    const inner = baseInner;
    const labelText = window.disfilmTranslate ? window.disfilmTranslate(label) : label;
    const familyRefresh = "";
    const valueTag = label === "Aile Rehberi" ? "div" : "span";
    return `<div class="detail-row${label === "Aile Rehberi" ? " family-guide-detail-row" : ""}" ${field ? `data-detail-field="${esc(field)}"` : ""}><span class="label">${esc(labelText)} ${refresh}${familyRefresh}</span><${valueTag} class="value">${inner}</${valueTag}></div>`;
  }).join("");
  const overview = localizedOverview || "";
  const plotTranslate = !m[`overview_${uiLang}`] && imdbPlotFallback && uiLang !== "en" ? `<button type="button" class="imdb-text-translate" data-imdb-text-translate="1" data-translate-source="${esc(imdbPlotFallback)}" data-translate-target="imdb-plot-${esc(m.id)}">Çevir</button>` : "";
  const overviewHtml = overview ? `<div class="film-overview" data-detail-field="overview"><strong class="film-overview-label">Özet ${refreshIcon("overview", "Özet")} ${plotTranslate}</strong><p id="imdb-plot-${esc(m.id)}">${esc(overview)}</p></div>` : `<div class="film-overview" data-detail-field="overview"><strong class="film-overview-label">Özet</strong><div class="film-overview-empty"><button type="button" class="field-refresh-empty" data-field-refresh="overview" title="Özeti kaynaktan yenile" aria-label="Özeti yenile">?</button>${sourceInfoButton("overview", "Özet")}</div></div>`;
  const movieImageKey = m.id || m.imdb_id || m.imdbID || imdbIdForLink || "film-card";
  const posterOriginal = posterUrl(m, "w185");
  const poster = posterOriginal ? imageThumbnailUrl(posterOriginal, movieImageKey, "film-card-poster", 1) : "";
  const posterFull = posterOriginal ? imageThumbnailUrl(posterUrl(m, "w342"), movieImageKey, "film-card-poster", 1) : "";
  const backdropRaw = String(m.backdrop_path || m.imdb_backdrop_url || "").trim();
  const backdropOriginal = backdropRaw ? (backdropRaw.startsWith("http") ? backdropRaw : `https://image.tmdb.org/t/p/w780${backdropRaw}`) : "";
  const backdrop = backdropOriginal ? imageThumbnailUrl(backdropOriginal, movieImageKey, "film-card-backdrop", 1) : "";
  const backdropHtml = backdrop ? `<div class="film-backdrop-wrap" data-detail-field="backdrop_path"><img class="film-backdrop" src="${POSTER_PLACEHOLDER_SVG}" data-disfilm-thumb="${esc(backdrop)}" alt="" loading="lazy"><div class="film-backdrop-tools">${refreshIcon("backdrop_path", "Arka plan görseli")}</div></div>` : `<div class="film-backdrop-wrap film-backdrop-empty" data-detail-field="backdrop_path"><div class="film-backdrop-tools">${refreshIcon("backdrop_path", "Arka plan görseli")}</div></div>`;
  const gUrl = googleUrl(original, year);
  const csvBadge = m._csv_cache ? `<span class="list-badge" style="background:rgba(192,132,252,0.15);color:#c084fc;">CSV önbellek</span>` : "";
  const identityStatus = m._identity_match_status && m._identity_match_status !== "matched" ? `<div class="identity-match-status" role="status"><span>${esc(m._identity_match_status)}</span><button type="button" data-identity-retry="1">Yeniden dene</button></div>` : "";
  const filterMismatchStatus = m._filter_mismatch_message ? `<div class="identity-match-status filter-mismatch-status" role="status">${esc(m._filter_mismatch_message)}</div>` : "";
  const posterOnError = `this.onerror=null;this.src='${POSTER_PLACEHOLDER_SVG}';`;
  return `<article class="film-card" data-movie-id="${esc(m.id)}" data-imdb-id="${esc(imdbIdForLink)}"><button type="button" class="film-refresh" data-refresh-id="${esc(m.id)}" title="Yenile" aria-label="Yenile"><span class="icon">⟳</span></button><div class="film-title-block"><h3 class="film-title"><a href="${esc(gUrl)}" target="_blank" rel="noopener">${esc(original)}</a> ${refreshIcon("original_title", "Özgün ad")}</h3>${trTitle ? `<div class="film-title-tr">${esc(trTitle)} ${refreshIcon("title", "Türkçe ad")}</div>` : `<div class="film-title-tr film-title-tr-empty">${refreshIcon("title", "Türkçe ad")}</div>`}</div><div class="film-body"><div class="film-poster-wrap">${poster ? `<img class="film-poster" src="${POSTER_PLACEHOLDER_SVG}" data-disfilm-thumb="${esc(poster)}" alt="" loading="lazy" data-full-src="${esc(posterFull)}" data-poster="1" onerror="${posterOnError}">` : `<div class="film-poster" aria-hidden="true"></div>`}${refreshIcon("poster_path", "Poster")}</div><div class="film-info">${topRows.map(row => `<div class="film-meta-line">${row}</div>`).join("")}${countriesRow}${listBadges || csvBadge ? `<div class="film-badges-row">${listBadges}${csvBadge}</div>` : ""}</div></div>${identityStatus}${filterMismatchStatus}<div class="mdblist-rating-row rating-strip">${ratingStripHtml}</div><div class="film-bottom"><div class="film-rating-vote-row"></div><div class="film-actions"><div class="film-actions-secondary"></div><div class="film-actions-primary"><button type="button" data-toggle="details" data-target="det-${esc(m.id)}">Daha fazla</button><button type="button" data-images-id="${esc(m.id)}" data-images-title="${esc(original)}" data-images-original="${esc(m.original_title || original)}" data-images-imdb="${esc(imdbIdForLink || "")}" data-images-kp="${esc(m.kinopoisk_info?.kinopoiskId || "")}">Görseller</button></div></div><div class="film-gallery" id="gal-${esc(m.id)}"></div><div class="film-details" id="det-${esc(m.id)}">${detailHtml}${overviewHtml}${backdropHtml}${renderImdbExtraControls(imdbIdForLink, m.id, original, String(m.release_date || "").slice(0,4) || m.year || "", m)}</div></div></article>`;
}
window.renderFilmCard = renderFilmCard;


const FILM_CARD_DETAILS_FIELDS = ["site_rating", "site_rating_count", "imdbRating", "imdbVotes", "imdbID", "rated", "metascore", "rotten_tomatoes_tomatometer", "rotten_tomatoes_popcornmeter", "metacritic_metascore", "metacritic_user_score", "letterboxd", "overview", "release_date", "runtime", "original_title", "genres", "production_countries", "spoken_languages", "director", "writers", "cast", "producers", "production_companies", "filming_locations", "related_films", "related_films_detail", "aspect_ratio", "technical_style", "sound", "color_style", "cinema_approach", "production_category", "story_geography", "location_count", "keywords", "subgenres", "tropes", "themes", "family_content", "actor_count", "awards", "imdb_poster_url", "imdb_backdrop_url"];

function renderImdbExtraControls(imdbId, movieId, title, year, movie) {
  if (!/^tt\d{5,12}$/i.test(String(imdbId || ""))) return "";
  const lang = String(window.DISFILM_LANGUAGE || "tr").toLowerCase();
  const sections = [["trivia", lang === "tr" ? "Ayrıntılar" : "Trivia"], ["goofs", lang === "tr" ? "Hatalar" : "Goofs"], ["quotes", lang === "tr" ? "Alıntılar" : "Quotes"]];
  return `<section class="imdb-extra-panel" data-imdb-panel="${esc(imdbId)}" data-imdb-movie-id="${esc(movieId || "")}" data-imdb-title="${esc(title || "")}" data-imdb-year="${esc(year || "")}" data-open-section=""><div class="imdb-extra-actions" role="group" aria-label="IMDb ek içerikleri">${sections.map(([id,label]) => `<button type="button" aria-expanded="false" data-imdb-section="${id}" data-imdb-id="${esc(imdbId)}">${label}</button>`).join("")}</div><div class="imdb-extra-results imdb-lazy-output" aria-live="polite" hidden></div></section>`;
}
function renderImdbRawData(value) {
  const hidden = new Set(["id", "url", "source_url", "fetched_at", "updated_at", "request_id", "key_slot", "source"]);
  const fieldLabels = { type:"Tür", trivia:"Ayrıntılar", facts:"Bilgiler", text:"Metin", goofs:"Hatalar", public_page_derived:"Herkese açık sayfadan türetildi", true:"Evet", false:"Hayır", quotes:"Alıntılar", spoiler:"Spoiler", total:"Toplam", has_more:"Devamı var", event:"Etkinlik", still_frame:"Sahne", poster:"Poster", promotional:"Tanıtım görseli", behind_the_scenes:"Kamera arkası", production:"Yapım" };
  const label = key => fieldLabels[String(key || "").toLowerCase()] || String(key || "Bilgi").replace(/[_-]+/g, " ").replace(/\b\w/g, char => char.toLocaleUpperCase("tr-TR"));
  const scalar = item => item == null || item === "" ? "" : (typeof item === "boolean" ? (item ? "Evet" : "Hayır") : String(item));
  const render = (item, depth = 0) => {
    if (item == null) return "";
    if (Array.isArray(item)) {
      const rows = item.map(child => render(child, depth + 1)).filter(Boolean);
      return rows.length ? `<ul class="imdb-readable-list">${rows.map(row => `<li>${row}</li>`).join("")}</ul>` : "";
    }
    if (typeof item !== "object") return esc(scalar(item));
    const rows = Object.entries(item).filter(([key, child]) => !hidden.has(key) && child != null && child !== "" && !(Array.isArray(child) && !child.length)).map(([key, child]) => {
      const valueHtml = typeof child === "object" ? render(child, depth + 1) : esc(scalar(child));
      return valueHtml ? `<div class="imdb-readable-row"><strong>${esc(label(key))}</strong><div>${valueHtml}</div></div>` : "";
    }).filter(Boolean);
    return rows.join("");
  };
  const html = render(value);
  return html || `<p>Bu bölüm için gösterilebilir ek bilgi bulunamadı.</p>`;
}
function renderImdbStructuredDetails(value, kind = "awards") {
  const data = value?.data && typeof value.data === "object" ? value.data : value;
  if (!data || typeof data !== "object") return renderImdbRawData(data);
  const normalizedKey = key => String(key || "").toLocaleLowerCase("en").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  const trLabels = { award:"Ödül", awards:"Ödüller", event:"Tören", ceremony:"Tören", year:"Yıl", category:"Kategori", result:"Sonuç", status:"Durum", outcome:"Sonuç", won:"Kazandı", winner:"Kazanan", nomination:"Adaylık", nominations:"Adaylıklar", wins:"Kazanımlar", nominated:"Aday gösterildi", title:"Film / Yapım", name:"Ad", description:"Açıklama", has_box_office:"Gişe bilgisi var", lifetime_gross:"Toplam hasılat", worldwide:"Dünya hasılatı", domestic:"ABD / Yerel hasılat", international:"Uluslararası hasılat", budget:"Bütçe", opening_weekend:"Açılış hafta sonu", opening:"Açılış hasılatı", currency:"Para birimi", amount:"Tutar", total:"Toplam", gross:"Hasılat", release_date:"Gösterim tarihi", country:"Ülke", source:"Kaynak" };
  const label = key => trLabels[normalizedKey(key)] || String(key).replace(/[_-]+/g," ").replace(/^./,c=>c.toLocaleUpperCase("tr-TR"));
  const scalar = v => v == null ? "" : (typeof v === "boolean" ? (v ? "Evet" : "Hayır") : String(v));
  if (kind === "awards") {
    const rows = [];
    const push = (items, forced) => { for (const item of (Array.isArray(items) ? items : items == null ? [] : [items])) {
      if (typeof item === "string") { rows.push({ year:"", award:item, category:"", status:forced || "" }); continue; }
      if (!item || typeof item !== "object") continue;
      rows.push({ year:item.year || item.award_year || item.event_year || "", award:item.award || item.event || item.name || item.title || "Ödül kaydı", category:item.category || item.nomination || item.description || "", status:item.outcome || item.status || item.result || forced || "" });
    }};
    push(data.wins || data.won, "Kazandı"); push(data.nominations || data.nominated, "Adaylık");
    if (!rows.length) push(data.awards || data.items || data.results || data.history, "");
    const status = raw => /win|won|winner|kazand/i.test(String(raw)) ? "Kazandı" : /nominat|aday/i.test(String(raw)) ? "Adaylık" : (raw || "Durum belirtilmemiş");
    if (rows.length) return `<div class="imdb-award-list">${rows.map(row=>`<article class="imdb-award-item"><div class="imdb-award-head"><strong>${esc(row.award)}</strong><span class="imdb-award-status ${status(row.status)==="Kazandı"?"is-win":"is-nomination"}">${esc(status(row.status))}</span></div><div>${[row.year && `Yıl: ${row.year}`,row.category && `Kategori: ${row.category}`].filter(Boolean).map(esc).join(" · ")}</div></article>`).join("")}</div>`;
  }
  const hiddenMetadata = new Set(["id", "source", "source_url", "sourceurl", "fetched_at", "url", "hope", "has_box_office"]);
  const isPlaceholder = value => /gösterilebilir ek bilgi bulunamadı|bu bölüm için gösterilebilir|no additional information|not available|not found|unknown|^n\/?a$/i.test(String(value ?? "").trim());
  const entries = Object.entries(data).filter(([key,value]) => !hiddenMetadata.has(normalizedKey(key)) && value != null && value !== "" && !isPlaceholder(value));
  const grossKeys = new Set(["lifetime_gross", "worldwide", "domestic", "international", "gross", "total", "opening_weekend", "opening"]);
  const hasGrossValue = entries.some(([key, value]) => grossKeys.has(normalizedKey(key)) && value != null && value !== "" && !isPlaceholder(value));
  if (kind === "box-office" && !hasGrossValue) return `<button type="button" class="field-refresh-empty imdb-box-office-refresh" data-field-refresh="boxOffice" title="Gişe bilgilerini yeniden çağır" aria-label="Gişe bilgilerini yeniden çağır">?</button>`;
  return entries.length ? `<div class="imdb-box-office-list">${entries.map(([key,v])=>`<div class="imdb-readable-row"><strong>${esc(label(key))}</strong><div>${typeof v === "object" ? renderImdbRawData(v) : esc(scalar(v))}</div></div>`).join("")}</div>` : (kind === "box-office" ? `<button type="button" class="field-refresh-empty imdb-box-office-refresh" data-field-refresh="boxOffice" title="Gişe bilgilerini yeniden çağır" aria-label="Gişe bilgilerini yeniden çağır">?</button>` : renderImdbRawData(data));
}

function renderImdbTranslatableData(value, prefix) {
  let index = 0;
  const render = item => {
    if (item == null || item === "") return "";
    if (Array.isArray(item)) return `<ul class="imdb-readable-list">${item.map(child => { const html = render(child); return html ? `<li>${html}</li>` : ""; }).join("")}</ul>`;
    if (typeof item !== "object") {
      const raw = String(item); const id = `${prefix}-${index++}`;
      return `<div class="imdb-translatable-item"><span id="${esc(id)}">${esc(raw)}</span><button type="button" class="imdb-text-translate" data-imdb-text-translate="1" data-translate-source="${esc(raw)}" data-translate-target="${esc(id)}">Çevir</button></div>`;
    }
    const labels = { type:"Tür", trivia:"Ayrıntılar", facts:"Bilgiler", text:"Metin", goofs:"Hatalar", public_page_derived:"Herkese açık sayfadan türetildi", true:"Evet", false:"Hayır", quotes:"Alıntılar", spoiler:"Spoiler", total:"Toplam" };
    return Object.entries(item).filter(([key, child]) => !["id","url","source_url","source","fetched_at"].includes(String(key).toLowerCase()) && child != null && child !== "").map(([key, child]) => `<div class="imdb-readable-row"><strong>${esc(labels[String(key).toLowerCase()] || String(key).replace(/[_-]+/g," "))}</strong><div>${render(child)}</div></div>`).join("");
  };
  return render(value) || `<p>Bu bölüm için gösterilebilir bilgi bulunamadı.</p>`;
}

function openImdbVoteDistribution(data, title = "IMDb oy dağılımı", loading = false) {
  const modal = document.createElement("div"); modal.className = "imdb-vote-modal";
  const card = document.createElement("div"); card.className = "imdb-vote-card"; card.setAttribute("role", "dialog"); card.setAttribute("aria-modal", "true");
  const close = document.createElement("button"); close.type = "button"; close.className = "imdb-vote-close"; close.setAttribute("aria-label", "Kapat"); close.textContent = "×";
  const heading = document.createElement("h3"); heading.textContent = title;
  const body = document.createElement("div"); body.className = "imdb-vote-body";
  card.append(close, heading, body); modal.appendChild(card); document.body.appendChild(modal); bringOverlayToFront(modal);
  modal.addEventListener("click", event => { if (event.target === modal || event.target.closest(".imdb-vote-close")) modal.remove(); });
  const render = (payload, isLoading = false, error = "") => {
    if (isLoading) { body.textContent = "IMDb oy dağılımı yükleniyor…"; return; }
    if (error) { body.textContent = `Oy dağılımı alınamadı: ${error}`; return; }
    const rating = payload?.rating || payload?.ratings || payload || {};
    const distribution = Array.isArray(rating) ? rating : (rating.distribution || rating.histogram || rating.histogram_data || rating.vote_distribution || payload?.rating_distribution || payload?.vote_distribution || payload?.votes_distribution || payload?.histogram || null);
    const rows = Array.isArray(distribution) ? distribution.map(item => [item.label ?? item.rating ?? item.score ?? item.value ?? item.stars, Number(item.vote_count ?? item.votes ?? item.count ?? item.value_count ?? item.frequency ?? 0)]) : (distribution && typeof distribution === "object" ? Object.entries(distribution).map(([label,value]) => [label, Number(value?.vote_count ?? value?.votes ?? value?.count ?? value?.frequency ?? value)]) : []);
    const valid = rows.filter(([label,value]) => label != null && Number.isFinite(value) && value >= 0);
    const max = Math.max(1, ...valid.map(([,value]) => value));
    body.innerHTML = valid.length ? valid.map(([label,value]) => `<div class="imdb-vote-row"><span>${esc(label)}</span><div><i style="width:${Math.max(0,Math.min(100,value/max*100))}%"></i></div><b>${esc(formatVotes(value))}</b></div>`).join("") : `<p>IMDb yanıtında oy dağılımı verisi bulunmuyor.</p>`;
  };
  render(data, loading);
  return { modal, render };
}

function renderImdbReviews(movie) {
  const sourceReviews = Array.isArray(movie?.imdb_reviews?.items) ? movie.imdb_reviews.items : [];
  const reviews = [...sourceReviews].sort((a,b) => Number(b.helpful_votes || b.helpful || b.upvotes || 0) - Number(a.helpful_votes || a.helpful || a.upvotes || 0)).slice(0,10);
  if (!reviews.length) return null;
  return `<details class="imdb-reviews-accordion"><summary>IMDb kullanıcı yorumları · ${reviews.length} kayıt (kaynağın döndürdüğü örneklem)</summary>${reviews.map((item,index) => { const body = item.text || item.content || item.review || item.body || ""; const id = `imdb-review-${String(movie.id)}-${index}`; return `<article class="imdb-review"><div class="imdb-review-head"><strong>${esc(item.title || item.headline || item.author || `Yorum ${index+1}`)}</strong>${body ? `<button type="button" data-imdb-review-translate="1" data-review-text="${esc(body)}" data-review-target="${id}">Çevir</button>` : ""}</div><p id="${esc(id)}">${esc(body)}</p><small>${esc(item.author || "IMDb kullanıcısı")}${item.helpful_votes != null ? ` · ${esc(item.helpful_votes)} faydalı oy` : ""}</small></article>`; }).join("")}</details>`;
}

function renderImdbAdditionalInfo(movie) {
  // Known IMDb fields are rendered in their corresponding film-card sections.
  // This catch-all intentionally contains only unassigned public facts; raw JSON,
  // reviews, ratings, credits, similar titles and technical data are not dumped here.
  const extra = movie?.imdb_extra_fields || null;
  if (!extra || typeof extra !== "object") return "";
  const hidden = new Set(["fetched_at", "source", "title type", "title_type", "image url", "image_url", "image width", "image_width", "image height", "image_height", "image caption", "image_caption", "plot", "description"]);
  const cleaned = Object.fromEntries(Object.entries(extra).filter(([key,value]) => !hidden.has(String(key).trim().toLowerCase()) && value != null && value !== ""));
  if (!Object.keys(cleaned).length) return "";
  return `<div class="imdb-additional-info">${renderImdbRawData(cleaned)}</div>`;
}

function imdbImageRows(data) {
  const rows = Array.isArray(data?.images) ? data.images : Array.isArray(data?.results) ? data.results : Array.isArray(data) ? data : [];
  return rows.map(item => ({ ...item, url: item.url || item.image_url || item.src || item.image?.url || "", type: item.type || item.category || item.image_type || "other" })).filter(item => /^https:\/\//i.test(item.url));
}
function imdbImageTypeLabel(value) {
  const key = String(value || "").toLowerCase().replace(/[\s-]+/g, "_");
  return ({ event:"Etkinlik", still_frame:"Sahne fotoğrafları", poster:"Posterler", product:"Ürün görselleri", production_art:"Yapım sanatı", behind_the_scenes:"Kamera arkası", publicity:"Tanıtım", unknown:"Diğer", other:"Diğer" })[key] || String(value || "Diğer");
}
function renderImdbImageGrid(output, items, type, page, hasMore, movieId = "") {
  const startIndex = (Math.max(1, Number(page || 1)) - 1) * 20;
  const endIndex = startIndex + 20;
  const pageItems = items.slice(startIndex, endIndex);
  const cards = pageItems.map(item => `<div class="gallery-item"><img src="${esc(imageThumbnailUrl(item.url, movieId, "crawlora-imdb", page))}" data-full-src="${esc(item.url)}" alt="${esc(item.caption || item.title || "IMDb görseli")}" loading="lazy"><span class="gallery-source">${esc(imdbImageTypeLabel(item.type))}</span></div>`).join("");
  let grid = output.querySelector(".imdb-image-grid");
  if (!grid || grid.dataset.imageType !== type || page === 1) {
    output.innerHTML = `<div class="imdb-image-grid film-image-gallery" data-image-type="${esc(type)}"></div>`;
    grid = output.querySelector(".imdb-image-grid");
  }
  if (cards) grid.insertAdjacentHTML("beforeend", cards);
  else if (page === 1) grid.innerHTML = "<p>Bu kategoride görsel bulunamadı.</p>";
  output.querySelector("[data-imdb-image-more]")?.remove();
  const more = items.length > endIndex || hasMore;
  if (more) output.insertAdjacentHTML("beforeend", `<button type="button" data-imdb-image-more="1" data-imdb-image-type="${esc(type)}" data-imdb-image-page="${page + 1}">Diğer görselleri gör</button>`);
}

let activePersonPreview = null;
function personEntryFromValue(value, role) {
  const item = value && typeof value === "object" ? value : { name: value };
  const name = String(item.name || item.original_name || item.full_name || item.title || item.label || "").trim();
  if (!name) return null;
  const rawImdb = String(item.imdb_id || item.nconst || item.imdbID || (/^nm\d{5,12}$/i.test(String(item.id || "")) ? item.id : ""));
  const rawTmdb = String(item.tmdb_id || item.tmdbId || (typeof item.id === "number" || /^\d+$/.test(String(item.id || "")) ? item.id : ""));
  return { name, role, imdbId: /^nm\d{5,12}$/i.test(rawImdb) ? rawImdb : "", tmdbId: /^\d{1,12}$/.test(rawTmdb) ? rawTmdb : "", image: String(item.profile_path || item.profile_url || item.image_url || "") };
}
function peopleForFilmCard(card, clicked) {
  const movie = card ? (ARTICLE_MOVIE.get(card) || {}) : {};
  const groups = [["director", "Yönetmen"], ["writers", "Senarist"], ["cast", "Aktör/Aktris"], ["producers", "Yapımcı"]];
  const people = [];
  for (const [field, role] of groups) {
    const rows = Array.isArray(movie[field]) ? movie[field] : (movie[field] ? [movie[field]] : []);
    for (const raw of rows) { const entry = personEntryFromValue(raw, role); if (entry && !people.some(item => item.name.toLocaleLowerCase() === entry.name.toLocaleLowerCase() && item.role === role)) people.push(entry); }
  }
  if (clicked) {
    const existing = people.find(item => item.name.toLocaleLowerCase() === clicked.name.toLocaleLowerCase() && item.role === clicked.role);
    if (existing) { existing.imdbId ||= clicked.imdbId; existing.tmdbId ||= clicked.tmdbId; existing.image ||= clicked.image; }
    else people.unshift(clicked);
  }
  return people;
}
function imageThumbnailUrl(value, movieId = "", source = "preview", page = 1) {
  const raw = String(value || "").trim();
  if (!raw || !/^https:\/\//i.test(raw)) return "";
  const base = `${API_BASE}/image/thumbnail?src=${encodeURIComponent(raw)}`;
  return `${base}&movie_id=${encodeURIComponent(movieId || "")}&gallery_source=${encodeURIComponent(source)}&gallery_page=${encodeURIComponent(page || 1)}`;
}
function personImageUrl(value, personId = "", page = 1) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const full = /^https:\/\//i.test(raw) ? raw : `https://image.tmdb.org/t/p/w342${raw.startsWith("/") ? raw : `/${raw}`}`;
  return imageThumbnailUrl(full, personId, "person-preview", page);
}
function showPersonPhotoPreview(entries, index = 0) {
  if (!Array.isArray(entries) || !entries.length) return;
  const safeIndex = Math.max(0, Math.min(entries.length - 1, Number(index) || 0));
  let modal = document.querySelector(".person-photo-preview");
  if (!modal) {
    modal = document.createElement("div"); modal.className = "person-photo-preview";
    modal.innerHTML = `<div class="person-photo-preview-card" role="dialog" aria-modal="true"><button type="button" class="person-photo-preview-close" aria-label="Kapat">×</button><button type="button" class="person-photo-preview-nav prev" data-person-photo-nav="-1" aria-label="Önceki kişi">‹</button><div class="person-photo-preview-content"><div class="person-photo-preview-image"></div><button type="button" class="person-photo-preview-name"></button></div><button type="button" class="person-photo-preview-nav next" data-person-photo-nav="1" aria-label="Sonraki kişi">›</button></div>`;
    document.body.appendChild(modal);
    modal.addEventListener("click", event => { if (event.target === modal || event.target.closest(".person-photo-preview-close")) { modal.remove(); activePersonPreview = null; } });
    modal.querySelectorAll("[data-person-photo-nav]").forEach(button => button.addEventListener("click", () => {
      if (!activePersonPreview) return;
      const next = (activePersonPreview.index + Number(button.dataset.personPhotoNav) + activePersonPreview.entries.length) % activePersonPreview.entries.length;
      showPersonPhotoPreview(activePersonPreview.entries, next);
    }));
    modal.querySelector(".person-photo-preview-name")?.addEventListener("click", () => {
      if (!activePersonPreview) return;
      const entry = activePersonPreview.entries[activePersonPreview.index];
      resolveAndOpenPersonCard(entry.imdbId, entry.tmdbId, entry.name, entry.role, activePersonPreview);
    });
    let swipeStartX = null;
    modal.addEventListener("pointerdown", event => { if (!event.target.closest("button")) swipeStartX = event.clientX; }, { passive: true });
    modal.addEventListener("pointerup", event => {
      if (swipeStartX == null || !activePersonPreview) return;
      const delta = event.clientX - swipeStartX; swipeStartX = null;
      if (Math.abs(delta) < 45) return;
      const direction = delta < 0 ? 1 : -1;
      const next = (activePersonPreview.index + direction + activePersonPreview.entries.length) % activePersonPreview.entries.length;
      showPersonPhotoPreview(activePersonPreview.entries, next);
    }, { passive: true });
  }
  activePersonPreview = { entries, index: safeIndex };
  const entry = entries[safeIndex];
  const imageBox = modal.querySelector(".person-photo-preview-image");
  const imageUrl = personImageUrl(entry.image, entry.imdbId || entry.tmdbId || entry.name, 1);
  imageBox.innerHTML = imageUrl ? `<img src="${esc(imageUrl)}" alt="${esc(entry.name)}" loading="eager">` : `<div class="person-photo-preview-placeholder">♙</div>`;
  if (!imageUrl && entry.name) {
    const requestedIndex = safeIndex;
    const endpoint = entry.tmdbId
      ? `${API_BASE}/tmdb/person/${encodeURIComponent(entry.tmdbId)}?language=${encodeURIComponent(window.DISFILM_TMDB_LOCALE || "tr-TR")}`
      : `${API_BASE}/tmdb/search/person?query=${encodeURIComponent(entry.name)}&language=${encodeURIComponent(window.DISFILM_TMDB_LOCALE || "tr-TR")}`;
    fetch(endpoint, { credentials: "include" }).then(async response => {
      if (!response.ok) return null;
      const payload = await response.json();
      if (entry.tmdbId) return payload;
      const results = Array.isArray(payload.results) ? payload.results : [];
      const norm = value => String(value || "").normalize("NFKC").toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
      return results.find(item => norm(item.name || item.original_name) === norm(entry.name)) || results[0] || null;
    }).then(person => {
      const path = person?.profile_path || "";
      if (!path || !modal.isConnected || activePersonPreview?.index !== requestedIndex || activePersonPreview?.entries?.[requestedIndex] !== entry) return;
      entry.tmdbId = String(person.id || entry.tmdbId || ""); entry.image = path;
      const currentImage = modal.querySelector(".person-photo-preview-image");
      if (currentImage) currentImage.innerHTML = `<img src="${esc(personImageUrl(path, entry.imdbId || entry.tmdbId || entry.name, 1))}" alt="${esc(entry.name)}" loading="eager">`;
    }).catch(() => {});
  }
  const nameButton = modal.querySelector(".person-photo-preview-name");
  nameButton.textContent = `${entry.name} (${entry.role})`;
  nameButton.title = "Kişi kartını aç";
  modal.querySelectorAll("[data-person-photo-nav]").forEach(button => { button.disabled = entries.length < 2; });
  bringOverlayToFront(modal);
}
function navigatePersonCard(context, direction) {
  if (!context || !Array.isArray(context.entries) || context.entries.length < 2) return;
  const next = (context.index + direction + context.entries.length) % context.entries.length;
  context.index = next;
  const entry = context.entries[next];
  resolveAndOpenPersonCard(entry.imdbId, entry.tmdbId, entry.name, entry.role, context);
}
function personNavigationHtml(context) {
  return context?.entries?.length > 1 ? `<div class="imdb-person-nav"><button type="button" data-person-card-nav="-1" aria-label="Önceki kişi">‹</button><span>${context.index + 1} / ${context.entries.length}</span><button type="button" data-person-card-nav="1" aria-label="Sonraki kişi">›</button></div>` : "";
}
function bindPersonNavigation(modal, context) {
  if (!context || !Array.isArray(context.entries) || context.entries.length < 2) return;
  modal.querySelectorAll("[data-person-card-nav]").forEach(button => button.addEventListener("click", () => navigatePersonCard(context, Number(button.dataset.personCardNav))));
  const card = modal.querySelector(".imdb-person-card");
  if (card) {
    let startX = null;
    card.onpointerdown = event => {
      if (event.target.closest("button,a,input,select,textarea,.imdb-person-filmography,.related-film-list,.people-gallery")) { startX = null; return; }
      startX = event.clientX;
    };
    card.onpointerup = event => {
      if (startX == null) return;
      const delta = event.clientX - startX; startX = null;
      if (Math.abs(delta) >= 45) navigatePersonCard(context, delta < 0 ? 1 : -1);
    };
    card.onpointercancel = () => { startX = null; };
  }
}

async function resolveAndOpenPersonCard(imdbId, tmdbId, personName, role = "", navContext = null) {
  try {
    let resolvedTmdbId = /^\d{1,12}$/.test(String(tmdbId || "")) ? String(tmdbId) : "";
    let resolvedImdbId = /^nm\d{5,12}$/i.test(String(imdbId || "")) ? String(imdbId) : "";
    const language = window.DISFILM_TMDB_LOCALE || "tr-TR";
    if (!resolvedTmdbId && personName) {
      try {
        const search = await fetch(`${API_BASE}/tmdb/search/person?query=${encodeURIComponent(personName)}&language=${encodeURIComponent(language)}`, { credentials: "include" });
        if (search.ok) {
          const payload = await search.json();
          const norm = value => String(value || "").normalize("NFKC").toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
          const results = Array.isArray(payload.results) ? payload.results : [];
          const exact = results.find(item => norm(item.name || item.original_name) === norm(personName));
          resolvedTmdbId = String(exact?.id || results[0]?.id || "");
        }
      } catch { /* IMDb identity remains usable if TMDB search is unavailable. */ }
    }
    if (resolvedTmdbId) {
      const response = await fetch(`${API_BASE}/tmdb/person/${encodeURIComponent(resolvedTmdbId)}/external_ids`, { credentials: "include" });
      if (response.ok) { const ids = await response.json(); if (/^nm\d{5,12}$/i.test(String(ids.imdb_id || ""))) resolvedImdbId = ids.imdb_id; }
    }
    if (resolvedTmdbId) return openTmdbPersonCard(resolvedTmdbId, personName, role, navContext, resolvedImdbId);
    if (resolvedImdbId) return openImdbPersonCard(resolvedImdbId, personName, role, false, "", navContext);
    throw new Error("Kişi için TMDB veya IMDb kimliği bulunamadı.");
  } catch (error) {
    let modal = document.querySelector(".imdb-person-modal");
    if (!modal) { modal = document.createElement("div"); modal.className = "imdb-person-modal"; modal.innerHTML = `<div class="imdb-person-card" role="dialog" aria-modal="true"><button type="button" class="imdb-person-close" aria-label="Kapat">×</button><div class="imdb-person-content"></div></div>`; document.body.appendChild(modal); }
    bringOverlayToFront(modal);
    modal.querySelector(".imdb-person-content").innerHTML = `<p class="detail-error">${esc(error.message || "Kişi bilgisi bulunamadı.")}</p>`;
    modal.querySelector(".imdb-person-close")?.addEventListener("click", () => modal.remove(), { once: true });
  }
}

let imdbPersonRequestSequence = 0;
async function appendPersonImageGallery(content, personId, modal, requestSequence, tmdbPersonId = "") {
  if (!content || (!/^nm\d{5,12}$/i.test(String(personId || "")) && !/^\d+$/.test(String(tmdbPersonId || "")))) return;
  if (content.querySelector(".imdb-person-images")) return;
  const section = document.createElement("section"); section.className = "imdb-person-images gallery-host";
  section.innerHTML = `<h4>Kişi görselleri</h4><button type="button" class="person-gallery-load">Görseller</button>`;
  content.appendChild(section);
  section.querySelector(".person-gallery-load")?.addEventListener("click", () => openGalleryBrowser({ imdbId: personId, tmdbId: tmdbPersonId, title: "Kişi" }, "Kişi görselleri", true, modal.querySelector(".imdb-person-card")));
}
function renderPersonPosterItems(items, includeProfession = false) {
  return (Array.isArray(items) ? items : []).map(item => {
    const title = item.title || item.name || "Başlıksız";
    const year = String(item.year || item.release_date || item.first_air_date || "").slice(0, 4);
    const rawId = String(item.id || item.imdb_id || "");
    const imdbId = String(item.imdb_id || (/^tt\d{5,12}$/i.test(rawId) ? rawId : ""));
    const tmdbId = String(item.tmdb_id || (rawId && /^\d+$/.test(rawId) ? rawId : ""));
    const profession = item.section || item.job || item.character || "Filmografi";
    return `<button type="button" class="person-poster-card related-film-link" data-related-title="${esc(title)}" data-related-year="${esc(year)}" data-related-tmdb="${esc(tmdbId)}" data-related-imdb="${esc(imdbId)}" data-person-poster="1" data-person-poster-path="${esc(item.poster_path || item.poster || item.image_url || "")}"><span class="person-poster-image"><span class="related-source-poster-placeholder">Poster yükleniyor…</span></span><span class="person-poster-title">${esc(title)}${year ? ` (${esc(year)})` : ""}</span>${includeProfession ? `<small>${esc(profession)}</small>` : ""}</button>`;
  }).join("");
}
function openPersonPosterGallery(title, items, includeProfession = false) {
  document.querySelector(".person-poster-gallery-modal")?.remove();
  const modal = document.createElement("div"); modal.className = "imdb-person-modal person-poster-gallery-modal";
  modal.innerHTML = `<div class="imdb-person-card person-poster-gallery-card" role="dialog" aria-modal="true"><div class="imdb-person-toolbar"><strong>${esc(title)}</strong><button type="button" class="imdb-person-close" aria-label="Kapat">×</button></div><div class="imdb-person-content"><div class="related-film-list person-poster-grid">${renderPersonPosterItems(items, includeProfession)}</div></div></div>`;
  document.body.appendChild(modal); bringOverlayToFront(modal);
  modal.addEventListener("click", event => { if (event.target === modal || event.target.closest(".imdb-person-close")) modal.remove(); });
  hydratePersonPosterGrid(modal.querySelector(".imdb-person-content"));
  return modal;
}
function bindPersonPosterGalleryButtons(content, knownItems, filmItems) {
  content?.querySelector('[data-person-open-gallery="known"]')?.addEventListener("click", () => openPersonPosterGallery("Bilinen işler", knownItems, false));
  content?.querySelector('[data-person-open-gallery="filmography"]')?.addEventListener("click", () => openPersonPosterGallery("Filmografi", filmItems, true));
}

function hydratePersonPosterGrid(container) {
  if (!container) return;
  const buttons = [...container.querySelectorAll("[data-person-poster]")];
  const load = async button => {
    if (button.dataset.posterLoaded === "1") return;
    button.dataset.posterLoaded = "1";
    const item = { title: button.dataset.relatedTitle || "", year: button.dataset.relatedYear || "", tmdb_id: button.dataset.relatedTmdb || "", imdb_id: button.dataset.relatedImdb || "", poster_path: button.dataset.personPosterPath || "" };
    try {
      const movie = item.poster_path ? { poster_path: item.poster_path, id: item.tmdb_id, imdb_id: item.imdb_id } : await resolveRelatedPosterItem(item);
      const src = relatedPosterUrl(movie);
      const target = button.querySelector(".person-poster-image");
      if (target && button.isConnected) {
        if (src) { const image = document.createElement("img"); image.alt = item.title; image.loading = "lazy"; image.src = imageThumbnailUrl(src, movie.id || movie.tmdb_id || item.title, "person-filmography-poster", 1); target.replaceChildren(image); }
        else target.innerHTML = `<span class="related-source-poster-placeholder">Poster bulunamadı</span>`;
      }
    } catch { const target = button.querySelector(".person-poster-image"); if (target) target.innerHTML = `<span class="related-source-poster-placeholder">Poster bulunamadı</span>`; }
  };
  if (typeof IntersectionObserver !== "undefined") {
    const observer = new IntersectionObserver(entries => { for (const entry of entries) if (entry.isIntersecting) { observer.unobserve(entry.target); load(entry.target); } }, { root: container.closest(".imdb-person-card") || null, rootMargin: "240px", threshold: 0.01 });
    buttons.forEach(button => observer.observe(button));
  } else buttons.slice(0, 9).forEach(load);
}

async function openImdbPersonCard(personId, personName, role = "", forceRefresh = false, tmdbPersonId = "", navContext = null) {
  const requestSequence = ++imdbPersonRequestSequence;
  const old = document.querySelector(".imdb-person-modal"); if (old) old.remove();
  const modal = document.createElement("div"); modal.className = "imdb-person-modal";
  modal.innerHTML = `<div class="imdb-person-card" role="dialog" aria-modal="true"><div class="imdb-person-toolbar">${personNavigationHtml(navContext)}<button type="button" class="imdb-person-refresh">Kaynağı yenile</button><button type="button" class="imdb-person-close" aria-label="Kapat">×</button></div><div class="imdb-person-content"><p>IMDb kişi bilgileri yükleniyor…</p></div></div>`;
  document.body.appendChild(modal); bringOverlayToFront(modal); bindPersonNavigation(modal, navContext);
  const content = modal.querySelector(".imdb-person-content");
  modal.addEventListener("click", event => { if (event.target === modal || event.target.closest(".imdb-person-close")) modal.remove(); });
  const personScrollBox = modal.querySelector(".imdb-person-card");
  if (personScrollBox) { personScrollBox.style.overflowAnchor = "none"; personScrollBox.style.overscrollBehavior = "contain"; }
  try {
    const refreshQuery = forceRefresh ? "&refresh=1" : "";
    const [detailResponse, creditsResponse] = await Promise.all([
      fetch(`${API_BASE}/imdb/name?id=${encodeURIComponent(personId)}&section=details${refreshQuery}`, { credentials: "include" }),
      fetch(`${API_BASE}/imdb/name?id=${encodeURIComponent(personId)}&section=credits${refreshQuery}`, { credentials: "include" })
    ]);
    const detail = await detailResponse.json(); const credits = creditsResponse.ok ? await creditsResponse.json() : { data: {} };
    if (!detailResponse.ok) throw new Error(detail.error || `IMDb kişi bilgisi HTTP ${detailResponse.status}`);
    if (requestSequence !== imdbPersonRequestSequence || !modal.isConnected) return;
    const data = detail.data || {}; const creditData = credits.data || {};
    let image = data.image_url || data.primary_image?.url || data.image?.url || data.primaryImage?.url || "";
    if (image && !/^https:\/\//i.test(image)) image = "";
    if (!image) {
      try {
        const imageResponse = await fetch(`${API_BASE}/imdb/name?id=${encodeURIComponent(personId)}&section=images${refreshQuery}`, { credentials: "include" });
        if (imageResponse.ok) { const imagePayload = await imageResponse.json(); const imageRows = Array.isArray(imagePayload.data?.images) ? imagePayload.data.images : Array.isArray(imagePayload.data) ? imagePayload.data : []; image = imageRows.find(item => /^https:\/\//i.test(String(item.url || item.image_url || item.src || "")))?.url || imageRows.find(item => item.image_url)?.image_url || ""; }
      } catch {}
    }
    let tmdbPersonData = null;
    if (tmdbPersonId) {
      try { const tmdbResponse = await fetch(`${API_BASE}/tmdb/person/${encodeURIComponent(tmdbPersonId)}?language=${encodeURIComponent(window.DISFILM_TMDB_LOCALE || "tr-TR")}&append_to_response=external_ids,combined_credits`, { credentials: "include" }); if (tmdbResponse.ok) tmdbPersonData = await tmdbResponse.json(); } catch {}
    }
    if (!image && tmdbPersonData?.profile_path) image = `https://image.tmdb.org/t/p/w342${tmdbPersonData.profile_path}`;
    if (requestSequence !== imdbPersonRequestSequence || !modal.isConnected) return;
    const tmdbCredits = tmdbPersonData?.combined_credits || {};
    const knownFor = Array.isArray(data.known_for) && data.known_for.length ? data.known_for : [...(tmdbCredits.cast || []), ...(tmdbCredits.crew || [])].sort((a,b)=>Number(b.popularity||0)-Number(a.popularity||0));
    const sections = Array.isArray(creditData.sections) ? creditData.sections : [];
    const imdbFilmItems = sections.flatMap(section => (section.credits || []).map(item => ({ ...item, section: section.name || section.type || "Filmografi" })));
    const tmdbFilmItems = [...(tmdbCredits.cast || []), ...(tmdbCredits.crew || [])].map(item => ({ ...item, section: item.job || item.character || "TMDB filmografi", title: item.title || item.name, id: item.id }));
    const filmItems = imdbFilmItems.length ? imdbFilmItems : tmdbFilmItems;
    const professionLabels = { actor:"Oyuncu", actress:"Oyuncu", cast:"Oyuncu kadrosu", director:"Yönetmen", directing:"Yönetmenlik", crew:"Ekip", writing:"Senaryo", production:"Yapım", tmdb_filmografi:"Filmografi", filmografi:"Filmografi", producer:"Yapımcı", writer:"Senarist", cinematographer:"Görüntü yönetmeni", editor:"Kurgu", composer:"Besteci", musician:"Müzisyen", sound_department:"Ses ekibi", camera_department:"Kamera ekibi", production_designer:"Sanat yönetmeni", costume_designer:"Kostüm tasarımcısı", visual_effects:"Görsel efekt", visual_effects_department:"Görsel efekt ekibi", art_department:"Sanat ekibi", sound_department:"Ses ekibi", camera_department:"Kamera ekibi", animation_department:"Animasyon ekibi", casting_department:"Oyuncu seçimi", editorial_department:"Kurgu ekibi", music_department:"Müzik ekibi", production_department:"Yapım ekibi", stunts:"Dublör", script_department:"Senaryo ekibi", self:"Kendisi", archive_footage:"Arşiv görüntüsü" };
    const localizeProfession = value => professionLabels[String(value || "").trim().toLowerCase().replace(/[\s-]+/g, "_")] || "Diğer görev";
    const professionText = (Array.isArray(data.professions) ? data.professions : String(data.professions || data.primary_profession || tmdbPersonData?.known_for_department || role || "").split(/[,;]+/)).map(localizeProfession).filter(Boolean).join(" · ");
    const biography = data.biography || data.bio || data.description || data.about || tmdbPersonData?.biography || "";
    const profileRows = [["Meslek", professionText], ["Doğum tarihi", data.birth_date || data.date_of_birth || data.birthDate], ["Ölüm tarihi", data.death_date || data.date_of_death || data.deathDate], ["Doğum yeri", data.birth_place || data.place_of_birth || data.birthPlace], ["Ödüller", data.awards]];
    const profileHtml = profileRows.filter(([,value]) => value != null && value !== "" && !(Array.isArray(value) && !value.length)).map(([label,value]) => `<div class="imdb-person-field"><strong>${esc(label)}</strong><span>${esc(Array.isArray(value) ? value.join(" · ") : typeof value === "object" ? JSON.stringify(value) : value)}</span></div>`).join("");
    const imageSrc = image ? imageThumbnailUrl(image, personId, "person-card", 1) : "";
    content.innerHTML = `<div class="imdb-person-heading">${imageSrc ? `<div class="imdb-person-photo-wrap"><small class="imdb-person-id">IMDb ${esc(personId)}</small><img src="${esc(imageSrc)}" data-original-src="${esc(image)}" alt="${esc(data.name || personName)}" loading="eager" referrerpolicy="no-referrer">` : `<div class="imdb-person-no-photo" aria-label="Fotoğraf bulunamadı"><small class="imdb-person-id">IMDb ${esc(personId)}</small>♙</div>`}<div><h3>${esc(data.name || personName)}</h3><small>${esc(professionText || localizeProfession(role) || "")}</small></div></div><div class="imdb-person-source">Kaynak: IMDb / Crawlora${tmdbPersonData ? " / TMDB" : ""}</div>${profileHtml ? `<section class="imdb-person-profile"><h4>Kişi bilgileri</h4>${profileHtml}</section>` : ""}${biography ? `<section class="imdb-person-biography"><h4>Biyografi <button type="button" class="imdb-text-translate" data-imdb-text-translate="1" data-translate-source="${esc(biography)}" data-translate-target="imdb-person-bio-${esc(personId)}">Çevir</button></h4><p id="imdb-person-bio-${esc(personId)}">${esc(biography)}</p></section>` : ""}${knownFor.length ? `<button type="button" class="person-poster-gallery-trigger" data-person-open-gallery="known">Bilinen işler (${knownFor.length})</button>` : ""}<button type="button" class="person-poster-gallery-trigger" data-person-open-gallery="filmography">Filmografi (${filmItems.length})</button>`;
    bindPersonPosterGalleryButtons(content, knownFor, filmItems.map(item => ({ ...item, section: localizeProfession(item.section || item.job || item.character || "Filmografi") })));
    const profileImage = content.querySelector(".imdb-person-photo-wrap img");
    profileImage?.addEventListener("error", async () => {
      if (requestSequence !== imdbPersonRequestSequence || !modal.isConnected) return;
      if (!profileImage.dataset.imageFallbackTried) {
        profileImage.dataset.imageFallbackTried = "1";
        try {
          const fallbackResponse = await fetch(`${API_BASE}/imdb/name?id=${encodeURIComponent(personId)}&section=images`, { credentials: "include" });
          if (fallbackResponse.ok) {
            const fallbackPayload = await fallbackResponse.json();
            const fallbackRows = Array.isArray(fallbackPayload.data?.images) ? fallbackPayload.data.images : Array.isArray(fallbackPayload.data) ? fallbackPayload.data : [];
            const fallbackUrl = fallbackRows.map(item => item.url || item.image_url || item.src).find(value => /^https:\/\//i.test(String(value || "")) && value !== profileImage.dataset.originalSrc);
            if (fallbackUrl && requestSequence === imdbPersonRequestSequence && modal.isConnected) { profileImage.dataset.originalSrc = fallbackUrl; profileImage.src = imageThumbnailUrl(fallbackUrl, personId, "person-card", 1); return; }
          }
        } catch {}
        if (profileImage.dataset.originalSrc && profileImage.src !== profileImage.dataset.originalSrc) { profileImage.hidden = true; profileImage.parentElement.classList.add("image-missing"); return; }
      }
      profileImage.hidden = true; profileImage.parentElement.classList.add("image-missing");
    });
    appendPersonImageGallery(content, personId, modal, requestSequence, tmdbPersonId);
    modal.querySelector(".imdb-person-refresh")?.addEventListener("click", () => openImdbPersonCard(personId, personName, role, true, tmdbPersonId, navContext));
  } catch (error) { if (requestSequence === imdbPersonRequestSequence && modal.isConnected) { if (tmdbPersonId) { modal.remove(); return openTmdbPersonCard(tmdbPersonId, personName, role, navContext, personId); } content.innerHTML = `<p class="detail-error">${esc(error.message || "Kişi kartı yüklenemedi.")}</p>`; } }
}

async function openTmdbPersonCard(personId, personName, role = "", navContext = null, imdbPersonId = "") {
  const requestSequence = ++imdbPersonRequestSequence;
  const old = document.querySelector(".imdb-person-modal"); if (old) old.remove();
  const modal = document.createElement("div"); modal.className = "imdb-person-modal"; modal.innerHTML = `<div class="imdb-person-card" role="dialog" aria-modal="true"><div class="imdb-person-toolbar">${personNavigationHtml(navContext)}<button type="button" class="imdb-person-close" aria-label="Kapat">×</button></div><div class="imdb-person-content"><p>TMDB ve IMDb kişi bilgileri yükleniyor…</p></div></div>`; document.body.appendChild(modal); bringOverlayToFront(modal); bindPersonNavigation(modal, navContext);
  modal.addEventListener("click", event => { if (event.target === modal || event.target.closest(".imdb-person-close")) modal.remove(); });
  const personScrollBox = modal.querySelector(".imdb-person-card");
  if (personScrollBox) { personScrollBox.style.overflowAnchor = "none"; personScrollBox.style.overscrollBehavior = "contain"; }
  try {
    const language = window.DISFILM_TMDB_LOCALE || "tr-TR";
    const tmdbPromise = fetch(`${API_BASE}/tmdb/person/${encodeURIComponent(personId)}?language=${encodeURIComponent(language)}&append_to_response=external_ids,combined_credits`, { credentials: "include" });
    const imdbDetailPromise = /^nm\d{5,12}$/i.test(String(imdbPersonId || ""))
      ? fetch(`${API_BASE}/imdb/name?id=${encodeURIComponent(imdbPersonId)}&section=details`, { credentials: "include" }).catch(() => null)
      : Promise.resolve(null);
    const imdbCreditsPromise = /^nm\d{5,12}$/i.test(String(imdbPersonId || ""))
      ? fetch(`${API_BASE}/imdb/name?id=${encodeURIComponent(imdbPersonId)}&section=credits`, { credentials: "include" }).catch(() => null)
      : Promise.resolve(null);
    const [response, imdbDetailResponse, imdbCreditsResponse] = await Promise.all([tmdbPromise, imdbDetailPromise, imdbCreditsPromise]);
    if (!response.ok) throw new Error(`TMDB kişi bilgisi HTTP ${response.status}`);
    const data = await response.json();
    const imdbPayload = imdbDetailResponse?.ok ? await imdbDetailResponse.json().catch(() => null) : null;
    const imdbCreditsPayload = imdbCreditsResponse?.ok ? await imdbCreditsResponse.json().catch(() => null) : null;
    const imdbData = imdbPayload?.data || {};
    const imdbCreditData = imdbCreditsPayload?.data || {};
    const credits = data.combined_credits || {};
    const tmdbKnown = [...(credits.cast || []), ...(credits.crew || [])].sort((a,b)=>Number(b.popularity||0)-Number(a.popularity||0));
    const imdbKnown = Array.isArray(imdbData.known_for) ? imdbData.known_for : [];
    const known = tmdbKnown.length ? tmdbKnown : imdbKnown;
    const sections = Array.isArray(imdbCreditData.sections) ? imdbCreditData.sections : [];
    const imdbFilmItems = sections.flatMap(section => (section.credits || []).map(item => ({ ...item, section: section.name || section.type || "Filmografi" })));
    const tmdbFilmItems = [...(credits.cast || []), ...(credits.crew || [])].map(item => ({ ...item, section: item.job || item.character || "TMDB filmografi", title: item.title || item.name }));
    const filmItems = tmdbFilmItems.length ? tmdbFilmItems : imdbFilmItems;
    const professionLabels = { actor:"Oyuncu", actress:"Oyuncu", cast:"Oyuncu kadrosu", director:"Yönetmen", directing:"Yönetmenlik", crew:"Ekip", writing:"Senaryo", production:"Yapım", tmdb_filmografi:"Filmografi", filmografi:"Filmografi", producer:"Yapımcı", writer:"Senarist", cinematographer:"Görüntü yönetmeni", editor:"Kurgu", composer:"Besteci", musician:"Müzisyen", sound_department:"Ses ekibi", camera_department:"Kamera ekibi", production_designer:"Sanat yönetmeni", costume_designer:"Kostüm tasarımcısı", visual_effects:"Görsel efekt", visual_effects_department:"Görsel efekt ekibi", art_department:"Sanat ekibi", sound_department:"Ses ekibi", camera_department:"Kamera ekibi", animation_department:"Animasyon ekibi", casting_department:"Oyuncu seçimi", editorial_department:"Kurgu ekibi", music_department:"Müzik ekibi", production_department:"Yapım ekibi", stunts:"Dublör", script_department:"Senaryo ekibi", self:"Kendisi", archive_footage:"Arşiv görüntüsü" };
    const localizeProfession = value => professionLabels[String(value || "").trim().toLowerCase().replace(/[\s-]+/g, "_")] || "Diğer görev";
    const professionText = (Array.isArray(imdbData.professions) ? imdbData.professions : String(imdbData.professions || imdbData.primary_profession || data.known_for_department || role || "").split(/[,;]+/)).map(localizeProfession).filter(Boolean).join(" · ");
    const biography = imdbData.biography || imdbData.bio || imdbData.description || data.biography || "";
    const profileRows = [["Meslek", professionText], ["Doğum tarihi", imdbData.birth_date || imdbData.date_of_birth || data.birthday], ["Ölüm tarihi", imdbData.death_date || imdbData.date_of_death || data.deathday], ["Doğum yeri", imdbData.birth_place || imdbData.place_of_birth || data.place_of_birth], ["Ödüller", imdbData.awards]];
    const profileHtml = profileRows.filter(([,value]) => value != null && value !== "" && !(Array.isArray(value) && !value.length)).map(([label,value]) => `<div class="imdb-person-field"><strong>${esc(label)}</strong><span>${esc(Array.isArray(value) ? value.join(" · ") : typeof value === "object" ? JSON.stringify(value) : value)}</span></div>`).join("");
    let image = data.profile_path ? `https://image.tmdb.org/t/p/w342${data.profile_path}` : String(imdbData.image_url || imdbData.primary_image?.url || "");
    if (!/^https:\/\//i.test(image)) image = "";
    const imageSrc = image ? imageThumbnailUrl(image, personId, "person-card", 1) : "";
    const content = modal.querySelector(".imdb-person-content");
    content.innerHTML = `<div class="imdb-person-heading">${imageSrc ? `<img src="${esc(imageSrc)}" data-original-src="${esc(image)}" alt="${esc(data.name || imdbData.name || personName)}" loading="eager" referrerpolicy="no-referrer">` : `<div class="imdb-person-no-photo">♙</div>`}<div><h3>${esc(data.name || imdbData.name || personName)}</h3><small>${esc(professionText || localizeProfession(role) || "")}</small></div></div><div class="imdb-person-source">Kaynak: TMDB${data.external_ids?.imdb_id || imdbPersonId ? ` · IMDb ${esc(data.external_ids?.imdb_id || imdbPersonId)}` : ""}</div>${profileHtml ? `<section class="imdb-person-profile"><h4>Kişi bilgileri</h4>${profileHtml}</section>` : ""}${biography ? `<section class="imdb-person-biography"><h4>Biyografi <button type="button" class="imdb-text-translate" data-imdb-text-translate="1" data-translate-source="${esc(biography)}" data-translate-target="imdb-person-bio-${esc(personId)}">Çevir</button></h4><p id="imdb-person-bio-${esc(personId)}">${esc(biography)}</p></section>` : ""}${known.length ? `<button type="button" class="person-poster-gallery-trigger" data-person-open-gallery="known">Bilinen işler (${known.length})</button>` : ""}<button type="button" class="person-poster-gallery-trigger" data-person-open-gallery="filmography">Filmografi (${filmItems.length})</button>`;
    bindPersonPosterGalleryButtons(content, known, filmItems.map(item => ({ ...item, section: localizeProfession(item.section || item.job || item.character || "Filmografi") })));
    const imageElement = content.querySelector(".imdb-person-heading img");
    imageElement?.addEventListener("error", () => { imageElement.hidden = true; imageElement.parentElement.classList.add("image-missing"); });
    if (/^nm\d{5,12}$/i.test(String(imdbPersonId || "")) || /^\d+$/.test(String(personId || ""))) appendPersonImageGallery(content, imdbPersonId, modal, requestSequence, personId);
  } catch (error) {
    if (imdbPersonId) { modal.remove(); return openImdbPersonCard(imdbPersonId, personName, role, false, personId, navContext); }
    const content = modal.querySelector(".imdb-person-content"); if (content) content.innerHTML = `<p class="detail-error">${esc(error.message || "Kişi bilgisi yüklenemedi.")}</p>`;
  }
  return modal;
}

function renderFilmList(movies, container, filters = {}) {
  if (!movies.length) { container.innerHTML = `<p class="empty">Sonuç bulunamadı.</p>`; return; }
  const notes = [];
  const semanticUsed = movies.some(m => m.semantic_used);
  const semanticOk = movies.some(m => m.semantic_ok);
  const stage1Err = movies.find(m => m.stage1_error);
  if (semanticUsed && !semanticOk && stage1Err) notes.push("Semantik filtre hatası: " + String(stage1Err.stage1_error).slice(0, 80));
  if (movies.some(m => m.unknown)) notes.push("Bazı alanlar bilinmiyor.");
  const header = notes.length ? `<div class="list-note">${notes.map(esc).join(" ")}</div>` : "";
  container.innerHTML = header + movies.map(m => renderFilmCard(m, filters)).join("");
}
let activeTooltip = null;
let searchAbort = null;
function hideTooltip() { if (!activeTooltip) return; activeTooltip.tip.remove(); activeTooltip.btn.classList.remove("show"); activeTooltip = null; }
function showTooltip(btn) {
  hideTooltip();
  const key = btn.dataset.info;
  let text = FILTER_INFO[key] || "";
  if (!text && key?.startsWith("filter_info.family_")) text = FILTER_INFO["filter_info.family_content"] || "";
  if (!text) text = FILTER_INFO["filter_info.general"] || "Bu bilgi, ilgili filtre seçeneğinin kapsamını ve nasıl kullanılacağını açıklar.";
  text = window.disfilmTranslate ? window.disfilmTranslate(text) : text;
  const tip = document.createElement("div");
  tip.className = "info-tooltip";
  tip.textContent = text;
  tip.style.zIndex = "100000";
  document.body.appendChild(tip);
  const rect = btn.getBoundingClientRect(); const tipRect = tip.getBoundingClientRect();
  let left = rect.left + rect.width / 2 - tipRect.width / 2;
  let top = rect.top - tipRect.height - 8;
  if (left < 8) left = 8;
  if (left + tipRect.width > window.innerWidth - 8) left = window.innerWidth - tipRect.width - 8;
  if (top < 8) top = rect.bottom + 8;
  tip.style.left = left + "px"; tip.style.top = top + "px";
  tip.classList.add("show");
  btn.classList.add("show");
  activeTooltip = { tip, btn };
}
document.addEventListener("click", (e) => { const btn = e.target.closest?.(".info-btn"); if (btn) { e.stopPropagation(); if (activeTooltip?.btn === btn) hideTooltip(); else showTooltip(btn); return; } if (!e.target.closest?.(".info-tooltip")) hideTooltip(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") hideTooltip(); });
function addInfoButton(parent, infoKey) { if (!parent || parent.querySelector(".info-btn")) return; const btn = document.createElement("button"); btn.type = "button"; btn.className = "info-btn"; btn.dataset.info = infoKey; btn.setAttribute("aria-label", "Bilgi"); btn.textContent = "ℹ️"; parent.appendChild(btn); }
function injectInfoButtons() {
  document.querySelectorAll("[data-ms][data-name]").forEach(root => { const label = root.querySelector(".ms-label"); if (label) addInfoButton(label, `filter_info.${root.dataset.name}`); });
  const scoreInfo = { imdbMin: "filter_info.imdbMin", imdbMax: "filter_info.imdbMin", imdbVotesMin: "filter_info.imdbVotesMin", tmdbMin: "filter_info.tmdbMin", tmdbMax: "filter_info.tmdbMin", tmdbVotesMin: "filter_info.tmdbVotesMin", yearMin: "filter_info.yearMin", yearMax: "filter_info.yearMin", runtimeMin: "filter_info.runtimeMin", runtimeMax: "filter_info.runtimeMin", locationMin: "filter_info.locationMin", locationMax: "filter_info.locationMin" };
  for (const [id, key] of Object.entries(scoreInfo)) { const label = document.getElementById(id)?.closest(".score-field")?.querySelector("label"); if (label) addInfoButton(label, key); }
  const ratioInfo = { enableLight: "filter_info.dayRatio", enablePlace: "filter_info.outdoorRatio", enableDialogue: "filter_info.dialogueDensity" };
  for (const [id, key] of Object.entries(ratioInfo)) { const label = document.getElementById(id)?.closest(".ratio-head")?.querySelector("label"); if (label) addInfoButton(label, key); }
  ["charMainMin","charMainMax","charSuppMin","charSuppMax","charExtraMin","charExtraMax"].forEach(id => { const label = document.getElementById(id)?.closest(".score-field")?.querySelector("label"); if (label) addInfoButton(label, "filter_info.characterDensity"); });
  const ratedLabel = document.getElementById("ratedLabel"); if (ratedLabel) addInfoButton(ratedLabel, "filter_info.rated");
}

// Ayrı kart örneklerinin birbirini etkilememesi için ayrıntı yükleme durumu kart bazındadır.
const DETAILS_FETCHED = new WeakMap();
const ARTICLE_MOVIE = new WeakMap();
const FIELD_REFRESH_PENDING = new Set();
window.ARTICLE_MOVIE = ARTICLE_MOVIE;
const REFRESH_STATE = new WeakMap();
const BATCH_TIMEOUT_MS = window.FILM_OPTIONS.search.batchTimeoutMs;
const SORT_STRATEGIES = ["vote_count.desc", "vote_average.desc", "popularity.desc", "primary_release_date.asc"];
let LIGHTBOX_ITEMS = [];
let LIGHTBOX_INDEX = -1;
function localizedPersonRole(role, gender) {
  const lang = window.DISFILM_LANGUAGE || "tr";
  if (lang === "tr") return role || "";
  const raw = String(gender ?? "").toLowerCase();
  const female = raw === "1" || raw === "female" || raw === "f" || raw === "woman";
  const male = raw === "2" || raw === "male" || raw === "m" || raw === "man";
  const roles = {
    "Yönetmen": { en: "Director", ar: female ? "مخرجة" : male ? "مخرج" : "مخرج/مخرجة" },
    "Senarist": { en: "Writer", ar: female ? "كاتبة سيناريو" : male ? "كاتب سيناريو" : "كاتب/كاتبة سيناريو" },
    "Oyuncu": { en: female ? "Actress" : male ? "Actor" : "Actor/Actress", ar: female ? "ممثلة" : male ? "ممثل" : "ممثل/ممثلة" },
    "Yapımcı": { en: "Producer", ar: female ? "Producer" : male ? "Producer" : "منتج/منتجة" }
  };
  return roles[role]?.[lang] || (window.disfilmTranslate ? window.disfilmTranslate(role) : role);
}

function attachEksiTopicFrame(container, data) {
  if (!container || !data?.topicUrl || container.querySelector(".eksi-topic-embed")) return;
  let topicUrl;
  try { topicUrl = new URL(data.topicUrl); } catch { return; }
  if (topicUrl.origin !== "https://eksisozluk.com") return;
  const section = document.createElement("section");
  section.className = "eksi-topic-embed";
  section.innerHTML = `<h4>Ekşi Sözlük başlığı</h4><p class="eksi-topic-fallback">Site iframe gösterimini engellerse başlığı yeni sekmede açabilirsiniz.</p><iframe title="Ekşi Sözlük film başlığı" loading="lazy" referrerpolicy="no-referrer" src="${esc(topicUrl.href)}"></iframe><a href="${esc(topicUrl.href)}" target="_blank" rel="noopener noreferrer">Ekşi Sözlük'te yeni sekmede aç ↗</a>`;
  container.appendChild(section);
}

function ensureLightbox() {
  let lb = document.getElementById("lightbox");
  if (!lb) {
    lb = document.createElement("div");
    lb.id = "lightbox"; lb.className = "lightbox";
    lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true");
    lb.style.zIndex = "100000";
    lb.innerHTML = `<button type="button" class="lightbox-close" aria-label="Kapat">✕</button><button type="button" class="lightbox-nav lightbox-prev" aria-label="Önceki görsel">‹</button><div class="lightbox-content"><img alt=""><button type="button" class="lightbox-caption" aria-live="polite" hidden></button></div><button type="button" class="lightbox-nav lightbox-next" aria-label="Sonraki görsel">›</button>`;
    document.body.appendChild(lb);
  }
  if (!lb.querySelector("img")) lb.insertAdjacentHTML("beforeend", `<div class="lightbox-content"><img alt=""><div class="lightbox-caption" aria-live="polite"></div></div>`);
  if (!lb.querySelector(".lightbox-caption")) lb.querySelector(".lightbox-content")?.insertAdjacentHTML("beforeend", `<button type="button" class="lightbox-caption" aria-live="polite" hidden></button>`);
  if (!lb.querySelector(".lightbox-prev")) lb.insertAdjacentHTML("beforeend", `<button type="button" class="lightbox-nav lightbox-prev" aria-label="Önceki görsel">‹</button>`);
  if (!lb.querySelector(".lightbox-next")) lb.insertAdjacentHTML("beforeend", `<button type="button" class="lightbox-nav lightbox-next" aria-label="Sonraki görsel">›</button>`);
  const img = lb.querySelector("img");
  const caption = lb.querySelector(".lightbox-caption");
  const close = () => { lb.classList.remove("open"); LIGHTBOX_ITEMS = []; LIGHTBOX_INDEX = -1; };
  const showAt = (index) => {
    if (!LIGHTBOX_ITEMS.length) return;
    LIGHTBOX_INDEX = (index + LIGHTBOX_ITEMS.length) % LIGHTBOX_ITEMS.length;
    const item = LIGHTBOX_ITEMS[LIGHTBOX_INDEX];
    img.src = item.src; img.alt = item.alt || "";
    const role = item.role ? localizedPersonRole(item.role, item.gender) : "";
    caption.textContent = item.personName ? `${item.personName}${role ? ` (${role})` : ""}` : (item.caption || "");
    caption.hidden = !caption.textContent;
    caption.disabled = !item.personName;
    caption.dataset.personImdb = item.personImdb || "";
    caption.dataset.personTmdb = item.personTmdb || "";
    caption.dataset.personName = item.personName || "";
    caption.dataset.personRole = item.role || "";
    lb.classList.toggle("has-navigation", LIGHTBOX_ITEMS.length > 1);
    lb.querySelector(".lightbox-prev").disabled = LIGHTBOX_ITEMS.length < 2;
    lb.querySelector(".lightbox-next").disabled = LIGHTBOX_ITEMS.length < 2;
  };
  const open = (items, index = 0) => {
    LIGHTBOX_ITEMS = Array.isArray(items) ? items.filter(x => x && x.src) : [];
    if (!LIGHTBOX_ITEMS.length) return;
    showAt(index); lb.classList.add("open"); bringOverlayToFront(lb);
  };
  if (lb.dataset.navigationBound !== "1") {
    lb.dataset.navigationBound = "1";
    lb.addEventListener("click", (e) => {
      if (e.target.closest?.(".lightbox-caption") && !e.target.closest(".lightbox-caption").disabled) { e.stopPropagation(); const cap = e.target.closest(".lightbox-caption"); resolveAndOpenPersonCard(cap.dataset.personImdb, cap.dataset.personTmdb, cap.dataset.personName, cap.dataset.personRole); return; }
      if (e.target.classList.contains("lightbox-close")) { close(); return; }
      if (e.target !== img && !e.target.closest(".lightbox-prev") && !e.target.closest(".lightbox-next")) { close(); return; }
      if (e.target.closest(".lightbox-prev")) { e.stopPropagation(); showAt(LIGHTBOX_INDEX - 1); return; }
      if (e.target.closest(".lightbox-next")) { e.stopPropagation(); showAt(LIGHTBOX_INDEX + 1); }
    });
    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft" && LIGHTBOX_ITEMS.length > 1) { e.preventDefault(); showAt(LIGHTBOX_INDEX - 1); }
      else if (e.key === "ArrowRight" && LIGHTBOX_ITEMS.length > 1) { e.preventDefault(); showAt(LIGHTBOX_INDEX + 1); }
    });
    let startX = null, startY = null, startPointer = null;
    lb.addEventListener("pointerdown", (e) => {
      if (!lb.classList.contains("open") || LIGHTBOX_ITEMS.length < 2 || e.target.closest("button")) return;
      startX = e.clientX; startY = e.clientY; startPointer = e.pointerId;
    }, { passive: true });
    lb.addEventListener("pointerup", (e) => {
      if (startX == null || e.pointerId !== startPointer) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      startX = startY = startPointer = null;
      if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.2) showAt(LIGHTBOX_INDEX + (dx < 0 ? 1 : -1));
    }, { passive: true });
    lb.addEventListener("pointercancel", () => { startX = startY = startPointer = null; }, { passive: true });
  }
  return { element: lb, image: img, open, close };
}

function getPeopleGalleryItems(movie) {
  const groups = [["Yönetmen", movie?.director || []], ["Senarist", movie?.writers || []], ["Oyuncu", (Array.isArray(movie?.cast) && movie.cast.length) ? movie.cast : (movie?.actors || [])], ["Yapımcı", movie?.producers || []]];
  const seen = new Set();
  return groups.flatMap(([role, people]) => (Array.isArray(people) ? people : []).map(person => {
    if (!person || typeof person !== "object" || !person.profile_path) return null;
    const name = String(person.name || person.original_name || person.full_name || "").trim();
    const src = profileUrl(person.profile_path);
    if (!name || !src || seen.has(src)) return null;
    seen.add(src);
    return { src, alt: `${name} (${role})`, personName: name, role, gender: person.gender ?? null, personImdb: person.imdb_id || person.nconst || "", personTmdb: person.tmdb_id || (typeof person.id === "number" || /^\d+$/.test(String(person.id || "")) ? person.id : "") };
  })).filter(Boolean);
}

async function doRefresh(card, btn, forceAll) {
  if (!card || !btn || btn.classList.contains("spinning")) return;
  btn.classList.add("spinning");
  try { await refreshMovie(card, forceAll); }
  catch (err) { console.error("[refresh error]", err); btn.classList.add("error"); setTimeout(() => btn.classList.remove("error"), 2000); alert("Yenileme başarısız: " + (err.message || err)); }
  finally { btn.classList.remove("spinning"); }
}

const FILM_EVENT_CONTAINERS = new WeakSet();
function bindFilmCardEvents(container) {
  if (!container || FILM_EVENT_CONTAINERS.has(container)) return;
  FILM_EVENT_CONTAINERS.add(container);
  const lightboxApi = ensureLightbox();
  container.addEventListener("pointerdown", (e) => {
    const btn = e.target.closest(".film-refresh");
    if (!btn) return;
    const card = btn.closest(".film-card");
    if (!card) return;
    const st = REFRESH_STATE.get(btn);
    if (st?.active) return;
    btn.classList.add("pressing");
    const timer = setTimeout(() => {
      btn.classList.remove("pressing");
      btn.classList.add("long-success");
      setTimeout(() => btn.classList.remove("long-success"), 3000);
      const s = REFRESH_STATE.get(btn);
      if (s) s.fired = true;
      doRefresh(card, btn, true);
    }, 4000);
    REFRESH_STATE.set(btn, { active: true, fired: false, timer });
  });
  container.addEventListener("pointerup", (e) => { const btn = e.target.closest(".film-refresh"); if (!btn) return; const st = REFRESH_STATE.get(btn); if (!st) return; clearTimeout(st.timer); btn.classList.remove("pressing"); if (!st.fired) { const card = btn.closest(".film-card"); if (card) doRefresh(card, btn, false); } REFRESH_STATE.delete(btn); });
  container.addEventListener("pointerleave", (e) => { const btn = e.target.closest(".film-refresh"); if (!btn) return; const st = REFRESH_STATE.get(btn); if (st?.active) { clearTimeout(st.timer); btn.classList.remove("pressing"); REFRESH_STATE.delete(btn); } });
  container.addEventListener("pointercancel", (e) => { const btn = e.target.closest(".film-refresh"); if (!btn) return; const st = REFRESH_STATE.get(btn); if (st?.active) { clearTimeout(st.timer); btn.classList.remove("pressing"); REFRESH_STATE.delete(btn); } });
  container.addEventListener("click", async (e) => {
    const siteBadge = e.target.closest("[data-rating-stats-id]");
    if (siteBadge) {
      e.preventDefault();
      e.stopPropagation();
      const sid = siteBadge.dataset.ratingStatsId;
      const simdb = siteBadge.dataset.ratingStatsImdb;
      const fn = window.showRatingDistribution || (window.UserUI && window.UserUI.showRatingDistribution);
      if (typeof fn === "function") {
        try { fn(sid, simdb); }
        catch (err) { console.error("[site-rating] hata:", err); alert("Grafik açılırken hata: " + (err.message || err)); }
      } else {
        alert("Puan dağılımı şu an yüklenemedi. Sayfayı Ctrl+Shift+R ile yenileyin.");
      }
      return;
    }
    const fieldRefreshBtn = e.target.closest("[data-field-refresh]");
    if (fieldRefreshBtn) {
      e.preventDefault(); e.stopPropagation();
      const familyGuideModal = fieldRefreshBtn.closest("#familyGuideSourceModal");
      const card = fieldRefreshBtn.closest(".film-card") || familyGuideModal?.__familyGuideContext?.card;
      const movie = card && (ARTICLE_MOVIE.get(card) || familyGuideModal?.__familyGuideContext?.movie);
      const field = String(fieldRefreshBtn.dataset.fieldRefresh || "");
      if (!card || !movie || !field) return;
      const refreshFields = field === "imdb_rating_bundle" ? ["imdbRating", "imdbVotes"] : field === "tmdb_rating_bundle" ? ["vote_average", "vote_count"] : [field];
      const refreshKey = `${movie.id}:${field}`;
      if (FIELD_REFRESH_PENDING.has(refreshKey)) return;
      FIELD_REFRESH_PENDING.add(refreshKey);
      const originalRefreshHtml = fieldRefreshBtn.innerHTML;
      fieldRefreshBtn.disabled = true; fieldRefreshBtn.textContent = "…";
      const fieldOptions = field === "streaming_custom_results" ? { platforms: Array.isArray(searchState.filters?.streamingCustom) ? searchState.filters.streamingCustom.map(value => typeof value === "string" ? value : (value?.label || value?.name || "")) : [], useAI: searchState.filters?.useAI !== false } : null;
      const refreshRequest = field.endsWith("_bundle")
        ? fetchMovieDetails(movie, false, undefined, searchState.aiInstruction || "", refreshFields, fieldOptions)
        : fetchMovieDetails(movie, false, undefined, searchState.aiInstruction || "", [field], fieldOptions);
      refreshRequest.then(updated => {
        if (!updated || typeof updated !== "object") throw new Error("Kaynak boş yanıt verdi.");
        const expectedSources = new Set(refreshFields.map(target => Object.entries(FIELD_SOURCE_MAP).find(([, fields]) => fields.includes(target))?.[0]).filter(Boolean));
        const sourceError = Array.isArray(updated._source_errors) ? updated._source_errors.find(item => expectedSources.has(item.source) || refreshFields.includes(item.field)) : null;
        const mdblistValue = updated.mdblist || {};
        const hasTargetValue = field.endsWith("_bundle") ? refreshFields.some(target => updated[target] != null)
          : ["rotten_tomatoes_tomatometer","rotten_tomatoes_popcornmeter","metacritic_metascore","metacritic_user_score","letterboxd","trakt","rogerebert"].includes(field)
          ? (field === "trakt" ? updated.trakt_ratings?.trakt?.value != null
            : field === "rotten_tomatoes_popcornmeter"
              ? (mdblistValue.ratings?.[field] != null || updated.crawlora_ratings?.[field] != null || updated.rotten_tomatoes_detail?.audience_score != null || updated.crawlora_ratings?.rotten_tomatoes_detail?.audience_score != null || updated.crawlora_ratings?.rotten_tomatoes_detail?.scores?.audience_verified != null || updated.crawlora_ratings?.rotten_tomatoes_detail?.scores?.audience_all != null || updated.rotten_tomatoes_detail?.scores?.audience_verified != null || updated.rotten_tomatoes_detail?.scores?.audience_all != null || updated.rotten_tomatoes_popcornmeter != null)
              : mdblistValue.ratings?.[field] != null)
          : field === "mdblist_ratings" ? Object.keys(mdblistValue.ratings || {}).length > 0
          : field === "parents_guide" || field === "reviews" || field === "formats" || field === "justwatch" || field.startsWith("release_dates_") || field.startsWith("awards_") ? mdblistValue[field] != null || (field === "release_dates_digital" && mdblistValue.release_dates?.digital != null) || (field === "release_dates_physical" && mdblistValue.release_dates?.physical != null)
          : updated[field] != null;
        if (sourceError && !hasTargetValue) throw new Error(sourceError.error || `${expectedSource} kaynağı yenileme hatası`);
        const currentMovie = ARTICLE_MOVIE.get(card) || movie;
        const merged = { ...currentMovie };
        const hasIncoming = value => {
          if (value === undefined || value === null || value === "") return false;
          if (Array.isArray(value)) return value.length > 0;
          if (value && typeof value === "object") return Object.values(value).some(hasIncoming);
          return true;
        };
        const mergeIncoming = (previous, incoming) => {
          if (!hasIncoming(incoming)) return previous;
          if (Array.isArray(incoming)) {
            const values = new Map();
            const keyOf = item => item && typeof item === "object" ? String(item.id ?? item.tmdb_id ?? item.imdb_id ?? item.name ?? item.title ?? JSON.stringify(item)) : String(item);
            for (const item of Array.isArray(previous) ? previous : []) values.set(keyOf(item), item);
            for (const item of incoming) if (hasIncoming(item)) { const key = keyOf(item); values.set(key, values.has(key) && item && typeof item === "object" ? mergeIncoming(values.get(key), item) : item); }
            return [...values.values()];
          }
          if (previous && incoming && typeof previous === "object" && typeof incoming === "object" && !Array.isArray(previous) && !Array.isArray(incoming)) {
            const result = { ...previous };
            for (const [key, value] of Object.entries(incoming)) if (hasIncoming(value)) result[key] = mergeIncoming(previous[key], value);
            return result;
          }
          return incoming;
        };
        const ratingKeys = ["rotten_tomatoes_tomatometer","rotten_tomatoes_popcornmeter","metacritic_metascore","metacritic_user_score","letterboxd","trakt","rogerebert"];
        const mdblistDirectFields = ["mdblist_ratings","parents_guide","awards_won","awards_nominated","reviews","formats","justwatch","release_dates_digital","release_dates_physical"];
        if (field === "trakt" && updated.trakt_ratings?.trakt) {
          merged.trakt_ratings = { ...(currentMovie.trakt_ratings || {}), ...updated.trakt_ratings, trakt: mergeIncoming(currentMovie.trakt_ratings?.trakt, updated.trakt_ratings.trakt) };
        } else if (ratingKeys.includes(field) || field === "mdblist_ratings") {
          const freshRatings = updated.mdblist?.ratings || updated.mdblist_ratings || {};
          const oldRatings = currentMovie.mdblist?.ratings || currentMovie.mdblist_ratings || {};
          const nextRatings = { ...oldRatings };
          if (field === "mdblist_ratings") {
            for (const [key, value] of Object.entries(freshRatings)) nextRatings[key] = mergeIncoming(oldRatings[key], value);
          } else if (hasIncoming(freshRatings[field]?.value) || hasIncoming(freshRatings[field]?.votes)) {
            nextRatings[field] = mergeIncoming(oldRatings[field], freshRatings[field]);
          }
          merged.mdblist = { ...(currentMovie.mdblist || {}), ratings: nextRatings };
          if (field === "rotten_tomatoes_popcornmeter") {
            if (hasIncoming(updated.crawlora_ratings)) merged.crawlora_ratings = mergeIncoming(currentMovie.crawlora_ratings, updated.crawlora_ratings);
            if (hasIncoming(updated.rotten_tomatoes_detail)) merged.rotten_tomatoes_detail = mergeIncoming(currentMovie.rotten_tomatoes_detail, updated.rotten_tomatoes_detail);
            if (hasIncoming(updated.rotten_tomatoes_popcornmeter)) merged.rotten_tomatoes_popcornmeter = mergeIncoming(currentMovie.rotten_tomatoes_popcornmeter, updated.rotten_tomatoes_popcornmeter);
          }
        } else if (mdblistDirectFields.includes(field)) {
          const currentMDB = currentMovie.mdblist || {};
          const freshMDB = updated.mdblist || {};
          if (field === "release_dates_digital" || field === "release_dates_physical") {
            const key = field.endsWith("digital") ? "digital" : "physical";
            const incoming = freshMDB.release_dates?.[key];
            if (hasIncoming(incoming)) merged.mdblist = { ...currentMDB, release_dates: { ...(currentMDB.release_dates || {}), [key]: incoming } };
          } else if (field === "mdblist_ratings") {
            const nextRatings = { ...(currentMDB.ratings || {}) };
            for (const [key, value] of Object.entries(freshMDB.ratings || {})) nextRatings[key] = mergeIncoming(nextRatings[key], value);
            merged.mdblist = { ...currentMDB, ratings: nextRatings };
          } else if (hasIncoming(freshMDB[field])) merged.mdblist = { ...currentMDB, [field]: mergeIncoming(currentMDB[field], freshMDB[field]) };
        } else if (field === "imdb_rating_bundle") {
          for (const key of ["imdbRating", "imdbVotes"]) if (hasIncoming(updated[key])) merged[key] = updated[key];
          if (updated.omdb_ratings) merged.omdb_ratings = mergeIncoming(currentMovie.omdb_ratings, updated.omdb_ratings);
        } else if (field === "tmdb_rating_bundle") {
          for (const key of ["vote_average", "vote_count"]) if (hasIncoming(updated[key])) merged[key] = updated[key];
        } else if (field === "site_rating") {
          if (hasIncoming(updated.site_rating)) merged.site_rating = updated.site_rating;
          if (hasIncoming(updated.site_rating_count)) merged.site_rating_count = updated.site_rating_count;
        } else if (field === "overview") {
          if (hasIncoming(updated.overview)) merged.overview = updated.overview;
          const overviewKey = `overview_${uiLang}`;
          if (hasIncoming(updated[overviewKey])) merged[overviewKey] = updated[overviewKey];
        } else if (field === "watch_availability" && updated.watch_availability) merged.watch_availability = updated.watch_availability;
        else if (hasIncoming(updated[field])) merged[field] = mergeIncoming(currentMovie[field], updated[field]);
        if (Array.isArray(updated._source_trace)) {
          const refreshedFieldSet = new Set(refreshFields);
          const retained = (Array.isArray(currentMovie._source_trace) ? currentMovie._source_trace : []).filter(item => !(item.fields || []).some(name => refreshedFieldSet.has(name)));
          merged._source_trace = [...retained, ...updated._source_trace];
        }
        if (Array.isArray(updated._source_errors)) {
          const refreshedFieldSet = new Set(refreshFields);
          const retainedErrors = (Array.isArray(currentMovie._source_errors) ? currentMovie._source_errors : []).filter(item => !refreshedFieldSet.has(item.field) && !(item.fields || []).some(name => refreshedFieldSet.has(name)));
          merged._source_errors = [...retainedErrors, ...updated._source_errors];
        }
        const refreshedSources = Object.fromEntries(refreshFields.filter(target => updated._field_sources?.[target]).map(target => [target, updated._field_sources[target]]));
        if (Object.keys(refreshedSources).length || updated._field_sources?.[field]) merged._field_sources = { ...(currentMovie._field_sources || {}), ...refreshedSources, ...(updated._field_sources?.[field] ? { [field]: updated._field_sources[field] } : {}) };
        const detailsWereOpen = !!card.querySelector(".film-details.open");
        const galleryWasOpen = !!card.querySelector(".film-gallery.open");
        const idx = searchState.lastMovies.findIndex(x => String(x.id) === String(movie.id));
        if (idx >= 0) searchState.lastMovies[idx] = { ...searchState.lastMovies[idx], ...merged };
        const wrap = document.createElement("div"); wrap.innerHTML = renderFilmCard(merged, window.__lastFilters || {});
        const newCard = wrap.firstElementChild;
        ARTICLE_MOVIE.set(newCard, merged);
        if (detailsWereOpen) newCard.querySelector(".film-details")?.classList.add("open");
        const familyGuideWasOpen = !!card.querySelector(".family-guide-accordion[open]");
        if (familyGuideWasOpen) newCard.querySelector(".family-guide-accordion")?.setAttribute("open", "");
        card.replaceWith(newCard);
        if (familyGuideModal) {
          familyGuideModal.__familyGuideContext = { ...(familyGuideModal.__familyGuideContext || {}), card: newCard, movie: merged };
          if (familyGuideModal.__familyGuideContext.source === "ai") {
            const body = familyGuideModal.querySelector(".family-guide-source-body");
            if (body) body.innerHTML = formatFamilyContent(merged.family_content, merged.adult);
          }
        }
        const fallbackError = Array.isArray(updated._source_errors) ? updated._source_errors.find(item => item.source === "llm-field-fallback" && (!item.field || item.field === field || refreshFields.includes(item.field))) : null;
        if (fallbackError && newCard) {
          const refreshedControl = [...newCard.querySelectorAll("[data-field-refresh]")].find(control => control.dataset.fieldRefresh === field);
          if (refreshedControl) refreshedControl.title = `Yeni bilgi bulunamadı; mevcut değer korundu. ${fallbackError.error || ""}`;
        }
        if (galleryWasOpen) {
          const imageButton = newCard.querySelector(`[data-images-id="${CSS.escape(String(movie.id))}"]`);
          if (imageButton) imageButton.click();
        }
        if (window.DisfilmMovieStore?.update) window.DisfilmMovieStore.update(merged);
      }).catch(error => {
        fieldRefreshBtn.disabled = false; fieldRefreshBtn.innerHTML = originalRefreshHtml;
        fieldRefreshBtn.title = `Yenileme başarısız: ${error.message}. Yeniden deneyin.`;
        fieldRefreshBtn.classList.add("field-refresh-error");
      }).finally(() => FIELD_REFRESH_PENDING.delete(refreshKey));
      return;
    }
    const identityRetryBtn = e.target.closest("[data-identity-retry]");
    if (identityRetryBtn) {
      e.preventDefault(); e.stopPropagation();
      const card = identityRetryBtn.closest(".film-card");
      const movie = card ? (ARTICLE_MOVIE.get(card) || {}) : null;
      if (!movie) return;
      const originalText = identityRetryBtn.textContent;
      identityRetryBtn.disabled = true; identityRetryBtn.textContent = "Eşleştiriliyor…";
      try {
        const updated = await fetchMovieDetails(movie, false, undefined, "", ["imdbID", "imdbRating", "imdbVotes", "runtime", "genres", "production_countries", "director", "writers", "cast", "producers"]);
        if (updated) {
          Object.assign(movie, updated);
          const hasTmdb = /^\d{1,12}$/.test(String(movie.tmdb_id || movie.id || ""));
          const hasImdb = /^tt\d{5,12}$/i.test(String(movie.imdb_id || movie.imdbID || ""));
          movie._identity_match_status = hasTmdb && hasImdb ? "matched" : hasTmdb ? "IMDb kimliği henüz bulunamadı; TMDB bilgileri kullanılabilir." : hasImdb ? "TMDB kimliği bulunamadı; IMDb bilgileri kullanılabilir." : "Kimlik eşleştirmesi tamamlanamadı.";
          ARTICLE_MOVIE.set(card, movie);
          if (window.DisfilmMovieStore?.update) window.DisfilmMovieStore.update(movie);
        }
      } catch (error) {
        movie._identity_match_status = `Kimlik eşleştirme hatası: ${String(error?.message || error).slice(0, 180)}`;
        ARTICLE_MOVIE.set(card, movie);
        if (window.DisfilmMovieStore?.update) window.DisfilmMovieStore.update(movie);
        else { const status = card.querySelector(".identity-match-status span"); if (status) status.textContent = movie._identity_match_status; }
      } finally {
        if (identityRetryBtn.isConnected) { identityRetryBtn.disabled = false; identityRetryBtn.textContent = originalText; }
      }
      return;
    }
    const familyGuideSourceBtn = e.target.closest("[data-family-guide-source]");
    if (familyGuideSourceBtn) {
      e.preventDefault(); e.stopPropagation();
      const existingModal = familyGuideSourceBtn.closest("#familyGuideSourceModal");
      const card = familyGuideSourceBtn.closest(".film-card") || existingModal?.__familyGuideContext?.card;
      const movie = card ? (ARTICLE_MOVIE.get(card) || existingModal?.__familyGuideContext?.movie || {}) : {};
      const source = String(familyGuideSourceBtn.dataset.familyGuideSource || "");
      const title = ({ ai:"Yapay Zeka", imdb:"IMDb", doesthedogdie:"DoesTheDogDie" })[source] || "Aile Rehberi Kaynağı";
      const modal = openFamilyGuideSourceModal(title, `<p class="family-source-loading">${esc(title)} kaynağı çağrılıyor…</p>`, card, movie, source);
      const cacheKey = `${familyGuideMovieKey(movie)}::${source}`;
      const cached = familyGuideSourceCache.get(cacheKey);
      const storedHtml = getStoredFamilyGuideSourceHtml(source, movie);
      familyGuideSourceBtn.disabled = true;
      (async () => {
        try {
          if (cached?.html) {
            updateFamilyGuideSourceModal(title, cached.html, card, movie, source);
            return;
          }
          if (storedHtml != null) {
            familyGuideSourceCache.set(cacheKey, { html: storedHtml });
            updateFamilyGuideSourceModal(title, storedHtml, card, movie, source);
            return;
          }
          let pending = cached?.promise;
          if (!pending) {
            pending = (async () => {
              if (source === "ai") {
                const updated = await fetchMovieDetails(movie, false, undefined, searchState.aiInstruction || "", ["family_content"], { familyGuideSource: "ai" });
                if (updated) Object.assign(movie, updated);
                return formatFamilyContent(movie.family_content, movie.adult);
              }
              if (source === "imdb") {
                const imdbId = String(movie.imdbID || movie.imdb_id || "");
                if (!/^tt\d{5,12}$/i.test(imdbId)) throw new Error("Geçerli IMDb kimliği bulunamadı.");
                const params = new URLSearchParams({ id: imdbId, section: "parents-guide", movie_id: String(movie.id || ""), title: movie.original_title || movie.title || "", year: String(movie.release_date || "").slice(0,4), refresh: "1" });
                const response = await fetch(`${API_BASE}/imdb/title?${params}`, { credentials: "include" });
                const payload = await response.json();
                if (!response.ok || !payload.ok) throw new Error(payload.error || `IMDb Parents Guide HTTP ${response.status}`);
                const data = payload.data;
                movie.imdb_parents_guide = { data, mapped: data?.mapped || {}, fetched_at: payload.fetched_at || Date.now(), source: "crawlora-imdb" };
                movie._family_guide_sources = { ...(movie._family_guide_sources || {}), imdb: { status: "complete", fetched_at: payload.fetched_at || Math.floor(Date.now() / 1000) } };
                return formatIMDbFamilyGuide(data);
              }
              if (source === "doesthedogdie") {
                const updated = await fetchMovieDetails(movie, false, undefined, "", ["doesthedogdie_info"], { familyGuideSource: "doesthedogdie" });
                if (updated) Object.assign(movie, updated);
                return formatDoesTheDogDie(movie.doesthedogdie_info, movie.id) || `<p>DoesTheDogDie bu film için görüntülenebilir konu bildirimi döndürmedi.</p>`;
              }
              throw new Error("Bilinmeyen Aile Rehberi kaynağı.");
            })();
            familyGuideSourceCache.set(cacheKey, { promise: pending });
          }
          const html = await pending;
          familyGuideSourceCache.set(cacheKey, { html });
          if (card) ARTICLE_MOVIE.set(card, movie);
          if (window.DisfilmMovieStore?.update) window.DisfilmMovieStore.update(movie, { render: false });
          updateFamilyGuideSourceModal(title, html, card, movie, source);
        } catch (error) {
          familyGuideSourceCache.delete(cacheKey);
          updateFamilyGuideSourceModal(title, `<p class="family-source-error">Kaynak sorgusu başarısız: ${esc(String(error?.message || error))}</p><button type="button" data-family-guide-source="${esc(source)}">Tekrar dene</button>`, card, movie, source);
        } finally { familyGuideSourceBtn.disabled = false; }
      })();
      return;
    }
    const fieldSourceBtn = e.target.closest("[data-field-source]");
    if (fieldSourceBtn) { e.preventDefault(); e.stopPropagation(); const card = fieldSourceBtn.closest(".film-card"); const movie = ARTICLE_MOVIE.get(card); if (movie) showSourceInfo(movie, String(fieldSourceBtn.dataset.fieldSource || "")); return; }
    const sourceBtn = e.target.closest("[data-source-info]"); if (sourceBtn) { e.preventDefault(); const card = sourceBtn.closest(".film-card"); const movie = ARTICLE_MOVIE.get(card); if (movie) showSourceInfo(movie); return; }
    const person = e.target.closest("a.person-link"); if (person) {
      e.preventDefault();
      const entry = { name: person.dataset.personName || "", role: (person.dataset.personRole === "Oyuncu" ? "Aktör/Aktris" : (person.dataset.personRole || "")), imdbId: person.dataset.personImdb || "", tmdbId: person.dataset.personTmdb || "", image: person.dataset.personSrc || "" };
      const entries = peopleForFilmCard(person.closest(".film-card"), entry);
      const index = Math.max(0, entries.findIndex(item => item.name.toLocaleLowerCase() === entry.name.toLocaleLowerCase() && item.role === entry.role));
      showPersonPhotoPreview(entries, index);
      return;
    }
    const poster = e.target.closest("img.film-poster"); if (poster) { if (poster.dataset.disfilmBlobUrl) lightboxApi.open([{ src: poster.src, alt: poster.alt || "" }]); return; }
    const galleryImg = e.target.closest(".gallery-host img[data-thumb-url], .film-gallery img, .imdb-image-grid img"); if (galleryImg) { const galleryGroup = galleryImg.closest(".people-gallery") || galleryImg.closest(".film-image-gallery") || galleryImg.closest(".film-gallery") || galleryImg.closest(".imdb-image-grid"); const galleryImages = [...galleryGroup.querySelectorAll("img")]; const galleryItems = galleryImages.map(image => ({ src: image.dataset.fullSrc || image.dataset.thumbUrl || image.src, alt: image.alt || "", personName: image.dataset.personName || "", role: image.dataset.personRole || "", gender: image.dataset.personGender || null, caption: image.dataset.caption || "" })); const currentIndex = galleryImages.indexOf(galleryImg); lightboxApi.open(galleryItems, currentIndex); return; }
    const btn = e.target.closest("button"); if (!btn) return;
    if (btn.matches(".gallery-category-tabs [data-gallery-category]")) {
      const host = btn.closest(".gallery-host"); const card = btn.closest(".film-card"); const movie = card ? (ARTICLE_MOVIE.get(card) || {}) : {};
      const groups = host?._gallerySourceGroups || movie._visual_source_groups; const content = host?.querySelector(".gallery-source-content");
      const source = host?.querySelector("[data-gallery-source-select]")?.value || (groups?.crawlora?.length ? "crawlora" : Object.keys(groups || {}).find(key => groups[key]?.length));
      if (!host || !content || !groups || !source) return;
      host.querySelectorAll(".gallery-category-tabs [data-gallery-category]").forEach(item => item.classList.toggle("is-active", item === btn));
      const view = host.classList.contains("imdb-person-images") ? host.querySelector(".gallery-source-content-inner") : content;
      view._galleryPaging = host._galleryPaging || content._galleryPaging || {};
      try { await ensureGallerySourceLoaded(host, source, btn.dataset.galleryCategory, groups, movie, card); } catch (error) { console.warn("[gallery-category]", error); }
      await renderGallerySourceView(view, source, groups, 1, String(movie.id || movie.imdb_id || movie.imdbID || host.dataset.personId || card?.dataset.movieId || ""), btn.dataset.galleryCategory);
      maybeStartGalleryAnalysis(host, String(card?.querySelector("[data-images-id]")?.dataset.imagesId || ""), source, btn.dataset.galleryCategory); return;
    }
    if (btn.matches("[data-gallery-source-toggle]")) {
      const picker = btn.closest(".gallery-source-picker"); picker?.classList.toggle("open"); return;
    }
    if (btn.matches("[data-gallery-source]")) {
      const host = btn.closest(".gallery-host"); const card = btn.closest(".film-card"); const movie = card ? (ARTICLE_MOVIE.get(card) || {}) : {}; const source = btn.dataset.gallerySource;
      const groups = host?._gallerySourceGroups || movie._visual_source_groups; const content = host?.querySelector(".gallery-source-content"); if (!content || !groups) return;
      const category = galleryCategories(groups[source], source)[0] || "unknown";
      const picker = host.querySelector("[data-gallery-source-select]"); if (picker) picker.value = source;
      const tabs = host.querySelector(".gallery-category-tabs"); if (tabs) tabs.innerHTML = galleryCategories(groups[source], source).map(type => `<button type="button" data-gallery-category="${type}" class="${type === category ? "is-active" : ""}">${GALLERY_CATEGORY_LABELS[type]}</button>`).join("");
      const view = host.classList.contains("imdb-person-images") ? host.querySelector(".gallery-source-content-inner") : content;
      view._galleryPaging = host._galleryPaging || content._galleryPaging || {};
      try { await ensureGallerySourceLoaded(host, source, category, groups, movie, card); } catch (error) { console.warn("[gallery-source]", error); }
      await renderGallerySourceView(view, source, groups, 1, String(movie.id || movie.imdb_id || movie.imdbID || host.dataset.personId || card?.dataset.movieId || ""), category);
      maybeStartGalleryAnalysis(host, String(card?.querySelector("[data-images-id]")?.dataset.imagesId || ""), source, category); return;
    }
    if (btn.matches("[data-gallery-more]")) {
      const host = btn.closest(".gallery-host"); const card = btn.closest(".film-card"); const movie = card ? (ARTICLE_MOVIE.get(card) || {}) : {}; const content = host?.querySelector(".gallery-source-content"); const groups = host?._gallerySourceGroups || movie._visual_source_groups; const source = content?.querySelector("[data-gallery-source-grid]")?.dataset.gallerySource || host?.querySelector("[data-gallery-source-select]")?.value; if (!content || !source || !groups) return;
      btn.disabled = true; const view = host.classList.contains("imdb-person-images") ? host.querySelector(".gallery-source-content-inner") : content;
      view._galleryPaging = host._galleryPaging || content._galleryPaging || {};
      const identity = String(movie._visual_imdb_id || movie.imdb_id || movie.imdbID || host.dataset.personId || "");
      try {
        if (btn.dataset.galleryFetchMore === "1") {
          if (source === "crawlora") await fetchNextCrawloraGalleryPage(host, view, groups, btn.dataset.galleryCategory, identity);
          else await fetchNextGallerySourcePage(host, view, groups, source, btn.dataset.galleryCategory, identity);
        }
        await renderGallerySourceView(view, source, groups, Number(btn.dataset.galleryPage || 2), identity, btn.dataset.galleryCategory);
      } catch (error) { btn.disabled = false; btn.title = error.message || String(error); }
      return;
    }
    if (btn.matches("[data-gallery-refresh]")) {
      const card = btn.closest(".film-card"); const imageButton = card?.querySelector("[data-images-id]"); const gallery = card?.querySelector(".film-gallery");
      if (!imageButton || !gallery) return;
      const current = ARTICLE_MOVIE.get(card); if (current) { delete current._visual_images; delete current._visual_source_groups; delete current._visual_paging; delete current._visual_imdb_id; delete current._visual_analysis_status; ARTICLE_MOVIE.set(card, current); }
      gallery._galleryLoadedSources = new Set(); gallery._galleryPaging = {}; gallery._galleryAnalysisEligibility = {};
      gallery.classList.remove("open"); imageButton.dataset.imagesRefresh = "1"; imageButton.textContent = "Görseller"; imageButton.click(); return;
    }
    if (btn.dataset.dtddMore !== undefined) {
      const section = btn.closest(".dtdd-result-section");
      const template = section?.querySelector(".dtdd-lazy-template");
      const list = section?.querySelector(".dtdd-lazy-list");
      if (!template || !list) { btn.remove(); return; }
      const next = Array.from(template.content.children).slice(0, 10);
      if (next.length) list.append(...next);
      if (!template.content.children.length) btn.remove();
      return;
    }
    if (btn.matches("[data-imdb-vote-distribution]")) {
      const imdbId = btn.dataset.imdbId; const card = btn.closest(".film-card"); const movie = ARTICLE_MOVIE.get(card) || {};
      if (!/^tt\d{5,12}$/i.test(String(imdbId || ""))) return;
      let payload = movie._imdb_raw?.ratings || (movie.imdb_ratings?.data ? { data: movie.imdb_ratings.data } : null);
      const voteDialog = openImdbVoteDistribution(payload?.data || null, `${movie.original_title || movie.title || "Film"} · IMDb oy dağılımı`, !payload?.data);
      if (!payload?.data) {
        btn.disabled = true;
        try {
          const panel = card?.querySelector(".imdb-extra-panel"); const params = new URLSearchParams({ id: imdbId, section: "ratings", movie_id: panel?.dataset.imdbMovieId || card?.dataset.movieId || "", title: panel?.dataset.imdbTitle || movie.original_title || movie.title || "", year: panel?.dataset.imdbYear || String(movie.release_date || "").slice(0,4) || movie.year || "" });
          const response = await fetch(`${API_BASE}/imdb/title?${params}`, { credentials: "include" }); const result = await response.json(); if (!response.ok || !result.ok) throw new Error(result.error || `IMDb HTTP ${response.status}`);
          payload = result; movie._imdb_raw = { ...(movie._imdb_raw || {}), ratings: result }; movie.imdb_ratings = { data: result.data, fetched_at: Date.now(), source: "imdb" }; ARTICLE_MOVIE.set(card, movie);
          voteDialog.render(result.data);
        } catch (error) { voteDialog.render(null, false, error.message || String(error)); return; }
        finally { btn.disabled = false; }
      }
      if (payload?.data) voteDialog.render(payload.data); return;
    }
    if (btn.matches("[data-imdb-section]")) {
      e.preventDefault(); e.stopPropagation();
      const parentDetails = btn.closest("details.imdb-lazy-section, details.imdb-box-office-details, details.imdb-awards-details");
      if (parentDetails) parentDetails.open = true;
        if (parentDetails) queueMicrotask(() => { if (parentDetails.isConnected) parentDetails.open = true; });
      const section = btn.dataset.imdbSection; const imdbId = btn.dataset.imdbId;
      const panel = btn.closest("[data-imdb-panel]") || btn.closest(".imdb-extra-panel"); const card = btn.closest(".film-card");
      const collapsibleSection = ["trivia", "goofs", "quotes"].includes(section);
      const sectionOutput = collapsibleSection ? panel?.querySelector(".imdb-extra-results") : (btn.closest(".imdb-lazy-section")?.querySelector(".imdb-lazy-output") || btn.parentElement?.querySelector(".imdb-lazy-output"));
      const inlineOutput = btn.closest(".imdb-box-office-details, .imdb-awards-details")?.querySelector(".imdb-lazy-output");
      const output = sectionOutput || inlineOutput || panel?.querySelector(".imdb-extra-results");
      if (!section || !imdbId || !output) return;
      if (collapsibleSection && panel) {
        const alreadyOpen = panel.dataset.openSection === section && btn.getAttribute("aria-expanded") === "true";
        panel.querySelectorAll("[data-imdb-section]").forEach(tab => {
          tab.classList.toggle("is-active", !alreadyOpen && tab === btn);
          tab.setAttribute("aria-expanded", String(!alreadyOpen && tab === btn));
        });
        panel.dataset.openSection = alreadyOpen ? "" : section;
        output.hidden = alreadyOpen;
        if (alreadyOpen) return;
      }
      const movie = ARTICLE_MOVIE.get(card) || {};
      const cache = movie._imdb_raw && movie._imdb_raw[section];
      if (cache && section !== "images") { output.innerHTML = section === "awards" ? renderImdbStructuredDetails(cache.data, "awards") : section === "box-office" ? renderImdbStructuredDetails(cache.data, "box-office") : ["trivia", "goofs", "quotes"].includes(section) ? renderImdbTranslatableData(cache.data, `imdb-${section}-${imdbId}`) : renderImdbRawData(cache.data); return; }
      if (!collapsibleSection) btn.disabled = true;
      const oldText = btn.textContent; btn.textContent = "Yükleniyor…";
      try {
        const params = new URLSearchParams({ id: imdbId, section, movie_id: panel?.dataset.imdbMovieId || card?.dataset.movieId || "", title: panel?.dataset.imdbTitle || movie.original_title || movie.title || "", year: panel?.dataset.imdbYear || String(movie.release_date || "").slice(0,4) || movie.year || "" });
        if (section === "images") { params.set("limit", "1000"); params.set("type", "still_frame"); }
        const res = await fetch(`${API_BASE}/imdb/title?${params}`, { credentials: "include" });
        const payload = await res.json(); if (!res.ok || !payload.ok) throw new Error(payload.error || `IMDb HTTP ${res.status}`);
        movie._imdb_raw = { ...(movie._imdb_raw || {}), [section]: payload };
        if (collapsibleSection && panel?.dataset.openSection !== section) return;
        if (section === "images") {
          const first = imdbImageRows(payload.data);
          // Crawlora'nın izin verdiği sabit türler; ayrı image-types isteği olmadan sekmeler hazırlanır.
          const categories = ["behind_the_scenes", "event", "poster", "product", "production_art", "publicity", "still_frame", "unknown"];
          output.innerHTML = `<div class="imdb-image-toolbar"><div class="imdb-image-categories">${categories.map(type => `<button type="button" data-imdb-image-category="${esc(type)}" data-imdb-id="${esc(imdbId)}" class="${type === "still_frame" ? "is-active" : ""}">${esc(imdbImageTypeLabel(type))}</button>`).join("")}</div></div><div class="imdb-image-results"></div>`;
          renderImdbImageGrid(output.querySelector(".imdb-image-results"), first, "still_frame", 1, Boolean(payload.data?.has_more), movie.id || movie.imdb_id || movie.imdbID || card?.dataset.movieId || "");
          if (first.length) movie._imdb_raw.imagePage = { type: "still_frame", page: 1, items: first, hasMore: Boolean(payload.data?.has_more) };
        } else if (section === "box-office") {
          movie.imdb_box_office = { data: payload.data, source: "imdb", fetched_at: Date.now() };
          output.innerHTML = section === "awards" ? renderImdbStructuredDetails(payload.data, "awards") : section === "box-office" ? renderImdbStructuredDetails(payload.data, "box-office") : ["trivia", "goofs", "quotes"].includes(section) ? renderImdbTranslatableData(payload.data, `imdb-${section}-${imdbId}`) : renderImdbRawData(payload.data);
        } else if (section === "awards") {
          movie.imdb_awards = { data: payload.data, source: "imdb", fetched_at: Date.now() };
          output.innerHTML = section === "awards" ? renderImdbStructuredDetails(payload.data, "awards") : section === "box-office" ? renderImdbStructuredDetails(payload.data, "box-office") : ["trivia", "goofs", "quotes"].includes(section) ? renderImdbTranslatableData(payload.data, `imdb-${section}-${imdbId}`) : renderImdbRawData(payload.data);
        } else if (section === "public-facts-analysis") {
          const source = payload.data && typeof payload.data === "object" ? payload.data : {};
          const pick = (...keys) => keys.map(key => source[key]).find(value => value != null && value !== "");
          const asList = value => value == null ? [] : (Array.isArray(value) ? value : [value]);
          const names = value => asList(value).map(item => typeof item === "string" ? item : (item?.name || item?.title || item?.person?.name || "")).filter(Boolean);
          const mergePeople = (oldValue, incoming) => { const rows = [...(Array.isArray(oldValue) ? oldValue : (oldValue ? [oldValue] : [])), ...asList(incoming).map(item => typeof item === "string" ? { name: item } : item)]; const seen = new Set(); return rows.filter(item => { const name = typeof item === "string" ? item : (item?.name || item?.title || ""); const key = String(name).normalize("NFKC").toLocaleLowerCase(); if (!key || seen.has(key)) return false; seen.add(key); return true; }); };
          const mergeKeywords = (oldValue, incoming) => { const merged = [...names(oldValue), ...names(incoming)]; return [...new Map(merged.map(name => [name.normalize("NFKC").toLocaleLowerCase(), name])).values()]; };
          const directorFacts = pick("directors", "director", "Directors");
          const writerFacts = pick("writers", "writer", "Writers");
          const castFacts = pick("principal_cast", "principalCast", "cast", "Cast");
          const countryFacts = pick("countries_of_origin", "countriesOfOrigin", "production_countries");
          const keywordFacts = pick("keywords", "Keywords");
          if (directorFacts) movie.director = mergePeople(movie.director, directorFacts);
          if (writerFacts) movie.writers = mergePeople(movie.writers, writerFacts);
          if (castFacts) movie.cast = mergePeople(movie.cast, castFacts);
          if (countryFacts && !(Array.isArray(movie.production_countries) && movie.production_countries.length)) movie.production_countries = asList(countryFacts).map(item => typeof item === "string" ? item : (item?.name || item?.text || "")).filter(Boolean);
          if (keywordFacts) movie.keywords = mergeKeywords(movie.keywords, keywordFacts);
          const characterFacts = pick("characters", "Characters", "character_names");
          if (characterFacts) movie.imdb_character_facts = asList(characterFacts).map(item => typeof item === "string" ? { character: item } : { name: item?.name || item?.person?.name || "", character: item?.character || item?.characters || item?.role || "" }).filter(item => item.character || item.name);
          const adultFact = pick("is_adult", "isAdult", "adult");
          if (adultFact != null && movie.adult == null) movie.adult = adultFact === true || /^(true|yes|evet)$/i.test(String(adultFact));
          const mapped = new Set(["directors","director","Directors","writers","writer","Writers","principal_cast","principalCast","cast","Cast","countries_of_origin","countriesOfOrigin","production_countries","keywords","Keywords","characters","Characters","character_names","is_adult","isAdult","adult"]);
          const unique = Object.fromEntries(Object.entries(source).filter(([key]) => !mapped.has(key) && !["trivia","goofs","quotes","company_credits","credits","reviews","similar","awards","technical_specs","parents_guide","box_office"].includes(String(key).toLowerCase())));
          output.innerHTML = renderImdbRawData(unique);
          ARTICLE_MOVIE.set(card, movie);
          if (window.DisfilmMovieStore?.update) window.DisfilmMovieStore.update(movie);
        } else if (["trivia","goofs","quotes"].includes(section)) {
          output.innerHTML = renderImdbTranslatableData(payload.data, `imdb-${section}-${movie.id || "film"}`);
        } else {
          output.innerHTML = section === "awards" ? renderImdbStructuredDetails(payload.data, "awards") : section === "box-office" ? renderImdbStructuredDetails(payload.data, "box-office") : ["trivia", "goofs", "quotes"].includes(section) ? renderImdbTranslatableData(payload.data, `imdb-${section}-${imdbId}`) : renderImdbRawData(payload.data);
        }
        // Keep the currently open lazy section in place. Re-rendering the whole
        // card here recreated its native <details> element in the closed state,
        // which made the first click look as if the section had closed itself.
        ARTICLE_MOVIE.set(card, movie);
      } catch (error) {
        output.insertAdjacentHTML("beforeend", `<p class="detail-error">${esc(error.message || "IMDb verisi alınamadı.")}</p>`);
      } finally { btn.disabled = false; btn.textContent = oldText; }
      return;
    }
    if (btn.matches("[data-imdb-review-translate]")) {
      const target = document.getElementById(btn.dataset.reviewTarget); const text = btn.dataset.reviewText || ""; if (!target || !text) return;
      btn.disabled = true; btn.textContent = "Çevriliyor…";
      try { const response = await fetch(`${API_BASE}/translate/review`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, targetLanguage: window.DISFILM_LANGUAGE || "tr" }) }); const result = await response.json(); if (!response.ok || !result.translation) throw new Error(result.message || "Çeviri başarısız"); target.textContent = result.translation; btn.textContent = "Çevrildi"; }
      catch (error) { btn.textContent = "Tekrar dene"; btn.title = error.message; } finally { btn.disabled = false; }
      return;
    }
    if (btn.matches("[data-imdb-category-translate]")) {
      const section = btn.closest(".family-source-section");
      const targets = [...(section?.querySelectorAll(".imdb-guide-translation-target") || [])];
      if (!targets.length) return;
      btn.disabled = true; const oldText = btn.textContent; btn.textContent = "Çevriliyor…";
      try {
        const translations = await Promise.all(targets.map(async target => {
          const text = target.dataset.translateSource || target.textContent || "";
          if (!text.trim()) return "";
          const response = await fetch(`${API_BASE}/translate/review`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, targetLanguage: window.DISFILM_LANGUAGE || "tr" }) });
          const result = await response.json();
          if (!response.ok || !result.translation) throw new Error(result.message || "Çeviri başarısız");
          return result.translation;
        }));
        targets.forEach((target, index) => { if (translations[index]) target.textContent = translations[index]; });
        btn.textContent = "Çevrildi";
      } catch (error) { btn.textContent = "Tekrar dene"; btn.title = error.message || String(error); }
      finally { btn.disabled = false; }
      return;
    }
    if (btn.matches("[data-imdb-text-translate]")) {
      const target = document.getElementById(btn.dataset.translateTarget); const sourceText = btn.dataset.translateSource || "";
      if (!target || !sourceText) return;
      btn.disabled = true; const oldText = btn.textContent; btn.textContent = "Çevriliyor…";
      try { const response = await fetch(`${API_BASE}/translate/review`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: sourceText, targetLanguage: window.DISFILM_LANGUAGE || "tr" }) }); const result = await response.json(); if (!response.ok || !result.translation) throw new Error(result.message || "Çeviri başarısız"); target.textContent = result.translation; btn.textContent = "Çevrildi"; }
      catch (error) { btn.textContent = "Tekrar dene"; btn.title = error.message || String(error); }
      finally { btn.disabled = false; }
      return;
    }
    if (btn.matches("[data-imdb-image-category]")) {
      const type = btn.dataset.imdbImageCategory; const imdbId = btn.dataset.imdbId; const panel = btn.closest("[data-imdb-panel]") || btn.closest(".imdb-extra-panel"); const output = panel?.querySelector(".imdb-image-results");
      if (!output) return; btn.disabled = true;
      try { const params = new URLSearchParams({ id: imdbId, section: "images", type: (["behind_the_scenes", "event", "poster", "product", "production_art", "publicity", "still_frame", "unknown"].includes(type) ? type : "still_frame"), limit: "100", page: "1", movie_id: panel?.dataset.imdbMovieId || btn.closest(".film-card")?.dataset.movieId || "", title: panel?.dataset.imdbTitle || "", year: panel?.dataset.imdbYear || "" }); const res = await fetch(`${API_BASE}/imdb/title?${params}`, { credentials: "include" }); const payload = await res.json(); if (!res.ok || !payload.ok) throw new Error(payload.error || `IMDb görselleri HTTP ${res.status}`); const items = imdbImageRows(payload.data); const movie = ARTICLE_MOVIE.get(btn.closest(".film-card")) || {}; movie._imdb_raw = { ...(movie._imdb_raw || {}), [`images:${type}:1`]: payload, imagePage: { type, page: 1, items, hasMore: Boolean(payload.data?.has_more) } }; ARTICLE_MOVIE.set(btn.closest(".film-card"), movie); renderImdbImageGrid(output, items, type, 1, Boolean(payload.data?.has_more), movie.id || movie.imdb_id || movie.imdbID || panel?.dataset.imdbMovieId || card?.dataset.movieId || ""); }
      catch (error) { output.innerHTML = `<p class="detail-error">${esc(error.message)}</p>`; } finally { btn.disabled = false; }
      return;
    }
    if (btn.matches("[data-imdb-image-more]")) {
      const type = btn.dataset.imdbImageType || "all"; const page = Number(btn.dataset.imdbImagePage || 2); const panel = btn.closest("[data-imdb-panel]") || btn.closest(".imdb-extra-panel"); const imdbId = panel?.dataset.imdbPanel; const output = panel?.querySelector(".imdb-image-results");
      if (!imdbId || !output) return; btn.disabled = true;
      try { const movie = ARTICLE_MOVIE.get(btn.closest(".film-card")) || {}; let combined = movie._imdb_raw?.imagePage?.items || []; let hasMore = Boolean(movie._imdb_raw?.imagePage?.hasMore); if (combined.length < page * 20 && hasMore) { const params = new URLSearchParams({ id: imdbId, section: "images", type: (["behind_the_scenes", "event", "poster", "product", "production_art", "publicity", "still_frame", "unknown"].includes(type) ? type : "still_frame"), limit: "100", page: String(Math.floor(combined.length / 1000) + 1), movie_id: panel?.dataset.imdbMovieId || "", title: panel?.dataset.imdbTitle || "", year: panel?.dataset.imdbYear || "" }); const res = await fetch(`${API_BASE}/imdb/title?${params}`, { credentials: "include" }); const payload = await res.json(); if (!res.ok || !payload.ok) throw new Error(payload.error || `IMDb görselleri HTTP ${res.status}`); const incoming = imdbImageRows(payload.data); const seenUrls = new Set(combined.map(item => String(item.url || ""))); combined = [...combined, ...incoming.filter(item => { const key = String(item.url || ""); if (!key || seenUrls.has(key)) return false; seenUrls.add(key); return true; })]; hasMore = Boolean(payload.data?.has_more); } movie._imdb_raw = { ...(movie._imdb_raw || {}), imagePage: { type, page, items: combined, hasMore } }; ARTICLE_MOVIE.set(btn.closest(".film-card"), movie); renderImdbImageGrid(output, combined, type, page, hasMore, movie.id || movie.imdb_id || movie.imdbID || panel?.dataset.imdbMovieId || card?.dataset.movieId || ""); }
      catch (error) { output.insertAdjacentHTML("beforeend", `<p class="detail-error">${esc(error.message)}</p>`); btn.disabled = false; } return;
    }
    if (btn.matches(".detail-retry")) {
      e.preventDefault(); e.stopPropagation();
      const card = btn.closest(".film-card"); const detEl = card?.querySelector(".film-details");
      const detailsToggle = card?.querySelector('.film-actions-primary [data-toggle="details"]');
      if (!card || !detEl || !detailsToggle || detailsToggle.disabled) return;
      detEl.querySelectorAll(".detail-error").forEach(error => error.remove());
      DETAILS_FETCHED.set(card, { status: "error" });
      detEl.classList.remove("open"); detailsToggle.textContent = "Daha fazla";
      detailsToggle.click(); return;
    }
    if (btn.dataset.toggle === "details") {
      const card = btn.closest(".film-card"); const detEl = card?.querySelector(".film-details"); if (!detEl || !card) return;
      const isOpen = detEl.classList.contains("open");
      const previousDetailState = DETAILS_FETCHED.get(card);
      if (isOpen) { detEl.classList.remove("open"); btn.textContent = "Daha fazla"; return; }
      detEl.classList.add("open"); btn.textContent = "Daha az";
      const movieId = card.dataset.movieId; const movie = ARTICLE_MOVIE.get(card);
      if (movie && window.UserUI?.loadEksiReviews) window.UserUI.loadEksiReviews(movieId, movie, false).then(data => attachEksiTopicFrame(detEl, data)).catch(error => console.warn("Ekşi yorumları:", error.message));
      if (!movie) { detEl.insertAdjacentHTML("beforeend", `<p class="detail-error">Film verisi bulunamadı; kartı yenileyin.</p>`); return; }
      if (previousDetailState?.status === "loading") return;
      if (previousDetailState?.status === "loaded") {
        if (previousDetailState.siteRatingRequest) return;
        const siteRatingRequest = Symbol(`site-rating:${movieId}`);
        DETAILS_FETCHED.set(card, { ...previousDetailState, siteRatingRequest });
        fetchMovieDetails(movie, false, undefined, "", ["site_rating", "site_rating_count"]).then(updated => {
          const currentState = DETAILS_FETCHED.get(card);
          if (currentState?.siteRatingRequest !== siteRatingRequest || !card.isConnected) return;
          if (!detEl.classList.contains("open")) { DETAILS_FETCHED.set(card, { status: "loaded" }); return; }
          const currentMovie = ARTICLE_MOVIE.get(card) || movie;
          const merged = { ...currentMovie, site_rating: updated?.site_rating ?? null, site_rating_count: Number(updated?.site_rating_count || 0) };
          ARTICLE_MOVIE.set(card, merged);
          const idx = searchState.lastMovies.findIndex(item => String(item.id) === String(movie.id));
          if (idx >= 0) searchState.lastMovies[idx] = { ...searchState.lastMovies[idx], site_rating: merged.site_rating, site_rating_count: merged.site_rating_count };
          const wrapper = document.createElement("div"); wrapper.innerHTML = renderFilmCard(merged, window.__lastFilters || {});
          const freshSiteRow = wrapper.querySelector('.film-details [data-detail-field="site_rating"]');
          const oldSiteRow = detEl.querySelector('[data-detail-field="site_rating"]');
          if (freshSiteRow && oldSiteRow) oldSiteRow.replaceWith(freshSiteRow);
          else if (oldSiteRow) oldSiteRow.remove();
          DETAILS_FETCHED.set(card, { status: "loaded" });
          if (window.DisfilmMovieStore?.update) window.DisfilmMovieStore.update(merged);
        }).catch(error => {
          const currentState = DETAILS_FETCHED.get(card);
          if (currentState?.siteRatingRequest === siteRatingRequest) DETAILS_FETCHED.set(card, { status: "loaded" });
          console.warn("site rating refresh:", error.message);
        });
        return;
      }
      detEl.querySelectorAll(".detail-error").forEach(el => el.remove());
      const detailRequest = Symbol(`details:${movieId}`);
      DETAILS_FETCHED.set(card, { status: "loading", request: detailRequest });
      const loadingEl = document.createElement("p"); loadingEl.className = "detail-loading"; loadingEl.textContent = "Ek detaylar yükleniyor..."; detEl.appendChild(loadingEl);
      // Daha fazla tüm eksik kart detaylarını yükler; forceAll=false mevcut verileri zorla yenilemez.
      // Tek alanlık ? yenilemeleri aşağıdaki ayrı data-field-refresh akışında kalır.
      fetchMovieDetails(movie, false, undefined, searchState.aiInstruction || "", FILM_CARD_DETAILS_FIELDS).then(updated => {
        loadingEl.remove();
        const currentState = DETAILS_FETCHED.get(card);
        if (currentState?.request !== detailRequest) return;
        if (!card.isConnected) { DETAILS_FETCHED.delete(card); return; }
        if (!detEl.classList.contains("open")) { DETAILS_FETCHED.set(card, { status: "error" }); return; }
        if (!updated || typeof updated !== "object") {
          DETAILS_FETCHED.set(card, { status: "error" });
          const errorEl = document.createElement("p"); errorEl.className = "detail-error";
          errorEl.innerHTML = `Ek detay servisi boş yanıt verdi. <button type="button" class="detail-retry">Yeniden dene</button>`;
          detEl.appendChild(errorEl); btn.textContent = "Daha az"; return;
        }
        const merged = { ...movie, ...updated }; ARTICLE_MOVIE.set(card, merged);
        const idx = searchState.lastMovies.findIndex(x => String(x.id) === String(movie.id)); if (idx >= 0) searchState.lastMovies[idx] = { ...searchState.lastMovies[idx], ...updated };
        const wrapper = document.createElement("div"); wrapper.innerHTML = renderFilmCard(merged, window.__lastFilters || {});
        const newCard = wrapper.firstElementChild;
        const newDetEl = newCard?.querySelector(".film-details");
        if (newDetEl && detEl.isConnected) detEl.innerHTML = newDetEl.innerHTML;
        const cardInfo = card.querySelector(".film-info"); const newInfo = newCard?.querySelector(".film-info"); if (cardInfo && newInfo) cardInfo.innerHTML = newInfo.innerHTML;
        DETAILS_FETCHED.set(card, { status: "loaded" });
        if (window.DisfilmMovieStore?.update) window.DisfilmMovieStore.update(merged);
      }).catch(error => {
        loadingEl.remove();
        if (DETAILS_FETCHED.get(card)?.request !== detailRequest || !card.isConnected) return;
        DETAILS_FETCHED.set(card, { status: "error" });
        const errorEl = document.createElement("p"); errorEl.className = "detail-error";
        errorEl.innerHTML = `Ek detaylar yüklenemedi: ${esc(error.message || "Bilinmeyen hata")}. <button type="button" class="detail-retry">Yeniden dene</button>`;
        detEl.appendChild(errorEl);
        btn.textContent = "Daha az";
        console.warn("details:", error.message);
      });
      return;
    }
    if (btn.dataset.imagesId) {
      const card = btn.closest(".film-card"); const movie = ARTICLE_MOVIE.get(card) || {};
      openGalleryBrowser({ tmdbId: btn.dataset.imagesId || movie.id || "", imdbId: btn.dataset.imagesImdb || movie.imdb_id || movie.imdbID || "", kinopoiskId: btn.dataset.imagesKp || movie.kinopoisk_info?.kinopoiskId || "", title: btn.dataset.imagesOriginal || btn.dataset.imagesTitle || movie.original_title || movie.title || "" }, btn.dataset.imagesTitle || movie.original_title || movie.title || "Görseller", false, card);
      return;
    }
  });
}

function buildSourceHtml(movie, selectedField = "") {
  const id = movie.id || "";
  const imdbId = movie.imdbID || movie.imdb_id || "";
  const title = movie.original_title || movie.title || "";
  const lines = [`Film: ${esc(title)}`, "", "▸ Kaynak Bağlantıları"];
  if (selectedField) lines.push("", `▸ Seçilen alan: ${selectedField}`);
  if (id) lines.push(`  • TMDB: https://www.themoviedb.org/movie/${id}`);
  if (imdbId) lines.push(`  • IMDb: https://www.imdb.com/title/${String(imdbId).replace(/^tt?/, "tt")}/`);
  const SKIP = new Set(["id","overview","poster_path","backdrop_path","title","original_title","release_date","user_rating","filter_match","filter_reasons","unknown","conflicts","semantic_used","semantic_ok","web_used","web_ok","ai_model_used","_source_errors","_persistence_status","_persistence_errors","_fromCache","location_count","location_count_estimated","location_count_source","related_films_detail","movie_lists","stage1_error","stage2b_used","vote_average","vote_count","imdb_id","imdbID","crawlora_ratings","genres","genres_ids","production_countries","production_countries_ids","production_companies","production_companies_ids","spoken_languages","spoken_languages_ids","keywords","keywords_ids","director","director_ids","writers","writers_ids","producers","cast","cast_ids","actors","omdb_directors","original_poster_path","omdb_poster","doesthedogdie_info","europeana_info","europeana_poster","internet_archive","site_rating","site_rating_count","_field_sources","_source_trace"]);
  const grouped = {};
  if (selectedField) {
    const ratingField = selectedField === "imdb_rating_bundle" ? "imdbRating" : selectedField === "tmdb_rating_bundle" ? "vote_average" : selectedField;
    const ratingSources = {
      imdb_rating_bundle: [["OMDb", { value: movie.imdbRating, votes: movie.imdbVotes }], ["Trakt", movie.trakt_ratings?.imdb]],
      tmdb_rating_bundle: [["TMDB", { value: movie.vote_average, votes: movie.vote_count }], ["Trakt", movie.trakt_ratings?.tmdb]],
      rotten_tomatoes_tomatometer: [["MDBList", movie.mdblist?.ratings?.rotten_tomatoes_tomatometer], ["Trakt", movie.trakt_ratings?.rotten_tomatoes_tomatometer], ["OMDb", movie.omdb_ratings?.rotten_tomatoes_tomatometer], ["Crawlora", movie.crawlora_ratings?.rotten_tomatoes_tomatometer]],
      rotten_tomatoes_popcornmeter: [["MDBList", movie.mdblist?.ratings?.rotten_tomatoes_popcornmeter], ["Trakt", movie.trakt_ratings?.rotten_tomatoes_popcornmeter], ["Crawlora", movie.crawlora_ratings?.rotten_tomatoes_popcornmeter]],
      metacritic_metascore: [["MDBList", movie.mdblist?.ratings?.metacritic_metascore], ["Trakt", movie.trakt_ratings?.metacritic_metascore], ["OMDb", movie.omdb_ratings?.metacritic_metascore ?? movie.metascore], ["Crawlora", movie.crawlora_ratings?.metacritic_metascore]],
      metacritic_user_score: [["MDBList", movie.mdblist?.ratings?.metacritic_user_score], ["Trakt", movie.trakt_ratings?.metacritic_user_score], ["Crawlora", movie.crawlora_ratings?.metacritic_user_score]],
      letterboxd: [["MDBList", movie.mdblist?.ratings?.letterboxd], ["Trakt", movie.trakt_ratings?.letterboxd], ["Crawlora", movie.crawlora_ratings?.letterboxd]],
      trakt: [["Trakt", movie.trakt_ratings?.trakt], ["MDBList", movie.mdblist?.ratings?.trakt]],
      rogerebert: [["MDBList", movie.mdblist?.ratings?.rogerebert]]
    };
    const rows = ratingSources[selectedField];
    if (rows) {
      for (const [source, value] of rows) if (value != null) { const shown = typeof value === "object" ? JSON.stringify(value) : String(value); (grouped[source.toLowerCase()] ||= []).push(`    ${selectedField}: ${shown.slice(0, 180)}`); }
    } else {
      const value = movie[ratingField];
      const source = fieldSourceOf(ratingField, movie);
      if (value != null) (grouped[source] ||= []).push(`    ${ratingField}: ${typeof value === "object" ? JSON.stringify(value).slice(0,180) : String(value).slice(0,180)}`);
      else lines.push("  Bu alan için film kartında kaynak değeri bulunmuyor.");
    }
  }
  for (const [field, val] of Object.entries(movie)) {
    if (selectedField || SKIP.has(field)) continue;
    if (val == null || val === "" || (Array.isArray(val) && !val.length)) continue;
    const src = fieldSourceOf(field, movie);
    if (!grouped[src]) grouped[src] = [];
    let display;
    if (Array.isArray(val)) display = val.length > 5 ? `${val.length} öğe` : val.map(x => typeof x === "object" ? (x.name || x.label || JSON.stringify(x).slice(0, 40)) : String(x)).join(", ").slice(0, 120);
    else if (typeof val === "object") display = "(nesne)";
    else display = String(val).slice(0, 120);
    grouped[src].push(`    ${field}: ${display}`);
  }
  const SOURCE_LABEL = { streaming: "İzleme kaynakları", streaming_availability: "Movie of the Night", watchmode: "Watchmode", site: "Disfilm kullanıcı puanları", csv: "CSV", tmdb: "TMDB", mdblist: "MDBList", omdb: "OMDb", trakt: "Trakt", crawlora: "Crawlora", "crawlora-ratings": "Crawlora", "crawlora-imdb": "Crawlora (IMDb)", global_movies: "Küresel Arşiv", fanart: "Fanart", kinopoisk: "Kinopoisk", europeana: "Europeana", internet_archive: "Internet Archive", doesthedogdie: "DoesTheDogDie", wikidata: "Wikidata", llm: "Yapay Zekâ", subtitles: "Altyazı", filmmap: "FilmMap", metatake: "Metatake", commons: "Wikimedia Commons", tavily: "Tavily", user: "Kullanıcı", unknown: "Diğer" };
  const tr = value => window.disfilmTranslate ? window.disfilmTranslate(value) : value;
  lines.push("", `▸ ${tr("Alan → Kaynak Dökümü")}`);
  for (const [src, fields] of Object.entries(grouped)) { lines.push(`  [${tr(SOURCE_LABEL[src] || src)}]`); lines.push(...fields); }
  if (movie.site_rating != null && movie.site_rating_count > 0) { lines.push("", `▸ ${tr("Site Puanı")}`); lines.push(`  ${tr("Ortalama")}: ${movie.site_rating} (${movie.site_rating_count} ${tr("oy")})`); lines.push(`  ${tr("Not")}: ${tr("Tüm kullanıcıların puanları dahil edilir; isimler sadece puanını public yapanlar için gösterilir.")}`); }
  if (selectedField && movie.watch_availability?.diagnostics && selectedField === "watch_availability") {
    lines.push("", `▸ İzleme kaynağı sorgu zinciri`);
    for (const item of movie.watch_availability.diagnostics) lines.push(`  • ${item.label || item.source}: çağrıldı=${item.attempted ? "evet" : "hayır"}; başarılı=${item.success ? "evet" : "hayır"}; HTTP=${item.httpStatus ?? "—"}; dönen=${item.platformsReturned ?? 0}; kullanılabilir=${item.usableRecords ?? 0}; geçiş nedeni=${item.fallbackReason || "—"}`);
    lines.push(`  • Kartın beslendiği kaynak: ${movie.watch_availability.provider || "sonuç yok"}`);
  }
  if (Array.isArray(movie._source_trace) && movie._source_trace.length) {
    const traces = selectedField
      ? movie._source_trace.filter(item => (item.fields || []).includes(selectedField) || item.field === selectedField)
      : movie._source_trace;
    if (traces.length) {
      lines.push("", `▸ Kaynak sorgu ve sonuç özeti`);
      for (const item of traces) lines.push(`  • ${SOURCE_LABEL[item.source] || item.source}: alan=${(item.fields || []).join(", ") || item.field || "—"}; çağrıldı=${item.attempted ? "evet" : "hayır"}; başarılı=${item.success ? "evet" : "hayır"}; HTTP=${item.httpStatus ?? "—"}; dönen=${item.recordsReturned ?? 0}; kullanılabilir=${item.usableRecords ?? 0}; sonuç/atlama nedeni=${item.fallbackReason || "—"}`);
    }
  }
  if (!Object.keys(grouped).length) lines.push("", selectedField ? "Bu alan için kaynak bilgisi yok veya henüz çağrılmadı." : "Bu kart için henüz görüntülenebilir alan-kaynak bilgisi alınmadı.");
  const taxonomyFallbackFields = new Set(["subgenres", "tropes", "themes"]);
  const errors = (Array.isArray(movie._source_errors) ? movie._source_errors : []).filter(item => {
    const fields = [...(Array.isArray(item?.fields) ? item.fields : []), ...(item?.field ? [item.field] : [])].map(String);
    if (item?.source === "llm-field-fallback" && fields.some(field => taxonomyFallbackFields.has(field))) return false;
    return !selectedField || fields.includes(selectedField);
  });
  if (Array.isArray(movie._persistence_errors) && movie._persistence_errors.length) {
    for (const item of movie._persistence_errors) errors.push({ source: "kalıcı kayıt", error: `${item.operation || "veritabanı yazımı"}: ${item.error || "Kayıt başarısız"}` });
  } else if (["partial", "not_saved"].includes(movie._persistence_status)) {
    errors.push({ source: "kalıcı kayıt", error: movie._persistence_status === "partial" ? "Bazı veriler geçici olarak kaydedilemedi." : "Veriler geçici olarak kalıcı veritabanına kaydedilemedi." });
  }
  return { text: lines.join("\n"), errors };
}
function openFamilyGuideSourceModal(title, html, card = null, movie = null, source = "") {
  let modal = document.getElementById("familyGuideSourceModal");
  if (!modal) {
    modal = document.createElement("div"); modal.id = "familyGuideSourceModal"; modal.className = "lightbox"; modal.style.zIndex = "100002";
    modal.innerHTML = `<div class="source-info-modal family-guide-source-modal"><div class="source-info-header"><strong></strong><button type="button" class="lightbox-close" aria-label="Kapat">✕</button></div><div class="family-guide-source-body"></div></div>`;
    modal.addEventListener("click", event => { if (event.target === modal || event.target.classList.contains("lightbox-close")) modal.classList.remove("open"); });
    document.body.appendChild(modal);
    bindFilmCardEvents(modal);
  }
  modal.__familyGuideContext = { card, movie, source };
  modal.querySelector(".source-info-header strong").textContent = title;
  modal.querySelector(".family-guide-source-body").innerHTML = html || `<p>Kaynak veri döndürmedi.</p>`;
  modal.classList.add("open"); bringOverlayToFront(modal); return modal;
}
function updateFamilyGuideSourceModal(title, html, card = null, movie = null, source = "") {
  const modal = openFamilyGuideSourceModal(title, html, card, movie, source);
  return modal;
}

async function showSourceInfo(movie, selectedField = "") {
  const sourceInfo = buildSourceHtml(movie, selectedField);
  let modal = document.getElementById("sourceInfoModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "sourceInfoModal";
    modal.className = "lightbox";
    modal.style.zIndex = "100000";
    modal.innerHTML = `<div class="source-info-modal"><div class="source-info-header"><strong>Kaynak Bilgileri</strong><button type="button" class="lightbox-close" aria-label="Kapat">✕</button></div><pre id="sourceInfoText" class="source-info-text"></pre><section id="streamingAvailabilityLazy" class="source-info-streaming" hidden><details><summary>Movie of the Night</summary><div class="source-info-streaming-result">Bu kaynak henüz çağrılmadı. Ayrıntıları yüklemek için açılır satırı genişletin.</div></details></section><section id="sourceInfoErrors" class="source-info-errors" aria-live="polite"></section></div>`;
    document.body.appendChild(modal);
    modal.addEventListener("click", (e) => { if (e.target === modal || e.target.classList.contains("lightbox-close")) modal.classList.remove("open"); });
  }
  modal.__sourceInfoContext = { movie, selectedField };
  modal.querySelector("#sourceInfoText").textContent = sourceInfo.text;
  const lazyStreaming = modal.querySelector("#streamingAvailabilityLazy");
  if (lazyStreaming) {
    lazyStreaming.hidden = selectedField !== "watch_availability";
    const details = lazyStreaming.querySelector("details");
    const result = lazyStreaming.querySelector(".source-info-streaming-result");
    if (details) { details.open = false; details.dataset.loaded = ""; }
    if (result) result.textContent = movie.watch_availability?.diagnostics ? JSON.stringify(movie.watch_availability.diagnostics, null, 2) : "Bu kaynak henüz çağrılmadı. Ayrıntıları yüklemek için açılır satırı genişletin.";
    if (details && result) if (details.dataset.listenerBound !== "1") { details.dataset.listenerBound = "1"; details.addEventListener("toggle", async () => {
      const activeContext = modal.__sourceInfoContext || {};
      const activeMovie = activeContext.movie;
      const activeField = activeContext.selectedField;
      if (!details.open || details.dataset.loaded || !activeMovie || activeField !== "watch_availability") return;
      details.dataset.loaded = "loading";
      result.textContent = "Önceki Watchmode/TMDB sonuçları yetersizse son yedek kaynak Movie of the Night çağrılıyor...";
      try {
        let updated = activeMovie;
        const saWasAttempted = (activeMovie.watch_availability?.diagnostics || []).some(item => item.source === "streaming_availability" && item.attempted === true);
        const hasUsablePrior = (Array.isArray(activeMovie.watch_availability?.items) && activeMovie.watch_availability.items.length > 0) || (Array.isArray(activeMovie.watch_providers) && activeMovie.watch_providers.some(item => item?.link || item?.url));
        const hasProviderDiagnostics = Array.isArray(activeMovie.watch_availability?.diagnostics) && activeMovie.watch_availability.diagnostics.length > 0;
        if (!saWasAttempted && (!hasUsablePrior || !hasProviderDiagnostics)) {
          if (typeof fetchMovieDetails !== "function") throw new Error("Film ayrıntı servisi yüklenemedi.");
          updated = await fetchMovieDetails(activeMovie, false, undefined, "", ["watch_availability"], { includeMovieOfTheNight: true, forceMovieOfTheNight: true });
          if (updated) Object.assign(activeMovie, updated);
          const sourceText = modal.querySelector("#sourceInfoText");
          if (sourceText) sourceText.textContent = buildSourceHtml(activeMovie, activeField).text;
        }
        const diagnostics = activeMovie.watch_availability?.diagnostics || [];
        const lines = diagnostics.map(item => `${item.label || item.source}: çağrıldı=${item.attempted ? "evet" : "hayır"}; başarılı=${item.success ? "evet" : "hayır"}; HTTP=${item.httpStatus ?? "—"}; dönen platform=${item.platformsReturned ?? 0}; kullanılabilir kayıt=${item.usableRecords ?? 0}; sonraki kaynağa geçiş nedeni=${item.fallbackReason || "—"}`).join("\n");
        result.textContent = `${lines || "Kaynak tanılama bilgisi dönmedi."}\n\nKartın beslendiği son kaynak: ${activeMovie.watch_availability?.provider || "sonuç yok"}.`;
        details.dataset.loaded = "yes";
      } catch (error) { result.textContent = `Kaynak sorgusu başarısız: ${String(error?.message || error)}`; details.dataset.loaded = "error"; }
    }); }
  }
  const errorPanel = modal.querySelector("#sourceInfoErrors");
  errorPanel.replaceChildren();
  if (sourceInfo.errors.length) {
    const heading = document.createElement("h3");
    heading.className = "source-info-errors-title";
    heading.textContent = `Kaynak Hataları (${sourceInfo.errors.length})`;
    errorPanel.appendChild(heading);

    for (const item of sourceInfo.errors) {
      const row = document.createElement("div");
      row.className = "source-info-error";
      const source = document.createElement("strong");
      source.className = "source-info-error-source";
      const errorFields = [...new Set([...(Array.isArray(item?.fields) ? item.fields : []), ...(item?.field ? [item.field] : [])])];
      source.textContent = `${String(item?.source || "Bilinmeyen kaynak")}${errorFields.length ? ` · Alan: ${errorFields.join(", ")}` : " · Alan: belirtilmemiş"}`;
      const message = document.createElement("span");
      message.className = "source-info-error-message";
      message.textContent = String(item?.error || "Ayrıntı verilmedi");
      row.append(source, message);
      errorPanel.appendChild(row);
    }
    errorPanel.hidden = false;
  } else {
    errorPanel.hidden = true;
  }
  modal.classList.add("open"); bringOverlayToFront(modal);
}

async function refreshMovie(cardEl, forceAll = true) {
  const movie = ARTICLE_MOVIE.get(cardEl);
  if (!movie) { console.warn("[refreshMovie] ARTICLE_MOVIE boş"); alert("Film verisi bulunamadı, sayfayı yenileyin."); return; }
  DETAILS_FETCHED.delete(cardEl);
  const filters = window.__lastFilters || {};
  const data = await runResearch([movie], filters, { refresh: true, forceAll: !!forceAll });
  const updated = data[0];
  if (updated && window.UserUI?.loadEksiReviews) window.UserUI.loadEksiReviews(updated.id || movie.id, updated, true).catch(error => console.warn("Ekşi yenileme:", error.message));
  if (!updated || !cardEl) { alert("Yenileme sonuç döndürmedi."); return; }
  const mergeRefreshEvidence = (oldValue, newValue, path = "") => {
    if (newValue === null || newValue === undefined || newValue === "") return oldValue;
    if (Array.isArray(newValue)) return newValue.length ? newValue : (oldValue ?? newValue);
    if (newValue && typeof newValue === "object") {
      const out = { ...(oldValue && typeof oldValue === "object" && !Array.isArray(oldValue) ? oldValue : {}) };
      for (const [key, value] of Object.entries(newValue)) {
        const childPath = path ? `${path}.${key}` : key;
        // Hassas cinsel içerik sınıflandırmasında çelişkili intensity yeni araştırmayla
        // tek seferde ezilmez; kaynak/kanıt incelemesi gerektirir.
        if (childPath === "family_content.sex_nudity.intensity" && out[key] != null && value != null && out[key] !== value) continue;
        out[key] = mergeRefreshEvidence(out[key], value, childPath);
      }
      return out;
    }
    return newValue;
  };
  const merged = mergeRefreshEvidence(movie, updated);
  // Genel yenilemede kaynak izleri ve alan kaynakları da yeni yanıtla güncellenir.
  const mergeTraceRows = (previous, incoming, keyFn) => {
    const map = new Map();
    for (const row of Array.isArray(previous) ? previous : []) map.set(keyFn(row), row);
    for (const row of Array.isArray(incoming) ? incoming : []) map.set(keyFn(row), row);
    return [...map.values()];
  };
  if (Array.isArray(updated._source_trace)) merged._source_trace = mergeTraceRows(movie._source_trace, updated._source_trace, row => `${row?.source || ""}|${(row?.fields || []).slice().sort().join(",")}`);
  if (Array.isArray(updated._source_errors)) merged._source_errors = mergeTraceRows(movie._source_errors, updated._source_errors, row => `${row?.source || ""}|${row?.field || ""}|${row?.error || ""}`);
  if (updated._field_sources && typeof updated._field_sources === "object") merged._field_sources = { ...(movie._field_sources || {}), ...updated._field_sources };
  // Kartın mevcut içeriği, yeni kart başarıyla hazırlanıp DOM'a eklenecek ana kadar korunur.
  const galleryWasOpen = !!cardEl.querySelector(".film-gallery.open");
  const wrapper = document.createElement("div");
  wrapper.innerHTML = renderFilmCard(merged, filters);
  const newEl = wrapper.firstElementChild;
  ARTICLE_MOVIE.set(newEl, merged);
  cardEl.replaceWith(newEl);
  // Genel kart yenilemesi de MDBList ile aynı geçici-sonuç/kalıcı-kayıt
  // ayrımını görsel kaynaklarına uygular. Görsel servisi kendi DB kaydını
  // best-effort yapar; yanıtın kendisi arayüz oturumunda kullanılabilir.
  try {
    const params = new URLSearchParams({ id: String(merged.id), title: merged.title || "", original_title: merged.original_title || merged.title || "", imdb_id: merged.imdb_id || merged.imdbID || "", refresh: "1" });
    const response = await fetch(`${API_BASE}/images?${params.toString()}`, { credentials: "include" });
    if (response.ok) {
      const imageData = await response.json();
      const freshImages = Array.isArray(imageData.images) ? imageData.images : [];
      if (freshImages.length) {
        merged._visual_images = freshImages;
        merged._visual_analysis_status = imageData.analysisStatus || "pending";
      } else {
        delete merged._visual_images;
        delete merged._visual_analysis_status;
      }
      ARTICLE_MOVIE.set(newEl, merged);
    }
  } catch (error) { console.warn("[refreshMovie] görseller geçici yenilenemedi:", error.message); }
  if (window.DisfilmMovieStore?.update) window.DisfilmMovieStore.update(merged);
  if (galleryWasOpen) {
    const currentCard = [...document.querySelectorAll(".film-card")].find(card => String(card.dataset.movieId) === String(merged.id)) || newEl;
    const imageButton = currentCard.querySelector(`[data-images-id="${CSS.escape(String(merged.id))}"]`);
    if (imageButton) imageButton.click();
  }
}

// Movie of the Night is always listed as a closed, opt-in source in the film card.
if (typeof document !== "undefined" && !window.__streamingMotnLazyBound) {
  window.__streamingMotnLazyBound = true;
  document.addEventListener("toggle", async event => {
    const details = event.target;
    if (!details?.matches?.("details.streaming-motn-lazy") || !details.open || details.dataset.loaded === "yes" || details.dataset.loaded === "loading") return;
    const card = details.closest(".film-card");
    const movie = card ? ARTICLE_MOVIE.get(card) : null;
    const output = details.querySelector(".streaming-motn-result");
    if (!movie || !output) return;
    details.dataset.loaded = "loading";
    output.textContent = "Movie of the Night sorgulanıyor…";
    try {
      const updated = await fetchMovieDetails(movie, false, undefined, "", ["watch_availability"], { includeMovieOfTheNight: true, forceMovieOfTheNight: true });
      if (updated) {
        Object.assign(movie, updated);
        ARTICLE_MOVIE.set(card, movie);
      }
      const items = (movie.watch_availability?.items || []).filter(item => (item.sources || [item.source]).includes("streaming_availability"));
      const resultHtml = items.length ? items.map(item => `<a href="${esc(item.url || "#")}" target="_blank" rel="noopener noreferrer">${esc(item.name || "Platform")}</a>${item.free === true ? " (Ücretsiz)" : ""}`).join(" · ") : "Movie of the Night bu film için doğrulanabilir bir izleme bağlantısı döndürmedi.";
      details.dataset.loaded = "yes";
      if (window.DisfilmMovieStore?.update) {
        window.DisfilmMovieStore.update(movie);
        const refreshedCard = [...document.querySelectorAll(".film-card")].find(item => String(item.dataset.movieId) === String(movie.id));
        const refreshedDetails = refreshedCard?.querySelector("details.streaming-motn-lazy");
        const refreshedOutput = refreshedDetails?.querySelector(".streaming-motn-result");
        if (refreshedDetails) { refreshedDetails.dataset.loaded = "yes"; refreshedDetails.open = true; }
        if (refreshedOutput) refreshedOutput.innerHTML = resultHtml;
      } else output.innerHTML = resultHtml;
    } catch (error) {
      output.textContent = `Kaynak sorgusu başarısız: ${String(error?.message || error)}`;
      details.dataset.loaded = "error";
    }
  }, true);
}

// DoesTheDogDie community comments are loaded only after the matching Yorum button is clicked.
if (typeof document !== "undefined" && !window.__dtddRatingsBound) {
  window.__dtddRatingsBound = true;
  document.addEventListener("click", async ev => {
    const button = ev.target.closest?.("[data-dtdd-itemid]"); if (!button) return;
    ev.preventDefault(); ev.stopPropagation();
    const movieId = String(button.dataset.dtddMovieid || "");
    const topicId = String(button.dataset.dtddTopicid || "");
    const itemId = String(button.dataset.dtddItemid || "");
    const sourceModal = button.closest("#familyGuideSourceModal");
    const card = sourceModal?.__familyGuideContext?.card || button.closest(".film-card");
    const movie = window.DisfilmMovieStore?.get(movieId) || (card ? ARTICLE_MOVIE.get(card) : null) || sourceModal?.__familyGuideContext?.movie || null;
    const info = movie?.doesthedogdie_info || {};
    const cached = info.topicRatings && info.topicRatings[topicId];
    let modal = document.getElementById("dtddRatingsModal");
    if (!modal) {
      modal = document.createElement("div"); modal.id = "dtddRatingsModal"; modal.className = "modal-overlay";
      modal.innerHTML = `<div class="modal-content"><button type="button" class="modal-close" aria-label="Kapat">×</button><div class="dtdd-ratings-content"></div></div>`;
      modal.addEventListener("click", e => { if (e.target === modal) modal.style.display = "none"; });
      modal.querySelector(".modal-close").onclick = () => { modal.style.display = "none"; }; document.body.appendChild(modal);
    }
    const content = modal.querySelector(".dtdd-ratings-content");
    const renderRatings = ratings => {
      content.innerHTML = ratings.length ? `<h3>DoesTheDogDie topluluk bildirimleri</h3>${ratings.map((item,index) => {
        const time = [item.position1,item.position2,item.position3].some(v => Number(v)>0) ? [item.position1,item.position2,item.position3].map(v=>String(Number(v)||0).padStart(2,"0")).join(":") : "";
        const safeTime = [item.safePosition1,item.safePosition2,item.safePosition3].some(v => Number(v)>0) ? [item.safePosition1,item.safePosition2,item.safePosition3].map(v=>String(Number(v)||0).padStart(2,"0")).join(":") : "";
        const text = [item.triggerDescription,item.cueDescription].filter(Boolean).join("\n"); const reviewId = `dtdd-review-${topicId}-${index}`;
        return `<div class="dtdd-rating-entry"><div class="dtdd-rating-entry-head"><strong>${item.yes ? "Evet" : "Hayır"}${item.severityLabel ? ` · ${esc(item.severityLabel)}` : ""}${time ? ` · ${esc(time)}` : ""}</strong>${text ? `<button type="button" class="dtdd-review-translate" data-review-text="${esc(text)}" data-review-target="${reviewId}">Çevir</button>` : ""}</div>${text ? `<div id="${reviewId}"><p>${esc(item.triggerDescription || "")}</p>${item.cueDescription ? `<small>${esc(item.cueDescription)}</small>` : ""}</div>` : ""}${safeTime ? `<small>Güvenli devam noktası: ${esc(safeTime)}</small>` : ""}</div>`;
      }).join("")}<small><a href="https://www.doesthedogdie.com" target="_blank" rel="noopener noreferrer">Powered by DoesTheDogDie.com</a></small>` : `<h3>DoesTheDogDie topluluk bildirimleri</h3><p>Bu konu için ayrıntılı topluluk bildirimi bulunmuyor.</p><small><a href="https://www.doesthedogdie.com" target="_blank" rel="noopener noreferrer">Powered by DoesTheDogDie.com</a></small>`;
      modal.style.display = "flex"; bringOverlayToFront(modal);
      modal.querySelectorAll("[data-review-text]").forEach(translateButton => {
        translateButton.onclick = async () => {
          const target = modal.querySelector(`#${CSS.escape(translateButton.dataset.reviewTarget)}`);
          const language = String(window.DISFILM_LANGUAGE || "tr").toLowerCase().split(/[-_]/)[0];
          translateButton.disabled = true; translateButton.textContent = "Çevriliyor…";
          try { const response = await fetch(`${API_BASE}/translate/review`, { method:"POST", credentials:"include", headers:{"Content-Type":"application/json"}, body:JSON.stringify({text:translateButton.dataset.reviewText,targetLanguage:language}) }); const result = await response.json(); if (!response.ok || !result.translation) throw new Error(result.message || "Çeviri başarısız"); target.textContent = result.translation; translateButton.textContent = "Çevrildi"; }
          catch (error) { translateButton.textContent = "Tekrar dene"; translateButton.title = error.message; }
          finally { translateButton.disabled = false; }
        };
      });
    };
    modal.style.display = "flex"; bringOverlayToFront(modal);
    if (Array.isArray(cached)) { renderRatings(cached); return; }
    content.innerHTML = `<h3>DoesTheDogDie topluluk bildirimleri</h3><p>Yorumlar yükleniyor…</p>`;
    button.disabled = true;
    try {
      const response = await fetch(`${API_BASE}/doesthedogdie/ratings`, { method:"POST", credentials:"include", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ itemId, topicId, movieId }) });
      const data = await response.json(); if (!response.ok || !data.ok) throw new Error(data.error || data.message || `HTTP ${response.status}`);
      const ratings = Array.isArray(data.ratings) ? data.ratings : [];
      if (movie) {
        movie.doesthedogdie_info = { ...info, topicRatings: { ...(info.topicRatings || {}), [topicId]: ratings } };
        if (card) ARTICLE_MOVIE.set(card, movie);
        window.DisfilmMovieStore?.update?.(movie, { render:false });
      }
      renderRatings(ratings);
    } catch (error) { content.innerHTML = `<p class="family-source-error">Yorumlar yüklenemedi: ${esc(String(error?.message || error))}</p><button type="button" data-dtdd-itemid="${esc(itemId)}" data-dtdd-topicid="${esc(topicId)}" data-dtdd-movieid="${esc(movieId)}">Tekrar dene</button>`; }
    finally { button.disabled = false; }
  });
}

// Benzer/ilişkili film galerisi: kaynak açıldığında veriyi alır; poster, film kartı ve tarayıcı geçmişini birlikte yönetir.
const relatedPosterCache = window.__DISFILM_RELATED_POSTER_CACHE || (window.__DISFILM_RELATED_POSTER_CACHE = new Map());
const relatedGallerySessions = window.__DISFILM_RELATED_GALLERY_SESSIONS || (window.__DISFILM_RELATED_GALLERY_SESSIONS = new Map());
let relatedGallerySessionCounter = Number(window.__DISFILM_RELATED_GALLERY_SESSION_COUNTER || 0);
function relatedItemKey(item) { return `${item.tmdb_id || item.imdb_id || `${item.title}::${item.year || ""}`}`.toLowerCase(); }
async function resolveRelatedPosterItem(item) {
  const key = relatedItemKey(item);
  if (relatedPosterCache.has(key)) return relatedPosterCache.get(key);
  const promise = (async () => {
    const language = window.DISFILM_TMDB_LOCALE || "tr-TR";
    const title = String(item.title || "").trim(); const year = String(item.year || "").slice(0, 4);
    const query = encodeURIComponent(`${title} ${year}`.trim());
    let found = null;
    if (item.tmdb_id && /^\d+$/.test(String(item.tmdb_id))) {
      const response = await fetch(`${API_BASE}/tmdb/movie/${encodeURIComponent(item.tmdb_id)}?language=${language}&append_to_response=external_ids`, { credentials: "include" });
      if (response.ok) found = await response.json();
    } else if (item.imdb_id && /^tt\d{5,12}$/i.test(String(item.imdb_id))) {
      const response = await fetch(`${API_BASE}/tmdb/find/${encodeURIComponent(item.imdb_id)}?external_source=imdb_id&language=${language}`, { credentials: "include" });
      if (response.ok) { const data = await response.json(); found = data.movie_results?.[0] || data.tv_results?.[0] || null; }
    }
    if (!found) {
      const response = await fetch(`${API_BASE}/tmdb/search/movie?query=${query}&language=${language}`, { credentials: "include" });
      if (response.ok) {
        const data = await response.json(); const rows = Array.isArray(data.results) ? data.results : [];
        const normalize = value => String(value || "").normalize("NFKC").toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
        found = rows.find(row => (!year || String(row.release_date || "").startsWith(year)) && [row.title, row.original_title].some(name => normalize(name) === normalize(title))) || rows.find(row => !year || String(row.release_date || "").startsWith(year)) || rows[0] || null;
      }
    }
    if (found?.id && !found.external_ids) {
      const response = await fetch(`${API_BASE}/tmdb/movie/${encodeURIComponent(found.id)}?language=${language}&append_to_response=external_ids`, { credentials: "include" });
      if (response.ok) found = await response.json();
    }
    const movie = found ? { ...found, title: found.title || title, year: String(found.release_date || year).slice(0, 4), imdb_id: item.imdb_id || found.external_ids?.imdb_id || found.imdb_id || "", tmdb_id: found.id || item.tmdb_id || null } : { title, original_title: title, year, tmdb_id: item.tmdb_id || null, imdb_id: item.imdb_id || "" };
    return movie;
  })();
  relatedPosterCache.set(key, promise);
  try { const movie = await promise; relatedPosterCache.set(key, movie); return movie; }
  catch (error) { relatedPosterCache.delete(key); throw error; }
}
function relatedPosterUrl(movie) {
  const path = movie?.poster_path || movie?.poster || movie?.poster_url || "";
  if (!path) return "";
  return String(path).startsWith("http") ? String(path) : `https://image.tmdb.org/t/p/w500${path}`;
}
function relatedPosterThumb(item) {
  const source = relatedPosterUrl(item);
  return source ? imageThumbnailUrl(source, item?.tmdb_id || item?.imdb_id || item?.title || "related-film", "related-source-poster", 1) : "";
}
function relatedHistoryMarker(state) { return state?.__disfilmRelatedGallery || null; }
function restoreRelatedGalleryHistory(state) {
  const marker = relatedHistoryMarker(state);
  for (const [id, session] of relatedGallerySessions) {
    if (marker?.id === id) session.restore(Number(marker.index));
    else session.closeIfOpen();
  }
}
if (typeof window !== "undefined" && !window.__relatedGalleryHistoryBound) {
  window.__relatedGalleryHistoryBound = true;
  window.addEventListener("popstate", event => restoreRelatedGalleryHistory(event.state));
}
if (typeof document !== "undefined" && !window.__relatedSourceGalleryBound) {
  window.__relatedSourceGalleryBound = true;
  document.addEventListener("click", async event => {
    const sourceButton = event.target.closest?.("[data-related-source-open]");
    if (!sourceButton) return;
    event.preventDefault(); event.stopPropagation();
    const source = String(sourceButton.dataset.relatedSource || "");
    const movieId = String(sourceButton.dataset.relatedMovieId || "");
    const parentCard = sourceButton.closest(".film-card");
    const parentMovie = parentCard ? ARTICLE_MOVIE.get(parentCard) : null;
    if (!/^\d{1,12}$/.test(movieId) || !parentMovie) { window.alert("Bu film kartı henüz veritabanına kaydedilmemiş veya film kimliği bulunamadı."); return; }
    const originalLabel = sourceButton.textContent;
    const modalId = `related-source-gallery-${++relatedGallerySessionCounter}`;
    window.__DISFILM_RELATED_GALLERY_SESSION_COUNTER = relatedGallerySessionCounter;
    const modal = document.createElement("div"); modal.id = modalId; modal.className = "lightbox related-source-gallery-modal";
    modal.tabIndex = -1; modal.innerHTML = `<section class="source-info-modal related-source-gallery-panel"><header class="source-info-header"><button type="button" class="related-gallery-back" aria-label="Önceki" disabled>‹</button><strong>${esc(sourceButton.dataset.relatedSourceLabel || originalLabel.trim() || "İlişkili filmler")}</strong><button type="button" class="lightbox-close" aria-label="Kapat">✕</button></header><div class="related-source-gallery-body"></div></section>`;
    document.body.appendChild(modal); modal.classList.add("open"); bringOverlayToFront(modal);
    const body = modal.querySelector(".related-source-gallery-body"); const back = modal.querySelector(".related-gallery-back");
    modal.addEventListener("click", event => { if (event.target === modal || event.target.closest(".lightbox-close")) modal.remove(); }, { once: false });
    const fetchRelatedSource = async (category = "", more = false, excludeTitles = []) => {
      const response = await fetch(`${API_BASE}/related-films/${encodeURIComponent(movieId)}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ source, category, more, excludeTitles, title: sourceButton.dataset.relatedMovieTitle || parentMovie.title || "", year: sourceButton.dataset.relatedMovieYear || parentMovie.year || "", imdbId: sourceButton.dataset.relatedImdbId || parentMovie.imdb_id || parentMovie.imdbID || "" }) });
      const payload = await response.json();
      if (!response.ok || !payload.ok) throw new Error(payload.error || `HTTP ${response.status}`);
      return payload;
    };
    const categories = [
      ["series", "Serinin filmleri"], ["tv_series", "Diziyle ilişkili yapımlar"],
      ["reboot", "Reboot (Yeniden Başlatma)"], ["film_franchise", "Film Franchise (Film Markası / Serisi)"],
      ["remake", "Remake (Yeniden Çevrim)"], ["similar_script_version", "Aynı hikaye benzer senaryo filmleri"],
      ["same_plot_diff_script", "Aynı hikaye farklı senaryo filmleri"], ["same_plot_diff_angle", "Aynı hikaye farklı yön filmleri"],
      ["similar", "Benzer filmler"]
    ];
    let switchAiCategory = null;
    if (source === "ai" && !sourceButton.dataset.relatedCategory) {
      body.innerHTML = `<div class="related-ai-category-grid">${categories.map(([key, label]) => `<button type="button" class="related-ai-category" data-related-ai-category="${key}">${esc(label)}</button>`).join("")}</div>`;
      body.addEventListener("click", async event => {
        const categoryButton = event.target.closest("[data-related-ai-category]");
        if (!categoryButton || categoryButton.disabled) return;
        const category = categoryButton.dataset.relatedAiCategory;
        const label = categories.find(item => item[0] === category)?.[1] || "Seçenek";
        categoryButton.disabled = true; categoryButton.textContent = `${label} · Yükleniyor…`;
        try {
          if (switchAiCategory) await switchAiCategory(category, label);
          else {
            const payload = await fetchRelatedSource(category);
            modal.querySelector(".source-info-header strong").textContent = label;
            await startGallery(payload, category, label);
          }
        } catch (error) {
          if (categoryButton.isConnected) { categoryButton.disabled = false; categoryButton.textContent = `${label} · Tekrar dene`; categoryButton.title = error.message || "Kaynak yüklenemedi"; }
        }
      });
      modal.focus({ preventScroll: true });
      return;
    }
    let sourcePayload;
    try { sourcePayload = await fetchRelatedSource(sourceButton.dataset.relatedCategory || ""); }
    catch (error) { body.innerHTML = `<p class="related-source-empty">${esc(error.message || "Kaynak yüklenemedi.")} <button type="button" class="related-source-retry">Tekrar dene</button></p>`; modal.querySelector(".related-source-retry")?.addEventListener("click", () => { modal.remove(); sourceButton.click(); }, { once: true }); return; }
    await startGallery(sourcePayload, sourceButton.dataset.relatedCategory || "");
    async function startGallery(sourcePayload, category = "", categoryLabel = "") {
    const items = (Array.isArray(sourcePayload.items) ? sourcePayload.items : []).map(item => ({ ...item, year: String(item.year || "").slice(0,4), tmdb_id: item.tmdb_id || "", imdb_id: item.imdb_id || "" })).filter(item => item.title);
    const states = [{ screen: "posters", items, title: categoryLabel || originalLabel, source, category, categoryLabel, movieId, hasMore: source === "ai" && sourcePayload.hasMore === true, scrollTop: 0 }]; let currentIndex = 0; let closed = false; let renderToken = 0; let historyMode = "push";
    const closeModal = () => { if (closed) return; closed = true; modal.remove(); };
    const renderPosterGrid = state => {
      const categoryPicker = state.source === "ai" ? `<div class="related-ai-category-grid">${categories.map(([key, label]) => `<button type="button" class="related-ai-category${state.category === key ? " is-active" : ""}" data-related-ai-category="${key}"${state.category === key ? ' aria-pressed="true"' : ' aria-pressed="false"'}>${esc(label)}</button>`).join("")}</div>` : "";
      body.innerHTML = `${categoryPicker}${state.items.length ? `<div class="related-source-poster-grid">${state.items.map((item, index) => `<article class="related-source-poster-item"><button type="button" class="related-source-poster-button" data-related-poster-index="${index}" aria-label="${esc(item.title)} posterini aç">${item.poster_path ? `<img src="${esc(relatedPosterThumb(item))}" alt="${esc(item.title)}" loading="lazy">` : `<span class="related-source-poster-placeholder">Poster yükleniyor…</span>`}</button><button type="button" class="related-source-title" data-related-open-card-index="${index}">${esc(item.title)}${item.year ? ` (${esc(item.year)})` : ""}</button></article>`).join("")}</div>` : `<p class="related-source-empty">Bu kaynakta ilişkili film bulunamadı.</p>`}${state.hasMore ? `<button type="button" class="related-source-more" data-related-source-more="1">Daha fazla gör</button>` : ""}`;
      const posterButtons = [...body.querySelectorAll("[data-related-poster-index]")];
      const loadPoster = async button => {
        const index = Number(button.dataset.relatedPosterIndex); const item = state.items[index]; if (!item || button.dataset.loaded === "1") return;
        button.dataset.loaded = "1";
        try {
          const movie = await resolveRelatedPosterItem(item); item._movie = movie;
          const src = relatedPosterUrl(movie); const thumb = src ? imageThumbnailUrl(src, movie.id || movie.imdb_id || item.title, "related-source-poster", 1) : "";
          if (!button.isConnected) return;
          button.innerHTML = thumb ? `<img src="${esc(thumb)}" alt="${esc(item.title)}" loading="lazy" data-related-poster-image="${index}">` : `<span class="related-source-poster-placeholder">Poster bulunamadı</span>`;
        } catch { if (button.isConnected) button.innerHTML = `<span class="related-source-poster-placeholder">Poster bulunamadı</span>`; }
      };
      if (typeof IntersectionObserver !== "undefined") {
        const observer = new IntersectionObserver(entries => { for (const entry of entries) if (entry.isIntersecting) { observer.unobserve(entry.target); loadPoster(entry.target); } }, { root: body, rootMargin: "240px", threshold: 0.01 });
        posterButtons.forEach(button => observer.observe(button));
      } else posterButtons.slice(0, 9).forEach(loadPoster);
      // Resolve poster metadata for the complete source list and persist it, so
      // opening a poster/card in a separate overlay never controls DB persistence.
      (async () => {
        const pending = state.items.filter(item => !item.poster_path);
        let cursor = 0;
        const workers = Array.from({ length: Math.min(4, pending.length) }, async () => { while (cursor < pending.length) { const item = pending[cursor++]; try { item._movie = await resolveRelatedPosterItem(item); item.poster_path = item._movie?.poster_path || item._movie?.poster || ""; item.tmdb_id = item._movie?.id || item.tmdb_id || ""; item.imdb_id = item._movie?.imdb_id || item.imdb_id || ""; } catch {} } });
        await Promise.all(workers);
        try { await fetch(`${API_BASE}/related-films/cache`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ movieId: state.movieId, source: state.source, category: state.category || "", items: state.items.map(item => ({ title: item.title, year: item.year, tmdb_id: item.tmdb_id, imdb_id: item.imdb_id, poster_path: item.poster_path })) }) }); } catch {}
      })();
      requestAnimationFrame(() => { body.scrollTop = Number(state.scrollTop || 0); });
    };
    const renderLightbox = async state => {
      const item = state.items[state.itemIndex]; if (!item) return;
      let movie = item._movie;
      if (!movie) { body.innerHTML = `<p class="related-source-loading">${esc(item.title)} posteri yükleniyor…</p>`; try { movie = item._movie = await resolveRelatedPosterItem(item); } catch {} }
      const src = relatedPosterUrl(movie);
      body.innerHTML = `<div class="related-source-lightbox"><button type="button" class="related-source-lightbox-prev" aria-label="Önceki poster">‹</button><div class="related-source-lightbox-main">${src ? `<img src="${esc(src)}" alt="${esc(item.title)}">` : `<div class="related-source-poster-placeholder">Poster bulunamadı</div>`}<button type="button" class="related-source-lightbox-title" data-related-lightbox-card="${state.itemIndex}">${esc(item.title)}${item.year ? ` (${item.year})` : ""}</button></div><button type="button" class="related-source-lightbox-next" aria-label="Sonraki poster">›</button></div>`;
    };
    const renderCard = async state => {
      const item = state.items[state.itemIndex]; if (!item) return;
      let movie = item._movie;
      if (!movie) { body.innerHTML = `<p class="related-source-loading">${esc(item.title)} film kartı yükleniyor…</p>`; try { movie = item._movie = await resolveRelatedPosterItem(item); } catch (error) { body.innerHTML = `<p class="detail-error">${esc(error.message || "Film bulunamadı")}</p>`; return; } }
      const canonical = window.DisfilmMovieStore?.get(movie.id) || movie; movie = { ...canonical, ...movie }; item._movie = movie;
      body.innerHTML = `<div class="related-source-card-toolbar"><button type="button" data-related-card-back>‹ Poster listesine dön</button><div><button type="button" data-related-card-prev aria-label="Önceki film">‹</button><span>${state.itemIndex + 1} / ${state.items.length}</span><button type="button" data-related-card-next aria-label="Sonraki film">›</button></div></div>${typeof renderFilmCard === "function" ? renderFilmCard(movie, window.__lastFilters || {}) : `<p>${esc(movie.title || item.title)}</p>`}`;
      const card = body.querySelector(".film-card");
      if (card) { ARTICLE_MOVIE.set(card, movie); window.UserUI?.decorateCard?.(card, movie); bindFilmCardEvents(body); const more = card.querySelector('[data-toggle="details"]'); if (more && !card.querySelector(".film-details.open")) more.click(); }
    };
    const renderState = async index => {
      if (index < 0 || index >= states.length || closed) return;
      currentIndex = index; const state = states[index]; const token = ++renderToken;
      back.disabled = index === 0; modal.querySelector(".source-info-header strong").textContent = state.screen === "posters" ? (state.categoryLabel || sourceButton.dataset.relatedSourceLabel || sourceButton.textContent.trim()) : state.screen === "lightbox" ? "Poster önizlemesi" : `${state.items[state.itemIndex]?.title || "Film"} (${state.itemIndex + 1}/${state.items.length})`;
      if (state.screen === "posters") renderPosterGrid(state);
      else if (state.screen === "lightbox") await renderLightbox(state);
      else if (state.screen === "card") await renderCard(state);
      if (token !== renderToken || closed) return;
    };
    if (source === "ai") switchAiCategory = async (nextCategory, nextLabel) => {
      const payload = await fetchRelatedSource(nextCategory);
      const state = states[0];
      state.items = (Array.isArray(payload.items) ? payload.items : []).map(item => ({ ...item, year: String(item.year || "").slice(0,4), tmdb_id: item.tmdb_id || "", imdb_id: item.imdb_id || "" })).filter(item => item.title);
      state.category = nextCategory; state.categoryLabel = nextLabel; state.title = nextLabel;
      state.hasMore = payload.hasMore === true; state.scrollTop = 0; delete state.itemIndex;
      states.splice(1); currentIndex = 0; await renderState(0);
      modal.querySelector(".source-info-header strong").textContent = nextLabel;
    };
    const writeHistory = index => {
      try { history.pushState({ ...(history.state || {}), __disfilmRelatedGallery: { id: modalId, index } }, "", location.href); }
      catch { historyMode = "local"; }
    };
    const pushState = state => {
      states.splice(currentIndex + 1); states.push(state); currentIndex = states.length - 1; writeHistory(currentIndex); renderState(currentIndex);
    };
    const goBack = () => { if (currentIndex > 0 && historyMode === "push") history.back(); else if (currentIndex > 0) renderState(currentIndex - 1); else if (historyMode === "push") history.back(); else closeModal(); };
    const closeThroughHistory = () => { if (historyMode === "push") history.go(-(currentIndex + 1)); else closeModal(); };
    const movePoster = delta => { const state = states[currentIndex]; const nextIndex = (Number(state.itemIndex || 0) + delta + state.items.length) % state.items.length; pushState({ screen: state.screen, items: state.items, itemIndex: nextIndex }); };
    let swipeMoved = false;
    modal.addEventListener("click", async event => {
      if (swipeMoved) { swipeMoved = false; event.preventDefault(); event.stopPropagation(); return; }
      event.stopPropagation();
      if (event.target === modal || event.target.closest(".lightbox-close")) { closeThroughHistory(); return; }
      if (event.target.closest(".related-gallery-back") || event.target.closest("[data-related-card-back]")) { goBack(); return; }
      if (event.target.closest("[data-related-source-more]")) {
        const state = states[currentIndex]; const moreButton = event.target.closest("[data-related-source-more]");
        if (!state || state.source !== "ai" || moreButton.disabled) return;
        moreButton.disabled = true; moreButton.textContent = "Yükleniyor…";
        try {
          const response = await fetch(`${API_BASE}/related-films/${encodeURIComponent(state.movieId)}`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ source: "ai", category: state.category || "", more: true, title: sourceButton.dataset.relatedMovieTitle || "", year: sourceButton.dataset.relatedMovieYear || "", imdbId: sourceButton.dataset.relatedImdbId || "", excludeTitles: state.items.map(item => item.title) }) });
          const payload = await response.json(); if (!response.ok || !payload.ok) throw new Error(payload.error || `HTTP ${response.status}`);
          state.items = (Array.isArray(payload.items) ? payload.items : state.items).map(item => ({ ...item, year: String(item.year || "").slice(0,4) })); state.hasMore = payload.hasMore === true; renderPosterGrid(state);
        } catch (error) { moreButton.disabled = false; moreButton.textContent = "Tekrar dene"; moreButton.title = error.message || "Yüklenemedi"; }
        return;
      }
      const poster = event.target.closest("[data-related-poster-index]");
      if (poster) { const state = states[currentIndex]; state.scrollTop = body.scrollTop; pushState({ screen: "lightbox", items: state.items, itemIndex: Number(poster.dataset.relatedPosterIndex) }); return; }
      const title = event.target.closest("[data-related-open-card-index]");
      if (title) { const state = states[currentIndex]; state.scrollTop = body.scrollTop; pushState({ screen: "card", items: state.items, itemIndex: Number(title.dataset.relatedOpenCardIndex) }); return; }
      const lightboxTitle = event.target.closest("[data-related-lightbox-card]");
      if (lightboxTitle) { const state = states[currentIndex]; pushState({ screen: "card", items: state.items, itemIndex: Number(lightboxTitle.dataset.relatedLightboxCard) }); return; }
      if (event.target.closest(".related-source-lightbox-prev")) { movePoster(-1); return; }
      if (event.target.closest(".related-source-lightbox-next")) { movePoster(1); return; }
      if (event.target.closest("[data-related-card-prev]")) { movePoster(-1); return; }
      if (event.target.closest("[data-related-card-next]")) { movePoster(1); return; }
    });
    let swipeStartX = null;
    modal.addEventListener("pointerdown", event => { swipeMoved = false; if (!event.target.closest("button,input,textarea,select,a")) swipeStartX = event.clientX; });
    modal.addEventListener("pointerup", event => { if (swipeStartX == null) return; const delta = event.clientX - swipeStartX; swipeStartX = null; if (Math.abs(delta) < 55) return; const state = states[currentIndex]; if (state.screen === "lightbox" || state.screen === "card") { swipeMoved = true; event.preventDefault(); movePoster(delta < 0 ? 1 : -1); } });
    modal.addEventListener("keydown", event => { if (event.target.closest?.("input,textarea,select,[contenteditable='true']")) return; const state = states[currentIndex]; if (state.screen !== "lightbox" && state.screen !== "card") return; if (event.key === "ArrowLeft") { event.preventDefault(); movePoster(-1); } else if (event.key === "ArrowRight") { event.preventDefault(); movePoster(1); } else if (event.key === "Escape") { event.preventDefault(); closeThroughHistory(); } });
    modal.focus({ preventScroll: true });
    const session = { closeIfOpen: closeModal, restore: index => { if (index >= 0 && index < states.length) { if (closed) { closed = false; document.body.appendChild(modal); modal.classList.add("open"); bringOverlayToFront(modal); } renderState(index); } } };
    relatedGallerySessions.set(modalId, session);
    writeHistory(0); renderState(0);
    }
  }, true);
}

// İlişkili film akışı: kişi filmografisi bağlantıları için geriye dönük uyumluluk.
if (typeof document !== "undefined" && !window.__relatedFilmModalBound) {
  window.__relatedFilmModalBound = true;
  document.addEventListener("click", async (ev) => {
    const sourceButton = ev.target.closest?.("[data-related-source-open]");
    if (sourceButton) {
      const first = sourceButton.closest(".related-source-group")?.querySelector("[data-related-title]");
      if (first) { ev.preventDefault(); first.click(); }
      return;
    }
    const btn = ev.target.closest?.("[data-related-title]"); if (!btn) return;
    const group = btn.closest(".related-film-list, .imdb-person-filmography");
    const relatedItems = group ? [...group.querySelectorAll("[data-related-title]")] : [btn];
    let currentIndex = Math.max(0, relatedItems.indexOf(btn));
    let currentMovie = null;
    let detailOpen = false;
    let requestToken = 0;
    let modal = document.getElementById("relatedFilmModal");
    if (!modal) {
      modal = document.createElement("div"); modal.id = "relatedFilmModal"; modal.className = "modal-overlay";
      modal.innerHTML = `<div class="modal-content"><button type="button" class="modal-close" aria-label="Kapat">×</button><div class="related-film-navigation"><button type="button" class="related-film-prev" aria-label="Önceki film">‹ Önceki</button><span class="related-film-position"></span><button type="button" class="related-film-next" aria-label="Sonraki film">Sonraki ›</button></div><div class="related-film-content"><p>Film aranıyor…</p></div></div>`;
      modal.addEventListener("click", e => { if (e.target === modal) modal.style.display = "none"; });
      document.body.appendChild(modal);
    }
    const content = modal.querySelector(".related-film-content");
    const prev = modal.querySelector(".related-film-prev"); const next = modal.querySelector(".related-film-next");
    modal.style.display = "flex"; bringOverlayToFront(modal);
    modal.querySelector(".modal-close").onclick = () => { modal.style.display = "none"; };
    const openFullCard = () => {
      if (!currentMovie) return;
      detailOpen = true;
      content.innerHTML = `<button type="button" class="related-film-back" data-related-back="1">‹ Poster görünümüne dön</button>${typeof renderFilmCard === "function" ? renderFilmCard(currentMovie, window.__lastFilters || {}) : `<p>${esc(currentMovie.title || "Film")}</p>`}`;
      const found = currentMovie;
      const relatedCard = content.querySelector(".film-card");
      if (relatedCard) {
        const relatedMovieKey = found.id || found.imdb_id || found.imdbID || "related-film";
        relatedCard.querySelectorAll(".film-poster,.film-backdrop").forEach(image => {
          const original = image.getAttribute("src") || "";
          if (original && !original.startsWith("data:") && !original.includes("/image/thumbnail?")) {
            const thumb = imageThumbnailUrl(original, relatedMovieKey, "related-film-card", 1);
            image.setAttribute("src", thumb);
            if (image.dataset.fullSrc) image.dataset.fullSrc = thumb;
          }
        });
        ARTICLE_MOVIE.set(relatedCard, found);
        if (typeof window.UserUI?.decorateCard === "function") window.UserUI.decorateCard(relatedCard, found);
        bindFilmCardEvents(content);
        const moreButton = relatedCard.querySelector('[data-toggle="details"]');
        if (moreButton) moreButton.click();
      }
    };
    const renderAt = async (index, showCard = false) => {
      currentIndex = (index + relatedItems.length) % relatedItems.length;
      const selected = relatedItems[currentIndex];
      const title = selected.dataset.relatedTitle || ""; const year = selected.dataset.relatedYear || "";
      if (!title) return;
      detailOpen = showCard;
      const token = ++requestToken;
      modal.querySelector(".related-film-position").textContent = `${currentIndex + 1} / ${relatedItems.length}`;
      prev.disabled = next.disabled = relatedItems.length < 2;
      content.innerHTML = `<p>${esc(title)} aranıyor…</p>`;
      try {
        const tmdbId = selected.dataset.relatedTmdb || "";
        const imdbId = selected.dataset.relatedImdb || "";
        const q = encodeURIComponent(`${title} ${year}`.trim());
        const language = window.DISFILM_TMDB_LOCALE || "tr-TR";
        const requestUrl = tmdbId ? `${API_BASE}/tmdb/movie/${encodeURIComponent(tmdbId)}?language=${language}&append_to_response=external_ids` : (imdbId ? `${API_BASE}/tmdb/find/${encodeURIComponent(imdbId)}?external_source=imdb_id&language=${language}` : `${API_BASE}/tmdb/search/movie?query=${q}&language=${language}`);
        let res = await fetch(requestUrl, { credentials: "include" });
        if (!res.ok) throw new Error(`TMDB HTTP ${res.status}`);
        let data = await res.json();
        const normalizeTitle = value => String(value || "").normalize("NFKC").toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
        let found = tmdbId ? (data?.movie || data?.data || data) : (imdbId ? (data.movie_results?.[0] || data.tv_results?.[0]) : null);
        const searchByTitle = async () => { const searchRes = await fetch(`${API_BASE}/tmdb/search/movie?query=${q}&language=${language}`, { credentials: "include" }); if (!searchRes.ok) return null; const searchData = await searchRes.json(); const results = Array.isArray(searchData.results) ? searchData.results : []; return results.find(x => (!year || String(x.release_date || "").startsWith(year)) && [x.title, x.original_title].some(name => normalizeTitle(name) === normalizeTitle(title))) || results.find(x => !year || String(x.release_date || "").startsWith(year)) || results[0] || null; };
        if (!found) found = await searchByTitle();
        if (!found) throw new Error("Film bulunamadı");
        if (!tmdbId && found.id) { const detailRes = await fetch(`${API_BASE}/tmdb/movie/${encodeURIComponent(found.id)}?language=${language}&append_to_response=external_ids`, { credentials: "include" }); if (detailRes.ok) found = await detailRes.json(); }
        if (token !== requestToken || !modal.isConnected) return;
        const resolvedImdb = imdbId || found.external_ids?.imdb_id || found.imdb_id || "";
        if (resolvedImdb) { found.imdb_id = resolvedImdb; found.imdbID = resolvedImdb; }
        const canonical = window.DisfilmMovieStore?.get(found.id) || found;
        currentMovie = { ...canonical, ...found };
        if (window.DisfilmMovieStore?.update) currentMovie = window.DisfilmMovieStore.update(currentMovie, { render: false });
        if (showCard) { openFullCard(); return; }
        const poster = currentMovie.poster_path ? (String(currentMovie.poster_path).startsWith("http") ? currentMovie.poster_path : `https://image.tmdb.org/t/p/w342${currentMovie.poster_path}`) : "";
        const posterThumb = poster ? imageThumbnailUrl(poster, currentMovie.id || currentMovie.imdb_id || currentMovie.imdbID || title, "related-film", 1) : "";
        const displayTitle = currentMovie.title || currentMovie.original_title || title;
        const displayYear = String(currentMovie.release_date || year || "").slice(0,4);
        content.innerHTML = `<div class="related-film-poster-preview">${posterThumb ? `<img src="${esc(posterThumb)}" alt="${esc(displayTitle)}" loading="eager">` : `<div class="related-film-poster-placeholder">Poster bulunamadı</div>`}<button type="button" class="related-film-open-title" data-related-open-card="1">${esc(displayTitle)}${displayYear ? ` (${esc(displayYear)})` : ""}</button></div>`;
        content.querySelector("[data-related-open-card]")?.addEventListener("click", openFullCard);
      } catch (err) { if (token === requestToken) content.innerHTML = `<p class="detail-error">${esc(err.message || "Film kartı açılamadı")}</p>`; }
    };
    content.onclick = event => {
      if (event.target.closest("[data-related-back]")) { event.preventDefault(); detailOpen = false; renderAt(currentIndex, false); }
    };
    prev.onclick = () => renderAt(currentIndex - 1, detailOpen);
    next.onclick = () => renderAt(currentIndex + 1, detailOpen);
    let relatedSwipeStartX = null;
    content.style.touchAction = "pan-y";
    content.onpointerdown = event => { if (!event.target.closest("button")) relatedSwipeStartX = event.clientX; };
    content.onpointerup = event => {
      if (relatedSwipeStartX == null) return;
      const delta = event.clientX - relatedSwipeStartX; relatedSwipeStartX = null;
      if (Math.abs(delta) < 45) return;
      renderAt(currentIndex + (delta < 0 ? 1 : -1), detailOpen);
    };
    await renderAt(currentIndex, false);
  });
}
