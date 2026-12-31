# Disfilm kaynak zinciri

Bu belge, Disfilm frontend ve backend depolarında aynı içerikle tutulması gereken ortak kaynak zinciridir. Her yeni kaynak sürümü veya yama hazırlandığında güncellenir; iki depodaki kopyalar birebir aynı tutulur. Her aşama, önceki aşamaların birleşik çıktısına sırayla uygulanır.

## Kaynak zinciri

1. `df30.zip` — temel tam proje arşivi.
2. `df30-score-card-patch.zip` — puan şeridini dört sütun/iki satır düzenine taşır ve puan kartı panellerini oluşturur.
3. `df30-score-card-fix-9-patch.zip` — Fix 9'un tam `styles.css` ve `app-render.js` dosyaları, önceki puan şeridi düzenlemelerinin birleştirilmiş son hâlini taşır. Fix 9'un kendi arşivindeki kaynak zinciri belgesi Fix 2–8 ara revizyonlarını da tarihsel olarak listeler; bu uygulamada kullanıcı tarafından belirtilen paket zinciri esas alınır.
4. `df30-score-card-fix-10-patch.zip` — Crawlora Popcornmeter yanıtındaki iç içe audience score verisini normalize eder ve yenileme birleştirmesini düzeltir.
5. `df30-search-identity-stop-fixes-patch.zip` — dört TMDB anahtarını ayrı keşif sıralamalarına sabitler; IMDb kimliği çözümleme sırasını TMDB → OMDb → `global_movies` yapar; IMDb/OMDb geçici kart tekrarını, AI sağlayıcı hata yakalama kapsamını, arama durdurma/sürdürme akışını ve elenen aday kartlarının görünürlüğünü düzeltir.
6. `df30-search-fix-patch.zip` — arama turunu 90 saniye veya 4 yeni eşleşmiş film sınırında otomatik duraklatır; bulunan sonuçları ve kalan aday kuyruğunu koruyarak `Aramayı sürdür` ile devam ettirir. Yetişkin Var/Yok filtresini TMDB aday parametrelerine, ön eleme ve katı backend doğrulamasına uygular; bilinmeyen yetişkin durumunun `includeUnknown` ile yanlışlıkla geçmesini engeller.
7. `df30-search-regression-test-fix-patch.zip` — yalnızca `film-proxy-test-main/tests/regression-reviewed.test.mjs` içindeki TMDB paralel arama ve IMDb/OMDb eşleştirme beklentilerini güncel uygulama akışına uyarlar. TMDB `firstPageRequest` aktarımını, hata/süre sarmalamasını ve Global Catalog ile eşzamanlı başlatmayı; IMDb/OMDb promise'lerinin `Promise.all` ile çözülmesini ve eşleştirilmiş sonuçların `notify(merged)` ile bildirilmesini doğrular. Uygulama koduna müdahale etmez.


## 8. `df30-search-results-timing-visibility-ui-patch.zip` — arama sonucu görünürlüğü/zamanlaması ve Veri Tasarrufu yerleşimi

Bu aşama, 7. aşamanın (özellikle `df30-search-regression-test-fix-patch.zip`) birleştirilmiş çıktısına uygulanır. Önceki yedi aşamanın sırası ve içeriği değiştirilmez.

### Değiştirilen frontend dosyaları

- `disfilm.github.io-main/app-2.js`: Elenen/araştırılan filmler kontrolünü arama raporu altında ve sonuç bölümünün altında duruma göre yeniden oluşturur; varsayılan kapalı durumunu ve ayrı elenen-film listesini korur. Eşleşme sayısı için 8+ = 0 sn, 6–7 = 15 sn, 4–5 = 30 sn, 2–3 = 45 sn, 1 = 60 sn ve 0 = 90 sn gösterim eşiklerini uygular. Sonuçları eşik anında açar; aramayı 4 eşleşmede durdurmaz. Kaynak kuyruğu eşikten önce tükenirse eşleşme sayısına ait gösterim eşiği beklenir; sıfır eşleşmede 90 saniyelik üst sınıra kadar beklenir. 90 saniyelik üst sınır, manuel durdurma, kuyruk koruma ve `Aramayı sürdür` akışı korunur. Manuel durdurma/arama sonu durumunda eşleşme veya `Eşleşme bulunamadı` bilgisi gösterilir.
- `disfilm.github.io-main/index.html`: Arama modu içindeki eski checkbox kaldırılır; Veri Tasarrufu kontrolü header içinden çıkarılarak header sonrasına taşınır.
- `disfilm.github.io-main/styles.css`: Eşik öncesi normal sonuç kartlarının görünürlüğünü, açılır-kapanır araştırılan/elenen aday kartlarını ve sağ alt sabit Veri Tasarrufu yerleşimini tanımlar. Teşhis düğmesinin mevcut sol alt konumu değiştirilmez.

### Değiştirilen backend depo test dosyaları

- `film-proxy-test-main/tests/df30-search-results-timing.test.mjs`: Dokuz eşleşme eşiğini ayrı ayrı doğrular; manuel/zaman aşımı sonuç görünürlüğü ve Veri Tasarrufu yerleşimi için statik regresyon kontrolleri içerir.
- `film-proxy-test-main/tests/df30-search-fixes.test.mjs`: Önceki 4 eşleşmede otomatik durdurma beklentisini kaldırıp 4'lü aday gruplarıyla 90 saniyeye kadar devam eden arama davranışını doğrular.
- `film-proxy-test-main/tests/search-rejected-toggle-layout.test.mjs`: Eski arama modu checkbox'ı yerine dinamik toggle host'u, durum adlarını ve görünürlük sınıfını doğrular.
- `film-proxy-test-main/tests/global-catalog-search.test.mjs`: Paralel Global Catalog/TMDB başlatma ve aday grup sınırı kontrollerini mevcut `firstPageRequest` akışına uyarlar; uygulama kaynak kodunu değiştirmez.
- `film-proxy-test-main/tests/search-filter-source-wiring.test.mjs`: Yetişkin filtresi `include_adult` parametresinin mevcut `filters.adult` değerine göre dinamik `true/false` aktarımını doğrular; uygulama kaynak kodunu değiştirmez.

Backend uygulama dosyaları, API uçları, veritabanı şeması ve migration'lar bu aşamada değiştirilmez.

## Depolardaki belge kopyaları

- Frontend: `disfilm/disfilm.github.io/kaynakzinciri.md`
- Backend: `disfilm/film-proxy-test/kaynakzinciri.md`

İki dosyanın SHA-256 değerleri eşit olmalıdır.

## Kalıcı bakım talimatı

> Amaçlanan değişiklikler dışında hiçbir işleve dokunma. Yanıtında hangi değişikliğin ne oranda yapıldığı, hangi değişiklik için hangi dosyada nasıl bir kod değişikliği yapıldığı konusunda teknik açıklamaların olduğu bir check-list hazırla. Verilen talimatların tamamını yerine getir ve gerçek çözümler üret, çözüm üretmiş gibi sahte kod değişiklikleri uydurma ve tamamlamadığın şeyleri tamamlamış gibi gösterme.
