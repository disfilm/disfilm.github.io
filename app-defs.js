// app-defs.js — Faz E: iki havuz desteği (keyword + no-keyword)
// ✅ FAZ H: Keywords serbest değer (label→TMDB ID çözümleme) + Propaganda/Reklam filtresi.
const FILM_OPTIONS = window.FILM_OPTIONS;
const API_BASE = FILM_OPTIONS.api.baseUrl;
const TARGET_COUNT = FILM_OPTIONS.search.targetCount;
const MAX_PAGE = FILM_OPTIONS.search.maxPage;
const MAX_ITER = FILM_OPTIONS.search.maxIterations;

function esc(s) { return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
function norm(s) { return String(s || "").trim().toLowerCase().replace(/İ/g, "i").replace(/I/g, "ı").replace(/Ş/g, "ş").replace(/Ğ/g, "ğ").replace(/Ü/g, "ü").replace(/Ö/g, "ö").replace(/Ç/g, "ç").replace(/Â/g, "a").replace(/Î/g, "i").replace(/Û/g, "u").replace(/\s+/g, " "); }
function yearOf(m) { return Number(String(m.release_date || "").slice(0, 4)) || Number(m.year) || null; }
function formatVotes(v) { if (v == null) return ""; const n = Number(String(v).replace(/[^\d]/g, "")); if (!n) return ""; return n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1)}B` : String(n); }
function posterUrl(m, size = FILM_OPTIONS.media.posterImageSize) { const omdb = m.omdb_poster; if (omdb && /^https?:\/\//i.test(String(omdb))) return String(omdb); const kp = m.kinopoisk_info?.posterUrl; if (kp && /^https?:\/\//i.test(String(kp))) return String(kp); const fanart = m.fanart_images?.movieposter?.[0]?.url; if (fanart && /^https?:\/\//i.test(String(fanart))) return String(fanart); const europeana = m.europeana_poster || m.europeana_info?.items?.find(item => item.reusable && item.image_url)?.image_url; if (europeana && /^https?:\/\//i.test(String(europeana))) return String(europeana); const p = m.original_poster_path || (m.poster_path === null ? "" : m.poster_path) || m.poster || ""; if (!p) { const imdb = m.imdb_poster_url; return imdb && /^https?:\/\//i.test(String(imdb)) ? String(imdb) : ""; } if (p.startsWith("http")) return p; return `https://image.tmdb.org/t/p/${size}${p}`; }
function googleUrl(title, year) { const q = `${title || ""} ${year || ""}`.trim(); return `https://www.google.com/search?q=${encodeURIComponent(q)}`; }
function profileUrl(path, size = FILM_OPTIONS.media.profileImageSize) { if (!path) return ""; const p = String(path); if (p.startsWith("http")) return p; return `https://image.tmdb.org/t/p/${size}${p}`; }

const COUNTRY_ABBR = {
  "united states of america": "ABD", "amerika birleşik devletleri": "ABD", "united states": "ABD", "usa": "ABD", "us": "ABD", "abd": "ABD",
  "united kingdom": "Birleşik Krallık", "birleşik krallık": "Birleşik Krallık", "uk": "Birleşik Krallık", "gb": "Birleşik Krallık",
  "russian federation": "Rusya", "rusya federasyonu": "Rusya", "russia": "Rusya", "ru": "Rusya",
  "south korea": "Güney Kore", "güney kore": "Güney Kore", "kr": "Güney Kore",
  "north korea": "Kuzey Kore", "kuzey kore": "Kuzey Kore", "kp": "Kuzey Kore",
  "czech republic": "Çekya", "çek cumhuriyeti": "Çekya", "çekya": "Çekya", "cz": "Çekya",
  "germany": "Almanya", "almanya": "Almanya", "de": "Almanya",
  "france": "Fransa", "fransa": "Fransa", "fr": "Fransa",
  "italy": "İtalya", "italya": "İtalya", "it": "İtalya",
  "spain": "İspanya", "ispanya": "İspanya", "es": "İspanya",
  "japan": "Japonya", "japonya": "Japonya", "jp": "Japonya",
  "china": "Çin", "çin": "Çin", "cn": "Çin",
  "hong kong": "Hong Kong", "hk": "Hong Kong",
  "canada": "Kanada", "ca": "Kanada",
  "australia": "Avustralya", "au": "Avustralya",
  "turkey": "Türkiye", "türkiye": "Türkiye", "tr": "Türkiye",
  "india": "Hindistan", "hindistan": "Hindistan", "in": "Hindistan",
  "brazil": "Brezilya", "brezilya": "Brezilya", "br": "Brezilya",
  "mexico": "Meksika", "meksika": "Meksika", "mx": "Meksika",
  "argentina": "Arjantin", "arjantin": "Arjantin", "ar": "Arjantin",
  "sweden": "İsveç", "i̇sveç": "İsveç", "isveç": "İsveç", "se": "İsveç",
  "norway": "Norveç", "norveç": "Norveç", "no": "Norveç",
  "denmark": "Danimarka", "danimarka": "Danimarka", "dk": "Danimarka",
  "finland": "Finlandiya", "finlandiya": "Finlandiya", "fi": "Finlandiya",
  "netherlands": "Hollanda", "hollanda": "Hollanda", "nl": "Hollanda",
  "belgium": "Belçika", "belçika": "Belçika", "be": "Belçika",
  "switzerland": "İsviçre", "i̇sviçre": "İsviçre", "ch": "İsviçre",
  "austria": "Avusturya", "avusturya": "Avusturya", "at": "Avusturya",
  "poland": "Polonya", "polonya": "Polonya", "pl": "Polonya",
  "portugal": "Portekiz", "portekiz": "Portekiz", "pt": "Portekiz",
  "greece": "Yunanistan", "yunanistan": "Yunanistan", "gr": "Yunanistan",
  "ireland": "İrlanda", "i̇rlanda": "İrlanda", "ie": "İrlanda",
  "iran": "İran", "i̇ran": "İran", "ir": "İran",
  "israel": "İsrail", "i̇srail": "İsrail", "il": "İsrail",
  "egypt": "Mısır", "mısır": "Mısır", "eg": "Mısır",
  "south africa": "Güney Afrika", "za": "Güney Afrika",
  "new zealand": "Yeni Zelanda", "nz": "Yeni Zelanda",
  "czechoslovakia": "Çekoslovakya", "yugoslavia": "Yugoslavya", "soviet union": "SSCB", "ussr": "SSCB",
  "east germany": "Doğu Almanya", "west germany": "Batı Almanya"
};
function shortCountry(name) {
  if (name && typeof name === "object") {
    name = name.name || name.native_name || name.english_name || name.iso_3166_1 || name.iso_3166_2 || name.code || name.country || name.label || "";
  }
  const n = norm(name);
  if (COUNTRY_ABBR[n]) return COUNTRY_ABBR[n];
  const idMap = { us: "ABD", gb: "Birleşik Krallık", tr: "Türkiye", fr: "Fransa", de: "Almanya", it: "İtalya", es: "İspanya", jp: "Japonya", kr: "Güney Kore", cn: "Çin", ru: "Rusya", ca: "Kanada", au: "Avustralya", in: "Hindistan", br: "Brezilya", mx: "Meksika", ar: "Arjantin", se: "İsveç", no: "Norveç", dk: "Danimarka", fi: "Finlandiya", nl: "Hollanda", be: "Belçika", ch: "İsviçre", at: "Avusturya", pl: "Polonya", pt: "Portekiz", gr: "Yunanistan", ie: "İrlanda", ir: "İran", il: "İsrail", eg: "Mısır", za: "Güney Afrika", nz: "Yeni Zelanda" };
  if (idMap[n]) return idMap[n];
  return name;
}

const IMDB_GENRE_OPTIONS = [
  ["action", "Aksiyon", "Action"], ["adventure", "Macera", "Adventure"], ["animation", "Animasyon", "Animation"],
  ["comedy", "Komedi", "Comedy"], ["crime", "Suç", "Crime"], ["documentary", "Belgesel", "Documentary"],
  ["drama", "Dram", "Drama"], ["family", "Aile", "Family"], ["fantasy", "Fantastik", "Fantasy"],
  ["history", "Tarih", "History"], ["horror", "Korku", "Horror"], ["music", "Müzik", "Music"],
  ["mystery", "Gizem", "Mystery"], ["romance", "Romantik", "Romance"], ["sci-fi", "Bilim Kurgu", "Sci-Fi"],
  ["thriller", "Gerilim", "Thriller"], ["war", "Savaş", "War"], ["western", "Vahşi Batı", "Western"],
  ["game-show", "Yarışma Programı", "Game-Show"], ["reality-tv", "Gerçeklik Programı", "Reality-TV"],
  ["news", "Haber", "News"], ["sport", "Spor", "Sport"], ["talk-show", "Söyleşi Programı", "Talk-Show"],
  ["adult", "Yetişkin", "Adult"], ["tv-movie", "TV Filmi", "TV Movie"],
  ["trakt:eastern", "Doğu Sineması", "Eastern"], ["trakt:fan-film", "Hayran Filmi", "Fan Film"],
  ["trakt:indie", "Bağımsız Film", "Indie"], ["trakt:special-interest", "Özel İlgi", "Special Interest"],
  ["kinopoisk:ceremonies", "Törenler", "Ceremonies"], ["kinopoisk:games", "Oyunlar", "Games"],
  ["superhero", "Süper Kahraman", "Superhero"], ["anime", "Anime", "Anime"],
  ["trakt:disaster", "Felaket", "Disaster"], ["trakt:holiday", "Tatil", "Holiday"],
  ["trakt:sporting-event", "Spor Etkinliği", "Sporting Event"], ["trakt:suspense", "Merak", "Suspense"],
  ["trakt:donghua", "Çin Animasyonu", "Donghua"], ["trakt:musical", "Müzikal", "Musical"],
  ["trakt:short", "Kısa Film", "Short"], ["imdb:film-noir", "Kara Film", "Film Noir"],
  ["tv_series", "Dizi", "TV Series"], ["other_genre", "Diğer", "Other"]
].map(([id, label, alias]) => ({ id: id.includes(":") ? id : (id.includes("_") && ["tv_series", "other_genre"].includes(id) ? id : `imdb:${id}`), label, extra: { aliases: [alias, ...(id === "western" ? ["Vahşi Batı", "Wild West"] : []), ...(id === "tv_series" ? ["TV Show", "Series", "Television"] : []), ...(id === "other_genre" ? ["None", "Unclassified", "Diğer ana tür", "Other genre"] : []), ...(id === "imdb:film-noir" ? ["Noir", "Kara film"] : []), ...(id === "trakt:short" ? ["Short Film", "Short Movie", "Kısa Film"] : [])] } }));

const IMDB_AWARD_OPTIONS = [
  ["oscar_winner", "Oscar kazananı", ["Academy Award", "Academy Awards", "Oscar"]], ["oscar_nominee", "Oscar adayı", ["Academy Award nominee", "Academy Awards"]],
  ["emmy_winner", "Emmy kazananı", ["Primetime Emmy Award", "Emmy Awards"]], ["emmy_nominee", "Emmy adayı", ["Emmy Award nominee", "Emmy Awards"]],
  ["golden_globe_winner", "Altın Küre kazananı", ["Golden Globe Award", "Golden Globes"]], ["golden_globe_nominee", "Altın Küre adayı", ["Golden Globe nominee", "Golden Globes"]],
  ["best_picture_winner", "En İyi Film ödülü kazananı", ["Best Picture", "Best Film"]], ["best_director_winner", "En İyi Yönetmen ödülü kazananı", ["Best Director"]],
  ["razzie_winner", "Razzie kazananı", ["Golden Raspberry Award", "Razzie"]], ["razzie_nominee", "Razzie adayı", ["Golden Raspberry nominee", "Razzie"]]
].map(([id, label, aliases]) => ({ id: `imdb:${id}`, label, extra: { aliases } }));
const IMDB_AWARD_WIN_OPTIONS = IMDB_AWARD_OPTIONS.filter(item => /_winner$/.test(item.id));
const IMDB_AWARD_NOM_OPTIONS = IMDB_AWARD_OPTIONS.filter(item => /_nominee$/.test(item.id));

