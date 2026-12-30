# Disfilm kaynak zinciri

Bu belge, Disfilm frontend ve backend depolarında aynı içerikle tutulması gereken ortak kaynak zinciridir. Her yeni kaynak sürümü veya yama hazırlandığında güncellenir; iki depodaki kopyalar birebir aynı tutulur. Her aşama, önceki aşamaların birleşik çıktısına sırayla uygulanır.

## Kaynak zinciri

1. `df30.zip` — temel tam proje arşivi.
2. `df30-score-card-patch.zip` — puan şeridini dört sütun/iki satır düzenine taşır ve puan kartı panellerini oluşturur.
3. `df30-score-card-fix-9-patch.zip` — Fix 9'un tam `styles.css` ve `app-render.js` dosyaları, önceki puan şeridi düzenlemelerinin birleştirilmiş son hâlini taşır. Fix 9'un kendi arşivindeki kaynak zinciri belgesi Fix 2–8 ara revizyonlarını da tarihsel olarak listeler; bu uygulamada kullanıcı tarafından belirtilen paket zinciri esas alınır.
4. `df30-score-card-fix-10-patch.zip` — Crawlora Popcornmeter yanıtındaki iç içe audience score verisini normalize eder ve yenileme birleştirmesini düzeltir.
5. `df30-search-identity-stop-fixes-patch.zip` — dört TMDB anahtarını ayrı keşif sıralamalarına sabitler; IMDb kimliği çözümleme sırasını TMDB → OMDb → `global_movies` yapar; IMDb/OMDb geçici kart tekrarını, AI sağlayıcı hata yakalama kapsamını, arama durdurma/sürdürme akışını ve elenen aday kartlarının görünürlüğünü düzeltir.

## Depolardaki belge kopyaları

- Frontend: `disfilm/disfilm.github.io/kaynakzinciri.md`
- Backend: `disfilm/film-proxy-test/kaynakzinciri.md`

İki dosyanın SHA-256 değerleri eşit olmalıdır.

## Kalıcı bakım talimatı

> Amaçlanan değişiklikler dışında hiçbir işleve dokunma. Yanıtında hangi değişikliğin ne oranda yapıldığı, hangi değişiklik için hangi dosyada nasıl bir kod değişikliği yapıldığı konusunda teknik açıklamaların olduğu bir check-list hazırla. Verilen talimatların tamamını yerine getir ve gerçek çözümler üret, çözüm üretmiş gibi sahte kod değişiklikleri uydurma ve tamamlamadığın şeyleri tamamlamış gibi gösterme.
