# Disfilm kaynak zinciri

Bu belge, Disfilm frontend ve backend depolarında aynı içerikle tutulması gereken güncel ve ortak kaynak zincirini kaydeder. Her yeni kaynak sürümü veya yama hazırlandığında bu belge **zorunlu olarak güncellenmeli**; frontend ve backend depolarının ana dizinlerindeki kopyalar birebir aynı tutulmalıdır.

## Sekiz aşamalı kaynak zinciri

Aşamalar aşağıdaki sırayla uygulanır. Her aşama, kendisinden önceki aşamanın birleşik çıktısını temel alır. Beşinci aşama frontend ve backend dosyalarını tek ZIP içinde taşıyan birleşik teslimattır. Altıncı aşama yalnızca Android TWA başlatma akışını düzeltir.

1. `df29.zip` — başlangıç tam proje arşivi.
2. `df29-android-launcher-browser-choice-patch.zip` — tarayıcı seçimi/başlatıcı katmanı; 1. aşamanın birleşik çıktısına uygulanır.
3. `df29-android-browser-detection-fix-patch.zip` — tarayıcı algılama ve ilgili Manifest sorguları; 2. aşamanın birleşik çıktısına uygulanır.
4. `df29-android-twa-provider-selection-fix-patch.zip` — TWA sağlayıcı seçimi ve beş tarayıcı alias'ı; 3. aşamanın birleşik çıktısına uygulanır. Bu zincirin GitHub `main` dalındaki önceki kaynak durumu `d1c51ea` commit'idir.
5. `df29-android-twa-default-url-metadata-fix-patch.zip` — 4. aşamanın birleşik çıktısını temel alan, frontend ve backend belge/dosya kopyalarını tek ZIP içinde taşıyan beşinci aşama.
6. `df29-android-twa-launcher-new-task-fix-patch.zip` — 5. aşamanın ve mevcut Git kaynaklarının birleşik çıktısını temel alan bu güncelleme. Bu yama öncesindeki GitHub `main` durumları frontend `3fc7ed0`, backend `492c5b1` commitleridir.

## Altıncı aşamanın tek ZIP içindeki yapısı

```text
df29-android-twa-launcher-new-task-fix-patch.zip
├── frontend/
│   ├── android-twa/app/src/main/java/com/disfilm/app/BrowserChooserActivity.java
│   └── kaynakzinciri.md
└── backend/
    └── kaynakzinciri.md
```

`BrowserChooserActivity.java` içindeki ortak `launchComponent()` metodunda TWA başlatıcısına yönlendiren Intent'e `Intent.FLAG_ACTIVITY_NEW_TASK` eklenir. Böylece hem otomatik sağlayıcı hem de seçilmiş tarayıcı alias'ı doğrudan yeni görevde başlatılır. Android Browser Helper 2.8.0 `LauncherActivity.onCreate()` içinde bu bayrak yoksa kendi `restartInNewTask()` yoluyla aynı Activity'yi yeniden başlatır; bu yama, chooser'dan gelen ilk Intent'i zaten yeni görev olarak işaretleyerek bu ikinci başlatma yolunu önler. Değişiklik yalnızca bu Intent bayrağı ve açıklayıcı kod yorumuyla sınırlıdır.

## Korunan kapsam

Altıncı aşamada yalnızca `frontend/android-twa/app/src/main/java/com/disfilm/app/BrowserChooserActivity.java` ve bu kaynak zinciri belgesinin frontend/backend kopyaları değiştirilir. `AndroidManifest.xml`, `DisfilmTwaLauncherActivity.java`, beş tarayıcı alias'ı ve `LAUNCHING_BROWSER` değerleri, `DEFAULT_URL`, `asset_statements`, splash-screen metadata'ları, FileProvider, uygulama kimliği/adı/ikonu, Gradle/SDK ayarları, build workflow'ları, PWA/web dosyaları ve backend uygulama kaynak kodları değiştirilmez.

## Depolardaki belge kopyaları

Bu belgenin aynı içerikli kopyası şu iki deponun ana dizininde bulunmalıdır:

