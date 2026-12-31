// app-2.js — Faz E: iki havuz + şeffaflık raporu
// ✅ FAZ H: describeActiveFilters — propaganda details + freeText chip'e eklendi.
const SEARCH_AUTO_STOP_MS = 90_000;
const SEARCH_AUTO_STOP_MATCHES = 4; // Araştırma isteği başına aday grubu; aramayı durdurma eşiği değildir.
function searchResultDisplayDelayMs(matchCount) {
  const count = Math.max(0, Number(matchCount) || 0);
  if (count >= 8) return 0;
  if (count >= 6) return 15_000;
  if (count >= 4) return 30_000;
  if (count >= 2) return 45_000;
  if (count === 1) return 60_000;
  return SEARCH_AUTO_STOP_MS;
}
function canUseBulkRefresh() {
  const me = window.UserUI?.getCurrentUser?.();
  if (!me) return false;
  if (me.isAdmin) return true;
  const permissions = Array.isArray(me.permissions) ? me.permissions : [];
  return permissions.includes("refresh_movie") || permissions.includes("db_cards_bulk_refresh");
}
async function bulkRefresh() {
  if (!canUseBulkRefresh() || !searchState.lastMovies.length) return;
  const btn = document.getElementById("bulkRefreshBtn"); if (!btn || btn.classList.contains("spinning")) return;
  const listEl = document.getElementById("resultsList"); if (!listEl) return;
  const cards = Array.from(listEl.querySelectorAll(".film-card")); if (!cards.length) return;
  btn.classList.add("spinning"); btn.disabled = true;
  const countEl = btn.querySelector(".count");
  for (let i = 0; i < cards.length; i++) { if (countEl) countEl.textContent = `${i + 1}/${cards.length}`; try { await refreshMovie(cards[i], true); } catch (e) { console.error(e); } }
  if (countEl) countEl.textContent = ""; btn.disabled = false; btn.classList.remove("spinning");
}
function allDiscoverSortsExhausted() {
  return Array.isArray(searchState.sortExhausted) && searchState.sortExhausted.length === SORT_STRATEGIES.length && searchState.sortExhausted.every(Boolean);
}
function resetDiscoverSortPages() {
  searchState.sortPages = SORT_STRATEGIES.map(() => 1);
  searchState.sortTotalPages = SORT_STRATEGIES.map(() => 1);
  searchState.sortExhausted = SORT_STRATEGIES.map(() => false);
}
function showSearchRunningControl() {
  const host = document.getElementById("moreWrap");
  if (!host) return;
  renderRejectedToggle(true);
  host.innerHTML = '<button type="button" id="stopSearchBtn" class="more-btn">Aramayı durdur</button>';
  document.getElementById("stopSearchBtn")?.addEventListener("click", () => {
    const button = document.getElementById("stopSearchBtn");
    if (!searchAbort || searchAbort.signal.aborted) return;
    searchState.autoStopReason = "manual";
    if (button) { button.disabled = true; button.textContent = "Durduruluyor..."; }
    searchAbort.abort();
  }, { once: true });
}
function applyRejectedVisibilityState() {
  const results = document.getElementById("resultsList");
  if (results) results.classList.toggle("show-investigated", searchState.showRejectedCandidates === true);
  const button = document.querySelector("#rejectedToggleHost .rejected-toggle-button");
  if (button) button.setAttribute("aria-expanded", searchState.showRejectedCandidates ? "true" : "false");
}
function renderRejectedToggle(isRunning) {
  const host = document.getElementById("rejectedToggleHost");
  if (!host) return;
  host.innerHTML = `<button type="button" class="rejected-toggle-button" aria-expanded="${searchState.showRejectedCandidates ? "true" : "false"}">${isRunning ? "Araştırılan filmleri göster" : "Filtrelerden geçemeyen filmleri göster"}</button>`;
  host.querySelector("button")?.addEventListener("click", () => {
    searchState.showRejectedCandidates = !searchState.showRejectedCandidates;
    applyRejectedVisibilityState();
    renderRejectedCandidateCards();
    persistCurrentSearch();
  });
  applyRejectedVisibilityState();
  if (isRunning) {
    const report = document.getElementById("transparencyBox");
    if (report?.parentNode) report.insertAdjacentElement("afterend", host);
  }
}
function placeRejectedToggleAfterResults() {
  const host = document.getElementById("rejectedToggleHost");
  const rejected = document.getElementById("rejectedResultsList");
  if (host && rejected?.parentNode) rejected.insertAdjacentElement("afterend", host);
}
function bindMoreBtn() {
  const btn = document.getElementById("moreBtn");
  if (btn) btn.addEventListener("click", async () => {
    if (btn.disabled) return;
    btn.disabled = true; btn.textContent = "Yükleniyor...";
    const queryExhausted = !!searchState.query && searchState.page > Math.min(searchState.totalPages || 1, MAX_PAGE);
    if ((!searchState.query && allDiscoverSortsExhausted()) || queryExhausted) {
      if (!searchState.query) resetDiscoverSortPages();
      searchState.sortIndex = 0; searchState.page = 1; searchState.totalPages = 1;
      searchState.cycles = (searchState.cycles || 0) + 1;
      if (searchState.cycles % 2 === 0 && (searchState.expandLevel || 0) < 2) searchState.expandLevel = (searchState.expandLevel || 0) + 1;
    }
    if (!searchAbort || searchAbort.signal.aborted) searchAbort = new AbortController();
    searchState.autoStopReason = null;
    showSearchRunningControl();
    try { await loadNextPage(searchAbort.signal); }
    catch (e) { if (e.name !== "AbortError") console.error(e); }
  });
  const bulk = document.getElementById("bulkRefreshBtn"); if (bulk) bulk.addEventListener("click", bulkRefresh);
}
const searchState = { searchId: "", query: "", aiInstruction: "", useAIPriority: false, showRejectedCandidates: false, rejectedMovies: [], priorityFeedback: [], excludedImdbIds: new Set(), prioritySeenIds: new Set(), prioritySeenTitles: new Set(), page: 1, totalPages: 1, sortIndex: 0, sortPages: [1,1,1,1], sortTotalPages: [1,1,1,1], sortExhausted: [false,false,false,false], cycles: 0, expandLevel: 0, filters: null, lastMovies: [], processedIds: new Set(), queue: [], poolStats: null, globalOffset: 0, globalExhausted: false, globalContainsMode: false, useGlobalArchive: true, searchDiagnostics: null, autoStopReason: null };
function currentSearchHeaders(extra = {}) {
  return {
    ...extra,
    ...(searchState.searchId ? { "X-Search-Id": searchState.searchId } : {})
  };
}

function searchExcludedImdbIds() {
  const d = searchState.searchDiagnostics;
  const rejected = new Set(["filter_rejected", "locally_excluded", "local_prefilter_rejected", "research_no_result"]);
  const ids = new Set(searchState.excludedImdbIds || []);
  for (const c of (d?.candidates || [])) {
    if (!rejected.has(c.status)) continue;
    const raw = String(c.imdbId || "").trim();
    const id = raw.startsWith("tt") ? raw : (raw ? `tt${raw}` : "");
    if (/^tt\d{5,12}$/i.test(id)) ids.add(id.toLowerCase());
  }
  return [...ids];
}
function buildSearchRecord() {
  const d = searchState.searchDiagnostics;
  const savedFilters = { ...(searchState.filters || {}) };
  delete savedFilters.__accountExcludedImdbs;
  delete savedFilters.__accountExcludedTmdbIds;
  return {
    id: searchState.searchId,
    title: (searchState.query || describeActiveFilters(searchState.filters || {}) || "Filtre araması").slice(0, 180),
    filterSummary: describeActiveFilters(searchState.filters || {}),
    query: searchState.query,
    filters: savedFilters,
    pageSize: Number(document.getElementById("pageSize")?.value || 10),
    aiInstruction: searchState.aiInstruction,
    useAI: document.getElementById("useAI")?.checked === true,
    useAIPriority: searchState.useAIPriority,
    useGlobalArchive: searchState.useGlobalArchive,
    prioritySeenIds: [...(searchState.prioritySeenIds || [])].slice(-5000),
    prioritySeenTitles: [...(searchState.prioritySeenTitles || [])].slice(-5000),
    priorityFeedback: (searchState.priorityFeedback || []).slice(-40),
    showRejectedCandidates: searchState.showRejectedCandidates === true,
    rejectedMovies: (searchState.rejectedMovies || []).slice(-20),
    processedIds: [...(searchState.processedIds || [])].slice(-10000),
    queue: (searchState.queue || []).slice(0, 100),
    page: searchState.page, totalPages: searchState.totalPages, sortIndex: searchState.sortIndex, sortPages: searchState.sortPages, sortTotalPages: searchState.sortTotalPages, sortExhausted: searchState.sortExhausted,
    cycles: searchState.cycles, expandLevel: searchState.expandLevel,
    globalOffset: searchState.globalOffset, globalExhausted: searchState.globalExhausted,
    globalContainsMode: searchState.globalContainsMode,
    lastMovies: (searchState.lastMovies || []).slice(-100),
    poolStats: searchState.poolStats,
    searchDiagnostics: d ? { ...d, candidates: (d.candidates || []).slice(-1500), events: (d.events || []).slice(-100), candidatesDropped: d.candidatesDropped || 0 } : null,
    excludedImdbIds: searchExcludedImdbIds(),
    updatedAt: Date.now()
  };
}
async function persistCurrentSearch() {
  if (!searchState.searchId || !window.UserUI?.getCurrentUser?.()) return;
  const record = buildSearchRecord();
  try {
    const response = await fetch(`${API_BASE}/user/saved-searches`, { method: "POST", credentials: "include", headers: currentSearchHeaders({ "Content-Type": "application/json" }), body: JSON.stringify({ search: record }) });
    if (!response.ok) { const err = await response.json().catch(() => ({})); throw new Error(err.error || `HTTP ${response.status}`); }
    renderSavedSearches([{ id: record.id, title: record.title, query: record.query, filterSummary: record.filterSummary, updatedAt: Date.now(), resultCount: (record.lastMovies || []).length, excludedCount: (record.excludedImdbIds || []).length, useAIPriority: record.useAIPriority }, ...(window.__savedSearches || []).filter(x => x.id !== record.id)].slice(0, 50));
  } catch (error) {
    console.warn("[saved-search] persist failed:", error?.message || error);
    const ids = searchExcludedImdbIds();
    renderExcludedImdbCopy(ids, true);
  }
}
function renderExcludedImdbCopy(ids = searchExcludedImdbIds(), storageUnavailable = false) {
  const box = document.getElementById("excludedImdbCopy");
  if (!box) return;
  if (!ids.length) { box.innerHTML = storageUnavailable ? `<div class="list-note" style="margin-top:8px;color:var(--text-muted);">Arama kaydı veritabanına yazılamadı. Bu oturum hesabınıza kaydedilmedi.</div>` : ""; return; }
  const text = `[${ids.join(", ")}] IMDb ID numaralı filmler hariç uygun filmleri listele.`;
  box.innerHTML = `<div style="margin-top:9px;padding:8px;border:1px solid var(--card-border);border-radius:7px;font-size:.78rem;"><div style="font-weight:700;margin-bottom:4px;">Aramada elenen filmler için hariç tutma metni</div><div style="overflow-wrap:anywhere;color:var(--text-muted);">${esc(text)}</div><button type="button" id="copyExcludedImdbBtn" style="margin-top:6px;padding:5px 9px;border:1px solid var(--card-border);border-radius:5px;background:var(--card-bg);color:var(--text-main);">IMDb ID listesini ve talimatı kopyala</button>${storageUnavailable ? `<div style="margin-top:4px;color:var(--text-muted);">Kayıt veritabanına yazılamadı; bu metni sonraki aramada kullanabilirsiniz.</div>` : ""}</div>`;
  document.getElementById("copyExcludedImdbBtn")?.addEventListener("click", async () => { try { await navigator.clipboard.writeText(text); } catch { const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); } });
}
function renderSavedSearches(items) {
  const host = document.getElementById("savedSearchesList"); if (!host) return;
  window.__savedSearches = Array.isArray(items) ? items : [];
  if (!items?.length) { host.innerHTML = `<small>Henüz kayıtlı arama yok.</small>`; return; }
  host.innerHTML = items.map(item => `<div style="display:flex;gap:7px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:6px 0;border-bottom:1px solid var(--card-border);"><div style="min-width:0;flex:1;"><strong>${esc(item.title || item.query || "Kayıtlı arama")}</strong><div style="font-size:.72rem;color:var(--text-muted);">${new Date(Number(item.updatedAt || 0) < 1e12 ? Number(item.updatedAt || 0) * 1000 : Number(item.updatedAt)).toLocaleString()} · ${Number(item.resultCount ?? item.lastMovies?.length ?? 0)} sonuç · ${Number(item.excludedCount ?? item.excludedImdbIds?.length ?? 0)} elenen IMDb ID${item.useAIPriority ? " · Yapay zekâ öncelikli" : ""}<div>${esc(item.filterSummary || "")}</div></div></div><div style="display:flex;gap:5px;"><button type="button" data-resume-search="${esc(item.id)}">Devam et</button><button type="button" data-delete-search="${esc(item.id)}" aria-label="Arama kaydını sil">Sil</button></div></div>`).join("");
  host.querySelectorAll("[data-resume-search]").forEach(btn => btn.addEventListener("click", () => resumeSavedSearch(btn.dataset.resumeSearch)));
  host.querySelectorAll("[data-delete-search]").forEach(btn => btn.addEventListener("click", async () => { const id = btn.dataset.deleteSearch; try { const r = await fetch(`${API_BASE}/user/saved-searches?id=${encodeURIComponent(id)}`, { method: "DELETE", credentials: "include" }); if (!r.ok) throw new Error(`HTTP ${r.status}`); const data = await r.json(); renderSavedSearches(data.savedSearches || []); } catch (e) { alert(`Arama kaydı silinemedi: ${e.message}`); } }));
}
async function loadSavedSearches() {
  const host = document.getElementById("savedSearchesList"); if (!host || !window.UserUI?.getCurrentUser?.()) return;
  try { const r = await fetch(`${API_BASE}/user/saved-searches`, { credentials: "include", cache: "no-store" }); if (!r.ok) throw new Error(`HTTP ${r.status}`); const data = await r.json(); renderSavedSearches(data.savedSearches || []); }
  catch (e) { host.innerHTML = `<small style="color:var(--text-muted);">Kayıtlı aramalar yüklenemedi: ${esc(e.message)}</small>`; }
}
async function resumeSavedSearch(id) {
  let record = (window.__savedSearches || []).find(x => String(x.id) === String(id)); if (!record) return;
  if (!record.filters || !Array.isArray(record.lastMovies)) {
    try { const r = await fetch(`${API_BASE}/user/saved-searches?id=${encodeURIComponent(id)}`, { credentials: "include", cache: "no-store" }); if (!r.ok) throw new Error(`HTTP ${r.status}`); const data = await r.json(); record = data.savedSearch; }
    catch (e) { alert(`Kayıtlı arama açılamadı: ${e.message}`); return; }
  }
  searchAbort?.abort(); searchAbort = new AbortController(); const signal = searchAbort.signal;
  searchState.searchId = record.id; window.__DISFILM_SEARCH_ID = record.id;
  searchState.query = record.query || ""; searchState.aiInstruction = record.aiInstruction || "";
  searchState.useAIPriority = record.useAIPriority === true; searchState.excludedImdbIds = new Set(record.excludedImdbIds || []); searchState.useGlobalArchive = record.useGlobalArchive !== false;
  searchState.prioritySeenIds = new Set(record.prioritySeenIds || []); searchState.prioritySeenTitles = new Set(record.prioritySeenTitles || []);
  searchState.priorityFeedback = Array.isArray(record.priorityFeedback) ? record.priorityFeedback.slice(-40) : [];
  searchState.showRejectedCandidates = record.showRejectedCandidates === true;
  searchState.rejectedMovies = Array.isArray(record.rejectedMovies) ? record.rejectedMovies.slice(-20) : [];
  searchState.processedIds = new Set(record.processedIds || []); searchState.queue = Array.isArray(record.queue) ? record.queue : [];
  searchState.filters = record.filters || {};
  if (typeof fetchAccountExcludedImdbs === "function") { try { const lists = await fetchAccountExcludedImdbs(); if (!lists?.__error) { searchState.filters.__accountExcludedImdbs = lists?.imdbs || []; searchState.filters.__accountExcludedTmdbIds = lists?.tmdbIds || []; searchState.filters.__accountExcludedMovies = lists?.movies || []; } } catch {} }
  const pageSize = document.getElementById("pageSize"); if (pageSize && record.pageSize) pageSize.value = String(record.pageSize);
  const archive = document.getElementById("useGlobalArchive"); if (archive) archive.checked = record.useGlobalArchive !== false;
  searchState.page = Number(record.page || 1); searchState.totalPages = Number(record.totalPages || 1);
  searchState.sortIndex = Number(record.sortIndex || 0); searchState.sortPages = Array.isArray(record.sortPages) && record.sortPages.length === SORT_STRATEGIES.length ? record.sortPages.map(x => Math.max(1, Number(x) || 1)) : SORT_STRATEGIES.map(() => 1); searchState.sortTotalPages = Array.isArray(record.sortTotalPages) && record.sortTotalPages.length === SORT_STRATEGIES.length ? record.sortTotalPages.map(x => Math.max(1, Number(x) || 1)) : SORT_STRATEGIES.map(() => 1); searchState.sortExhausted = Array.isArray(record.sortExhausted) && record.sortExhausted.length === SORT_STRATEGIES.length ? record.sortExhausted.map(Boolean) : SORT_STRATEGIES.map(() => false); searchState.cycles = Number(record.cycles || 0); searchState.expandLevel = Number(record.expandLevel || 0);
  searchState.globalOffset = Number(record.globalOffset || 0); searchState.globalExhausted = record.globalExhausted === true; searchState.globalContainsMode = record.globalContainsMode === true;
  searchState.lastMovies = Array.isArray(record.lastMovies) ? record.lastMovies : []; searchState.poolStats = record.poolStats || null; searchState.searchDiagnostics = record.searchDiagnostics || null;
  const q = document.getElementById("searchQuery"); if (q) q.value = searchState.query;
  const ai = document.getElementById("aiInstruction"); if (ai) ai.value = searchState.aiInstruction;
  const useAI = document.getElementById("useAI"); if (useAI) useAI.checked = record.useAI === true;
  const priority = document.getElementById("useAIPriority"); if (priority) { priority.disabled = !searchState.useAIPriority && !record.useAI; priority.checked = searchState.useAIPriority; }
  const container = document.getElementById("results"); if (!container) return;
  container.innerHTML = `<div class="list-note">Kayıtlı arama açıldı. Kimlik: ${esc(record.id)} · Filtreler ve devam konumu geri yüklendi.<br><small>Aktif filtreler: ${esc(record.filterSummary || describeActiveFilters(record.filters || {}))}</small></div><div id="transparencyBox" class="list-note" style="background:rgba(96,165,250,.08);"></div><div id="rejectedToggleHost" class="rejected-toggle-host"></div><div id="searchPendingNotice" class="list-note" role="status">Arama henüz tamamlanmadı, sonuçlar yükleniyor...</div><div id="resultsList"></div><div id="rejectedResultsList"></div><div class="progress" id="progressBox"><div class="progress-bar"><div class="progress-fill" id="progressFill" style="width:0%"></div></div><div class="progress-text" id="progressText">Kaldığı yerden devam ediliyor...</div></div><div id="searchDiagnosticsPanel" class="list-note"></div><div id="excludedImdbCopy"></div><div id="moreWrap" style="text-align:center;margin-top:12px;"></div>`;
  window.__lastMovies = searchState.lastMovies; window.__lastFilters = searchState.filters;
  if (searchState.lastMovies.length) { const list = document.getElementById("resultsList"); for (const movie of searchState.lastMovies) { const holder = document.createElement("div"); holder.innerHTML = renderFilmCard(movie, searchState.filters); if (holder.firstElementChild) { list.appendChild(holder.firstElementChild); ARTICLE_MOVIE.set(holder.firstElementChild, movie); } } }
  renderRejectedCandidateCards();
  renderSearchDiagnosticsPanel(); renderRejectedToggle(true); updateTransparencyStats({ ...(searchState.poolStats || {}), matched: searchState.lastMovies.length });
  renderExcludedImdbCopy(record.excludedImdbIds || []);
  showSearchRunningControl();
  await loadNextPage(signal);
}

