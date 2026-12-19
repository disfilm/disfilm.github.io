// user-ui3.js — Admin Panel + Kart Yönetimi
// showAdminPanel, openAdminCardModal, openEditCardModal, openManualAddModal, openUserListsModal
// user-ui2.js'teki window.UserUI._internal üzerinden yardımcılara erişir.
// Faz 6: decorateIfAvailable dead code kaldırıldı.
(function () {
  "use strict";
  const ui = window.UserUI || {};
  const I = ui._internal;
  if (!I) { console.error("[user-ui3] user-ui2.js yüklenmemiş — UserUI._internal eksik"); return; }
  const { API_BASE, ARTICLE_MOVIE, Z, ensureUI2Ready, formatVotes, adminAuthHeader, refreshSearchCardInPlace, canRefreshCards, canAdmin } = I;

  async function openAdminCardModal(tmdbId, fallbackTitle) {
    await ensureUI2Ready();
    const root = document.createElement("div");
    root.id = "uui-card-modal";
    root.style.cssText = `position:fixed;inset:0;background:rgba(0,0,0,0.9);z-index:${Z.cardModal};display:flex;align-items:flex-start;justify-content:center;padding:16px;overflow-y:auto;`;
    root.innerHTML = `<div style="background:#1f2937;border:1px solid #374151;border-radius:12px;max-width:900px;width:100%;padding:16px;margin:16px 0;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;position:sticky;top:0;background:#1f2937;padding:6px 0;z-index:2;"><strong style="color:#f3f4f6;">Film Kartı (TMDB #${ui.esc(tmdbId)})</strong><button type="button" id="uui-card-close" style="background:transparent;border:none;color:#9ca3af;font-size:1.4rem;cursor:pointer;">✕</button></div><div id="uui-card-body" style="min-height:0;"><p style="color:#9ca3af;">Yükleniyor...</p></div></div>`;
    document.body.appendChild(root);
    root.querySelector("#uui-card-close").addEventListener("click", () => root.remove());
    root.addEventListener("click", (e) => { if (e.target === root) root.remove(); });
    try {
      const det = await fetch(`${API_BASE}/movie/details`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json", ...adminAuthHeader() }, body: JSON.stringify({ movie: { id: Number(tmdbId), title: fallbackTitle || undefined, original_title: fallbackTitle || undefined }, forceAll: false, language: window.DISFILM_LANGUAGE || "tr" }) });
      if (!det.ok) throw new Error(`HTTP ${det.status}`);
      const data = await det.json();
      const movie = data.movie;
      if (!movie) throw new Error("Film verisi yok");
      const bodyEl = root.querySelector("#uui-card-body");
      bodyEl.innerHTML = renderFilmCard(movie);
      const cardEl = bodyEl.querySelector(".film-card");
      if (cardEl) { ARTICLE_MOVIE.set(cardEl, movie); if (window.UserUI?.decorateCard) window.UserUI.decorateCard(cardEl, movie); bindFilmCardEvents(bodyEl); }
    } catch (e) { root.querySelector("#uui-card-body").innerHTML = `<p style="color:#f87171;">${ui.esc(e.message)}</p>`; }
  }

  async function openEditCardModal(tmdbId, onDone) {
    await ensureUI2Ready();
    const root = ui.modal(`Kart Düzenle — TMDB #${tmdbId}`, `<p style="color:#9ca3af;">Yükleniyor...</p>`);
    root.style.zIndex = Z.modal;
    const contentEl = root.querySelector("div[style*='overflow-y']") || root.querySelector("div[style*='overflow']");
    try {
      const res = await fetch(`${API_BASE}/admin/movie-profiles/${encodeURIComponent(tmdbId)}`, { headers: { ...adminAuthHeader() }, credentials: "include" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const m = data.movie || {};
      const fields = [["title","Başlık (TR)"],["original_title","Özgün Başlık"],["release_date","Çıkış Tarihi (YYYY-AA-GG)"],["runtime","Süre (dk)"],["imdbRating","IMDb Puanı"],["imdbVotes","IMDb Oy Sayısı"],["imdbID","IMDb ID (tt...)"],["rated","Yaş Sınırı"],["awards","Ödüller"],["metascore","Metascore"],["boxOffice","Hasılat"],["overview","Özet"]];
      const bodyHtml = `<div id="edit-err" style="color:#f87171;font-size:0.82rem;margin-bottom:8px;display:none;"></div>` + fields.map(([key,label]) => ui.inputRow(label, `<input type="text" data-edit="${key}" value="${ui.esc(m[key] ?? "")}" style="${ui.inputStyle}">`)).join("") + `<button type="button" id="edit-submit" style="${ui.btnStyle}margin-top:8px;">Kaydet</button>`;
      if (contentEl) contentEl.innerHTML = bodyHtml;
      contentEl.querySelector("#edit-submit").addEventListener("click", async () => {
        const payload = {};
        contentEl.querySelectorAll("[data-edit]").forEach(inp => { const k = inp.dataset.edit; let v = inp.value.trim(); if (v === "") v = null; if (["runtime","imdbRating","metascore"].includes(k) && v != null) v = Number(v); payload[k] = v; });
        try { await ui.API(`/admin/movie-profiles/${encodeURIComponent(tmdbId)}`, { method: "PUT", body: payload }); root.remove(); alert("Kart güncellendi."); onDone?.(); }
        catch (e) { const err = contentEl.querySelector("#edit-err"); err.textContent = e.message; err.style.display = "block"; }
      });
    } catch (e) { if (contentEl) contentEl.innerHTML = `<p style="color:#f87171;">${ui.esc(e.message)}</p>`; }
  }

  async function openManualAddModal(onDone) {
    await ensureUI2Ready();
    const root = ui.modal("Manuel Kart Ekle", `<div id="add-err" style="color:#f87171;font-size:0.82rem;margin-bottom:8px;display:none;"></div>${ui.inputRow("IMDb ID (tt... veya sadece rakam)", `<input type="text" id="add-imdb" style="${ui.inputStyle}" placeholder="tt1375666">`)}${ui.inputRow("veya TMDB ID", `<input type="number" id="add-tmdb" style="${ui.inputStyle}" placeholder="27205">`)}<p style="color:#9ca3af;font-size:0.78rem;">En az birini girin. Sistem TMDB'den tüm bilgileri çekip kart oluşturur.</p><button type="button" id="add-submit" style="${ui.btnStyle}margin-top:8px;">Kart Oluştur</button>`);
    root.style.zIndex = Z.modal;
    root.querySelector("#add-submit").addEventListener("click", async () => {
      const imdb = root.querySelector("#add-imdb").value.trim();
      const tmdb = root.querySelector("#add-tmdb").value.trim();
      if (!imdb && !tmdb) { const e = root.querySelector("#add-err"); e.textContent = "IMDb veya TMDB ID gerekli."; e.style.display = "block"; return; }
      const btn = root.querySelector("#add-submit"); btn.disabled = true; btn.textContent = "İşleniyor...";
      try { await ui.API("/admin/movie-profiles", { method: "POST", body: { imdbId: imdb, tmdbId: tmdb ? parseInt(tmdb) : null } }); root.remove(); alert("Kart oluşturuldu."); onDone?.(); }
      catch (e) { const err = root.querySelector("#add-err"); err.textContent = e.message; err.style.display = "block"; btn.disabled = false; btn.textContent = "Kart Oluştur"; }
    });
  }

  async function openUserListsModal(userId, username) {
    await ensureUI2Ready();
    const root = document.createElement("div");
    root.id = "uui-user-lists-modal";
    root.style.cssText = `position:fixed;inset:0;background:rgba(0,0,0,0.9);z-index:${Z.cardModal};display:flex;align-items:flex-start;justify-content:center;padding:16px;overflow-y:auto;`;
    root.innerHTML = `<div style="background:#1f2937;border:1px solid #374151;border-radius:12px;max-width:900px;width:100%;padding:16px;margin:16px 0;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;position:sticky;top:0;background:#1f2937;padding:6px 0;z-index:2;"><strong style="color:#f3f4f6;">"${ui.esc(username)}" — Listeler ve Puanlar</strong><button type="button" id="uui-user-lists-close" style="background:transparent;border:none;color:#9ca3af;font-size:1.4rem;cursor:pointer;">✕</button></div><div id="uui-user-lists-body"><p style="color:#9ca3af;">Yükleniyor...</p></div></div>`;
    document.body.appendChild(root);
    root.querySelector("#uui-user-lists-close").addEventListener("click", () => root.remove());
    root.addEventListener("click", (e) => { if (e.target === root) root.remove(); });

    let currentPage = 1;
    let pageSize = 100;
    let cachedRatings = [];
    let userInfo = null;
    const body = root.querySelector("#uui-user-lists-body");
    const listLabel = { watched: "İzlediklerim", want: "İzleyeceklerim", wont: "İzlemeyeceklerim" };

    const renderPage = async () => {
      body.innerHTML = `<p style="color:#9ca3af;">Yükleniyor...</p>`;
      try {
        const listsUrl = `${API_BASE}/admin/user-lists/${userId}?page=${currentPage}&pageSize=${pageSize}`;
        const [listsRes, ratingsRes] = await Promise.all([
          fetch(listsUrl, { credentials: "include", headers: { ...adminAuthHeader() } }),
          currentPage === 1 ? fetch(`${API_BASE}/admin/user-ratings/${userId}`, { credentials: "include", headers: { ...adminAuthHeader() } }) : Promise.resolve(null)
        ]);
        if (!listsRes.ok) throw new Error(`HTTP ${listsRes.status}`);
        const listsData = await listsRes.json();
        if (currentPage === 1 && ratingsRes) {
          const ratingsData = ratingsRes.ok ? await ratingsRes.json() : { ratings: [] };
          cachedRatings = ratingsData.ratings || [];
        }
        userInfo = listsData.user || userInfo;
        const lists = listsData.lists || {};
        const pagination = listsData.pagination || {};
        const totalPages = Math.max(1, ...Object.values(pagination).map(x => Number(x.totalPages || 1)));
        const listSections = ["watched", "want", "wont"].map(lt => {
          const arr = lists[lt] || [];
          const total = Number(pagination[lt]?.total || 0);
          const rows = arr.map(it => `<div style="padding:6px 10px;border-bottom:1px solid #374151;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:0.8rem;"><input type="checkbox" data-admin-list-type="${lt}" data-admin-list-id="${ui.esc(it.movie_id)}" style="width:16px;height:16px;"><span style="color:#f3f4f6;min-width:0;flex:1;">${ui.esc(it.title_original || it.title_tr || it.movie_id)}${it.year ? ` (${it.year})` : ""}</span><span style="color:#9ca3af;font-weight:400;">${it.user_rating != null ? `Üye puanı: ${it.user_rating}` : "—"}</span></div>`).join("");
          return `<div style="margin-bottom:14px;"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;"><div style="color:#9ca3af;font-size:0.8rem;font-weight:600;">${listLabel[lt]} (${total}) · Sayfa ${currentPage}/${Math.max(1, Number(pagination[lt]?.totalPages || 1))}</div><div style="display:flex;gap:5px;"><button type="button" data-admin-list-remove="${lt}" style="${ui.btnSecondary}">Seçilenleri kaldır</button><button type="button" data-admin-list-clear="${lt}" style="padding:5px 8px;border:1px solid #f87171;background:transparent;color:#f87171;border-radius:4px;">Tümünü temizle</button></div></div><div style="background:#111827;border-radius:6px;overflow:hidden;">${rows || '<div style="padding:8px;color:#9ca3af;font-size:0.8rem;">Bu sayfada kayıt yok</div>'}</div></div>`;
        }).join("");
        const ratingsSection = `<div style="margin-top:14px;"><div style="color:#9ca3af;font-size:0.8rem;font-weight:600;margin-bottom:6px;">Puan kayıtları (${cachedRatings.length})</div><div style="background:#111827;border-radius:6px;overflow:hidden;max-height:300px;overflow-y:auto;">${cachedRatings.map(r => `<div style="padding:6px 10px;border-bottom:1px solid #374151;display:flex;justify-content:space-between;gap:8px;font-size:0.8rem;"><span style="color:#f3f4f6;flex:1;min-width:0;">${ui.esc(r.title_original || r.title_tr || r.movie_id)}${r.year ? ` (${r.year})` : ""}</span><span style="color:#9ca3af;font-weight:400;">Üye puanı: ${r.user_rating}</span></div>`).join("") || '<div style="padding:8px;color:#9ca3af;font-size:0.8rem;">Hiç puan yok</div>'}</div></div>`;
        body.innerHTML = `<div style="color:#9ca3af;font-size:0.75rem;margin-bottom:12px;">Kullanıcı: ${ui.esc(userInfo?.username || username)} · Kayıt #${userInfo?.register_number ?? ""} · Liste görünürlüğü: ${userInfo?.is_public ? "açık" : "gizli"} · Puan görünürlüğü: ${userInfo?.rating_visibility === "public" ? "açık" : "gizli"}</div><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px;"><label style="color:#9ca3af;font-size:.78rem;">Sayfa boyutu <select id="uui-user-list-size" style="${ui.inputStyle}">${[10,20,30,40,50,60,70,80,90,100].map(n => `<option value="${n}" ${n===pageSize?"selected":""}>${n}</option>`).join("")}</select></label><div style="display:flex;gap:6px;align-items:center;"><button type="button" id="uui-user-list-prev" ${currentPage<=1?"disabled":""} style="${ui.btnSecondary}">← Önceki</button><span style="color:#9ca3af;font-size:.8rem;">${currentPage}/${totalPages}</span><button type="button" id="uui-user-list-next" ${currentPage>=totalPages?"disabled":""} style="${ui.btnSecondary}">Sonraki →</button></div></div>${listSections}${ratingsSection}`;
        body.querySelector("#uui-user-list-size")?.addEventListener("change", e => { pageSize = Number(e.target.value); currentPage = 1; renderPage(); });
        body.querySelector("#uui-user-list-prev")?.addEventListener("click", () => { currentPage = Math.max(1, currentPage - 1); renderPage(); });
        body.querySelector("#uui-user-list-next")?.addEventListener("click", () => { currentPage = Math.min(totalPages, currentPage + 1); renderPage(); });
        const submitListTask = async (listType, selectedOnly) => {
          const movieIds = selectedOnly
            ? [...body.querySelectorAll(`[data-admin-list-type="${listType}"]:checked`)].map(input => input.dataset.adminListId)
            : null;
          if (selectedOnly && !movieIds.length) { alert("Önce kaldırılacak filmleri seçin."); return; }
          try {
            const previewBody = { taskType: "delete_list", userId, listType, action: "preview" };
            if (selectedOnly) previewBody.movieIds = movieIds;
            const preview = await ui.API("/admin/bulk/task", { method: "POST", body: previewBody });
            if (!preview.total) { alert("Bu işlem için kayıt bulunamadı."); return; }
            if (!confirm(`${preview.total} kayıt kaldırılacak. ${preview.ratedCount} puanlı kayıt rating_only listesinde korunacak. Devam edilsin mi?`)) return;
            const confirmBody = { ...previewBody, action: "confirm", expectedCount: preview.total, snapshotHash: preview.snapshotHash };
            const created = await ui.API("/admin/bulk/task", { method: "POST", body: confirmBody });
            await ui.API("/admin/bulk/run", { method: "POST", body: { taskId: created.taskId } });
            alert(selectedOnly ? `${created.total} kayıt kaldırma kuyruğuna alındı.` : `${preview.total} kayıtlık liste sıfırlama işlemi tek toplu görev olarak kuyruğa alındı.`);
            await renderPage();
          } catch (error) {
            alert(error.message || "Liste işlemi başlatılamadı.");
          }
        };
        body.querySelectorAll("[data-admin-list-remove]").forEach(button => button.addEventListener("click", () => submitListTask(button.dataset.adminListRemove, true)));
        body.querySelectorAll("[data-admin-list-clear]").forEach(button => button.addEventListener("click", () => submitListTask(button.dataset.adminListClear, false)));
      } catch (error) {
        body.innerHTML = `<p style="color:#f87171;">${ui.esc(error.message || error)}</p>`;
      }
    };
    await renderPage();
  }

  async function showAdminPanel() {
    await ensureUI2Ready();
    const me = ui.getCurrentUser();
    if (!me || !me.isAdmin) { alert("Bu panel yalnızca admin içindir."); return; }
    const root = document.createElement("div"); root.id = "uui-admin-panel";
    root.style.cssText = `position:fixed;inset:0;background:rgba(0,0,0,0.9);z-index:${Z.adminPanel};display:flex;align-items:flex-start;justify-content:center;padding:16px;overflow-y:auto;`;
    root.innerHTML = `<div style="background:#1f2937;border:1px solid #374151;border-radius:12px;max-width:1100px;width:100%;padding:16px;margin:24px 0;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;"><h2 style="margin:0;color:#f3f4f6;font-size:1.2rem;">Yönetim Paneli</h2><button type="button" id="uui-admin-close" style="background:transparent;border:none;color:#9ca3af;font-size:1.4rem;cursor:pointer;">✕</button></div><div style="display:flex;gap:6px;margin-bottom:14px;flex-wrap:wrap;"><button type="button" data-atab="users" class="uui-atab" style="flex:1;min-width:80px;padding:6px 8px;font-size:0.72rem;font-weight:600;border:1px solid #60a5fa;background:rgba(96,165,250,0.15);color:#60a5fa;border-radius:4px;cursor:pointer;">Kullanıcılar</button><button type="button" data-atab="user-lists" class="uui-atab" style="flex:1;min-width:80px;padding:6px 8px;font-size:0.72rem;font-weight:600;border:1px solid #34d399;background:rgba(52,211,153,0.1);color:#34d399;border-radius:4px;cursor:pointer;">Kullanıcı Listeleri</button><button type="button" data-atab="comments" class="uui-atab" style="flex:1;min-width:80px;padding:6px 8px;font-size:0.72rem;font-weight:600;border:1px solid #374151;background:transparent;color:#9ca3af;border-radius:4px;cursor:pointer;">Yorumlar</button><button type="button" data-atab="suggestions" class="uui-atab" style="flex:1;min-width:80px;padding:6px 8px;font-size:0.72rem;font-weight:600;border:1px solid #374151;background:transparent;color:#9ca3af;border-radius:4px;cursor:pointer;">Öneriler</button><button type="button" data-atab="d1-cards" class="uui-atab" style="flex:1;min-width:80px;padding:6px 8px;font-size:0.72rem;font-weight:600;border:1px solid #fbbf24;background:rgba(251,191,36,0.1);color:#fbbf24;border-radius:4px;cursor:pointer;">Veritabanı</button><button type="button" data-atab="csv-cards" class="uui-atab" style="flex:1;min-width:80px;padding:6px 8px;font-size:0.72rem;font-weight:600;border:1px solid #c084fc;background:rgba(192,132,252,0.1);color:#c084fc;border-radius:4px;cursor:pointer;">CSV Filmleri</button><button type="button" data-atab="bulk-tasks" class="uui-atab" style="flex:1;min-width:80px;padding:6px 8px;font-size:0.72rem;font-weight:600;border:1px solid #22d3ee;background:rgba(34,211,238,0.1);color:#22d3ee;border-radius:4px;cursor:pointer;">Toplu Görevler</button><button type="button" data-atab="external-lists" class="uui-atab" style="flex:1;min-width:80px;padding:6px 8px;font-size:0.72rem;font-weight:600;border:1px solid #a78bfa;background:rgba(167,139,250,0.1);color:#a78bfa;border-radius:4px;cursor:pointer;">Harici Listeler</button><button type="button" data-atab="hf-import" class="uui-atab" style="flex:1;min-width:80px;padding:6px 8px;font-size:0.72rem;font-weight:600;border:1px solid #22d3ee;background:rgba(34,211,238,0.1);color:#22d3ee;border-radius:4px;cursor:pointer;">Harici Liste Yükleme</button></div><div id="uui-admin-view"></div></div>`;
    document.body.appendChild(root);
    root.querySelector("#uui-admin-close").addEventListener("click", () => root.remove());
    root.addEventListener("click", (e) => { if (e.target === root) root.remove(); });
    const view = root.querySelector("#uui-admin-view"); let activeTab = "users"; let page = 1; let adminPageSize = 10;
    const loadTab = async () => {
      view.innerHTML = `<p style="color:#9ca3af;">Yükleniyor...</p>`;
      if (activeTab === "users") {
        try {
          const r = await ui.API(`/admin/users?page=${page}&pageSize=${adminPageSize}`);
          const { users, total } = r;
          view.innerHTML = `<div style="color:#9ca3af;font-size:0.85rem;margin-bottom:10px;">Toplam ${total} kullanıcı <label>Sayfa boyutu <select id="uui-admin-page-size" style="margin-left:4px;">${[10,20,30,40,50,60,70,80,90,100].map(n => `<option value="${n}" ${n===adminPageSize?"selected":""}>${n}</option>`).join("")}</select></label></div>${users.map(u => { const isSelf = u.id === me.userId; const isMainAdmin = u.register_number === 12345; const locked = isSelf || isMainAdmin; return `<div style="background:#111827;border:1px solid #374151;border-radius:8px;padding:10px;margin-bottom:8px;"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;"><div><strong style="color:#f3f4f6;">${ui.esc(u.username)}</strong> <span style="color:#60a5fa;">#${u.register_number}</span>${u.is_admin ? `<span style="color:#fbbf24;font-size:0.75rem;margin-left:6px;">ADMIN</span>` : ""}${isMainAdmin ? `<span style="color:#f87171;font-size:0.75rem;margin-left:6px;">ANA ADMIN</span>` : ""}${u.is_approved ? `<span style="color:#34d399;font-size:0.75rem;margin-left:6px;">ONAYLI</span>` : ""}${u.is_suspended ? `<span style="color:#f87171;font-size:0.75rem;margin-left:6px;">ASKIYA ALINMIŞ</span>` : ""}</div><div style="display:flex;gap:4px;flex-wrap:wrap;"><button type="button" data-act="details" data-id="${u.id}" style="${ui.btnSecondary}font-size:0.72rem;">Hesap Detayları</button><button type="button" data-act="message" data-id="${u.id}" data-name="${ui.esc(u.username)}" style="${ui.btnSecondary}font-size:0.72rem;">Mesaj Gönder</button>${locked ? `<span style="color:#9ca3af;font-size:0.72rem;">${isSelf ? "Kendi hesabınız" : "Ana admin"} — işlem yapılamaz</span>` : `<button type="button" data-act="approve" data-id="${u.id}" data-val="${u.is_approved ? 0 : 1}" style="${ui.btnSecondary}font-size:0.72rem;">${u.is_approved ? "Onayı Kaldır" : "Onayla"}</button><button type="button" data-act="suspend" data-id="${u.id}" data-val="${u.is_suspended ? 0 : 1}" style="${ui.btnSecondary}font-size:0.72rem;">${u.is_suspended ? "Askıdan Al" : "Askıya Al"}</button><button type="button" data-act="admin" data-id="${u.id}" data-val="${u.is_admin ? 0 : 1}" style="${ui.btnSecondary}font-size:0.72rem;">${u.is_admin ? "Admin Kaldır" : "Admin Yap"}</button><button type="button" data-act="delete" data-id="${u.id}" style="${ui.btnSecondary}color:#f87171;font-size:0.72rem;">Sil</button>`}</div></div></div>`; }).join("")}`;
          view.querySelector("#uui-admin-page-size")?.addEventListener("change", e => { adminPageSize = Number(e.target.value); page = 1; loadTab(); });
          view.querySelectorAll("[data-act]").forEach(b => b.addEventListener("click", async () => { const id = parseInt(b.dataset.id); const act = b.dataset.act; try { if (act === "details") { const card = b.closest('[style*="border-radius:8px"]'); const existing = card?.querySelector(".uui-user-details"); if (existing) { existing.remove(); return; } const u = users.find(x => Number(x.id) === id); if (!u || !card) return; const details = [`Kullanıcı: ${u.username || "—"}`, `Kayıt numarası: #${u.register_number ?? "—"}`, `Kullanıcı ID: ${u.id}`, `E-posta: ${u.email || "Kayıtlı değil"}`, `E-posta doğrulaması: ${u.is_email_verified ? "Doğrulanmış" : "Doğrulanmamış"}`, `Kayıt tarihi: ${u.created_at ? new Date(Number(u.created_at) * 1000).toLocaleString() : "Bilinmiyor"}`, `Hesap onayı: ${u.is_approved ? "Onaylı" : "Onay bekliyor"}`, `Hesap durumu: ${u.is_suspended ? "Askıya alınmış" : "Aktif"}`, `Admin: ${u.is_admin ? "Evet" : "Hayır"}`, `Profil: ${u.is_public ? "Herkese açık" : "Gizli"}`, `Puan görünürlüğü: ${u.rating_visibility || "Varsayılan"}`, `Askıya alınma tarihi: ${u.suspended_at ? new Date(Number(u.suspended_at) * 1000).toLocaleString() : "—"}`, `Ek yetkiler: ${(u.permissions || []).join(", ") || "Yok"}`]; const panel = document.createElement("div"); panel.className = "uui-user-details"; panel.style.cssText = "margin-top:10px;padding:10px;border:1px solid #374151;border-radius:6px;background:#0b1220;color:#d1d5db;font-size:.8rem;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere;"; panel.textContent = details.join("\n"); card.appendChild(panel); return; } else if (act === "message") { const content = prompt(`${b.dataset.name} kullanıcısına gönderilecek özel mesaj:`); if (content == null || !content.trim()) return; await ui.API(`/admin/users/${id}/message`, { method: "POST", body: { content } }); alert("Özel mesaj gönderildi."); return; } else if (act === "approve") await ui.API(`/admin/users/${id}`, { method: "PUT", body: { isApproved: b.dataset.val === "1" } }); else if (act === "suspend") await ui.API(`/admin/users/${id}`, { method: "PUT", body: { isSuspended: b.dataset.val === "1" } }); else if (act === "admin") await ui.API(`/admin/users/${id}`, { method: "PUT", body: { isAdmin: b.dataset.val === "1" } }); else if (act === "delete") { if (confirm("Kullanıcıyı silmek istediğinize emin misiniz?")) await ui.API(`/admin/users/${id}`, { method: "PUT", body: { deleted: true } }); } loadTab(); } catch (e) { alert(e.message); } }));
        } catch (e) { view.innerHTML = `<p style="color:#f87171;">${ui.esc(e.message)}</p>`; }
      } else if (activeTab === "user-lists") {
        try {
          const userListPage = Math.max(1, page);
          const r = await ui.API(`/admin/users?page=${userListPage}&pageSize=${adminPageSize}`);
          const { users, total, pageSize } = r;
          const totalPages = Math.max(1, Math.ceil(Number(total || 0) / Number(pageSize || 10)));
          view.innerHTML = `<div style="color:#9ca3af;font-size:0.85rem;margin-bottom:10px;">Listelerini ve puanlarını görmek istediğiniz kullanıcıyı seçin. Toplam ${total} kullanıcı (Sayfa ${userListPage}/${totalPages}) <label>Sayfa boyutu <select id="uui-admin-page-size" style="margin-left:4px;">${[10,20,30,40,50,60,70,80,90,100].map(n => `<option value="${n}" ${n===adminPageSize?"selected":""}>${n}</option>`).join("")}</select></label></div><div style="display:flex;flex-direction:column;gap:6px;">${users.map(u => `<button type="button" data-user-id="${u.id}" data-user-name="${ui.esc(u.username)}" style="text-align:left;padding:8px 12px;background:#111827;border:1px solid #374151;border-radius:6px;color:#f3f4f6;font-size:0.85rem;cursor:pointer;">${ui.esc(u.username)} <span style="color:#60a5fa;">#${u.register_number}</span>${u.is_admin ? ' <span style="color:#fbbf24;font-size:0.7rem;">ADMIN</span>' : ''}</button>`).join("")}</div><div style="display:flex;justify-content:space-between;margin-top:10px;"><button type="button" id="uui-users-prev" ${userListPage<=1?"disabled":""} style="${ui.btnSecondary}">← Önceki</button><span style="color:#9ca3af;font-size:.8rem;">${userListPage}/${totalPages}</span><button type="button" id="uui-users-next" ${userListPage>=totalPages?"disabled":""} style="${ui.btnSecondary}">Sonraki →</button></div>`;
          view.querySelector("#uui-admin-page-size")?.addEventListener("change", e => { adminPageSize = Number(e.target.value); page = 1; loadTab(); });
          view.querySelector("#uui-users-prev")?.addEventListener("click", () => { page = Math.max(1, page - 1); loadTab(); });
          view.querySelector("#uui-users-next")?.addEventListener("click", () => { page = Math.min(totalPages, page + 1); loadTab(); });
          view.querySelectorAll("[data-user-id]").forEach(b => { b.addEventListener("click", () => openUserListsModal(parseInt(b.dataset.userId, 10), b.dataset.userName)); });
        } catch (e) { view.innerHTML = `<p style="color:#f87171;">${ui.esc(e.message)}</p>`; }
      } else if (activeTab === "comments") {
        try { const r = await ui.API(`/admin/comments?status=pending`); const { comments } = r; view.innerHTML = comments.length ? comments.map(c => `<div style="background:#111827;border:1px solid #374151;border-radius:8px;padding:10px;margin-bottom:8px;"><div style="color:#9ca3af;font-size:0.75rem;margin-bottom:4px;">${ui.esc(c.username)} · ${ui.esc(c.movie_id)}</div><div style="color:#f3f4f6;font-size:0.85rem;margin-bottom:8px;">${ui.esc(c.content)}</div><div style="display:flex;gap:6px;"><button type="button" data-cact="approved" data-cid="${c.id}" style="${ui.btnSecondary}color:#34d399;font-size:0.72rem;">Onayla</button><button type="button" data-cact="rejected" data-cid="${c.id}" style="${ui.btnSecondary}color:#f87171;font-size:0.72rem;">Reddet</button></div></div>`).join("") : `<p style="color:#9ca3af;">Onay bekleyen yorum yok.</p>`; view.querySelectorAll("[data-cact]").forEach(b => b.addEventListener("click", async () => { try { await ui.API(`/admin/comments/${b.dataset.cid}`, { method: "PUT", body: { status: b.dataset.cact } }); loadTab(); } catch (e) { alert(e.message); } })); } catch (e) { view.innerHTML = `<p style="color:#f87171;">${ui.esc(e.message)}</p>`; }
      } else if (activeTab === "suggestions") {
        try { const r = await ui.API(`/admin/suggestions?status=pending`); const { suggestions } = r; view.innerHTML = suggestions.length ? suggestions.map(s => `<div style="background:#111827;border:1px solid #374151;border-radius:8px;padding:10px;margin-bottom:8px;"><div style="color:#9ca3af;font-size:0.75rem;">${ui.esc(s.username)} · ${ui.esc(s.movie_id)} · ${ui.esc(s.field)}</div><div style="color:#f3f4f6;font-size:0.85rem;margin:4px 0;">Önerilen: ${ui.esc(JSON.stringify(s.value))}</div><div style="display:flex;gap:6px;"><button type="button" data-sact="approved" data-sid="${s.id}" style="${ui.btnSecondary}color:#34d399;font-size:0.72rem;">Onayla</button><button type="button" data-sact="rejected" data-sid="${s.id}" style="${ui.btnSecondary}color:#f87171;font-size:0.72rem;">Reddet</button></div></div>`).join("") : `<p style="color:#9ca3af;">Onay bekleyen öneri yok.</p>`; view.querySelectorAll("[data-sact]").forEach(b => b.addEventListener("click", async () => { try { await ui.API(`/admin/suggestions/${b.dataset.sid}`, { method: "PUT", body: { status: b.dataset.sact } }); loadTab(); } catch (e) { alert(e.message); } })); } catch (e) { view.innerHTML = `<p style="color:#f87171;">${ui.esc(e.message)}</p>`; }
      } else if (activeTab === "d1-cards") {
        try {
          const r = await ui.API(`/admin/movie-profiles?page=${page}&pageSize=${adminPageSize}`);
          if (!r || !r.movies) { view.innerHTML = `<p style="color:#fbbf24;">Admin oturumu yenilenmeli — sağ üstteki ✏️ ikonundan token girin.</p>`; return; }
          const { movies, total, pageSize } = r;
          const totalPages = Math.max(1, Math.ceil(total / pageSize));
          view.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;"><div style="color:#9ca3af;font-size:0.85rem;">Veritabanında toplam ${total} kart (Sayfa ${page}/${totalPages}) <label>Sayfa boyutu <select id="uui-admin-page-size" style="margin-left:4px;">${[10,20,30,40,50,60,70,80,90,100].map(n => `<option value="${n}" ${n===adminPageSize?"selected":""}>${n}</option>`).join("")}</select></label></div><div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;"><label style="color:#9ca3af;font-size:.72rem;display:flex;align-items:center;gap:4px;"><input type="checkbox" id="uui-db-select-all"> Tümünü seç</label><button type="button" id="uui-db-refresh-selected" style="padding:4px 8px;font-size:0.72rem;border:1px solid #22d3ee;background:transparent;color:#22d3ee;border-radius:4px;cursor:pointer;">Seçilenleri Yenile</button><button type="button" id="uui-db-delete-selected" style="padding:4px 8px;font-size:0.72rem;border:1px solid #f87171;background:transparent;color:#f87171;border-radius:4px;cursor:pointer;">Seçilenleri Sil</button><button type="button" id="uui-add-manual" style="padding:4px 10px;font-size:0.72rem;border:1px solid #fbbf24;background:transparent;color:#fbbf24;border-radius:4px;cursor:pointer;">+ Manuel Kart Ekle</button></div></div>${movies.map(m => `<div style="background:#111827;border:1px solid #fbbf2433;border-radius:8px;padding:10px;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;"><input type="checkbox" data-select-db="${ui.esc(m.movie_id)}" aria-label="Kartı seç" style="width:18px;height:18px;"><div style="min-width:0;flex:1;"><div style="color:#f3f4f6;font-size:0.85rem;font-weight:600;">${ui.esc(m.title || m.movie_id)}${m.year ? ` <span style="color:#60a5fa;">(${m.year})</span>` : ""}</div><div style="color:#9ca3af;font-size:0.72rem;">TMDB ID: ${ui.esc(m.movie_id)}</div></div><div style="display:flex;gap:4px;flex-wrap:wrap;"><button type="button" data-open-d1="${ui.esc(m.movie_id)}" data-title="${ui.esc(m.title || "")}" style="padding:4px 10px;font-size:0.72rem;border:1px solid #fbbf24;background:transparent;color:#fbbf24;border-radius:4px;cursor:pointer;">Kartı Aç</button><button type="button" data-edit-d1="${ui.esc(m.movie_id)}" style="padding:4px 10px;font-size:0.72rem;border:1px solid #60a5fa;background:transparent;color:#60a5fa;border-radius:4px;cursor:pointer;">Düzenle</button><button type="button" data-del-d1="${ui.esc(m.movie_id)}" style="padding:4px 10px;font-size:0.72rem;border:1px solid #f87171;background:transparent;color:#f87171;border-radius:4px;cursor:pointer;">Sil</button></div></div>`).join("")}<div style="display:flex;justify-content:space-between;margin-top:10px;"><button type="button" id="uui-d1-prev" ${page <= 1 ? "disabled" : ""} style="${ui.btnSecondary}">← Önceki</button><span style="color:#9ca3af;font-size:0.8rem;">${page}/${totalPages}</span><button type="button" id="uui-d1-next" ${page >= totalPages ? "disabled" : ""} style="${ui.btnSecondary}">Sonraki →</button></div>`;
          view.querySelector("#uui-admin-page-size")?.addEventListener("change", e => { adminPageSize = Number(e.target.value); page = 1; loadTab(); });
          const selectedDbIds = () => [...view.querySelectorAll("[data-select-db]:checked")].map(input => input.dataset.selectDb);
          view.querySelector("#uui-db-select-all")?.addEventListener("change", e => {
            view.querySelectorAll("[data-select-db]").forEach(input => { input.checked = e.target.checked; });
          });
          view.querySelector("#uui-db-refresh-selected")?.addEventListener("click", async () => {
            const movieIds = selectedDbIds();
            if (!movieIds.length) { alert("Önce kart seçin."); return; }
            try {
              const created = await ui.API("/admin/bulk/task", { method: "POST", body: { taskType: "refresh_cards", movieIds, targetCount: 250 } });
              await ui.API("/admin/bulk/run", { method: "POST", body: { taskId: created.taskId } });
              alert(`${created.total} kart yenileme kuyruğuna alındı. Toplu Görevler sekmesinden izleyebilirsiniz.`);
            } catch (error) { alert(error.message); }
          });
          view.querySelector("#uui-db-delete-selected")?.addEventListener("click", async () => {
            const movieIds = selectedDbIds();
            if (!movieIds.length) { alert("Önce kart seçin."); return; }
            if (!confirm(`${movieIds.length} veritabanı kartı silme kuyruğuna alınsın mı? Üye listeleri ve puan kayıtları korunur.`)) return;
            try {
              const created = await ui.API("/admin/bulk/task", { method: "POST", body: { taskType: "delete_cards", target: JSON.stringify(movieIds) } });
              await ui.API("/admin/bulk/run", { method: "POST", body: { taskId: created.taskId } });
              alert(`${created.total} kart silme kuyruğuna alındı. Toplu Görevler sekmesinden izleyebilirsiniz.`);
              loadTab();
            } catch (error) { alert(error.message); }
          });
          view.querySelectorAll("[data-approve-csv]").forEach(b => b.addEventListener("click", async () => { b.disabled = true; b.textContent = "Onaylanıyor..."; try { await ui.API("/admin/csv-cards/approve", { method: "POST", body: { userId: Number(b.dataset.userId), listType: b.dataset.listType, movieId: b.dataset.movieId } }); loadTab(); } catch (e) { alert(e.message); b.disabled = false; b.textContent = "Onayla"; } }));
          view.querySelectorAll("[data-open-d1]").forEach(b => b.addEventListener("click", () => openAdminCardModal(b.dataset.openD1, b.dataset.title)));
          view.querySelectorAll("[data-edit-d1]").forEach(b => b.addEventListener("click", () => openEditCardModal(b.dataset.editD1, loadTab)));
          view.querySelectorAll("[data-del-d1]").forEach(b => b.addEventListener("click", async () => { if (!confirm(`TMDB #${b.dataset.delD1} kartını silmek istiyor musunuz?`)) return; try { await ui.API(`/admin/movie-profiles/${b.dataset.delD1}`, { method: "DELETE" }); loadTab(); } catch (e) { alert(e.message); } }));
          view.querySelector("#uui-add-manual")?.addEventListener("click", () => openManualAddModal(loadTab));
          view.querySelector("#uui-d1-prev")?.addEventListener("click", () => { page--; loadTab(); });
          view.querySelector("#uui-d1-next")?.addEventListener("click", () => { page++; loadTab(); });
        } catch (e) { view.innerHTML = `<p style="color:#f87171;">${ui.esc(e.message)}</p>`; }
      } else if (activeTab === "csv-cards") {
        try {
          const r = await ui.API(`/admin/csv-cards?page=${page}&pageSize=${adminPageSize}`);
          if (!r || !r.cards) { view.innerHTML = `<p style="color:#fbbf24;">Admin oturumu yenilenmeli.</p>`; return; }
          const { cards, total, pageSize } = r;
          const totalPages = Math.max(1, Math.ceil(total / pageSize));
          const currentUser = ui.getCurrentUser?.();
          const canApproveCsv = !!currentUser?.isAdmin || (Array.isArray(currentUser?.permissions) && (currentUser.permissions.includes("csv_cards_bulk_open") || currentUser.permissions.includes("csv_import_cards")));
          view.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;"><div style="color:#9ca3af;font-size:0.85rem;">CSV'den toplam ${total} film (Sayfa ${page}/${totalPages}) <label>Sayfa boyutu <select id="uui-admin-page-size" style="margin-left:4px;">${[10,20,30,40,50,60,70,80,90,100].map(n => `<option value="${n}" ${n===adminPageSize?"selected":""}>${n}</option>`).join("")}</select></label></div><div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;"><label style="color:#9ca3af;font-size:.72rem;display:flex;align-items:center;gap:4px;"><input type="checkbox" id="uui-csv-select-all"> Tümünü seç</label><button type="button" id="uui-csv-create-selected" style="padding:4px 7px;font-size:0.68rem;border:1px solid #22d3ee;background:transparent;color:#22d3ee;border-radius:4px;cursor:pointer;">Eksik Kartları Oluştur</button><button type="button" id="uui-csv-refresh-selected" style="padding:4px 7px;font-size:0.68rem;border:1px solid #60a5fa;background:transparent;color:#60a5fa;border-radius:4px;cursor:pointer;">Kartları Yenile</button><button type="button" id="uui-csv-remove-selected" style="padding:4px 7px;font-size:0.68rem;border:1px solid #fbbf24;background:transparent;color:#fbbf24;border-radius:4px;cursor:pointer;">Listelerden Kaldır</button><button type="button" id="uui-csv-delete-selected" style="padding:4px 7px;font-size:0.68rem;border:1px solid #f87171;background:transparent;color:#f87171;border-radius:4px;cursor:pointer;">Kartları Sil</button><button type="button" id="uui-add-manual2" style="padding:4px 10px;font-size:0.72rem;border:1px solid #fbbf24;background:transparent;color:#fbbf24;border-radius:4px;cursor:pointer;">+ Manuel Kart Ekle</button></div></div>${cards.map(c => `<div data-csv-row="${ui.esc(c.imdb_id || c.tmdb_id || '')}" style="background:#111827;border:1px solid #c084fc33;border-radius:8px;padding:10px;margin-bottom:6px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;"><input type="checkbox" data-select-csv data-user-id="${ui.esc(c.user_id)}" data-list-type="${ui.esc(c.list_type)}" data-movie-id="${ui.esc(c.movie_id)}" aria-label="CSV kaydını seç" ${(c.source_status || c.source) === "csv_pending" ? "disabled" : ""} style="width:18px;height:18px;"><div style="min-width:0;flex:1;"><div data-csv-title style="color:#f3f4f6;font-size:0.85rem;font-weight:600;">${ui.esc(c.title_original || c.title_tr || c.movie_id)}${c.year ? ` <span style="color:#60a5fa;">(${c.year})</span>` : ""}</div><div style="color:#9ca3af;font-size:0.72rem;">${c.imdb_id ? "IMDb: " + ui.esc(c.imdb_id) : ""} · ${ui.esc(c.username)} · ${ui.esc(c.list_type)}${(c.source_status || c.source) === "csv_pending" ? " · Onay bekliyor" : " · Onaylı bilgi kaynağı"}${c.tmdb_id ? " · TMDB: " + ui.esc(c.tmdb_id) : " · Kart yok"}${c.user_rating != null ? " · Üye puanı: " + c.user_rating : ""}</div></div><div data-csv-actions style="display:flex;gap:4px;flex-wrap:wrap;">${(c.source_status || c.source) === "csv_pending" && canApproveCsv ? `<button type="button" data-approve-csv data-user-id="${ui.esc(c.user_id)}" data-list-type="${ui.esc(c.list_type)}" data-movie-id="${ui.esc(c.movie_id)}" style="padding:4px 10px;font-size:0.72rem;border:1px solid #22c55e;background:transparent;color:#22c55e;border-radius:4px;cursor:pointer;">Onayla</button>` : ""}${(c.source_status || c.source) === "csv_pending" ? "" : (c.tmdb_id ? `<button type="button" data-open-d1="${ui.esc(c.tmdb_id)}" data-title="${ui.esc(c.title_original || c.title_tr || "")}" style="padding:4px 10px;font-size:0.72rem;border:1px solid #c084fc;background:transparent;color:#c084fc;border-radius:4px;cursor:pointer;">Kartı Aç</button><button type="button" data-edit-d1="${ui.esc(c.tmdb_id)}" style="padding:4px 10px;font-size:0.72rem;border:1px solid #60a5fa;background:transparent;color:#60a5fa;border-radius:4px;cursor:pointer;">Düzenle</button><button type="button" data-del-d1="${ui.esc(c.tmdb_id)}" style="padding:4px 10px;font-size:0.72rem;border:1px solid #f87171;background:transparent;color:#f87171;border-radius:4px;cursor:pointer;">Kartı Sil</button>` : (c.imdb_id ? `<button type="button" data-create-from-csv="${ui.esc(String(c.imdb_id).replace(/^tt/, ''))}" data-row-key="${ui.esc(c.imdb_id)}" style="padding:4px 10px;font-size:0.72rem;border:1px solid #fbbf24;background:transparent;color:#fbbf24;border-radius:4px;cursor:pointer;">Kartı Oluştur</button>` : ""))}</div></div>`).join("")}<div style="display:flex;justify-content:space-between;margin-top:10px;"><button type="button" id="uui-csv-prev" ${page <= 1 ? "disabled" : ""} style="${ui.btnSecondary}">← Önceki</button><span style="color:#9ca3af;font-size:0.8rem;">${page}/${totalPages}</span><button type="button" id="uui-csv-next" ${page >= totalPages ? "disabled" : ""} style="${ui.btnSecondary}">Sonraki →</button></div>`;
          view.querySelector("#uui-admin-page-size")?.addEventListener("change", e => { adminPageSize = Number(e.target.value); page = 1; loadTab(); });
          view.querySelector("#uui-csv-select-all")?.addEventListener("change", e => {
            view.querySelectorAll("[data-select-csv]").forEach(input => { if (!input.disabled) input.checked = e.target.checked; });
          });
          const selectedCsvRows = () => [...view.querySelectorAll("[data-select-csv]:checked:not(:disabled)")].map(input => ({
            userId: Number(input.dataset.userId),
            listType: input.dataset.listType,
            movieId: input.dataset.movieId
          }));
          const startCsvTask = async (taskType, confirmText) => {
            const rows = selectedCsvRows();
            if (!rows.length) { alert("Önce CSV kaydı seçin."); return; }
            if (confirmText && !confirm(`${rows.length} kayıt için ${confirmText} işlemi kuyruğa alınsın mı?`)) return;
            try {
              const created = await ui.API("/admin/bulk/task", { method: "POST", body: { taskType, rows } });
              await ui.API("/admin/bulk/run", { method: "POST", body: { taskId: created.taskId } });
              alert(`${created.total} öğe kuyruğa alındı. Toplu Görevler sekmesinden izleyebilirsiniz.`);
            } catch (error) { alert(error.message); }
          };
          view.querySelector("#uui-csv-create-selected")?.addEventListener("click", () => startCsvTask("create_csv_cards", "eksik kart oluşturma"));
          view.querySelector("#uui-csv-refresh-selected")?.addEventListener("click", () => startCsvTask("refresh_csv_cards", "kart yenileme"));
          view.querySelector("#uui-csv-remove-selected")?.addEventListener("click", () => startCsvTask("remove_csv_cards", "CSV kayıtlarını listelerden kaldırma"));
          view.querySelector("#uui-csv-delete-selected")?.addEventListener("click", () => startCsvTask("delete_csv_cards", "TMDB kartlarını silme"));
          view.querySelectorAll("[data-approve-csv]").forEach(b => b.addEventListener("click", async () => { b.disabled = true; b.textContent = "Onaylanıyor..."; try { await ui.API("/admin/csv-cards/approve", { method: "POST", body: { userId: Number(b.dataset.userId), listType: b.dataset.listType, movieId: b.dataset.movieId } }); loadTab(); } catch (e) { alert(e.message); b.disabled = false; b.textContent = "Onayla"; } }));
          view.querySelectorAll("[data-open-d1]").forEach(b => b.addEventListener("click", () => openAdminCardModal(b.dataset.openD1, b.dataset.title)));
          view.querySelectorAll("[data-edit-d1]").forEach(b => b.addEventListener("click", () => openEditCardModal(b.dataset.editD1, loadTab)));
          view.querySelectorAll("[data-del-d1]").forEach(b => b.addEventListener("click", async () => { if (!confirm(`TMDB #${b.dataset.delD1} kartını silmek istiyor musunuz?`)) return; try { await ui.API(`/admin/movie-profiles/${b.dataset.delD1}`, { method: "DELETE" }); loadTab(); } catch (e) { alert(e.message); } }));
          view.querySelectorAll("[data-create-from-csv]").forEach(b => b.addEventListener("click", async () => { const imdbId = b.dataset.createFromCsv; if (!imdbId) return; const orig = b.textContent; b.disabled = true; b.textContent = "İşleniyor..."; try { const r = await ui.API(`/user/refresh-card/${encodeURIComponent(imdbId)}`, { method: "POST" }); const rowEl = b.closest("[data-csv-row]"); const actionsEl = rowEl?.querySelector("[data-csv-actions]"); if (actionsEl && r?.tmdbId) { actionsEl.innerHTML = `<button type="button" data-open-d1="${ui.esc(String(r.tmdbId))}" data-title="${ui.esc(r.movie?.original_title || r.movie?.title || "")}" style="padding:4px 10px;font-size:0.72rem;border:1px solid #c084fc;background:transparent;color:#c084fc;border-radius:4px;cursor:pointer;">Kartı Aç</button><button type="button" data-edit-d1="${ui.esc(String(r.tmdbId))}" style="padding:4px 10px;font-size:0.72rem;border:1px solid #60a5fa;background:transparent;color:#60a5fa;border-radius:4px;cursor:pointer;">Düzenle</button><button type="button" data-del-d1="${ui.esc(String(r.tmdbId))}" style="padding:4px 10px;font-size:0.72rem;border:1px solid #f87171;background:transparent;color:#f87171;border-radius:4px;cursor:pointer;">Kartı Sil</button>`; actionsEl.querySelectorAll("[data-open-d1]").forEach(x => x.addEventListener("click", () => openAdminCardModal(x.dataset.openD1, x.dataset.title))); actionsEl.querySelectorAll("[data-edit-d1]").forEach(x => x.addEventListener("click", () => openEditCardModal(x.dataset.editD1, loadTab))); actionsEl.querySelectorAll("[data-del-d1]").forEach(x => x.addEventListener("click", async () => { if (!confirm(`TMDB #${x.dataset.delD1} kartını silmek istiyor musunuz?`)) return; try { await ui.API(`/admin/movie-profiles/${x.dataset.delD1}`, { method: "DELETE" }); loadTab(); } catch (e) { alert(e.message); } })); const titleEl = rowEl.querySelector("[data-csv-title]"); if (titleEl && r.movie) titleEl.innerHTML = `${ui.esc(r.movie.original_title || r.movie.title || "")}${r.movie.year ? ` <span style="color:#60a5fa;">(${r.movie.year})</span>` : ""}`; } else { loadTab(); } } catch (e) { alert(e.message); b.disabled = false; b.textContent = orig; } }));
          view.querySelector("#uui-add-manual2")?.addEventListener("click", () => openManualAddModal(loadTab));
          view.querySelector("#uui-csv-prev")?.addEventListener("click", () => { page--; loadTab(); });
          view.querySelector("#uui-csv-next")?.addEventListener("click", () => { page++; loadTab(); });
        } catch (e) { view.innerHTML = `<p style="color:#f87171;">${ui.esc(e.message)}</p>`; }
      } else if (activeTab === "external-lists") {
        view.innerHTML = `<div style="color:#9ca3af;font-size:.82rem;margin-bottom:8px;">İçe aktarılan veri kümelerini ve kayıtlarını yönetebilirsiniz.</div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;"><select id="uui-external-dataset" style="${ui.inputStyle};min-width:220px;flex:1;"><option value="">Veri kümesi seçin</option></select><button type="button" id="uui-external-refresh" style="${ui.btnSecondary}">Yenile</button></div><div id="uui-external-rows" style="color:#9ca3af;font-size:.82rem;">Yükleniyor...</div>`;
        const datasetSelect = view.querySelector("#uui-external-dataset");
        const rowsEl = view.querySelector("#uui-external-rows");
        let externalPage = 1;
        const loadExternalRows = async () => {
          const dataset = datasetSelect.value;
          if (!dataset) { rowsEl.textContent = "Önce veri kümesi seçin."; return; }
          try {
            const result = await ui.API(`/admin/hf-import/dataset-rows?dataset=${encodeURIComponent(dataset)}&page=${externalPage}&pageSize=20&_refresh=${Date.now()}`);
            const totalPages = Math.max(1, Math.ceil(Number(result.total || 0) / Number(result.pageSize || 20)));
            rowsEl.innerHTML = `<div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:8px;"><span>${ui.esc(dataset)} · ${result.total} kayıt · Sayfa ${externalPage}/${totalPages}</span><div style="display:flex;gap:5px;align-items:center;"><label style="font-size:.72rem;color:#9ca3af;display:flex;align-items:center;gap:4px;"><input type="checkbox" id="uui-external-select-all"> Tümünü seç</label><button type="button" id="uui-external-remove" style="${ui.btnSecondary}">Seçilenleri listeden kaldır</button><button type="button" id="uui-external-delete" style="padding:5px 8px;border:1px solid #f87171;background:transparent;color:#f87171;border-radius:4px;">Tüm veri kümesini sil</button></div></div>${(result.rows||[]).map(row => `<div style="display:flex;align-items:center;gap:8px;padding:7px;background:#111827;border-bottom:1px solid #374151;"><input type="checkbox" data-external-id="${ui.esc(row.movie_id)}"><div style="min-width:0;flex:1;"><div style="color:#f3f4f6;">${ui.esc(row.title_original || row.movie_id)}${row.year ? ` (${row.year})` : ""}</div><div style="font-size:.72rem;color:#9ca3af;">${ui.esc(row.movie_id)} · IMDb ${ui.esc(row.imdb_id || "—")} · TMDB ${ui.esc(row.tmdb_id || "—")}</div></div></div>`).join("") || '<div style="padding:8px;">Kayıt bulunamadı.</div>'}<div style="display:flex;justify-content:space-between;margin-top:8px;"><button type="button" id="uui-external-prev" ${externalPage<=1?"disabled":""} style="${ui.btnSecondary}">← Önceki</button><span>${externalPage}/${totalPages}</span><button type="button" id="uui-external-next" ${externalPage>=totalPages?"disabled":""} style="${ui.btnSecondary}">Sonraki →</button></div>`;
            rowsEl.querySelector("#uui-external-select-all")?.addEventListener("change", e => {
              rowsEl.querySelectorAll("[data-external-id]").forEach(input => { input.checked = e.target.checked; });
            });
            rowsEl.querySelector("#uui-external-prev")?.addEventListener("click",()=>{externalPage=Math.max(1,externalPage-1);loadExternalRows();});
            rowsEl.querySelector("#uui-external-next")?.addEventListener("click",()=>{externalPage=Math.min(totalPages,externalPage+1);loadExternalRows();});
            rowsEl.querySelector("#uui-external-remove")?.addEventListener("click",async()=>{
              const movieIds=[...rowsEl.querySelectorAll("[data-external-id]:checked")].map(x=>x.dataset.externalId);
              if(!movieIds.length){alert("Önce kayıt seçin.");return;}
              if(!confirm(`${movieIds.length} kayıt ${dataset} veri kümesinden kaldırılsın mı?`))return;
              try{const created=await ui.API("/admin/bulk/task",{method:"POST",body:{taskType:"remove_external_import",sourceDataset:dataset,movieIds}});await ui.API("/admin/bulk/run",{method:"POST",body:{taskId:created.taskId}});alert(`${created.total} kayıt kuyruğa alındı. Toplu Görevler sekmesinden izleyin.`);}catch(error){alert(error.message);}
            });
            rowsEl.querySelector("#uui-external-delete")?.addEventListener("click",async()=>{
              if(!confirm(`"${dataset}" veri kümesindeki ${result.total} kayıt ve bu veri kümesine ait import geçmişi silinsin mi? Bu işlem geri alınamaz.`))return;
              try{const created=await ui.API("/admin/bulk/task",{method:"POST",body:{taskType:"delete_external_import",sourceDataset:dataset,expectedCount:Number(result.total||0)}});await ui.API("/admin/bulk/run",{method:"POST",body:{taskId:created.taskId}});alert(`${created.total} işlem kuyruğa alındı. Toplu Görevler sekmesinden izleyin.`);}catch(error){alert(error.message);}
            });
          } catch(error) { rowsEl.textContent=error.message || "Veri kümesi kayıtları alınamadı."; }
        };
        const loadDatasets = async () => {
          try {
            const result=await ui.API(`/admin/hf-import/datasets?_refresh=${Date.now()}`);
            const datasets=result.datasets||[];
            const previous=datasetSelect.value;
            datasetSelect.innerHTML='<option value="">Veri kümesi seçin</option>'+datasets.map(item=>`<option value="${ui.esc(item.source_dataset)}">${ui.esc(item.source_dataset)} (${Number(item.row_count||0)})</option>`).join("");
            if(previous && datasets.some(item=>item.source_dataset===previous)) datasetSelect.value=previous;
            else if(datasets.length) datasetSelect.value=datasets[0].source_dataset;
            await loadExternalRows();
          } catch(error) { rowsEl.textContent=error.message || "Veri kümeleri alınamadı."; }
        };
        datasetSelect.addEventListener("change",()=>{externalPage=1;loadExternalRows();});
        const externalRefreshButton = view.querySelector("#uui-external-refresh");
        externalRefreshButton.addEventListener("click", async () => {
          const oldText = externalRefreshButton.textContent;
          externalRefreshButton.disabled = true;
          externalRefreshButton.textContent = "Yenileniyor...";
          externalPage = 1;
          rowsEl.textContent = "Harici liste ve kayıtlar yeniden yükleniyor...";
          try { await loadDatasets(); }
          finally { externalRefreshButton.disabled = false; externalRefreshButton.textContent = oldText; }
        });
        await loadDatasets();
      } else if (activeTab === "bulk-tasks") {
        view.innerHTML = `<div style="padding:10px;background:#111827;border:1px solid #374151;border-radius:8px;margin-bottom:12px;">
          <div style="font-weight:600;color:#f3f4f6;margin-bottom:8px;">Kalıcı toplu görev oluştur</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <select id="uui-bulk-type" style="${ui.inputStyle};min-width:150px;">
              <option value="refresh_cards">Veritabanı kartlarını yenile</option>
              <option value="create_cards">Eksik kartları oluştur</option>
            </select>
            <select id="uui-bulk-count" style="${ui.inputStyle};min-width:100px;">
              <option value="250">250 film</option>
              <option value="2000">2.000 film</option>
              <option value="all">Tüm filmler</option>
            </select>
            <button type="button" id="uui-bulk-create" style="${ui.btnStyle}">Görev oluştur ve başlat</button>
            <button type="button" id="uui-bulk-refresh" style="${ui.btnSecondary}">Yenile</button>
          </div>
          <div id="uui-bulk-message" style="font-size:.78rem;color:#9ca3af;margin-top:8px;">Görevler D1 uygulama veritabanında saklanır; Cloudflare Cron zamanlayıcısı kesintiden sonra devam eder.</div>
        </div><div id="uui-bulk-list" style="color:#9ca3af;font-size:.82rem;">Görevler yükleniyor...</div>`;

        const listEl = view.querySelector("#uui-bulk-list");
        const messageEl = view.querySelector("#uui-bulk-message");
        let pollTimer = null;
        let pollBusy = false;
        const schedulePoll = () => {
          if (pollTimer || pollBusy || activeTab !== "bulk-tasks" || !document.body.contains(root)) return;
          pollTimer = setTimeout(async () => {
            pollTimer = null;
            if (pollBusy || activeTab !== "bulk-tasks" || !document.body.contains(root)) return;
            pollBusy = true;
            try {
              const current = await ui.API("/admin/bulk/tasks");
              for (const task of (current.tasks || []).filter(item => item.status === "running")) {
                await ui.API("/admin/bulk/step", { method: "POST", body: { taskId: task.id } });
              }
            } catch (error) {
              messageEl.textContent = error.message || "Görev ilerlemesi alınamadı.";
            } finally {
              pollBusy = false;
              await loadTasks();
            }
          }, 2500);
        };
        const loadTasks = async () => {
          try {
            const result = await ui.API("/admin/bulk/tasks");
            const tasks = result.tasks || [];
            listEl.innerHTML = tasks.length ? tasks.map(task => {
              const statusLabel = {
                pending: "Bekliyor", running: "Çalışıyor", completed: "Tamamlandı",
                failed: "Hata", cancelled: "İptal edildi"
              }[task.status] || task.status;
              const percent = Number(task.total) > 0
                ? Math.min(100, Math.floor(Number(task.done || 0) * 100 / Number(task.total)))
                : 100;
              return `<div style="padding:9px;margin:7px 0;background:#111827;border:1px solid #374151;border-radius:7px;">
                <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;">
                  <strong style="color:#f3f4f6;">${ui.esc(task.task_type)} · ${ui.esc(statusLabel)}</strong>
                  <span style="color:#9ca3af;">${Number(task.done||0)}/${Number(task.total||0)} · Hata: ${Number(task.failed||0)}</span>
                </div>
                <div style="height:6px;background:#374151;border-radius:5px;margin:8px 0;overflow:hidden;">
                  <div style="height:6px;width:${percent}%;background:#22d3ee;"></div>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  ${task.status === "pending" ? `<button type="button" data-bulk-run="${ui.esc(task.id)}" style="${ui.btnSecondary}">Başlat</button>` : ""}
                  ${task.status === "running" ? `<button type="button" data-bulk-cancel="${ui.esc(task.id)}" style="${ui.btnSecondary}">İptal</button>` : ""}
                  ${task.status === "failed" ? `<button type="button" data-bulk-resume="${ui.esc(task.id)}" style="${ui.btnSecondary}">Hatalıları yeniden dene</button>` : ""}
                </div>
              </div>`;
            }).join("") : "Henüz toplu görev yok.";
            listEl.querySelectorAll("[data-bulk-run]").forEach(button => button.addEventListener("click", async () => {
              try { await ui.API("/admin/bulk/run", { method: "POST", body: { taskId: button.dataset.bulkRun } }); await loadTasks(); }
              catch (error) { messageEl.textContent = error.message; }
            }));
            listEl.querySelectorAll("[data-bulk-cancel]").forEach(button => button.addEventListener("click", async () => {
              if (!confirm("Bu görevin kalan öğeleri iptal edilsin mi?")) return;
              try { await ui.API("/admin/bulk/task/cancel", { method: "POST", body: { taskId: button.dataset.bulkCancel } }); await loadTasks(); }
              catch (error) { messageEl.textContent = error.message; }
            }));
            listEl.querySelectorAll("[data-bulk-resume]").forEach(button => button.addEventListener("click", async () => {
              try { await ui.API("/admin/bulk/task/resume", { method: "POST", body: { taskId: button.dataset.bulkResume } }); await loadTasks(); }
              catch (error) { messageEl.textContent = error.message; }
            }));
            if (tasks.some(task => task.status === "running")) schedulePoll();
          } catch (error) {
            listEl.textContent = error.message || "Görevler alınamadı.";
          }
        };
        view.querySelector("#uui-bulk-refresh").addEventListener("click", loadTasks);
        view.querySelector("#uui-bulk-create").addEventListener("click", async () => {
          const button = view.querySelector("#uui-bulk-create");
          button.disabled = true;
          try {
            const taskType = view.querySelector("#uui-bulk-type").value;
            const targetCount = view.querySelector("#uui-bulk-count").value;
            const created = await ui.API("/admin/bulk/task", {
              method: "POST",
              body: { taskType, targetCount }
            });
            await ui.API("/admin/bulk/run", {
              method: "POST",
              body: { taskId: created.taskId }
            });
            messageEl.textContent = `Görev kuyruğa alındı: ${created.total} film.`;
            await loadTasks();
          } catch (error) {
            messageEl.textContent = error.message || "Görev oluşturulamadı.";
          } finally {
            button.disabled = false;
          }
        });
        await loadTasks();
      } else if (activeTab === "hf-import") {
        view.innerHTML = `<div style="color:#9ca3af;font-size:0.85rem;margin-bottom:10px;">CSV dosyası otomatik olarak parçalara ayrılır. Toplam satır sayısı için sabit bir uygulama sınırı yoktur; her parça 1–10.000 satır olabilir. Oturum bilgisi kaydedilir; devam etmek için aynı dosyayı yeniden seçin.</div><div style="background:#111827;border:1px solid #374151;border-radius:8px;padding:10px;margin-bottom:10px;"><strong style="color:#e5e7eb;">Beklenen CSV sütunları</strong><div id="hf-expected-columns" style="font-size:.78rem;color:#cbd5e1;margin-top:5px;line-height:1.6;">Merkezi ayar şeması yükleniyor...</div><div style="font-size:.75rem;color:#fbbf24;margin-top:6px;">Sütun adları büyük-küçük harf dahil birebir eşleşmelidir. Benzer ama farklı yazılmış adlar otomatik eşleştirilmez.</div></div><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px;"><input type="file" id="hf-file" class="disfilm-file-picker" accept=".csv,text/csv"><label style="font-size:.72rem;color:#9ca3af;display:flex;align-items:center;gap:4px;" title="1–10.000 satır; yeni değer sonraki parçadan itibaren uygulanır">Parça satırı (1–10.000) <input id="hf-chunk-size" type="number" min="1" max="10000" step="1" value="100" style="width:86px;${ui.inputStyle}"></label></div><div style="background:#111827;border:1px solid #374151;border-radius:8px;padding:10px;margin:10px 0;"><strong style="color:#e5e7eb;font-size:.82rem;">Uzak URL / Hugging Face CSV aktarımı · Sunucudan sunucuya</strong><input id="hf-remote-url" type="url" placeholder="https://huggingface.co/datasets/VefaEser/film-kesif-data/blob/main/imdb_tmdb_tam_arsiv.csv" style="${ui.inputStyle};width:100%;margin:8px 0;"><div id="hf-remote-auth-fields" style="display:flex;gap:8px;flex-wrap:wrap;"><select id="hf-remote-auth" style="${ui.inputStyle};max-width:140px;"><option value="none">Kimlik doğrulama yok</option><option value="basic">Basic Auth</option><option value="bearer">Bearer token</option></select><input id="hf-remote-user" placeholder="Kullanıcı adı" style="${ui.inputStyle};flex:1;min-width:120px;"><input id="hf-remote-pass" type="password" placeholder="Parola" style="${ui.inputStyle};flex:1;min-width:120px;"><input id="hf-remote-token" type="password" placeholder="Bearer token" style="${ui.inputStyle};flex:1;min-width:120px;"></div><input id="hf-remote-hf-token" type="password" autocomplete="off" placeholder="Private Hugging Face depo tokenı (isteğe bağlı)" style="${ui.inputStyle};width:100%;margin-top:7px;"><button type="button" id="hf-remote-load" style="${ui.btnStyle};margin-top:8px;">URL'yi incele ve aktar</button><div id="hf-remote-status" style="font-size:.75rem;color:#9ca3af;margin-top:6px;">Public depolarda token gerekmez. Private depo için HF token girin veya Vercel HF_TOKEN kullanın.</div></div><div id="hf-file-progress" style="margin-bottom:12px;"></div><div id="hf-saved-sessions" style="margin-bottom:12px;color:#9ca3af;font-size:.78rem;">Kayıtlı aktarım oturumları yükleniyor...</div><div style="border-top:1px solid #374151;padding-top:10px;margin-top:8px;color:#9ca3af;font-size:.8rem;">Eski Colab / Hugging Face chunk aktarımı</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0;"><input id="hf-dataset" placeholder="source_dataset (ör. film_test_candidate7.csv)" style="${ui.inputStyle}"><input id="hf-revision" placeholder="source_revision (commit SHA, opsiyonel)" style="${ui.inputStyle}"><input id="hf-chunks" type="number" min="1" step="1" required placeholder="Toplam chunk sayısı" style="${ui.inputStyle}"><input id="hf-rows" type="number" min="1" placeholder="Toplam satır (opsiyonel)" style="${ui.inputStyle}"></div><input id="hf-headers" type="text" placeholder="CSV başlıkları (virgülle ayrılmış; Colab ilk satırını buraya yapıştırın)" style="${ui.inputStyle};width:100%;margin:0 0 8px;"><button type="button" id="hf-start" style="${ui.btnStyle}margin-bottom:10px;">Yeni Import Başlat</button><div id="hf-status" style="font-size:0.8rem;color:#9ca3af;">Yükleniyor...</div>`;
        const fileInput = view.querySelector("#hf-file");
        if (fileInput) window.DISFILM_UPDATE_FILE_INPUT?.(fileInput);
        const fileProgress = view.querySelector("#hf-file-progress");
        let cachedAdminCsvSchema = null;
        let archiveImportEnabled = false;
        const archiveImportControlIds = ["hf-file", "hf-chunk-size", "hf-remote-url", "hf-remote-auth", "hf-remote-user", "hf-remote-pass", "hf-remote-token", "hf-remote-hf-token", "hf-remote-load", "hf-dataset", "hf-revision", "hf-chunks", "hf-rows", "hf-headers", "hf-start"];
        for (const id of archiveImportControlIds) {
          const control = view.querySelector(`#${id}`);
          if (control) control.disabled = true;
        }
        const expectedColumnsEl = view.querySelector("#hf-expected-columns");
        ui.API("/admin/hf-import/schema").then(result => {
          cachedAdminCsvSchema = result;
          archiveImportEnabled = result.writeEnabled === true;
          for (const id of archiveImportControlIds) {
            const control = view.querySelector(`#${id}`);
            if (control) control.disabled = !archiveImportEnabled;
          }
          const fields = result.schema?.fields || [];
          if (expectedColumnsEl) expectedColumnsEl.innerHTML = fields.map(field => `<div><strong>${ui.esc(field.key)}</strong> <span style="color:#9ca3af;">(${ui.esc((field.headers || []).join(" / "))})</span> → ${ui.esc(field.target || field.key)} · ${ui.esc(field.converter || field.type || "text")} — ${ui.esc(field.description || "")}</div>`).join("");
          if (result.writeEnabled === false) {
            const notice = document.createElement("div");
            notice.style.cssText = "border:1px solid #a16207;background:#422006;color:#fde68a;border-radius:8px;padding:11px;margin:0 0 12px;font-size:.82rem;line-height:1.5;";
            notice.textContent = `CSV arşiv yüklemeleri geçici olarak duraklatıldı. ${result.pauseReason || "Turso salt okunur modda."} Bu aşamada yeni dosya yüklenmeyecek; mevcut global arşiv Turso'dan okunmaya devam edecek.`;
            view.insertBefore(notice, view.firstChild);
          }
          updateRemoteAuthControls();
        }).catch(error => {
          if (expectedColumnsEl) expectedColumnsEl.textContent = `Şema yüklenemedi: ${error.message}`;
          const notice = document.createElement("div");
          notice.style.cssText = "border:1px solid #991b1b;background:#450a0a;color:#fecaca;border-radius:8px;padding:11px;margin:0 0 12px;font-size:.82rem;line-height:1.5;";
          notice.textContent = "CSV aktarım şeması doğrulanamadı. Güvenlik için yeni arşiv yüklemeleri devre dışı bırakıldı.";
          view.insertBefore(notice, view.firstChild);
        });
        const startAdminCsvImport = async source => {
          const name = source.name, size = source.size;
          let parsed, session, schemaResult = null, running = false, stopRequested = false, cancelRequested = false, wakeRetryWait = null, lastErrorCount = -1;
          const loadFieldErrors = async sessionId => {
            let host = fileProgress.querySelector("#hf-field-errors");
            if (!host || !sessionId) return;
            try {
              const report = await ui.API(`/admin/hf-import/file/errors?id=${encodeURIComponent(sessionId)}`);
              host = fileProgress.querySelector("#hf-field-errors");
              if (!host) return;
              const total = Number(report.totalErrors || 0);
              if (!total) { host.innerHTML = ""; return; }
              const rows = (report.errors || []).map(error => `<tr><td>${Number(error.rowNumber || 0)}</td><td>${ui.esc(error.csvColumn)}</td><td>${ui.esc(error.mappedField)}</td><td>${ui.esc(error.errorType)} (${ui.esc(error.expectedType)})</td><td>${ui.esc(error.safeValue)}</td><td>${error.action === "cleared" ? "Alan temizlendi" : "Mevcut değer korundu"}</td></tr>`).join("");
              host.innerHTML = `<details><summary style="cursor:pointer;color:#fbbf24;margin-top:8px;">Ayrıntılı alan hata raporu: ${total.toLocaleString("tr-TR")} hata · ${Number(report.shown || 0)} örnek</summary><div style="overflow-x:auto;margin-top:6px;"><table style="width:100%;border-collapse:collapse;font-size:.72rem;text-align:left;"><thead><tr><th>Satır</th><th>CSV sütunu</th><th>Eşlenen alan</th><th>Hata türü</th><th>Güvenli değer</th><th>Uygulanan işlem</th></tr></thead><tbody>${rows}</tbody></table></div>${report.truncated ? `<p style="color:#fbbf24;margin-top:6px;">Toplam hata sayısı daha yüksek; raporda ilk ${Number(report.shown || 0)} güvenli örnek gösteriliyor.</p>` : ""}</details>`;
            } catch (error) {
              host.textContent = `Ayrıntılı hata raporu yüklenemedi: ${error.message}`;
            }
          };
          const refreshFieldErrors = (sessionId, count) => {
            const nextCount = Number(count || 0);
            if (nextCount === lastErrorCount) return;
            lastErrorCount = nextCount;
            loadFieldErrors(sessionId).catch(() => {});
          };
          const draw = (state, note = "") => {
            const done = Number(state?.next_row || 0), total = Number(state?.total_rows || parsed?.totalRows || 0);
            const pct = total ? Math.min(100, Math.floor(done * 100 / total)) : 0;
            fileProgress.innerHTML = `<div style="background:#111827;border:1px solid #374151;border-radius:8px;padding:10px;color:#e5e7eb;font-size:.78rem;"><div style="display:flex;justify-content:space-between;gap:8px;"><strong>${ui.esc(name)}</strong><span>${pct}%</span></div><div style="height:8px;background:#374151;border-radius:8px;overflow:hidden;margin:8px 0;"><div style="height:100%;width:${pct}%;background:#22d3ee;"></div></div><div>Toplam: ${total.toLocaleString("tr-TR")} · Bekleyen: ${Math.max(0,total-done).toLocaleString("tr-TR")} · Başarılı: ${Number(state?.inserted_rows || 0).toLocaleString("tr-TR")} · Atlanan satır: ${Number(state?.skipped_rows || 0).toLocaleString("tr-TR")} · Hatalı alan: ${Number(state?.invalid_fields || 0).toLocaleString("tr-TR")} · Parça hatası: ${state?.error_log ? "1+" : state?.status === "failed" ? "1+" : "0"}</div><div style="color:#9ca3af;margin-top:4px;">Durum: ${ui.esc(state?.status || "hazırlanıyor")} · Otomatik devam: açık · Son başarılı parça: ${state?.last_success_at ? new Date(Number(state.last_success_at)*1000).toLocaleString("tr-TR") : "Henüz yok"} ${note}</div>${state?.error_log ? `<div style="color:#f87171;margin-top:4px;">Son hata: ${ui.esc(state.error_log)}</div>` : ""}<div id="hf-field-errors"></div><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;"><button type="button" id="hf-file-stop" style="${ui.btnSecondary}" ${state?.status !== "running" ? "disabled" : ""}>Durdur ve kaydet</button><button type="button" id="hf-file-cancel" style="${ui.btnSecondary}color:#f87171;border-color:#f87171;" ${["completed", "cancelled"].includes(state?.status) ? "disabled" : ""}>İptal et</button><button type="button" id="hf-file-resume" style="${ui.btnSecondary}" ${running || ["completed", "cancelled"].includes(state?.status) ? "disabled" : ""}>Hemen devam et</button></div></div>`;
            refreshFieldErrors(state?.id, state?.invalid_fields);
            fileProgress.querySelector("#hf-file-stop").onclick = async () => {
              stopRequested = true;
              if (wakeRetryWait) wakeRetryWait();
              if (running) draw(session, "Durdurma isteği alındı; devam eden parça güvenli biçimde tamamlanınca kayıt durdurulacak.");
              if (!running && session?.status === "running") {
                try { await ui.API("/admin/hf-import/file/stop", { method: "POST", body: { sessionId: session.id } }); session = (await ui.API(`/admin/hf-import/file/status?id=${encodeURIComponent(session.id)}`)).session; draw(session, "Kaydedildi; aynı dosyayla daha sonra devam edebilirsiniz."); }
                catch (err) { draw(session, `Durdurma hatası: ${ui.esc(err.message)}`); }
              }
            };
            fileProgress.querySelector("#hf-file-cancel").onclick = async () => {
              if (!confirm("Aktarımı iptal etmek istiyor musunuz? Kaydedilen global kayıtlar korunur; bu aktarım devam ettirilemez.")) return;
              cancelRequested = true;
              if (wakeRetryWait) wakeRetryWait();
              if (!running && session && !["completed", "cancelled"].includes(session.status)) {
                try { await ui.API("/admin/hf-import/file/cancel", { method: "POST", body: { sessionId: session.id } }); session = (await ui.API(`/admin/hf-import/file/status?id=${encodeURIComponent(session.id)}`)).session; draw(session, "İptal edildi; kaydedilmiş kayıtlar korundu."); }
                catch (err) { draw(session, `İptal hatası: ${ui.esc(err.message)}`); }
              }
            };
            fileProgress.querySelector("#hf-file-resume").onclick = () => run();
          };
          const run = async () => {
            if (running || !parsed || !session || ["completed", "cancelled", "failed"].includes(session.status)) return;
            running = true; stopRequested = false; cancelRequested = false;
            try {
              if (session.status !== "running") {
                const resumed = await ui.API("/admin/hf-import/file/start", { method: "POST", body: { fileHash: parsed.hash, fileName: name, fileSize: size, totalRows: parsed.totalRows, sourceDataset: source.sourceUrlIdentity ? `remote:${source.sourceUrlIdentity}` : name, sourceRevision: source.sourceRevision || null, sourceUrlIdentity: source.sourceUrlIdentity || null, headers: parsed.headers, confirmMatchingOnly: source.confirmMatchingOnly === true } });
                session = resumed.session;
                if (session.status === "completed") { draw(session, "Aktarım zaten tamamlanmış."); return; }
              }
              const chunkControl = view.querySelector("#hf-chunk-size");
              const requestedChunk = Number(chunkControl?.value || 100);
              const maxChunkRows = Number(schemaResult?.schema?.maxChunkRows || 10000);
              const chunkSize = Number.isFinite(requestedChunk) ? Math.max(1, Math.min(maxChunkRows, Math.floor(requestedChunk))) : 100;
              if (chunkControl) chunkControl.value = String(chunkSize);
              const resumeAt = Number(session.next_row);
              let sourceIndex = 0, chunkStart = resumeAt, rows = [];
              const maxBytes = Number(schemaResult?.schema?.maxChunkBytes || 3500000);
              const sendRows = async () => {
                if (!rows.length) return;
                const chunkPayload = { sessionId: session.id, chunkIndex: chunkStart, startRow: chunkStart, rows, confirmMatchingOnly: source.confirmMatchingOnly === true };
                let chunkSent = false, lastChunkError = null;
                for (let attempt = 0; attempt < 6 && !chunkSent; attempt++) {
                  try { await ui.API("/admin/hf-import/file/chunk", { method: "POST", body: chunkPayload }); chunkSent = true; }
                  catch (chunkError) {
                    lastChunkError = chunkError;
                    const networkFailure = /failed to fetch|network|timeout|timed out| bağlantı/i.test(String(chunkError?.message || chunkError));
                    if (!networkFailure || attempt === 5) break;
                    const delay = Math.min(30000, 2000 * (2 ** attempt));
                    draw(session, `Bağlantı hatası; ${Math.ceil(delay / 1000)} saniye sonra aynı parça güvenli biçimde tekrar denenecek (${attempt + 1}/6).`);
                    await new Promise(resolve => { const timer = setTimeout(() => { wakeRetryWait = null; resolve(); }, delay); wakeRetryWait = () => { clearTimeout(timer); wakeRetryWait = null; resolve(); }; });
                    if (stopRequested || cancelRequested) break;
                  }
                }
                if (!chunkSent) { if (stopRequested || cancelRequested) return; throw lastChunkError || new Error("Parça gönderilemedi; aktarım durduruldu."); }
                const status = await ui.API(`/admin/hf-import/file/status?id=${encodeURIComponent(session.id)}`);
                session = status.session; draw(session);
                chunkStart = Number(session.next_row || 0); rows = [];
              };
              for await (const record of source.iterate()) {
                if (sourceIndex < resumeAt) { sourceIndex++; continue; }
                if (stopRequested || cancelRequested) break;
                const candidate = [...rows, { _raw_csv: record }];
                const candidateBytes = new TextEncoder().encode(JSON.stringify({ sessionId: session.id, chunkIndex: chunkStart, startRow: chunkStart, rows: candidate })).byteLength;
                if (rows.length && (candidate.length > chunkSize || candidateBytes > maxBytes)) await sendRows();
                rows.push({ _raw_csv: record });
                sourceIndex++;
                if (rows.length >= chunkSize) await sendRows();
              }
              if (rows.length && !stopRequested && !cancelRequested) await sendRows();
              if (!stopRequested && !cancelRequested && Number(session.next_row) !== Number(session.total_rows)) {
                throw new Error(`CSV satır sayısı değişmiş veya eksik okundu: ${session.next_row}/${session.total_rows}`);
              }
              if (cancelRequested) {
                await ui.API("/admin/hf-import/file/cancel", { method: "POST", body: { sessionId: session.id } });
                session = (await ui.API(`/admin/hf-import/file/status?id=${encodeURIComponent(session.id)}`)).session;
              } else if (stopRequested && session.status === "running") {
                await ui.API("/admin/hf-import/file/stop", { method: "POST", body: { sessionId: session.id } });
                session = (await ui.API(`/admin/hf-import/file/status?id=${encodeURIComponent(session.id)}`)).session;
              }
              draw(session, session.status === "completed" ? "Aktarım tamamlandı." : session.status === "stopped" ? "Kaydedildi; aynı dosyayla sonra devam edebilirsiniz." : "");
            } catch (err) {
              if (session?.id) { try { await ui.API("/admin/hf-import/file/error", { method: "POST", body: { sessionId: session.id, error: err.message } }); session = (await ui.API(`/admin/hf-import/file/status?id=${encodeURIComponent(session.id)}`)).session; } catch {} }
              draw(session, `Hata: ${ui.esc(err.message)} — aynı dosyayla tekrar deneyebilirsiniz.`);
            }
            finally { running = false; const b = fileProgress.querySelector("#hf-file-resume"); if (b) b.disabled = ["completed", "cancelled"].includes(session?.status); }
          };
          try {
            fileProgress.textContent = "CSV başlık satırı okunuyor; dosyanın tamamı henüz belleğe alınmıyor...";
            const headerPreview = await source.readHeaders();
            schemaResult = cachedAdminCsvSchema || await ui.API("/admin/hf-import/schema");
            const schemaFields = schemaResult.schema?.fields || [];
            const chunkSizeInput = view.querySelector("#hf-chunk-size");
            if (chunkSizeInput) chunkSizeInput.max = String(schemaResult.schema?.maxChunkRows || 10000);
            const expectedEl = view.querySelector("#hf-expected-columns");
            if (expectedEl) expectedEl.textContent = schemaFields.map(field => (field.headers || []).join(" / ")).join(" · ");
            const headerParams = new URLSearchParams(); headerPreview.forEach(header => headerParams.append("header", header));
            const headerResult = await ui.API(`/admin/hf-import/schema?${headerParams.toString()}`);
            const headerReview = headerResult.headerReview || {};
            const matchedHeaders = headerReview.matching || [];
            const missingHeaders = (headerReview.missing || []).map(field => `${field.key} (${field.description || (field.headers || []).join(" / ")})`);
            const unknownHeaders = headerReview.unknown || [];
            if (!matchedHeaders.length) throw new Error("CSV içinde tanınan hiçbir sütun yok. Başlıkları düzeltin.");
            const review = document.createElement("div"); review.style.cssText = "border:1px solid #4b5563;border-radius:8px;padding:10px;margin:8px 0;color:#e5e7eb;font-size:.78rem;";
            review.innerHTML = `<strong>CSV sütun kontrolü</strong><p style="color:#34d399;margin:6px 0;">Eşleşen sütunlar (${matchedHeaders.length}): ${ui.esc(matchedHeaders.join(", ") || "Yok")}</p><p style="color:#fbbf24;margin:6px 0;">Eksik alan grupları (${missingHeaders.length}): ${ui.esc(missingHeaders.join("; ") || "Yok")}</p><p style="color:#f87171;margin:6px 0;">Tanınmayan sütunlar (${unknownHeaders.length}): ${ui.esc(unknownHeaders.join(", ") || "Yok")}</p>`;
            source.confirmMatchingOnly = missingHeaders.length > 0 || unknownHeaders.length > 0;
            if (source.confirmMatchingOnly) review.innerHTML += `<p style="color:#fbbf24;">Bilinmeyen sütunlar yok sayılır; eksik/boş/geçersiz değerler mevcut güvenilir alanları silmez.</p><button type="button" id="hf-csv-stop" style="${ui.btnStyle}margin-right:6px;">Dosyayı düzeltmek için durdur</button><button type="button" id="hf-csv-continue" style="${ui.btnStyle}">Eşleşen sütunlarla devam et</button>`;
            else review.innerHTML += `<button type="button" id="hf-csv-continue" style="${ui.btnStyle}">Kontrolü onayla ve devam et</button>`;
            fileProgress.replaceChildren(review);
            const approved = await new Promise(resolve => { const stopButton = review.querySelector("#hf-csv-stop"); const continueButton = review.querySelector("#hf-csv-continue"); if (stopButton) stopButton.onclick = () => resolve(false); if (continueButton) continueButton.onclick = () => resolve(true); });
            if (!approved) { fileProgress.insertAdjacentHTML("beforeend", `<p style="color:#fbbf24;">Aktarım başlatılmadı. CSV dosyasını düzeltip yeniden seçin.</p>`); return; }
            if (source.serverSide) {
              fileProgress.textContent = "Uzak CSV Vercel üzerinden Turso arşivine aktarılıyor; dosya içeriği bu cihaza gönderilmiyor...";
              const started = await ui.API("/admin/hf-import/remote/import/start", { method: "POST", body: { url: source.remoteUrl, auth: source.remoteAuth || {}, identity: source.sourceUrlIdentity, version: source.sourceRevision, size, headers: headerPreview, confirmMatchingOnly: source.confirmMatchingOnly === true } });
              session = started.session;
              let bytesRead = Number(started.bytesRead || 0), totalBytes = Number(started.totalBytes || size), rowsProcessed = Number(started.rowsProcessed || session?.next_row || 0);
              const renderRemoteProgress = (complete, note = "") => {
                const pct = totalBytes ? Math.min(100, Math.floor(bytesRead * 100 / totalBytes)) : 0;
                fileProgress.innerHTML = `<div style="background:#111827;border:1px solid #374151;border-radius:8px;padding:10px;color:#e5e7eb;font-size:.78rem;"><div style="display:flex;justify-content:space-between;gap:8px;"><strong>${ui.esc(name)}</strong><span>${pct}%</span></div><div style="height:8px;background:#374151;border-radius:8px;overflow:hidden;margin:8px 0;"><div style="height:100%;width:${pct}%;background:#22d3ee;"></div></div><div>Sunucuda okunan: ${(bytesRead/1024/1024).toFixed(1)} / ${(totalBytes/1024/1024).toFixed(1)} MB · İşlenen satır: ${rowsProcessed.toLocaleString("tr-TR")} · Hatalı alan: ${Number(session?.invalid_fields || 0).toLocaleString("tr-TR")}</div><div style="color:#9ca3af;margin-top:4px;">Durum: ${complete ? "Tamamlandı" : "Vercel → Turso arşiv aktarımı sürüyor"} · CSV içeriği telefona indirilmez. ${note}</div><div id="hf-field-errors"></div>${complete || stopRequested ? "" : `<button type="button" id="hf-remote-stop" style="${ui.btnSecondary};margin-top:8px;">Durdur ve kaydet</button>`}</div>`;
                refreshFieldErrors(session?.id, session?.invalid_fields);
                const stopButton = fileProgress.querySelector("#hf-remote-stop");
                if (stopButton) stopButton.onclick = async () => {
                  stopRequested = true;
                  stopButton.disabled = true;
                  if (wakeRetryWait) wakeRetryWait();
                  try {
                    await ui.API("/admin/hf-import/remote/import/stop", { method: "POST", body: { jobId: started.jobId } });
                    renderRemoteProgress(false, "Aktarım durduruldu ve sunucu tarafındaki ilerleme kaydedildi. Aynı URL ve sürümle daha sonra yeniden başlatabilirsiniz.");
                  } catch (error) {
                    stopRequested = false;
                    renderRemoteProgress(false, `Durdurma isteği tamamlanamadı: ${ui.esc(error.message)}`);
                  }
                };
              };
              renderRemoteProgress(false, started.resumed ? "Önceki aktarımın kaldığı yerden devam ediliyor." : "Aktarım başlatıldı.");
              let complete = started.completed === true;
              while (!complete && !stopRequested) {
                let result = null, lastError = null;
                for (let attempt = 0; attempt < 8 && !result; attempt++) {
                  try {
                    result = await ui.API("/admin/hf-import/remote/import/step", { method: "POST", body: { jobId: started.jobId, url: source.remoteUrl, auth: source.remoteAuth || {} } });
                  } catch (stepError) {
                    lastError = stepError;
                    if (stopRequested) break;
                    const retryable = /failed to fetch|network|timeout|timed out|zaman aşımı|ağ|502|503|504|bağlantı|başka bir Vercel isteği|başka bir istek tarafından işleniyor/i.test(String(stepError?.message || stepError));
                    if (!retryable || attempt === 7) throw stepError;
                    const delay = Math.min(30000, 1500 * (2 ** attempt));
                    renderRemoteProgress(false, `Bağlantı geçici olarak kesildi; aynı sunucu işi güvenle yeniden denenecek (${attempt + 1}/8, ${Math.ceil(delay/1000)} sn).`);
                    await new Promise(resolve => {
                      const timer = setTimeout(() => { wakeRetryWait = null; resolve(); }, delay);
                      wakeRetryWait = () => { clearTimeout(timer); wakeRetryWait = null; resolve(); };
                    });
                  }
                }
                if (stopRequested) break;
                if (!result) throw lastError || new Error("Uzak CSV aktarım adımı tamamlanamadı.");
                bytesRead = Number(result.bytesRead || bytesRead); totalBytes = Number(result.totalBytes || totalBytes); rowsProcessed = Number(result.rowsProcessed || rowsProcessed); session = result.session || session; complete = result.completed === true;
                renderRemoteProgress(complete);
              }
              if (stopRequested) renderRemoteProgress(false, "Aktarım durduruldu. Aynı URL ve sürümle yeniden başlatarak kaldığı yerden devam edebilirsiniz.");
              return;
            }
            // Kullanıcı başlık eşleşmesini onayladıktan sonra dosya akış halinde taranır;
            // tüm satırlar belleğe yüklenmez. Hash ve toplam satır sayısı ikinci geçişte hesaplanır.
            fileProgress.textContent = "Dosya akış halinde taranıyor; içerik özeti ve satır sayısı hesaplanıyor...";
            parsed = await source.scan();
            if (parsed.headers.join("\u0000") !== headerPreview.join("\u0000")) throw new Error("CSV başlıkları inceleme ile aktarım arasında değişti; dosyayı yeniden seçin.");
            if (!parsed.totalRows) throw new Error("CSV içinde veri satırı bulunamadı.");
            const started = await ui.API("/admin/hf-import/file/start", { method: "POST", body: { fileHash: parsed.hash, fileName: name, fileSize: size, totalRows: parsed.totalRows, sourceDataset: source.sourceUrlIdentity ? `remote:${source.sourceUrlIdentity}` : name, sourceRevision: source.sourceRevision || null, sourceUrlIdentity: source.sourceUrlIdentity || null, headers: parsed.headers, confirmMatchingOnly: source.confirmMatchingOnly === true } });
            session = started.session;
            draw(session, session.next_row ? "Önceki aktarım bulundu; kaldığı yerden sürdürülüyor." : "Aktarım başlatıldı.");
            if (session.status !== "completed") await run(); else draw(session, "Bu dosya daha önce tamamen aktarılmış.");
          } catch (err) { fileProgress.innerHTML = `<div style="color:#f87171;font-size:.8rem;">CSV hatası: ${ui.esc(err.message)}</div>`; }
        };
        fileInput?.addEventListener("change", async event => {
          if (!archiveImportEnabled) { event.target.value = ""; return; }
          const file = event.target.files?.[0];
          if (!file) return;
          await startAdminCsvImport({
            name: file.name, size: file.size,
            readHeaders: () => I.readCSVHeader(file),
            scan: () => I.scanAdminCSVFile(file),
            iterate: () => I.iterateAdminCSVRows(file)
          });
        });
        const remoteUrlInput = view.querySelector("#hf-remote-url");
        const remoteAuthFields = view.querySelector("#hf-remote-auth-fields");
        const remoteAuthMode = view.querySelector("#hf-remote-auth");
        const remoteUser = view.querySelector("#hf-remote-user");
        const remotePass = view.querySelector("#hf-remote-pass");
        const remoteToken = view.querySelector("#hf-remote-token");
        const remoteHfToken = view.querySelector("#hf-remote-hf-token");
        const remoteStatus = view.querySelector("#hf-remote-status");
        const updateRemoteAuthControls = () => {
          let isHF = false;
          try { const host = new URL(remoteUrlInput?.value || "").hostname.toLowerCase(); isHF = host === "huggingface.co" || host.endsWith(".huggingface.co"); } catch {}
          for (const control of [remoteAuthMode, remoteUser, remotePass, remoteToken]) if (control) control.disabled = !archiveImportEnabled || isHF;
          if (remoteHfToken) remoteHfToken.disabled = !archiveImportEnabled || !isHF;
          if (isHF) {
            if (remoteAuthMode) remoteAuthMode.value = "none";
            if (remoteUser) remoteUser.value = "";
            if (remotePass) remotePass.value = "";
            if (remoteToken) remoteToken.value = "";
            if (remoteStatus) remoteStatus.textContent = "Public depolarda token gerekmez. Private depo için Hugging Face tokenını yukarıya girin; girilen token yalnızca bu aktarım isteklerinde kullanılır ve kaydedilmez. Vercel HF_TOKEN da yedek olarak kullanılabilir.";
          } else {
            if (remoteHfToken) remoteHfToken.value = "";
            if (remoteStatus) remoteStatus.textContent = "Diğer HTTPS sunucuları için gerekiyorsa Basic Auth veya Bearer Auth seçin. Kimlik bilgileri kaydedilmez.";
          }
        };
        remoteUrlInput?.addEventListener("input", updateRemoteAuthControls);
        remoteUrlInput?.addEventListener("change", updateRemoteAuthControls);
        updateRemoteAuthControls();
        const updateRemoteAuthFields = () => {
          const mode = remoteAuthMode?.value || "none";
          if (remoteUser) remoteUser.hidden = mode !== "basic";
          if (remotePass) remotePass.hidden = mode !== "basic";
          if (remoteToken) remoteToken.hidden = mode !== "bearer";
        };
        remoteAuthMode?.addEventListener("change", updateRemoteAuthFields);
        updateRemoteAuthFields();
        view.querySelector("#hf-remote-load")?.addEventListener("click", async () => {
          if (!archiveImportEnabled) return;
          const remoteUrlRaw = view.querySelector("#hf-remote-url")?.value || "";
          let parsedRemoteUrl;
          try { parsedRemoteUrl = new URL(remoteUrlRaw.trim()); if (parsedRemoteUrl.protocol !== "https:" || !parsedRemoteUrl.hostname) throw new Error("invalid"); }
          catch { remoteStatus.textContent = "Geçerli bir CSV URL adresi girin. https:// ile başlayan tam adresi yapıştırın."; return; }
          const remoteUrl = parsedRemoteUrl.href;
          let isHF = false;
          try { const host = parsedRemoteUrl.hostname.toLowerCase(); isHF = host === "huggingface.co" || host.endsWith(".huggingface.co"); } catch {}
          const mode = isHF ? "none" : (remoteAuthMode?.value || "none");
          const auth = { mode };
          if (isHF && remoteHfToken?.value.trim()) auth.hfToken = remoteHfToken.value.trim();
          if (!isHF && mode === "basic") { auth.username = remoteUser?.value || ""; auth.password = remotePass?.value || ""; }
          if (!isHF && mode === "bearer") auth.token = remoteToken?.value || "";
          const button = view.querySelector("#hf-remote-load");
          button.disabled = true; remoteStatus.textContent = "Uzak sunucu güvenli bağlantı, boyut, sürüm ve Range desteği açısından inceleniyor...";
          try {
            const metadata = await ui.API("/admin/hf-import/remote/headers", { method: "POST", body: { url: remoteUrl, auth } });
            remoteStatus.textContent = `${metadata.fileName} · ${(metadata.size / 1024 / 1024).toFixed(1)} MB · ${metadata.etag || metadata.lastModified} · Sunucu taraflı aktarım hazır`;
            await startAdminCsvImport({
              name: metadata.fileName, size: metadata.size,
              sourceUrlIdentity: metadata.identity, sourceRevision: metadata.version,
              serverSide: true, remoteUrl, remoteAuth: auth,
              readHeaders: async () => metadata.headers
            });
          } catch (error) { remoteStatus.textContent = `Uzak aktarım hatası: ${error.message}`; }
          finally { button.disabled = false; }
        });
        const savedSessionsEl = view.querySelector("#hf-saved-sessions");
        const loadSavedSessions = async () => {
          try {
            const result = await ui.API("/admin/hf-import/file/sessions");
            const sessions = result.sessions || [];
            savedSessionsEl.innerHTML = sessions.length
              ? `<div style="font-weight:600;color:#e5e7eb;margin-bottom:5px;">Son kayıtlı dosya aktarımları</div>${sessions.map(item => {
                  const done = Number(item.next_row || 0), total = Number(item.total_rows || 0);
                  const pct = total ? Math.min(100, Math.floor(done * 100 / total)) : 0;
                  return `<div style="padding:7px;margin:5px 0;background:#111827;border:1px solid #374151;border-radius:6px;">`+
                    `<strong>${ui.esc(item.file_name || item.source_dataset || item.id)}</strong> · ${ui.esc(item.status)} · ${pct}% `+
                    `<span style="color:#9ca3af;">(${done.toLocaleString("tr-TR")}/${total.toLocaleString("tr-TR")})</span>`+
                    `<div style="color:#9ca3af;margin-top:3px;">Başarılı: ${Number(item.inserted_rows || 0).toLocaleString("tr-TR")} · Atlanan: ${Number(item.skipped_rows || 0).toLocaleString("tr-TR")} · Hatalı alan: ${Number(item.invalid_fields || 0).toLocaleString("tr-TR")} · Son hata: ${ui.esc(item.error_log || "yok")}</div><div style="color:#9ca3af;margin-top:3px;">Aynı dosyayı veya aynı URL/sürümü yeniden seçerek kaldığı yerden devam edebilirsiniz.</div></div>`;
                }).join("")}`
              : "Kayıtlı dosya aktarımı bulunamadı.";
          } catch (error) {
            savedSessionsEl.textContent = `Aktarım geçmişi alınamadı: ${error.message}`;
          }
        };
        await loadSavedSessions();
        const statusEl = view.querySelector("#hf-status");
        const loadJobs = async () => {
          try {
            const r = await ui.API("/admin/hf-import/status?list=1");
            const jobs = r.jobs || [];
            statusEl.innerHTML = jobs.length ? jobs.map(j => `<div style="background:#111827;border:1px solid #374151;border-radius:6px;padding:8px;margin-bottom:6px;"><strong>${ui.esc(j.id)}</strong> — ${ui.esc(j.integrityError ? "Geçersiz eski job" : (j.error_log ? `${j.status} · hata var` : j.status))} · ${Number(j.completed_chunks || 0)}/${Number(j.source_total_chunks || 0)} chunk · ${Number(j.inserted_rows || 0)} başarılı satır · ${Number(j.skipped_rows || 0)} atlanan · ${Number(j.invalid_fields || 0)} hatalı alan<div style="font-size:0.72rem;color:${j.integrityError || j.error_log ? "#fbbf24" : "#9ca3af"};">${ui.esc(j.integrityError || j.source_dataset)} · Son başarılı chunk: ${j.last_success_at ? new Date(Number(j.last_success_at)*1000).toLocaleString("tr-TR") : "henüz yok"}</div>${j.error_log ? `<div style="font-size:.72rem;color:#f87171;margin-top:3px;">Son hata: ${ui.esc(j.error_log)}</div>` : ""}</div>`).join("") : "Henüz import yok.";
          } catch (e) { statusEl.textContent = e.message; }
        };
        view.querySelector("#hf-start").addEventListener("click", async () => {
          const body = {
            sourceDataset: view.querySelector("#hf-dataset").value.trim(),
            sourceRevision: view.querySelector("#hf-revision").value.trim(),
            totalChunks: Number(view.querySelector("#hf-chunks").value),
            totalRows: view.querySelector("#hf-rows").value.trim() ? Number(view.querySelector("#hf-rows").value) : null,
            headers: view.querySelector("#hf-headers").value.split(",").map(value => value.trim()).filter(Boolean)
          };
          if (!body.sourceDataset) { alert("source_dataset gerekli."); return; }
          if (!Number.isSafeInteger(body.totalChunks) || body.totalChunks < 1) { alert("Toplam chunk sayısını pozitif bir tam sayı olarak girin."); return; }
          if (body.totalRows != null && (!Number.isSafeInteger(body.totalRows) || body.totalRows < 1)) { alert("Toplam satır sayısı pozitif bir tam sayı olmalı."); return; }
          if (!body.headers.length) { alert("İlk CSV satırındaki sütun adlarını virgülle ayırarak girin."); return; }
          try {
            const params = new URLSearchParams(); body.headers.forEach(header => params.append("header", header));
            const schemaCheck = await ui.API(`/admin/hf-import/schema?${params.toString()}`);
            const review = schemaCheck.headerReview || {};
            if (!review.matching?.length) { alert("CSV içinde tanınan hiçbir sütun yok. Başlıkları düzeltin."); return; }
            if (review.unknown?.length || review.missing?.length) {
              const summary = `Eşleşen: ${review.matching.join(", ") || "yok"}\nEksik: ${(review.missing || []).map(x => x.key).join(", ") || "yok"}\nBilinmeyen: ${review.unknown.join(", ") || "yok"}\n\nBilinmeyen sütunlar yok sayılacak. Eşleşen sütunlarla devam edilsin mi?`;
              if (!confirm(summary)) return;
              body.confirmMatchingOnly = true;
            }
            const r = await ui.API("/admin/hf-import/start", { method: "POST", body });
            alert("Job oluşturuldu: " + r.jobId); await loadJobs();
          } catch (e) { alert(e.message); }
        });
        loadJobs();
      }
    };
    root.querySelectorAll(".uui-atab").forEach(b => b.addEventListener("click", () => { activeTab = b.dataset.atab; page = 1; root.querySelectorAll(".uui-atab").forEach(x => { x.style.border = "1px solid #374151"; x.style.background = "transparent"; x.style.color = "#9ca3af"; }); const colors = { users: "#60a5fa", "user-lists": "#34d399", comments: "#60a5fa", suggestions: "#60a5fa", "d1-cards": "#fbbf24", "csv-cards": "#c084fc", "bulk-tasks": "#22d3ee", "external-lists": "#a78bfa", "hf-import": "#22d3ee" }; b.style.border = `1px solid ${colors[activeTab]}`; b.style.background = `rgba(${activeTab === "d1-cards" ? "251,191,36" : activeTab === "csv-cards" ? "192,132,252" : activeTab === "hf-import" ? "34,211,238" : activeTab === "user-lists" ? "52,211,153" : "96,165,250"},0.15)`; b.style.color = colors[activeTab]; loadTab(); }));
    loadTab();
  }

  window.UserUI.showAdminPanel = showAdminPanel;
  window.UserUI.openEditCardModal = openEditCardModal;
  window.UserUI.openAdminCardModal = openAdminCardModal;
  window.UserUI.openManualAddModal = openManualAddModal;
  window.UserUI.openUserListsModal = openUserListsModal;
})();
