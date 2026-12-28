# Disfilm kaynak zinciri

Bu belge, Disfilm frontend ve backend depolarında aynı içerikle tutulması gereken ortak kaynak zincirini kaydeder. Her yeni kaynak sürümü veya yama hazırlandığında bu belge güncellenmeli; iki depodaki kopyalar birebir aynı tutulmalıdır.

## Kaynak zinciri

Aşamalar aşağıdaki sırayla uygulanır. Her yama, önceki aşamaların birleşik çıktısının üzerine sırayla uygulanır. Sonraki aşamadaki dosyalar, aynı yoldaki önceki dosyaların yerini alır.

1. `df29.zip` — temel proje arşividir. Üzerinde hiç değişiklik yapılmamış dosyalar yalnızca bu arşivde bulunabilir.
2. `df29-android-launcher-browser-choice-patch.zip`
3. `df29-android-browser-detection-fix-patch.zip`
4. `df29-android-twa-provider-selection-fix-patch.zip`
5. `df29-android-twa-default-url-metadata-fix-patch.zip`
6. `df29-android-twa-launcher-new-task-fix-patch.zip`
7. `df29-images-patch.zip`
8. `df29-images-fix-patch.zip`
9. `df29-images-fix-2-patch.zip`
10. `df29-guide-patch.zip`
11. `df29-guide-fix-patch.zip`
12. `df29-guide-fix-2-patch.zip`
13. `df29-guide-fix-3-patch.zip`
14. `df29-guide-fix-4-patch.zip`
15. `df29-similar-and-related-patch.zip`
16. `df29-similar-and-related-fix-patch.zip`
17. `df29-similar-and-related-fix-2-patch.zip`
18. `df29-similar-and-related-fix-3-patch.zip`
19. `df29-similar-and-related-fix-4-patch.zip`

## 16. aşamanın kapsamı

`df29-similar-and-related-fix-patch.zip`, 15. aşamadaki Benzer ve İlişkili filmler arayüzünü ve kaynak akışını düzeltir.

- Film kartındaki `Filmin diğer filmlerle ilgisi` alanı artık açılır-kapanır `Ayrıntıları göster` kontrolü kullanmaz. Yapay zekâ değerlendirmesi ve eşleşen 11 `story_dimensions` seçeneği, `Benzer ve İlişkili filmler` başlığından önce görünür.
- Kaynak düğmeleri daima tek satırda ve sabit sırayla `Yapay Zeka`, `IMDb`, `TMDB`, `Trakt` olarak gösterilir; sayaç veya ek açıklama gösterilmez.
- Kaynak isteği yalnızca ilgili düğmeye basıldığında yapılır. IMDb isteğinde 100 kayıtlık kaynak limiti kullanılır; TMDB ve Trakt yanıtları sağlayıcının tek istekte döndürdüğü kayıtların tamamı alınır. Yapay Zeka ilk istekte 9 film, her `Daha fazla gör` isteğinde 9 yeni film üretir.
- Kaynak listeleri, film adı/yıl ve poster metadata'sıyla `movie_profiles.data_json.related_sources` içinde saklanır. Poster/kart overlay gezinmesi bu kayıt işleminden bağımsızdır.
- Yalnızca Film Kartı Yönetimi üzerinden açık kart yenilemesi `related_sources` önbelleğini temizler; normal kart/pencere açılışları kaynakları yeniden çağırmaz.
- Yeni backend uç noktaları mevcut `movie_profiles` JSON alanını kullanır; SQL şema/migration değişikliği yapılmaz.

Değiştirilen dosyalar: `frontend/app-render.js`, `frontend/styles.css`, `backend/index.js`, `backend/users.js`, `backend/trakt.js`, `backend/tests/df29-similar-and-related.test.mjs`, `backend/tests/df29-similar-and-related-fix.test.mjs`, `backend/tests/df24-uptade-2-regressions.test.mjs`, `frontend/kaynakzinciri.md`, `backend/kaynakzinciri.md`.

## 17. aşama — `df29-similar-and-related-fix-2-patch.zip`

