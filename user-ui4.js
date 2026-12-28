// user-ui4.js — Faz F: poster palette strip kaldırıldı, çoklu görsel analizi
// ✅ FAZ H: showSuggestionModal familyTraits'e propaganda + details + freeText eklendi.
(function () {
  "use strict";
  const ui = window.UserUI || {};
  const I = ui._internal;
  if (!I) { console.error("[user-ui4] user-ui2.js yüklenmemiş — UserUI._internal eksik"); return; }
  const { API_BASE, ARTICLE_MOVIE, Z, MARK_COLORS, ensureUI2Ready, formatVotes, canAdmin, canRefreshCards, adminAuthHeader, getMembership, applyMarkStyle } = I;
  const EKSI_CACHE = new Map();
  const EKSI_PENDING = new Map();
  async function loadEksiReviews(movieId, movieData, force = false) {
    const key = String(movieId || ""); if (!key) return null;
    if (!force && EKSI_CACHE.has(key)) return EKSI_CACHE.get(key);
    if (!force && EKSI_PENDING.has(key)) return EKSI_PENDING.get(key);
    const params = new URLSearchParams();
    if (movieData?.original_title) params.set("original_title", movieData.original_title);
    if (movieData?.title) params.set("title", movieData.title);
    if (movieData?.release_date) params.set("release_date", movieData.release_date);
    const suffix = params.toString() ? `?${params.toString()}` : "";
    const task = ui.API(`/eksi/reviews/${encodeURIComponent(key)}${suffix}`).then(data => { EKSI_CACHE.set(key, data || {}); return data || {}; }).finally(() => EKSI_PENDING.delete(key));
    EKSI_PENDING.set(key, task); return task;
  }
  const markEksiAvailable = movieId => {
    const escaped = window.CSS?.escape ? CSS.escape(String(movieId)) : String(movieId).replace(/[^a-zA-Z0-9_-]/g, "");
    document.querySelectorAll(`.film-card[data-movie-id="${escaped}"] .uui-comment-btn`).forEach(button => {
      if (!button.querySelector(".eksi-loaded-mark")) button.insertAdjacentHTML("beforeend", ` <span class="eksi-loaded-mark" style="color:#34d399;font-weight:900;">*</span>`);
    });
  };

  function rgbToHex(r, g, b) {
    const toHex = (n) => { const v = Math.max(0, Math.min(255, Math.round(n))); return v.toString(16).padStart(2, "0"); };
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  }

  async function analyzeImageColors(url) {
    return new Promise((resolve) => {
      if (!url) return resolve(null);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          const W = 60, H = 90;
          canvas.width = W; canvas.height = H;
          const ctx = canvas.getContext("2d", { willReadFrequently: true });
          if (!ctx) return resolve(null);
          ctx.drawImage(img, 0, 0, W, H);
          let data;
          try { data = ctx.getImageData(0, 0, W, H).data; }
          catch (e) { console.warn("[palette] getImageData CORS engeli:", e.message); return resolve(null); }
          const pixels = [];
          let brightnessSum = 0, satSum = 0;
          for (let i = 0; i < data.length; i += 16) {
            const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
            if (a < 128) continue;
            const brightness = r * 0.299 + g * 0.587 + b * 0.114;
            const max = Math.max(r, g, b), min = Math.min(r, g, b);
            const sat = max === 0 ? 0 : (max - min) / max;
            pixels.push({ r, g, b, l: brightness });
            brightnessSum += brightness; satSum += sat;
          }
          if (!pixels.length) return resolve(null);
          const n = pixels.length;
          const avgBrightness = brightnessSum / n;
          const avgSaturation = satSum / n;
          let varSum = 0;
          for (const p of pixels) varSum += (p.l - avgBrightness) * (p.l - avgBrightness);
          const contrast = Math.sqrt(varSum / n);
          const buckets = new Map();
          for (const p of pixels) {
            const key = ((p.r >> 3) << 10) | ((p.g >> 3) << 5) | (p.b >> 3);
            if (!buckets.has(key)) buckets.set(key, { r: 0, g: 0, b: 0, n: 0 });
            const b = buckets.get(key);
            b.r += p.r; b.g += p.g; b.b += p.b; b.n++;
          }
          const sorted = [...buckets.values()].sort((a, b) => b.n - a.n).slice(0, 5);
          const dominantColors = sorted.map(b => ({
            hex: rgbToHex(b.r / b.n, b.g / b.n, b.b / b.n),
            weight: Math.round((b.n / n) * 1000) / 1000,
            rgb: [Math.round(b.r / b.n), Math.round(b.g / b.n), Math.round(b.b / b.n)]
          }));
          const isBw = avgSaturation < 0.12;
          resolve({
            dominantColors,
            avgBrightness: Math.round(avgBrightness),
            contrast: Math.round(contrast),
            avgSaturation: Math.round(avgSaturation * 100) / 100,
            isBw,
            sampleCount: n
          });
        } catch (e) { console.warn("[palette] analiz hatası:", e.message); resolve(null); }
      };
      img.onerror = () => { console.warn("[palette] görsel yüklenemedi:", url.slice(0, 80)); resolve(null); };
      img.src = url;
    });
  }

  function averagePaletteResults(results) {
    if (!results.length) return null;
    if (results.length === 1) return results[0];
    const totalSamples = results.reduce((s, r) => s + (r.sampleCount || 1), 0);
    const weighted = (field) => {
      let sum = 0;
      for (const r of results) { const w = (r.sampleCount || 1) / totalSamples; sum += (r[field] || 0) * w; }
      return sum;
    };
    const avgBrightness = weighted("avgBrightness");
    const contrast = weighted("contrast");
    const avgSaturation = weighted("avgSaturation");
    const colorBuckets = new Map();
    for (const r of results) {
      const w = (r.sampleCount || 1) / totalSamples;
      for (const c of (r.dominantColors || [])) {
        const key = c.hex;
        if (!colorBuckets.has(key)) colorBuckets.set(key, { hex: c.hex, weight: 0, rgb: c.rgb, count: 0 });
        const b = colorBuckets.get(key);
        b.weight += (c.weight || 0) * w;
        b.count += 1;
      }
    }
    const mergedColors = [...colorBuckets.values()]
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 5)
      .map(c => ({ hex: c.hex, weight: Math.round(c.weight * 1000) / 1000, rgb: c.rgb }));
    return {
      dominantColors: mergedColors,
      avgBrightness: Math.round(avgBrightness),
      contrast: Math.round(contrast),
      avgSaturation: Math.round(avgSaturation * 100) / 100,
      isBw: avgSaturation < 0.12,
      sampleCount: totalSamples
    };
  }

  const _paletteCache = new Map();
  const PALETTE_CACHE_TTL_MS = 30 * 60 * 1000;
  const _analysisQueue = [];
  let _analysisRunning = false;
  const _analyzedThisSession = new Set();

  async function analyzeMovieImages(movie) {
    if (!movie || !movie.id) return null;
    const movieId = String(movie.id);
    const cached = _paletteCache.get(movieId);
    if (cached && Date.now() - cached.ts < PALETTE_CACHE_TTL_MS) return cached.result;

    const urls = [];
    if (movie.poster_path) urls.push(`https://image.tmdb.org/t/p/w342${movie.poster_path}`);
    else if (movie.omdb_poster && /^https?:\/\//i.test(movie.omdb_poster)) urls.push(movie.omdb_poster);
    else if (movie.original_poster_path) urls.push(`https://image.tmdb.org/t/p/w342${movie.original_poster_path}`);

    let extraImages = [];
    try {
      const params = new URLSearchParams({
        id: movieId,
        title: movie.original_title || movie.title || "",
        original_title: movie.title || movie.original_title || ""
      });
      const res = await fetch(`${API_BASE}/images?${params}`, { credentials: "include" });
      if (res.ok) {
        const data = await res.json();
        const imgs = Array.isArray(data.images) ? data.images : [];
        const posterUrl = urls[0] || "";
        extraImages = imgs
          .filter(img => img && img.url && img.url !== posterUrl)
          .slice(0, 3);
        for (const img of extraImages) urls.push(img.url);
      }
    } catch (e) { console.warn("[palette] /images fetch:", e.message); }

    if (!urls.length) return null;

    const results = [];
    for (const url of urls) {
      const r = await analyzeImageColors(url);
      if (r) results.push(r);
    }

    if (!results.length) return null;
    const merged = averagePaletteResults(results);
    if (!merged) return null;

    _paletteCache.set(movieId, { ts: Date.now(), result: merged });

    const sourceType = extraImages.length > 0 ? "backdrop" : "poster";
    const modelName = extraImages.length > 0 ? "canvas-multi" : "canvas-poster";
    (async () => {
      try {
        await fetch(`${API_BASE}/user/visual-profile`, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            movieId,
            fields: {
              dominant_colors: { value: merged.dominantColors, confidence: 0.9, sampleCount: merged.sampleCount, sourceType, modelName, modelVersion: "2.0" },
              avg_brightness: { value: merged.avgBrightness, confidence: 0.9, sampleCount: merged.sampleCount, sourceType, modelName, modelVersion: "2.0" },
              contrast: { value: merged.contrast, confidence: 0.9, sampleCount: merged.sampleCount, sourceType, modelName, modelVersion: "2.0" },
              is_bw: { value: merged.isBw, confidence: 0.9, sampleCount: merged.sampleCount, sourceType, modelName, modelVersion: "2.0" }
            }
          })
        });
      } catch (e) { /* sessiz */ }
    })();

    return merged;
  }

  function enqueueAnalysis(movie) {
    if (!movie || !movie.id) return;
    const id = String(movie.id);
    if (_analyzedThisSession.has(id)) return;
    if (_paletteCache.has(id) && Date.now() - _paletteCache.get(id).ts < PALETTE_CACHE_TTL_MS) return;
    if (_analysisQueue.some(q => String(q.id) === id)) return;
    _analysisQueue.push(movie);
    if (!_analysisRunning) processAnalysisQueue();
  }

  async function processAnalysisQueue() {
    if (_analysisRunning) return;
    _analysisRunning = true;
    while (_analysisQueue.length) {
      const movie = _analysisQueue.shift();
      if (!movie || !movie.id) continue;
      const id = String(movie.id);
      try {
        await analyzeMovieImages(movie);
        _analyzedThisSession.add(id);
      } catch (e) { console.warn("[palette queue]", e.message); }
      await new Promise(r => setTimeout(r, 1000));
    }
    _analysisRunning = false;
  }

  function showRatingFeedback(cardEl, type, val) {
    if (!cardEl) return;
    const old = cardEl.querySelector(".uui-feedback-pill");
    if (old) old.remove();
    const pill = document.createElement("span");
    pill.className = `uui-feedback-pill ${type}`;
    if (type === "success") pill.textContent = `✓ Oyunuz kaydedildi: ${val}/10`;
    else if (type === "removed") pill.textContent = `Oyunuz kaldırıldı`;
    else pill.textContent = `✗ ${val || "Kaydedilemedi"}`;
    const anchor = cardEl.querySelector(".film-meta-line");
    if (anchor) anchor.appendChild(pill);
    setTimeout(() => { if (pill.isConnected) pill.remove(); }, type === "error" ? window.FILM_OPTIONS.ui.notification.errorMs : window.FILM_OPTIONS.ui.notification.successMs);
  }

  function updateDetailUserRating(cardEl, val) {
    if (!cardEl) return;
    const detEl = cardEl.querySelector(".film-details");
    if (!detEl) return;
    const rows = detEl.querySelectorAll(".detail-row");
    for (const row of rows) {
      const label = row.querySelector(".label");
      if (label && label.textContent === "Üye puanı") {
        const value = row.querySelector(".value");
        if (value) value.textContent = val != null ? String(val) : "—";
        return;
      }
    }
  }

  async function showPublicProfileModal(username) {
    if (!username) return;
    await ensureUI2Ready();
    const root = document.createElement("div");
    root.id = "uui-public-profile-modal";
    root.style.cssText = `position:fixed;inset:0;background:rgba(0,0,0,0.9);z-index:${Z.publicProfile};display:flex;align-items:flex-start;justify-content:center;padding:16px;overflow-y:auto;`;
    root.innerHTML = `<div style="background:#1f2937;border:1px solid #374151;border-radius:12px;max-width:900px;width:100%;padding:16px;margin:16px 0;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;position:sticky;top:0;background:#1f2937;padding:6px 0;z-index:2;"><strong style="color:#f3f4f6;">"${ui.esc(username)}" — Genel Profil</strong><button type="button" id="uui-public-profile-close" style="background:transparent;border:none;color:#9ca3af;font-size:1.4rem;cursor:pointer;">✕</button></div><div id="uui-public-profile-body"><p style="color:#9ca3af;">Yükleniyor...</p></div></div>`;
    document.body.appendChild(root);
    root.querySelector("#uui-public-profile-close").addEventListener("click", () => root.remove());
    root.addEventListener("click", (e) => { if (e.target === root) root.remove(); });
    try {
      const res = await fetch(`${API_BASE}/user/public/${encodeURIComponent(username)}`, { credentials: "include" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const { user, lists } = data;
      const body = root.querySelector("#uui-public-profile-body");
      const listLabel = { watched: "İzlediklerim", want: "İzleyeceklerim", wont: "İzlemeyeceklerim" };
      const sections = ["watched", "want", "wont"].map(lt => {
        const arr = lists?.[lt] || [];
        if (!arr.length) return "";
        const rows = arr.map(it => `<div style="padding:6px 10px;border-bottom:1px solid #374151;display:flex;justify-content:space-between;gap:8px;font-size:0.8rem;"><span style="color:#f3f4f6;min-width:0;flex:1;">${ui.esc(it.title_original || it.title_tr || it.movie_id)}${it.year ? ` (${it.year})` : ""}</span><span style="color:#9ca3af;font-weight:400;">${it.user_rating != null ? `Üye puanı: ${it.user_rating}` : "—"}</span></div>`).join("");
        return `<div style="margin-bottom:14px;"><div style="color:#9ca3af;font-size:0.8rem;font-weight:600;margin-bottom:6px;">${listLabel[lt]} (${arr.length})</div><div style="background:#111827;border-radius:6px;overflow:hidden;">${rows}</div></div>`;
      }).filter(Boolean).join("");
      const emptyHtml = !sections ? `<p style="color:#9ca3af;font-size:0.85rem;">Bu kullanıcı henüz hiçbir listesini herkese açık yapmamış.</p>` : "";
      body.innerHTML = `<div style="color:#9ca3af;font-size:0.75rem;margin-bottom:12px;">Kullanıcı: ${ui.esc(user.username)} · Kayıt #${user.registerNumber} · Puan görünürlüğü: ${user.ratingVisibility === "public" ? "açık" : "gizli"}</div>${sections || emptyHtml}`;
    } catch (e) {
      root.querySelector("#uui-public-profile-body").innerHTML = `<p style="color:#f87171;">${ui.esc(e.message)}</p>`;
    }
  }

  async function showSuggestionModal(movieId, movieData) {
    await ensureUI2Ready();
    const me = ui.getCurrentUser(); if (!me) { ui.showLoginModal(); return; }
    let existing = {}; try { const r = await ui.API(`/social/edit-suggestions/${encodeURIComponent(movieId)}`); existing = r.suggestions || {}; } catch {}
    const numericFields = [
      { key: "day_ratio", label: "Gündüz oranı (%)", min: 0, max: 100 },
      { key: "indoor_ratio", label: "İç mekân oranı (%)", min: 0, max: 100 },
      { key: "dialogue_density", label: "Diyalog yoğunluğu (%)", min: 0, max: 100 },
      { key: "location_count", label: "Mekân sayısı", min: 1, max: 100 }
    ];
    const enumFields = [
      { key: "season", label: "Mevsim", options: STATIC_OPTIONS.season || [] },
      { key: "reality", label: "Gerçeklik", options: STATIC_OPTIONS.reality || [] },
      { key: "narrative_style", label: "Anlatım tarzı (yapı)", options: STATIC_OPTIONS.narrative_style || [] },
      { key: "narrative_pace", label: "Anlatım temposu", options: STATIC_OPTIONS.narrative_pace || [] },
      { key: "production_category", label: "Yapım kategorisi", options: STATIC_OPTIONS.production_category || [] },
      { key: "cinema_approach", label: "Sinemasal yaklaşım", options: STATIC_OPTIONS.cinema_approach || [] },
      { key: "technical_style", label: "Teknik stil (kamera kullanımı)", options: STATIC_OPTIONS.technical_style || [] },
      { key: "sound", label: "Ses ve müzik", options: STATIC_OPTIONS.sound || [] },
      { key: "story_geography", label: "Coğrafya", options: STATIC_OPTIONS.story_geography || [] },
      { key: "aspect_ratio", label: "En-boy oranı", options: STATIC_OPTIONS.aspect_ratio || [] },
      { key: "location_mode", label: "Mekân modu", options: [{id:"single",label:"Tek mekân"},{id:"mostly_single",label:"Çoğunlukla tek"},{id:"few",label:"2-4 mekân"},{id:"many",label:"5+ mekân"}] }
    ];
    const arrayEnumFields = [
      { key: "story_dimensions", label: "Filmin diğer filmlerle ilgisi (çoklu seçim)", options: STATIC_OPTIONS.story_dimensions || [] },
      { key: "subgenres", label: "Alt türler (çoklu seçim)", options: STATIC_OPTIONS.subgenres || [] },
      { key: "tropes", label: "Klişeler / anlatı motifleri (çoklu seçim)", options: STATIC_OPTIONS.tropes || [] },
      { key: "themes", label: "Temalar (çoklu seçim)", options: STATIC_OPTIONS.themes || [] }
    ];
    // ✅ FAZ H: propaganda eklendi (15. trait)
    const familyTraits = [
      { key: "tobacco", label: "Tütün ürünleri kullanımı" }, { key: "alcohol", label: "Alkol kullanımı" }, { key: "drugs", label: "Uyuşturucu kullanımı" },
      { key: "sex_nudity", label: "Cinsel sahneler ve çıplaklık" }, { key: "violence", label: "Şiddet ve kan" }, { key: "crimes_against_humanity", label: "İnsanlığa karşı suçlar" },
      { key: "terror", label: "Terör" }, { key: "illegal", label: "Yasadışı eylemler" }, { key: "lgbt", label: "LGBT+ içeriği" },
      { key: "pedophilia", label: "Pedofili, ensest ve diğer cinsel sapkınlıklar" }, { key: "unmarried", label: "Nikahsız ilişkiler" }, { key: "profanity", label: "Argo ve küfür kullanımı" },
      { key: "disturbing", label: "Ürpertici veya ürkütücü sahneler" }, { key: "racism", label: "Irkçılık, ayrımcılık, dini değerlere hakaret ve nefret suçu" },
      { key: "propaganda", label: "Propaganda ve Reklam" }
    ];
    // ✅ FAZ H: Propaganda türleri
    const propagandaTypes = [
      { id: "lifestyle", label: "Yaşam tarzı propagandası" },
      { id: "religious", label: "Dini propaganda" },
      { id: "political", label: "Siyasi propaganda" },
      { id: "ideological", label: "İdeolojik propaganda" },
      { id: "advertising", label: "Reklam" }
    ];
    const intensityOpts = [["none","Hiç yok"],["few","Bir veya birkaç sahnede var"],["side","Yan konu (yoğun)"],["main","Ana konu (çok yoğun)"]];
    const approachOpts = [["bad","Kötü gösteriyor"],["neutral","Tarafsız kalıyor"],["legit","Meşrulaştırıyor"]];
    const sexDetailsOpts = STATIC_OPTIONS.sex_details || [];
    const title = movieData?.original_title || movieData?.title || `TMDB #${movieId}`;
    const familyHtml = familyTraits.map(t => {
      const cur = (existing.family_content && existing.family_content[t.key]) || {};
      const detailsCur = cur.details || {};
      const isSex = t.key === "sex_nudity";
      const isPropaganda = t.key === "propaganda";
      const selectedSexDetails = Array.isArray(detailsCur.include) ? detailsCur.include.map(x => x.id) : [];
      const selectedPropagandaTypes = isPropaganda && Array.isArray(detailsCur.include) ? detailsCur.include.map(x => x.id) : [];
      const propagandaExtras = isPropaganda ? `
        <div style="color:#9ca3af;font-size:0.72rem;margin-top:6px;margin-bottom:2px;">Propaganda türü (çok seçim)</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">${propagandaTypes.map(o => `<label style="display:flex;align-items:center;gap:4px;font-size:0.72rem;color:#9ca3af;"><input type="checkbox" data-propaganda-type="${ui.esc(o.id)}" ${selectedPropagandaTypes.includes(o.id) ? "checked" : ""}> ${ui.esc(o.label)}</label>`).join("")}</div>
        <div style="margin-top:6px;"><input type="text" data-propaganda-freetext maxlength="100" placeholder="Ek açıklama (isteğe bağlı)" value="${ui.esc(cur.freeText || "")}" style="${ui.inputStyle}font-size:0.78rem;"></div>` : "";
      return `<div style="border:1px solid #374151;border-radius:8px;padding:10px;margin-bottom:8px;">
        <div style="color:#f3f4f6;font-size:0.82rem;font-weight:600;margin-bottom:6px;">${ui.esc(t.label)}</div>
        <div style="color:#9ca3af;font-size:0.72rem;margin-bottom:2px;">İçerik</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-bottom:6px;">
          ${intensityOpts.map(([v,l]) => `<label style="display:flex;align-items:center;gap:4px;font-size:0.72rem;color:#9ca3af;"><input type="radio" name="sugg_int_${t.key}" value="${v}" ${cur.intensity === v ? "checked" : ""}> ${ui.esc(l)}</label>`).join("")}
        </div>
        <div style="color:#9ca3af;font-size:0.72rem;margin-bottom:2px;">Yaklaşım</div>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;margin-bottom:6px;">
          ${approachOpts.map(([v,l]) => `<label style="display:flex;align-items:center;gap:4px;font-size:0.72rem;color:#9ca3af;"><input type="radio" name="sugg_app_${t.key}" value="${v}" ${cur.approach === v ? "checked" : ""}> ${ui.esc(l)}</label>`).join("")}
        </div>
        ${isSex ? `<div style="color:#9ca3af;font-size:0.72rem;margin-bottom:2px;">Cinsellik ve çıplaklık düzeyi (çok seçim)</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">${sexDetailsOpts.map(o => `<label style="display:flex;align-items:center;gap:4px;font-size:0.72rem;color:#9ca3af;"><input type="checkbox" data-sex-detail="${ui.esc(o.id)}" ${selectedSexDetails.includes(o.id) ? "checked" : ""}> ${ui.esc(o.label)}</label>`).join("")}</div>` : ""}
        ${propagandaExtras}
      </div>`;
    }).join("");
    const arrayEnumHtml = arrayEnumFields.map(f => {
      const cur = Array.isArray(existing[f.key]) ? existing[f.key] : (existing[f.key] ? [existing[f.key]] : []);
      return `<fieldset style="border:1px solid #374151;border-radius:8px;padding:10px;margin-bottom:12px;"><legend style="color:#34d399;font-size:0.85rem;font-weight:600;padding:0 6px;">${ui.esc(f.label)}</legend><div style="display:grid;grid-template-columns:1fr 1fr;gap:4px;">${f.options.map(o => `<label style="display:flex;align-items:center;gap:4px;font-size:0.72rem;color:#9ca3af;"><input type="checkbox" data-sugg-array="${f.key}" value="${ui.esc(o.id)}" ${cur.includes(o.id) ? "checked" : ""}> ${ui.esc(o.label)}</label>`).join("")}</div><div style="margin-top:6px;"><input type="text" maxlength="100" data-sugg-array-extra="${f.key}" placeholder="Ek serbest açıklama (opsiyonel)" value="${ui.esc((cur.filter(x => !f.options.some(o => o.id === x)) || []).join(", "))}" style="${ui.inputStyle}font-size:0.78rem;"></div></fieldset>`;
    }).join("");
    const bodyHtml = `<p style="color:#9ca3af;font-size:0.8rem;margin:0 0 12px;">Yalnızca doldurulan alanlar öneri olarak gönderilir.</p>
      <div id="uui-sugg-err" style="color:#f87171;font-size:0.8rem;margin-bottom:8px;display:none;"></div>
      <fieldset style="border:1px solid #374151;border-radius:8px;padding:10px;margin-bottom:12px;"><legend style="color:#60a5fa;font-size:0.85rem;font-weight:600;padding:0 6px;">Sayısal alanlar</legend>${numericFields.map(f => `<label style="display:flex;align-items:center;gap:8px;margin-bottom:6px;color:#f3f4f6;font-size:0.82rem;"><span style="flex:1;">${ui.esc(f.label)}</span><input type="number" data-sugg-num="${f.key}" min="${f.min}" max="${f.max}" value="${existing[f.key] ?? ''}" style="width:90px;padding:6px 8px;border:1px solid #374151;border-radius:6px;background:#111827;color:#f3f4f6;"></label>`).join("")}</fieldset>
      ${enumFields.map(f => `<fieldset style="border:1px solid #374151;border-radius:8px;padding:10px;margin-bottom:12px;"><legend style="color:#c084fc;font-size:0.85rem;font-weight:600;padding:0 6px;">${ui.esc(f.label)}</legend><select data-sugg-enum="${f.key}" style="width:100%;padding:6px 8px;border:1px solid #374151;border-radius:6px;background:#111827;color:#f3f4f6;"><option value="">Seçilmedi</option>${f.options.map(o => `<option value="${ui.esc(o.id)}" ${existing[f.key] === o.id ? "selected" : ""}>${ui.esc(o.label)}</option>`).join("")}</select></fieldset>`).join("")}
      ${arrayEnumHtml}
      <fieldset style="border:1px solid #374151;border-radius:8px;padding:10px;margin-bottom:12px;"><legend style="color:#fbbf24;font-size:0.85rem;font-weight:600;padding:0 6px;">Aile içeriği</legend>${familyHtml}</fieldset>
      <button type="button" id="uui-sugg-submit" style="${ui.btnStyle}">Önerileri Gönder</button>
      <p style="color:#34d399;font-size:0.8rem;margin-top:10px;display:none;" id="uui-sugg-ok">Önerileriniz kaydedildi.</p>`;
    const root = ui.modal(`"${ui.esc(title)}" — Değerlendirme Önerisi`, bodyHtml);
    root.style.zIndex = Z.modal;
    root.querySelector("#uui-sugg-submit").addEventListener("click", async () => {
      const err = root.querySelector("#uui-sugg-err"); const ok = root.querySelector("#uui-sugg-ok"); err.style.display = "none";
      const suggestions = {};
      for (const f of numericFields) { const v = root.querySelector(`[data-sugg-num="${f.key}"]`).value; if (v !== "" && !isNaN(parseFloat(v))) suggestions[f.key] = parseFloat(v); }
      for (const f of enumFields) { const v = root.querySelector(`[data-sugg-enum="${f.key}"]`).value; if (v) suggestions[f.key] = v; }
      for (const f of arrayEnumFields) {
        const checked = Array.from(root.querySelectorAll(`[data-sugg-array="${f.key}"]:checked`)).map(cb => cb.value);
        const extraRaw = (root.querySelector(`[data-sugg-array-extra="${f.key}"]`)?.value || "").trim();
        const extras = extraRaw ? extraRaw.split(",").map(s => s.trim()).filter(Boolean) : [];
        const combined = [...checked, ...extras];
        if (combined.length) suggestions[f.key] = combined;
      }
      const familyContent = {};
      for (const t of familyTraits) {
        const int = root.querySelector(`input[name="sugg_int_${t.key}"]:checked`)?.value || "";
        const app = root.querySelector(`input[name="sugg_app_${t.key}"]:checked`)?.value || "";
        let details = null;
        let freeText = "";
        if (t.key === "sex_nudity") {
          const checked = Array.from(root.querySelectorAll("[data-sex-detail]:checked")).map(cb => ({ id: cb.dataset.sexDetail, label: sexDetailsOpts.find(o => String(o.id) === String(cb.dataset.sexDetail))?.label || cb.dataset.sexDetail }));
          if (checked.length) details = { include: checked, exclude: [], conflict: false };
        }
        // ✅ FAZ H: propaganda details + freeText
        if (t.key === "propaganda") {
          const checked = Array.from(root.querySelectorAll("[data-propaganda-type]:checked")).map(cb => ({ id: cb.dataset.propagandaType, label: propagandaTypes.find(o => String(o.id) === String(cb.dataset.propagandaType))?.label || cb.dataset.propagandaType }));
          if (checked.length) details = { include: checked, exclude: [], conflict: false };
          freeText = (root.querySelector("[data-propaganda-freetext]")?.value || "").trim();
        }
        if (int || app || details || freeText) {
          const entry = { intensity: int, approach: app, evaluateInvisible: false, details };
          if (freeText) entry.freeText = freeText;
          familyContent[t.key] = entry;
        }
      }
      if (Object.keys(familyContent).length) suggestions.family_content = familyContent;
      if (!Object.keys(suggestions).length) { err.textContent = "En az bir alan doldurun."; err.style.display = "block"; return; }
      try { await ui.API(`/social/edit-suggestions/${encodeURIComponent(movieId)}`, { method: "POST", body: { suggestions } }); ok.style.display = "block"; }
      catch (e) { err.textContent = e.message; err.style.display = "block"; }
    });
  }

  function eksiSearchSlug(value) {
    return String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").toLowerCase().replace(/[^a-z0-9]+/g, "+").replace(/^\+|\+$/g, "");
  }

  async function translateReviewText(text, button, target) {
    const language = String(window.DISFILM_LANGUAGE || "tr").toLowerCase().split(/[-_]/)[0];
    if (!text || !target) return;
    const original = button.textContent; button.disabled = true; button.textContent = "Çevriliyor…";
    try {
      const result = await ui.API("/translate/review", { method:"POST", body:{ text, targetLanguage:language } });
      if (!result?.translation) throw new Error("Çeviri boş döndü.");
      target.textContent = result.translation; target.dataset.translated = "1"; button.textContent = "Orijinal";
      button.onclick = () => { target.textContent = text; delete target.dataset.translated; button.textContent = "Çevir"; button.onclick = () => translateReviewText(text, button, target); };
    } catch (error) { button.textContent = "Tekrar dene"; button.title = error.message || "Çeviri başarısız"; }
    finally { button.disabled = false; }
  }

  async function showCommentsModal(movieId, movieData) {
    await ensureUI2Ready();
    const me = ui.getCurrentUser();
    const tr = value => window.disfilmTranslate ? window.disfilmTranslate(value) : value;
    const originalTitle = movieData?.original_title || movieData?.title_original || movieData?.originalTitle || movieData?.title || movieId;
    const turkishTitle = movieData?.title_tr || movieData?.localized_title || movieData?.title || originalTitle;
    const originalQuery = eksiSearchSlug(originalTitle);
    const turkishQuery = eksiSearchSlug(turkishTitle);
    const eksiLinks = `<p class="eksi-search-links" style="font-size:.82rem;color:#9ca3af;margin:14px 0 0;">Bu filmle ilgili eksisozluk.com yorumlarını görmek için tıklayın: <a href="https://eksisozluk.com/?q=${ui.esc(originalQuery)}" target="_blank" rel="noopener noreferrer" style="color:var(--link-color);text-decoration:underline;">Özgün adla ara</a> | <a href="https://eksisozluk.com/?q=${ui.esc(turkishQuery)}" target="_blank" rel="noopener noreferrer" style="color:var(--link-color);text-decoration:underline;">Türkçe adla ara</a></p>`;
    const imdbMovieId = movieData?.imdb_id || movieData?.imdbID || movieData?.ids?.imdb || movieData?.imdb || (/^tt\d+$/i.test(String(movieId || "")) ? movieId : "");
    const tmdbMovieId = movieData?.id || (/^\d+$/.test(String(movieId || "")) ? movieId : "");
    const traktMovieId = movieData?.trakt_id || movieData?.ids?.trakt || imdbMovieId;
    const year = String(movieData?.release_date || movieData?.year || "").slice(0, 4);
    const reviewSections = [
      ["imdb", "IMDb"], ["rt-critics", "Tomatometer"], ["rt-audience", "Popcornmeter"], ["trakt", "Trakt"], ["letterboxd", "Letterboxd"]
    ];
    const root = ui.modal(`"${ui.esc(originalTitle)}" — ${tr("Yorumlar")}`, `<div class="uui-review-accordions">${reviewSections.map(([key, label]) => `<section class="uui-review-source" data-uui-review-source="${key}" data-open="0" data-loaded="0" data-page="1"><button type="button" class="uui-review-source-toggle" data-uui-review-toggle="${key}" aria-expanded="false">${label}<span aria-hidden="true">＋</span></button>${key === "trakt" ? `<div class="uui-trakt-controls" hidden><label style="font-size:.72rem;color:#cbd5e1;min-width:0;">Sıralama <select id="uui-trakt-sort" style="${ui.inputStyle}padding:5px 7px;"><option value="likes">En beğenilen</option><option value="highest">En yüksek puanlı</option><option value="lowest">En düşük puanlı</option><option value="newest">En yeni</option><option value="oldest">En eski</option></select></label><label style="font-size:.72rem;color:#cbd5e1;min-width:0;">Dil <select id="uui-trakt-language" style="${ui.inputStyle}padding:5px 7px;"><option value="">Tüm diller</option><option value="tr">Türkçe</option><option value="en">İngilizce</option><option value="fr">Fransızca</option><option value="de">Almanca</option><option value="es">İspanyolca</option><option value="it">İtalyanca</option><option value="ja">Japonca</option><option value="ko">Korece</option><option value="pt">Portekizce</option><option value="ru">Rusça</option></select></label><label style="font-size:.72rem;color:#cbd5e1;min-width:0;">Diğer dil kodu <input id="uui-trakt-language-custom" maxlength="3" placeholder="ör. nl" style="${ui.inputStyle}width:64px;padding:5px 7px;"></label></div>` : key === "rt-critics" ? `<div class="uui-review-controls" hidden><label>Yorum grubu <select data-uui-review-type><option value="critics" selected>Tüm eleştirmenler</option><option value="top-critics">Top Critics</option></select></label></div>` : key === "rt-audience" ? `<div class="uui-review-controls" hidden><label>Yorum grubu <select data-uui-review-type><option value="audience" selected>Tüm izleyici yorumları</option><option value="verified-audience">Doğrulanmış izleyici</option></select></label></div>` : key === "letterboxd" ? `<div class="uui-review-controls" hidden><label>Sıralama <select data-uui-review-sort><option value="added-earliest" selected>En eski eklenen</option><option value="activity">Etkinlik</option><option value="entry-rating">En yüksek puan</option><option value="added">En yeni eklenen</option><option value="entry-rating-lowest">En düşük puan</option></select></label><label>Puan filtresi <select data-uui-review-rating><option value="">Tüm puanlar</option><option value="none">Puan vermeyenler</option><option value="0.5">0,5 yıldız</option><option value="1">1 yıldız</option><option value="1.5">1,5 yıldız</option><option value="2">2 yıldız</option><option value="2.5">2,5 yıldız</option><option value="3">3 yıldız</option><option value="3.5">3,5 yıldız</option><option value="4">4 yıldız</option><option value="4.5">4,5 yıldız</option><option value="5">5 yıldız</option><option value="3-4.5">3–4,5 yıldız</option></select></label></div>` : ""}<div class="uui-review-body" data-uui-review-body="${key}" hidden>Bu kaynağın yorumları henüz yüklenmedi.</div>${key === "imdb" ? `<small style="display:block;padding:0 11px 10px;color:#64748b;font-size:.68rem;">Sıralama, Crawlora/IMDb yanıtının döndürdüğü örneklem içindeki faydalılık sinyallerine göredir; IMDb genelindeki tüm yorumların küresel ilk 10'u değildir.</small>` : ""}<div class="uui-review-pagination" data-uui-review-pagination hidden><button type="button" data-uui-review-page="-1" disabled>Önceki</button><span>Sayfa 1</span><button type="button" data-uui-review-page="1">Sonraki</button></div></section>`).join("")}</div><div id="uui-comments-list" style="margin:14px 0 12px;"><p style="color:#9ca3af;font-size:.85rem;">${ui.esc(tr("Yükleniyor..."))}</p></div>${me ? `<textarea id="uui-comment-input" placeholder="Yorumunuz (3-2000 karakter)." rows="3" style="${ui.inputStyle}resize:vertical;margin-bottom:6px;"></textarea><button type="button" id="uui-comment-submit" style="${ui.btnStyle}">Yorumu Gönder</button>` : `<p style="color:#9ca3af;">Yorum için giriş yapın.</p>`}`);
    root.style.zIndex = Z.modal;

    const textFrom = value => {
      if (typeof value === "string" || typeof value === "number") return String(value);
      if (!value || typeof value !== "object") return "";
      if (Array.isArray(value)) return value.map(textFrom).filter(Boolean).join(" ");
      const keys = ["text", "review_text", "reviewText", "review_body", "review_content", "body_text", "body", "content_text", "content", "quote", "excerpt", "summary", "description", "html", "content_html", "body_html", "comment", "message", "note", "entry", "review"];
      for (const key of keys) { const candidate = textFrom(value[key]); if (candidate.trim()) return candidate; }
      return "";
    };
    const reviewMarkup = (rows, source) => {
      if (!rows.length) return `<p style="color:#9ca3af;">Bu kaynakta gösterilebilecek yorum bulunamadı.</p>`;
      const displayRows = source === "letterboxd" ? rows : rows.slice(0, 10);
      return displayRows.map((row, index) => {
        const reviewNode = source === "trakt" ? row.comment : source === "imdb" ? (row.text ?? row.content ?? row.review ?? row.body ?? row) : ([row.review, row.entry, row.comment, row.review_text, row.review_body, row.content, row.text, row.body, row].find(candidate => textFrom(candidate).trim()) ?? row);
        const text = textFrom(reviewNode).replace(/<\/?(?:p|br|div|span|a|strong|em|i|b)[^>]*>/gi, " ").replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").trim();
        const authorNode = row.author || row.user || row.reviewer || row.member || {};
        const author = typeof authorNode === "string" ? authorNode : (authorNode.display_name || authorNode.name || authorNode.username || row.display_name || row.username || row.name || "Kullanıcı");
        const date = String(row.created_at || row.date || row.published_at || row.updated_at || "").slice(0, 10);
        const score = row.score ?? row.original_score ?? row.rating ?? row.user_rating ?? row.entry?.rating;
        const likes = row.like_count ?? row.likes ?? row.likeCount;
        const spoiler = row.spoiler === true || row.contains_spoilers === true;
        const safeId = `uui-${source}-review-${index}`;
        const translate = text ? `<button type="button" class="uui-review-translate" data-uui-review-translate="${safeId}" data-review-text="${ui.esc(text)}" style="margin:7px 0 3px;padding:3px 8px;font-size:.7rem;">Çevir</button>` : "";
        const body = text ? `<div id="${safeId}" style="margin-top:4px;color:#e2e8f0;line-height:1.5;white-space:pre-wrap;">${ui.esc(text).replace(/\n/g, "<br>")}</div>` : `<div style="margin-top:4px;color:#9ca3af;">Kaynak yanıtında yorum metni bulunamadı.</div>`;
        return `<article style="padding:9px 0;border-bottom:1px solid #334155;"><div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;color:#94a3b8;font-size:.74rem;"><strong style="color:#e2e8f0;">${ui.esc(author)}</strong>${score != null ? `<span>${ui.esc(score)}</span>` : ""}${likes != null ? `<span>♥ ${ui.esc(likes)}</span>` : ""}${date ? `<span>${ui.esc(date)}</span>` : ""}</div>${translate}${spoiler ? `<details style="margin-top:7px;"><summary style="cursor:pointer;color:#fbbf24;">Spoiler içeriyor — görüntülemek için açın</summary>${body}</details>` : body}</article>`;
      }).join("");
    };
    const bindTranslations = target => target.querySelectorAll("[data-uui-review-translate]").forEach(button => {
      if (button.dataset.bound === "1") return; button.dataset.bound = "1";
      const output = target.querySelector(`#${CSS.escape(button.dataset.uuiReviewTranslate)}`);
      button.addEventListener("click", () => translateReviewText(button.dataset.reviewText || "", button, output));
    });
    const updatePager = (section, hasMore) => {
      const pager = section.querySelector("[data-uui-review-pagination]");
      if (!pager) return;
      const page = Math.max(1, Number(section.dataset.page || 1));
      pager.hidden = !(hasMore || page > 1);
      pager.querySelector("span").textContent = `Sayfa ${page}`;
      pager.querySelector('[data-uui-review-page="-1"]').disabled = page <= 1;
      pager.querySelector('[data-uui-review-page="1"]').disabled = !hasMore;
    };

    const loadImdbReviews = async (section, page = 1) => {
      const target = section.querySelector('[data-uui-review-body="imdb"]');
      if (!/^tt\d{5,12}$/i.test(String(imdbMovieId || ""))) { target.textContent = "IMDb kimliği bulunamadı; IMDb yorumları yüklenemiyor."; return; }
      target.textContent = "IMDb yorumları yükleniyor…";
      try {
        const query = new URLSearchParams({ id: String(imdbMovieId), section: "reviews", movie_id: String(tmdbMovieId || ""), title: String(originalTitle || ""), year: String(movieData?.year || movieData?.release_date || "").slice(0,4) });
        const result = await ui.API(`/imdb/title?${query.toString()}`);
        const data = result?.data || {}; const reviews = Array.isArray(data.reviews) ? data.reviews : (Array.isArray(data.items) ? data.items : (Array.isArray(data.results) ? data.results : []));
        const ranked = [...reviews].sort((a,b) => Number(b.helpful_votes || b.helpful || b.upvotes || 0) - Number(a.helpful_votes || a.helpful || a.upvotes || 0)).slice(0,10);
        if (!ranked.length) { target.innerHTML = "<p>IMDb yanıtında gösterilebilecek yorum bulunamadı.</p>"; return; }
        target.innerHTML = ranked.map((review,index) => {
          const text = String(review.text || review.content || review.review || review.body || ""); const title = review.title || review.headline || `IMDb yorumu ${index+1}`; const author = review.author || review.username || "IMDb kullanıcısı"; const safeId = `imdb-review-${index}`;
          const translate = text ? `<button type="button" class="uui-review-translate" data-imdb-review-translate="${safeId}" style="margin:7px 0 3px;padding:3px 8px;font-size:.7rem;">Çevir</button>` : "";
          const content = ui.esc(text).replace(/\n/g,"<br>");
          return `<article style="padding:9px 0;border-bottom:1px solid #334155;"><div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;color:#94a3b8;font-size:.74rem;"><strong style="color:#e2e8f0;">${ui.esc(title)}</strong><span>${ui.esc(author)}</span>${review.rating != null ? `<span>${ui.esc(review.rating)}</span>` : ""}${review.helpful_votes != null ? `<span>${ui.esc(review.helpful_votes)} faydalı oy</span>` : ""}</div>${translate}${review.spoiler ? `<details style="margin-top:7px;"><summary style="cursor:pointer;color:#fbbf24;">Spoiler içeriyor — görüntülemek için açın</summary><div id="${safeId}" style="margin-top:6px;color:#e2e8f0;line-height:1.5;">${content}</div></details>` : `<div id="${safeId}" style="margin-top:4px;color:#e2e8f0;line-height:1.5;">${content}</div>`}</article>`;
        }).join("");
        target.querySelectorAll("[data-imdb-review-translate]").forEach(button => { const index = Number(button.dataset.imdbReviewTranslate?.replace("imdb-review-", "")); const review = ranked[index]; const output = target.querySelector(`#${CSS.escape(button.dataset.imdbReviewTranslate)}`); button.addEventListener("click", () => translateReviewText(String(review?.text || review?.content || review?.review || review?.body || ""), button, output)); });
      } catch (error) { target.textContent = error?.message || "IMDb yorumları yüklenemedi."; }
    };

    const loadTrakt = async (section, page = 1) => {
      const target = section.querySelector('[data-uui-review-body="trakt"]');
      if (!traktMovieId) { target.textContent = "Trakt film kimliği bulunamadı; yorumlar yüklenemiyor."; return; }
      target.textContent = "Trakt yorumları yükleniyor...";
      const sort = root.querySelector("#uui-trakt-sort")?.value || "likes";
      const language = (root.querySelector("#uui-trakt-language-custom")?.value || root.querySelector("#uui-trakt-language")?.value || "").trim().toLowerCase();
      const query = new URLSearchParams({ id: String(traktMovieId), sort, limit: "10", page: String(Math.max(1, Number(page) || 1)) });
      if (language) query.set("language", language);
      try {
        const result = await ui.API(`/trakt/comments?${query.toString()}`);
        const comments = Array.isArray(result?.comments) ? result.comments : [];
        if (!comments.length) { target.innerHTML = `<p>Bu tercihlerle eşleşen Trakt yorumu bulunamadı.</p>`; updatePager(section, false); return; }
        target.innerHTML = comments.map((comment, index) => {
          const user = comment.user?.name || comment.user?.username || "Trakt kullanıcısı";
          const date = comment.created_at ? new Date(comment.created_at).toLocaleDateString() : "";
          const isSpoiler = comment.spoiler === true;
          const kind = comment.review === true ? "Uzun eleştiri" : "Kısa yorum";
          const rating = comment.user_rating != null ? `<span style="color:#fbbf24;">${ui.esc(comment.user_rating)}/10</span>` : "";
          const body = ui.esc(comment.comment || "").replace(/\n/g, "<br>").replace(/\[spoiler\]([\s\S]*?)\[\/spoiler\]/gi, '<details style="display:inline;"><summary style="display:inline;cursor:pointer;color:#fbbf24;">spoiler</summary><span>$1</span></details>');
          const safeId = `trakt-review-${index}`;
          const translateButton = `<button type="button" class="uui-review-translate" data-review-translate="${safeId}" style="margin:7px 0 3px;padding:3px 8px;font-size:.7rem;">Çevir</button>`;
          return `<article style="padding:9px 0;border-bottom:1px solid #263244;"><div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;color:#94a3b8;font-size:.74rem;"><strong style="color:#e2e8f0;">${ui.esc(user)}</strong><span>${kind}</span>${rating}<span>${Number(comment.likes || 0)} ♥</span><span>${ui.esc(date)}</span></div>${translateButton}${isSpoiler ? `<details style="margin-top:7px;"><summary style="cursor:pointer;color:#fbbf24;">Spoiler içeriyor — görüntülemek için açın</summary><div id="${safeId}" style="margin-top:6px;color:#e2e8f0;white-space:normal;">${body}</div></details>` : `<div id="${safeId}" style="margin-top:3px;color:#e2e8f0;white-space:normal;line-height:1.5;">${body}</div>`}</article>`;
        }).join("") + `<p style="margin:8px 0 0;color:#64748b;font-size:.68rem;">DISFILM uses Trakt but is not endorsed or certified by Trakt.</p>`;
        target.querySelectorAll("[data-review-translate]").forEach(button => { const review = comments[Number(button.dataset.reviewTranslate?.replace("trakt-review-", ""))]; const text = String(review?.comment || ""); const output = target.querySelector(`#${CSS.escape(button.dataset.reviewTranslate)}`); button.addEventListener("click", () => translateReviewText(text, button, output)); });
        updatePager(section, comments.length >= 10);
      } catch (error) { target.textContent = error?.message || "Trakt yorumları yüklenemedi."; updatePager(section, false); }
    };

    const loadCrawloraReviews = async (section, provider, type, page = 1) => {
      const target = section.querySelector(`[data-uui-review-body="${section.dataset.uuiReviewSource}"]`);
      target.textContent = "Yorumlar yükleniyor…";
      const selectedType = provider === "rottentomatoes" ? (section.querySelector("[data-uui-review-type]")?.value || type) : type;
      const sort = provider === "letterboxd" ? (section.querySelector("[data-uui-review-sort]")?.value || "added-earliest") : "";
      const rating = provider === "letterboxd" ? (section.querySelector("[data-uui-review-rating]")?.value || "") : "";
      const params = new URLSearchParams({ provider, type: selectedType, title: String(originalTitle || ""), original_title: String(movieData?.original_title || originalTitle || ""), year, imdb_id: String(imdbMovieId || ""), sort, limit: provider === "letterboxd" ? "50" : "10", rt_path: movieData?.crawlora_ratings?.rotten_tomatoes_tomatometer?.path || "", letterboxd_slug: movieData?.crawlora_ratings?.letterboxd?.slug || "" });
      if (provider === "letterboxd") { params.set("page", String(page)); if (rating) params.set("rating", rating); }
      if (provider === "rottentomatoes") { const cursor = section._uuiReviewCursors?.[page] || ""; if (cursor) params.set("after", cursor); }
      try {
        const result = await ui.API(`/ratings/reviews?${params.toString()}`); let rows = Array.isArray(result?.reviews) ? result.reviews : Array.isArray(result?.items) ? result.items : [];
        if (provider === "letterboxd") rows = rows.filter(row => typeof row?.text === "string" && row.text.trim());
        target.innerHTML = reviewMarkup(rows, section.dataset.uuiReviewSource); bindTranslations(target);
        if (provider === "letterboxd" && !rows.length) target.innerHTML = `<p style="color:#9ca3af;">Bu sayfada metni bulunan yorum yok. Daha fazla yorum için sonraki sayfaya geçebilirsiniz.</p>`;
        if (provider === "rottentomatoes" && result?.nextCursor) { section._uuiReviewCursors = section._uuiReviewCursors || { 1: "" }; section._uuiReviewCursors[page + 1] = result.nextCursor; }
        updatePager(section, provider === "rottentomatoes" ? (result?.hasMore === true && Boolean(result?.nextCursor)) : (provider === "letterboxd" ? (result?.hasMore === true || result?.has_more === true) : (result?.hasMore === true || result?.has_more === true || Number(result?.total || 0) > page * 10)));
      } catch (error) { target.textContent = error?.message || "Yorumlar alınamadı."; updatePager(section, false); }
    };

    const loadSource = async section => {
      const key = section.dataset.uuiReviewSource; const page = Math.max(1, Number(section.dataset.page || 1));
      if (key === "imdb") return loadImdbReviews(section, page);
      if (key === "trakt") return loadTrakt(section, page);
      if (key === "rt-critics") return loadCrawloraReviews(section, "rottentomatoes", "critics", page);
      if (key === "rt-audience") return loadCrawloraReviews(section, "rottentomatoes", "audience", page);
      if (key === "letterboxd") return loadCrawloraReviews(section, "letterboxd", "", page);
    };

    root.addEventListener("click", event => {
      const toggle = event.target.closest("[data-uui-review-toggle]");
      if (toggle) {
        const section = toggle.closest(".uui-review-source"); if (!section) return;
        const opening = section.dataset.open !== "1"; section.dataset.open = opening ? "1" : "0"; toggle.setAttribute("aria-expanded", opening ? "true" : "false");
        const body = section.querySelector("[data-uui-review-body]"); if (body) body.hidden = !opening;
        const controls = section.querySelector(".uui-trakt-controls, .uui-review-controls"); if (controls) controls.hidden = !opening;
        toggle.querySelector("span").textContent = opening ? "－" : "＋";
        if (opening && section.dataset.loaded !== "1") { section.dataset.loaded = "1"; loadSource(section); }
        return;
      }
      const pageButton = event.target.closest("[data-uui-review-page]");
      if (pageButton) {
        const section = pageButton.closest(".uui-review-source"); if (!section) return;
        section.dataset.page = String(Math.max(1, Number(section.dataset.page || 1) + Number(pageButton.dataset.uuiReviewPage)));
        loadSource(section); return;
      }
    });
    root.querySelector("[data-uui-review-sort]")?.addEventListener("change", () => { const section = root.querySelector('[data-uui-review-source="letterboxd"]'); if (section?.dataset.loaded === "1") { section.dataset.page = "1"; loadSource(section); } });
    root.querySelector("[data-uui-review-rating]")?.addEventListener("change", () => { const section = root.querySelector('[data-uui-review-source="letterboxd"]'); if (section?.dataset.loaded === "1") { section.dataset.page = "1"; loadSource(section); } });
    root.querySelectorAll("[data-uui-review-type]").forEach(control => control.addEventListener("change", () => { const section = control.closest(".uui-review-source"); if (section?.dataset.loaded === "1") { section.dataset.page = "1"; section._uuiReviewCursors = { 1: "" }; loadSource(section); } }));
    root.querySelector("#uui-trakt-sort")?.addEventListener("change", () => { const section = root.querySelector('[data-uui-review-source="trakt"]'); if (section?.dataset.loaded === "1") { section.dataset.page = "1"; loadSource(section); } });
    root.querySelector("#uui-trakt-language")?.addEventListener("change", () => { const custom = root.querySelector("#uui-trakt-language-custom"); if (custom) custom.value = ""; const section = root.querySelector('[data-uui-review-source="trakt"]'); if (section?.dataset.loaded === "1") { section.dataset.page = "1"; loadSource(section); } });
    root.querySelector("#uui-trakt-language-custom")?.addEventListener("change", () => { const section = root.querySelector('[data-uui-review-source="trakt"]'); if (section?.dataset.loaded === "1") { section.dataset.page = "1"; loadSource(section); } });

    const load = async () => {
      const userResult = await Promise.allSettled([ui.API(`/social/comments/${encodeURIComponent(movieId)}`)]).then(results => results[0]);
      const listEl = root.querySelector("#uui-comments-list"); if (!listEl) return;
      let userHtml = "";
      if (userResult.status === "fulfilled") {
        const list = userResult.value?.comments || [];
        userHtml = list.length ? list.map(c => `<div style="background:#111827;border:1px solid #374151;border-radius:8px;padding:10px;margin-bottom:6px;"><div style="color:#9ca3af;font-size:0.75rem;"><strong style="color:#f3f4f6;">${ui.esc(c.username)}</strong> · ${new Date(c.created_at * 1000).toLocaleString("tr-TR")}</div><div style="color:#f3f4f6;font-size:0.85rem;white-space:pre-wrap;">${ui.esc(c.content)}</div></div>`).join("") : `<p style="color:#9ca3af;">${ui.esc(tr("Henüz yorum yok."))}</p>`;
      } else userHtml = `<p style="color:#f87171;">${ui.esc(userResult.reason?.message || "Yorumlar yüklenemedi.")}</p>`;
      listEl.innerHTML = `<section class="disfilm-user-comments"><h3 style="font-size:1rem;margin:0 0 10px;">${ui.esc(tr("Disfilm kullanıcı yorumları"))}</h3>${userHtml}${eksiLinks}</section>`;
    };
    root.querySelector("#uui-comment-submit")?.addEventListener("click", async () => {
      try { await ui.API(`/social/comments/${encodeURIComponent(movieId)}`, { method: "POST", body: { content: root.querySelector("#uui-comment-input").value } }); root.querySelector("#uui-comment-input").value = ""; await load(); }
      catch (error) { alert(error.message); }
    });
    load();
  }

  async function showRatingDistribution(tmdbId, imdbId) {
    const key = (imdbId && /^tt\d+/i.test(String(imdbId))) ? String(imdbId) : tmdbId;
    if (!key) return;
    try {
      const res = await fetch(`${API_BASE}/movie/rating-stats/${encodeURIComponent(key)}`, { credentials: "include" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const dist = data.distribution || {}; const totalVotes = data.totalVotes || 0; const avg = data.avg;
      const hasData = totalVotes > 0;
      const maxCount = hasData ? Math.max(1, ...Object.values(dist)) : 1;
      const prev = document.getElementById("ratingDistributionModal"); if (prev) prev.remove();
      const modal = document.createElement("div"); modal.id = "ratingDistributionModal"; modal.className = "lightbox"; modal.style.zIndex = String(Z.ratingDist);
      let bodyHtml;
      if (!hasData) {
        bodyHtml = `<div style="text-align:center;padding:24px 8px;"><div style="font-size:2rem;margin-bottom:8px;">📊</div><div style="color:#f3f4f6;font-weight:600;margin-bottom:6px;">Henüz site puanı yok</div><div style="color:#9ca3af;font-size:0.85rem;">Bu filme henüz hiçbir üye puan vermemiş. İlk puanı sen verebilirsin.</div></div>`;
      } else {
        const barsHtml = [10,9,8,7,6,5,4,3,2,1].map(n => { const count = dist[n] || 0; const pct = maxCount > 0 ? (count / maxCount) * 100 : 0; const clickable = count > 0; return `<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;${clickable ? "cursor:pointer;" : ""}" ${clickable ? `data-rating-bar="${n}"` : ""}><span style="width:20px;text-align:right;color:#fbbf24;font-weight:700;">${n}</span><div style="flex:1;background:#111827;height:20px;border-radius:4px;position:relative;overflow:hidden;"><div style="width:${pct}%;height:100%;background:linear-gradient(90deg,#a78bfa,#f472b6);border-radius:4px;"></div></div><span style="min-width:36px;text-align:right;color:#f3f4f6;font-size:0.8rem;">${count}</span></div>`; }).join("");
        bodyHtml = `<div style="text-align:center;margin-bottom:12px;"><div style="font-size:2rem;color:#f472b6;font-weight:700;">${avg != null ? avg : "—"}</div><div style="font-size:0.8rem;color:#9ca3af;">${totalVotes} oy</div></div><div>${barsHtml}</div><p style="font-size:0.72rem;color:#9ca3af;margin-top:12px;text-align:center;">Bir puan çubuğuna tıklayarak o puanı veren üyeleri görebilirsiniz.</p>`;
      }
      modal.innerHTML = `<div style="background:var(--card-bg);border:1px solid var(--card-border);border-radius:12px;max-width:520px;width:100%;padding:16px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><strong style="color:#f3f4f6;">Site Puanı Dağılımı</strong><button type="button" class="lightbox-close" style="position:static;width:32px;height:32px;">✕</button></div>${bodyHtml}</div>`;
      document.body.appendChild(modal);
      modal.classList.add("open");
      modal.querySelector(".lightbox-close").addEventListener("click", () => modal.remove());
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.remove(); });
      modal.querySelectorAll("[data-rating-bar]").forEach(bar => { bar.addEventListener("click", () => showRatingUsers(tmdbId, imdbId, parseInt(bar.dataset.ratingBar, 10))); });
    } catch (e) { console.warn("rating dist:", e.message); alert("Puan dağılımı alınamadı: " + e.message); }
  }

  async function showRatingUsers(tmdbId, imdbId, rating) {
    const key = (imdbId && /^tt\d+/i.test(String(imdbId))) ? String(imdbId) : tmdbId;
    if (!key) return;
    try {
      const res = await fetch(`${API_BASE}/movie/rating-users/${encodeURIComponent(key)}?rating=${rating}`, { credentials: "include" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const users = data.users || []; const hiddenCount = data.hiddenCount || 0;
      const prev = document.getElementById("ratingUsersModal"); if (prev) prev.remove();
      const modal = document.createElement("div"); modal.id = "ratingUsersModal"; modal.className = "lightbox"; modal.style.zIndex = String(Z.ratingUsers);
      const usersHtml = users.map(u => {
        if (u.isPublic) {
          return `<div style="padding:6px 10px;border-bottom:1px solid #374151;color:#f3f4f6;font-size:0.85rem;"><a href="#" data-user-profile="${ui.esc(u.username)}" style="color:#60a5fa;text-decoration:underline;cursor:pointer;">${ui.esc(u.username)}</a>${u.isSelf ? ' <span style="color:#9ca3af;font-size:0.7rem;">(siz)</span>' : ''}</div>`;
        }
        return `<div style="padding:6px 10px;border-bottom:1px solid #374151;color:#f3f4f6;font-size:0.85rem;">${ui.esc(u.username)}${u.isSelf ? ' <span style="color:#9ca3af;font-size:0.7rem;">(siz)</span>' : ''}</div>`;
      }).join("");
      const hiddenHtml = hiddenCount > 0 ? `<div style="padding:6px 10px;color:#9ca3af;font-size:0.85rem;font-style:italic;">${hiddenCount} diğer üye (gizli)</div>` : "";
      modal.innerHTML = `<div style="background:var(--card-bg);border:1px solid var(--card-border);border-radius:12px;max-width:400px;width:100%;padding:16px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><strong style="color:#f3f4f6;">${rating} puan verenler</strong><button type="button" class="lightbox-close" style="position:static;width:32px;height:32px;">✕</button></div><div style="max-height:400px;overflow-y:auto;">${usersHtml || '<div style="padding:8px;color:#9ca3af;">Kimse yok.</div>'}${hiddenHtml}</div><p style="font-size:0.72rem;color:#9ca3af;margin-top:12px;">Listelerini gizli tutan üyeler "diğer üye" olarak gösterilir. Admin tüm isimleri görür.</p></div>`;
      document.body.appendChild(modal);
      modal.classList.add("open");
      modal.querySelector(".lightbox-close").addEventListener("click", () => modal.remove());
      modal.addEventListener("click", (e) => { if (e.target === modal) modal.remove(); });
      modal.querySelectorAll("[data-user-profile]").forEach(a => {
        a.addEventListener("click", (e) => { e.preventDefault(); const username = a.dataset.userProfile; if (username) showPublicProfileModal(username); });
      });
    } catch (e) { console.warn("rating users:", e.message); alert("Üye listesi alınamadı: " + e.message); }
  }

  async function openAdminCardManager(cardEl, movie) {
    if (!canAdmin(ui.getCurrentUser()) || !cardEl || !movie) return;
    const movieId = String(movie.id || cardEl.dataset.movieId || "");
    if (!movieId) return;
    const root = document.createElement("div");
    root.className = "disfilm-admin-manager-modal";
    root.style.cssText = `position:fixed;inset:0;z-index:${Number(Z.cardModal || 99992)+1};background:rgba(0,0,0,.82);display:flex;align-items:flex-start;justify-content:center;padding:12px;overflow:auto;`;
    root.innerHTML = `<div style="width:min(980px,100%);margin:12px auto;background:var(--card-bg,#111827);color:var(--text-main);border:1px solid var(--card-border);border-radius:12px;padding:14px;box-sizing:border-box;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;position:sticky;top:-14px;z-index:5;background:var(--card-bg);padding:8px 0;border-bottom:1px solid var(--card-border);"><strong>Yönetici · Film kartı yönetimi</strong><button type="button" data-manager-close aria-label="Kapat">✕</button></div>
      <div class="admin-manager-actions"><button type="button" data-manager-edit>✎ Düzenle</button><button type="button" data-manager-refresh>⟳ Yenile</button><button type="button" data-manager-sources>ⓘ Kaynak</button><button type="button" data-manager-comments>Yorumlar</button><button type="button" data-manager-suggestions>Öneriler</button><button type="button" data-manager-delete style="border-color:#ef4444;color:#ef4444;">Sil</button></div>
      <div class="admin-manager-dirty" data-manager-status>Değişiklik yok.</div><div data-manager-error style="color:#f87171;font-size:.8rem;"></div>
      <div data-manager-card></div>
      <div class="admin-manager-actions" style="border-top:1px solid var(--card-border);padding-top:10px;"><button type="button" data-manager-save style="border-color:#22c55e;color:#22c55e;font-weight:700;">Kaydet</button><button type="button" data-manager-close>Kapat</button></div>
    </div>`;
    document.body.appendChild(root);
    const content = root.querySelector("[data-manager-card]");
    const clone = cardEl.cloneNode(true);
    clone.classList.add("disfilm-admin-manager-card");
    clone.querySelectorAll(".film-admin-manage").forEach(b => b.remove());
    content.appendChild(clone);
    clone.querySelector(".film-details")?.classList.add("open");
    ARTICLE_MOVIE.set(clone, movie);
    if (typeof bindFilmCardEvents === "function") bindFilmCardEvents(root);
    clone.querySelector(".uui-comment-btn")?.addEventListener("click", () => showCommentsModal(movieId, movie));
    clone.querySelector(".uui-suggestion-btn")?.addEventListener("click", () => showSuggestionModal(movieId, movie));
    const status = root.querySelector("[data-manager-status]");
    const errorEl = root.querySelector("[data-manager-error]");
    let dirty = false;
    const payload = {};
    const editableMap = Object.fromEntries([
      "release_date","runtime","imdbRating","imdbVotes","imdbID","rated","awards","metascore","boxOffice","overview","title","original_title","poster_path","backdrop_path","during_credits","after_credits","vote_average","vote_count","mdblist","trakt_ratings","kinopoisk_info",
      "original_language","spoken_languages","director","writers","cast","producers","production_companies","production_countries","genres","subgenres","tropes","themes","keywords","actor_count","revenue","budget","watch_availability","streaming_custom_results","story_period","story_geography","story_locations","filming_locations","season","character_traits","narrative_style","narrative_pace","production_category","cinema_approach","technical_style","sound","reality","related_films","color_style","aspect_ratio","day_ratio","indoor_ratio","dialogue_density","dialogue_density_subtitle","location_count","family_content","doesthedogdie_info","europeana_info","original_work","adult"
    ].map(key => [key, key]));
    const markDirty = () => { dirty = true; status.textContent = "Kaydedilmemiş değişiklikler var."; };
    const addEditor = (host, key, label, value, showToggle = true) => {
      if (!host || !editableMap[key] || (key !== "mdblist" && key !== "trakt_ratings" && root.querySelector(`[data-manager-edit="${key}"]`)) || host.querySelector(`[data-manager-edit="${key}"]`)) return;
      const wrap = document.createElement("div"); wrap.className = "admin-field-tools";
      const edit = document.createElement("button"); edit.type = "button"; edit.textContent = "✎"; edit.title = `${label} düzenle`; edit.setAttribute("aria-label", `${label} düzenle`); edit.dataset.managerToggle = key;
      const structured = value != null && typeof value === "object";
      const numeric = typeof value === "number" || ["runtime","imdbRating","imdbVotes","metascore","actor_count","revenue","budget","day_ratio","indoor_ratio","location_count"].includes(key);
      const input = document.createElement(key === "overview" || structured ? "textarea" : "input"); input.className = "admin-manager-edit"; input.value = value == null ? "" : (structured ? JSON.stringify(value, null, 2) : String(value)); input.dataset.managerEdit = key; input.hidden = true; if (input.tagName === "TEXTAREA") input.rows = structured ? 5 : 4; if (numeric && input.tagName === "INPUT") { input.type = "number"; input.step = "any"; input.min = "0"; }
      input.addEventListener("input", () => {
        input.setCustomValidity("");
        const raw = input.value.trim();
        if (!raw) payload[key] = null;
        else if (structured) { try { payload[key] = JSON.parse(raw); } catch { input.setCustomValidity("Bu alan geçerli JSON olmalı."); } }
        else if (numeric) { const number = Number(raw); if (Number.isFinite(number)) payload[key] = number; else input.setCustomValidity("Geçerli bir sayı girin."); }
        else if (typeof value === "boolean" || key === "adult") payload[key] = raw === "true" || raw === "1";
        else payload[key] = raw;
        markDirty();
      });
      edit.addEventListener("click", () => { input.hidden = !input.hidden; if (!input.hidden) input.focus(); });
      if (showToggle) wrap.append(edit); host.append(wrap, input);
    };
    const fieldEditorKeys = field => {
      if (field === "tmdb") return ["vote_average", "vote_count"];
      if (field === "imdb_rating_bundle") return ["imdbRating", "imdbVotes"];
      if (field === "tmdb_rating_bundle") return ["vote_average", "vote_count"];
      if (["rotten_tomatoes_tomatometer","rotten_tomatoes_popcornmeter","metacritic_metascore","metacritic_user_score","letterboxd","rogerebert"].includes(field)) return ["mdblist"];
      if (field === "trakt") return ["trakt_ratings"];
      return editableMap[field] ? [field] : [];
    };
    // Başlık, Türkçe ad ve poster alanları da aynı üç sembollü yönetim araçlarını kullanır.
    const titleBlock = clone.querySelector(".film-title-block");
    if (titleBlock) {
      const originalHost = titleBlock.querySelector(".film-title");
      const trHost = titleBlock.querySelector(".film-title-tr");
      addEditor(originalHost, "original_title", "Özgün ad", movie.original_title || movie.title_original || "");
      addEditor(trHost, "title", "Türkçe ad", movie.title || movie.title_tr || "");
    }
    const posterWrap = clone.querySelector(".film-poster-wrap");
    if (posterWrap) {
      addEditor(posterWrap, "poster_path", "Poster", movie.poster_path || "");
    }
    const backdropWrap = clone.querySelector(".film-backdrop-wrap");
    if (backdropWrap) {
      addEditor(backdropWrap, "backdrop_path", "Arka plan görseli", movie.backdrop_path || "");
    }
    // Üstteki beş temel bilgi satırı: yıl, süre, IMDb, tür, yönetmen, ülke.
    clone.querySelectorAll(".film-meta-line [data-field-refresh]").forEach(control => {
      const field = String(control.dataset.fieldRefresh || "");
      const host = control.closest(".film-meta-line") || control.parentElement;
      const keys = fieldEditorKeys(field);
      for (const key of keys) addEditor(host, key, key, movie[key]);
    });
    // Ek detayların her birinde yenileme, kaynak ve düzenleme sembolleri bulunur.
    clone.querySelectorAll(".detail-row[data-detail-field]").forEach(row => {
      const field = row.dataset.detailField;
      const label = row.querySelector(".label")?.textContent?.trim() || field;
      let refresh = row.querySelector("[data-field-refresh]");
      if (!refresh && fieldEditorKeys(field).length) {
        refresh = document.createElement("button"); refresh.type = "button"; refresh.textContent = "↻"; refresh.dataset.fieldRefresh = field; refresh.title = `${label} yenile`;
        const labelHost = row.querySelector(".label"); if (labelHost) labelHost.append(refresh);
      }
      if (refresh) {
        const keys = fieldEditorKeys(field);
        for (const key of keys) addEditor(row, key, label, movie[key]);
      }
    });
    clone.querySelectorAll(".detail-row [data-field-refresh]").forEach(control => {
      const field = String(control.dataset.fieldRefresh || "");
      const host = control.parentElement || control.closest(".detail-row");
      const label = control.getAttribute("aria-label") || control.title || field;
      for (const key of fieldEditorKeys(field)) addEditor(host, key, label, movie[key]);
    });
    clone.querySelectorAll(".family-adult-summary [data-field-refresh]").forEach(control => {
      const field = String(control.dataset.fieldRefresh || "adult");
      const host = control.closest(".family-adult-summary") || control.parentElement;
      for (const key of fieldEditorKeys(field)) addEditor(host, key, "Yetişkin içerik", movie[key]);
    });
    // Puan çerçevelerinde üç sembol çerçevenin altında yer alır.
    clone.querySelectorAll(".rating-strip .score-card").forEach(scoreCard => {
      const field = scoreCard.dataset.ratingSource || "";
      const wrap = document.createElement("div"); wrap.className = "score-card-admin-wrap";
      scoreCard.parentNode.insertBefore(wrap, scoreCard); wrap.append(scoreCard);
      const tools = document.createElement("div"); tools.className = "score-card-admin-tools";
      const addIcon = (symbol, title, action) => { const b = document.createElement("button"); b.type = "button"; b.textContent = symbol; b.title = title; b.setAttribute("aria-label", title); action(b); tools.append(b); };
      const originalRefresh = scoreCard.querySelector("[data-field-refresh]");
      addIcon("↻", `${field} yenile`, b => b.addEventListener("click", () => originalRefresh?.click()));
      addIcon("i", `${field} kaynak bilgisi`, b => b.addEventListener("click", () => showSourceInfo(movie, field === "tmdb" ? "tmdb_rating_bundle" : field)));
      const editKeys = fieldEditorKeys(field);
      addIcon("✎", `${field} düzenle`, b => b.addEventListener("click", () => {
        const editors = editKeys.map(key => wrap.querySelector(`[data-manager-edit="${key}"]`)).filter(Boolean);
        const nextHidden = editors.some(editor => editor.hidden);
        editors.forEach(editor => { editor.hidden = !nextHidden; });
        if (nextHidden) editors[0]?.focus();
      }));
      wrap.append(tools);
      for (const key of editKeys) addEditor(wrap, key, field, movie[key], false);
    });
    // Kartın başlığı ve görselleri dahil önerileri tek pencerede incele.
    root.querySelector("[data-manager-suggestions]").addEventListener("click", async () => {
      try {
        const results = await Promise.all(["pending","approved","rejected"].map(status => ui.API(`/admin/suggestions?status=${status}`)));
        const items = results.flatMap(result => result.suggestions || []).filter(item => String(item.movie_id) === movieId);
        alert(items.length ? items.map(item => `${item.status} · ${item.field} — ${item.username || "Kullanıcı"}: ${JSON.stringify(item.value ?? null)}`).join("\n\n") : "Bu film için öneri bulunamadı.");
      } catch (err) { alert(`Öneriler alınamadı: ${err.message}`); }
    });
    root.querySelector("[data-manager-edit]").addEventListener("click", () => {
      const editors = [...root.querySelectorAll("input[data-manager-edit],textarea[data-manager-edit]")];
      editors.forEach(input => { input.hidden = false; });
      editors[0]?.focus();
    });
    root.querySelector("[data-manager-delete]").addEventListener("click", async () => {
      if (!confirm(`“${movie.original_title || movie.title || movieId}” kartı silinsin mi? Bu işlem geri alınamaz.`)) return;
      const button = root.querySelector("[data-manager-delete]"); button.disabled = true;
      try { await ui.API(`/admin/movie-profiles/${encodeURIComponent(movieId)}`, { method: "DELETE" }); cardEl.remove(); root.remove(); }
      catch (err) { errorEl.textContent = `Kart silinemedi: ${err.message}`; button.disabled = false; }
    });
    root.querySelector("[data-manager-comments]").addEventListener("click", () => showCommentsModal(movieId, movie));
    root.querySelector("[data-manager-sources]").addEventListener("click", () => showSourceInfo(movie));
    root.querySelector("[data-manager-refresh]").addEventListener("click", async () => {
      const btn = root.querySelector("[data-manager-refresh]"); btn.disabled = true; btn.textContent = "Yenileniyor...";
      try { await ui.API(`/user/refresh-card/${encodeURIComponent(movie.imdb_id || movie.imdbID || movieId)}?tmdbId=${encodeURIComponent(movieId)}`, { method: "POST" }); window.__clearDisfilmFamilyGuideSourceCache?.(movie); await I.refreshSearchCardInPlace(movieId); status.textContent = "Kart yenilendi. Pencereyi kapatıp tekrar açarak güncel veriyi görebilirsiniz."; }
      catch (err) { errorEl.textContent = err.message; }
      finally { btn.disabled = false; btn.textContent = "⟳ Yenile"; }
    });
    const save = async () => {
      if (!dirty) return true;
      const invalidEditor = [...root.querySelectorAll("input[data-manager-edit],textarea[data-manager-edit]")].find(input => !input.checkValidity());
      if (invalidEditor) { invalidEditor.reportValidity(); return false; }
      try {
        const res = await ui.API(`/admin/movie-profiles/${encodeURIComponent(movieId)}`, { method: "PUT", body: payload });
        Object.assign(movie, res.movie || payload);
        dirty = false; status.textContent = "Değişiklikler kaydedildi."; errorEl.textContent = "";
        await I.refreshSearchCardInPlace(movieId);
        return true;
      } catch (err) { errorEl.textContent = `Kaydetme başarısız: ${err.message}`; return false; }
    };
    root.querySelector("[data-manager-save]").addEventListener("click", save);
    const close = async () => {
      if (dirty) {
        const choice = confirm("Değişiklikler kaydedilsin mi?");
        if (choice && !(await save())) return;
      }
      root.remove();
    };
    root.querySelectorAll("[data-manager-close]").forEach(btn => btn.addEventListener("click", close));
    root.addEventListener("click", e => { if (e.target === root) close(); });
  }

  async function decorateCard(cardEl, movie) {
    if (!cardEl || !movie) return;
    movie = window.DisfilmMovieStore?.get(movie.id) || movie;
    ARTICLE_MOVIE.set(cardEl, movie);
    if (cardEl.dataset.uuiDecorated === "1") {
      enqueueAnalysis(movie);
      return;
    }
    cardEl.dataset.uuiDecorated = "1";
    const actions = cardEl.querySelector(".film-actions");
    const primaryActions = actions?.querySelector(".film-actions-primary") || actions;
    const secondaryActions = actions?.querySelector(".film-actions-secondary") || actions;
    const voteRow = cardEl.querySelector(".film-rating-vote-row");
    if (!actions) { enqueueAnalysis(movie); return; }
    const movieId = String(movie.id || "");
    const isAdmin = canAdmin(ui.getCurrentUser());
    document.body.classList.toggle("disfilm-admin-mode", isAdmin);
    const topRefresh = cardEl.querySelector(".film-refresh");
    if (topRefresh && isAdmin && !topRefresh.dataset.managerBound) {
      topRefresh.dataset.managerBound = "1"; topRefresh.classList.remove("film-refresh"); topRefresh.classList.add("film-admin-manage");
      topRefresh.innerHTML = "⚙"; topRefresh.title = "Yönetici kart yönetimi"; topRefresh.setAttribute("aria-label", "Yönetici kart yönetimi");
      topRefresh.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); openAdminCardManager(cardEl, movie); });
    } else if (topRefresh && !isAdmin) topRefresh.remove();
    cardEl.querySelector("[data-source-info]")?.remove();
    const cleanImdb = String(movie.imdb_id || movie.imdbID || "").replace(/^tt/, "");
    const effectiveMovieId = cleanImdb ? "imdb:" + cleanImdb : (movieId ? "tmdb:" + movieId : "");
    const baseBtn = "font-size:0.78rem;padding:4px 10px;border:1px solid var(--card-border);background:transparent;color:var(--text-main);border-radius:6px;cursor:pointer;";
    if (!actions.querySelector(".uui-suggestion-btn")) { const vb = document.createElement("button"); vb.type = "button"; vb.className = "uui-suggestion-btn"; vb.textContent = "Öneri"; vb.style.cssText = baseBtn; vb.addEventListener("click", () => showSuggestionModal(movieId, movie)); primaryActions.appendChild(vb); }
    if (!actions.querySelector(".uui-comment-btn")) { const cb = document.createElement("button"); cb.type = "button"; cb.className = "uui-comment-btn"; cb.textContent = "Yorum"; cb.style.cssText = baseBtn; cb.addEventListener("click", () => showCommentsModal(movieId, movie)); primaryActions.appendChild(cb); }
    const me = ui.getCurrentUser();
    if (me && !actions.querySelector(".uui-mark-row")) {
      const mem = await getMembership(movieId, cleanImdb);
      if (mem.userRating != null) movie.user_rating = mem.userRating;
      const currentList = mem.listType;
      const row = document.createElement("span"); row.className = "uui-mark-row"; row.style.cssText = "display:contents;gap:4px;margin:0;";
      ["watched", "want", "wont"].forEach(lt => { const c = MARK_COLORS[lt]; const b = document.createElement("button"); b.type = "button"; b.className = "uui-mark-btn"; b.dataset.list = lt; b.textContent = c.label; b.style.cssText = "font-size:0.82rem;padding:6px 14px;border-radius:20px;cursor:pointer;font-weight:700;transition:all 0.15s;border-width:2px;border-style:solid;background:transparent;"; applyMarkStyle(b, lt, currentList === lt); b.addEventListener("click", async () => { const isActive = b.dataset.active === "1"; try { if (isActive) { await ui.API(`/user/lists/remove/${lt}/${encodeURIComponent(effectiveMovieId)}`, { method: "DELETE" }); applyMarkStyle(b, lt, false); } else { await ui.API("/user/lists/add", { method: "POST", body: { listType: lt, movieId: effectiveMovieId, imdbId: cleanImdb, titleOriginal: movie.original_title || "", titleTr: movie.title || "", year: movie.release_date?.slice(0,4) || null, imdbRating: movie.imdbRating || null, userRating: mem.userRating || null } }); row.querySelectorAll(".uui-mark-btn").forEach(x => applyMarkStyle(x, x.dataset.list, x === b)); } } catch (e) { alert(e.message); } }); row.appendChild(b); });
      secondaryActions.appendChild(row);
      if (!actions.parentElement.querySelector(".uui-rating-widget")) {
        const widget = document.createElement("div"); widget.className = "uui-rating-widget"; widget.style.cssText = "display:flex;gap:2px;flex-wrap:nowrap;align-items:center;margin-top:8px;padding-top:8px;border-top:1px dashed #374151;";
        const label = document.createElement("span"); label.textContent = "Oyla"; label.style.cssText = "font-size:0.72rem;color:#9ca3af;margin-right:4px;white-space:nowrap;flex:0 0 auto;"; widget.appendChild(label);
        let currentRating = mem.userRating;
        const renderButtons = () => { [...widget.querySelectorAll(".rating-btn")].forEach(b => b.remove()); for (let n = 1; n <= 10; n++) { const b = document.createElement("button"); b.type = "button"; b.className = "rating-btn"; b.textContent = String(n); const isCurr = currentRating === n; b.style.cssText = `flex:1 1 0;min-width:0;height:20px;border-radius:3px;border:1px solid ${isCurr ? "#4b5563" : "#374151"};background:${isCurr ? "#4b5563" : "transparent"};color:${isCurr ? "#fff" : "#9ca3af"};font-size:0.65rem;cursor:pointer;padding:0;text-align:center;line-height:1;`; b.addEventListener("click", async () => { const isActive = currentRating === n; try { await ui.API("/user/rating", { method: "PUT", body: { movieId: effectiveMovieId, imdbId: cleanImdb, tmdbId: movieId, userRating: isActive ? null : n, titleOriginal: movie.original_title || "", titleTr: movie.title || "", year: movie.release_date?.slice(0,4) || null, imdbRating: movie.imdbRating || null } }); currentRating = isActive ? null : n; movie.user_rating = currentRating; renderButtons(); updateDetailUserRating(cardEl, currentRating); showRatingFeedback(cardEl, isActive ? "removed" : "success", currentRating); if (!isActive) { const pulseBtn = [...widget.querySelectorAll(".rating-btn")].find(x => x.textContent === String(n)); if (pulseBtn) { pulseBtn.classList.add("pulse"); setTimeout(() => pulseBtn.classList.remove("pulse"), 700); } } } catch (e) { showRatingFeedback(cardEl, "error", e.message); } }); widget.appendChild(b); } };
        renderButtons(); updateDetailUserRating(cardEl, currentRating);
        if (voteRow) voteRow.appendChild(widget); else actions.parentElement.insertBefore(widget, actions);
      }
    }
    enqueueAnalysis(movie);
  }

  window.UserUI = window.UserUI || {};
  window.UserUI.showPublicProfileModal = showPublicProfileModal;
  window.UserUI.openAdminCardManager = openAdminCardManager;
  window.UserUI.showVoteModal = showSuggestionModal;
  window.UserUI.showSuggestionModal = showSuggestionModal;
  window.UserUI.showCommentsModal = showCommentsModal;
  window.UserUI.loadEksiReviews = async (movieId, movie, force = false) => { const data = await loadEksiReviews(movieId, movie, force); if ((Array.isArray(data?.reviews) && data.reviews.length) || data?.found) markEksiAvailable(movieId); return data; };
  window.UserUI.showRatingDistribution = showRatingDistribution;
  window.UserUI.showRatingUsers = showRatingUsers;
  window.UserUI.decorateCard = decorateCard;
  window.showRatingDistribution = showRatingDistribution;
  window.showRatingUsers = showRatingUsers;
  window.showPublicProfileModal = showPublicProfileModal;
  window.UserUI.analyzeMovieImages = analyzeMovieImages;

  const observer = new MutationObserver((mutations) => {
    for (const m of mutations) {
      for (const node of m.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.classList?.contains("film-card")) {
          const id = node.dataset.movieId;
          const movies = window.__lastMovies || [];
          const movie = movies.find(x => String(x.id) === String(id));
          if (movie) decorateCard(node, movie);
        }
        if (node.querySelectorAll) {
          node.querySelectorAll(".film-card").forEach(card => {
            if (card.dataset.uuiDecorated === "1") return;
            const id = card.dataset.movieId;
            const movies = window.__lastMovies || [];
            const movie = movies.find(x => String(x.id) === String(id));
            if (movie) decorateCard(card, movie);
          });
        }
      }
    }
  });
  const resultsEl = document.getElementById("results");
  if (resultsEl) observer.observe(resultsEl, { childList: true, subtree: true });
  else {
    document.addEventListener("DOMContentLoaded", () => {
      const el = document.getElementById("results");
      if (el) observer.observe(el, { childList: true, subtree: true });
    });
  }
})();