- Frontend: `disfilm/disfilm.github.io/kaynakzinciri.md`
- Backend: `disfilm/film-proxy-test/kaynakzinciri.md`

Her iki dosyanın SHA-256 değeri eşit olmalıdır.

## Test ve doğrulama durumu

Altıncı aşamada kaynak zinciri beş önceki arşiv/yama sırasıyla yeniden oluşturulmuş; beşinci aşamanın ardından elde edilen `BrowserChooserActivity.java`, `AndroidManifest.xml`, `DisfilmTwaLauncherActivity.java` ve Gradle dosyaları mevcut kaynak ağacıyla byte-byte karşılaştırılarak eşleştiği doğrulanmıştır. Yeni yama için değişen Java bloğu, dosya kapsamı, ZIP içeriği ve belge kopyalarının eşitliği statik olarak kontrol edilir. APK derlemesi ve Android 9 gerçek cihaz testi bu paket hazırlanırken yapılmamıştır; bu nedenle çalışma zamanı başarısı doğrulanmış sayılmaz.


## Yedinci aşama: görsel galerisi, benzer görsel eleme ve görsel analiz

7. `df29-images-patch.zip` — altıncı aşamanın (`df29-android-twa-launcher-new-task-fix-patch.zip`) ve onun dayandığı beş önceki aşamanın birleşik çıktısına uygulanır. Bu aşama yalnızca aşağıdaki frontend/backend dosyalarını ve iki depodaki bu belgenin eş içerikli kopyalarını değiştirir.
8. `df29-images-fix-patch.zip` — yedinci aşamanın (`df29-images-patch.zip`) ve önceki altı aşamanın birleşik çıktısına uygulanır. Yalnızca galeri pencerelerindeki lightbox tıklama bağlantısı, tarayıcı geçmişi gezinmesi ve film/kişi kartına göre pencere genişliği düzeltilir.

### Yedinci aşamanın tek ZIP içindeki yapısı

```text
df29-images-patch.zip
├── frontend/
│   ├── app-render.js
│   ├── styles.css
│   └── kaynakzinciri.md
└── backend/
    ├── settings.js
    ├── sources.js
    ├── visual-analysis.js
    ├── tests/
    │   ├── df29-images-patch.test.mjs
    │   ├── df23-gallery-v2.test.mjs
    │   └── df24-uptade-8-regressions.test.mjs
    └── kaynakzinciri.md
```

### Teknik değişiklik kapsamı

- `frontend/app-render.js`: Film ve kişi görsel pencereleri tek bir sıralı pencere akışına taşınır. Kaynak, kategori ve görsel adımları `history.pushState` / `popstate` ile tarayıcının geri/ileri geçmişine bağlanır. Uygulama içi geri/ileri düğmeleri aynı geçmişi kullanır. Kaynak/kategori seçiminde ilk sayfa dışında sayfa isteği yapılmaz; sonraki sayfa yalnızca `Diğer görselleri gör` tıklamasıyla istenir. Galeri yanıtları ve doğrulanmış WebP küçük görselleri sayfa yenilenene kadar JavaScript belleğindeki `Map` önbelleklerinde tutulur. URL normalizasyonuna ek olarak 32×32 gri tonlu görüntüden 8×8 DCT algısal hash çıkarılır; aynı film/kişi için Hamming uzaklığı 8 veya daha az olan yakın tekrarlar galeride gösterilmez. Film/kişi görsel tıklaması mevcut lightbox'a aktarılır; lightbox'ın sağ/sol düğmeleri ve pointer tabanlı dokunmatik kaydırması korunur ve önbellekteki küçük görsel kullanılır. Film ve kişi pencerelerinin genişliği açılışı başlatan kartın gerçek ekrandaki genişliğinden 2 px dar ölçülür; viewport genişliğinden 2 px dar üst sınırı uygulanarak mobil yatay taşma önlenir (referans eleman bulunamazsa film için 1100 px, kişi için 678 px yedek üst sınırı kullanılır).
- `frontend/styles.css`: Galeri pencerelerinin genişliği, mobilde yatay taşmayı engelleyen `box-sizing` / `overflow-x` kuralları, adım navigasyonu ve görsel ızgarasının kullanılabilir dikey alanı düzenlenir. Kişi penceresi için 678 px üst sınırı ayrıca uygulanır.
- `backend/sources.js`: Film için açıkça seçilen `still_frame` kategorisinin ilk sayfası en fazla 50 örnekle `visual_samples` tablosuna kaydedilir. Kişi galerisi ve diğer kategoriler bu kayıt yoluna dahil edilmez. Kaynak Crawlora ise `analysisEligible`, diğer görsel kaynakları ise `analysisFallbackEligible` yanıt işaretini alabilir. İkinci ve sonraki sayfalar örnek setini yeniden yazmaz.
- `backend/settings.js`: `visualAnalysis.maxSamples` değeri 20'den 50'ye çıkarılır.
- `backend/visual-analysis.js`: Analiz sorgusu ayardan gelen 50 üst sınırını kullanır. Model çağrısından önce her indirilen kare için algısal hash hesaplanır; Hamming uzaklığı 8 veya daha az olan yakın tekrarlar analiz örneklerinden çıkarılır. Hash elemesi güvenle çalışmazsa analiz fail-closed davranışıyla durur; kalan kareler mevcut Embedding 2 tabanlı ikinci tekrar azaltma ve mevcut Gemini/Cloudflare/Groq analiz zincirine aktarılır. Embedding 2 ve model sağlayıcı zinciri korunur.
- `backend/tests/`: Yeni davranışlar için üç odaklı test eklenir/güncellenir; eski galeri regresyon testleri yeni bellek önbelleği ve geçmiş tabanlı akışa göre güncellenir.