function diagnosticMovieInfo(movie) {
  const genres = Array.isArray(movie?.genres) ? movie.genres.map(g => typeof g === "string" ? g : (g?.name || g?.label || g?.id)).filter(Boolean) : [];
  const year = String(movie?.release_date || movie?.year || movie?.releaseYear || "").slice(0, 4);
  return {
    title: String(movie?.original_title || movie?.title || movie?.name || "Başlıksız"),
    year,
    tmdbId: String(movie?.tmdb_id ?? movie?.id ?? movie?.tmdbId ?? "").replace(/^tv:/, ""),
    imdbId: String(movie?.imdb_id || movie?.imdbID || movie?.imdbId || ""),
    rating: movie?.imdbRating ?? movie?.imdb_rating ?? movie?.vote_average ?? movie?.rating ?? null,
    runtime: movie?.runtime ?? movie?.runtime_minutes ?? null,
    genres,
    language: String(movie?.original_language || ""),
    filterMatch: movie?.filter_match,
    filterReasons: Array.isArray(movie?.filter_reasons) ? movie.filter_reasons.map(x => String(x)) : [],
    unknown: Array.isArray(movie?.unknown) ? movie.unknown.map(x => String(x)) : [],
    conflicts: Array.isArray(movie?.conflicts) ? movie.conflicts.map(x => String(x)) : [],
    filterValues: {
      imdbRating: movie?.imdbRating ?? movie?.imdb_rating ?? null,
      imdbVotes: movie?.imdbVotes ?? movie?.imdb_votes ?? null,
      tmdbRating: movie?.vote_average ?? null,
      tmdbVotes: movie?.vote_count ?? null,
      releaseDate: movie?.release_date ?? null,
      runtime: movie?.runtime ?? movie?.runtime_minutes ?? null,
      dayRatio: movie?.day_ratio ?? null,
      indoorRatio: movie?.indoor_ratio ?? null,
      outdoorRatio: movie?.outdoor_ratio ?? null,
      dialogueDensity: movie?.dialogue_density ?? movie?.dialogue_density_subtitle ?? null
    }
  };
}
function diagnosticCandidateKey(info, source) {
  return `${source}|${info.imdbId || ""}|${info.tmdbId || ""}|${info.title}|${info.year}`.toLowerCase();
}
function trackSearchCandidate(movie, source, status, detail = {}) {
  const d = searchState.searchDiagnostics;
  if (!d || !movie) return null;
  const info = diagnosticMovieInfo(movie);
  const key = diagnosticCandidateKey(info, source);
  let item = d.candidates.find(x => x.key === key);
  const existed = !!item;
  if (!item) {
    item = { key, source, turn: Number(d.currentTurn || 1), ...info, status, history: [] };
    if (d.candidates.length < d.candidateLimit) d.candidates.push(item);
    else { d.candidatesDropped += 1; return null; }
  }
  if (!(status === "duplicate" && existed)) {
    Object.assign(item, info, detail);
    item.status = status || item.status;
  }
  const imdb = String(info.imdbId || "").trim();
  const normalizedImdb = imdb ? (imdb.startsWith("tt") ? imdb : `tt${imdb}`).toLowerCase() : "";
  if (normalizedImdb && /^tt\d{5,12}$/.test(normalizedImdb)) {
    if (["filter_rejected", "locally_excluded", "local_prefilter_rejected", "research_no_result"].includes(status)) searchState.excludedImdbIds.add(normalizedImdb);
    else if (status === "matched") searchState.excludedImdbIds.delete(normalizedImdb);
  }
  item.history.push({ turn: Number(d.currentTurn || 1), status: status || item.status, detail: detail.reason || detail.note || "" });
  if (item.history.length > 12) item.history.shift();
  renderSearchDiagnosticsPanel();
  return item;
}
function findSubmittedDiagnosticCandidate(movie, submittedItems) {
  const info = diagnosticMovieInfo(movie);
  const imdb = info.imdbId.replace(/^tt/i, "").toLowerCase();
  const tmdb = info.tmdbId;
  const title = info.title.toLowerCase();
  return submittedItems.find(item => {
    if (imdb && item.imdbId && item.imdbId.replace(/^tt/i, "").toLowerCase() === imdb) return true;
    if (tmdb && item.tmdbId && item.tmdbId === tmdb) return true;
    return title && item.title.toLowerCase() === title && (!info.year || !item.year || info.year === item.year);
  }) || null;
}
function buildSearchDiagnosticsText() {
  const d = searchState.searchDiagnostics;
  if (!d) return "Arama teşhisi bulunamadı.";
  const lines = [
    "DISFILM ARAMA TEŞHİSİ",
    `Arama: ${d.query || "Başlık sorgusu yok; filtre araması"}`,
    `Filtreler: ${d.filterSummary || "-"}`,
    `Tur sayısı: ${d.currentTurn || 1}`,
    `Küresel arşiv: istek=${d.globalRequests}, son offset=${d.globalOffset}, sonraki offset=${d.globalNextOffset}, gelen=${d.globalReceived}, son yanıt=${d.globalReturned}, hasMore=${d.globalHasMore === null ? "bilinmiyor" : d.globalHasMore}, mod=${d.globalContainsMode ? "contains" : "prefix/normal"}`,
    `TMDB: sayfa=${d.tmdbPages}, havuzA=${d.poolA}, havuzB=${d.poolB}, yeni=${d.tmdbCandidates}, ön eleme geçen=${d.tmdbPassed}, hesap listesi elenen=${d.accountExcluded}, izlenmiş elenen=${d.watchedExcluded}`,
    `Araştırma: gönderilen=${d.researchSubmitted}, dönen=${d.researchReturned}, filtre elenen=${d.filterRejected}, diğer elenen=${d.postResearchOtherRejected}, eşleşen=${d.matched}`,
    `Küresel arşiv süresi: ${d.globalDurationMs ?? "-"} ms`,
    `Küresel arşiv hatası: ${d.globalError || "yok"}`,
    `TMDB hataları: ${(d.tmdbErrors || []).map(x => `tur ${x.turn}/sayfa ${x.page} [${x.sort || "varsayılan"}]: ${x.error}`).join(" | ") || "yok"}`,
    `Kaydedilemeyen aday kaydı: ${d.candidatesDropped || 0}`,
    "",
    "ADAYLAR"
  ];
  for (const [i, c] of d.candidates.entries()) {
    lines.push(`${i + 1}. ${c.title}${c.year ? ` (${c.year})` : ""} | kaynak=${c.source} | tur=${c.turn} | durum=${c.status}`);
    lines.push(`   TMDB=${c.tmdbId || "-"} | IMDb=${c.imdbId || "-"} | IMDb/TMDB puanı=${c.rating ?? "-"} | süre=${c.runtime ?? "-"} | türler=${c.genres?.join(", ") || "-"} | dil=${c.language || "-"}`);
    if (c.reason) lines.push(`   Eleme/işlem nedeni: ${c.reason}`);
    if (c.filterReasons?.length) lines.push(`   Filtre gerekçeleri: ${c.filterReasons.join("; ")}`);
    if (c.unknown?.length) lines.push(`   Bilinmeyen alanlar: ${c.unknown.join("; ")}`);
    if (c.conflicts?.length) lines.push(`   Çakışmalar: ${c.conflicts.join("; ")}`);
    if (c.filterValues) lines.push(`   Filtre verileri: ${Object.entries(c.filterValues).map(([k,v]) => `${k}=${v ?? "-"}`).join(" | ")}`);
    if (c.researchError) lines.push(`   Araştırma hatası: ${c.researchError}`);
    if (c.history?.length) lines.push(`   Geçmiş: ${c.history.map(h => `tur ${h.turn}: ${h.status}${h.detail ? ` (${h.detail})` : ""}`).join(" → ")}`);
  }
  lines.push("", "SON İŞLEMLER", ...(d.events || []));
  return lines.join("\n");
}
async function copySearchDiagnostics(button) {
  const text = buildSearchDiagnosticsText();
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
    else {
      const area = document.createElement("textarea"); area.value = text; area.style.position = "fixed"; area.style.opacity = "0";
      document.body.appendChild(area); area.select();
      const ok = document.execCommand("copy"); area.remove(); if (!ok) throw new Error("Panoya kopyalama desteklenmiyor.");
    }
    if (button) { const old = button.textContent; button.textContent = "Kopyalandı ✓"; button.disabled = true; setTimeout(() => { button.textContent = old; button.disabled = false; }, 1400); }
  } catch (error) {
    if (button) button.textContent = "Kopyalanamadı";
    console.warn("[search-diagnostics-copy]", error);
  }
}
function renderSearchDiagnosticsPanel() {
  const panel = document.getElementById("searchDiagnosticsPanel");
  const d = searchState.searchDiagnostics;
  if (!panel || !d) return;
  const groups = [
    ["Sonuçlara eklenen", "matched"],
    ["Araştırma servisi içi yerel elemede elenen", "local_prefilter_rejected"],
    ["Araştırma yanıtı sonrası filtrede elenen", "filter_rejected"],
    ["Hesap / izlenmiş nedeniyle elenen", "locally_excluded"],
    ["Araştırma sonucu dönmeyen", "research_no_result"],
    ["Araştırma hatası alan", "research_error"],
    ["Araştırmaya gönderilen / bekleyen", "research_submitted"],
    ["Araştırma yanıtı alındı", "research_returned"],
    ["Kuyrukta bekleyen", "queued"],
    ["Tekrarlı aday", "duplicate"]
  ];
  const groupHtml = groups.map(([label, status]) => {
    const items = d.candidates.filter(c => c.status === status);
    if (!items.length) return "";
    const renderRejectedCards = ["local_prefilter_rejected", "filter_rejected", "locally_excluded"].includes(status);
    const visibleItems = renderRejectedCards ? items.slice(0, 12) : items.slice(0, 40);
    const cards = visibleItems.map(c => {
      const values = c.filterValues ? Object.entries(c.filterValues).map(([k,v]) => `${k}=${v ?? "-"}`).join(" · ") : "";
      const canRenderCanonical = renderRejectedCards && c.tmdbId != null && /^\d+$/.test(String(c.tmdbId)) && typeof window.renderFilmCard === "function";
      const candidateMovie = canRenderCanonical ? { id: Number(c.tmdbId), title: c.title || "", original_title: c.title || "", release_date: c.year ? `${c.year}-01-01` : null, vote_average: c.rating ?? null, runtime: c.runtime ?? null, imdb_id: c.imdbId || "", genres: Array.isArray(c.genres) ? c.genres : [] } : null;
      const cardHtml = candidateMovie ? `<div class="diagnostic-candidate-card" data-canonical-candidate="${esc(candidateMovie.id)}">${window.renderFilmCard(candidateMovie, searchState.filters || {})}<div class="candidate-rejection-reason"><strong>${esc(c.source || "Araştırma adayı")} · Tur ${esc(String(c.turn))}</strong>${c.reason ? `<div>İşlem / eleme nedeni: ${esc(c.reason)}</div>` : ""}${c.filterReasons?.length ? `<div>Filtre gerekçeleri: ${esc(c.filterReasons.join("; "))}</div>` : ""}${values ? `<div>Ölçülen alanlar: ${esc(values)}</div>` : ""}${c.unknown?.length ? `<div>Bilinmeyen alanlar: ${esc(c.unknown.join("; "))}</div>` : ""}${c.conflicts?.length ? `<div>Veri çakışmaları: ${esc(c.conflicts.join("; "))}</div>` : ""}${c.researchError ? `<div class="candidate-rejection-error">Araştırma hatası: ${esc(c.researchError)}</div>` : ""}</div></div>` : `<div style="border-left:2px solid rgba(148,163,184,.4);padding:4px 0 4px 8px;margin:5px 0;"><strong>${esc(c.title)}${c.year ? ` (${esc(c.year)})` : ""}</strong><div>${esc(c.source)} · Tur ${esc(String(c.turn))} · TMDB ${esc(c.tmdbId || "-")} · IMDb ${esc(c.imdbId || "-")}</div>${c.reason ? `<div style="color:#fbbf24;">İşlem / eleme nedeni: ${esc(c.reason)}</div>` : ""}</div>`;
      return cardHtml;
    }).join("");
    return `<details style="margin-top:6px;"><summary style="cursor:pointer;">${esc(label)}: <strong>${items.length}</strong></summary><div style="margin:6px 0 0 8px;">${cards}${items.length > visibleItems.length ? `<div style="font-size:.74rem;color:var(--text-muted);">İlk ${visibleItems.length} kayıt gösteriliyor; kalan ${items.length - visibleItems.length} kayıt hafif teşhis görünümünde tutuldu.</div>` : ""}</div></details>`;
  }).join("");
  const summary = `Tur ${d.currentTurn || 1} · Aday kaydı ${d.candidates.length} · Kayıt sınırı nedeniyle atlanan ${d.candidatesDropped || 0} · Araştırma ${d.researchSubmitted} gönderildi / ${d.researchReturned} döndü / ${d.matched} eşleşti`;
  const wasOpen = panel.querySelector(".search-diagnostics-details")?.open === true;
  panel.innerHTML = `<details class="search-diagnostics-details"${wasOpen ? " open" : ""}><summary class="search-diagnostics-summary">🔎 Arama teşhisini göster · ${d.candidates.length} aday</summary><div class="search-diagnostics-content"><div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
    <div><strong style="color:var(--text-main);">🔎 Film bazlı arama teşhisi</strong><div style="font-size:.75rem;color:var(--text-muted);margin-top:3px;">${esc(summary)}</div></div>
    <button type="button" id="copySearchDiagnosticsBtn" style="border:1px solid var(--card-border);border-radius:6px;padding:7px 11px;background:var(--card-bg);color:var(--text-main);font-size:.78rem;cursor:pointer;">📋 Teşhisi kopyala</button>
  </div>
  <div style="font-size:.75rem;color:var(--text-muted);margin-top:8px;">${esc(d.query || "Başlık sorgusu yok; filtre araması")} · ${esc(d.filterSummary || "Filtre özeti yok")}</div>
  <div style="margin-top:8px;display:grid;gap:3px;font-size:.75rem;color:var(--text-muted);">
    <div>Küresel arşiv: ${d.globalRequests} istek · ${d.globalReceived} kayıt · ${d.globalQueued} kuyruğa alındı · ${d.globalDurationMs ?? "-"} ms · ${esc(d.globalError || "hata yok")}</div>
    <div>TMDB: ${d.tmdbPages} sayfa · Havuz A ${d.poolA} · Havuz B ${d.poolB} · ${d.tmdbCandidates} yeni aday · ${d.tmdbPassed} ön eleme geçti</div>
    <div>Araştırma: ${d.researchSubmitted} gönderildi · ${d.researchReturned} döndü · ${d.filterRejected} filtre elendi · ${d.postResearchOtherRejected} diğer nedenle elendi</div>
  </div>
  <div style="margin-top:9px;border-top:1px solid rgba(148,163,184,.25);padding-top:7px;"><strong style="font-size:.78rem;color:var(--text-main);">Aday kayıtları</strong>${groupHtml || `<div style="font-size:.75rem;color:var(--text-muted);margin-top:5px;">Henüz film adayı kaydedilmedi. Arama ilerledikçe bu bölüm güncellenecek.</div>`}${d.candidatesDropped ? `<div style="color:#fbbf24;font-size:.75rem;margin-top:6px;">Kayıt sınırı nedeniyle gösterilmeyen aday: ${d.candidatesDropped}</div>` : ""}</div></div></details>`;
  panel.querySelectorAll(".diagnostic-candidate-card .film-card").forEach(card => {
    const id = String(card.dataset.movieId || "");
    const candidate = d.candidates.find(item => String(item.tmdbId || "") === id);
    if (!candidate) return;
    const movie = { id: Number(id), title: candidate.title || "", original_title: candidate.title || "", release_date: candidate.year ? `${candidate.year}-01-01` : null, vote_average: candidate.rating ?? null, runtime: candidate.runtime ?? null, imdb_id: candidate.imdbId || "", genres: Array.isArray(candidate.genres) ? candidate.genres : [] };
    window.ARTICLE_MOVIE?.set(card, movie);
    window.UserUI?.decorateCard?.(card, movie);
  });
  const copyButton = document.getElementById("copySearchDiagnosticsBtn");
  if (copyButton) copyButton.addEventListener("click", () => copySearchDiagnostics(copyButton));
}