const STATIC_OPTIONS = {
  genres: IMDB_GENRE_OPTIONS,
  award: IMDB_AWARD_WIN_OPTIONS,
  award_nom: IMDB_AWARD_NOM_OPTIONS,
  story_period: [{ id: "bc", label: "Milattan önce" }, ...Array.from({ length: 19 }, (_, i) => ({ id: `c${i + 1}`, label: `${i + 1}. yüzyıl` })), { id: "d1900", label: "1900'ler" }, { id: "d1910", label: "1910'lar" }, { id: "d1920", label: "1920'ler" }, { id: "d1930", label: "1930'lar" }, { id: "d1940", label: "1940'lar" }, { id: "d1950", label: "1950'ler" }, { id: "d1960", label: "1960'lar" }, { id: "d1970", label: "1970'ler" }, { id: "d1980", label: "1980'ler" }, { id: "d1990", label: "1990'lar" }, { id: "d2000", label: "2000'ler" }, { id: "d2010", label: "2010'lar" }, { id: "d2020", label: "2020'ler" }, { id: "future", label: "Gelecek" }],
  story_geography: [{ id: "city", label: "Şehir" }, { id: "town", label: "Kasaba" }, { id: "village", label: "Köy" }, { id: "mountain", label: "Dağlık ve yüksek kesimler" }, { id: "desert", label: "Çöl" }, { id: "steppe", label: "Bozkır" }, { id: "forest", label: "Orman" }, { id: "seaside", label: "Deniz kenarı" }, { id: "riverside", label: "Nehir kenarı" }, { id: "opensea", label: "Açık deniz" }, { id: "air", label: "Hava" }, { id: "space", label: "Uzay" }, { id: "fictional_universe", label: "Hikâyeye özel oluşturulmuş evren" }],
  season: [{ id: "spring", label: "İlkbahar" }, { id: "summer", label: "Yaz" }, { id: "autumn", label: "Sonbahar" }, { id: "winter", label: "Kış" }],
  character_traits: [{ id: "male_main", label: "Erkek ana karakter" }, { id: "female_main", label: "Kadın ana karakter" }, { id: "child_main", label: "Çocuk ana karakter" }, { id: "lgbt_main", label: "LGBT+ ana karakter" }, { id: "male_support", label: "Erkek yan karakter" }, { id: "female_support", label: "Kadın yan karakter" }, { id: "child_support", label: "Çocuk yan karakter" }, { id: "lgbt_support", label: "LGBT+ yan karakter" }, { id: "male_extra", label: "Erkek figüran" }, { id: "female_extra", label: "Kadın figüran" }, { id: "child_extra", label: "Çocuk figüran" }, { id: "lgbt_extra", label: "LGBT+ figüran" }, { id: "young_main", label: "Genç ana karakter" }, { id: "middle_main", label: "Orta yaşlı ana karakter" }, { id: "old_main", label: "Yaşlı ana karakter" }, { id: "disabled_main", label: "Engelli ana karakter" }, { id: "animal", label: "Ana veya yan karakter bir hayvan" }],
  aspect_ratio: [
    { id: "1:1", label: "1:1 (kare)" },
    { id: "1.33:1", label: "1.33:1 (klasik 4:3)" },
    { id: "1.37:1", label: "1.37:1 (Akademi)" },
    { id: "1.66:1", label: "1.66:1 (Avrupa)" },
    { id: "1.78:1", label: "1.78:1 (16:9)" },
    { id: "1.85:1", label: "1.85:1 (Amerikan geniş)" },
    { id: "2.00:1", label: "2.00:1 (Univisium)" },
    { id: "2.20:1", label: "2.20:1 (70mm)" },
    { id: "2.35:1", label: "2.35:1 (CinemaScope)" },
    { id: "2.39:1", label: "2.39:1 (Modern anamorfik)" },
    { id: "2.76:1", label: "2.76:1 (Ultra Panavision)" },
    { id: "1.20:1", label: "1.20:1" }, { id: "1.25:1", label: "1.25:1" }, { id: "1.50:1", label: "1.50:1" },
    { id: "1.90:1", label: "1.90:1 (IMAX dijital)" }, { id: "2.40:1", label: "2.40:1" }, { id: "2.55:1", label: "2.55:1" }, { id: "2.66:1", label: "2.66:1" }, { id: "2.77:1", label: "2.77:1" }, { id: "3.00:1", label: "3.00:1" }
  ],
  narrative_style: [
    { id: "multi", label: "Farklı hikayelerin ayrı ayrı anlatımı" },
    { id: "reverse", label: "Sondan başa doğru giden hikaye" },
    { id: "linear", label: "Baştan sona giden hikaye" },
    { id: "flashback", label: "Ara ara geriye dönüşler yapan hikaye" },
    { id: "end_first", label: "Sonu önce anlatılıp başı sonra anlatılan hikaye" },
    { id: "mid_first", label: "Ortası önce anlatılıp, öncesi ve sonrası sonra anlatılan hikaye" },
    { id: "no_end", label: "Sonu olmayan hikaye" },
    { id: "alt_end", label: "Alternatif sonlu hikaye" },
    { id: "alt_narr", label: "Alternatif anlatımlı hikaye" }
  ],
  narrative_pace: [
    { id: "fast", label: "Çok fazla olayın olduğu hareketli hikaye" },
    { id: "slow", label: "Çok az olayın olduğu durgun hikaye" }
  ],
  production_category: [
    { id: "amateur", label: "Amatör film" },
    { id: "indie", label: "Bağımsız film" },
    { id: "big", label: "Büyük prodüksiyon" },
    { id: "bmovie", label: "B movie" },
    { id: "studio", label: "Stüdyo filmi" },
    { id: "propaganda", label: "Propaganda filmi" }
  ],
  cinema_approach: [
    { id: "art", label: "Sanat filmi / art-house" },
    { id: "avant", label: "Avangart film" },
    { id: "dogme", label: "Dogme 95" }
  ],
  technical_style: [
    { id: "handheld", label: "El kamerası" },
    { id: "static_camera", label: "Sabit kamera" },
    { id: "tracking_shot", label: "Takip çekimi" },
    { id: "steadicam", label: "Steadicam" },
    { id: "crane_shot", label: "Vinç çekimi" },
    { id: "aerial_shot", label: "Havadan çekim" },
    { id: "zoom", label: "Zoom kullanımı" },
    { id: "pan_tilt", label: "Pan / tilt" }
  ],
  sound: [{ id: "ambient", label: "Sürekli doğal ortam gürültüsü" }, { id: "music", label: "Yoğun müzik kullanımı" }, { id: "rare_music", label: "Nadir müzikli film" }, { id: "no_music", label: "Müziksiz film" }, { id: "effects", label: "Yoğun gürültülü efekt kullanımı" }, { id: "voiceover_ext", label: "Dış ses kullanımı" }, { id: "voiceover_int", label: "İç ses kullanımı" }, { id: "silent", label: "Sessiz film" }, { id: "dubbed", label: "Ses dublajı çoğunlukla stüdyoda yapılmış" }],
  reality: [{ id: "true", label: "Tamamen gerçek olaylara sadık" }, { id: "mostly_true", label: "Çoğunlukla gerçek olaylara dayalı" }, { id: "inspired", label: "Gerçek olaylardan esinlenmiş" }, { id: "realistic", label: "Gerçekçi" }, { id: "fictional", label: "Sıradışı ve aşırı tesadüfi olaylara dayalı tamamen kurgusal senaryo" }, { id: "utopic", label: "Ütopik" }],
  story_dimensions: [
    { id: "has_sequel", label: "Devam filmi var" },
    { id: "is_sequel", label: "Devam filmi (önceki filmin doğrudan devamı)" },
    { id: "series_sequel", label: "Bir dizideki hikayenin devamı" },
    { id: "series_prequel", label: "Bir dizideki hikayenin öncesi" },
    { id: "series_spinoff", label: "Bir dizideki karakterlerin farklı bir hikayesi" },
    { id: "reboot", label: "Reboot (Yeniden Başlatma)" },
    { id: "film_franchise", label: "Film Franchise (Film Markası / Serisi)" },
    { id: "remake", label: "Remake (Yeniden Çevrim)" },
    { id: "similar_script_version", label: "Aynı hikayeyi benzer bir senaryoyla anlatan başka bir film var" },
    { id: "same_plot_diff_script", label: "Aynı hikayeyi farklı bir senaryoyla anlatan başka bir film var" },
    { id: "same_plot_diff_angle", label: "Aynı hikayenin farklı bir yönünü anlatan başka bir film var" }
  ],
  sex_details: [{ id: "sexual_touch", label: "Cinsel temas var" }, { id: "kissing", label: "Öpüşme var" }, { id: "sex", label: "Sevişme var" }, { id: "penetration", label: "Penatrasyon var" }, { id: "male_genital", label: "Erkek cinsel organı gözüküyor" }, { id: "female_genital", label: "Kadın cinsel organı gözüküyor" }, { id: "female_breast", label: "Kadın emzirme organı gözüküyor" }, { id: "male_butt", label: "Erkek kaba eti gözüküyor" }, { id: "female_butt", label: "Kadın kaba eti gözüküyor" }, { id: "extreme_nudity", label: "Teşhircilik yok ama aşırı çıplaklık var" }, { id: "mild_nudity", label: "Çıplaklık az" }],
  color_style: [{ id: "black_white", label: "Siyah beyaz" }, { id: "color", label: "Renkli" }, { id: "mostly_color", label: "Çoğunlukla renkli" }, { id: "mostly_bw", label: "Çoğunlukla siyah beyaz" }, { id: "blue_filter", label: "Mavi filtre" }, { id: "yellow_filter", label: "Sarı filtre" }, { id: "selective_color", label: "Bazı nesnelerin renkli olduğu siyah beyaz" }, { id: "colorized", label: "Sonradan renklendirilmiş" }, { id: "limited_palette", label: "Sınırlı renkler kullanılmış" }, { id: "sepia", label: "Sepya tonu" }, { id: "mono_tint", label: "Tek renk tonu (monokrom)" }, { id: "bw_red_accent", label: "Siyah beyaz + kırmızı vurgu" }, { id: "mixed_bw_color", label: "Renkli ve siyah beyaz sahneler karışık" }],
  streaming_languages: [
    { id: "tr", label: "Türkçe" }, { id: "en", label: "İngilizce" }, { id: "ar", label: "Arapça" },
    { id: "de", label: "Almanca" }, { id: "fr", label: "Fransızca" }, { id: "es", label: "İspanyolca" },
    { id: "it", label: "İtalyanca" }, { id: "ja", label: "Japonca" }, { id: "ko", label: "Korece" },
    { id: "pt", label: "Portekizce" }, { id: "ru", label: "Rusça" }, { id: "zh", label: "Çince" }
  ],
  streaming_modes: [{ id: "dub", label: "Dublaj" }, { id: "sub", label: "Altyazı" }],
  streaming_qualities: [
    { id: "144p", label: "144p" }, { id: "240p", label: "240p" }, { id: "360p", label: "360p" },
    { id: "480p", label: "480p" }, { id: "720p", label: "720p" }, { id: "1080p", label: "1080p / Full HD" },
    { id: "1440p", label: "1440p / 2K" }, { id: "2160p", label: "2160p / 4K" }, { id: "4320p", label: "4320p / 8K" }
  ],
  watch_providers: [],
  rated: [{ id: "G", label: "G — Genel izleyici" }, { id: "PG", label: "PG — Ebeveyn gözetimi" }, { id: "PG-13", label: "PG-13 — 13 yaş altı ebeveyn" }, { id: "R", label: "R — 17 yaş altı ebeveyn" }, { id: "NC-17", label: "NC-17 — 17 yaş ve üstü" }, { id: "NR", label: "NR — Sınıflandırılmamış" }],
  subgenres: [],
  tropes: [],
  themes: [],
  company: (typeof COMPANY_DEFS !== "undefined" ? COMPANY_DEFS : []),
  director: [], writers: [], cast: [], award: IMDB_AWARD_OPTIONS, award_nom: IMDB_AWARD_OPTIONS.map(item => ({ ...item })), keywords: []
};
// Sabit kişi listelerini app-ms.js yüklenmeden önce hazırla.
// Böylece çoklu seçim bileşenleri ilk oluşturulduklarında boş liste kopyalamaz.
const toLocalPersonOptions = (names, prefix) => (Array.isArray(names) ? names : []).map((label, index) => ({
  id: `name:${prefix}:${index}`,
  label: String(label)
}));
STATIC_OPTIONS.director = toLocalPersonOptions(DIRECTOR_NAMES, "director");
STATIC_OPTIONS.writers = toLocalPersonOptions(WRITER_NAMES, "writers");
STATIC_OPTIONS.cast = toLocalPersonOptions(CAST_NAMES, "cast");
const FILTER_INFO = {
  "filter_info.imdbMin": "IMDb puanı 0–10 aralığındadır. En az ve en çok değerleri birlikte kullanarak puan aralığı belirleyin.",
  "filter_info.imdbVotesMin": "Minimum IMDb oy sayısıdır. Boş bırakıldığında varsayılan eşik uygulanır; 0 girildiğinde minimum oy sınırı kaldırılır.",
  "filter_info.tmdbMin": "TMDB puanı 0–100 aralığındadır. En az ve en çok değerleri birlikte kullanarak puan aralığı belirleyin.",
  "filter_info.tmdbVotesMin": "Filmin TMDB üzerinde sahip olması gereken en düşük oy sayısıdır. 0 girildiğinde bu sınır uygulanmaz.",
  "filter_info.yearMin": "Filmin gösterime girdiği yıl için alt ve üst sınırdır. Geçerli aralık 1870–2070'tir.",
  "filter_info.runtimeMin": "Film süresi dakika cinsindendir. Alt ve üst sınırları birlikte kullanabilirsiniz.",
  "filter_info.locationMin": "Hikâyede görülen farklı mekân sayısının alt ve üst sınırıdır. Tek mekân filmleri için 1 kullanın.",
  "filter_info.characterDensity": "Ana karakter, yan karakter ve figüran sayıları için ayrı alt ve üst sınırlar belirler.",
  "filter_info.rated": "Filmin yaş sınıflandırmasıdır. Seçilen sınıflandırmalarla eşleşen filmler getirilir.",
  "filter_info.dayRatio": "Filmdeki gündüz sahnelerinin yaklaşık oranıdır. Kalan oran gece sahnelerini temsil eder.",
  "filter_info.outdoorRatio": "Filmdeki dış mekân sahnelerinin yaklaşık oranıdır. Kalan oran iç mekân sahnelerini temsil eder.",
  "filter_info.dialogueDensity": "Konuşma yoğunluğu altyazı metni ve mevcut analiz verileriyle değerlendirilir. Değer yükseldikçe diyalog ağırlığı artar.",
  "filter_info.family_content": "Aile rehberi, filmde görülen içeriğin yoğunluğunu ve filmin bu içeriğe yaklaşımını ayrı ayrı belirtir. Yalnızca ekranda gösterilen veya açıkça anlatılan içerik değerlendirilmelidir.",
  "filter_info.general": "Bu bilgi, ilgili filtre seçeneğinin kapsamını ve nasıl kullanılacağını açıklar.",
  "filter_info.genres": "Filmin ana türlerini seçin. Birden fazla tür seçildiğinde seçiminize uyan filmler aranır.",
  "filter_info.subgenres": "Film türü filtresinde alt türler ilgili ana türün altında gösterilir. Ana tür tercihi alt türlere varsayılan olarak miras kalır; açık alt tür tercihi yalnızca ilgili alt türü değiştirir.",
  "filter_info.tropes": "Hikâyede kullanılan klişe, motif ve tekrar eden anlatı unsurlarını seçer.",
  "filter_info.themes": "Filmin işlediği ana temaları seçer. Tema seçimi tür seçiminden farklıdır.",
  "filter_info.original_language": "Filmin TMDB kaydındaki özgün dilidir. Yalnızca ana dili dikkate al seçeneği açıksa konuşulan diğer diller eşleştirmeye katılmaz.",
  "filter_info.production_countries": "Filmin yapımında yer alan ülkeleri filtreler; hikâyenin geçtiği ülkeyle aynı olmak zorunda değildir.",
  "filter_info.director": "Yönetmen adına göre arama yapar. Yazmaya başladığınızda eşleşen kişiler listelenir.",
  "filter_info.writers": "Senarist adına göre arama yapar. Yazmaya başladığınızda eşleşen kişiler listelenir.",
  "filter_info.cast": "Oyuncu adına göre arama yapar. Yazmaya başladığınızda eşleşen kişiler listelenir.",
  "filter_info.keywords": "TMDB anahtar kelimeleriyle film içeriğini daha ayrıntılı eşleştirir.",
  "filter_info.award": "Yalnızca ilgili ödülü kazanan filmleri eşleştirir.",
  "filter_info.award_nom": "Ödüle aday gösterilmiş filmleri eşleştirir; kazanmış olması gerekmez."
};
const DYNAMIC_FIELDS = new Set(["director", "writers", "cast", "company", "keywords"]);

// Search-time Family Guide uses one consistent AI intensity scale for every trait.
const FAMILY_TRAITS = [
  { key: "alcohol_tobacco_drugs", label: "Alkol, tütün ve uyuşturucu" },
  { key: "sex_nudity", label: "Cinsel sahneler ve çıplaklık" }, { key: "violence", label: "Şiddet ve kan" },
  { key: "profanity", label: "Argo ve küfür kullanımı" }, { key: "disturbing", label: "Ürpertici veya ürkütücü sahneler" },
  { key: "crimes_against_humanity", label: "İnsanlığa karşı suçlar" }, { key: "terror", label: "Terör" }, { key: "illegal", label: "Yasadışı eylemler" },
  { key: "lgbt", label: "LGBT+ içeriği" }, { key: "pedophilia", label: "Pedofili, ensest ve diğer cinsel sapkınlıklar" },
  { key: "unmarried", label: "Nikahsız ilişkiler" }, { key: "racism", label: "Irkçılık, ayrımcılık, dini değerlere hakaret ve nefret suçu" },
  { key: "propaganda", label: "Propaganda ve Reklam" }
];
// IMDb'nin tek Alkol/uyuşturucu/tütün kategorisi bu üç eski Disfilm filtresini
// birleştirmez; eski kaynaklarla çalışan ayrıntılı değerlendirme altında korunur.
const FAMILY_DETAILED_TRAITS = [
  { key: "alcohol", label: "Alkol kullanımı" }, { key: "tobacco", label: "Tütün ürünleri kullanımı" }, { key: "drugs", label: "Uyuşturucu kullanımı" }
];
const PROPAGANDA_TYPES = [
  { id: "lifestyle", label: "Yaşam tarzı propagandası" }, { id: "religious", label: "Dini propaganda" },
  { id: "political", label: "Siyasi propaganda" }, { id: "ideological", label: "İdeolojik propaganda" }, { id: "advertising", label: "Reklam" }
];
const INTENSITY = [["none", "Hiç yok"], ["few", "Bir veya birkaç sahnede var"], ["side", "Yan konu (yoğun)"], ["main", "Ana konu (çok yoğun)"]];
const APPROACH = [["bad", "Kötü gösteriyor"], ["neutral", "Tarafsız kalıyor"], ["legit", "Meşrulaştırıyor"]];
const INTENSITY_TR = { none: "yok", mild: "hafif", moderate: "orta", severe: "şiddetli", few: "bir veya birkaç sahnede var", side: "yan konu (yoğun)", main: "ana konu (çok yoğun)" };
const APPROACH_TR = { bad: "kötü gösteriyor", neutral: "tarafsız kalıyor", legit: "meşrulaştırıyor" };
const TRAIT_TR = { alcohol_tobacco_drugs: "alkol, tütün ve uyuşturucu kullanımı", tobacco: "tütün ve nikotin ürünleri kullanımı", alcohol: "alkol kullanımı", drugs: "uyuşturucu ve yasadışı madde kullanımı", sex_nudity: "cinsellik, çıplaklık ve cinsel sahneler", violence: "şiddet, kan, dövüş, yaralanma, işkence ve ölüm sahneleri", crimes_against_humanity: "insanlığa karşı suçlar, soykırım ve toplu katliam", terror: "terör, terörizm ve terör örgütleri", illegal: "yasadışı eylemler, suç, kaçakçılık ve kanun dışı faaliyetler", lgbt: "LGBT+ içeriği, eşcinsel ilişki ve cinsiyet kimliği", pedophilia: "pedofili, çocuk istismarı, ensest, reşit olmayanlarla cinsellik ve diğer cinsel sapkınlıklar", unmarried: "nikahsız ilişkiler, evlilik dışı birliktelik", profanity: "argo, küfür, hakaret ve kaba dil", disturbing: "ürkütücü, rahatsız edici, mide bulandırıcı veya travmatik sahneler", racism: "ırkçılık, ayrımcılık, dini değerlere hakaret, nefret söylemi ve nefret suçu", propaganda: "propaganda ve reklam içeriği" };