### Bu aşamada korunacaklar

Android TWA / Manifest / Java / Gradle / build workflow dosyaları; kimlik doğrulama, kullanıcı ve yönetici akışları; film/kişi kartlarının görsel galerisi dışındaki içerikleri; diğer kaynak sağlayıcıları, anahtar havuzları, görev kuyruğu, cron, önbellek ve veritabanı şeması değiştirilmez. Yeni migration veya şema değişikliği yoktur.

### Kalıcı bakım talimatı

Aşağıdaki talimat, kullanıcının verdiği biçimiyle aynen korunur ve sonraki tüm güncelleme paketlerinde uygulanır:

> Amaçlanan değişiklikler dışında hiçbir işleve dokunma. Yanıtında hangi değişikliğin ne oranda yapıldığı, hangi değişiklik için hangi dosyada nasıl bir kod değişikliği yapıldığı konusunda teknik açıklamaların olduğu bir check-list hazırla. Verilen talimatların tamamını yerine getir ve gerçek çözümler üret, çözüm üretmiş gibi sahte kod değişiklikleri uydurma ve tamamlamadığın şeyleri tamamlamış gibi gösterme.

### Test ve doğrulama durumu

Yedinci aşama için `node --check` ile değiştirilen JavaScript dosyalarının sözdizimi kontrol edilir. Yeni `df29-images-patch.test.mjs` testleri; 50 örnek sınırını, benzer kare eleme sırasını, ilk sayfada örnek kaydını ve sayfa önbelleği/geçmiş akışını denetler. Galeriyle ilgili seçilmiş regresyon testleri 22/22 başarılıdır. Daha geniş test grubunda ayrıca, değiştirilmeyen `user-ui4.js` dosyasındaki beş kaynak bölümüyle ilgili eski bir beklenti testinin başarısız olduğu görülmüştür; bu test görsel galerisi değişiklikleriyle ilgili değildir ve değiştirilmemiştir. Gerçek tarayıcıda görsel görünümü, mobil dokunmatik etkileşim ve gerçek sağlayıcılarla canlı API davranışı bu paket hazırlanırken uçtan uca cihaz testiyle doğrulanmamıştır; bu nedenle bu çalışma zamanı testleri tamamlanmış sayılmaz.

## Sekizinci aşama: görsel penceresi düzeltmeleri

8. `df29-images-fix-patch.zip` — yedinci aşama olan `df29-images-patch.zip` üzerine uygulanır.

### Sekizinci aşamanın tek ZIP içindeki yapısı