function renderTransparencyReport(stats) {
  const box = document.getElementById("transparencyBox");
  if (!box) return;
  if (!stats) { box.innerHTML = ""; return; }
  const parts = [];
  parts.push(`<span style="color:#60a5fa;font-weight:700;">📊 Arama Raporu</span>`);
  if (stats.pagesScanned > 0) parts.push(`<span><strong>${stats.pagesScanned}</strong> sayfa tarandı</span>`);
  if (stats.poolA > 0) parts.push(`<span>Havuz A (keyword'lü): <strong>${stats.poolA}</strong> film</span>`);
  if (stats.poolB > 0) parts.push(`<span>Havuz B (keyword'süz): <strong>${stats.poolB}</strong> film</span>`);
  if (stats.candidatesSeen > 0) parts.push(`<span><strong>${stats.candidatesSeen}</strong> aday görüldü</span>`);
  if (stats.candidatesPassed > 0) parts.push(`<span><strong>${stats.candidatesPassed}</strong> aday yerel ön elemeden geçti</span>`);
  if (stats.researchSubmitted > 0) parts.push(`<span><strong>${stats.researchSubmitted}</strong> film araştırma servisine gönderildi</span>`);
  if (stats.researchRejected > 0) parts.push(`<span><strong>${stats.researchRejected}</strong> film araştırma sonrası filtrelerden geçemedi</span>`);
  if (stats.matched > 0) parts.push(`<span style="color:#34d399;"><strong>${stats.matched}</strong> film eşleşti</span>`);
  if (stats.noMatch) parts.push(`<span style="color:#fbbf24;">Eşleşen film bulunamadı</span>`);
  const d = searchState.searchDiagnostics;
  let diagnosticHtml = "";
  if (d) {
    const lines = [
      ["Arama", d.query ? `Başlık sorgusu: ${d.query}` : "Başlık sorgusu yok; filtre araması"],
      ["Filtreler", d.filterSummary || "Aktif filtre özeti alınamadı"],
      ["Küresel arşiv", `İstek: ${d.globalRequests} · Son istek offset: ${d.globalOffset} · Sonraki offset: ${d.globalNextOffset} · Son sayfada gelen: ${d.globalReturned} · Devam: ${d.globalHasMore === null ? "bilinmiyor" : d.globalHasMore ? "var" : "yok"}`],
      ["Katalog modu", d.globalContainsMode ? "Başlık içinde arama (contains)" : "Başlık öneki / normal filtre araması"],
      ["Katalog adayları", `Gelen: ${d.globalReceived} · Tekrarlı atlanan: ${d.globalDuplicates} · Araştırmaya aktarılan: ${d.globalQueued}`],
      ["TMDB", `Sayfa: ${d.tmdbPages} · Havuz A: ${d.poolA} · Havuz B: ${d.poolB} · Yeni aday: ${d.tmdbCandidates} · Yerel ön elemeden geçen: ${d.tmdbPassed} · Hesap listesi nedeniyle elenen: ${d.accountExcluded} · İzlenmiş nedeniyle elenen: ${d.watchedExcluded}`],
      ["Araştırma", `Gönderilen: ${d.researchSubmitted} · Dönen: ${d.researchReturned} · Filtre nedeniyle elenen: ${d.filterRejected} · İzlenmiş/hesap nedeniyle elenen: ${d.postResearchOtherRejected} · Sonuç: ${d.matched}`]
    ];
    if (d.globalError) lines.push(["Küresel arşiv hatası", d.globalError]);
    if (d.filterReasons.length) lines.push(["Filtre eleme nedenleri (özet)", d.filterReasons.map(([k,v]) => `${k} (${v})`).join(" · ")]);
    if (d.events.length) lines.push(["Son işlemler", d.events.slice(-20).join(" → ")]);
    const candidateGroups = [
      ["Sonuçlara eklenen", "matched"],
      ["Araştırma servisi içi yerel elemede elenen", "local_prefilter_rejected"],
      ["Araştırma yanıtı sonrası filtrede elenen", "filter_rejected"],
      ["Hesap/izlenmiş nedeniyle elenen", "locally_excluded"], ["Araştırma sonucu dönmeyen", "research_no_result"],
      ["Araştırmaya gönderilen / bekleyen", "research_submitted"], ["Araştırma yanıtı alındı", "research_returned"],
      ["Kuyrukta bekleyen", "queued"], ["Tekrarlı aday", "duplicate"],
      ["Araştırma hatası alan", "research_error"]
    ];
    const candidateHtml = candidateGroups.map(([label,status]) => {
      const items = d.candidates.filter(c => c.status === status);
      if (!items.length) return "";
      return `<details style="margin-top:5px;"><summary style="cursor:pointer;">${esc(label)}: <strong>${items.length}</strong></summary><div style="display:grid;gap:5px;margin:6px 0 0 10px;">${items.map(c => `<div style="border-left:2px solid rgba(148,163,184,.35);padding-left:7px;"><strong>${esc(c.title)}${c.year ? ` (${esc(c.year)})` : ""}</strong><span> — ${esc(c.source)} · Tur ${c.turn}</span><div style="font-size:.72rem;">TMDB: ${esc(c.tmdbId || "-")} · IMDb: ${esc(c.imdbId || "-")} · Puan: ${esc(String(c.rating ?? "-"))} · Süre: ${esc(String(c.runtime ?? "-"))}</div>${c.reason ? `<div style="color:#fbbf24;">Neden: ${esc(c.reason)}</div>` : ""}${c.filterReasons?.length ? `<div style="color:#fbbf24;">Filtre: ${esc(c.filterReasons.join("; "))}</div>` : ""}${c.unknown?.length ? `<div>Bilinmeyen: ${esc(c.unknown.join("; "))}</div>` : ""}${c.conflicts?.length ? `<div>Çakışma: ${esc(c.conflicts.join("; "))}</div>` : ""}${c.status === "filter_rejected" && c.filterValues ? `<div>Değerler: ${esc(Object.entries(c.filterValues).map(([k,v]) => `${k}=${v ?? "-"}`).join(" · "))}</div>` : ""}${c.researchError ? `<div style="color:#f87171;">Araştırma hatası: ${esc(c.researchError)}</div>` : ""}</div>`).join("")}</div></details>`;
    }).join("");
    diagnosticHtml = `<details open style="margin-top:8px;border-top:1px solid rgba(148,163,184,.25);padding-top:7px;"><summary style="cursor:pointer;color:#93c5fd;font-weight:700;">🔎 Arama teşhis ayrıntıları (${d.candidates.length} aday kaydı)</summary><div style="display:flex;justify-content:flex-end;margin-top:8px;"><button type="button" id="copySearchDiagnosticsBtn" style="border:1px solid var(--card-border);border-radius:6px;padding:6px 10px;background:var(--card-bg);color:var(--text-main);font-size:.75rem;cursor:pointer;">📋 Teşhisi kopyala</button></div><div style="display:grid;gap:6px;margin-top:9px;font-size:.76rem;color:var(--text-muted);">${lines.map(([k,v]) => `<div><strong style="color:var(--text-main);">${esc(k)}:</strong> ${esc(String(v))}</div>`).join("")}</div><div style="margin-top:10px;border-top:1px solid rgba(148,163,184,.2);padding-top:7px;"><strong style="color:var(--text-main);">Film bazında aday takibi</strong>${candidateHtml || `<div style="margin-top:5px;">Henüz aday kaydı yok.</div>`}${d.candidatesDropped ? `<div style="margin-top:6px;color:#fbbf24;">Kayıt sınırı nedeniyle gösterilmeyen aday: ${d.candidatesDropped}</div>` : ""}</div></details>`;
  }
  box.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:12px;font-size:0.78rem;color:#9ca3af;">${parts.join("")}</div>`;
  renderSearchDiagnosticsPanel();
  const copyButton = document.getElementById("copySearchDiagnosticsBtn");
  if (copyButton) copyButton.addEventListener("click", () => copySearchDiagnostics(copyButton));
}
function updateTransparencyStats(patch) {
  if (!searchState.poolStats) searchState.poolStats = { pagesScanned: 0, poolA: 0, poolB: 0, candidatesSeen: 0, candidatesPassed: 0, aiEvaluated: 0, matched: 0, noMatch: false };
  Object.assign(searchState.poolStats, patch);
  renderTransparencyReport(searchState.poolStats);
  renderSearchDiagnosticsPanel();
}
function initSearchDiagnostics(filters, query) {
  searchState.searchDiagnostics = {
    query: String(query || "").trim(), filterSummary: describeActiveFilters(filters || {}),
    globalRequests: 0, globalOffset: 0, globalNextOffset: 0, globalReturned: 0, globalHasMore: null, globalContainsMode: false,
    globalReceived: 0, globalDuplicates: 0, globalQueued: 0, globalError: "",
    tmdbPages: 0, poolA: 0, poolB: 0, tmdbCandidates: 0, tmdbPassed: 0, accountExcluded: 0, watchedExcluded: 0,
    researchSubmitted: 0, researchReturned: 0, filterRejected: 0, postResearchOtherRejected: 0, matched: 0,
    filterReasons: [], events: [], currentTurn: 1, loadCalls: 0, candidateLimit: 3000, candidates: [], candidatesDropped: 0,
    globalDurationMs: null, tmdbErrors: []
  };
}
function recordSearchDiagnostic(event) {
  const d = searchState.searchDiagnostics;
  if (!d || !event) return;
  d.events.push(String(event).slice(0, 180));
  if (d.events.length > 200) d.events.splice(0, d.events.length - 200);
  renderSearchDiagnosticsPanel();
}

function describeActiveFilters(filters) {
  const parts = [];
  if (filters.director?.include?.length) parts.push(`Yön:${filters.director.include.map(x => x.label).join(",")}`);
  if (filters.writers?.include?.length) parts.push(`Sen:${filters.writers.include.map(x => x.label).join(",")}`);
  if (filters.cast?.include?.length) parts.push(`Oyn:${filters.cast.include.map(x => x.label).join(",")}`);
  if (filters.company?.include?.length) parts.push(`Şir:${filters.company.include.map(x => x.label).join(",")}`);
  if (filters.genres?.include?.length) parts.push(`Tür:${filters.genres.include.map(x => x.label).join(",")}`);
  if (filters.keywords?.include?.length) parts.push(`Kw:${filters.keywords.include.map(x => x.label).join(",")}`);
  if (filters.award?.include?.length) parts.push(`Ödül:${filters.award.include.map(x => x.label).join(",")}`);
  if (filters.award_nom?.include?.length) parts.push(`Aday:${filters.award_nom.include.map(x => x.label).join(",")}`);
  if (filters.rated?.include?.length) parts.push(`Yaş:${filters.rated.include.map(x => x.label).join(",")}`);
  if (filters.original_language?.include?.length) {
    const langPart = filters.original_language.include.map(x => x.label).join(",");
    const onlyOrig = filters.languageOnlyOriginal === true;
    parts.push(`Dil:${langPart}${onlyOrig ? " (sadece ana dil)" : " (ana+konuşulan)"}`);
  }
  if (filters.adult != null) parts.push(filters.adult ? "Yetişkin: var" : "Yetişkin: yok");
  if (filters.streamingCustom?.length) parts.push(`Özel platform:${filters.streamingCustom.join(", ")}`);
  if (filters.streamingPreferences) {
    const pref = filters.streamingPreferences;
    for (const [key, label] of [["languages", "İzleme dili"], ["modes", "Dublaj/altyazı"], ["qualities", "Kalite"]]) {
      const value = pref[key] || {};
      if (value.include?.length) parts.push(`${label} dahil: ${value.include.concat(value.custom || []).join(", ")}`);
      if (value.exclude?.length) parts.push(`${label} hariç: ${value.exclude.join(", ")}`);
    }
  }
  // Dahil/hariç seçimlerinin ikisini de raporla; yalnızca dahil edilenleri
  // göstermek, aktif filtrelerin bir bölümünü kullanıcıdan saklıyordu.
  const triStateLabels = {
    director: "Yönetmen", writers: "Senarist", cast: "Oyuncu", company: "Şirket",
    genres: "Tür", keywords: "Anahtar kelime", award: "Ödül", award_nom: "Ödül adaylığı",
    rated: "Yaş sınırı", original_language: "Dil",
    season: "Mevsim", reality: "Gerçeklik", narrative_style: "Anlatım", production_category: "Yapım kategorisi",
    sound: "Ses/müzik", story_geography: "Coğrafya", story_period: "Dönem",
    character_traits: "Karakter", story_dimensions: "Film ilişkisi", aspect_ratio: "En-boy oranı",
    color_style: "Renk", story_locations: "Hikâye yeri", original_work: "Uyarlama kaynağı",
    subgenres: "Alt tür", tropes: "Motif", themes: "Tema", watch_providers: "İzleme platformu",
    narrative_pace: "Anlatım temposu", cinema_approach: "Sinemasal yaklaşım",
    technical_style: "Teknik stil", production_countries: "Ülke", filming_locations: "Çekim yeri"
  };
  const alreadyReported = new Set(["director","writers","cast","company","genres","keywords","award","award_nom","rated","original_language","season","reality","narrative_style","production_category","sound","story_geography","story_period","character_traits","story_dimensions","aspect_ratio","color_style","story_locations","subgenres","tropes","themes"]);
  for (const [key, label] of Object.entries(triStateLabels)) {
    const value = filters[key];
    if (!value) continue;
    if (!alreadyReported.has(key) && Array.isArray(value.include) && value.include.length) {
      const names = value.include.map(x => x?.label || x?.name || x?.id || x).filter(Boolean);
      if (names.length) parts.push(`${label}: ${names.join(", ")}`);
    }
    if (Array.isArray(value.exclude) && value.exclude.length) {
      const names = value.exclude.map(x => x?.label || x?.name || x?.id || x).filter(Boolean);
      if (names.length) parts.push(`${label} hariç: ${names.join(", ")}`);
    }
  }
  const ranges = [
    ["imdbMin","imdbMax","IMDb puanı",0,10], ["tmdbMin","tmdbMax","TMDB puanı",0,100],
    ["tomatometerMin","tomatometerMax","Tomatometer",null,null], ["popcornmeterMin","popcornmeterMax","Popcornmeter",null,null],
    ["metascoreMin","metascoreMax","Metascore",null,null], ["user_scoreMin","user_scoreMax","User Score",null,null],
    ["letterboxdMin","letterboxdMax","Letterboxd",null,null], ["traktMin","traktMax","Trakt",null,null], ["rogerebertMin","rogerebertMax","RogerEbert",null,null],
    ["budgetMin","budgetMax","Bütçe",null,null], ["revenueMin","revenueMax","Hasılat",null,null],
    ["yearMin","yearMax","Yıl",null,null], ["runtimeMin","runtimeMax","Süre (dk)",null,null],
    ["actorCountMin","actorCountMax","Oyuncu sayısı",null,null], ["locationMin","locationMax","Çekim yeri sayısı",null,null]
  ];
  for (const [lo, hi, label, defaultLo, defaultHi] of ranges) {
    const low = filters[lo] ?? null, high = filters[hi] ?? null;
    if (low === defaultLo && high === defaultHi) continue;
    if (low != null || high != null) parts.push(`${label}: ${low ?? "alt sınır yok"}–${high ?? "üst sınır yok"}`);
  }
  if (Number(filters.imdbVotesMin) > 0) parts.push(`IMDb oy sayısı ≥ ${filters.imdbVotesMin}`);
  if (Number(filters.tmdbVotesMin) > 0) parts.push(`TMDB oy sayısı ≥ ${filters.tmdbVotesMin}`);
  for (const [id, label] of [["tomatometerVotesMin","Tomatometer oy sayısı"],["popcornmeterVotesMin","Popcornmeter oy sayısı"],["metascoreReviewsMin","Metascore inceleme sayısı"],["user_scoreVotesMin","User Score oy sayısı"],["letterboxdVotesMin","Letterboxd oy sayısı"],["traktVotesMin","Trakt oy sayısı"]]) {
    if (Number(filters[id]) > 0) parts.push(`${label} ≥ ${filters[id]}`);
  }
  if (filters.includeUnknown === true) parts.push("Bilinmeyen veriler: dahil");
  if (filters.family_content && Object.keys(filters.family_content).length) {
    const fams = Object.entries(filters.family_content).map(([k, v]) => {
      const label = (typeof TRAIT_TR !== "undefined" && TRAIT_TR[k]) || k;
      const intensity = (typeof INTENSITY_TR !== "undefined" && INTENSITY_TR[v.intensity]) || "";
      let s = intensity ? `${label}:${intensity}` : label;
      if (k === "sex_nudity") {
        const detailLabel = d => {
          const id = d && typeof d === "object" ? String(d.id || "") : String(d || "");
          return (d && typeof d === "object" && d.label) ||
            (STATIC_OPTIONS.sex_details || []).find(o => String(o.id) === id)?.label ||
            id;
        };
        const included = (v.details?.include || []).map(detailLabel).filter(Boolean);
        const excluded = (v.details?.exclude || []).map(detailLabel).filter(Boolean);
        if (included.length) s += ` [İçerir: ${included.join(", ")}]`;
        if (excluded.length) s += ` [Hariç: ${excluded.join(", ")}]`;
      }
      if (k === "propaganda") {
        const typeLabels = (v.details?.include || []).map(d => d.label || d.id).filter(Boolean);
        if (typeLabels.length) s += ` [${typeLabels.join(", ")}]`;
        if (v.freeText) s += ` ("${v.freeText}")`;
      }
      return s;
    }).filter(Boolean);
    if (fams.length) parts.push(`Aile:${fams.join(",")}`);
  }
  const sem = {
    season: "Mevsim", reality: "Gerçeklik", narrative_style: "Anlatım",
    production_category: "Yapım kategorisi", sound: "Ses ve müzik",
    story_geography: "Coğrafya", story_period: "Dönem",
    character_traits: "Karakter",
    story_dimensions: "Diğer filmlerle ilgi", aspect_ratio: "Oran",
    color_style: "Renk", story_locations: "Hikâye yeri", original_work: "Eser",
    subgenres: "Alt tür", tropes: "Klişe/motif", themes: "Tema"
  };
  for (const [k, label] of Object.entries(sem)) { if (filters[k]?.include?.length) parts.push(`${label}:${filters[k].include.map(x => x.label || x.id).join(",")}`); }
  if (filters.locationMin != null || filters.locationMax != null) parts.push(`Mekân:${filters.locationMin ?? "?"}-${filters.locationMax ?? "?"}`);
  if (filters.dayRatioMin != null) parts.push(`Gündüz:${filters.dayRatioMin}%`);
  if (filters.outdoorRatioMin != null) parts.push(`Dış:${filters.outdoorRatioMin}%`);
  if (filters.dialogueDensityMin != null) parts.push(`Diyalog:${filters.dialogueDensityMin}%`);
  return parts.length ? parts.join(" · ") : "(filtre yok)";
}

async function resolveImdbSearchSupplement(imdbResponse, omdbResponse, tmdbResults, signal, onProvisional = null) {
  const notify = movie => { try { onProvisional?.(movie); } catch {} };
  const readRows = async (responseOrPromise, kind) => {
    const response = await responseOrPromise;
    if (!response?.ok) return [];
    const payload = await response.json();
    const raw = kind === "omdb" ? payload.Search : (payload.data?.results || payload.data?.items || payload.data || []);
    return (Array.isArray(raw) ? raw : []).map(row => ({
      ...row,
      imdb_id: String(row.id || row.imdb_id || row.imdbID || "").match(/tt\d{5,12}/i)?.[0] || "",
      title: String(row.title || row.name || "").trim(),
      year: Number(String(row.year || row.release_date || "").slice(0,4)) || null,
      imdbRating: row.rating_value != null ? String(row.rating_value) : null,
      imdbVotes: row.rating_count != null ? String(row.rating_count) : null,
      metascore: row.metascore ?? null,
      runtime: row.runtime_minutes ?? null,
      imdb_poster_url: row.image_url || row.Poster || null,
      _imdb_search_source: kind === "imdb"
    })).filter(row => row.imdb_id || row.title);
  };
  // Ham IMDb/OMDb satırlarını kimlik çözülmeden kart olarak gösterme.
  // Aksi halde TMDB sonucu gelmeden geçici, aynı filme ait ikinci kart oluşabilir.
  const imdbRowsPromise = readRows(imdbResponse, "imdb");
  const omdbRowsPromise = readRows(omdbResponse, "omdb");
  const [imdbRows, omdbRows] = await Promise.all([imdbRowsPromise, omdbRowsPromise]);
  const rows = [...imdbRows, ...omdbRows];
  const normTitle = value => String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("en").replace(/[^a-z0-9]+/g, " ").trim();
  const matchedIds = new Set();
  const enriched = (Array.isArray(tmdbResults) ? tmdbResults : []).map(movie => {
    const movieImdbId = String(movie.imdb_id || movie.imdbID || "").match(/tt\d{5,12}/i)?.[0] || "";
    const titles = new Set([movie.original_title, movie.title].map(normTitle).filter(Boolean));
    const year = Number(String(movie.release_date || movie.year || "").slice(0,4)) || null;
    const row = rows.find(item => (movieImdbId && item.imdb_id === movieImdbId) || (titles.has(normTitle(item.title)) && (!year || !item.year || year === item.year)));
    if (!row) return movie;
    if (row.imdb_id) matchedIds.add(row.imdb_id);
    const merged = {
      ...movie,
      imdb_id: movie.imdb_id || row.imdb_id || undefined,
      imdbID: movie.imdbID || row.imdb_id || undefined,
      imdbRating: movie.imdbRating ?? row.imdbRating ?? undefined,
      imdbVotes: movie.imdbVotes ?? row.imdbVotes ?? undefined,
      metascore: movie.metascore ?? row.metascore ?? undefined,
      runtime: movie.runtime ?? row.runtime ?? undefined,
      imdb_poster_url: movie.imdb_poster_url || row.imdb_poster_url || undefined,
      _imdb_search_source: row._imdb_search_source || movie._imdb_search_source
    };
    notify(merged);
    return merged;
  });
  const unresolvedRows = rows.filter(row => row.imdb_id && !matchedIds.has(row.imdb_id));
  const ids = [...new Set(unresolvedRows.map(row => row.imdb_id))].slice(0, 8);
  const resolved = await Promise.all(ids.map(async imdbId => {
    try {
      const foundResponse = await fetch(`${API_BASE}/tmdb/find/${encodeURIComponent(imdbId)}?external_source=imdb_id&language=${encodeURIComponent(window.DISFILM_TMDB_LOCALE || "tr-TR")}`, { signal, credentials: "include" });
      if (!foundResponse.ok) return null;
      const found = await foundResponse.json(); const movie = (found.movie_results || [])[0];
      const row = rows.find(item => item.imdb_id === imdbId);
      return movie ? { ...movie, imdb_id: imdbId, imdbID: imdbId, imdbRating: row?.imdbRating ?? undefined, imdbVotes: row?.imdbVotes ?? undefined, metascore: row?.metascore ?? undefined, runtime: row?.runtime ?? undefined, imdb_poster_url: row?.imdb_poster_url ?? undefined, _imdb_search_source: true } : null;
    } catch (error) { if (signal?.aborted) throw error; return null; }
  }));
  const seen = new Set(enriched.map(item => String(item.id)));
  const resolvedIds = new Set();
  for (const item of resolved.filter(Boolean)) {
    const imdbId = String(item.imdb_id || item.imdbID || "");
    if (imdbId) resolvedIds.add(imdbId);
    notify(item);
    if (!seen.has(String(item.id))) { enriched.push(item); seen.add(String(item.id)); }
  }
  for (const row of unresolvedRows) {
    if (resolvedIds.has(row.imdb_id) || !row.title) continue;
    const sameTitleMovie = enriched.find(movie => {
      const movieTitles = [movie.original_title, movie.title].map(normTitle).filter(Boolean);
      const sameTitle = movieTitles.includes(normTitle(row.title));
      const movieYear = Number(String(movie.release_date || movie.year || "").slice(0, 4)) || null;
      return sameTitle && (!row.year || !movieYear || row.year === movieYear);
    });
    if (sameTitleMovie) {
      sameTitleMovie.imdb_id = sameTitleMovie.imdb_id || row.imdb_id;
      sameTitleMovie.imdbID = sameTitleMovie.imdbID || row.imdb_id;
      sameTitleMovie.imdbRating = sameTitleMovie.imdbRating ?? row.imdbRating ?? undefined;
      sameTitleMovie.imdbVotes = sameTitleMovie.imdbVotes ?? row.imdbVotes ?? undefined;
      sameTitleMovie._imdb_search_source = row._imdb_search_source || sameTitleMovie._imdb_search_source;
      notify(sameTitleMovie);
      continue;
    }
    notify({ ...row, id: row.imdb_id, original_title: row.title, title: row.title, _identity_match_status: "TMDB kimliği eşleşmedi; IMDb kimliğiyle listelendi." });
  }
  return enriched;
}

