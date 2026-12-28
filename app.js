document.getElementById('fetchBtn').addEventListener('click', fetchMovieData);

// Ücretsiz CORS Proxy üzerinden HTML çekme fonksiyonu
async function fetchHtmlViaProxy(targetUrl) {
    const proxyUrl = `https://allorigins.win{encodeURIComponent(targetUrl)}`;
    const response = await fetch(proxyUrl);
    if (!response.ok) throw new Error('Proxy bağlantı hatası');
    const data = await response.json();
    return data.contents;
}

// HTML içindeki __NEXT_DATA__ JSON bloğunu ayıklama
function extractNextData(htmlString) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, 'text/html');
    const scriptTag = doc.getElementById('__NEXT_DATA__');
    if (!scriptTag) throw new Error('IMDb veri yapısı bulunamadı (Bot korumasına takılmış olabilir).');
    return JSON.parse(scriptTag.textContent);
}

async function fetchMovieData() {
    const imdbId = document.getElementById('imdbIdInput').value.trim();
    const statusEl = document.getElementById('status');
    const resultEl = document.getElementById('result');

    if (!/^tt\d+$/.test(imdbId)) {
        statusEl.textContent = 'Lütfen geçerli bir IMDb ID girin (Örn: tt0111161).';
        return;
    }

    statusEl.textContent = 'IMDb verileri ve Aile Rehberi çekiliyor, lütfen bekleyin...';
    resultEl.classList.add('hidden');
    resultEl.innerHTML = '';

    try {
        // Ana sayfa ve Aile Rehberi sayfasını paralel olarak çek
        const [mainHtml, pgHtml] = await Promise.all([
            fetchHtmlViaProxy(`https://imdb.com{imdbId}/`),
            fetchHtmlViaProxy(`https://imdb.com{imdbId}/parentalguide/`)
        ]);

        const mainJson = extractNextData(mainHtml);
        const pgJson = extractNextData(pgHtml);

        const above = mainJson.props.pageProps.aboveTheFoldData;
        const mainCol = mainJson.props.pageProps.mainColumnData;

        // 1. Temel Bilgiler
        const originalTitle = above.originalTitleText?.text || above.titleText?.text || 'Bilinmiyor';
        const year = above.releaseYear?.year || 'Bilinmiyor';
        const rating = above.ratingsSummary?.aggregateRating || 'N/A';
        const voteCount = above.ratingsSummary?.voteCount?.toLocaleString('tr-TR') || '0';
        const posterUrl = above.primaryImage?.url || '';

        // 2. Ülke ve Türler
        const countries = mainCol.countriesOfOrigin?.countries?.map(c => c.text).join(', ') || 'Bilinmiyor';
        const genres = above.genres?.genres?.map(g => g.text).join(', ') || 'Bilinmiyor';

        // 3. Sahne Görselleri (İlk 8 görsel)
        const sceneImages = (mainCol.titleMainImages?.edges || [])
            .map(edge => edge.node?.url)
            .filter(Boolean)
            .slice(0, 8);

        // 4. Aile Rehberi (Seviye, Açıklama ve Spoilerlar)
        const categories = pgJson.props.pageProps.contentData?.categories || [];

        renderUI({
            originalTitle,
            year,
            rating,
            voteCount,
            posterUrl,
            countries,
            genres,
            sceneImages,
            categories
        });

        statusEl.textContent = 'Veriler başarıyla yüklendi.';
    } catch (error) {
        console.error(error);
        statusEl.textContent = `Hata oluştu: ${error.message}`;
    }
}

function renderUI(data) {
    const resultEl = document.getElementById('result');

    const galleryHtml = data.sceneImages.length > 0
        ? data.sceneImages.map(url => `<img src="${url}" alt="Sahne Görseli" loading="lazy">`).join('')
        : '<p>Sahne görseli bulunamadı.</p>';

    const pgHtml = data.categories.map(cat => {
        const title = cat.title || cat.id;
        const severity = cat.severitySummary?.text || 'Belirtilmemiş';
        const items = cat.items || [];

        const normalItems = items.filter(i => !i.isSpoiler).map(i => `<li>${i.text}</li>`).join('');
        const spoilerItems = items.filter(i => i.isSpoiler).map(i => `<li>${i.text}</li>`).join('');

        return `
            <div class="pg-item">
                <div>
                    <strong>${title}</strong>
                    <span class="severity sev-${severity}">${severity}</span>
                </div>
                ${normalItems ? `<ul>${normalItems}</ul>` : '<p style="font-size:13px; color:#888;">Açıklama bulunmuyor.</p>'}
                ${spoilerItems ? `
                    <details>
                        <summary>Spoiler İçeren Açıklamaları Göster (${items.filter(i => i.isSpoiler).length})</summary>
                        <ul>${spoilerItems}</ul>
                    </details>
                ` : ''}
            </div>
        `;
    }).join('');

    resultEl.innerHTML = `
        <div class="card header-grid">
            <div>
                ${data.posterUrl ? `<img src="${data.posterUrl}" class="poster" alt="Poster">` : '<div class="poster">Poster Yok</div>'}
            </div>
            <div>
                <h2>${data.originalTitle} (${data.year})</h2>
                <p class="rating">★ ${data.rating} <span style="font-size:14px; color:#aaa;">(${data.voteCount} oy)</span></p>
                <p><strong>Tür:</strong> ${data.genres}</p>
                <p><strong>Ülke:</strong> ${data.countries}</p>
            </div>
        </div>

        <div class="card">
            <h3>Sahne Görselleri</h3>
            <div class="gallery">${galleryHtml}</div>
        </div>

        <div class="card">
            <h3>Aile Rehberi (Parents Guide)</h3>
            ${pgHtml || '<p>Aile rehberi verisi bulunamadı.</p>'}
        </div>
    `;

    resultEl.classList.remove('hidden');
}