function renderFamilyGuide() {
  const list = document.getElementById("familyList"); if (!list) return;
  const renderTrait = t => {
    const isPropaganda = t.key === "propaganda";
    const isSex = t.key === "sex_nudity";
    const levels = INTENSITY;
    const baseFields = `<fieldset class="family-levels-group"><legend class="family-subtitle">İçerik</legend><div class="family-levels">${levels.map(([v, l]) => `<label><input type="radio" name="int_${esc(t.key)}" value="${v}" data-radio="1"> ${esc(l)}</label>`).join("")}</div></fieldset><fieldset class="family-levels-group"><legend class="family-subtitle">Yaklaşım</legend><div class="family-levels">${APPROACH.map(([v, l]) => `<label><input type="radio" name="app_${esc(t.key)}" value="${v}" data-radio="1"> ${esc(l)}</label>`).join("")}</div></fieldset>`;
    const adultExtras = isSex ? `<fieldset class="family-levels-group"><legend class="family-subtitle">Yetişkin içerik</legend><div class="family-levels"><label><input type="radio" name="adult_filter" value="true" data-radio="1"> Var</label><label><input type="radio" name="adult_filter" value="false" data-radio="1"> Yok</label></div></fieldset>` : "";
    const sexDetails = isSex ? `<div class="ms" data-ms data-name="sex_details"><span class="ms-label">Düzey (özel içerik)</span><div class="ms-box"><div class="ms-chips"></div><input class="ms-input" type="text" placeholder="Ayrıntı ara veya yaz..." aria-label="Cinsel içerik ayrıntısı"><button type="button" class="ms-arrow" aria-label="Seçenekleri aç/kapat" aria-expanded="false">▼</button></div><div class="ms-panel"><div class="ms-panel-head"><button type="button" class="ms-select-all" data-state="">Tümünü seç</button></div><div class="ms-options"></div><div class="ms-suggestions"></div></div><div class="ms-extra"><label><input type="checkbox" class="ms-conflict"> Çakışan filmleri dahil et</label></div></div>` : "";
    const propagandaExtras = isPropaganda ? `<fieldset class="family-levels-group"><legend class="family-subtitle">Propaganda Türü (çok seçim)</legend><div class="family-levels">${PROPAGANDA_TYPES.map(o => `<label><input type="checkbox" data-propaganda-type="${esc(o.id)}" value="${esc(o.id)}"> ${esc(o.label)}</label>`).join("")}</div></fieldset><div class="family-propaganda-freetext" style="margin-top:8px;"><label style="display:block;font-size:0.75rem;color:var(--text-muted);margin-bottom:4px;">Ek açıklama (isteğe bağlı)</label><textarea data-propaganda-freetext maxlength="100" placeholder="Propaganda türü veya açıklama (isteğe bağlı)" rows="2" style="width:100%;padding:6px 8px;border:1px solid var(--card-border);border-radius:6px;background:var(--card-bg);color:var(--text-main);font-size:0.8rem;resize:vertical;"></textarea></div>` : "";
    return `<div class="family-item" data-family-key="${esc(t.key)}"><p class="family-title">${esc(t.label)}<button type="button" class="info-btn" data-info="filter_info.family_${esc(t.key)}" aria-label="Bilgi">ℹ️</button></p>${adultExtras}${baseFields}${sexDetails}${propagandaExtras}<label class="family-invisible"><input type="checkbox" class="family-invisible-check"> Gösterilmeyen içeriği değerlendirme</label></div>`;
  };
  // Üç ayrı alt filtre, birleşik AI aile rehberi kategorisinin hemen altında görünür.
  // Diğer aile rehberi filtrelerinin sırası ve içerikleri korunur.
  const combinedHtml = FAMILY_TRAITS.length ? renderTrait(FAMILY_TRAITS[0]) : "";
  const remainingHtml = FAMILY_TRAITS.slice(1).map(renderTrait).join("");
  const detailedHtml = `<div class="family-detailed-assessment"><p class="family-detail-note">Alkol, tütün ve uyuşturucu alt filtreleri ayrı ayrı değerlendirilir.</p>${FAMILY_DETAILED_TRAITS.map(renderTrait).join("")}</div>`;
  list.innerHTML = combinedHtml + detailedHtml + remainingHtml;
  list.querySelectorAll("[data-ms]").forEach(root => { if (typeof msInit === "function" && !MS_STATE.get(root)) msInit(root); });
  list.querySelectorAll('input[type="radio"][data-radio="1"]').forEach(r => { r.addEventListener("click", () => { if (r.dataset.wasChecked === "1") { r.checked = false; r.dataset.wasChecked = ""; } else r.dataset.wasChecked = "1"; const name = r.name; list.querySelectorAll(`input[name="${name}"]`).forEach(o => { if (o !== r) o.dataset.wasChecked = ""; }); syncFamilyContentControls(); }); });
  syncFamilyContentControls();
}

function syncFamilyContentControls() {
  document.querySelectorAll("[data-family-key]").forEach(el => {
    const key = el.dataset.familyKey;
    const noneRadio = el.querySelector(`input[name="int_${key}"][value="none"]`);
    const noContent = !!noneRadio?.checked;
    const approach = el.querySelector(`input[name="app_${key}"]`)?.closest("fieldset");
    if (approach) {
      approach.style.opacity = noContent ? "0.45" : "";
      approach.querySelectorAll("input").forEach(input => { input.disabled = noContent; if (noContent) input.checked = false; });
    }
    if (key === "sex_nudity") {
      const ms = el.querySelector('[data-ms][data-name="sex_details"]');
      if (ms) { ms.style.pointerEvents = noContent ? "none" : ""; ms.style.opacity = noContent ? "0.45" : ""; if (noContent) { const panel = ms.querySelector(".ms-panel"); if (panel) panel.classList.remove("open"); } }
    }
  });
}