function buildImdbSearchParams(query, filters = {}) {
  const params = new URLSearchParams();
  const setList = (key, rows, transform = item => item?.label || item?.name || item?.id || item) => {
    const values = (Array.isArray(rows) ? rows : []).map(transform).map(value => String(value || "").trim()).filter(Boolean);
    if (values.length) params.set(key, [...new Set(values)].join(","));
  };
  const text = String(query || "").trim(); if (text) params.set("title", text);
  params.set("limit", "50"); params.set("title_type", "feature");
  setList("genres", filters.genres?.include || [], item => item?.extra?.aliases?.[0] || item?.aliases?.[0] || item?.label || item?.name || item?.id);
  if (filters.yearMin != null) params.set("release_date_from", String(filters.yearMin));
  if (filters.yearMax != null) params.set("release_date_to", String(filters.yearMax));
  if (Number(filters.imdbMin) > 0) params.set("min_user_rating", String(filters.imdbMin));
  if (Number(filters.imdbMax) < 10) params.set("max_user_rating", String(filters.imdbMax));
  if (filters.imdbVotesMin != null && Number(filters.imdbVotesMin) > 0) params.set("min_votes", String(Math.floor(Number(filters.imdbVotesMin))));
  if (filters.runtimeMin != null) params.set("min_runtime", String(Math.floor(Number(filters.runtimeMin))));
  if (filters.runtimeMax != null) params.set("max_runtime", String(Math.floor(Number(filters.runtimeMax))));
  setList("keywords", filters.keywords?.include || [], item => item?.label || item?.name || item?.id || item);
  setList("countries", filters.production_countries?.include || [], item => /^[A-Za-z]{2,3}$/.test(String(item?.id || "")) ? item.id : item?.iso_3166_1 || item?.code || "");
  setList("languages", filters.original_language?.include || [], item => /^[A-Za-z]{2,3}$/.test(String(item?.id || "")) ? item.id : item?.iso_639_1 || item?.code || "");
  setList("sound_mixes", filters.sound?.include || [], item => item?.label || item?.name || item?.id || item);
  setList("companies", (filters.company?.include || []).filter(item => /^co\d{5,}$/i.test(String(item?.id || ""))), item => item.id);
  setList("role", [...(filters.director?.include || []), ...(filters.writers?.include || []), ...(filters.cast?.include || [])].filter(item => /^nm\d{5,}$/i.test(String(item?.id || ""))), item => item.id);
  setList("certificates", (filters.rated?.include || []).filter(item => /^[A-Z]{2,3}:.+/.test(String(item?.id || item?.label || ""))), item => item?.id || item?.label);
  const colors = (filters.color_style?.include || []).map(item => { const v = String(item?.id || item?.label || "").toLowerCase(); return /black.?white|monochrome|siyah.?beyaz/.test(v) ? "black_and_white" : /colorized|renklendiril/.test(v) ? "colorized" : /aces/.test(v) ? "aces" : /color|renkli/.test(v) ? "color" : ""; }).filter(Boolean);
  setList("colors", colors);
  const allowedGroups = new Set(["oscar_winner","oscar_nominee","emmy_winner","emmy_nominee","golden_globe_winner","golden_globe_nominee","best_picture_winner","best_director_winner","razzie_winner","razzie_nominee","top_100","top_250","top_1000","bottom_100","bottom_250","bottom_1000"]);
  setList("groups", [...(filters.award?.include || []), ...(filters.award_nom?.include || [])].map(item => String(item?.id || item?.label || "").toLowerCase().replace(/^imdb:/, "").replace(/[ -]+/g, "_")).filter(value => allowedGroups.has(value)));
  if (filters.adult === true || filters.include_adult === true) params.set("include_adult", "true");
  else if (filters.adult === false) params.set("include_adult", "false");
  if (Number(filters.imdbMin) > 0 || Number(filters.imdbMax) < 10) { params.set("sort", "user_rating"); params.set("sort_order", "desc"); }
  else if (Number(filters.imdbVotesMin) > 0) { params.set("sort", "num_votes"); params.set("sort_order", "desc"); }
  const hasFilter = [...params.keys()].some(key => !["limit", "sort", "sort_order", "title_type"].includes(key));
  return hasFilter ? params : null;
}

async function fetchMoviesPage({ query, filters, page, signal, poolMode = "auto", keySlot = null, onProvisional = null }) {
  if (query) {
    const params = new URLSearchParams();
    params.set("query", query);
    params.set("language", (window.DISFILM_TMDB_LOCALE || "tr-TR"));
    params.set("page", String(page));
    // Yetişkin filtresi "Yok" seçildiyse TMDB aday havuzunda da yetişkin kayıtları dışarıda bırak.
    params.set("include_adult", filters?.adult === false ? "false" : "true");
    const imdbParams = buildImdbSearchParams(query, filters) || new URLSearchParams({ title: query, limit: "50" });
    const omdbParams = new URLSearchParams({ s: query, type: "movie", page: String(page) });
    const imdbPromise = fetch(`${API_BASE}/imdb/search/title?${imdbParams}`, { signal, credentials: "include", headers: currentSearchHeaders() }).catch(error => { if (signal?.aborted) throw error; console.warn("IMDb title search supplement:", error.message); return null; });
    const omdbPromise = fetch(`${API_BASE}/omdb?${omdbParams}`, { signal, credentials: "include", headers: currentSearchHeaders() }).catch(error => { if (signal?.aborted) throw error; console.warn("OMDb title search supplement:", error.message); return null; });
    const res = await fetch(`${API_BASE}/tmdb/search/movie?${params.toString()}`, { signal, credentials: "include", headers: currentSearchHeaders() });
    if (!res.ok) {
      const responseText = await res.text().catch(() => "");
      let detail = "";
      try {
        const errorData = JSON.parse(responseText);
        detail = String(errorData.status_message || errorData.message || errorData.error || errorData.details?.status_message || errorData.details?.message || errorData.details?.error || "").trim();
      } catch { detail = responseText.trim().slice(0, 400); }
      if (!detail && responseText.trim()) detail = responseText.trim().slice(0, 400);
      console.error("[tmdb-search] HTTP error", { status: res.status, detail });
      throw new Error(`TMDB arama hatası: ${res.status}${detail ? ` — ${detail}` : ""}`);
    }
    const data = await res.json();
    let merged = [...(data.results || [])];
    for (const movie of merged) { try { onProvisional?.(movie); } catch {} }
    try { merged = await resolveImdbSearchSupplement(imdbPromise, omdbPromise, merged, signal, onProvisional); }
    catch (error) { if (signal?.aborted) throw error; console.warn("IMDb/OMDb title search supplement:", error.message); }
    return { results: merged, totalPages: data.total_pages || 1, imdbSupplementCount: merged.filter(item => item._imdb_search_source).length };
  }
  const params = buildDiscoverParams(filters, page, poolMode);
  if (Number.isInteger(keySlot) && keySlot >= 0 && keySlot < 4) params.set("key_slot", String(keySlot));
  const expandLevel = searchState.expandLevel || 0;
  if (expandLevel > 0 && Number(filters.tmdbVotesMin) > 0) { const baseVc = Number(filters.tmdbVotesMin); const newVc = expandLevel >= 2 ? 0 : Math.floor(baseVc / 4); if (newVc > 0) params.set("vote_count.gte", String(newVc)); else params.delete("vote_count.gte"); }
  const url = `${API_BASE}/tmdb/discover/movie?${params.toString()}`;
  // TV dizileri aynı arama havuzuna ayrı TMDB discover/tv isteğiyle eklenir.
  // Film filtre parametrelerinin TV endpoint'inde geçersiz olabilecek olanları taşınmaz;
  // kesin tür/alt tür eşleşmesi birleşik havuz üzerinde backend filtrelemesinde yapılır.
  const tvParams = new URLSearchParams();
  for (const key of ["language", "sort_by", "page", "vote_average.gte", "vote_average.lte", "vote_count.gte", "first_air_date.gte", "first_air_date.lte", "with_original_language", "with_origin_country"]) {
    if (params.has(key)) tvParams.set(key, params.get(key));
  }
  const tvUrl = `${API_BASE}/tmdb/discover/tv?${tvParams.toString()}`;
  const imdbParams = poolMode === "no-keyword" ? null : buildImdbSearchParams("", filters);
  const tvPromise = fetch(tvUrl, { signal, credentials: "include", headers: currentSearchHeaders() }).catch(error => { if (signal?.aborted) throw error; console.warn("TMDB TV discover supplement:", error.message); return null; });
  const imdbPromise = imdbParams ? fetch(`${API_BASE}/imdb/search/title?${imdbParams}`, { signal, credentials: "include", headers: currentSearchHeaders() }).catch(error => { if (signal?.aborted) throw error; console.warn("IMDb advanced title search supplement:", error.message); return null; }) : Promise.resolve(null);
  const res = await fetch(url, { signal, credentials: "include", headers: currentSearchHeaders() });
  if (!res.ok) throw new Error(`TMDB discover hatası: ${res.status}`);
  const data = await res.json();
  const filmResults = [...(data.results || [])];
  for (const movie of filmResults) { try { onProvisional?.(movie); } catch {} }
  const tvRes = await tvPromise;
  let tvResults = [];
  if (tvRes?.ok) {
    try { const tvData = await tvRes.json(); tvResults = (tvData.results || []).map(item => ({ ...item, tmdb_id: item.id, id: `tv:${item.id}`, media_type: "tv", title: item.name || item.original_name || "", original_title: item.original_name || item.name || "", release_date: item.first_air_date || "" })); }
    catch (error) { console.warn("TMDB TV discover JSON:", error.message); }
  } else if (tvRes) console.warn("TMDB TV discover supplement HTTP:", tvRes.status);
  for (const movie of tvResults) { try { onProvisional?.(movie); } catch {} }
  let merged = [...filmResults, ...tvResults];
  try { merged = await resolveImdbSearchSupplement(imdbPromise, null, merged, signal, onProvisional); }
  catch (error) { if (signal?.aborted) throw error; console.warn("IMDb advanced title search supplement:", error.message); }
  return { results: merged, totalPages: Math.max(Number(data.total_pages || 1), 1), imdbSupplementCount: merged.filter(item => item._imdb_search_source).length, tvSupplementCount: tvResults.length };
}

async function fetchBothPools({ query, filters, page, signal, keySlot = null, onProvisional = null }) {
  if (query) {
    const r = await fetchMoviesPage({ query, filters, page, signal, onProvisional });
    return { results: r.results, totalPages: r.totalPages, poolStats: null };
  }
  const tax = window.UserUI && window.UserUI.taxonomy;
  const keywordMap = tax && tax._keywordMap;
  let hasKeywords = false;
  if (keywordMap) {
    for (const field of ["subgenres", "tropes", "themes"]) {
      const inc = filters[field]?.include || [];
      for (const item of inc) {
        if (Array.isArray(keywordMap[item.id]) && keywordMap[item.id].length) { hasKeywords = true; break; }
      }
      if (hasKeywords) break;
    }
  }
  if (!hasKeywords) {
    const r = await fetchMoviesPage({ query, filters, page, signal, poolMode: "auto", keySlot, onProvisional });
    return { results: r.results, totalPages: r.totalPages, poolStats: null };
  }
  let poolA = { results: [], totalPages: 1 };
  let poolB = { results: [], totalPages: 1 };
  try {
    const results = await Promise.allSettled([
      fetchMoviesPage({ query, filters, page, signal, poolMode: "keyword", keySlot, onProvisional }),
      fetchMoviesPage({ query, filters, page, signal, poolMode: "no-keyword", keySlot, onProvisional })
    ]);
    if (results[0].status === "fulfilled") poolA = results[0].value;
    if (results[1].status === "fulfilled") poolB = results[1].value;
    // İki TMDB havuzu da başarısızsa bunu boş sonuç gibi göstermeyin.
    if (results.every(r => r.status === "rejected")) {
      throw results[0].reason || results[1].reason || new Error("TMDB havuz istekleri başarısız oldu.");
    }
  } catch (e) {
    console.error("[fetchBothPools] TMDB havuz hatası:", e);
    throw e;
  }
  const byId = new Map();
  for (const m of poolA.results) byId.set(String(m.id), { ...m, _pool: "A" });
  for (const m of poolB.results) if (!byId.has(String(m.id))) byId.set(String(m.id), { ...m, _pool: "B" });
  return {
    results: [...byId.values()],
    totalPages: Math.max(poolA.totalPages || 1, poolB.totalPages || 1),
    poolStats: { a: poolA.results.length, b: poolB.results.length }
  };
}

async function fetchFourSortPages({ filters, signal, onProvisional = null }) {
  const active = SORT_STRATEGIES.map((sortBy, keySlot) => ({ sortBy, keySlot }))
    .filter(({ keySlot }) => !searchState.sortExhausted?.[keySlot]);
  if (!active.length) return { results: [], totalPages: 1, poolStats: null, pagesFetched: 0 };
  const settled = await Promise.allSettled(active.map(({ sortBy, keySlot }) => fetchBothPools({
    query: "", filters: { ...filters, __sortBy: sortBy }, page: searchState.sortPages[keySlot] || 1,
    signal, keySlot, onProvisional
  })));
  if (signal?.aborted || settled.some(result => result.status === "rejected" && result.reason?.name === "AbortError")) {
    throw new DOMException("İşlem iptal edildi", "AbortError");
  }
  const successful = [];
  const sortErrors = [];
  settled.forEach((result, index) => {
    if (result.status === "fulfilled") successful.push({ ...active[index], pageData: result.value });
    else {
      const { sortBy, keySlot } = active[index];
      searchState.sortExhausted[keySlot] = true;
      sortErrors.push({ sortBy, keySlot, error: String(result.reason?.message || result.reason || "TMDB isteği başarısız").slice(0, 220) });
    }
  });
  if (!successful.length && sortErrors.length) {
    const error = new Error(`TMDB dört sıralama isteği de başarısız: ${sortErrors.map(item => `anahtar ${item.keySlot + 1} (${item.sortBy})`).join(", ")}`);
    error.sortErrors = sortErrors;
    throw error;
  }
  const byId = new Map();
  let poolA = 0, poolB = 0;
  successful.forEach(({ sortBy, keySlot, pageData }) => {
    const requestedPage = searchState.sortPages[keySlot] || 1;
    const maxPages = Math.min(Math.max(1, Number(pageData.totalPages) || 1), MAX_PAGE);
    searchState.sortTotalPages[keySlot] = maxPages;
    searchState.sortPages[keySlot] = requestedPage + 1;
    if (requestedPage >= maxPages || !(pageData.results || []).length) searchState.sortExhausted[keySlot] = true;
    poolA += Number(pageData.poolStats?.a || 0); poolB += Number(pageData.poolStats?.b || 0);
    for (const movie of pageData.results || []) {
      const id = String(movie.id ?? movie.tmdb_id ?? "");
      if (!id) continue;
      if (!byId.has(id)) byId.set(id, { ...movie, _discoverSort: sortBy, _discoverKeySlot: keySlot });
    }
  });
  return { results: [...byId.values()], totalPages: Math.max(1, ...successful.map(x => Number(x.pageData.totalPages) || 1)), poolStats: poolA || poolB ? { a: poolA, b: poolB } : null, pagesFetched: successful.length, sortErrors };
}

async function searchGlobalMovies(filters, limit, signal, query, offset = 0, containsMode = false, useGlobalArchive = true) {
  const controller = new AbortController();
  let abortCause = "";
  // Önceki zaman aşımı süresi korunur: setTimeout(() => controller.abort(), 15000)
  const timeout = setTimeout(() => { abortCause = "15 saniyelik katalog zaman aşımı"; controller.abort(); }, 15000);
  const abortFromCaller = () => { abortCause = "arama oturumu/üst sinyal iptali"; controller.abort(); };
  if (signal?.aborted) { abortCause = "istek başlamadan önce üst sinyal iptal edilmiş"; controller.abort(); }
  else signal?.addEventListener("abort", abortFromCaller, { once: true });
  try {
    const res = await fetch(`${API_BASE}/user/global-search`, { method: "POST", credentials: "include", headers: currentSearchHeaders({ "Content-Type": "application/json" }), body: JSON.stringify({ filters, limit, query: query || "", offset: Math.max(0, Number(offset) || 0), containsMode: containsMode === true, useGlobalArchive: useGlobalArchive !== false }), signal: controller.signal });
    if (!res.ok) throw new Error(`Küresel arşiv HTTP ${res.status}`);
    const data = await res.json();
    if (!data || !Array.isArray(data.movies)) throw new Error("Küresel arşiv yanıtı beklenen biçimde değil.");
    return data;
  } catch (error) {
    if (abortCause) { try { error.searchAbortCause = abortCause; } catch {} }
    throw error;
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener("abort", abortFromCaller);
  }
}
async function searchCsvCache(filters, limit, signal, query) {
  try {
    const res = await fetch(`${API_BASE}/user/csv-search`, { method: "POST", credentials: "include", headers: currentSearchHeaders({ "Content-Type": "application/json" }), body: JSON.stringify({ filters, limit, query: query || "" }), signal });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.movies) ? data.movies : [];
  } catch { return []; }
}
function ensureProgressBox() {
  const listEl = document.getElementById("resultsList"); const moreWrap = document.getElementById("moreWrap"); if (!listEl) return null;
  let box = document.getElementById("progressBox"); if (box) return box;
  const wrapper = document.createElement("div"); wrapper.innerHTML = `<div class="progress" id="progressBox"><div class="progress-bar"><div class="progress-fill" id="progressFill" style="width:0%"></div></div><div class="progress-text" id="progressText" aria-live="polite">Hazırlanıyor...</div></div>`;
  box = wrapper.firstElementChild;
  if (listEl.parentNode) { if (moreWrap && moreWrap.parentNode === listEl.parentNode) listEl.parentNode.insertBefore(box, moreWrap); else listEl.parentNode.insertBefore(box, listEl.nextSibling); }
  return box;
}
async function ensureUserReady() { if (!window.UserUI) { for (let i = 0; i < 50 && !window.UserUI; i++) await new Promise(r => setTimeout(r, 100)); } if (!window.UserUI || typeof window.UserUI.getCurrentUser !== "function") return null; let me = window.UserUI.getCurrentUser(); if (!me) { try { me = await window.UserUI.refreshMe(); } catch {} } return me; }