```text
df29-images-fix-patch.zip
├── frontend/
│   ├── app-render.js
│   ├── styles.css
│   └── kaynakzinciri.md
└── backend/
    └── kaynakzinciri.md
```

### Teknik değişiklikler

- `frontend/app-render.js`: Görsel pencereleri `document.body` altına eklendiğinden film kartına bağlı tıklama dinleyicisinin bu görsellere ulaşmaması sorunu giderilir. Galeri penceresinin kendi olay dinleyicisi, `[data-gallery-step-grid] img[data-thumb-url]` tıklamasını yakalar; aynı ızgaradaki görselleri sıralı lightbox öğelerine dönüştürür ve tıklanan görselin indeksinden `ensureLightbox().open()` çağırır. Böylece lightbox mevcut sağ/sol düğmelerini, klavye oklarını ve pointer tabanlı dokunmatik kaydırmayı kullanır.
- `frontend/app-render.js`: Kaynak, kategori ve görsel adımlarının her biri `history.pushState` ile ayrı kayıt olarak tutulur. Geri/ileri düğmeleri tarayıcı geçmişini kullanır; `popstate` ilgili pencere adımını yeniden oluşturur. Kapatma, geçerli adım indeksine göre bu pencereye ait kayıtları geri alır. Geçmiş kaydı oluşturulamazsa hata yakalanır ve pencere içi geri/ileri kontrolleri güvenli biçimde çalışır; tarayıcı geçmişinin desteklenmediği durumda tarayıcı düğmelerinin çalıştığı iddia edilmez.
- `frontend/app-render.js`: Pencere genişliği açılışı başlatan film/kişi kartının gerçek `getBoundingClientRect().width` değerinden 2 px çıkarılarak hesaplanır; ayrıca görsel viewport genişliğinden 2 px taşmayacak şekilde sınırlandırılır. CSS değişkeni modal yerine doğrudan `.gallery-step-panel` öğesine yazılır.
- `frontend/styles.css`: Panelin `min-width`, `max-width`, `box-sizing`, `flex` ve `overflow-x` kuralları, kart genişliğine göre ölçülen panelin daha sonra varsayılan 760 px genişliğe geri daraltılmasını önleyecek şekilde düzenlenir. Film ve kişi pencereleri aynı ölçüm kuralını kullanır.

### Korunan kapsam

Sekizinci aşamada yalnızca `frontend/app-render.js`, `frontend/styles.css` ve frontend/backend `kaynakzinciri.md` kopyaları değiştirilir. Backend uygulama kodları, görsel API uçları, görsel benzerlik elemesi, 50 örnek analiz sınırı, kimlik doğrulama, görev kuyruğu, cron, anahtar havuzları, veritabanı şeması, Android TWA/Manifest/Java/Gradle/build workflow dosyaları değiştirilmez.

### Kalıcı bakım talimatı

Aşağıdaki kullanıcı talimatı sonraki bütün kaynak güncellemelerinde aynen korunur:

> Amaçlanan değişiklikler dışında hiçbir işleve dokunma. Yanıtında hangi değişikliğin ne oranda yapıldığı, hangi değişiklik için hangi dosyada nasıl bir kod değişikliği yapıldığı konusunda teknik açıklamaların olduğu bir check-list hazırla. Verilen talimatların tamamını yerine getir ve gerçek çözümler üret, çözüm üretmiş gibi sahte kod değişiklikleri uydurma ve tamamlamadığın şeyleri tamamlamış gibi gösterme.

### Test ve doğrulama durumu

Sekizinci aşama hazırlanırken `node --check frontend/app-render.js` sözdizimi kontrolü çalıştırılır. Kod kapsamı kontrolünde lightbox click delegation, `popstate`/`pushState` adımları ve kart ölçüsüne göre CSS değişkeni doğrulanır. Gerçek mobil tarayıcıda ve Android TWA üzerinde görsel açma, tarayıcı geri/ileri davranışı ve piksel düzeyinde pencere genişliği henüz gerçek cihaz testiyle doğrulanmadıkça tamamlanmış sayılmaz.