// Aile Rehberi DOM'u HTML ayrıştırması tamamlandığında hazırdır. İçeriği boot'a
// bırakmak yerine burada da oluştur; böylece boot sırasındaki başka bir hata
// Aile Rehberi'ni boş bırakmaz. boot() içindeki çağrı güvenli yeniden çizimdir.
try { renderFamilyGuide(); } catch (e) { console.error("[family-guide-init]", e); }
const DTDD_LABELS = {
  tr: {
    "dog death":"Köpek ölümü", "cat death":"Kedi ölümü", "lgbtq+":"LGBTQ+ içerikleri", "spoiler":"Sürprizbozan", "discrimination":"Ayrımcılık", "phobias & sensory":"Fobiler ve duyusal hassasiyetler", "d.i.d. misrepresentation":"Dissosiyatif kimlik bozukluğunun yanlış temsili", "lgbtq+":"LGBTQ+ içerikleri", "spoiler":"Sürprizbozan", "other":"Diğer", "animals":"Hayvanlar", "animal":"Hayvan", "animal death":"Hayvan ölümü", "animal distress":"Hayvanların sıkıntı yaşaması", "animal phobia":"Hayvan fobisi", "abandonment":"Terk edilme", "abuse":"İstismar", "addiction":"Bağımlılık", "appendages":"Uzuvlar", "assault":"Saldırı", "bodily harm":"Bedensel zarar", "children":"Çocuklar", "creepy crawly":"Sürüngen ve böcekler", "death":"Ölüm", "disability":"Engellilik", "drugs/alcohol":"Uyuşturucu/alkol", "family":"Aile", "fear":"Korku", "gross":"İğrenç/rahatsız edici içerik", "head":"Baş", "large-scale violence":"Kitlesel şiddet", "law enforcement":"Kolluk kuvvetleri", "lgbtq+":"LGBTQ+ içerikleri", "live theatre":"Canlı tiyatro", "loss":"Kayıp", "medical":"Tıbbi içerik", "mental health":"Ruh sağlığı", "natural disasters":"Doğal afetler", "neck":"Boyun", "noxious":"Zararlı/rahatsız edici", "paranoia":"Paranoya", "pregnancy":"Hamilelik", "prejudice":"Önyargı", "race":"Irk", "relationships":"İlişkiler", "religious":"Dinî içerik", "self harm":"Kendine zarar verme", "sex":"Cinsellik", "sexual assault":"Cinsel saldırı", "sexism":"Cinsiyetçilik", "sickness":"Hastalık", "social":"Toplumsal konular", "spoiler":"Sürprizbozan", "vehicular":"Taşıtlar", "violence":"Şiddet", "whole body":"Tüm vücut",
    "bloody":"Kanlı", disorienting:"Yön şaşırtıcı", standard:"Standart", disturbing:"Rahatsız edici", romantic:"Romantik", endorsed:"Destekleniyor", racist:"Irkçı", disordered:"Bozuk", bonus:"Ekstra", painful:"Acı verici", ambiguous:"Belirsiz", "flirting":"Flört", "affair":"Evlilik dışı ilişki", "respectful":"Saygılı", "survived":"Hayatta kalmış", "groping":"Elle taciz", "transphobic":"Transfobik", "physical":"Fiziksel", "gruesome":"Dehşet verici", "voiced":"Dile getirilen", "shaming":"Utandırıcı", "coded":"Şifreli/örtük", "grotesque":"Grotesk", "bickering":"Atışma", "clips":"Kısa görüntüler", "key":"Önemli", "upsetting":"Üzücü/rahatsız edici", "threatened":"Tehdit edilmiş", "captive":"Esir", "faint":"Hafifçe duyulan", "clear":"Belirgin", "grating":"Rahatsız edici", "endangered":"Tehlikede", "mentioned":"Söz ediliyor", "averted":"Önleniyor", "depicted":"Gösteriliyor", "implied":"İma ediliyor", "harmless":"Zararsız", "serious":"Ciddi", "background":"Arka planda", "jarring":"Sarsıcı", "excessive":"Aşırı", "aftermath":"Sonrası gösteriliyor", "reversed":"Tersine çevriliyor", "brutal":"Vahşice", "teasing":"Takılma", "mocking":"Alaycı", "cruel":"Acımasız", "mild":"Hafif", "violent":"Şiddet içeren", "killer":"Öldürücü", "sadistic":"Sadistçe", "sexualized":"Cinselleştirilmiş", "abused":"İstismar edilmiş", "subtle":"Örtük", "stereotyped":"Kalıplaştırılmış", "demeaning":"Aşağılayıcı", "comic":"Komik", "gore":"Kanlı/grafik", "incidental":"Tesadüfi", "destroyed":"Yok edilmiş", "heartbreaking":"Yürek parçalayıcı", "villain":"Kötü karakter", "assault":"Saldırı", "drunk":"Sarhoşluk", "threatening":"Tehditkâr", "neglected":"İhmal edilmiş", "distressed":"Sıkıntı içinde", "suffering":"Acı çekiyor", "tense":"Gergin", "traumatic":"Travmatik", "accidental":"Kazara", "forced":"Zorla", "uncertain":"Belirsiz", "mistreated":"Kötü muamele görmüş", "killed":"Öldürülmüş", "harmful":"Zararlı", "insensitive":"Duyarsız", "bullied":"Zorbalığa uğramış", "practiced":"Uygulanıyor", "thematic":"Tematik", "stated":"Açıkça söyleniyor", "verbal":"Sözlü", "harassment":"Taciz", "startling":"Ürkütücü", "severe":"Şiddetli", "discussed":"Tartışılıyor", "distressing":"Rahatsız edici", "outburst":"Kontrol patlaması", "lookalike":"Benzeri", "sedated":"Uyuşturulmuş", "explicit":"Açıkça gösteriliyor", "spying":"Gizlice izleme", "menacing":"Tehditkâr", "predatory":"Avcı/yırtıcı", "resolved":"Çözüme kavuşmuş", "hurtful":"İncitici", "abandoned":"Terk edilmiş", "coerced":"Baskıyla", "hateful":"Nefret dolu", "intentional":"Kasıtlı", "targeted":"Hedef alınmış", "indirect":"Dolaylı", "used":"Kullanılıyor", "heard":"Duyuluyor", "gross":"İğrenç", "gagged":"Ağzı tıkanmış", "smothered":"Boğuluyor", "mutilated":"Parçalanmış", "partial":"Kısmen", "excused":"Mazur görülüyor", "bittersweet":"Acı tatlı", "sad":"Üzücü", "bleak":"Kasvetli", "direct":"Doğrudan", "unsettling":"Huzursuz edici", "borderline":"Sınırda", "casual":"Gündelik", "recounted":"Anlatılıyor", "invasive":"İstilacı", "creepy":"Ürkütücü", "hostile":"Düşmanca", "everyday":"Gündelik", "wounding":"Yaralayıcı", "attacking":"Saldırıyor", "covered":"Örtülü", "nude":"Çıplak", "mixed":"Karma", "heroic":"Kahramanca", "excused":"Mazur gösteriliyor", "crude":"Müstehcen/kaba", "nominal":"Sözde", "adult":"Yetişkin", "minor":"Reşit olmayan", "neutral":"Tarafsız", "abusive":"İstismarcı", "fake":"Sahte", "fatal":"Ölümcül", "routine":"Rutin", "menacing":"Gözdağı veren", "consensual":"Rızaya dayalı", "degrading":"Aşağılayıcı", "leering":"Şehvetle süzme", "resolved":"Çözülmüş", "hurtful":"İncitici", "partial":"Kısmi", "hateful":"Nefret içerikli", "playful":"Şakacı", "bleak":"Umutsuz", "recounted":"Aktarılıyor", "invasive":"Rahatsız edici", "present":"Mevcut", "peril":"Tehlike", "fatal":"Ölümcül", "talked about":"Hakkında konuşuluyor", "attempted":"Girişimde bulunulmuş", "completed":"Gerçekleşmiş", "psychological":"Psikolojik", "submerged":"Su altında", "drowning":"Boğulma", "graphic":"Açık/grafik anlatım", "implied":"İma ediliyor", "yes":"Var", "no":"Yok", "any":"Fark etmez", "all levels":"Tüm düzeyler",
    "a trans person is depicted predatorily":"Trans bir kişi yırtıcı biçimde tasvir ediliyor",
    "an lgbt person dies":"LGBT bir kişi ölüyor",
    "an lgbt+ person is outed":"LGBT+ bir kişinin kimliği ifşa ediliyor",
    "there are \"emo\" jokes":"Emo kültürüyle ilgili şakalar",
    "there is a tsunami":"Tsunami var",
    "there's aba therapy":"ABA terapisi var",
    "there's bdsm":"BDSM içeriği var",
    "there's covid-19":"COVID-19 ile ilgili içerik var",
    "there's genital trauma/mutilation":"Genital travma veya genital mutilasyon",
    "there's queerbaiting":"Eşcinsel imasıyla yanıltma",
    "there's an apocalypse or end of the world":"Kıyamet veya dünyanın sonu",
    "there's end credits scenes?":"Jenerik sonrası sahneler var mı?",
    "children & babies":"Çocuklar ve bebekler",
    "death, grief & loss":"Ölüm, yas ve kayıp",
    "medical & health":"Tıp ve sağlık"
  },
  ar: {
    "dog death":"موت الكلاب", "cat death":"موت القطط", "phobias & sensory":"الرهاب والحواس", "d.i.d. misrepresentation":"تصوير خاطئ لاضطراب الهوية التفارقي", "discrimination":"التمييز", "other":"أخرى", "animals":"الحيوانات", "animal":"حيوان", "animal death":"موت الحيوانات", "animal distress":"معاناة الحيوانات", "animal phobia":"رهاب الحيوانات", "abandonment":"الهجر", "abuse":"الإساءة", "addiction":"الإدمان", "appendages":"الأطراف", "assault":"الاعتداء", "bodily harm":"الأذى الجسدي", "children":"الأطفال", "creepy crawly":"الحشرات والزواحف", "death":"الموت", "disability":"الإعاقة", "drugs/alcohol":"المخدرات والكحول", "family":"العائلة", "fear":"الخوف", "gross":"محتوى مقزز", "head":"الرأس", "large-scale violence":"العنف واسع النطاق", "law enforcement":"إنفاذ القانون", "lgbtq+":"مجتمع الميم", "live theatre":"المسرح الحي", "loss":"الفقد", "medical":"محتوى طبي", "mental health":"الصحة النفسية", "natural disasters":"الكوارث الطبيعية", "neck":"الرقبة", "noxious":"مؤذٍ", "paranoia":"جنون الارتياب", "pregnancy":"الحمل", "prejudice":"التحيز", "race":"العرق", "relationships":"العلاقات", "religious":"ديني", "self harm":"إيذاء النفس", "sex":"الجنس", "sexual assault":"الاعتداء الجنسي", "sexism":"التمييز الجنسي", "sickness":"المرض", "social":"اجتماعي", "spoiler":"حرق الأحداث", "vehicular":"المركبات", "violence":"العنف", "whole body":"الجسم بالكامل",
    "bloody":"دموي", disorienting:"مربك", standard:"اعتيادي", romantic:"رومانسي", endorsed:"مؤيد", disordered:"مضطرب", painful:"مؤلم", ambiguous:"ملتبس", "flirting":"مغازلة", "affair":"علاقة غرامية", "respectful":"محترم", "survived":"نجا", "disturbing":"مزعج", "groping":"تحرش باللمس", "insulting":"مهين", "transphobic":"معادٍ للمتحولين", "physical":"جسدي", "gruesome":"مروع", "voiced":"مُعلن", "shaming":"مُخجل", "coded":"مُرمز", "racist":"عنصري", "insecure":"غير واثق", "grotesque":"بشع", "bickering":"مشاحنات", "clips":"مقاطع", "bonus":"إضافي", "key":"أساسي", "upsetting":"مزعج", "injured":"مصاب", "threatened":"مهدد", "captive":"أسير", "faint":"خفيف جدًا", "clear":"واضح", "grating":"مزعج", "endangered":"معرض للخطر", "mentioned":"مذكور", "averted":"تم تجنبه", "depicted":"معروض", "implied":"ضمني", "harmless":"غير مؤذٍ", "serious":"خطير", "background":"في الخلفية", "jarring":"صادم", "excessive":"مفرط", "aftermath":"الآثار اللاحقة", "reversed":"معكوس", "brutal":"وحشي", "teasing":"مداعبة", "mocking":"ساخر", "cruel":"قاسٍ", "mild":"خفيف", "violent":"عنيف", "killer":"قاتل", "sadistic":"سادي", "sexualized":"مُضفى عليه طابع جنسي", "abused":"مُساء إليه", "subtle":"ضمني", "stereotyped":"نمطي", "demeaning":"مهين", "comic":"كوميدي", "gore":"دموي", "incidental":"عرضي", "destroyed":"مدمر", "heartbreaking":"مفجع", "villain":"شرير", "drunk":"سكر", "threatening":"مهدد", "neglected":"مهمل", "distressed":"مضطرب", "suffering":"يعاني", "tense":"متوتر", "traumatic":"صادم نفسيًا", "accidental":"عرضي", "forced":"قسري", "uncertain":"غير مؤكد", "mistreated":"سوء معاملة", "killed":"قُتل", "harmful":"ضار", "insensitive":"غير حساس", "bullied":"يتعرض للتنمر", "practiced":"ممارس", "thematic":"موضوعي", "stated":"مصرح به", "verbal":"لفظي", "harassment":"تحرش", "startling":"مفاجئ", "severe":"شديد", "discussed":"تتم مناقشته", "distressing":"مقلق", "outburst":"نوبة انفعال", "lookalike":"شبيه", "sedated":"مخدر", "explicit":"صريح", "spying":"تجسس", "menacing":"مخيف", "predatory":"افتراسي", "resolved":"تم حله", "hurtful":"مؤذٍ للمشاعر", "abandoned":"متروك", "coerced":"بالإكراه", "hateful":"يحمل الكراهية", "intentional":"متعمد", "targeted":"مستهدف", "indirect":"غير مباشر", "used":"مستخدم", "heard":"مسموع", "gagged":"مكمم", "smothered":"مخنوق", "mutilated":"مشوه", "partial":"جزئي", "excused":"مُبرر", "bittersweet":"مزيج من الفرح والحزن", "sad":"حزين", "bleak":"قاتم", "direct":"مباشر", "unsettling":"مقلق", "borderline":"على الحافة", "casual":"عابر", "recounted":"مروي", "invasive":"غازٍ", "creepy":"مرعب", "hostile":"عدائي", "everyday":"يومي", "wounding":"جارح", "attacking":"يهاجم", "covered":"مغطى", "nude":"عارٍ", "mixed":"مختلط", "heroic":"بطولي", "crude":"فاحش", "nominal":"اسمي", "adult":"بالغ", "minor":"قاصر", "neutral":"محايد", "abusive":"مسيء", "fake":"زائف", "fatal":"قاتل", "routine":"اعتيادي", "consensual":"بالتراضي", "degrading":"مهين", "leering":"نظرات شهوانية", "playful":"مرح", "present":"موجود", "peril":"خطر", "talked about":"تم الحديث عنه", "attempted":"محاولة", "completed":"مكتمل", "psychological":"نفسي", "submerged":"تحت الماء", "drowning":"غرق", "graphic":"تصوير صريح", "yes":"نعم", "no":"لا", "any":"أيّ خيار", "all levels":"كل المستويات",
    "there's aba therapy":"يوجد علاج تحليل السلوك التطبيقي (ABA)",
    "there's an apocalypse or end of the world":"تحدث نهاية العالم أو كارثة كبرى",
    "there's covid-19":"يوجد محتوى متعلق بكوفيد-19",
    "there's end credits scenes?":"هل توجد مشاهد بعد شارات النهاية؟",
    "there's genital trauma/mutilation":"توجد صدمة أو إصابة للأعضاء التناسلية",
    "there's queerbaiting":"يوجد تضليل عبر الإيحاء بعلاقات مثلية",
    "children & babies":"الأطفال والرضع",
    "death, grief & loss":"الموت والحزن والفقدان",
    "medical & health":"الطب والصحة"
  }
};
function dtddLocalizedLabel(value, lang) {
  const source = String(value ?? "");
  if (lang !== "tr" && lang !== "ar") return source;
  const key = source.trim().toLowerCase();
  const dictionary = DTDD_LABELS[lang];
  if (dictionary[key]) return dictionary[key];
  // Katalogdaki uzun tetikleyici adlarını da sözlükteki kavramlarla çevir.
  let translated = key;
  const words = lang === "tr" ? {
    there:"", "there's":"mevcut", a:"", an:"", the:"", is:"", are:"", has:"sahip", have:"sahip", of:"-ın", by:"tarafından", on:"üzerinde", from:"-den", to:"-e", in:"içinde", at:"-de", and:"ve", or:"veya", up:"", down:"aşağı", their:"onların", its:"onun", it:"o", "it's":"bu", "someone's":"bir kişinin", someone:"bir kişi", something:"bir şey", et:"ve", al:"diğerleri", not:"değil", no:"yok", yes:"var", against:"karşı", without:"olmadan", with:"ile", for:"için", after:"sonra", before:"önce", first:"ilk", point:"bakış", view:"açı", baby:"bebek", cries:"ağlar", stillborn:"ölü doğmuş", bug:"böcek", bugs:"böcekler", killed:"öldürülür", building:"bina", collapses:"yıkılır", car:"araba", crashes:"kaza yapar", honks:"korna çalar", tires:"lastikler", screech:"cıyaklar", cat:"kedi", child:"çocuk", children:"çocuklar", abandoned:"terk edilmiş", parent:"ebeveyn", guardian:"vasi", toy:"oyuncak", dear:"çok sevilen", corpse:"ceset", shown:"gösterilir", disability:"engellilik", demonized:"şeytanlaştırılır", miraculously:"mucizevi şekilde", cured:"iyileştirilir", disabled:"engelli", person:"kişi", dog:"köpek", dragon:"ejderha", family:"aile", member:"üye", horse:"at", kid:"çocuk", major:"başlıca", character:"karakter", dies:"ölür", male:"erkek", ridiculed:"alay edilir", crying:"ağlama", mentally:"zihinsel olarak", ill:"hasta", violent:"şiddet uygulayan", minor:"reşit olmayan", sexualized:"cinselleştirilmiş", minority:"azınlık", misrepresented:"yanlış temsil edilir", non:"insan olmayan", human:"insan", parent:"ebeveyn", person:"kişi", hit:"çarpar", plane:"uçak", precious:"değerli", item:"eşya", pregnant:"hamile", rape:"tecavüz", victim:"mağdur", believed:"inanılır", teacher:"öğretmen", abuses:"istismar eder", student:"öğrenci", trans:"trans", woman:"kadın", slapped:"tokat atılır", brutalized:"vahşete maruz kalır", spectacle:"gösteri", alcohol:"alkol", abuse:"istismarı", animal:"hayvan", animals:"hayvanlar", attacks:"saldırır", someone:"bir kişi", dies:"ölür", abandoned:"terk edilir", vehicle:"araç", sad:"üzgün", elderly:"yaşlı", infant:"bebek", abducted:"kaçırılır", lgbt:"LGBT", outed:"kimliği ifşa edilir", abused:"istismar edilir", autism:"otizm", specific:"özel", cpr:"kalp masajı", performed:"uygulanır", diabetes:"diyabet", mocked:"alay edilir", electro:"elektro", therapy:"terapi", existentialism:"varoluşçuluk", debated:"tartışılır", members:"üyeler", argue:"tartışır", generative:"üretken", ai:"yapay zekâ", hands:"eller", damaged:"zarar görür", heads:"başlar", squashed:"ezilir", ends:"biter", told:"anlatılır", abuser:"istismarcı", point:"bakış", view:"açısı", mental:"zihinsel", illness:"hastalık", stigmatized:"damgalanır", mocked:"alay edilir", needles:"iğneler", syringes:"şırıngalar", used:"kullanılır", rabbits:"tavşanlar", harmed:"zarar görür", reality:"gerçeklik", unstable:"istikrarsız", unhinged:"dengesiz", religion:"din", discussed:"konuşulur", santa:"Noel Baba", spoiled:"olay örgüsü ifşa edilir", scars:"yara izleri", sexual:"cinsel", assault:"saldırı", men:"erkekler", joke:"şaka", shaky:"sarsıntılı", cam:"kamera", accidentally:"kazara", kills:"öldürür", loved:"sevilen", unconscious:"bilinçsiz", someone:"bir kişi", breaks:"kırar", bone:"kemik", cheats:"aldatır", cheating:"aldatma", defecates:"dışkılar", disabled:"engelli", played:"canlandırılır", able:"sağlıklı", bodied:"bedenli", dislocates:"çıkarır", drowns:"boğulur", survives:"hayatta kalır", falls:"düşer", stairs:"merdiven", death:"ölüm", gaslighted:"psikolojik manipülasyona uğrar", chronic:"kronik", heart:"kalp", attack:"krizi", seizure:"nöbet", stroke:"felç", agoraphobia:"agorafobi", amnesia:"amnezi", memory:"hafıza", loss:"kaybı", abortion:"kürtaj", allergic:"alerjik", reaction:"reaksiyon", anxiety:"kaygı", eating:"yeme", disorder:"bozukluğu", cancer:"kanser", dementia:"demans", belt:"kemer", beaten:"dövülür", bully:"zorba", betrayed:"ihanete uğrar", brainwashed:"beyni yıkanır", mind:"zihin", controlled:"kontrol edilir", buried:"gömülür", alive:"canlı", burned:"yakılır", good:"iyi", boy:"oğlan", girl:"kız", called:"denir", hypochondriac:"hastalık hastası", crushed:"ezilir", drugged:"uyuşturulur", eaten:"yenir", executed:"idam edilir", acid:"asit", held:"tutulur", water:"su", train:"tren", homeless:"evsiz", kidnapped:"kaçırılır", misgendered:"yanlış cinsiyetle hitap edilir", possessed:"ele geçirilir", restrained:"alıkonur", robbed:"soyulur", mugged:"gasp edilir", sexually:"cinsel olarak", objectified:"nesneleştirilir", stabbed:"bıçaklanır", stalked:"takip edilir", strangled:"boğulur", terminally:"ölümcül derecede", watched:"izlenir", knowing:"haberi olmadan", leaves:"ayrılır", saying:"söylemeden", goodbye:"hoşça kal", loses:"kaybeder", job:"iş", virginity:"bekâret", masturbates:"mastürbasyon yapar", miscarries:"düşük yapar", surgery:"ameliyat", sacrifices:"feda eder", themselves:"kendini", says:"söyler", self:"kendi", harms:"zarar verir", smokes:"sigara içer", vapes:"elektronik sigara kullanır", speaks:"konuşur", backwards:"tersten", hate:"nefret", speech:"söylemi", steps:"basar", nail:"çivi", struggles:"zorlanır", breathe:"nefes almak", suffers:"muzdarip", ptsd:"travma sonrası stres", truth:"gerçek", believed:"inanılır", uses:"kullanır", drugs:"uyuşturucu", vomits:"kusar", wets:"altını ıslatır", soils:"kirletir", mouth:"ağız", covered:"kapatılır", throat:"boğaz", mutilated:"parçalanır", teeth:"dişler", damaged:"zarar görür", abused:"istismar edilen", becomes:"dönüşür", forgives:"affeder", abuser:"istismarcısını", black:"siyah", guy:"adam", first:"ilk", ending:"son", fourth:"dördüncü", wall:"duvar", broken:"kırılır", slur:"aşağılayıcı söz", used:"kullanılır", jokes:"şakalar", dress:"elbise", depictions:"tasvirler", adoption:"evlat edinme", foster:"koruyucu", care:"bakım", aliens:"uzaylılar", clowns:"palyaçolar", cockroaches:"hamam böcekleri", dolls:"bebekler", puppets:"kuklalar", glitches:"aksaklıklar", technology:"teknoloji", errors:"hataları", hangings:"asmalar", high:"yüksek", pitched:"perdeli", noises:"sesler", homophobic:"homofobik", incestuous:"ensest", relationships:"ilişkiler", jump:"ani", scares:"korkutmalar", mannequins:"mankenler", mass:"kitlesel", casualties:"kayıplar", nazis:"Naziler", swastikas:"gamalı haçlar", nude:"çıplak", scenes:"sahneler", rats:"fareler", mice:"fareler", razors:"jiletler", repetitive:"tekrarlayan", sharks:"köpekbalıkları", shower:"duş", sirens:"sirenler", alarms:"alarmlar", snakes:"yılanlar", spiders:"örümcekler", sudden:"ani", loud:"yüksek", zombies:"zombiler", unborn:"doğmamış", child:"çocuk", tsunami:"tsunami", copaganda:"polis propagandası", obscene:"müstehcen", language:"dil", sexual:"cinsel", content:"içerik", breakup:"ayrılık", divorce:"boşanma", claustrophobic:"klostrofobik", countdown:"geri sayım", pressure:"baskı", cult:"tarikat", dentist:"diş hekimi", fire:"yangın", funeral:"cenaze", cemetery:"mezarlık", home:"ev", invasion:"baskını", hospital:"hastane", large:"büyük", age:"yaş", gap:"farkı", mental:"ruh", institution:"kurum", nuclear:"nükleer", explosion:"patlama", heights:"yükseklik", aba:"ABA", ableist:"engellilik karşıtı", behavior:"davranış", abusive:"istismarcı", parents:"ebeveynler", achilles:"Aşil", tendon:"tendonu", injury:"yaralanması", addiction:"bağımlılık", stigma:"damgası", amputation:"ampütasyon", alligator:"timsah", crocodile:"krokodil", apocalypse:"kıyamet", world:"dünya", animal:"hayvan", fighting:"dövüşü", anti:"karşıtı", themes:"temalar", indigenous:"yerli halklar", antisemitism:"Yahudi karşıtlığı", aphobia:"aseksüel karşıtlığı", audience:"seyirci", participation:"katılımı", audio:"ses", bdsm:"BDSM", bedbugs:"tahtakuruları", bestiality:"hayvanlarla cinsel ilişki", biphobia:"biseksüel karşıtlığı", erasure:"yok sayılması", bisexual:"biseksüel", blackface:"siyah yüz makyajı", body:"beden", dysmorphia:"dismorfisi", dysphoria:"disforisi", horror:"korkusu", cannibalism:"yamyamlık", childbirth:"doğum", climate:"iklim", change:"değişikliği", conversion:"dönüşüm", corporal:"bedensel", punishment:"ceza", cultural:"kültürel", appropriation:"ödenç", deadnaming:"eski isimle hitap", birthnaming:"doğum adıyla hitap", decapitation:"baş kesme", demons:"iblisler", hell:"cehennem", dissociation:"dissosiyasyon", depersonalization:"depersonalizasyon", derealization:"derealizasyon", domestic:"aile içi", violence:"şiddet", dubious:"şüpheli", consent:"rıza", coercion:"zorlama", elder:"yaşlı", emotional:"duygusal", end:"son", credits:"jenerik", entrances:"girişler", environmental:"çevresel", destruction:"yıkım", eye:"göz", facial:"yüz", distortion:"bozulma", farting:"osuruk", fat:"şişmanlık", jokes:"şakaları", suits:"kostümleri", finger:"parmak", toe:"ayak parmağı", flashing:"yanıp sönen", lights:"ışıklar", flying:"uçma", onstage:"sahnede", gender:"cinsiyet", essentialism:"özcülüğü", genital:"genital", trauma:"travma", genocide:"soykırım", ghosts:"hayaletler", gun:"silah", human:"insan", trafficking:"kaçakçılığı", incarceration:"hapis", involuntary:"istemsiz", treatment:"tedavi", islamophobia:"İslamofobi", live:"canlı", gunfire:"silah sesi", menstruation:"adet", misophonia:"misofoni", natural:"doğal", bodies:"bedenler", police:"polis", brutality:"şiddeti", prejudice:"önyargı", teens:"ergenler", queerbaiting:"queerbaiting", religious:"dinî", screaming:"çığlık", secondhand:"başkasından kaynaklanan", embarrassment:"utanç", shaving:"tıraş", cutting:"kesme", slavery:"kölelik", smoke:"duman", haze:"pus", spitting:"tükürme", suicide:"intihar", medical:"tıbbi", procedure:"işlem", torture:"işkence", transphobia:"trans karşıtlığı", underwater:"su altı", war:"savaş", trypophobic:"tripofobik", women:"kadınlar", portrayed:"resmedilir", incompetent:"beceriksiz", did:"DID", misrepresentation:"yanlış temsil", becomes:"olur", bad:"kötü", trip:"halüsinasyon deneyimi", meltdown:"duygusal taşma", dislocates:"yerinden çıkarır", fakes:"sahte gösterir", has:"yaşar", something:"bir şey", "able-bodied":"engelli olmayan", up:"", down:"aşağı", "someone's":"bir kişinin", "someone's":"bir kişinin", ends:"biter", told:"anlatılır", gets:"olur", becomes:"dönüşür", against:"karşı", or:"veya", from:"-den", by:"tarafından", on:"üzerinde", in:"içinde", of:"-ın", a:"", an:"", the:"", is:"", are:"", to:"-e", et:"ve", al:"diğerleri", it:"o", its:"onun", not:"değil", no:"yok", yes:"var", tsunami:"tsunami", anti:"karşı", indigenous:"yerli halklar", racism:"ırkçılık", bdsm:"BDSM içeriği", blood:"kan", gore:"kanlı şiddet", covid:"COVID-19", queerbaiting:"queerbaiting", there:"", "there's":"mevcut", phobias:"fobiler", sensory:"duyusal", lgbtq:"LGBTQ+", spoiler:"sürprizbozan", disorienting:"yön şaşırtıcı", standard:"standart", endorsed:"onaylanmış", disordered:"bozuk", romantic:"romantik", bonus:"ekstra", bloody:"kanlı", racist:"ırkçı",
    lost:"kaybolur", "child's":"çocuğun", destroyed:"yok edilir", "non-human":"insan dışı", personality:"kişilik", pet:"evcil hayvan", depicted:"gösterilir", predatorily:"yırtıcı biçimde", "lgbt+":"LGBT+", were:"-di", making:"çekim", "electro-therapy":"elektroterapi", get:"olur", cliffhanger:"merak uyandıran açık son", "abuser's":"istismarcının", one:"kişi", "alzheimer's":"Alzheimer hastalığı", under:"altında", persecuted:"zulme uğrar", assaulted:"saldırıya uğrar", performs:"gerçekleştirir", "n-word":"ırkçı hakaret", telling:"söyleyen", "r-slur":"engellilik karşıtı hakaret", emo:"emo", man:"erkek", "high-pitched":"yüksek frekanslı", slurs:"aşağılayıcı ifadeler", sounds:"sesler", gestures:"jestler", scene:"sahne", time:"zaman", extreme:"aşırı", "anti-abortion":"kürtaj karşıtı", "anti-indigenous":"yerli halk karşıtı", bi:"biseksüel", "covid-19":"COVID-19", verbal:"sözlü", mutilation:"parçalama", images:"görüntüler", as:"olarak"

  } : {
    there:"", "there's":"يوجد", a:"", an:"", the:"", is:"", are:"", has:"لديه", have:"لديه", of:"من", by:"بواسطة", on:"على", from:"من", to:"إلى", in:"في", at:"في", and:"و", or:"أو", up:"", down:"أسفل", their:"لهم", its:"له", it:"هو", "it's":"إنه", "someone's":"شخص", someone:"شخص", something:"شيء", et:"و", al:"آخرون", not:"ليس", no:"لا", yes:"نعم", against:"ضد", without:"بدون", with:"مع", for:"من أجل", after:"بعد", before:"قبل", first:"الأول", baby:"رضيع", cries:"يبكي", stillborn:"ميت الولادة", bug:"حشرة", bugs:"حشرات", killed:"يُقتل", building:"مبنى", collapses:"ينهار", car:"سيارة", crashes:"يتحطم", honks:"يطلق البوق", tires:"إطارات", screech:"صرير", cat:"قطة", child:"طفل", children:"أطفال", abandoned:"مهجور", parent:"والد", guardian:"وصي", toy:"لعبة", dear:"عزيز", corpse:"جثة", shown:"يظهر", disability:"إعاقة", demonized:"يُشيطن", miraculously:"بشكل معجز", cured:"يُشفى", disabled:"ذو إعاقة", person:"شخص", dog:"كلب", dragon:"تنين", family:"عائلة", member:"فرد", horse:"حصان", kid:"طفل", major:"رئيسي", character:"شخصية", dies:"يموت", male:"ذكر", ridiculed:"يُسخر منه", crying:"البكاء", mentally:"نفسيًا", ill:"مريض", violent:"عنيف", minor:"قاصر", sexualized:"مُضفى عليه طابع جنسي", minority:"أقلية", misrepresented:"مُمثل بصورة خاطئة", non:"غير", human:"إنسان", hit:"يصدم", plane:"طائرة", precious:"ثمین", item:"غرض", pregnant:"حامل", rape:"اغتصاب", victim:"ضحية", believed:"يُصدَّق", teacher:"معلم", abuses:"يسيء", student:"طالب", trans:"عابر/متحول", woman:"امرأة", slapped:"يُصفع", brutalized:"يتعرض للوحشية", spectacle:"استعراض", alcohol:"كحول", abuse:"إساءة", animal:"حيوان", animals:"حيوانات", attacks:"يهاجم", someone:"شخص", abandoned:"متروك", vehicle:"مركبة", sad:"حزين", elderly:"مسن", infant:"رضيع", abducted:"يُختطف", lgbt:"مجتمع الميم", outed:"يُكشف عن هويته", abused:"يتعرض للإساءة", autism:"التوحد", specific:"خاص", cpr:"إنعاش قلبي", performed:"يُجرى", diabetes:"السكري", mocked:"يُسخر منه", therapy:"علاج", existentialism:"الوجودية", debated:"يُناقش", members:"أفراد", argue:"يتجادلون", generative:"توليدي", ai:"ذكاء اصطناعي", hands:"أيدٍ", damaged:"تتضرر", heads:"رؤوس", squashed:"تُسحق", ends:"ينتهي", told:"يُروى", abuser:"معتدٍ", point:"وجهة", view:"نظر", mental:"نفسي", illness:"مرض", stigmatized:"يُوصم", needles:"إبر", syringes:"حقن", used:"يُستخدم", rabbits:"أرانب", harmed:"يتعرض للأذى", reality:"واقع", unstable:"غير مستقر", unhinged:"مضطرب", religion:"دين", discussed:"يُناقش", santa:"سانتا", spoiled:"يُحرق", scars:"ندوب", sexual:"جنسي", assault:"اعتداء", men:"رجال", joke:"مزحة", shaky:"مهتز", cam:"كاميرا", accidentally:"عن طريق الخطأ", kills:"يقتل", loved:"محبوب", unconscious:"فاقد الوعي", breaks:"يكسر", bone:"عظم", cheats:"يخون", cheating:"خيانة", defecates:"يتغوط", played:"يؤدي", disabled:"ذو إعاقة", able:"سليم", bodied:"الجسد", dislocates:"يخلع", drowns:"يغرق", falls:"يسقط", stairs:"درج", death:"موت", gaslighted:"يتعرض للتلاعب النفسي", chronic:"مزمن", heart:"قلب", attack:"نوبة", seizure:"نوبة", stroke:"سكتة", agoraphobia:"رهاب الخلاء", amnesia:"فقدان الذاكرة", memory:"ذاكرة", loss:"فقدان", abortion:"إجهاض", allergic:"تحسسي", reaction:"تفاعل", anxiety:"قلق", eating:"أكل", disorder:"اضطراب", cancer:"سرطان", dementia:"خرف", belt:"حزام", beaten:"يُضرب", bully:"متنمر", betrayed:"يتعرض للخيانة", brainwashed:"مغسول الدماغ", mind:"عقل", controlled:"مسيطر عليه", buried:"مدفون", alive:"حي", burned:"يحترق", good:"جيد", boy:"فتى", girl:"فتاة", called:"يُسمى", hypochondriac:"واهم المرض", crushed:"يُسحق", drugged:"مخدر", eaten:"يُؤكل", executed:"يُعدم", acid:"حمض", held:"يُمسك", water:"ماء", train:"قطار", homeless:"مشرد", kidnapped:"يُختطف", misgendered:"يُخاطب بجنس خاطئ", possessed:"مسكون", restrained:"مقيد", robbed:"يُسرق", mugged:"يُسطى عليه", sexually:"جنسيًا", objectified:"يُعامل كشيء", stabbed:"يُطعن", stalked:"يُلاحق", strangled:"يُخنق", terminally:"بشكل نهائي", watched:"يُراقب", knowing:"دون علم", leaves:"يغادر", saying:"قول", goodbye:"وداعًا", loses:"يفقد", job:"وظيفة", virginity:"العذرية", masturbates:"يمارس العادة السرية", miscarries:"يُجهض", surgery:"جراحة", sacrifices:"يضحي", themselves:"بنفسه", says:"يقول", self:"النفس", harms:"يؤذي", smokes:"يدخن", vapes:"يستخدم السجائر الإلكترونية", speaks:"يتحدث", backwards:"بالعكس", hate:"كراهية", speech:"خطاب", steps:"يدوس", nail:"مسمار", struggles:"يكافح", breathe:"التنفس", suffers:"يعاني", ptsd:"اضطراب ما بعد الصدمة", truth:"الحقيقة", uses:"يستخدم", drugs:"مخدرات", vomits:"يتقيأ", wets:"يبلل", soils:"يوسخ", mouth:"فم", covered:"مغطى", throat:"حلق", mutilated:"مشوه", teeth:"أسنان", becomes:"يصبح", forgives:"يسامح", black:"أسود", guy:"رجل", first:"أولًا", ending:"نهاية", fourth:"الرابع", wall:"جدار", broken:"مكسور", slur:"إهانة", jokes:"نكات", dress:"فستان", depictions:"تصوير", adoption:"تبني", foster:"رعاية", care:"رعاية", aliens:"كائنات فضائية", clowns:"مهرجون", cockroaches:"صراصير", dolls:"دمى", puppets:"عرائس", glitches:"أخطاء", technology:"تقنية", errors:"أخطاء", hangings:"شنق", high:"مرتفع", pitched:"حاد", noises:"أصوات", homophobic:"معادٍ للمثلية", incestuous:"سفاح القربى", relationships:"علاقات", jump:"مفاجئ", scares:"مخاوف", mannequins:"دمى عرض", mass:"جماعي", casualties:"ضحايا", nazis:"نازيون", swastikas:"صليب معقوف", nude:"عارٍ", scenes:"مشاهد", rats:"جرذان", mice:"فئران", razors:"شفرات", repetitive:"متكرر", sharks:"قروش", shower:"استحمام", sirens:"صفارات", alarms:"إنذارات", snakes:"ثعابين", spiders:"عناكب", sudden:"مفاجئ", loud:"عالٍ", zombies:"زومبي", unborn:"لم يولد", tsunami:"تسونامي", copaganda:"دعاية الشرطة", obscene:"فاحش", language:"لغة", sexual:"جنسي", content:"محتوى", breakup:"انفصال", divorce:"طلاق", claustrophobic:"رهاب الأماكن المغلقة", countdown:"عد تنازلي", pressure:"ضغط", cult:"طائفة", dentist:"طبيب أسنان", fire:"حريق", funeral:"جنازة", cemetery:"مقبرة", home:"منزل", invasion:"اقتحام", hospital:"مستشفى", large:"كبير", age:"عمر", gap:"فارق", institution:"مؤسسة", nuclear:"نووي", explosion:"انفجار", heights:"ارتفاعات", ableist:"تمييز ضد ذوي الإعاقة", behavior:"سلوك", abusive:"مسيء", parents:"والدان", achilles:"أخيل", tendon:"وتر", injury:"إصابة", addiction:"إدمان", stigma:"وصمة", amputation:"بتر", alligator:"تمساح", crocodile:"تمساح", apocalypse:"نهاية العالم", world:"العالم", fighting:"قتال", anti:"مناهض", themes:"موضوعات", indigenous:"السكان الأصليون", antisemitism:"معاداة السامية", aphobia:"رهاب اللاجنسية", audience:"جمهور", participation:"مشاركة", audio:"صوتي", bdsm:"بي دي إس إم", bedbugs:"بق الفراش", bestiality:"جماع الحيوانات", biphobia:"رهاب ازدواجية الميل", erasure:"محو", bisexual:"ثنائي الميول", blackface:"طلاء الوجه الأسود", body:"جسد", dysmorphia:"تشوه", dysphoria:"اضطراب الهوية", horror:"رعب", cannibalism:"أكل لحوم البشر", childbirth:"ولادة", climate:"مناخ", change:"تغير", conversion:"تحويل", corporal:"بدني", punishment:"عقاب", cultural:"ثقافي", appropriation:"استحواذ", deadnaming:"استخدام الاسم السابق", birthnaming:"اسم الميلاد", decapitation:"قطع الرأس", demons:"شياطين", hell:"جحيم", dissociation:"انفصال", depersonalization:"تبدد الشخصية", derealization:"تبدد الواقع", domestic:"منزلي", violence:"عنف", dubious:"مشبوه", consent:"موافقة", coercion:"إكراه", elder:"مسن", emotional:"عاطفي", credits:"شارات النهاية", entrances:"مداخل", environmental:"بيئي", destruction:"تدمير", eye:"عين", facial:"وجهي", distortion:"تشوه", farting:"إطلاق الريح", fat:"بدين", suits:"بدلات", finger:"إصبع", toe:"إصبع القدم", flashing:"وميض", lights:"أضواء", flying:"طيران", onstage:"على المسرح", gender:"جنس", essentialism:"جوهرانية", genital:"أعضاء تناسلية", trauma:"صدمة", genocide:"إبادة جماعية", ghosts:"أشباح", gun:"سلاح", trafficking:"اتجار", incarceration:"سجن", involuntary:"قسري", treatment:"علاج", islamophobia:"رهاب الإسلام", live:"مباشر", gunfire:"إطلاق نار", menstruation:"حيض", misophonia:"ميسوفونيا", natural:"طبيعي", bodies:"أجسام", police:"شرطة", brutality:"وحشية", prejudice:"تحيز", teens:"مراهقون", queerbaiting:"استغلال التلميحات المثلية", religious:"ديني", screaming:"صراخ", secondhand:"غير مباشر", embarrassment:"إحراج", shaving:"حلاقة", cutting:"قطع", slavery:"عبودية", smoke:"دخان", haze:"ضباب", spitting:"بصق", suicide:"انتحار", medical:"طبي", procedure:"إجراء", torture:"تعذيب", transphobia:"رهاب المتحولين", underwater:"تحت الماء", war:"حرب", trypophobic:"رهاب الثقوب", women:"نساء", portrayed:"يُصوَّر", incompetent:"غير كفؤ", did:"DID", misrepresentation:"تمثيل خاطئ", becomes:"يصبح", bad:"سيئ", trip:"رحلة", meltdown:"انهيار عاطفي", dislocates:"يخلع", fakes:"يزيف", has:"لديه", something:"شيء", "able-bodied":"سليم الجسد", up:"", down:"أسفل", "someone's":"شخص", ends:"ينتهي", told:"يُروى", gets:"يصبح", against:"ضد", from:"من", by:"بواسطة", on:"على", in:"في", of:"من", a:"", an:"", the:"", is:"", are:"", to:"إلى", et:"و", al:"آخرون", it:"هو", its:"له", not:"ليس", no:"لا", yes:"نعم", tsunami:"تسونامي", anti:"مناهض", indigenous:"السكان الأصليون", racism:"عنصرية", bdsm:"محتوى بي دي إس إم", blood:"دم", gore:"عنف دموي", covid:"كوفيد-19", queerbaiting:"استغلال التلميحات المثلية", there:"", "there's":"يوجد", phobias:"الرهاب", sensory:"حسي", lgbtq:"مجتمع الميم", spoiler:"حرق الأحداث", disorienting:"مربك", standard:"اعتيادي", endorsed:"مؤيد", disordered:"مضطرب", romantic:"رومانسي", bonus:"إضافي", bloody:"دموي", racist:"عنصري",
    lost:"ضائع", "child's":"للطفل", destroyed:"مدمر", "non-human":"غير بشري", personality:"شخصية", pet:"حيوان أليف", depicted:"يُصوَّر", predatorily:"بشكل افتراسي", "lgbt+":"مجتمع الميم+", were:"كانوا", making:"التصوير", "electro-therapy":"العلاج الكهربائي", get:"يصبح", cliffhanger:"نهاية معلقة", "abuser's":"للمعتدي", one:"شخص", "alzheimer's":"ألزهايمر", under:"تحت", persecuted:"مضطهد", assaulted:"معتدى عليه", performs:"يجري", "n-word":"لفظ عنصري", telling:"يقول", "r-slur":"لفظ مهين للإعاقة", emo:"إيمو", man:"رجل", "high-pitched":"حاد", slurs:"ألفاظ مهينة", sounds:"أصوات", gestures:"إيماءات", scene:"مشهد", time:"وقت", extreme:"شديد", "anti-abortion":"مناهض للإجهاض", "anti-indigenous":"معادٍ للسكان الأصليين", bi:"ثنائي الميول", "covid-19":"كوفيد-19", verbal:"لفظي", mutilation:"تشويه", images:"صور", as:"بصفته"

  };
  translated = translated.replace(/[A-Za-z][A-Za-z+'-]*/g, token => Object.prototype.hasOwnProperty.call(words, token.toLowerCase()) ? words[token.toLowerCase()] : token);
  return translated.replace(/\s+/g, " ").trim().replace(/^./, c => c.toLocaleUpperCase(lang === "tr" ? "tr-TR" : "ar"));
}
if (typeof window !== "undefined") window.dtddLocalizedLabel = dtddLocalizedLabel;
async function loadDoesTheDogDieFilterCatalog() {
  const host = document.getElementById("dtddFilterArea"); if (!host || host.dataset.loaded === "1") return;
  host.dataset.loaded = "1";
  try {
    const response = await fetch(`${API_BASE}/doesthedogdie/topics`, { credentials: "include" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json(); const topics = Array.isArray(data.topics) ? data.topics : [];
    const categories = new Map((data.categories || []).map(item => [String(item.id), item.name]));
    const lang = window.DISFILM_LANGUAGE || document.documentElement.lang || "tr";
    const label = value => dtddLocalizedLabel(value, lang);
    const groups = new Map();
    for (const topic of topics) { const category = categories.get(String(topic.topicCategoryId)) || "Other"; if (!groups.has(category)) groups.set(category, []); groups.get(category).push(topic); }
    const ui = lang === "ar"
      ? { heading:"تصفية إضافية مفصلة", topic:"الفئة / المحفّز", choose:"اختر محفزًا", answer:"الإجابة", levels:"مستوى الشدة", all:"كل المستويات", yes:"نعم", no:"لا", any:"أيّ خيار", add:"إضافة إلى القائمة", remove:"حذف", selected:"معايير التصفية المحددة", conflict:"تضمين الأفلام ذات الإجابات المتعارضة", note:"اختر المحفّز والإجابة ومستوى الشدة، ثم أضف المعيار إلى القائمة. تُستخدم المعايير المحددة في البحث." }
      : lang === "tr"
        ? { heading:"Detaylı ek filtreler", topic:"Kategori / tetikleyici", choose:"Tetikleyici seçin", answer:"Yanıt", levels:"Şiddet düzeyi", all:"Tüm düzeyler", yes:"Var", no:"Yok", any:"Fark etmez", add:"Seçimi listeye ekle", remove:"Kaldır", selected:"Seçilen filtre ölçütleri", conflict:"Çakışan filmleri dahil et", note:"Tetikleyici, yanıt ve düzeyi seçip ölçütü listeye ekleyin. Listedeki ölçütler aramada kullanılır." }
        : { heading:"Detailed additional filters", topic:"Category / trigger", choose:"Choose a trigger", answer:"Answer", levels:"Severity level", all:"All levels", yes:"Yes", no:"No", any:"Any", add:"Add selection", remove:"Remove", selected:"Selected filter criteria", conflict:"Include films with conflicting answers", note:"Choose a trigger, answer and severity, then add the criterion to the list. Selected criteria are used in search." };
    host.innerHTML = `<div class="family-item dtdd-filter-item"><p class="family-title">${ui.heading}</p><div class="dtdd-selected-wrap"><div class="dtdd-selected-title">${ui.selected}</div><div id="dtddSelectedCriteria" class="dtdd-selected-box" aria-live="polite"></div></div><label class="dtdd-filter-label">${ui.topic}<select id="dtddTopicFilter"><option value="">${ui.choose}</option>${[...groups].map(([name, items]) => `<optgroup label="${esc(label(name))}">${items.sort((a,b)=>String(a.name).localeCompare(String(b.name))).map(item=>`<option value="${esc(item.id)}">${esc(label(item.name))}</option>`).join("")}</optgroup>`).join("")}</select></label><label class="dtdd-filter-label">${ui.answer}<select id="dtddPresenceFilter"><option value="yes">${ui.yes}</option><option value="no">${ui.no}</option><option value="any">${ui.any}</option></select></label><label class="dtdd-filter-label">${ui.levels}<select id="dtddSeverityFilter"><option value="">${ui.all}</option></select></label><button type="button" id="dtddAddCriterion" class="secondary-btn">${ui.add}</button><div class="ms-extra dtdd-conflict"><label><input type="checkbox" id="dtddConflictFilter"> ${ui.conflict}</label></div><p class="dtdd-filter-note">${ui.note}</p></div>`;
    const topicSelect = host.querySelector("#dtddTopicFilter"), severitySelect = host.querySelector("#dtddSeverityFilter"), selectedBox = host.querySelector("#dtddSelectedCriteria");
    const criteria = [];
    window.__DISFILM_DTDD_CRITERIA__ = criteria;
    const renderCriteria = () => { selectedBox.innerHTML = criteria.length ? criteria.map((item,index) => `<span class="dtdd-criterion-chip">${esc(item.label)} <button type="button" data-remove-criterion="${index}" aria-label="${ui.remove}">×</button></span>`).join("") : `<span class="dtdd-empty-selection">—</span>`; };
    topicSelect.addEventListener("change", () => { const topic = topics.find(item => String(item.id) === topicSelect.value); severitySelect.innerHTML = `<option value="">${ui.all}</option>${(topic?.severityLevels || []).map(level => `<option value="${esc(level)}">${esc(label(level))}</option>`).join("")}`; });
    host.querySelector("#dtddAddCriterion").addEventListener("click", () => { const id = topicSelect.value; if (!id) return; const topic = topics.find(item => String(item.id) === id); const presence = host.querySelector("#dtddPresenceFilter").value; const level = severitySelect.value; const key = `${id}|${presence}|${level}`; if (criteria.some(item => item.key === key)) return; criteria.push({ key, topicId:id, presence, level, label:`${label(topic?.name || id)} · ${presence === "yes" ? ui.yes : presence === "no" ? ui.no : ui.any}${level ? ` · ${label(level)}` : ""}` }); renderCriteria(); });
    selectedBox.addEventListener("click", event => { const button = event.target.closest("[data-remove-criterion]"); if (!button) return; criteria.splice(Number(button.dataset.removeCriterion),1); renderCriteria(); });
    renderCriteria();
  } catch (error) { const lang = window.DISFILM_LANGUAGE || "tr"; host.innerHTML = `<div class="family-item"><p class="family-title">${lang === "ar" ? "تصفية إضافية مفصلة" : lang === "en" ? "Detailed additional filtering" : "Detaylı ek filtreleme"}</p><small>${lang === "ar" ? "تعذر تحميل قائمة موضوعات DoesTheDogDie حاليًا." : lang === "en" ? "Could not load the DoesTheDogDie topic catalog." : "DoesTheDogDie konu kataloğu şu anda yüklenemedi."}</small></div>`; console.warn("[dtdd-filter-catalog]", error); }
}
loadDoesTheDogDieFilterCatalog();
window.addEventListener("disfilm:languagechange", () => { const host = document.getElementById("dtddFilterArea"); if (host) { host.dataset.loaded = ""; loadDoesTheDogDieFilterCatalog(); } });

function initLanguageOnlyCheckbox() {
  const root = document.querySelector('[data-ms][data-name="original_language"]');
  if (!root) return;
  if (root.querySelector(".ms-lang-only")) return;
  const extra = root.querySelector(".ms-extra");
  if (!extra) return;
  extra.style.display = "flex"; extra.style.flexDirection = "column"; extra.style.gap = "4px";
  const label = document.createElement("label"); label.style.cssText = "display:flex;align-items:center;gap:6px;cursor:pointer;"; label.innerHTML = `<input type="checkbox" class="ms-lang-only"> Sadece filmin ana dilini dikkate al`;
  extra.appendChild(label);
  root.style.marginBottom = "88px";
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initLanguageOnlyCheckbox);
else initLanguageOnlyCheckbox();

let watchedList = [];
function parseWatchedCSV(text) {
  const lines = text.replace(/^\uFEFF/, "").trim().split(/\r?\n/); if (!lines.length) return [];
  const headers = lines[0].split(",").map(h => h.trim().replace(/^"|"$/g, ""));
  const idx = name => headers.findIndex(h => h.toLowerCase() === name.toLowerCase());
  const iTitle = idx("Original Title"), iYear = idx("Year"), iConst = idx("Const"), iDir = idx("Directors");
  if (iTitle < 0) throw new Error("CSV'de 'Original Title' sütunu yok.");
  const splitLine = (line) => { const out = []; let cur = ""; let q = false; for (let i = 0; i < line.length; i++) { const c = line[i]; if (c === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; } else if (c === "," && !q) { out.push(cur); cur = ""; } else cur += c; } out.push(cur); return out; };
  return lines.slice(1).map(line => { const cols = splitLine(line); return { originalTitle: (cols[iTitle] || "").trim(), year: parseInt(cols[iYear]) || null, imdbId: iConst >= 0 ? (cols[iConst] || "").trim() : "", directors: iDir >= 0 ? (cols[iDir] || "").trim() : "" }; }).filter(r => r.imdbId || r.originalTitle);
}
function filterWatchedLocally(movies) { if (!watchedList.length) return movies; const imdbSet = new Set(watchedList.map(w => String(w.imdbId || "").trim()).filter(Boolean)); if (!imdbSet.size) return movies; return movies.filter(m => { const mImdb = String(m.imdb_id || m.imdbID || m.imdbId || "").trim(); return !(mImdb && imdbSet.has(mImdb)); }); }
function verifyWatched(result) { if (!watchedList.length) return { verified: false, reason: "" }; const rid = String(result.imdbID || result.imdb_id || "").trim(); if (!rid) return { verified: false, reason: "IMDb ID yok" }; const found = watchedList.some(x => String(x.imdbId || "").trim() === rid); return found ? { verified: true, reason: "IMDb ID eşleşti" } : { verified: false, reason: "IMDb ID eşleşmedi" }; }
function currentMode() { return { useWebResearch: document.getElementById("useWebResearch")?.checked ?? false, useAI: document.getElementById("useAI")?.checked ?? false }; }
function updateModeHint() {
  const { useWebResearch, useAI } = currentMode();
  const el = document.getElementById("modeHint");
  if (!el) return;
  let msg = "";
  if (useWebResearch && useAI) msg = "Araştırmaya dayalı veriler yapay zeka ile sınıflandırılır, arama servisi açık. Nesnel veriler sabit kaynaklara dayalı.";
  else if (useWebResearch && !useAI) msg = "Yapay zeka kapalı, araştırmaya dayalı veriler devre dışı. Sadece sabit kaynaklar ve arama servisi açık.";
  else if (!useWebResearch && useAI) msg = "Yapay zeka açık, arama servisi kapalı. Nesnel veriler sabit kaynaklara, subjektif veriler yapay zekaya dayalı.";
  else msg = "Yapay zeka ve arama servisi kapalı. Sadece sabit kaynaklara dayalı nesnel veriler.";
  if (!useAI) msg += " Serbest metin değeri için birebir eşleşme aranır.";
  el.textContent = msg;
}

function collectFilters() {
  const filters = {};
  document.querySelectorAll("[data-ms]").forEach(root => { const name = root.dataset.name; if (name === "sex_details" || name.startsWith("streaming_")) return; const v = msGetValues(root); const conflict = root.querySelector(".ms-conflict")?.checked ?? false; if (v.include.length || v.exclude.length) filters[name] = { include: v.include, exclude: v.exclude, conflict }; });
  const langOnlyEl = document.querySelector('[data-ms][data-name="original_language"] .ms-lang-only');
  const languageOnlyOriginal = langOnlyEl?.checked === true;
  const num = (id, def) => { const el = document.getElementById(id); const v = el ? parseFloat(el.value) : NaN; return Number.isFinite(v) ? v : def; };
  filters.imdbMin = num("imdbMin", 0); filters.imdbMax = num("imdbMax", 10); filters.tmdbMin = num("tmdbMin", 0); filters.tmdbMax = num("tmdbMax", 100);
  const ivEl = document.getElementById("imdbVotesMin"); const ivRaw = ivEl?.value?.trim() ?? ""; filters.imdbVotesMin = ivRaw === "" ? null : (Number.isFinite(parseFloat(ivRaw)) && parseFloat(ivRaw) >= 0 ? parseFloat(ivRaw) : null);
  filters.tmdbVotesMin = num("tmdbVotesMin", 0); filters.yearMin = num("yearMin", null); filters.yearMax = num("yearMax", null); filters.runtimeMin = num("runtimeMin", null); filters.runtimeMax = num("runtimeMax", null);
  for (const id of ["tomatometerVotesMin", "popcornmeterVotesMin", "metascoreReviewsMin", "user_scoreVotesMin", "letterboxdVotesMin", "traktVotesMin"]) {
    const value = num(id, null);
    if (value != null && value >= 0) filters[id] = value;
  }
  const locationMin = num("locationMin", null); const locationMax = num("locationMax", null); if (locationMin != null) filters.locationMin = locationMin; if (locationMax != null) filters.locationMax = locationMax;
  const ratio = (id, enabledId) => { const en = document.getElementById(enabledId); if (!en || !en.checked) return null; const el = document.getElementById(id); return el ? parseFloat(el.value) : null; };
  const dr = ratio("dayRatio", "enableLight"); if (dr != null) filters.dayRatioMin = dr; const or = ratio("outdoorRatio", "enablePlace"); if (or != null) filters.outdoorRatioMin = or; const dd = ratio("dialogueDensity", "enableDialogue"); if (dd != null) filters.dialogueDensityMin = dd;
  const mainMin = num("charMainMin", null), mainMax = num("charMainMax", null); const suppMin = num("charSuppMin", null), suppMax = num("charSuppMax", null); const extraMin = num("charExtraMin", null), extraMax = num("charExtraMax", null);
  if (mainMin != null || mainMax != null || suppMin != null || suppMax != null || extraMin != null || extraMax != null) filters.characterDensity = { mainMin, mainMax, supportMin: suppMin, supportMax: suppMax, extraMin, extraMax };
  const family = {};
  document.querySelectorAll("[data-family-key]").forEach(el => {
    const key = el.dataset.familyKey;
    const int = el.querySelector(`input[name="int_${key}"]:checked`)?.value || "";
    const app = el.querySelector(`input[name="app_${key}"]:checked`)?.value || "";
    const inv = el.querySelector(".family-invisible-check")?.checked ?? false;
    let details = null;
    let freeText = "";
    if (key === "sex_nudity") {
      const ms = el.querySelector('[data-ms][data-name="sex_details"]');
      if (ms) { const v = msGetValues(ms); if (v.include.length || v.exclude.length) details = { include: v.include, exclude: v.exclude, conflict: ms.querySelector(".ms-conflict")?.checked ?? false }; }
    }
    if (key === "propaganda") {
      const checkedTypes = Array.from(el.querySelectorAll("[data-propaganda-type]:checked")).map(cb => ({ id: cb.dataset.propagandaType, label: PROPAGANDA_TYPES.find(o => String(o.id) === String(cb.dataset.propagandaType))?.label || cb.dataset.propagandaType }));
      if (checkedTypes.length) details = { include: checkedTypes, exclude: [], conflict: false };
      freeText = (el.querySelector("[data-propaganda-freetext]")?.value || "").trim();
    }
    if (int || app || details || freeText) {
      const entry = { intensity: int, approach: app, evaluateInvisible: inv, details };
      if (freeText) entry.freeText = freeText;
      family[key] = entry;
    }
  });
  if (Object.keys(family).length) filters.family_content = family;
  const dtddCriteria = window.__DISFILM_DTDD_CRITERIA__ || [];
  if (dtddCriteria.length) filters.doesthedogdie = { criteria: dtddCriteria.map(({topicId,presence,level}) => ({ topicId, presence, level })), conflict: document.getElementById("dtddConflictFilter")?.checked === true };
  // Yalnızca açıkça "true" veya "false" seçildiğinde filtre uygula.
  // Boş seçim "filtre yok" sayılır, yanlışlıkla tüm sonuçları filtrelemez.
  const adultChoice = document.querySelector('input[name="adult_filter"]:checked')?.value;
  if (adultChoice === "true") filters.adult = true;
  else if (adultChoice === "false") filters.adult = false;
  filters.freeStreamingOnly = document.getElementById("freeStreamingOnly")?.checked === true;
  const streamingPreferences = {};
  for (const [group, field] of [["languages", "streaming_languages"], ["modes", "streaming_modes"], ["qualities", "streaming_qualities"]]) {
    const host = document.querySelector(`[data-ms][data-name="${field}"]`);
    if (!host) continue;
    const values = msGetValues(host);
    const include = values.include.filter(item => item.id != null).map(item => item.label);
    const exclude = values.exclude.map(item => item.label);
    const custom = values.include.filter(item => item.id == null).map(item => item.label);
    if (include.length || exclude.length || custom.length) streamingPreferences[group] = { include, exclude, custom };
  }
  if (Object.keys(streamingPreferences).length) filters.streamingPreferences = streamingPreferences;
  const selectedOther = [...(filters.watch_providers?.include || []), ...(filters.watch_providers?.exclude || [])].some(item => String(item.id) === "other");
  if (selectedOther) filters.watchProviderCatalog = (STATIC_OPTIONS.watch_providers || []).filter(item => String(item.id) !== "other").map(item => item.label || item.name).filter(Boolean);
  const customPlatforms = (document.getElementById("streamingCustom")?.value || "").split(/[;,\n]/).map(x => x.trim()).filter(x => x.length >= 2);
  if (customPlatforms.length) {
    const uniquePlatforms = new Map();
    for (const name of customPlatforms) if (!uniquePlatforms.has(name.toLocaleLowerCase("tr"))) uniquePlatforms.set(name.toLocaleLowerCase("tr"), name);
    filters.streamingCustom = [...uniquePlatforms.values()];
    // Özel platformları watch_providers multi-select'ine "custom:" prefix ile ekle.
    // Böylece ön tanımlı platformlarla OR mantığında çalışır.
    if (!filters.watch_providers) filters.watch_providers = { include: [], exclude: [], conflict: false };
    const customIds = new Set((filters.watch_providers.include || []).map(x => String(x.id)));
    for (const name of filters.streamingCustom) {
      const customId = `custom:${name.toLocaleLowerCase("tr")}`;
      if (!customIds.has(customId)) {
        filters.watch_providers.include.push({ id: customId, label: name });
        customIds.add(customId);
      }
    }
  }
  for (const [field, ids] of Object.entries({ tomatometer: ["tomatometerMin","tomatometerMax"], popcornmeter: ["popcornmeterMin","popcornmeterMax"], user_score: ["user_scoreMin","user_scoreMax"], letterboxd: ["letterboxdMin","letterboxdMax"], trakt: ["traktMin","traktMax"], rogerebert: ["rogerebertMin","rogerebertMax"], actorCount: ["actorCountMin","actorCountMax"], metascore: ["metascoreMin","metascoreMax"], revenue: ["revenueMin","revenueMax"], budget: ["budgetMin","budgetMax"] })) {
    const lo = num(ids[0], null), hi = num(ids[1], null);
    if (lo != null) filters[`${field}Min`] = lo;
    if (hi != null) filters[`${field}Max`] = hi;
  }
  if (languageOnlyOriginal) filters.languageOnlyOriginal = true;
  const includeUnknownEl = document.getElementById("includeUnknown");
  if (includeUnknownEl?.checked === true) filters.includeUnknown = true;
  const scanCacheFirstEl = document.getElementById("scanCacheFirst");
  filters.scanCacheFirst = scanCacheFirstEl?.checked === true;
  return filters;
}

async function fetchAccountExcludedImdbs() {
  const wants = [];
  if (document.getElementById("excludeWatched")?.checked) wants.push("watched");
  if (document.getElementById("excludeWant")?.checked) wants.push("want");
  if (document.getElementById("excludeWont")?.checked) wants.push("wont");
  if (!wants.length) return { imdbs: [], tmdbIds: [], movies: [] };
  try {
    const res = await fetch(`${API_BASE}/user/excluded-imdbs?listType=${encodeURIComponent(wants.join(","))}`, {
      credentials: "include",
      headers: window.__DISFILM_SEARCH_ID ? { "X-Search-Id": window.__DISFILM_SEARCH_ID } : {}
    });
    if (!res.ok) return { imdbs: [], tmdbIds: [], movies: [], __error: `HTTP ${res.status}` };
    const data = await res.json();
    return { imdbs: Array.isArray(data.imdbs) ? data.imdbs : [], tmdbIds: Array.isArray(data.tmdbIds) ? data.tmdbIds : [], movies: Array.isArray(data.movies) ? data.movies : [] };
  } catch (e) { return { imdbs: [], tmdbIds: [], movies: [], __error: String(e.message || e) }; }
}

// ✅ FAZ E: Taxonomy filtrelerinden keyword ID'lerini topla
function getTaxonomyKeywordIds(filters) {
  const tax = window.UserUI && window.UserUI.taxonomy;
  if (!tax || !tax._keywordMap) return { keywordIds: [], fromSlugs: [] };
  const keywordIds = new Set();
  const fromSlugs = [];
  const fields = ["subgenres", "tropes", "themes"];
  for (const field of fields) {
    const inc = filters[field]?.include || [];
    for (const item of inc) {
      const ids = tax._keywordMap[item.id];
      if (Array.isArray(ids) && ids.length) {
        for (const id of ids) if (Number.isFinite(id)) keywordIds.add(id);
        fromSlugs.push(`${field}:${item.id}`);
      }
    }
  }
  return { keywordIds: [...keywordIds], fromSlugs };
}

// ✅ FAZ H: Serbest metin keyword'unu TMDB keyword ID'lerine çözmeyi dener.
// Öncelik: tam slug → tam TR/EN label → kısmi label (içerir).
// Bulunamazsa null döner (AI fallback için filters.keywords.__unresolved'a yazılır).
function resolveFreeTextToKeywordIds(freeText) {
  const q = norm(freeText);
  if (!q || q.length < 2) return null;
  const tax = window.UserUI && window.UserUI.taxonomy;
  if (!tax || !tax._keywordMap) return null;
  const cats = ["subgenres", "tropes", "themes"];
  for (const cat of cats) {
    const list = tax[cat] || [];
    for (const item of list) {
      if (norm(item.label) === q || norm(item.label_en) === q || norm(item.id) === q) {
        const ids = tax._keywordMap[item.id];
        if (Array.isArray(ids) && ids.length) return ids.filter(x => Number.isFinite(x));
      }
    }
  }
  for (const cat of cats) {
    const list = tax[cat] || [];
    for (const item of list) {
      if (norm(item.label).includes(q) || norm(item.label_en).includes(q)) {
        const ids = tax._keywordMap[item.id];
        if (Array.isArray(ids) && ids.length) return ids.filter(x => Number.isFinite(x));
      }
    }
  }
  return null;
}

// ✅ FAZ E + FAZ H: poolMode desteği + serbest keyword çözümü
function buildDiscoverParams(filters, page, poolMode = "auto") {
  const params = new URLSearchParams();
  params.set("language", (window.DISFILM_TMDB_LOCALE || "tr-TR"));
  params.set("page", String(page || 1));
  // "Yok" seçimi TMDB aday havuzunda da yetişkin içerikleri dışarıda bırakır; "Var" için son doğrulama backend'dedir.
  params.set("include_adult", filters.adult === false ? "false" : "true");
  params.set("sort_by", filters.__sortBy || "vote_average.desc");
  if (Number(filters.tmdbVotesMin) > 0) params.set("vote_count.gte", String(Number(filters.tmdbVotesMin)));
  const validId = (id) => id != null && id !== "" && id !== "__space__" && id !== "__studio__";

  if (filters.genres?.include?.length) {
    const ids = filters.genres.include.map(g => g.tmdbId || g.id).filter(id => /^\d+$/.test(String(id || "")));
    if (ids.length) params.set("with_genres", [...new Set(ids)].join("|"));
  }
  if (filters.genres?.exclude?.length) {
    const ids = filters.genres.exclude.map(g => g.tmdbId || g.id).filter(id => /^\d+$/.test(String(id || "")));
    if (ids.length) params.set("without_genres", [...new Set(ids)].join("|"));
  }

  if (poolMode === "keyword" || poolMode === "no-keyword") {
    const { keywordIds } = getTaxonomyKeywordIds(filters);
    if (keywordIds.length) {
      if (poolMode === "keyword") params.set("with_keywords", keywordIds.join("|"));
      else if (poolMode === "no-keyword") params.set("without_keywords", keywordIds.join("|"));
    }
  }

  if (filters.original_language?.include?.length) { const id = filters.original_language.include[0]?.id; if (validId(id)) params.set("with_original_language", id); }
  if (filters.production_countries?.include?.length) { const ids = filters.production_countries.include.map(c => c.id).filter(validId); if (ids.length) params.set("with_origin_country", ids.join("|")); }
  if (filters.company?.include?.length) { const ids = filters.company.include.map(c => c.id).filter(validId); if (ids.length) params.set("with_companies", ids.join("|")); }
  if (filters.company?.exclude?.length) { const ids = filters.company.exclude.map(c => c.id).filter(validId); if (ids.length) params.set("without_companies", ids.join("|")); }

  // ✅ FAZ H: Keywords — serbest değerleri TMDB keyword ID'ye çöz; çözülemeyenleri AI'ya bırak
  if (filters.keywords?.include?.length) {
    const ids = [];
    const unresolved = [];
    for (const k of filters.keywords.include) {
      if (validId(k.id)) { ids.push(k.id); continue; }
      const resolved = resolveFreeTextToKeywordIds(k.label || "");
      if (resolved && resolved.length) { for (const id of resolved) ids.push(id); continue; }
      unresolved.push(k.label || "");
    }
    if (ids.length) params.set("with_keywords", [...new Set(ids)].join("|"));
    filters.keywords.__unresolved = unresolved.filter(Boolean);
  }
  if (filters.keywords?.exclude?.length) { const ids = filters.keywords.exclude.map(k => k.id).filter(validId); if (ids.length) params.set("without_keywords", ids.join("|")); }

  if (filters.cast?.include?.length) { const ids = filters.cast.include.map(c => c.id).filter(validId); if (ids.length) params.set("with_cast", ids.join("|")); }
  const crewIds = [];
  if (filters.director?.include?.length) for (const c of filters.director.include) if (validId(c.id)) crewIds.push(c.id);
  if (filters.writers?.include?.length) for (const c of filters.writers.include) if (validId(c.id)) crewIds.push(c.id);
  if (crewIds.length) params.set("with_crew", crewIds.join("|"));
  // İzleme platformu eşleşmesi artık sonuç havuzu oluştuktan sonra
  // Streaming Availability → Watchmode → TMDB sırasıyla backend'de doğrulanır.
  if (filters.tmdbMin > 0) params.set("vote_average.gte", String(filters.tmdbMin / 10));
  if (filters.tmdbMax < 100) params.set("vote_average.lte", String(filters.tmdbMax / 10));
  if (filters.yearMin != null) params.set("primary_release_date.gte", `${filters.yearMin}-01-01`);
  if (filters.yearMax != null) params.set("primary_release_date.lte", `${filters.yearMax}-12-31`);
  if (filters.runtimeMin != null) params.set("with_runtime.gte", String(filters.runtimeMin));
  if (filters.runtimeMax != null) params.set("with_runtime.lte", String(filters.runtimeMax));
  return params;
}

// ✅ FAZ E: runResearch — iki havuz bilgisini backend'e taşır
// SSE okuyucusu: parçalı yanıtları, CRLF satır sonlarını ve EOF'daki son olayı işler.
async function runResearch(movies, filters, options = {}) {
  const batchSize = TARGET_COUNT;
  const chunks = [];
  for (let i = 0; i < movies.length; i += batchSize) chunks.push(movies.slice(i, i + batchSize));
  const combined = [];
  for (let i = 0; i < chunks.length; i++) {
    if (options.signal?.aborted) throw new DOMException("İşlem iptal edildi", "AbortError");
    const part = await runResearchSingle(chunks[i], filters, {
      ...options,
      onProgress: progress => {
        if (typeof options.onProgress !== "function") return;
        const local = Math.max(0, Math.min(100, Number(progress?.percent) || 0));
        const percent = Math.round(((i + local / 100) / Math.max(1, chunks.length)) * 100);
        options.onProgress({ percent, text: `Araştırma grubu ${i + 1}/${chunks.length}: ${progress?.text || "işleniyor"}` });
      }
    });
    combined.push(...part);
  }
  return combined;
}

async function runResearchSingle(movies, filters, { refresh = false, forceAll = false, onProgress, onIdentity, onMovie, signal, poolInfo = null, aiInstruction = "" } = {}) {
  const { useWebResearch, useAI } = currentMode();
  const payload = { movies: movies.slice(0, TARGET_COUNT), filters, useWebResearch, useAI, refresh, forceAll, language: window.DISFILM_LANGUAGE || "tr", aiInstruction: String(aiInstruction || "").slice(0, FILM_OPTIONS.ai.instructionMaxChars) };
  if (poolInfo) payload.poolInfo = poolInfo;

  const res = await fetch(`${API_BASE}/research`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "Accept": "text/event-stream",
      ...(window.__DISFILM_SEARCH_ID ? { "X-Search-Id": window.__DISFILM_SEARCH_ID } : {})
    },
    body: JSON.stringify(payload),
    signal
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    let message = "";
    try { message = JSON.parse(body).error || ""; } catch {}
    throw new Error(message || body || `Araştırma hatası: ${res.status}`);
  }
  if (!res.body || typeof res.body.getReader !== "function") {
    throw new Error("Araştırma yanıtı akış biçiminde alınamadı.");
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let sawDone = false;
  let finalMovies = null;
  const collected = [];

  function handleEvent(block) {
    const dataLines = block
      .split(/\r?\n/)
      .filter(line => line.startsWith("data:"))
      .map(line => line.slice(5).replace(/^ /, ""));
    if (!dataLines.length) return;

    let msg;
    try { msg = JSON.parse(dataLines.join("\n")); }
    catch { return; }
    if (!msg || typeof msg !== "object") return;

    if (msg.type === "start") {
      onProgress?.({ percent: 0, text: `Başlıyor (${msg.total} film)` });
    } else if (msg.type === "step") {
      const pct = Math.round((Number(msg.index || 0) / Math.max(1, Number(msg.total || 0))) * 100);
      const stageText = msg.stage === "zenginleştiriliyor" ? `${msg.title} — kaynaklar çekiliyor`
        : msg.stage === "sınıflandırılıyor" ? `${msg.title} — YZ`
        : msg.stage === "önbellekten" ? `${msg.title} — önbellekten`
        : `${msg.title} — okunuyor`;
      onProgress?.({ percent: pct, text: stageText });
    } else if (msg.type === "identity") {
      if (msg.movie) { try { onIdentity?.(msg.movie); } catch {} }
    } else if (msg.type === "movie") {
      if (msg.movie) { collected.push(msg.movie); try { onMovie?.(msg.movie); } catch {} }
      const pct = Math.round(((Number(msg.index || 0) + 1) / Math.max(1, Number(msg.total || 0))) * 100);
      const movie = msg.movie || {};
      onProgress?.({ percent: pct, text: `${movie.original_title || movie.title || "Film"} tamamlandı` });
    } else if (msg.type === "poolInfo") {
      onProgress?.({ percent: 0, text: `Havuz: ${msg.poolA || 0} keyword'lü + ${msg.poolB || 0} keyword'süz` });
    } else if (msg.type === "done") {
      sawDone = true;
      finalMovies = Array.isArray(msg.movies) ? msg.movies : collected;
    } else if (msg.type === "error") {
      throw new Error(msg.message || "Bilinmeyen araştırma hatası");
    }
  }

  function drainEvents(final = false) {
    // SSE olayları boş satırla ayrılır. CRLF ve LF biçimlerinin ikisini de destekle.
    const blocks = buffer.split(/\r?\n\r?\n/);
    buffer = final ? "" : (blocks.pop() || "");
    for (const block of blocks) {
      if (block.trim()) handleEvent(block);
      if (sawDone) break;
    }
    if (final && buffer.trim() && !sawDone) handleEvent(buffer);
  }

  try {
    while (!sawDone) {
      const { value, done } = await reader.read();
      if (done) {
        buffer += decoder.decode();
        drainEvents(true);
        break;
      }
      buffer += decoder.decode(value, { stream: true });
      drainEvents(false);
    }
  } finally {
    try { reader.releaseLock(); } catch {}
  }

  if (!sawDone) throw new Error("Araştırma tamamlanmadı.");
  return finalMovies.map(m => ({ ...m, ai_requested: useAI, web_requested: useWebResearch }));
}
async function fetchMovieDetails(movie, forceAll = false, signal, aiInstruction = "", onlyFields = null, fieldOptions = null) { const payload = { movie, forceAll, language: window.DISFILM_LANGUAGE || "tr", aiInstruction: String(aiInstruction || "").slice(0, FILM_OPTIONS.ai.instructionMaxChars) }; if (Array.isArray(onlyFields)) payload.onlyFields = onlyFields; if (fieldOptions && typeof fieldOptions === "object") payload.fieldOptions = fieldOptions; const adminToken = typeof window.__adminToken === "function" ? window.__adminToken() : ""; const headers = { "Content-Type": "application/json", ...(adminToken ? { "Authorization": `Bearer ${adminToken}` } : {}) }; const res = await fetch(`${API_BASE}/movie/details`, { method: "POST", credentials: "include", headers, body: JSON.stringify(payload), signal }); if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err.error || `Detay hatası: ${res.status}`); } const data = await res.json(); return data.movie || null; }
async function fetchStaticOptions() {
  try {
    const res = await fetch(`${API_BASE}/static/options`, { credentials: "include" });
    if (!res.ok) return;
    const data = await res.json();
    const opts = data.options || {};
    for (const [field, list] of Object.entries(opts)) {
      if (!Array.isArray(list) || !list.length) continue;
      if (field === "genres" || field === "award" || field === "award_nom") {
        const source = field === "genres" ? IMDB_GENRE_OPTIONS : field === "award" ? IMDB_AWARD_WIN_OPTIONS : IMDB_AWARD_NOM_OPTIONS;
        const merged = field === "genres"
          ? list.filter(item => !/^(soap|soap opera|telenovela|pembe dizi|pembe diziler)$/i.test(norm(String(item?.label || ""))))
          : [...list];
        const normalizeOption = value => norm(String(value || "").replace(/[._-]+/g, " "));
        for (const imdbOption of source) {
          const imdbNames = [imdbOption.label, ...(imdbOption.extra?.aliases || [])].map(normalizeOption);
          const matches = merged.filter(item => [item.label, ...(item.extra?.aliases || [])].some(value => imdbNames.includes(normalizeOption(value))));
          const existing = matches[0];
          if (existing) {
            const sourceTmdbId = /^\d+$/.test(String(existing.id || "")) ? String(existing.id) : existing.extra?.tmdbId;
            existing.extra = { ...(existing.extra || {}), aliases: [...new Set([...(existing.extra?.aliases || []), ...(imdbOption.extra?.aliases || []), ...matches.slice(1).flatMap(item => item.extra?.aliases || [])])], ...(sourceTmdbId ? { tmdbId: sourceTmdbId } : {}) };
            // UI/backend hiyerarşisi için sabit kanonik ID korunur; TMDB sayısal ID ayrı saklanır.
            existing.id = imdbOption.id;
            existing.label = imdbOption.label;
            for (const duplicate of matches.slice(1)) { const index = merged.indexOf(duplicate); if (index >= 0) merged.splice(index, 1); }
          } else merged.push(imdbOption);
        }
        STATIC_OPTIONS[field] = merged;
        continue;
      }
      if (field === "company" && Array.isArray(STATIC_OPTIONS.company) && STATIC_OPTIONS.company.length > 0) continue;
      if (field === "subgenres" || field === "tropes" || field === "themes") {
        if (!Array.isArray(STATIC_OPTIONS[field]) || STATIC_OPTIONS[field].length === 0) {
          STATIC_OPTIONS[field] = list;
        }
        continue;
      }
      STATIC_OPTIONS[field] = list;
    }
    try {
      const providerRes = await fetch(`${API_BASE}/streaming/providers?language=${encodeURIComponent(window.DISFILM_LANGUAGE || "tr")}`, { credentials: "include" });
      if (providerRes.ok) {
        const providerData = await providerRes.json();
        STATIC_OPTIONS.watch_providers = [...(Array.isArray(providerData.providers) ? providerData.providers : []), { id: "internet_archive", label: "Internet Archive", source: "internet_archive" }, { id: "other", label: "Diğer", source: "other" }];
      } else throw new Error(`HTTP ${providerRes.status}`);
    } catch (e) {
      console.warn("streaming provider catalog:", e.message);
      try { const providerRes = await fetch(`${API_BASE}/tmdb/watch/providers/movie?watch_region=TR&language=${window.DISFILM_TMDB_LOCALE || "tr-TR"}`, { credentials: "include" }); if (providerRes.ok) { const providerData = await providerRes.json(); STATIC_OPTIONS.watch_providers = [...(providerData.results || []).map(x => ({ id: x.provider_id, label: x.provider_name, source: "tmdb" })), { id: "internet_archive", label: "Internet Archive", source: "internet_archive" }, { id: "other", label: "Diğer", source: "other" }]; } } catch (fallbackError) { console.warn("TMDB watch providers:", fallbackError.message); }
    }
    if (!(STATIC_OPTIONS.watch_providers || []).some(item => String(item.id) === "internet_archive")) STATIC_OPTIONS.watch_providers = [...(STATIC_OPTIONS.watch_providers || []), { id: "internet_archive", label: "Internet Archive", source: "internet_archive" }];
    if (!(STATIC_OPTIONS.watch_providers || []).some(item => String(item.id) === "other")) STATIC_OPTIONS.watch_providers = [...(STATIC_OPTIONS.watch_providers || []), { id: "other", label: "Diğer", source: "other" }];
  } catch (e) { console.warn("static options:", e.message); }
}
function looksLikeId(s) { if (s == null) return true; const t = String(s).trim(); if (!t) return true; if (/^(nm|tt)\d+$/i.test(t) || /^\d+$/.test(t) || /^[QP]\d+$/i.test(t) || /^person[\/_-]\d+$/i.test(t) || /^id[\/_-]?\d+$/i.test(t) || /^@\d+$/.test(t) || /^<\s*\w+\s+\d+\s*>$/.test(t) || /^\[object /i.test(t) || /^\{/.test(t) || /^\[/.test(t) || /":\s*"/.test(t)) return true; if (t === "undefined" || t === "null" || t === "NaN") return true; if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(t) || /^[0-9a-f]{24}$/i.test(t)) return true; return false; }
function cleanPersonName(raw) { if (typeof raw !== "string") return ""; let t = raw.trim(); if (!t) return ""; if (/<a\b/i.test(t)) { const m = t.match(/>([^<>]+)</); if (m && m[1]) { t = m[1].trim(); if (!t || looksLikeId(t)) return ""; return t; } } if (/^\{/.test(t) || /^\[/.test(t)) { try { const parsed = JSON.parse(t); if (Array.isArray(parsed)) { for (const it of parsed) { if (typeof it === "string") { const c = cleanPersonName(it); if (c) return c; } if (it && typeof it === "object" && typeof it.name === "string") { const c = cleanPersonName(it.name); if (c) return c; } } return ""; } if (parsed && typeof parsed === "object") { for (const k of ["name", "original_name", "full_name"]) if (typeof parsed[k] === "string") { const c = cleanPersonName(parsed[k]); if (c) return c; } } } catch { return ""; } return ""; } t = t.replace(/\s*\((?:person|nm|tt|id)[\s\/_-]*\d+\)\s*$/i, "").trim(); t = t.replace(/\s*\(\d{4,}\)\s*$/i, "").trim(); if (!t || looksLikeId(t)) return ""; return t; }
function nameLink(name, profilePath, role = "", gender = null, imdbId = null, tmdbId = null) { const personId = /^nm\d{5,12}$/i.test(String(imdbId || "")) ? String(imdbId) : ""; const numericTmdbId = /^\d{1,12}$/.test(String(tmdbId || "")) ? String(tmdbId) : ""; const src = profilePath ? profileUrl(profilePath) : ""; return `<a href="#" class="person-link" data-person-src="${esc(src)}" data-person-imdb="${esc(personId)}" data-person-tmdb="${esc(numericTmdbId)}" data-person-name="${esc(name)}" data-person-role="${esc(role)}" data-person-gender="${esc(gender ?? "")}">${!src ? `<span class="person-no-photo" aria-label="Fotoğraf yok">♙</span> ` : ""}${esc(name)}</a>`; }
function personList(items, includeProfile = true, role = "") { if (!Array.isArray(items) || !items.length) return ""; return items.map(it => { if (it == null) return ""; if (typeof it === "number" || typeof it === "boolean" || typeof it === "function") return ""; if (typeof it === "string") { const n = cleanPersonName(it); return n ? (includeProfile ? nameLink(n, null, role) : esc(n)) : ""; } if (typeof it === "object") { const candidates = [it.name, it.original_name, it.full_name, it.title, it.label]; let name = ""; for (const cand of candidates) if (typeof cand === "string" && cand.trim()) { const cleaned = cleanPersonName(cand); if (cleaned) { name = cleaned; break; } } if (!name) return ""; return includeProfile ? nameLink(name, it.profile_path, role, it.gender, it.imdb_id || it.nconst || (/^nm\d{5,12}$/i.test(String(it.id || "")) ? it.id : ""), it.tmdb_id || (typeof it.id === "number" || /^\d+$/.test(String(it.id || "")) ? it.id : "")) : esc(name); } return ""; }).filter(Boolean).join(", "); }
function renderLocationCountBadge(m) { const count = m.location_count; if (count == null || count <= 0) return ""; const src = m.location_count_source || ""; const label = (src === "ai" || src === "ai-mode") ? "yapay zeka" : "tahmini"; return `<span class="location-mode-badge" data-source="${esc(src)}">Mekân: ${esc(count)} <em class="estimated">(${label})</em></span>`; }
function renderMovieLists(m) { if (!Array.isArray(m.movie_lists) || !m.movie_lists.length) return ""; return m.movie_lists.map(l => { const name = String(l.name || "").replace(/_/g, " "); return `<span class="list-badge">${esc(name)}${l.position ? ` #${l.position}` : ""}</span>`; }).join(""); }