function scrollSearchPageToBottom() {
  const scroll = () => {
    const target = document.getElementById("results") || document.getElementById("resultsList") || document.getElementById("progressBox");
    if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(() => { scroll(); setTimeout(scroll, 350); });
  else scroll();
}

async function performSearch() {
  const me = await ensureUserReady();
  if (!window.UserUI || typeof window.UserUI.getCurrentUser !== "function") { alert("Giriş sistemi yüklenemedi.\n\nSayfayı Ctrl+Shift+R ile yenileyin."); return; }
  if (!me) { if (window.UserUI.showLoginModal) { alert("Arama yapmak için giriş yapmalısınız."); window.UserUI.showLoginModal(); } return; }
  const container = document.getElementById("results"); const query = document.getElementById("searchQuery")?.value.trim() || ""; if (!container) return;
  await loadSavedSearches();
  const filters = collectFilters();
  searchState.searchId = (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function")
    ? crypto.randomUUID()
    : `search-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
  window.__DISFILM_SEARCH_ID = searchState.searchId;
  const aiInstructionEl = document.getElementById("aiInstruction");
  const aiInstruction = String(aiInstructionEl?.value || "").trim().slice(0, 500);
  if (aiInstructionEl && aiInstructionEl.value !== aiInstruction) aiInstructionEl.value = aiInstruction;
  searchState.aiInstruction = aiInstruction;
  const aiEnabled = document.getElementById("useAI")?.checked === true;
  const priorityEnabled = document.getElementById("useAIPriority")?.checked === true;
  if (priorityEnabled && !aiEnabled) { alert("Öncelikli arama için Yapay zeka seçeneğini etkinleştirin."); return; }
  if (aiInstruction && !aiEnabled) {
    alert("Yapay zekaya özel talimatın uygulanması için 'Yapay zekayı kullan' seçeneğini etkinleştirin.");
    return;
  }
  let accountExcluded = { imdbs: [], tmdbIds: [] };
  let accountExcludedError = null;
  if (typeof fetchAccountExcludedImdbs === "function") {
    try {
      const r = await fetchAccountExcludedImdbs();
      if (r && r.__error) accountExcludedError = r.__error;
      else accountExcluded = r || accountExcluded;
    } catch (e) { accountExcludedError = String(e.message || e); }
  }
  filters.__accountExcludedImdbs = accountExcluded.imdbs || [];
  filters.__accountExcludedTmdbIds = accountExcluded.tmdbIds || [];
  filters.__accountExcludedMovies = accountExcluded.movies || [];
  const hasQuery = query.length > 0;
  const hasFilters = Object.keys(filters).some(k => {
    if (k.startsWith("__")) return false;
    const v = filters[k];
    if (v == null) return false;
    if (typeof v === "object") return true;
    if (typeof v === "boolean") return k === "adult" || v;
    if (typeof v === "number") return v > 0 && v !== 10;
    return false;
  });
  if (!hasQuery && !hasFilters && !aiInstruction) { container.innerHTML = `<p class="error">Film adı, filtre veya yapay zekaya özel talimat girin.</p>`; return; }
  searchAbort?.abort(); searchAbort = new AbortController(); const signal = searchAbort.signal;
  searchState.query = query; searchState.page = 1; searchState.totalPages = 1; searchState.sortIndex = 0; resetDiscoverSortPages(); searchState.cycles = 0; searchState.expandLevel = 0;
  searchState.useGlobalArchive = document.getElementById("useGlobalArchive")?.checked !== false;
  searchState.useAIPriority = priorityEnabled; searchState.showRejectedCandidates = false; searchState.rejectedMovies = []; searchState.priorityFeedback = []; searchState.excludedImdbIds = new Set(); searchState.prioritySeenIds = new Set(); searchState.prioritySeenTitles = new Set();
  searchState.filters = filters; searchState.lastMovies = []; searchState.processedIds = new Set(); searchState.queue = []; searchState.poolStats = null; searchState.globalOffset = 0; searchState.globalExhausted = false; searchState.globalContainsMode = false;
  initSearchDiagnostics(filters, query);
  window.__sourceErrors = [];
  const warnHtml = accountExcludedError
    ? `<div class="list-note" style="background:rgba(248,113,113,0.15);color:#f87171;margin-bottom:8px;">Hesap listeleri (izlenmiş/izlenecek/izlenmeyecek) alınamadı; bu filtreler uygulanmadı. Hata: ${esc(accountExcludedError)}</div>`
    : "";
  container.innerHTML = warnHtml + `<div class="list-note" style="background:rgba(96,165,250,0.1);color:#60a5fa;">Aktif filtreler: ${esc(describeActiveFilters(filters))}</div><div id="transparencyBox" class="list-note" style="background:rgba(96,165,250,0.08);"></div><div id="searchPendingNotice" class="list-note" role="status">Arama henüz tamamlanmadı, sonuçlar yükleniyor...</div><div id="resultsList"></div><div id="rejectedResultsList"></div><div class="progress" id="progressBox"><div class="progress-bar"><div class="progress-fill" id="progressFill" style="width:0%"></div></div><div class="progress-text" id="progressText" aria-live="polite">Hazırlanıyor...</div></div><div id="searchDiagnosticsPanel" class="list-note" style="background:rgba(96,165,250,0.06);border:1px solid rgba(96,165,250,.25);margin-top:8px;"></div><div id="excludedImdbCopy"></div><div id="moreWrap" style="text-align:center;margin-top:12px;"></div>`;
  showSearchRunningControl();
  // Teşhis panelini rapor sayaçlarından bağımsız olarak hemen oluştur.
  renderRejectedToggle(true);
  renderSearchDiagnosticsPanel();
  // Sonuç alanı DOM'a eklendikten sonra sayfanın gerçek en altına kaydır.
  scrollSearchPageToBottom();
  try {
    await loadNextPage(signal);
  } catch (e) {
    if (e.name === "AbortError") return;
    throw e;
  }
}

function sortSearchResultsFinal(movies, strategy) {
  if (!Array.isArray(movies) || movies.length < 2) return;
  const field = strategy === "popularity.desc" ? "popularity"
    : strategy === "primary_release_date.desc" ? "release_date"
    : strategy === "revenue.desc" ? "revenue"
    : strategy === "vote_count.desc" ? "vote_count"
    : strategy === "imdb_rating.desc" ? "imdbRating"
    : strategy === "imdb_votes.desc" ? "imdbVotes"
    : strategy === "metascore.desc" ? "metascore"
    : strategy === "user_score.desc" ? "user_score"
    : strategy === "letterboxd.desc" ? "letterboxd"
    : strategy === "trakt.desc" ? "trakt"
    : strategy === "roger_ebert.desc" ? "rogerebert"
    : strategy === "year.desc" ? "year" : "vote_average";
  const numeric = movie => {
    if (field === "user_score") return Number(movie?.mdblist?.ratings?.metacritic_user_score?.value) || 0;
    if (["letterboxd","trakt","rogerebert"].includes(field)) return Number(movie?.mdblist?.ratings?.[field]?.value) || 0;
    if (field === "metascore") return Number(movie?.metascore ?? movie?.omdb_ratings?.metacritic_metascore ?? movie?.mdblist?.ratings?.metacritic_metascore?.value) || 0;
    return Number(String(movie?.[field] ?? "").replace(/,/g, "")) || 0;
  };
  movies.sort((a, b) => {
    const av = field === "release_date" ? Date.parse(a?.release_date || "") || 0 : field === "year" ? Number(String(a?.release_date || a?.year || "").slice(0,4)) || 0 : numeric(a);
    const bv = field === "release_date" ? Date.parse(b?.release_date || "") || 0 : field === "year" ? Number(String(b?.release_date || b?.year || "").slice(0,4)) || 0 : numeric(b);
    if (bv !== av) return bv - av;
    return String(a?.original_title || a?.title || "").localeCompare(String(b?.original_title || b?.title || ""));
  });
}

function renderRejectedCandidateCards() {
  const host = document.getElementById("rejectedResultsList");
  if (!host) return;
  host.innerHTML = "";
  applyRejectedVisibilityState();
  if (!searchState.showRejectedCandidates) return;
  const diagnosticRejected = (searchState.searchDiagnostics?.candidates || []).filter(item => ["local_prefilter_rejected", "filter_rejected"].includes(item.status)).map(item => ({
    id: Number(item.tmdbId), tmdb_id: item.tmdbId, imdb_id: item.imdbId || "", original_title: item.title || "", title: item.title || "",
    release_date: item.year ? `${item.year}-01-01` : null, vote_average: item.rating ?? null, runtime: item.runtime ?? null,
    genres: Array.isArray(item.genres) ? item.genres : [], _filter_mismatch_message: "Bu film, arama tercihlerinizle eşleşmedi.",
    _rejection_reason: item.reason || (item.filterReasons || []).join("; ")
  })).filter(item => Number.isSafeInteger(item.id) && item.id > 0);
  const mergedRejected = new Map();
  for (const movie of [...(searchState.rejectedMovies || []), ...diagnosticRejected]) {
    const id = Number(movie.tmdb_id ?? movie.id ?? movie.tmdbId);
    if (Number.isSafeInteger(id) && id > 0) mergedRejected.set(String(id), { ...mergedRejected.get(String(id)), ...movie, id, _filter_mismatch_message: "Bu film, arama tercihlerinizle eşleşmedi." });
  }
  const rejectedMovies = [...mergedRejected.values()];
  if (!rejectedMovies.length) return;
  const section = document.createElement("section");
  section.className = "rejected-candidate-results";
  section.innerHTML = `<h3>Filtrelerden elenen adaylar (${rejectedMovies.length})</h3><p class="list-note">Bu filmler seçtiğiniz filtrelerin tamamını karşılamadı; normal film kartı biçiminde ayrıca gösteriliyor.</p><div class="rejected-candidate-cards"></div>`;
  const cards = section.querySelector(".rejected-candidate-cards");
  for (const movie of rejectedMovies) {
    const tmdbId = Number(movie.tmdb_id ?? movie.id ?? movie.tmdbId);
    if (!Number.isFinite(tmdbId) || tmdbId <= 0) continue;
    const canonicalMovie = { ...movie, id: tmdbId };
    const holder = document.createElement("div");
    holder.innerHTML = renderFilmCard(canonicalMovie, searchState.filters || {});
    const card = holder.firstElementChild;
    if (!card) continue;
    card.dataset.rejectedCandidate = "true";
    cards.appendChild(card);
    ARTICLE_MOVIE.set(card, canonicalMovie);
    if (window.UserUI?.decorateCard) { try { window.UserUI.decorateCard(card, canonicalMovie); } catch {} }
  }
  if (cards.children.length) host.appendChild(section);
}

async function loadNextPage(signal) {
  const listEl = document.getElementById("resultsList"); const moreWrap = document.getElementById("moreWrap"); if (!listEl) return;
  listEl.querySelectorAll(".list-note").forEach(note => note.remove());
  const initialResultsCount = searchState.lastMovies.length; const targetNewFilms = SEARCH_AUTO_STOP_MATCHES;
  const searchTurnStartedAt = Date.now();
  let resultsReleased = initialResultsCount > 0;
  let displayTimer = null;
  let displayTimerDue = null;
  const releaseSearchResults = () => {
    if (resultsReleased) return;
    resultsReleased = true;
    listEl.classList.remove("results-pending-release");
    renderCurrent();
  };
  const scheduleSearchResultDisplay = () => {
    if (resultsReleased) return;
    const delay = searchResultDisplayDelayMs(searchState.lastMovies.length);
    if (delay === 0) { if (displayTimer) clearTimeout(displayTimer); displayTimer = null; displayTimerDue = null; releaseSearchResults(); return; }
    if (delay >= SEARCH_AUTO_STOP_MS) return;
    const due = searchTurnStartedAt + delay;
    if (displayTimerDue === due) return;
    if (displayTimer) clearTimeout(displayTimer);
    displayTimerDue = due;
    const remaining = Math.max(0, due - Date.now());
    displayTimer = setTimeout(() => {
      displayTimer = null; displayTimerDue = null;
      if (Date.now() >= searchTurnStartedAt + searchResultDisplayDelayMs(searchState.lastMovies.length) && searchResultDisplayDelayMs(searchState.lastMovies.length) < SEARCH_AUTO_STOP_MS) releaseSearchResults();
      else scheduleSearchResultDisplay();
    }, remaining);
  };
  const waitForResultDisplayOrStop = () => {
    if (resultsReleased) return Promise.resolve();
    const delay = searchResultDisplayDelayMs(searchState.lastMovies.length);
    if (delay === 0) { releaseSearchResults(); return Promise.resolve(); }
    const due = searchTurnStartedAt + delay;
    const waitMs = Math.max(0, due - Date.now());
    return new Promise((resolve, reject) => {
      const timer = delay >= SEARCH_AUTO_STOP_MS ? null : setTimeout(() => { cleanup(); releaseSearchResults(); resolve(); }, waitMs);
      const onAbort = () => { if (timer) clearTimeout(timer); cleanup(); reject(new DOMException("İşlem iptal edildi", "AbortError")); };
      const cleanup = () => signal?.removeEventListener("abort", onAbort);
      if (signal?.aborted) { onAbort(); return; }
      signal?.addEventListener("abort", onAbort, { once: true });
    });
  };
  if (resultsReleased) listEl.classList.remove("results-pending-release");
  else listEl.classList.add("results-pending-release");
  scheduleSearchResultDisplay();
  searchState.autoStopReason = null;
  let autoStopReason = null;
  let autoStopTimer = setTimeout(() => {
    autoStopReason = "time_limit";
    searchState.autoStopReason = autoStopReason;
    if (searchAbort?.signal === signal && !signal?.aborted) searchAbort.abort();
  }, SEARCH_AUTO_STOP_MS);
  if (searchState.searchDiagnostics) {
    const d = searchState.searchDiagnostics;
    d.loadCalls = (d.loadCalls || 0) + 1;
    d.currentTurn = d.loadCalls;
  }
  const box = ensureProgressBox();
  const setProgress = (percent, text) => { const fill = document.getElementById("progressFill"); const txt = document.getElementById("progressText"); if (fill) fill.style.width = `${Math.min(100, Math.max(0, percent))}%`; if (txt) txt.textContent = text; };
  const stats = { pagesScanned: 0, candidatesSeen: 0, candidatesPassed: 0, poolA: 0, poolB: 0, aiEvaluated: 0, researchSubmitted: 0, researchRejected: 0 };
  let researchText = "";
  let pendingBatch = [];
  let globalSearchPromise = null;
  let tmdbSearchPromise = null;
  let tmdbPrefetchedPageConsumed = false;
  const updateProgress = () => {
    const foundNow = searchState.lastMovies.length - initialResultsCount;
    const scanPercent = Math.min(10, (stats.pagesScanned / Math.max(1, targetNewFilms)) * 10);
    const foundPercent = Math.min(80, (foundNow / 8) * 80);
    const percent = Math.min(95, Math.max(scanPercent, foundPercent));
    const parts = [`Bulunan: ${searchState.lastMovies.length}`];
    if (stats.pagesScanned > 0) parts.push(`${stats.pagesScanned} sayfa`);
    if (stats.poolA > 0 || stats.poolB > 0) parts.push(`Havuz A:${stats.poolA} B:${stats.poolB}`);
    if (stats.candidatesSeen > 0) parts.push(`${stats.candidatesSeen} aday`);
    if (stats.candidatesPassed > 0) parts.push(`${stats.candidatesPassed} filtre geçti`);
    if (researchText) parts.push(researchText);
    setProgress(percent, parts.join(" — "));
    updateTransparencyStats({ ...stats, matched: searchState.lastMovies.length, noMatch: false });
    scheduleSearchResultDisplay();
  };
  if (box) updateProgress();
  const validImdbId = value => /^tt\d{5,12}$/i.test(String(value || "").trim());
  const hasTmdbIdentity = movie => /^\d{1,12}$/.test(String(movie?.tmdb_id ?? movie?.id ?? "").trim());
  const normalizeIdentityTitle = value => String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("en").replace(/[^a-z0-9]+/g, " ").trim();
  const findCardForIdentity = movie => {
    const rawId = String(movie?.id ?? "").trim();
    const tmdbId = String(movie?.tmdb_id ?? movie?.id ?? "").trim();
    const imdbId = String(movie?.imdb_id || movie?.imdbID || movie?.imdbId || "").trim();
    const cards = [...listEl.querySelectorAll(".film-card")];
    const byId = cards.find(card =>
      (rawId && String(card.dataset.movieId || "") === rawId) ||
      (tmdbId && String(card.dataset.movieId || "") === tmdbId) ||
      (validImdbId(imdbId) && String(card.dataset.imdbId || "").toLowerCase() === imdbId.toLowerCase())
    );
    if (byId) return byId;
    const title = normalizeIdentityTitle(movie?.original_title || movie?.title || movie?.name);
    const year = Number(movie?.year || String(movie?.release_date || "").slice(0, 4)) || null;
    if (!title) return null;
    return cards.find(card => {
      const existing = ARTICLE_MOVIE.get(card) || {};
      const existingTitle = normalizeIdentityTitle(existing.original_title || existing.title || existing.name);
      const existingYear = Number(existing.year || String(existing.release_date || "").slice(0, 4)) || null;
      return existingTitle === title && (!year || !existingYear || year === existingYear);
    }) || null;
  };
  const identityStatusFor = (movie, final = false) => {
    const hasTmdb = hasTmdbIdentity(movie);
    const hasImdb = validImdbId(movie?.imdb_id || movie?.imdbID || movie?.imdbId);
    if (hasTmdb && hasImdb) return "matched";
    if (!final) return hasTmdb ? "IMDb kimliği eşleştiriliyor…" : hasImdb ? "TMDB kimliği eşleştiriliyor…" : "";
    return hasTmdb ? "IMDb kimliği eşleşmedi; TMDB kimliğiyle listelendi." : hasImdb ? "TMDB kimliği eşleşmedi; IMDb kimliğiyle listelendi." : "Film kimliği eşleştirilemedi.";
  };
  const renderProvisional = (movie, final = false) => {
    if (!movie) return null;
    if (isAccountExcluded(movie) || verifyWatched(movie).verified) {
      const excludedCard = findCardForIdentity(movie);
      if (excludedCard?.dataset.provisional === "1") excludedCard.remove();
      return null;
    }
    if (!hasTmdbIdentity(movie) && !validImdbId(movie.imdb_id || movie.imdbID || movie.imdbId)) return null;
    const displayId = movie.id ?? movie.tmdb_id ?? movie.imdb_id ?? movie.imdbID;
    const title = movie.original_title || movie.title || movie.name || movie.original_name || "Kimliği belirlenen yapım";
    if (!displayId) return null;
    const existing = findCardForIdentity(movie);
    const existingMovie = existing ? (ARTICLE_MOVIE.get(existing) || {}) : {};
    const existingId = existingMovie.id ?? existing?.dataset.movieId;
    const incomingTmdbId = movie.tmdb_id ?? (/^\d{1,12}$/.test(String(movie.id || "")) ? movie.id : null);
    const existingTmdbId = existingMovie.tmdb_id ?? (/^\d{1,12}$/.test(String(existingId || "")) ? existingId : null);
    const preferredId = String(existingId || "").startsWith("tv:") ? existingId : String(movie.id || "").startsWith("tv:") ? movie.id : (incomingTmdbId || existingTmdbId || existingId || displayId);
    const mergedMovie = { ...existingMovie, ...movie, id: preferredId, tmdb_id: incomingTmdbId || existingTmdbId || undefined,
      imdb_id: movie.imdb_id || movie.imdbID || movie.imdbId || existingMovie.imdb_id || existingMovie.imdbID,
      original_title: movie.original_title || existingMovie.original_title || title,
      title: movie.title || existingMovie.title || title };
    const prepared = { ...mergedMovie, _identity_match_status: movie._identity_match_status || identityStatusFor(mergedMovie, final) };
    if (existing && existing.dataset.provisional !== "1") {
      ARTICLE_MOVIE.set(existing, { ...ARTICLE_MOVIE.get(existing), ...prepared });
      return existing;
    }
    const holder = document.createElement("div");
    holder.innerHTML = renderFilmCard(prepared, searchState.filters);
    const card = holder.firstElementChild;
    if (!card) return null;
    card.dataset.provisional = "1";
    if (existing) existing.replaceWith(card); else listEl.appendChild(card);
    ARTICLE_MOVIE.set(card, prepared);
    if (window.UserUI?.decorateCard) { try { window.UserUI.decorateCard(card, prepared); } catch {} }
    return card;
  };
  const removeProvisional = movie => {
    const card = findCardForIdentity(movie);
    if (card?.dataset.provisional === "1") card.remove();
  };
  const markProvisionalUnmatched = movie => renderProvisional(movie, true);
  const renderCurrent = () => {
    if (!searchState.lastMovies.length) return;
    const existing = new Set([...listEl.querySelectorAll(".film-card")].map(card => String(card.dataset.movieId)));
    for (const movie of searchState.lastMovies) {
      const id = String(movie.id);
      const currentCard = findCardForIdentity(movie);
      if (currentCard?.dataset.provisional === "1") {
        const holder = document.createElement("div");
        holder.innerHTML = renderFilmCard({ ...movie, _identity_match_status: identityStatusFor(movie, true) }, searchState.filters);
        const card = holder.firstElementChild;
        if (card) {
          currentCard.replaceWith(card);
          ARTICLE_MOVIE.set(card, movie);
          if (window.UserUI?.decorateCard) { try { window.UserUI.decorateCard(card, movie); } catch {} }
        }
        existing.add(id);
        continue;
      }
      if (currentCard) { ARTICLE_MOVIE.set(currentCard, movie); continue; }
      if (existing.has(id)) continue;
      const holder = document.createElement("div");
      holder.innerHTML = renderFilmCard({ ...movie, _identity_match_status: identityStatusFor(movie, true) }, searchState.filters);
      const card = holder.firstElementChild;
      if (!card) continue;
      listEl.appendChild(card);
      existing.add(id);
      ARTICLE_MOVIE.set(card, movie);
      if (window.UserUI?.decorateCard) { try { window.UserUI.decorateCard(card, movie); } catch {} }
    }
  };
  const isQuery = !!searchState.query;
  const accImdbSet = new Set((searchState.filters.__accountExcludedImdbs || []).map(x => String(x).replace(/^tt/, "")));
  const accTmdbSet = new Set((searchState.filters.__accountExcludedTmdbIds || []).map(x => String(x)));
  const isAccountExcluded = (m) => { const imdb = String(m.imdb_id || m.imdbID || "").replace(/^tt/, ""); if (imdb && accImdbSet.has(imdb)) return true; if (m.id != null && accTmdbSet.has(String(m.id))) return true; return false; };
  const matchesKnownAdultChoice = (movie) => {
    if (searchState.filters?.adult == null) return true;
    const raw = movie?.adult;
    const actual = typeof raw === "boolean" ? raw : typeof raw === "number" && (raw === 0 || raw === 1) ? raw === 1 : typeof raw === "string" ? ({ true: true, false: false, "1": true, "0": false, yes: true, no: false }[raw.trim().toLowerCase()] ?? null) : null;
    return actual == null || actual === (searchState.filters.adult === true);
  };
  try {
    while (true) {
      if (signal?.aborted) throw new DOMException("İşlem iptal edildi", "AbortError");
      const candidateBatchTarget = SEARCH_AUTO_STOP_MATCHES;
      let batch = searchState.queue.slice(0, candidateBatchTarget); searchState.queue = searchState.queue.slice(candidateBatchTarget);
      const queuedAdultMatches = batch.filter(matchesKnownAdultChoice);
      for (const movie of batch) if (!matchesKnownAdultChoice(movie)) removeProvisional(movie);
      batch = queuedAdultMatches;
      pendingBatch = batch;
      let globalCatalogProvidedCandidates = searchState.useAIPriority && batch.length > 0;
      if (searchState.useAIPriority && !batch.length) {
        researchText = `Yapay zekâ yeni adaylar belirliyor (grup sınırı ${candidateBatchTarget})...`; updateProgress();
        const priorityResponse = await fetch(`${API_BASE}/ai-priority-candidates`, {
          method: "POST", credentials: "include", headers: currentSearchHeaders({ "Content-Type": "application/json" }),
          body: JSON.stringify({ filters: searchState.filters, query: searchState.query || "", aiInstruction: searchState.aiInstruction, excludeIds: [...searchState.prioritySeenIds], excludeTitles: [...searchState.prioritySeenTitles], candidateFeedback: (searchState.priorityFeedback || []).slice(-40), __requestBudgetMs: 45000, limit: candidateBatchTarget }), signal
        });
        if (!priorityResponse.ok) { const detail = await priorityResponse.json().catch(() => ({})); throw new Error(detail.error || `Öncelikli AI aday isteği başarısız: HTTP ${priorityResponse.status}`); }
        const priorityData = await priorityResponse.json();
        const aiCandidates = Array.isArray(priorityData.movies) ? priorityData.movies : [];
        const previouslySeenTitles = new Set(searchState.prioritySeenTitles);
        for (const suggestedTitle of Array.isArray(priorityData.suggestedTitles) ? priorityData.suggestedTitles : []) {
          const key = String(suggestedTitle || "").trim().toLowerCase(); if (key) searchState.prioritySeenTitles.add(key);
        }
        for (const candidate of aiCandidates) {
          const id = String(candidate.id || ""); const titleKey = String(candidate._ai_priority_title || candidate.original_title || candidate.title || "").trim().toLowerCase();
          if (!id || searchState.processedIds.has(id) || searchState.prioritySeenIds.has(id) || (titleKey && previouslySeenTitles.has(titleKey))) continue;
          searchState.processedIds.add(id); searchState.prioritySeenIds.add(id); if (titleKey) searchState.prioritySeenTitles.add(titleKey);
          if (!matchesKnownAdultChoice(candidate)) {
            if (searchState.searchDiagnostics) trackSearchCandidate(candidate, "Yapay zekâ öncelikli aday", "locally_excluded", { reason: "Yetişkin Var/Yok filtresiyle eşleşmedi (TMDB adult alanı)." });
            continue;
          }
          candidate._ai_priority_candidate = true;
          renderProvisional(candidate, false);
          if (searchState.searchDiagnostics) trackSearchCandidate(candidate, "Yapay zekâ öncelikli aday", "queued", { reason: "Sabit kaynak taramasından önce yapay zekâ tarafından önerildi; sabit filtrelerde doğrulanacak." });
          batch.push(candidate);
        }
        pendingBatch = batch;
        if (searchState.searchDiagnostics) recordSearchDiagnostic(`Öncelikli AI: ${aiCandidates.length} aday kimliğe çözüldü, ${batch.length} yeni aday araştırmaya alındı`);
        if (!batch.length) { researchText = "Yapay zekâ yeni ve doğrulanabilir aday bulamadı."; updateProgress(); break; }
        globalCatalogProvidedCandidates = true;
        researchText = `${batch.length} yapay zekâ adayı sabit filtrelerde doğrulanıyor...`; updateProgress();
      }
      if (!searchState.useGlobalArchive) searchState.globalExhausted = true;
      if (!searchState.useAIPriority && searchState.useGlobalArchive && batch.length < candidateBatchTarget && !searchState.globalExhausted) {
        if (searchState.searchDiagnostics) {
          searchState.searchDiagnostics.globalRequests += 1;
          recordSearchDiagnostic(`Küresel arşiv isteği: offset ${searchState.globalOffset}`);
        }
        researchText = `Küresel arşiv taranıyor (kayıt ${searchState.globalOffset + 1} sonrası)...`; updateProgress();
        // Önce salt-okunur Global Catalog sonucunu al; TMDB yalnızca katalog
        // hedef aday sayısını karşılamazsa tamamlayıcı aday kaynağı olarak taranır.
        const globalRequestStartedAt = Date.now();
        globalSearchPromise = searchGlobalMovies(searchState.filters, candidateBatchTarget, signal, searchState.query || "", searchState.globalOffset, searchState.globalContainsMode, searchState.useGlobalArchive)
          .then(data => {
            const movies = Array.isArray(data?.movies) ? data.movies : [];
            const visible = movies.filter(movie => !isAccountExcluded(movie));
            const watchedFiltered = filterWatchedLocally(visible);
            const watchedFilteredSet = new Set(watchedFiltered);
            for (const movie of visible) if (!watchedFilteredSet.has(movie)) removeProvisional(movie);
            for (const movie of watchedFiltered) renderProvisional(movie, false);
            return { data, error: null, durationMs: Date.now() - globalRequestStartedAt };
          })
          .catch(error => ({ data: null, error, durationMs: Date.now() - globalRequestStartedAt }));
        // Start the first TMDB/IMDb/OMDb candidate page at the same time as the
        // read-only global archive query. Do not wait for one source before the other.
        const tmdbRequestStartedAt = Date.now();
        const firstPageRequest = searchState.query
          ? fetchBothPools({ query: searchState.query, filters: searchState.filters, page: searchState.page, signal, onProvisional: movie => { if (!isAccountExcluded(movie) && matchesKnownAdultChoice(movie)) renderProvisional(movie, false); } })
          : fetchFourSortPages({ filters: searchState.filters, signal, onProvisional: movie => { if (!isAccountExcluded(movie) && matchesKnownAdultChoice(movie)) renderProvisional(movie, false); } });
        tmdbSearchPromise = firstPageRequest
          .then(data => ({ data, error: null, durationMs: Date.now() - tmdbRequestStartedAt }))
          .catch(error => ({ data: null, error, durationMs: Date.now() - tmdbRequestStartedAt }));
      }
      if (searchState.filters.scanCacheFirst === true && !searchState.query && searchState.lastMovies.length === initialResultsCount && batch.length === 0) {
        try {
          researchText = "CSV önbelleği kontrol ediliyor..."; updateProgress();
          const csvMovies = await searchCsvCache(searchState.filters, candidateBatchTarget, signal, "");
          for (const cm of csvMovies) { const cid = String(cm.id); if (searchState.processedIds.has(cid)) continue; if (isAccountExcluded(cm)) continue; searchState.processedIds.add(cid); renderProvisional(cm, false); if (batch.length < candidateBatchTarget) batch.push(cm); else searchState.queue.push(cm); }
          if (csvMovies.length) { researchText = `CSV önbelleğinden ${csvMovies.length} film bulundu`; updateProgress(); }
          else { researchText = ""; }
        } catch (e) { console.warn("[csv-search]", e.message); researchText = ""; }
      }
      if (globalSearchPromise) {
        const [tmdbResult, globalResult] = await Promise.all([tmdbSearchPromise || Promise.resolve(null), globalSearchPromise]);
        tmdbSearchPromise = null;
        globalSearchPromise = null;
        if (tmdbResult) {
          tmdbPrefetchedPageConsumed = true;
          if (tmdbResult.error) {
            if (tmdbResult.error?.name === "AbortError" || signal?.aborted) throw tmdbResult.error;
            if (searchState.searchDiagnostics) {
              const errorInfo = { turn: searchState.searchDiagnostics.currentTurn || 1, page: searchState.page, sort: "ilk paralel sayfa", error: String(tmdbResult.error?.message || tmdbResult.error).slice(0, 240) };
              searchState.searchDiagnostics.tmdbErrors.push(errorInfo);
              recordSearchDiagnostic(`TMDB paralel arama hatası: ${errorInfo.error}`);
            }
          } else {
            const pageData = tmdbResult.data || {};
            searchState.totalPages = pageData.totalPages || 1;
            if (pageData.poolStats) { stats.poolA += pageData.poolStats.a; stats.poolB += pageData.poolStats.b; }
            const results = pageData.results || [];
            if (isQuery) searchState.page += 1;
            else searchState.page = Math.max(...(searchState.sortPages || [1]));
            stats.pagesScanned += isQuery ? 1 : Number(pageData.pagesFetched || 0);
            if (searchState.searchDiagnostics) {
              searchState.searchDiagnostics.tmdbPages += isQuery ? 1 : Number(pageData.pagesFetched || 0);
              searchState.searchDiagnostics.poolA += pageData.poolStats?.a || 0;
              searchState.searchDiagnostics.poolB += pageData.poolStats?.b || 0;
            }
            const fresh = results.filter(movie => !searchState.processedIds.has(String(movie.id)));
            const duplicateMovies = results.filter(movie => searchState.processedIds.has(String(movie.id)));
            for (const movie of fresh) searchState.processedIds.add(String(movie.id));
            stats.candidatesSeen += fresh.length;
            const visible = fresh.filter(movie => !isAccountExcluded(movie));
            const filtered = filterWatchedLocally(visible);
            const filteredSet = new Set(filtered);
            for (const movie of visible) if (!filteredSet.has(movie)) removeProvisional(movie);
            for (const movie of filtered) renderProvisional(movie, false);
            if (searchState.searchDiagnostics) {
              const d = searchState.searchDiagnostics;
              d.tmdbCandidates += fresh.length;
              d.accountExcluded += fresh.length - visible.length;
              d.watchedExcluded += Math.max(0, visible.length - filtered.length);
              d.tmdbPassed += filtered.length;
              for (const movie of duplicateMovies) trackSearchCandidate(movie, "TMDB", "duplicate", { reason: "Aynı film daha önce işlendi." });
              const visibleSet = new Set(visible); const filteredSet = new Set(filtered);
              for (const movie of fresh) {
                if (isAccountExcluded(movie)) trackSearchCandidate(movie, "TMDB/IMDb/OMDb", "locally_excluded", { page: searchState.page - 1, reason: "Hesap listesinde mevcut (izlenecek/izlenmeyecek/hesap listesi)." });
                else if (visibleSet.has(movie) && !filteredSet.has(movie)) trackSearchCandidate(movie, "TMDB/IMDb/OMDb", "locally_excluded", { page: searchState.page - 1, reason: "Daha önce izlenmiş olarak işaretli (yerel izlenmiş listesi)." });
                else trackSearchCandidate(movie, "TMDB/IMDb/OMDb", "queued", { page: searchState.page - 1, reason: "Paralel kaynak aramasından alındı; yerel ön elemeden geçti." });
              }
              recordSearchDiagnostic(`Paralel TMDB/IMDb/OMDb: ${results.length} kayıt, ${fresh.length} yeni aday`);
            }
            stats.candidatesPassed += filtered.length;
            batch = batch.concat(filtered);
            pendingBatch = batch;
            updateProgress();
          }
        }
        if (searchState.searchDiagnostics) searchState.searchDiagnostics.globalDurationMs = globalResult.durationMs ?? null;
        if (globalResult.error) {
          // Aynı arama oturumunda başarısız arşiv isteğini tekrar tekrar deneme;
          // mevcut TMDB yedek akışı devam etsin.
          searchState.globalExhausted = true;
          const e = globalResult.error;
          console.warn("[global-search]", e?.message || e);
          if (searchState.searchDiagnostics) {
            searchState.searchDiagnostics.globalError = String(e?.message || e || "Bilinmeyen hata").slice(0, 240);
            const abortCause = e?.searchAbortCause ? `; iptal nedeni=${e.searchAbortCause}` : "";
            recordSearchDiagnostic(`Küresel arşiv hatası (${globalResult.durationMs ?? "?"} ms${abortCause}): ${searchState.searchDiagnostics.globalError}`);
          }
          if (signal?.aborted) throw new DOMException("İşlem iptal edildi", "AbortError");
          researchText = e?.name === "AbortError"
            ? "Küresel arşiv isteği zaman aşımına uğradı; diğer kaynaklarda arama sürüyor."
            : `Küresel arşiv hatası: ${String(e?.message || e).slice(0, 120)}; diğer kaynaklarda arama sürüyor.`;
        } else {
          const pageData = globalResult.data || {};
          const gMovies = pageData.movies || [];
          searchState.globalContainsMode = pageData.containsMode === true;
          if (searchState.searchDiagnostics) {
            const d = searchState.searchDiagnostics;
            d.globalOffset = Number(pageData.offset ?? searchState.globalOffset) || 0;
            d.globalNextOffset = Number(pageData.nextOffset ?? (d.globalOffset + gMovies.length)) || 0;
            d.globalReturned = gMovies.length;
            d.globalReceived += gMovies.length;
            d.globalHasMore = typeof pageData.hasMore === "boolean" ? pageData.hasMore : null;
            d.globalContainsMode = pageData.containsMode === true;
          }
          searchState.globalOffset = Number.isFinite(Number(pageData.nextOffset))
            ? Math.max(searchState.globalOffset, Number(pageData.nextOffset))
            : searchState.globalOffset + gMovies.length;
          if (pageData.hasMore === false || gMovies.length === 0 || (gMovies.length < candidateBatchTarget && pageData.hasMore == null)) {
            searchState.globalExhausted = true;
          }
          const globalBatch = [];
          for (const gm of gMovies) {
            const gid = String(gm.id || gm.global_movie_id || "");
            if (!gid || searchState.processedIds.has(gid)) {
              if (searchState.searchDiagnostics) {
                searchState.searchDiagnostics.globalDuplicates += 1;
                trackSearchCandidate(gm, "Küresel arşiv", "duplicate", { reason: !gid ? "Kayıtta film kimliği yok." : "Aynı film daha önce işlendi." });
              }
              continue;
            }
            searchState.processedIds.add(gid);
            if (isAccountExcluded(gm)) {
              if (searchState.searchDiagnostics) trackSearchCandidate(gm, "Küresel arşiv", "locally_excluded", { reason: "Hesap listesinde mevcut (izlenecek/izlenmeyecek/hesap listesi)." });
              continue;
            }
            if (!matchesKnownAdultChoice(gm)) {
              if (searchState.searchDiagnostics) trackSearchCandidate(gm, "Küresel arşiv", "locally_excluded", { reason: "Yetişkin Var/Yok filtresiyle eşleşmedi (TMDB adult alanı)." });
              continue;
            }
            if (!filterWatchedLocally([gm]).length) {
              if (searchState.searchDiagnostics) trackSearchCandidate(gm, "Küresel arşiv", "locally_excluded", { reason: "Daha önce izlenmiş olarak işaretli (yerel izlenmiş listesi)." });
              continue;
            }
            if (searchState.searchDiagnostics) trackSearchCandidate(gm, "Küresel arşiv", "queued", { reason: "Küresel arşivden alındı; araştırma kuyruğuna eklendi." });
            globalBatch.push(gm);
          }
          for (const movie of globalBatch) renderProvisional(movie, false);
          if (searchState.searchDiagnostics) {
            searchState.searchDiagnostics.globalQueued += globalBatch.length;
            recordSearchDiagnostic(`Küresel arşiv: ${gMovies.length} kayıt geldi, ${globalBatch.length} yeni aday kuyruğa alındı`);
          }
          // Global arşiv adayları önceliklidir; mevcut TMDB adayları kaybolmadan kuyruğa alınır.
          if (globalBatch.length) {
            globalCatalogProvidedCandidates = true;
            batch = globalBatch.concat(batch);
            if (batch.length > candidateBatchTarget) {
              searchState.queue = batch.slice(candidateBatchTarget).concat(searchState.queue);
              batch = batch.slice(0, candidateBatchTarget);
            }
            researchText = `Küresel arşivden ${globalBatch.length} aday bulundu.`;
          } else {
            researchText = "Küresel arşivde eşleşme bulunamadı; diğer kaynaklardaki adaylar işleniyor.";
          }
        }
        updateProgress();
      }
      let exhaustedAllSorts = false;
      // Araştırma servisine tek istekte en fazla 10 aday göndermek için grup doldurulur.
      while (!globalCatalogProvidedCandidates && batch.length < candidateBatchTarget) {
        if (tmdbPrefetchedPageConsumed) { tmdbPrefetchedPageConsumed = false; continue; }
        if (isQuery && searchState.page > Math.min(searchState.totalPages || 1, MAX_PAGE)) { exhaustedAllSorts = true; break; }
        if (!isQuery && allDiscoverSortsExhausted()) { exhaustedAllSorts = true; break; }
        const currentSort = isQuery ? undefined : "four-parallel-desc-strategies";
        try {
          const pageData = isQuery
            ? await fetchBothPools({ query: searchState.query, filters: searchState.filters, page: searchState.page, signal, onProvisional: movie => { if (!isAccountExcluded(movie) && matchesKnownAdultChoice(movie)) renderProvisional(movie, false); } })
            : await fetchFourSortPages({ filters: searchState.filters, signal, onProvisional: movie => { if (!isAccountExcluded(movie) && matchesKnownAdultChoice(movie)) renderProvisional(movie, false); } });
          if (isQuery) { searchState.totalPages = pageData.totalPages || 1; searchState.page += 1; }
          else { searchState.totalPages = Math.max(...(searchState.sortTotalPages || [1])); searchState.page = Math.max(...(searchState.sortPages || [1])); }
          if (pageData.poolStats) { stats.poolA += pageData.poolStats.a; stats.poolB += pageData.poolStats.b; }
          for (const issue of pageData.sortErrors || []) recordSearchDiagnostic(`TMDB sıralaması atlandı (anahtar ${issue.keySlot + 1}, ${issue.sortBy}): ${issue.error}`);
          const results = pageData.results || []; stats.pagesScanned += isQuery ? 1 : Number(pageData.pagesFetched || 0);
          if (searchState.searchDiagnostics) {
            searchState.searchDiagnostics.tmdbPages += isQuery ? 1 : Number(pageData.pagesFetched || 0);
            searchState.searchDiagnostics.poolA += pageData.poolStats?.a || 0;
            searchState.searchDiagnostics.poolB += pageData.poolStats?.b || 0;
          }
          if (results.length === 0) { if (isQuery) searchState.page = Math.min(searchState.totalPages || 1, MAX_PAGE) + 1; updateProgress(); continue; }
          const fresh = results.filter(m => !searchState.processedIds.has(String(m.id)));
          const duplicateMovies = results.filter(m => searchState.processedIds.has(String(m.id)));
          for (const m of fresh) searchState.processedIds.add(String(m.id));
          stats.candidatesSeen += fresh.length;
          const accountVisible = fresh.filter(m => !isAccountExcluded(m));
          const adultVisible = accountVisible.filter(matchesKnownAdultChoice);
          for (const movie of accountVisible) if (!matchesKnownAdultChoice(movie)) removeProvisional(movie);
          const filtered = filterWatchedLocally(adultVisible);
          const filteredSet = new Set(filtered);
          for (const movie of adultVisible) if (!filteredSet.has(movie)) removeProvisional(movie);
          for (const movie of filtered) renderProvisional(movie, false);
          const visible = accountVisible;
          if (searchState.searchDiagnostics) {
            const d = searchState.searchDiagnostics;
            d.tmdbCandidates += fresh.length;
            d.accountExcluded += fresh.length - accountVisible.length;
            d.localAdultExcluded = (d.localAdultExcluded || 0) + accountVisible.length - adultVisible.length;
            d.watchedExcluded += Math.max(0, adultVisible.length - filtered.length);
            d.tmdbPassed += filtered.length;
            for (const m of duplicateMovies) trackSearchCandidate(m, m._pool === "A" ? "TMDB Havuz A" : m._pool === "B" ? "TMDB Havuz B" : "TMDB", "duplicate", { reason: "Aynı film daha önce işlendi." });
            const visibleIds = new Set(visible);
            const filteredIds = new Set(filtered);
            for (const m of fresh) {
              const source = m._pool === "A" ? "TMDB Havuz A" : m._pool === "B" ? "TMDB Havuz B" : "TMDB (tek havuz)";
              if (isAccountExcluded(m)) trackSearchCandidate(m, source, "locally_excluded", { page: searchState.page - 1, reason: "Hesap listesinde mevcut (izlenecek/izlenmeyecek/hesap listesi)." });
              else if (!matchesKnownAdultChoice(m)) trackSearchCandidate(m, source, "locally_excluded", { page: searchState.page - 1, reason: "Yetişkin Var/Yok filtresiyle eşleşmedi (TMDB adult alanı)." });
              else if (visibleIds.has(m) && !filteredIds.has(m)) trackSearchCandidate(m, source, "locally_excluded", { page: searchState.page - 1, reason: "Daha önce izlenmiş olarak işaretli (yerel izlenmiş listesi)." });
              else trackSearchCandidate(m, source, "queued", { page: searchState.page - 1, reason: "Yerel ön elemeden geçti; araştırma kuyruğunda." });
            }
            recordSearchDiagnostic(`${isQuery ? `TMDB arama sayfası ${searchState.page - 1}` : "TMDB dört sıralama turu"}: ${results.length} kayıt, ${fresh.length} yeni aday, ${duplicateMovies.length} tekrar`);
          }
          stats.candidatesPassed += filtered.length;
          batch = batch.concat(filtered);
          pendingBatch = batch;
          researchText = "";
          updateProgress();
        } catch (e) {
          if (searchState.searchDiagnostics) {
            const errorInfo = { turn: searchState.searchDiagnostics.currentTurn || 1, page: searchState.page, sort: currentSort || "varsayılan", error: String(e?.message || e).slice(0, 240) };
            searchState.searchDiagnostics.tmdbErrors.push(errorInfo);
            recordSearchDiagnostic(`TMDB hata: sayfa ${errorInfo.page}, ${errorInfo.error}`);
          }
          if (e.name === "AbortError") throw e;
          // TMDB/API hatasını "eşleşme bulunamadı" sonucuna dönüştürme.
          // Dış catch hatayı kullanıcıya görünür biçimde yazacak.
          console.error("[fetch page] TMDB aday isteği başarısız:", e);
          throw e;
        }
      }
      // If the first TMDB page was fetched in parallel but the global batch already
      // filled the target, the page-loop never consumes this one-shot marker.
      tmdbPrefetchedPageConsumed = false;
      if (batch.length === 0) break;
      const toResearch = batch.slice(0, candidateBatchTarget);
      for (const candidate of toResearch) renderProvisional(candidate, false);
      pendingBatch = batch.slice(toResearch.length);
      if (pendingBatch.length) { searchState.queue = pendingBatch.concat(searchState.queue); pendingBatch = []; }
      researchText = `${toResearch.length} film araştırılıyor...`;
      updateProgress();
      stats.researchSubmitted += toResearch.length;
      let submittedDiagnosticItems = [];
      if (searchState.searchDiagnostics) {
        searchState.searchDiagnostics.researchSubmitted += toResearch.length;
        submittedDiagnosticItems = toResearch.map(movie => {
          const info = diagnosticMovieInfo(movie);
          const existing = searchState.searchDiagnostics.candidates.find(c => (c.tmdbId && info.tmdbId && c.tmdbId === info.tmdbId) || (c.imdbId && info.imdbId && c.imdbId === info.imdbId));
          const source = existing?.source || (movie._pool === "A" ? "TMDB Havuz A" : movie._pool === "B" ? "TMDB Havuz B" : "Küresel arşiv / TMDB");
          return trackSearchCandidate(movie, source, "research_submitted", { reason: `Araştırma isteğine gönderildi (tur ${searchState.searchDiagnostics.currentTurn}).` });
        }).filter(Boolean);
        recordSearchDiagnostic(`${toResearch.length} aday araştırma servisine gönderildi`);
      }
      let researched;
      try { researched = await runResearch(toResearch, searchState.filters, {
        refresh: false, signal, aiInstruction: searchState.aiInstruction,
        onIdentity: movie => renderProvisional(movie, false),
        onMovie: movie => renderProvisional(movie, true),
        onProgress: ({ percent, text }) => { researchText = text; updateProgress(); }
      }); }
      catch (e) {
        if (e.name === "AbortError" || signal?.aborted) {
          searchState.queue = toResearch.concat(searchState.queue);
          pendingBatch = [];
          throw e;
        }
        // Araştırma başarısız olduğunda aday kartı korunur; kullanıcıya
        // kimlik eşleştirme isteğinin tamamlanamadığı gösterilir ve aday yeniden kuyruğa alınır.
        for (const candidate of toResearch) renderProvisional({ ...candidate, _identity_match_status: "Kimlik eşleştirmesi tamamlanamadı; yeniden denenecek." }, true);
        searchState.queue = toResearch.concat(searchState.queue);
        for (const item of submittedDiagnosticItems) if (item) { item.status = "research_error"; item.researchError = String(e?.message || e).slice(0, 300); item.reason = "Araştırma isteği hata verdi; aday yeniden kuyruğa alındı."; }
        recordSearchDiagnostic(`Araştırma isteği hata verdi: ${String(e?.message || e).slice(0, 160)}`);
        console.warn("[research]", e.message);
        researchText = "";
        updateProgress();
        throw e;
      }
      pendingBatch = [];
      stats.aiEvaluated += researched.filter(movie => movie?._diagnostic_only !== true).length;
      for (const candidate of toResearch) {
        const matched = researched.some(movie => String(movie.id ?? movie.tmdb_id ?? "") === String(candidate.id ?? candidate.tmdb_id ?? "") || (validImdbId(candidate.imdb_id || candidate.imdbID) && String(movie.imdb_id || movie.imdbID || "").toLowerCase() === String(candidate.imdb_id || candidate.imdbID).toLowerCase()));
        if (!matched) markProvisionalUnmatched(candidate);
      }
      if (searchState.searchDiagnostics) {
        searchState.searchDiagnostics.researchReturned += researched.filter(movie => movie?._diagnostic_only !== true).length;
        const returnedItems = [];
        for (const movie of researched) {
          const matchedItem = findSubmittedDiagnosticCandidate(movie, submittedDiagnosticItems);
          if (matchedItem) {
            matchedItem.status = "research_returned";
            matchedItem.reason = "Araştırma servisi kayıt döndürdü; filtre kontrolü bekleniyor.";
            Object.assign(matchedItem, diagnosticMovieInfo(movie));
            returnedItems.push(matchedItem);
          } else {
            const created = trackSearchCandidate(movie, "Araştırma servisi (eşleşmeyen yanıt)", "research_returned", { reason: "Araştırma yanıtı gönderilen adaylarla kimlik üzerinden eşleştirilemedi." });
            if (created) returnedItems.push(created);
          }
        }
        for (const item of submittedDiagnosticItems) {
          if (item && item.status === "research_submitted") {
            item.status = "research_no_result";
            item.reason = "Araştırmaya gönderildi ancak bu yanıtta eşleşen film kaydı dönmedi.";
          }
        }
      }
      researchText = "";
      for (const m of researched) {
        const persistenceErrors = Array.isArray(m._persistence_errors) ? m._persistence_errors : [];
        const sourceErrors = Array.isArray(m._source_errors) ? m._source_errors : [];
        const reportedErrors = [
          ...sourceErrors,
          ...persistenceErrors.map(item => ({ source: "kalıcı kayıt", error: `${item.operation || "veritabanı yazımı"}: ${item.error || "Kayıt başarısız"}` }))
        ];
        if (!persistenceErrors.length && ["partial", "not_saved"].includes(m._persistence_status)) {
          reportedErrors.push({ source: "kalıcı kayıt", error: m._persistence_status === "partial" ? "Bazı veriler geçici olarak kaydedilemedi." : "Veriler geçici olarak kalıcı veritabanına kaydedilemedi." });
        }
        if (reportedErrors.length) {
          window.__sourceErrors = window.__sourceErrors || [];
          for (const se of reportedErrors) window.__sourceErrors.push({ movie: m.original_title || m.title, ...se });
        }
      }
      const passing = researched.filter(m => {
        if (m.filter_match === false) {
          removeProvisional(m);
          const rejectedTitle = String(m._ai_priority_title || m.original_title || m.title || "").trim();
          const rejectedYear = String(m.release_date || "").slice(0, 4) || null;
          const rejectedReason = (Array.isArray(m.filter_reasons) ? m.filter_reasons : ["Yerel filtre kontrolünden geçemedi."]).join("; ").slice(0, 240);
          const excludedByUserList = verifyWatched(m).verified || isAccountExcluded(m);
          if (searchState.useAIPriority && rejectedTitle) searchState.priorityFeedback.push({ title: rejectedTitle, year: rejectedYear, reason: excludedByUserList ? "Kullanıcının izlenmiş/hesap listesinde bulundu; tekrar önerme." : `Yerel filtre kontrolünden geçemedi: ${rejectedReason}` });
          if (!excludedByUserList && m.id != null && !searchState.rejectedMovies.some(item => String(item.id) === String(m.id))) searchState.rejectedMovies.push({ ...m, _rejection_reason: rejectedReason, _filter_mismatch_message: "Bu film, arama tercihlerinizle eşleşmedi." });
          if (searchState.rejectedMovies.length > 100) searchState.rejectedMovies = searchState.rejectedMovies.slice(-100);
          console.warn("[filter] " + (m.original_title || m.title || m.id) + " — " + (m.filter_reasons || []).join("; "));
          if (searchState.searchDiagnostics) {
            const d = searchState.searchDiagnostics;
            d.filterRejected += 1;
            const diag = findSubmittedDiagnosticCandidate(m, submittedDiagnosticItems);
            if (diag) {
              const localPrefilter = m._research_diagnostic_stage === "local_prefilter";
              diag.status = localPrefilter ? "local_prefilter_rejected" : "filter_rejected";
              diag.reason = localPrefilter ? "Araştırma servisi içindeki yerel filtre aşamasında elendi." : "Araştırma yanıtı sonrasında uygulanan filtre kontrolünde elendi.";
              diag.filterReasons = Array.isArray(m.filter_reasons) ? m.filter_reasons.map(x => String(x)) : ["Filtre eşleşmedi"];
              Object.assign(diag, diagnosticMovieInfo(m));
            }
            for (const reason of (Array.isArray(m.filter_reasons) ? m.filter_reasons : ["Filtre eşleşmedi"])) {
              const label = String(reason || "Filtre eşleşmedi").slice(0, 100);
              const found = d.filterReasons.find(item => item[0] === label);
              if (found) found[1] += 1; else d.filterReasons.push([label, 1]);
            }
            d.filterReasons.sort((a,b) => b[1] - a[1]);
            d.filterReasons = d.filterReasons.slice(0, 12);
          }
          return false;
        }
        if (verifyWatched(m).verified) {
          removeProvisional(m);
          if (searchState.useAIPriority) searchState.priorityFeedback.push({ title: String(m._ai_priority_title || m.original_title || m.title || "").slice(0,180), year: String(m.release_date || "").slice(0,4) || null, reason: "Yerel izlenmiş listesinde bulundu; tekrar önerme." });
          if (searchState.searchDiagnostics) {
            searchState.searchDiagnostics.postResearchOtherRejected += 1;
            const diag = findSubmittedDiagnosticCandidate(m, submittedDiagnosticItems);
            if (diag) { diag.status = "locally_excluded"; diag.reason = "Araştırma sonrası izlenmiş olduğu doğrulandı."; }
          }
          return false;
        }
        if (isAccountExcluded(m)) {
          removeProvisional(m);
          if (searchState.useAIPriority) searchState.priorityFeedback.push({ title: String(m._ai_priority_title || m.original_title || m.title || "").slice(0,180), year: String(m.release_date || "").slice(0,4) || null, reason: "Hesap listesi nedeniyle elendi; tekrar önerme." });
          if (searchState.searchDiagnostics) {
            searchState.searchDiagnostics.postResearchOtherRejected += 1;
            const diag = findSubmittedDiagnosticCandidate(m, submittedDiagnosticItems);
            if (diag) { diag.status = "locally_excluded"; diag.reason = "Araştırma sonrası hesap listesi nedeniyle elendi."; }
          }
          return false;
        }
        if (searchState.searchDiagnostics) {
          const diag = findSubmittedDiagnosticCandidate(m, submittedDiagnosticItems);
          if (diag) { diag.status = "matched"; diag.reason = "Bütün filtre kontrollerini geçti ve sonuçlara eklendi."; diag.filterReasons = []; Object.assign(diag, diagnosticMovieInfo(m)); }
        }
        return true;
      });
      stats.researchRejected += Math.max(0, researched.length - passing.length);
      if (searchState.searchDiagnostics) {
        searchState.searchDiagnostics.matched += passing.length;
        recordSearchDiagnostic(`Araştırma sonrası ${passing.length}/${researched.length} aday eşleşti`);
      }
      let discoveryIndex = searchState.lastMovies.length;
      for (const movie of passing) if (movie.__discoveryIndex == null) movie.__discoveryIndex = discoveryIndex++;
      searchState.lastMovies = [...searchState.lastMovies, ...passing]; window.__lastMovies = searchState.lastMovies; window.__lastFilters = searchState.filters;
      if (passing.length > 0) renderCurrent();
      renderRejectedCandidateCards();
      updateProgress();
    }
    await waitForResultDisplayOrStop();
    document.getElementById("progressBox")?.remove();
    document.getElementById("searchPendingNotice")?.remove();
    if (autoStopTimer) { clearTimeout(autoStopTimer); autoStopTimer = null; }
    if (displayTimer) { clearTimeout(displayTimer); displayTimer = null; }
    releaseSearchResults();
    // Varsayılan sıralama keşfedilme sırasıdır. Arama devam ederken veya
    // yeni sonuçlar geldikçe mevcut kartların konumu değiştirilmez.
    // Sayısal sıralama yalnızca kullanıcı açıkça bir sıralama seçerse uygulanır.
    const newlyFound = searchState.lastMovies.length - initialResultsCount;
    let sortControl = listEl.querySelector(".results-sort-control");
    if (!sortControl && searchState.lastMovies.length) {
      sortControl = document.createElement("label");
      sortControl.className = "results-sort-control";
      sortControl.style.cssText = "display:flex;align-items:center;justify-content:flex-end;gap:7px;margin:0 0 10px;color:var(--text-muted);font-size:.78rem;";
      sortControl.innerHTML = `Sıralama <select aria-label="Arama sonuçlarını sırala" style="background:var(--card-bg);color:var(--text-main);border:1px solid var(--card-border);border-radius:5px;padding:5px;"><option value="discovery">Bulunma sırası</option><option value="vote_average.desc">TMDB puanı</option><option value="imdb_rating.desc">IMDb puanı</option><option value="vote_count.desc">TMDB oy sayısı</option><option value="imdb_votes.desc">IMDb oy sayısı</option><option value="metascore.desc">Metascore</option><option value="user_score.desc">User Score</option><option value="letterboxd.desc">Letterboxd</option><option value="trakt.desc">Trakt</option><option value="roger_ebert.desc">RogerEbert</option><option value="popularity.desc">Popülerlik</option><option value="year.desc">Yapım yılı</option><option value="revenue.desc">Hasılat</option></select>`;
      const select = sortControl.querySelector("select");
      select.addEventListener("change", () => {
        if (select.value === "discovery") {
          searchState.lastMovies.sort((a,b) => Number(a.__discoveryIndex ?? 0) - Number(b.__discoveryIndex ?? 0));
        } else sortSearchResultsFinal(searchState.lastMovies, select.value);
        const cards = new Map([...listEl.querySelectorAll(".film-card")].map(card => [String(card.dataset.movieId), card]));
        for (const movie of searchState.lastMovies) { const card = cards.get(String(movie.id)); if (card) listEl.appendChild(card); }
      });
      listEl.insertBefore(sortControl, listEl.firstChild);
    }
    const cycles = searchState.cycles || 0; const expandLevel = searchState.expandLevel || 0;
    if (searchState.lastMovies.length) {
      renderCurrent();
      updateTransparencyStats({ matched: searchState.lastMovies.length, noMatch: false });
      if (newlyFound === 0) { const note = document.createElement("div"); note.className = "list-note"; if (cycles > 0 || expandLevel > 0) note.textContent = `Tüm sıralamalar ve genişletilmiş arama denendi. Bu filtrelerle eşleşen yeni film yok.`; else note.textContent = "Bu turda yeni film bulunamadı."; listEl.appendChild(note); setTimeout(() => note.remove(), 8000); }
      else { const note = document.createElement("div"); note.className = "list-note"; note.style.background = "rgba(52,211,153,0.12)"; note.style.color = "#34d399"; note.textContent = `+${newlyFound} yeni film eklendi.`; listEl.appendChild(note); setTimeout(() => note.remove(), 7000); }
    } else {
      updateTransparencyStats({ noMatch: true });
      listEl.innerHTML = `<p class="empty">Eşleşme bulunamadı.<br><small style="color:var(--text-muted);">Aktif filtreler: <strong>${esc(describeActiveFilters(searchState.filters))}</strong><br>Filtreleri gevşetmeyi deneyin veya <em>Aramayı sürdür</em> ile daha fazla film tarayın.</small></p>`;
    }
    if (moreWrap) { const hasMovies = searchState.lastMovies.length > 0; const canRefresh = hasMovies && canUseBulkRefresh(); moreWrap.innerHTML = `<button type="button" id="moreBtn" class="more-btn">Aramayı sürdür</button>${canRefresh ? '<button type="button" id="bulkRefreshBtn" class="more-btn" style="margin-left:8px;"><span class="icon">⟳</span><span class="count"></span> <span class="label">Tümünü Yenile</span></button>' : ''}`; bindMoreBtn(); }
    renderRejectedCandidateCards();
    renderRejectedToggle(false);
    placeRejectedToggleAfterResults();
    renderExcludedImdbCopy();
    await persistCurrentSearch();
  } catch (e) {
    if (autoStopTimer) { clearTimeout(autoStopTimer); autoStopTimer = null; }
    if (displayTimer) { clearTimeout(displayTimer); displayTimer = null; }
    if (e.name === "AbortError" || signal?.aborted) {
      if (pendingBatch.length) { searchState.queue = pendingBatch.concat(searchState.queue); pendingBatch = []; }
      document.getElementById("progressBox")?.remove(); document.getElementById("searchPendingNotice")?.remove();
      releaseSearchResults();
      if (searchState.lastMovies.length) renderCurrent();
      else { listEl.innerHTML = `<p class="empty">Eşleşme bulunamadı.</p>`; updateTransparencyStats({ matched: 0, noMatch: true }); }
      if (moreWrap) { moreWrap.innerHTML = '<button type="button" id="moreBtn" class="more-btn">Aramayı sürdür</button>'; bindMoreBtn(); }
      const stopNote = document.createElement("div"); stopNote.className = "list-note"; stopNote.textContent = autoStopReason === "time_limit" ? "90 saniyelik arama süresi doldu. Bulunan sonuçlar korundu; kalan aramaya “Aramayı sürdür” ile devam edebilirsiniz." : "Arama durduruldu. Bulunan sonuçlar ve kalan aday kuyruğu korundu; “Aramayı sürdür” ile devam edebilirsiniz."; listEl.appendChild(stopNote);
      renderRejectedCandidateCards();
      renderRejectedToggle(false);
      placeRejectedToggleAfterResults();
      await persistCurrentSearch();
      return;
    }
    if (pendingBatch.length) { searchState.queue = pendingBatch.concat(searchState.queue); pendingBatch = []; }
    console.error(e); document.getElementById("progressBox")?.remove(); document.getElementById("searchPendingNotice")?.remove();
    if (listEl) listEl.insertAdjacentHTML("beforeend", `<p class="error">${esc(e.message)}</p>`);
    if (moreWrap) { moreWrap.innerHTML = `<button type="button" id="moreBtn" class="more-btn">Aramayı sürdür</button>`; bindMoreBtn(); }
  } finally {
    if (autoStopTimer) { clearTimeout(autoStopTimer); autoStopTimer = null; }
  }
}
function clearAllFilters() {
  searchAbort?.abort(); searchAbort = null;
  document.querySelectorAll("[data-ms]").forEach(root => { const st = MS_STATE.get(root); if (st) { st.selected.clear(); st.optionLabels?.clear(); st.resolvedIds?.clear(); st.freeText = []; } const chips = root.querySelector(".ms-chips"); if (chips) chips.innerHTML = ""; const opts = root.querySelector(".ms-options"); if (opts) opts.innerHTML = ""; const sel = root.querySelector(".ms-select-all"); if (sel) { sel.dataset.state = ""; sel.textContent = "Tümünü seç"; } const conf = root.querySelector(".ms-conflict"); if (conf) conf.checked = root.dataset.name === "watch_providers"; const langOnly = root.querySelector(".ms-lang-only"); if (langOnly) langOnly.checked = false; const panel = root.querySelector(".ms-panel"); if (panel) panel.classList.remove("open"); const arrow = root.querySelector(".ms-arrow"); if (arrow) { arrow.classList.remove("open"); arrow.setAttribute("aria-expanded", "false"); } const inp = root.querySelector(".ms-input"); if (inp) inp.value = ""; });
  // Varsayılanlar kutuda görünmez; boş alan collectFilters tarafından 0/üst sınır varsayılanına çevrilir.
  for (const id of ["imdbMin","imdbMax","imdbVotesMin","tmdbVotesMin","tmdbMin","tmdbMax"]) { const el = document.getElementById(id); if (el) el.value = ""; }
  for (const id of ["yearMin","yearMax","runtimeMin","runtimeMax","locationMin","locationMax","charMainMin","charMainMax","charSuppMin","charSuppMax","charExtraMin","charExtraMax","metascoreMin","metascoreMax","metascoreReviewsMin","tomatometerMin","tomatometerMax","tomatometerVotesMin","popcornmeterMin","popcornmeterMax","popcornmeterVotesMin","user_scoreMin","user_scoreMax","user_scoreVotesMin","letterboxdMin","letterboxdMax","letterboxdVotesMin","traktMin","traktMax","traktVotesMin","rogerebertMin","rogerebertMax","actorCountMin","actorCountMax","revenueMin","revenueMax","budgetMin","budgetMax"]) { const el = document.getElementById(id); if (el) el.value = ""; }
  for (const id of ["dayRatio","outdoorRatio","dialogueDensity"]) { const el = document.getElementById(id); if (el) { el.value = "50"; el.disabled = true; } }
  for (const id of ["enableLight","enablePlace","enableDialogue"]) { const el = document.getElementById(id); if (el) el.checked = false; }
  const includeUnknownEl = document.getElementById("includeUnknown"); if (includeUnknownEl) includeUnknownEl.checked = false; const includeUnknownNote = document.getElementById("includeUnknownNote"); if (includeUnknownNote) includeUnknownNote.textContent = "Bilinmeyen veri durumunda tercih edilen filtrenin aranan filmle eşleşmediği varsayılır.";
  document.querySelectorAll("[data-family-key]").forEach(el => {
    el.querySelectorAll('input[type="radio"]').forEach(r => { r.checked = false; r.dataset.wasChecked = ""; });
    const inv = el.querySelector(".family-invisible-check"); if (inv) inv.checked = false;
    // ✅ FAZ H: Propaganda özel alanlarını temizle
    el.querySelectorAll("[data-propaganda-type]").forEach(cb => cb.checked = false);
    const ft = el.querySelector("[data-propaganda-freetext]"); if (ft) ft.value = "";
  });
  try { syncSexDetails(); } catch {} try { syncRatioLabels(); } catch {}
  const aiBox = document.getElementById("aiInstruction"); if (aiBox) aiBox.value = "";
  const aiCount = document.getElementById("aiInstructionCount"); if (aiCount) aiCount.textContent = "0/500";
  searchState.aiInstruction = "";
  for (const id of ["dtddTopicFilter", "dtddSeverityFilter"]) { const el = document.getElementById(id); if (el) el.value = ""; } const dtddPresence = document.getElementById("dtddPresenceFilter"); if (dtddPresence) dtddPresence.value = "yes"; const dtddCriteria = window.__DISFILM_DTDD_CRITERIA__; if (Array.isArray(dtddCriteria)) dtddCriteria.splice(0); const dtddSelected = document.getElementById("dtddSelectedCriteria"); if (dtddSelected) dtddSelected.innerHTML = '<span class="dtdd-empty-selection">—</span>'; const dtddConflict = document.getElementById("dtddConflictFilter"); if (dtddConflict) dtddConflict.checked = false;
  const customPlatformEl = document.getElementById("streamingCustom"); if (customPlatformEl) customPlatformEl.value = ""; const freeStreamingEl = document.getElementById("freeStreamingOnly"); if (freeStreamingEl) freeStreamingEl.checked = false;
  document.querySelectorAll('input[name="adult_filter"]').forEach(r => { r.checked = false; r.dataset.wasChecked = ""; });
  const q = document.getElementById("searchQuery"); if (q) q.value = "";
  const r = document.getElementById("results"); if (r) r.innerHTML = ""; const priorityToggle = document.getElementById("useAIPriority"); if (priorityToggle) priorityToggle.checked = false; searchState.useAIPriority = false; searchState.showRejectedCandidates = false; searchState.rejectedMovies = []; searchState.priorityFeedback = []; searchState.prioritySeenIds = new Set(); searchState.prioritySeenTitles = new Set(); const archiveToggle = document.getElementById("useGlobalArchive"); if (archiveToggle) archiveToggle.checked = true;
  searchState.lastMovies = []; searchState.page = 1; searchState.totalPages = 1; searchState.sortIndex = 0; resetDiscoverSortPages(); searchState.cycles = 0; searchState.expandLevel = 0; searchState.processedIds = new Set(); searchState.queue = []; searchState.poolStats = null; searchState.globalOffset = 0; searchState.globalExhausted = false; searchState.globalContainsMode = false; searchState.useGlobalArchive = true; searchState.searchDiagnostics = null;
}
function buildFilterSentenceClient(filters) { return describeActiveFilters(filters || {}); }
function buildFilterContextClient(filters) { return describeActiveFilters(filters || {}); }

async function boot() {
  if (window.DISFILM_PREFERENCES_READY) {
    try { await window.DISFILM_PREFERENCES_READY; } catch {}
  }
  window.addEventListener("error", (e) => console.error("[global]", e.message, "@", e.filename, ":", e.lineno));
  window.addEventListener("unhandledrejection", (e) => console.error("[unhandled]", e.reason));
  try { renderFamilyGuide(); } catch (e) { console.error("[boot-1]", e); }
  try { await fetchStaticOptions(); } catch (e) { console.error("[boot-2]", e); }
  try { window.UserUI?.refreshGenreHierarchy?.(); } catch (e) { console.warn("[genre-hierarchy-refresh]", e); }
  
  try { injectInfoButtons(); } catch (e) { console.error("[boot-4]", e); }
  try {
    const fillOptions = async (name, endpoint, mapper) => { const root = document.querySelector(`[data-ms][data-name="${name}"]`); if (!root) return; try { const res = await fetch(`${API_BASE}${endpoint}`, { credentials: "include" }); if (!res.ok) return; const fetched = mapper(await res.json()); if (!Array.isArray(fetched) || !fetched.length) return; const existing = STATIC_OPTIONS[name] || []; const merged = [...existing]; const existingIds = new Set(existing.map(o => String(o.id))); for (const o of fetched) if (o && o.id != null && o.label && !existingIds.has(String(o.id))) { if (name === "genres") { const key = String(o.label).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("tr").replace(/[^a-z0-9]+/g, " ").trim(); const canonical = merged.find(item => [item.label, ...(item.extra?.aliases || [])].some(label => String(label).normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("tr").replace(/[^a-z0-9]+/g, " ").trim() === key)); if (canonical) { canonical.extra = { ...(canonical.extra || {}), tmdbId: String(o.id) }; continue; } } merged.push(o); existingIds.add(String(o.id)); } STATIC_OPTIONS[name] = merged; } catch (e) { console.warn(`${name}:`, e.message); } };
    await Promise.all([fillOptions("genres", `/tmdb/genre/movie/list?language=${window.DISFILM_TMDB_LOCALE || "tr-TR"}`, d => (d.genres || []).map(g => ({ id: g.id, label: g.name }))), fillOptions("original_language", "/tmdb/configuration/languages", d => (d || []).map(l => ({ id: l.iso_639_1, label: (window.DISFILM_LANGUAGE === "tr" ? (l.turkish_name || l.english_name || l.name) : (l.english_name || l.name)) }))), fillOptions("production_countries", `/tmdb/configuration/countries?language=${window.DISFILM_TMDB_LOCALE || "tr-TR"}`, d => (d || []).map(c => ({ id: c.iso_3166_1, label: (window.DISFILM_LANGUAGE === "tr" ? (c.native_name || c.english_name || c.iso_3166_1) : (c.english_name || c.native_name || c.iso_3166_1)) })))]);
  } catch (e) { console.error("[boot-5]", e); }
  try { if (typeof sortByIdPriority === "function") { if (STATIC_OPTIONS.original_language) STATIC_OPTIONS.original_language = sortByIdPriority(STATIC_OPTIONS.original_language, LANG_PRIORITY); if (STATIC_OPTIONS.production_countries) STATIC_OPTIONS.production_countries = sortByIdPriority(STATIC_OPTIONS.production_countries, COUNTRY_PRIORITY); } } catch (e) { console.error("[boot-6]", e); }
  try { if (STATIC_OPTIONS.production_countries) { const regions = STATIC_OPTIONS.production_countries.map(c => ({ id: c.id, label: c.label })); regions.push({ id: "__studio__", label: "Stüdyo" }); STATIC_OPTIONS.story_locations = regions; STATIC_OPTIONS.filming_locations = regions; } } catch (e) { console.error("[boot-7]", e); }
  try {
    // Kişi listeleri app-defs.js aşamasında hazırlandı; burada yalnızca kontrolleri başlat.
    document.querySelectorAll("[data-ms]").forEach(msInit);
    if (typeof bindRatioToggles === "function") bindRatioToggles();
    document.getElementById("useWebResearch")?.addEventListener("change", updateModeHint);
    document.getElementById("useGlobalArchive")?.addEventListener("change", updateModeHint);
    document.getElementById("useAI")?.addEventListener("change", () => { const ai = document.getElementById("useAI"); const priority = document.getElementById("useAIPriority"); if (priority) { priority.disabled = !ai?.checked; if (!ai?.checked) priority.checked = false; } updateModeHint(); });
    const aiToggle = document.getElementById("useAI"); const priorityToggle = document.getElementById("useAIPriority"); if (priorityToggle) { priorityToggle.disabled = !aiToggle?.checked; priorityToggle.addEventListener("change", () => { if (!aiToggle?.checked) priorityToggle.checked = false; }); }
    updateModeHint();
    const unknownBox = document.getElementById("includeUnknown");
    const unknownNote = document.getElementById("includeUnknownNote");
    const updateUnknownNote = () => { if (unknownNote) unknownNote.textContent = unknownBox?.checked ? "Bilinmeyen veri durumunda tercih edilen filtrenin aranan filmle eşleşebileceği varsayılır." : "Bilinmeyen veri durumunda tercih edilen filtrenin aranan filmle eşleşmediği varsayılır."; };
    unknownBox?.addEventListener("change", updateUnknownNote); updateUnknownNote();
  } catch (e) { console.error("[boot-8]", e); }
  try { if (typeof initLanguageOnlyCheckbox === "function") initLanguageOnlyCheckbox(); } catch (e) { console.error("[boot-8b]", e); }
  try { if (window.UserUI?.refreshMe) { await window.UserUI.refreshMe(); window.UserUI.updateHeader(); } } catch (e) { console.error("[boot-9]", e); }
  // Yönetmen/senarist/oyuncu hazır listeleri yerel sabit dizilerden gelir; toplu TMDB ön yüklemesi kaldırıldı.
  try {
    const csvInputs = [1,2,3].map(i => document.getElementById("csvWatched" + i)).filter(Boolean);
    const csvClear = document.getElementById("csvClear"); const csvStatus = document.getElementById("csvStatus"); const csvFiles = [null, null, null];
    const reloadCsvStatus = () => { if (!csvStatus) return; const total = watchedList.length; const loaded = csvFiles.filter(Boolean).length; csvStatus.textContent = loaded === 0 ? "CSV yüklenmedi." : `${loaded} dosya yüklendi, ${total} film hariç tutulacak.`; if (csvClear) csvClear.style.display = loaded > 0 ? "inline-block" : "none"; };
    const mergeWatchedLists = () => { const map = new Map(); for (const list of csvFiles) if (Array.isArray(list)) for (const w of list) if (w.imdbId) map.set(w.imdbId, w); watchedList = [...map.values()]; };
    csvInputs.forEach((inp, idx) => { inp.addEventListener("change", (e) => { const file = e.target.files?.[0]; if (!file) { csvFiles[idx] = null; mergeWatchedLists(); reloadCsvStatus(); return; } const reader = new FileReader(); reader.onload = () => { try { csvFiles[idx] = parseWatchedCSV(String(reader.result || "")); mergeWatchedLists(); reloadCsvStatus(); } catch (err) { csvStatus.textContent = `CSV hatası: ${err.message}`; csvFiles[idx] = null; mergeWatchedLists(); reloadCsvStatus(); } }; reader.onerror = () => { csvStatus.textContent = "CSV okunamadı."; }; reader.readAsText(file, "UTF-8"); }); });
    if (csvClear) csvClear.addEventListener("click", () => { watchedList = []; csvFiles.fill(null); csvInputs.forEach(i => i.value = ""); reloadCsvStatus(); });
  } catch (e) { console.error("[boot-11]", e); }
  try { const resultsContainer = document.getElementById("results"); if (resultsContainer) bindFilmCardEvents(resultsContainer); } catch (e) { console.error("[boot-12]", e); }
  try { const aiBox = document.getElementById("aiInstruction"); const aiCount = document.getElementById("aiInstructionCount"); const updateAiCount = () => { if (aiBox) { if (aiBox.value.length > 500) aiBox.value = aiBox.value.slice(0, 500); if (aiCount) aiCount.textContent = `${aiBox.value.length}/500`; } }; aiBox?.addEventListener("input", updateAiCount); updateAiCount(); } catch (e) { console.warn("[ai-instruction-counter]", e); }
  try {
    document.getElementById("searchBtn")?.addEventListener("click", performSearch);
    document.getElementById("topSearchForm")?.addEventListener("submit", event => { event.preventDefault(); performSearch(); });
    document.getElementById("clearAllBtn")?.addEventListener("click", clearAllFilters);
  } catch (e) { console.error("[boot-13]", e); }
  console.log("[boot] tamamlandı ✓");
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();


// Source logo fallback: when a remote/local logo fails, keep the source name readable.
document.addEventListener("error", (event) => {
  const img = event.target;
  if (!(img instanceof HTMLImageElement) || !img.closest(".source-logo-list")) return;
  const fallback = document.createElement("span");
  fallback.className = "source-logo-fallback";
  fallback.textContent = img.alt || img.title || "Kaynak";
  fallback.setAttribute("role", "img");
  fallback.setAttribute("aria-label", fallback.textContent);
  img.replaceWith(fallback);
}, true);

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { loadSavedSearches(); document.getElementById("savedSearchesPanel")?.addEventListener("toggle", event => { if (event.target.open) loadSavedSearches(); }); }, { once: true }); else { loadSavedSearches(); document.getElementById("savedSearchesPanel")?.addEventListener("toggle", event => { if (event.target.open) loadSavedSearches(); }); }
