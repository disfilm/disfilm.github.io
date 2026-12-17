/* options.js — Film Keşif Motoru frontend merkezi seçenekleri.
 * Bakım notu: Bir ayarı değiştirirken ilişkili controls/filters/ui gibi yinelenen
 * sınırları birlikte güncelleyin; backend güvenlik sınırları frontend sınırından bağımsızdır.
 * Kaynak: 02.12.2026 tarihli kaynak ZIP'i.
 * Bu dosya ayarları tanımlar. Mevcut frontend dosyalarının bu nesneyi
 * kullanması için ayrıca entegrasyon gerekir. İlk değerler mevcut HTML/JS
 * davranışını korur. Film yılı aralığı kesin olarak 1870–2070'tir.
 * Büyük taxonomy/sözlük listeleri burada kopyalanmaz; mevcut modüller sahip.
 */
(function (global) {
  "use strict";

  const OPTIONS = {
    // Bu ayar, meta değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
    meta: {
      // Bu yapılandırmanın şema sürümüdür; biçim değişikliklerinde artırılır, uygulama sürümüyle karıştırılmaz.
      configVersion: 2,
      // true ise merkezi ayarların başlangıç değerleri eski varsayılan davranışı korumak üzere seçilmiştir.
      defaultsPreserveCurrentBehavior: true,
      // Bu ayarların çıkarıldığı kaynak kod/ZIP anlık görüntüsünün tarihidir; çalışma zamanında kullanılmaz.
      sourceSnapshot: "2026-12-03",
    },

    // Bu ayar, ui değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
    ui: {
      // Kullanıcı henüz dil seçmediyse uygulanacak dil kodudur; desteklenen dillerden biri olmalıdır.
      defaultLanguage: "auto",
      // Arayüzde sunulan dillerin listesidir; value uygulama kodu, label görünen ad, tmdbLocale TMDB dil/ülke kodudur.
      languages: [
        { value: "tr", label: "Türkçe", tmdbLocale: "tr-TR" },
        { value: "en", label: "English", tmdbLocale: "en-US" },
        { value: "ar", label: "العربية", tmdbLocale: "ar-SA" },
      ],
      // Kullanıcı tema tercihi yoksa backend tarafından atanacak tema kimliğidir.
      defaultTheme: "default",
      // Kullanıcıya sunulan görsel tema seçenekleridir; value ilgili CSS tema sınıfı/kimliğiyle eşleşmelidir.
      themes: [
        { value: "default", label: "Varsayılan" },
        { value: "theme-ottoman", label: "Osmanlı" },
        { value: "theme-seljuk", label: "Selçuklu" },
        { value: "theme-andalus", label: "Endülüs" },
        { value: "theme-roman", label: "Roma" },
        { value: "theme-persian", label: "Pers" },
        { value: "theme-egypt", label: "Mısır" },
        { value: "theme-byzantine", label: "Bizans" },
        { value: "theme-greek", label: "Yunan" },
      ],
      // Seçilen arayüz dilinin tarayıcıda saklandığı anahtar; değiştirilirse eski tercihler okunamayabilir.
      languageStorageKey: "disfilm_language",
      // Seçilen temanın tarayıcıda saklandığı anahtar; değiştirilirse eski tercihler okunamayabilir.
      themeStorageKey: "disfilm_theme",
    },

    // Bu ayar, api değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
    api: {
      // İstemcinin kullanacağı API ortamı anahtarıdır; environmentBaseUrls içinde karşılığı bulunmalıdır.
      environment: "test",
      // API isteklerinin gönderileceği temel backend adresidir; Vercel API adresiyle aynı olmalıdır.
      baseUrl: "https://film-proxy-test.vercel.app",
      // CORS yanıtında çerez/kimlik bilgisi gönderimine izin verilip verilmediğidir.
      credentials: "include",
      // Ortam adlarını API temel adreslerine eşler; yeni ortam eklerken environment ile aynı anahtarı kullanın.
      environmentBaseUrls: {
        // Bu ayar, test değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        test: "https://film-proxy-test.vercel.app",
      },
    },

    // Bu ayar, search değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
    search: {
      // Arama sonucunda hedeflenen uygun film sayısıdır; artırmak daha fazla sonuç aratabilir ve süreyi uzatabilir.
      targetCount: 10,
      // Harici film kataloğunda taranmasına izin verilen en yüksek sayfa numarasıdır; API sınırlarını aşmayın.
      maxPage: 500,
      // Hedef film sayısına ulaşmak için yapılabilecek en fazla arama/tarama turudur.
      maxIterations: 5,
      // Bir arama partisinin tamamlanması için tanınan azami süredir (milisaniye).
      batchTimeoutMs: 30000,
      // Arama sonuçları için başlangıç sıralama stratejisidir; sortStrategies içinde bulunmalıdır.
      defaultSort: "tmdb_vote_average_desc",
      // Arama sırasında kullanılmasına izin verilen sıralama stratejileridir; API/uygulama tarafından desteklenen değerleri yazın.
      sortStrategies: ["tmdb_vote_average_desc"],
      // Önbelleği önce tarama davranışının varsayılan etkinlik değeridir.
      scanCacheFirstDefault: true,
      // Aday filmlerin hangi sırayla değerlendirileceğini belirtir; mevcut sıralama kodunun beklediği sabit değer kullanılmalıdır.
      candidateOrder: "descending_vote_average",
      // Her arama partisinde hedeflenen eşleşme/adayı sayısıdır; büyütmek işlem yükünü artırabilir.
      matchingTargetPerBatch: 10,
    },

    // Bu ayar, filters değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
    filters: {
      // Bu ayar, numeric değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
      numeric: {
        // Bu ayar, imdb min değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        imdbMin: { min: 0, max: 10, step: 0.1, value: null, placeholder: "0" },
        // Bu ayar, imdb max değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        imdbMax: { min: 0, max: 10, step: 0.1, value: null, placeholder: "10" },
        // Bu ayar, imdb votes min değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        imdbVotesMin: { min: 0, max: null, step: 10, value: null, placeholder: "0" },
        // Bu ayar, tmdb votes min değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        tmdbVotesMin: { min: 0, max: null, step: 100, value: null, placeholder: "0" },
        // Bu ayar, tmdb min değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        tmdbMin: { min: 0, max: 100, step: 1, value: null, placeholder: "0" },
        // Bu ayar, tmdb max değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        tmdbMax: { min: 0, max: 100, step: 1, value: null, placeholder: "100" },
        // Bu ayar, year min değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        yearMin: { min: 1870, max: 2070, step: 1, value: null, placeholder: "1870" },
        // Bu ayar, year max değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        yearMax: { min: 1870, max: 2070, step: 1, value: null, placeholder: "2070" },
        // Bu ayar, runtime min değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        runtimeMin: { min: 0, max: null, step: 1, value: null, placeholder: "0 dk" },
        // Bu ayar, runtime max değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        runtimeMax: { min: 0, max: null, step: 1, value: null, placeholder: "– dk" },
        // Bu ayar, metascore min değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        tomatometerMin: { min: 0, max: 100, step: 1, value: null, placeholder: "0" },
        tomatometerMax: { min: 0, max: 100, step: 1, value: null, placeholder: "100" },
        popcornmeterMin: { min: 0, max: 100, step: 1, value: null, placeholder: "0" },
        popcornmeterMax: { min: 0, max: 100, step: 1, value: null, placeholder: "100" },
        user_scoreMin: { min: 0, max: 10, step: 0.1, value: null, placeholder: "0" },
        user_scoreMax: { min: 0, max: 10, step: 0.1, value: null, placeholder: "10" },
        letterboxdMin: { min: 0, max: 5, step: 0.1, value: null, placeholder: "0" },
        letterboxdMax: { min: 0, max: 5, step: 0.1, value: null, placeholder: "5" },
        tomatometerVotesMin: { min: 0, max: null, step: 1, value: null, placeholder: "0" },
        popcornmeterVotesMin: { min: 0, max: null, step: 1, value: null, placeholder: "0" },
        metascoreReviewsMin: { min: 0, max: null, step: 1, value: null, placeholder: "0" },
        user_scoreVotesMin: { min: 0, max: null, step: 1, value: null, placeholder: "0" },
        letterboxdVotesMin: { min: 0, max: null, step: 1, value: null, placeholder: "0" },
        traktVotesMin: { min: 0, max: null, step: 1, value: null, placeholder: "0" },
        traktMin: { min: 0, max: 100, step: 1, value: null, placeholder: "0" },
        traktMax: { min: 0, max: 100, step: 1, value: null, placeholder: "100" },
        rogerebertMin: { min: 0, max: 4, step: 0.5, value: null, placeholder: "0" },
        rogerebertMax: { min: 0, max: 4, step: 0.5, value: null, placeholder: "4" },
        actorCountMin: { min: 0, max: 10000, step: 1, value: null, placeholder: "0" },
        actorCountMax: { min: 0, max: 10000, step: 1, value: null, placeholder: "—" },
        metascoreMin: { min: 0, max: 100, step: 1, value: null, placeholder: "0" },
        // Bu ayar, metascore max değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        metascoreMax: { min: 0, max: 100, step: 1, value: null, placeholder: "100" },
        // Bu ayar, revenue min değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        revenueMin: { min: 0, max: null, step: 100000, value: null, placeholder: "0" },
        // Bu ayar, revenue max değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        revenueMax: { min: 0, max: null, step: 100000, value: null, placeholder: "—" },
        // Bu ayar, budget min değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        budgetMin: { min: 0, max: null, step: 100000, value: null, placeholder: "0" },
        // Bu ayar, budget max değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        budgetMax: { min: 0, max: null, step: 100000, value: null, placeholder: "—" },
        // Bu ayar, location min değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        locationMin: { min: 0, max: null, step: 1, value: null, placeholder: "0" },
        // Bu ayar, location max değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        locationMax: { min: 0, max: null, step: 1, value: null, placeholder: "—" },
        // Bu ayar, char main min değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        charMainMin: { min: 0, max: null, step: 1, value: null },
        // Bu ayar, char main max değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        charMainMax: { min: 0, max: null, step: 1, value: null },
        // Bu ayar, char supp min değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        charSuppMin: { min: 0, max: null, step: 1, value: null },
        // Bu ayar, char supp max değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        charSuppMax: { min: 0, max: null, step: 1, value: null },
        // Bu ayar, char extra min değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        charExtraMin: { min: 0, max: null, step: 1, value: null },
        // Bu ayar, char extra max değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        charExtraMax: { min: 0, max: null, step: 1, value: null },
      },

      // Bu ayar, ratios değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
      ratios: {
        // Bu ayar, day ratio değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        dayRatio: { min: 0, max: 100, step: 1, value: 50, enabledByDefault: false, enableControlId: "enableLight" },
        // Bu ayar, outdoor ratio değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        outdoorRatio: { min: 0, max: 100, step: 1, value: 50, enabledByDefault: false, enableControlId: "enablePlace" },
        // Bu ayar, dialogue density değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
        dialogueDensity: { min: 0, max: 100, step: 1, value: 50, enabledByDefault: false, enableControlId: "enableDialogue" },
      },

      // Bu ayar, multiselect değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
      multiselect: {
        // Çoklu seçim öğelerinin durumlarıdır: neutral seçimsiz, include dahil et, exclude hariç tut anlamındadır.
        selectionStates: ["neutral", "include", "exclude"],
        // Birbiriyle çakışan seçimleri görsel olarak işaretlemek için kullanılan CSS sınıfıdır.
        conflictControlClass: "ms-conflict",
        // Çelişkili dahil/hariç seçimlerinin varsayılan olarak kabul edilip edilmeyeceğini belirler.
        includeConflictsDefault: false,
        // Çoklu seçim içindeki arama kutusuna yazılabilecek en uzun karakter sayısıdır.
        searchInputMaxLength: 100,
        // Dinamik kaynak aramasının başlaması için girilmesi gereken en az karakter sayısıdır.
        dynamicSearchMinChars: 1,
        // Dinamik aramada tuş girişinden sonra istek göndermeden önce beklenecek süredir; gereksiz istekleri azaltır.
        dynamicSearchDebounceMs: 300,
        // Dinamik arama isteğinin zaman aşımı süresidir (milisaniye).
        dynamicSearchTimeoutMs: 8000,
        // Dinamik arama kutusunda gösterilecek en fazla eşleşme sayısıdır.
        dynamicSearchResultLimit: 12,
        // Dinamik aramanın sunucu/kaynak tarafında sorgulayacağı alanlardır; yalnızca desteklenen alan adlarını kullanın.
        dynamicSearchFields: ["director", "writers", "cast", "company", "keywords"],
        // Çoklu seçim filtresinde gösterilecek/işlenecek alan adlarıdır; bunlar backend veri şemasıyla aynı olmalıdır.
        fields: [
          "genres", "subgenres", "tropes", "themes", "original_language",
          "production_countries", "director", "writers", "cast", "company",
          "keywords", "award", "award_nom", "rated", "watch_providers",
          "story_locations", "filming_locations", "story_period",
          "story_geography", "season", "character_traits", "aspect_ratio",
          "narrative_style", "narrative_pace", "production_category",
          "cinema_approach", "technical_style", "sound", "reality",
          "story_dimensions", "color_style",
        ],
        // Ana alan listesine ek olarak sunulacak özel filtre alanlarıdır; backend desteği olmadan yeni alan eklemeyin.
        extraFields: ["sex_details"],
        // Dil filtresinin varsayılan olarak yalnızca özgün dildeki yapımları sınırlayıp sınırlamayacağını belirler.
        languageOnlyOriginalDefault: false,
      },

      // Film profilinden filtreleme/arayüz için okunacak veri alanlarının listesidir; alan adları profil şemasıyla eşleşmelidir.
      profileDataFields: [
        "adult", "original_work", "related_films", "related_films_detail",
        "location_mode", "location_count", "night_ratio", "indoor_ratio",
        "day_ratio", "dialogue_density", "color_ratio",
        "dialogue_density_subtitle", "family_content",
      ],
      // Bu ayar, defaults değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
      defaults: {
        // Bilinmeyen/verisi olmayan değerlerin filtre sonuçlarına dahil edilip edilmeyeceğinin varsayılanıdır.
        includeUnknown: false,
        // İzlenmiş filmleri sonuçlardan varsayılan olarak çıkarır.
        excludeWatched: true,
        // İzlemek istediklerim listesine eklenmiş filmleri sonuçlardan varsayılan olarak çıkarır.
        excludeWant: true,
        // İzlemek istemediklerim listesine eklenmiş filmleri sonuçlardan varsayılan olarak çıkarır.
        excludeWont: true,
        // Film eşleştirme/analizinde yapay zekâ kullanımının varsayılan açık olup olmadığını belirler.
        useAI: true,
        // Film verilerini web kaynaklarıyla araştırma seçeneğinin varsayılan açık olup olmadığını belirler.
        useWebResearch: true,
        // Arama sırasında öncelikle önbellek verisinin kullanılmasını varsayılan yapar.
        scanCacheFirst: true,
      },
    },

    // Bu ayar, family guide değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
    familyGuide: {
      // Aile rehberindeki içerik yoğunluğu seçenekleridir; her çift [saklanan değer, görünen Türkçe etiket] biçimindedir.
      intensityOptions: [
        ["none", "Hiç yok"],
        ["few", "Bir veya birkaç sahnede var"],
        ["side", "Yan konu (yoğun)"],
        ["main", "Ana konu (çok yoğun)"],
      ],
      // Aile rehberinde içeriğin sunuluş biçimi seçenekleridir; her çift [saklanan değer, görünen etiket] biçimindedir.
      approachOptions: [
        ["bad", "Kötü gösteriyor"],
        ["neutral", "Tarafsız kalıyor"],
        ["legit", "Meşrulaştırıyor"],
      ],
      // Aile rehberinde sınıflandırılabilen propaganda türlerinin sabit kodlarıdır; backend ile eşleşmelidir.
      propagandaTypes: ["lifestyle", "religious", "political", "ideological", "advertising"],
      // Aile rehberi serbest metin alanlarına girilebilecek azami karakter sayısıdır.
      freeTextMaxChars: 100,
    },

    // Bu ayar, controls değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
    controls: {
      // Ana film arama kutusunun karakter sınırıdır; kullanıcı girişini ve arayüz doğrulamasını sınırlar.
      searchQuery: { maxLength: 100 },
      // Çoklu seçim arama kutularının karakter sınırıdır.
      multiselectSearch: { maxLength: 100 },
      // Kullanıcının katalogda bulunmayan özel yayın platformunu yazdığı alanın karakter ve satır ayarlarıdır.
      streamingCustom: { maxLength: 500, rows: 2 },
      // Kullanıcının yapay zekâya verdiği ek arama talimatının karakter ve satır sınırlarıdır.
      aiInstruction: { maxLength: 500, rows: 3 },
      // Bilinmeyen/verisi olmayan değerlerin filtre sonuçlarına dahil edilip edilmeyeceğinin varsayılanıdır.
      includeUnknown: { checked: false },
      // İzlenmiş filmleri sonuçlardan varsayılan olarak çıkarır.
      excludeWatched: { checked: true },
      // İzlemek istediklerim listesine eklenmiş filmleri sonuçlardan varsayılan olarak çıkarır.
      excludeWant: { checked: true },
      // İzlemek istemediklerim listesine eklenmiş filmleri sonuçlardan varsayılan olarak çıkarır.
      excludeWont: { checked: true },
      // Film eşleştirme/analizinde yapay zekâ kullanımının varsayılan açık olup olmadığını belirler.
      useAI: { checked: true },
      // Film verilerini web kaynaklarıyla araştırma seçeneğinin varsayılan açık olup olmadığını belirler.
      useWebResearch: { checked: true },
      // Arama sırasında öncelikle önbellek verisinin kullanılmasını varsayılan yapar.
      scanCacheFirst: { checked: true },
    },

    // Bu ayar, lists değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
    lists: {
      // İzlenenler listesi CSV dosyası yükleme kontrollerinin HTML id değerleridir; HTML ile eşleştirin.
      csvInputs: ["csvWatched1", "csvWatched2", "csvWatched3"],
      // Dosya seçicide kabul edilecek CSV uzantısı ve MIME türüdür.
      csvAccept: ".csv,text/csv",
      // CSV yükleme kontrollerinin bağlanabileceği liste türleridir; backend’in beklediği kodları kullanın.
      csvListTypes: ["watched", "want", "wont"],
      // Özel yayın platformu girişinde kabul edilen en fazla karakter sayısıdır.
      streamingCustomMaxChars: 500,
    },

    // Bu ayar, ai değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
    ai: {
      // Yapay zekâ talimatı metni için ortak karakter üst sınırıdır; controls.aiInstruction ile tutarlı tutulmalıdır.
      instructionMaxChars: 500,
      // Yapay zekâ destekli eşleştirmenin varsayılan etkinlik değeridir.
      useAIDefault: true,
      // Web araştırmasının varsayılan etkinlik değeridir.
      useWebResearchDefault: true,
      // Önbelleği önce tarama davranışının varsayılan etkinlik değeridir.
      scanCacheFirstDefault: true,
    },

    // Bu ayar, pagination değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
    pagination: {
      // Sonuç listesinde sayfa başına gösterilecek varsayılan film sayısıdır.
      defaultPageSize: 10,
      // Kullanıcının seçebileceği sayfa başına film sayısı seçenekleridir.
      allowedPageSizes: [10, 20, 30, 50, 100],
      // Sayfa başına film sayısının izin verilen en düşük değeridir.
      minPageSize: 10,
      // Sayfa başına film sayısının izin verilen en yüksek değeridir.
      maxPageSize: 100,
      // Sayfa boyutu seçeneklerinin artış aralığıdır; allowedPageSizes ile uyumlu olmalıdır.
      pageSizeStep: 10,
    },

    // Bu ayar, ui değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
    ui: {
      // Ana arama sorgusu için genel arayüz karakter sınırıdır.
      searchQueryMaxChars: 100,
      // Çoklu seçim arama alanları için genel arayüz karakter sınırıdır.
      multiSelectSearchMaxChars: 100,
      // Bir arama partisinin tamamlanması için tanınan azami süredir (milisaniye).
      batchTimeoutMs: 30000,
      // Renk paleti/tema verisinin önbellekte tutulacağı süredir (milisaniye).
      paletteCacheTtlMs: 30 * 60 * 1000,
      // Renk paleti analizinde saklanacak veya gösterilecek en fazla öğe sayısıdır.
      paletteMaxItems: 5,
      // Sonuç detayında/görsel galerisinde gösterilebilecek azami görsel sayısıdır.
      resultGalleryMaxImages: 20,
      // Dizi biçimindeki sonuçların özet yerine ayrıntılı gösterime geçmesi için kullanılan eşiktir.
      resultArrayDisplayThreshold: 5,
      // Sonuç metinlerinin kısa önizlemede gösterilecek azami karakter sayısıdır.
      resultTextPreviewMaxChars: 120,
      // Nesne/alan önizlemelerinde kullanılacak kısa metin sınırıdır.
      resultObjectPreviewMaxChars: 40,
      // Bildirimlerin süre ayarlarıdır; alt değerler milisaniye cinsindendir.
      notification: {
        // Başarılı işlem bildiriminin ekranda kalacağı süredir (milisaniye).
        successMs: 1800,
        // Hata bildiriminin ekranda kalacağı süredir (milisaniye).
        errorMs: 4000,
        // Otomatik kapanan genel bildirimlerin kapanma süresidir (milisaniye).
        autoCloseMs: 8000,
      },
    },

    // Bu ayar, media değerini belirler. Değeri değiştirirken ilgili frontend/backend kodunun aynı anahtarı nasıl kullandığını ve kabul ettiği biçimi kontrol edin.
    media: {
      // Poster görselinin tercih edilen azami dosya boyutudur; burada byte kullanılır.
      posterPreferredMaxBytes: 20 * 1024,
      // TMDB poster görselleri için istenen boyut varyantıdır; TMDB geçerli boyut kodlarından biri olmalıdır.
      posterImageSize: "w342",
      // Oyuncu/kişi profil görselleri için istenen TMDB boyut varyantıdır.
      profileImageSize: "w185",
    },
  };

  function deepFreeze(value) {
    if (!value || typeof value !== "object" || Object.isFrozen(value)) return value;
    Object.freeze(value);
    Object.keys(value).forEach(function (key) { deepFreeze(value[key]); });
    return value;
  }

  global.FILM_OPTIONS = deepFreeze(OPTIONS);

  // HTML input sınırları ve varsayılanları tek kaynaktan uygulanır.
  function applyNumericControls() {
    Object.entries(OPTIONS.filters.numeric).forEach(function ([id, config]) {
      const el = document.getElementById(id);
      if (!el) return;
      if (config.min != null) el.min = String(config.min);
      if (config.max != null) el.max = String(config.max);
      if (config.step != null) el.step = String(config.step);
      if (config.placeholder != null) el.placeholder = String(config.placeholder);
      if (config.value != null && el.value === "") el.value = String(config.value);
    });
    Object.entries(OPTIONS.filters.ratios).forEach(function ([id, config]) {
      const el = document.getElementById(id);
      if (!el) return;
      if (config.min != null) el.min = String(config.min);
      if (config.max != null) el.max = String(config.max);
      if (config.step != null) el.step = String(config.step);
    });
    const query = document.getElementById("searchQuery");
    if (query) query.maxLength = OPTIONS.controls.searchQuery.maxLength;
    const ai = document.getElementById("aiInstruction");
    if (ai) ai.maxLength = OPTIONS.controls.aiInstruction.maxLength;
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyNumericControls, { once: true });
  } else {
    applyNumericControls();
  }
})(window);