16. aşamanın üzerine uygulanır.

- `Filmin diğer filmlerle ilgisi` alanındaki gereksiz “Yapay zekâ değerlendirmesi” etiketi kaldırılır; geçerli `story_dimensions` eşleşmeleri gösterilir.
- Kaynak penceresi HTTP isteği beklenirken açılır; yükleme/hata bilgileri kaynak penceresinin içinde gösterilir. Kaynak butonunun metni bekleme sırasında değiştirilmez.
- IMDb benzer film çağrısı Crawlora'nın belgelenmiş `/imdb/title/similar?id=...` yanıt sözleşmesine uyarlanır. `data.titles` dizisi ve `title`, `year`, `id`, `image_url` alanları okunur; desteklenmeyen `limit/page` parametreleri gönderilmez.
- 11 seçenekli `story_dimensions` alanında geçersiz slug'lar AI kaynak talebine taşınmaz. TMDB `belongs_to_collection` kanıtı varsa `film_franchise` filtresi deterministik olarak eşlenir; AI sınıflandırma yönergesi seri/evren ilişkilerini açıkça değerlendirir.
- Veritabanı şeması/migration, mevcut cache politikası ve diğer kaynakların sıralaması değiştirilmez.

Değiştirilen dosyalar: `frontend/app-render.js`, `backend/index.js`, `backend/enrich.js`, `backend/config.js`, `backend/tests/df29-similar-and-related-fix.test.mjs`, `backend/tests/df29-similar-and-related-fix-2.test.mjs`, `frontend/kaynakzinciri.md`, `backend/kaynakzinciri.md`.


## 18. aşama — `df29-similar-and-related-fix-3-patch.zip`

17. aşamanın (`df29-similar-and-related-fix-2-patch.zip`) üzerine uygulanır.

- Film kartındaki dört kaynak düğmesi (`Yapay Zeka`, `IMDb`, `TMDB`, `Trakt`) korunur. Dört düğme kapsayıcı genişliğini eşit paylaşır; sağda kullanılmayan boşluk kalmaması için grid ve düğme kutu ölçüleri sabitlenir.
- Yapay Zeka düğmesi açıldığında kaynak isteği gönderilmez; aynı pencerede tam olarak dokuz kategori gösterilir: `Serinin filmleri` (`has_sequel` + `is_sequel`), `Diziyle ilişkili yapımlar` (`series_sequel` + `series_prequel` + `series_spinoff`), `Reboot (Yeniden Başlatma)`, `Film Franchise (Film Markası / Serisi)`, `Remake (Yeniden Çevrim)`, `Aynı hikaye benzer senaryo filmleri`, `Aynı hikaye farklı senaryo filmleri`, `Aynı hikaye farklı yön filmleri` ve `Benzer filmler`.
- Kaynak sorgusu yalnızca dokuz kategori düğmesinden biri seçildiğinde yapılır. Her kategori ayrı yönerge, ayrı kategori anahtarı ve ayrı kalıcı önbellek kullanır. Seri kategorisi doğrudan devam/önceki film ilişkisini; dizi kategorisi üç dizi bağlantısını birleştirir. Benzer filmler kategorisi resmî seri/remake ilişkisi aramaz; tema, atmosfer, anlatım ve tarz benzerliğini ölçüt alır.
- Her AI kategori isteği en fazla 9 yeni film döndürür; `Daha fazla gör` aynı kategoriye ait önbellek ve hariç tutulan başlıklarla devam eder. Seri sonuçları kronolojik/anlatısal sıraya göre istenir. Uydurma sayısal benzerlik puanı üretilmez; ilişki gerekçesi korunur.
- Kişi kartındaki `Bilinen işler` ve `Filmografi` listeleri üç sütunlu poster ızgarasına çevrilir. Posterler görünür oldukça tembel yüklenir; mevcut kişi verisi, film açma davranışı ve meslek bilgileri korunur.
- Mevcut 11 `story_dimensions` slug tanımı silinmez/değiştirilmez. Veritabanı şeması, migration, kimlik doğrulama, kaynak sağlayıcıları ve diğer kaynak düğmelerinin davranışı değiştirilmez.

Değiştirilen dosyalar: `frontend/app-render.js`, `frontend/styles.css`, `backend/index.js`, `backend/tests/df29-similar-and-related-fix.test.mjs`, `backend/tests/df29-similar-and-related-fix-3.test.mjs`, `frontend/kaynakzinciri.md`, `backend/kaynakzinciri.md`.

## 19. aşama — `df29-similar-and-related-fix-4-patch.zip`

18. aşamanın (`df29-similar-and-related-fix-3-patch.zip`) üzerine uygulanır.

- Dört kaynak düğmesinin sağında kalan boşluk, kaynak alanının bulunduğu `.detail-row` flex yerleşiminin tam genişlikli blok olarak düzenlenmesiyle giderilir. Kaynak düğmeleri dört eşit sütunda satırın tamamını doldurur; IMDb/TMDB/Trakt/AI çağrı davranışları değiştirilmez.
- AI ilişki sorgularında seçilen kategori artık yalnızca genel bir film türü/etiketi olarak ele alınmaz. Her adayın açık olan ana filmle ilişkisi zorunlu kılınır; `relation_to_main` alanında ana filmin tam başlığı ve ilişki açıklaması, `relationship_evidence` alanında somut kanıt türü istenir. Bu alanları taşımayan veya ana film başlığını ilişki açıklamasında içermeyen sonuçlar elenir.
- Reboot kategorisi yalnızca açık olan ana filmin ait olduğu aynı seri/marka/evrenin yeniden başlatmalarını kapsar. Başka bir serinin reboot filmleri, sırf reboot oldukları için listelenmez.
- AI kategori önbellek anahtarı `ai:v2:<kategori>` olarak yükseltilir; önceki sürümdeki yanlış/genel kategori sonuçları yeni sorgulara karışmaz. Poster metadata kaydı da aynı yeni anahtarı kullanır.
- Kişi kartında Bilinen işler ve Filmografi mevcut iki ayrı kategori olarak kalır. Her kategori ayrı butonla, kişi kartının üzerinde açılan yeni pencerede gösterilir. Her iki pencere de ilgili kaynaktan gelen tüm mevcut film kayıtlarını üç sütunlu poster ızgarasında sunar; Filmografi listesi 100 kayıtla kesilmez. Posterler görünür oldukça yüklenir ve film kartına geçiş mevcut film açma akışını kullanır.
- Veritabanı şeması/migration, kişi verilerinin kaynakları, kişi kartı gezinmesi ve diğer film kaynakları değiştirilmez.

Değiştirilen dosyalar: `frontend/app-render.js`, `frontend/styles.css`, `backend/index.js`, `backend/tests/df29-similar-and-related-fix-3.test.mjs`, `backend/tests/df29-similar-and-related-fix-4.test.mjs`, `frontend/kaynakzinciri.md`, `backend/kaynakzinciri.md`.

## Depolardaki belge kopyaları

Bu belgenin aynı içerikli kopyası şu iki deponun ana dizininde bulunmalıdır:

- Frontend: `disfilm/disfilm.github.io/kaynakzinciri.md`
- Backend: `disfilm/film-proxy-test/kaynakzinciri.md`

İki dosyanın SHA-256 değerleri eşit olmalıdır.

## Kalıcı bakım talimatı

Aşağıdaki kullanıcı talimatı sonraki bütün kaynak güncellemelerinde aynen korunur:

> Amaçlanan değişiklikler dışında hiçbir işleve dokunma. Yanıtında hangi değişikliğin ne oranda yapıldığı, hangi değişiklik için hangi dosyada nasıl bir kod değişikliği yapıldığı konusunda teknik açıklamaların olduğu bir check-list hazırla. Verilen talimatların tamamını yerine getir ve gerçek çözümler üret, çözüm üretmiş gibi sahte kod değişiklikleri uydurma ve tamamlamadığın şeyleri tamamlamış gibi gösterme.
