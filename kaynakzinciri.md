# Disfilm kaynak zinciri

Bu belge, Disfilm frontend ve backend depolarında aynı içerikle tutulması gereken güncel ve ortak kaynak zincirini kaydeder. Her yeni kaynak sürümü veya yama hazırlandığında bu belge **zorunlu olarak güncellenmeli**; frontend ve backend depolarının ana dizinlerindeki kopyalar birebir aynı tutulmalıdır.

## On iki aşamalı kaynak zinciri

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


## Yedinci ve sekizinci aşamalar: görsel galerisi, benzer görsel eleme, analiz ve ilk görsel pencere düzeltmeleri

7. `df29-images-patch.zip` — altıncı aşamanın (`df29-android-twa-launcher-new-task-fix-patch.zip`) ve onun dayandığı beş önceki aşamanın birleşik çıktısına uygulanır. Bu aşama yalnızca aşağıdaki frontend/backend dosyalarını ve iki depodaki bu belgenin eş içerikli kopyalarını değiştirir.
8. `df29-images-fix-patch.zip` — yedinci aşamanın (`df29-images-patch.zip`) ve önceki altı aşamanın birleşik çıktısına uygulanır. Yalnızca galeri pencerelerindeki lightbox tıklama bağlantısı, tarayıcı geçmişi gezinmesi ve film/kişi kartına göre pencere genişliği düzeltilir.

### Yedinci aşamanın tek ZIP içindeki yapısı

```text
df29-images-patch.zip
├── frontend/
│   ├── app-render.js
│   ├── user-ui4.js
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
│   ├── user-ui4.js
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

### Test ve doğrulama durumu

Sekizinci aşama hazırlanırken `node --check frontend/app-render.js` sözdizimi kontrolü çalıştırılır. Kod kapsamı kontrolünde lightbox click delegation, `popstate`/`pushState` adımları ve kart ölçüsüne göre CSS değişkeni doğrulanır. Gerçek mobil tarayıcıda ve Android TWA üzerinde görsel açma, tarayıcı geri/ileri davranışı ve piksel düzeyinde pencere genişliği henüz gerçek cihaz testiyle doğrulanmadıkça tamamlanmış sayılmaz.

## Dokuzuncu aşama: görsel galerisi ve dağıtım/cache güvenilirliği düzeltmeleri

9. `df29-images-fix-2-patch.zip` — sekizinci aşama olan `df29-images-fix-patch.zip` ve önceki yedi aşamanın birleşik çıktısı üzerine uygulanır. Bu yama, önceki incelemede belirlenen Service Worker eski dosya döndürme riskini, galeri küçük görseli hazır olmadan lightbox açılmasını, geçmiş gezinmesinde `pushState` başarısızlığına karşı yerel yedek bulunmamasını, her modal için ayrı ve kalıcı `popstate` dinleyicisi birikmesini ve kart genişliğinin yalnızca açılış anında ölçülmesini düzeltir.

### Dokuzuncu aşamanın tek ZIP içindeki yapısı

```text
df29-images-fix-2-patch.zip
├── frontend/
│   ├── app-render.js
│   ├── index.html
│   ├── sw.js
│   ├── sw-update.js
│   └── kaynakzinciri.md
└── backend/
    ├── tests/
    │   ├── df29-images-fix-2.test.mjs
    │   ├── df29-images-fix.test.mjs
    │   ├── df29-images-patch.test.mjs
    │   └── df23-gallery-v2.test.mjs
    └── kaynakzinciri.md
```

### Teknik değişiklikler

- `frontend/sw.js`: Sabit `disfilm-shell-v1` önbelleği `disfilm-shell-v2` olarak sürümlenir. Yeni Service Worker kurulurken uygulama kabuğu dosyaları `cache: "no-cache"` istekleriyle önbelleğe alınır. Uygulama kabuğu dosyalarında çevrimiçi istek önce gelir ve HTTP önbelleği yeniden doğrulamaya zorlanır; başarılı yanıt güncel Cache API kopyasının üzerine yazılır. Ağ isteği başarısız olduğunda önce tam URL anahtarıyla önbellek aranır; yalnızca bu bulunamazsa `ignoreSearch: true` çevrimdışı yedeği kullanılır. Böylece sorgu parametreleri güncel sürümün çevrimiçi alınmasını engellemez; çevrimdışı kullanım için önbellek yedeği korunur. Aktivasyonda eski `disfilm-shell-*` sürümleri silinir; `disfilm-page-thumbnails-v1` korunur. API/kimlik doğrulama uçları kabuk önbelleğine eklenmez.
- `frontend/sw-update.js`: Eski Service Worker'ın önbelleğinde bulunmayan ayrı bir sürüm güncelleme başlatıcısı eklenir. Bu dosya, aynı kök kapsamındaki `sw.js` kaydını `updateViaCache: "none"` ile günceller ve `registration.update()` çağrısıyla yeni worker kontrolünü başlatır. Yeni worker istemciyi kontrol etmeye başladığında `controllerchange` olayı geçerli sayfayı bir kez yeniler; böylece eski worker tarafından daha önce yüklenmiş CSS/JavaScript ile yeni worker'ın etkinleşmesi arasında kalan eski sayfa görünümü kaldırılır.
- `frontend/index.html`: `styles.css` ve `app-render.js` için sürüm sorguları `20261228-images-fix-2` olarak güncellenir; mevcut `data-saver.js` sürümü değiştirilmeden bırakılır ve `sw-update.js` ayrı, aynı kaynaklı bir `defer` betiği olarak eklenir. Böylece eski worker'ın önbelleğinde bulunmayan güncelleme başlatıcısı yüklenebilir.
- `frontend/app-render.js`: Galeri küçük görseli yükleme işlemleri `WeakMap` tabanlı Promise kilidiyle tekilleştirilir. Kullanıcı galeri görseline yükleme bitmeden dokunursa lightbox açılmadan önce doğrulanmış WebP küçük görselinin yüklenmesi beklenir. Lightbox listesine yalnızca `data-full-src` olarak doğrulanmış ve belleğe alınmış görseller katılır; ham API thumbnail URL'si veya 1×1 yer tutucu lightbox kaynağı olarak kullanılmaz.
- `frontend/app-render.js`: Galeri penceresinin karttan ölçülen genişliği açılışta uygulanır; pencere/viewport yeniden boyutlandırıldığında tekrar ölçülür. Referans kart genişliğinden 2 px çıkarılır ve viewport genişliğinden 2 px taşmama sınırı korunur. Var olan `.gallery-step-panel` CSS değişkeni ve sınırlandırma kuralları kullanıldığından `styles.css` değiştirilmez.
- `frontend/app-render.js`: `pushState` desteklenmediğinde aynı modal kimliği ve adım indeksi URL hash geçmişine yazılır; hash tabanlı geri/ileri olayları aynı modal adımlarını yeniden oluşturur. Hash yedeği de kullanılamazsa yalnızca pencere içi gezinme moduna düşülür; desteklenmeyen tarayıcı geçmişi davranışı başarılıymış gibi gösterilmez. Modal oturumları tek bir ortak `popstate` / `hashchange` yönlendiricisi üzerinden yönetilir; her modal için kalıcı ayrı geçmiş dinleyicisi eklenmez. Önceki modal oturumları tarayıcı geçmişinde ileri/geri dönüşü desteklemek için sınırlı bir oturum haritasında tutulur.
- `backend/tests/df29-images-fix-2.test.mjs`: Service Worker kurulum/aktivasyon, eski kabuk önbelleğinin silinmesi, küçük görsel önbelleğinin korunması, ağın önceliklendirilmesi, çevrimdışı yedek, API yolunun önbellek dışında kalması, lightbox doğrulanmış görsel akışı, geçmiş yedeği ve Service Worker güncelleme başlatıcısı için altı odaklı test eklenir.
- `backend/tests/df29-images-fix.test.mjs`, `backend/tests/df29-images-patch.test.mjs`, `backend/tests/df23-gallery-v2.test.mjs`: Önceki `onPopState` yerel dinleyici beklentileri, ortak geçmiş yönlendiricisi ve hash yedeği mimarisine göre güncellenir. Testlerin kapsadığı galeri API, görsel benzerliği, analiz örnek sınırı ve sayfalama davranışları değiştirilmez.

### Korunan kapsam

Backend uygulama kodları (`settings.js`, `sources.js`, `visual-analysis.js` ve API uçları), Gemini/Cloudflare Worker AI/Groq sağlayıcı sırası, anahtar havuzları, görsel örnek sayısı ve benzerlik eleme algoritması, kimlik doğrulama, kullanıcı/yönetici akışları, görev kuyruğu, cron, veritabanı şeması/migration'ları ve Android TWA/Manifest/Java/Gradle/build workflow dosyaları değiştirilmez. `styles.css` içindeki mevcut panel genişliği kuralları yeterli olduğundan bu yamada değiştirilmez. `data-saver.js` içindeki mevcut davranış korunur; yeni güncelleme başlatıcısı ayrı dosyada tutulur.

### Kalıcı bakım talimatı

Aşağıdaki kullanıcı talimatı sonraki bütün kaynak güncellemelerinde aynen korunur:

> Amaçlanan değişiklikler dışında hiçbir işleve dokunma. Yanıtında hangi değişikliğin ne oranda yapıldığı, hangi değişiklik için hangi dosyada nasıl bir kod değişikliği yapıldığı konusunda teknik açıklamaların olduğu bir check-list hazırla. Verilen talimatların tamamını yerine getir ve gerçek çözümler üret, çözüm üretmiş gibi sahte kod değişiklikleri uydurma ve tamamlamadığın şeyleri tamamlamış gibi gösterme.

### Test ve doğrulama durumu

Dokuzuncu aşamada değiştirilen frontend JavaScript dosyaları için `node --check` sözdizimi denetimi yapılır. Yeni Service Worker testleri ve ilgili önceki galeri testleri birlikte **19/19 başarılıdır**. Daha geniş seçilmiş regresyon grubunda 26 testten 25'i başarılıdır; tek başarısızlık, değiştirilmeyen `user-ui4.js` içindeki beş kaynak bölümüne ilişkin önceki `DF24-uptade-8` beklentisidir (`<option value="likes" selected>En beğenilenler`); bu dosya ve davranış dokuzuncu aşamada değiştirilmemiştir. Chromium ile gerçek DOM/tarayıcı etkileşim testi başlatılmaya çalışılmış, ancak mevcut çalışma ortamındaki Chromium işlemi basit boş sayfada dahi zaman aşımına uğramıştır. Bu nedenle lightbox tıklaması, gerçek `popstate`/hash navigasyonu ve piksel düzeyindeki modal genişliği gerçek tarayıcıda doğrulanmış sayılmaz. Android 9/TWA gerçek cihaz testi ve canlı GitHub Pages dağıtım testi de bu paketin hazırlanması sırasında yapılmamıştır.

## Onuncu aşama: Aile Rehberi sınıflandırması ve kaynak pencereleri

10. `df29-guide-patch.zip` — dokuzuncu aşama olan `df29-images-fix-2-patch.zip` ve önceki sekiz aşamanın birleşik çıktısı üzerine uygulanır. Bu aşama yalnızca Aile Rehberi AI sınıflandırma talimatlarını, film kartındaki Aile Rehberi kaynak arayüzünü, ilgili modal/yenileme akışını, bu değişikliklere ait testleri ve iki depoda eş tutulması gereken bu belgeyi günceller.

### Onuncu aşamanın tek ZIP içindeki yapısı

```text
df29-guide-patch.zip
├── frontend/
│   ├── app-render.js
│   ├── user-ui4.js
│   ├── styles.css
│   └── kaynakzinciri.md
└── backend/
    ├── config.js
    ├── fields.config.js
    ├── tests/
    │   ├── df29-guide-patch.test.mjs
    │   ├── package8-ui.test.mjs
    │   ├── dec17-package6-requested-fixes.test.mjs
    │   ├── df23-ui.test.mjs
    │   └── df24-uptade-3-regressions.test.mjs
    └── kaynakzinciri.md
```

### Teknik değişiklikler

- `frontend/app-render.js`: Film kartındaki Aile Rehberi alanında eski iç içe açılır alan ve onun içindeki MDBList/IMDb kaynak düğmeleri kaldırılır. Yerine varsayılan olarak kapalı dört ayrı kaynak düğmesi, istenen sırayla `Temel Değerlendirme`, `IMDb`, `MDBList`, `DoesTheDogDie` eklenir. Kaynak penceresi ilk açıldığında ilgili kaynak isteği başlatılır; önceden bulunan veriye güvenilip yeni pencere açılışında kaynak çağrısı atlanmaz.
- `frontend/app-render.js`: Temel Değerlendirme penceresi `family_content` AI verisini, IMDb penceresi Crawlora/IMDb Parents Guide yanıtını, MDBList penceresi `parents_guide` verisini, DoesTheDogDie penceresi `doesthedogdie_info` verisini kullanır. IMDb ve MDBList yanıtları JSON ham metni olarak değil, kategori/alan başlıkları ve açıklamalarıyla okunabilir içerik olarak gösterilir. DoesTheDogDie konu özeti kendi penceresinde kalır; konuya ait topluluk ayrıntısı düğmeleri mevcut ayrı `/doesthedogdie/ratings` çağrısını korur.
- `frontend/app-render.js`: Aile Rehberi sınıflandırması önce `İçerik` düzeyini (none/few/side/main), sonra `Yaklaşım` değerini (bad/neutral/legit), en son serbest açıklamayı gösterir. Eksik/null sınıflandırma boş veya `null` metni olarak gösterilmez; mevcut `family_content` alanını yeniden çağıran `?` düğmesi gösterilir. Modal, kart yenilemesi kart DOM'unu değiştirse bile açık kalır ve yenilenen karta yeniden bağlanır; modalın kendi tıklama alanı da kaynak/yenileme olaylarını dinler. Cinsel içerik satırındaki mevcut yetişkin içerik özeti ve kaynak/yenileme kontrolleri korunur.
- `frontend/styles.css`: Dört kaynak düğmesi iki sütunlu ızgarada ikişerli satırlara yerleştirilir; her düğme kendi hücresinde sağa yaslanır. Kaynak pencereleri için okunabilir metin, kategori, kaynak satırı, hata ve mobil yerleşim stilleri eklenir.
- `backend/fields.config.js`: Stage-2 AI alan talimatı, her trait için zorunlu dört içerik seviyesinden ve üç yaklaşım seçeneğinden birini seçmesini; serbest açıklamayı bu sınıflandırmalardan sonra yazmasını ister. `approach` alanı null bırakılmaz; içerik yoksa teknik varsayılan `neutral` seçilir. Yaklaşımın yalnızca yönetmen/karakterlerin açık beyanıyla belirlenmemesi; konu seçimi, anlatım çerçevesi, romantikleştirme, normalleştirme, olay örgüsünün ödüllendirdiği davranışlar ve karşıt görüşlerin ağırlığı üzerinden değerlendirilmesi açıklanır. Aynı cinsiyetten bireyler arasındaki ilişkiyi olumlu/romantik aşk hikâyesi olarak merkeze alan film örneği açıkça belirtilir.
- `backend/config.js`: Aile Rehberi filtre bağlamı aynı dört içerik ve üç yaklaşım ölçeğiyle tutarlı hale getirilir. Açık yönetmen beyanının yokluğunun tek başına tarafsızlık kanıtı olmadığı ve `neutral` seçiminin betimleyici/gözlemci çerçeveyle sınırlı olduğu açıklanır.
- `backend/tests/df29-guide-patch.test.mjs`: Dört düğmenin sırasını, iki sütunlu düzeni, modal kaynak çağrılarını, okunabilir kaynak render'ını, modal yenileme bağını ve AI sınıflandırma kurallarını denetleyen dört odaklı test eklenir.
- `backend/tests/package8-ui.test.mjs`, `backend/tests/dec17-package6-requested-fixes.test.mjs`, `backend/tests/df23-ui.test.mjs`, `backend/tests/df24-uptade-3-regressions.test.mjs`: Eski “DoesTheDogDie Aile Rehberi içine gömülür” ve eski iki kaynak düğmesi beklentileri, yeni dört ayrı kaynak penceresi davranışına göre güncellenir. Ayrıca mevcut WebP hata metni ve AI render'ının modal içindeki yeni çağrı konumuyla ilgili eski test beklentileri gerçek kaynak davranışına eşitlenir; ürün kodunda galeri veya puanlama davranışı değiştirilmez.

### Korunan kapsam

Yalnızca yukarıda listelenen frontend/backend dosyaları ve test dosyaları değiştirilir. AI aile rehberi sınıflandırma prompt'u dışında diğer AI alan talimatları; filtre eşleştirme mantığı; aile filtresinin IMDb Parents Guide yerine AI verisine dayanması; IMDb, MDBList ve DoesTheDogDie kaynaklarının mevcut backend uçları; kimlik doğrulama, kullanıcı/yönetici akışları, görev kuyruğu, cron, anahtar havuzları, önbellekler, veritabanı şeması/migration'ları, Android TWA/Manifest/Java/Gradle/build workflow dosyaları ve görsel galeri işlevleri değiştirilmez. Yeni migration veya şema değişikliği yoktur.

### Kalıcı bakım talimatı

Aşağıdaki kullanıcı talimatı sonraki bütün kaynak güncellemelerinde aynen korunur:

> Amaçlanan değişiklikler dışında hiçbir işleve dokunma. Yanıtında hangi değişikliğin ne oranda yapıldığı, hangi değişiklik için hangi dosyada nasıl bir kod değişikliği yapıldığı konusunda teknik açıklamaların olduğu bir check-list hazırla. Verilen talimatların tamamını yerine getir ve gerçek çözümler üret, çözüm üretmiş gibi sahte kod değişiklikleri uydurma ve tamamlamadığın şeyleri tamamlamış gibi gösterme.

### Test ve doğrulama durumu

Onuncu aşamada değiştirilen `frontend/app-render.js`, `backend/config.js`, `backend/fields.config.js` ve yeni test dosyası için `node --check` sözdizimi kontrolleri başarılıdır. Aile Rehberi, MDBList/IMDb/DoesTheDogDie, mevcut aile filtresi, kart yenilemesi ve ilgili kaynak/regresyon testlerinden oluşan odaklı grup **62/62 başarılıdır**. Daha geniş seçilmiş grupta, bu yamayla ilgisi olmayan eski beklenti testleri (`df24-uptade-3-regressions.test.mjs` içindeki galeri yenileme hata metni ve Rotten Tomatoes fallback beklentileri; `df23-ui.test.mjs` içindeki eski başlık/logo ölçüsü ve görsel küçük resim beklentisi) başarısızdır; Aile Rehberi sınıflandırma ve dört kaynak düğmesi testleri başarılıdır. Tüm backend test paketi ayrıca çalıştırılmış, ancak 200 saniyelik çalışma sınırına ulaşarak 329 testten sonra tamamlanmadan durmuştur; bu nedenle tam backend test paketi başarılı sayılmaz. Gerçek mobil tarayıcı/Android 9 cihazında modal görünümü ve canlı IMDb/MDBList/DoesTheDogDie API çağrıları uçtan uca doğrulanmamıştır.


## On birinci aşama: Aile Rehberi kaynak önbelleği, gösterim ve değerlendirme düzeltmeleri

11. `df29-guide-fix-patch.zip` — onuncu aşama `df29-guide-patch.zip` ve önceki dokuz aşamanın birleşik çıktısı üzerine uygulanır.
12. `df29-guide-fix-2-patch.zip` — on birinci aşama `df29-guide-fix-patch.zip` ve önceki on aşamanın birleşik çıktısı üzerine uygulanır. Kalıcı Aile Rehberi kaynak sonucu kaydı ve `sex_details` özel içerik filtresi regresyon kontrolü eklenir.

### On birinci aşamanın tek ZIP içindeki yapısı

```text
df29-guide-fix-patch.zip
├── frontend/
│   ├── app-render.js
│   ├── user-ui4.js
│   ├── styles.css
│   └── kaynakzinciri.md
└── backend/
    ├── config.js
    ├── fields.config.js
    ├── tests/
    │   ├── df29-guide-patch.test.mjs
    │   ├── dec17-package6-requested-fixes.test.mjs
    │   ├── df23-ui.test.mjs
    │   └── package8-ui.test.mjs
    └── kaynakzinciri.md
```

### Teknik değişiklikler ve kontrol listesi

- `frontend/app-render.js`: Kaynak düğmesi `Temel Değerlendirme` yerine `Yapay Zeka Değerlendirmesi` olarak adlandırılır. Her film-kaynak çifti için bellek içi `Map` önbelleği ve eşzamanlı istek paylaşımı eklenir. Kaynak ilk kez çağrılıp başarılı yanıt verdiğinde oluşturulan görünüm saklanır; modal kapatılıp tekrar açıldığında aynı içerik gösterilir, kaynak yeniden çağrılmaz. Hata yanıtları önbelleğe alınmaz ve yeniden denemeye izin verir. Yalnızca Film Kartı Yönetimi penceresindeki `Yenile` işlemi ilgili film için dört kaynak önbelleğini geçersiz kılar; normal modal aç/kapat, tek alan yenilemesi veya kart üzerindeki genel yenileme önbelleği temizlemez.
- `frontend/app-render.js`: AI değerlendirmesinin giriş açıklaması kaldırılır. İçerik, Yaklaşım ve Açıklama alanları ayrı satırlara alınır; cinsel içerik satırındaki Özel ayrıntılar da aynı satır düzenini kullanır. İçerik seviyesi `none` olduğunda Yaklaşım ve Açıklama alanlarında yalnızca `İçerik yok.` gösterilir.
- `frontend/app-render.js`: IMDb Parents Guide seviyeleri `None/Mild/Moderate/Severe` karşılıklarından `Yok/Hafif/Orta/Şiddetli` Türkçe değerlerine dönüştürülür. Kategori açıklaması ve her spoiler girdisi için mevcut `/translate/review` uç noktasını kullanan ayrı `Çevir` düğmesi oluşturulur.
- `frontend/app-render.js`: DoesTheDogDie kaynak düğmesi `doesthedogdie_info` alanını diğer kaynak düğmeleriyle aynı lazy-fetch akışında yükler. Konu satırlarının içindeki ayrı `Ayrıntılar` düğmesi ve kaynak penceresinin içindeki `DoesTheDogDie ayrıntıları` açılır başlığı kaldırılır; konu özeti doğrudan kaynak penceresinde görünür, mevcut topluluk verisi özeti ve sayfalı liste korunur.
- `frontend/user-ui4.js`: Film Kartı Yönetimi içindeki `Yenile` işlemi backend yenilemesi başarıyla tamamlandıktan sonra ilgili film-kaynak önbelleğini temizler; ardından kartın güncel verisi yeniden yüklenir. Yönetim penceresindeki normal açma/kapatma veya yalnızca kayıt işlemi cache invalidation yapmaz.
- `frontend/app-render.js` ve `frontend/styles.css`: Dört kaynak düğmesi ikişerli iki satırda tutulur. Her satırdaki iki düğmenin esnek genişlikleri metin karakter sayısına göre ayarlanır; mobilde taşma önlenir.
- `backend/fields.config.js` ve `backend/config.js`: Propaganda/reklam değerlendirmesi hem teşvik edici (`pro`) hem karşıt/kötüleyici (`anti`) hem de iki yönlü (`mixed`) anlatımı kapsar. Ürün/marka/hizmet övgüsü ve tanıtımı kadar ürün kötüleme, değersizleştirme ve satın almaktan caydırma da advertising değerlendirmesine dahil edilir. AI prompt'unda `direction` alanının `pro|anti|mixed` değerlerinden biri olması zorunlu kılınır.
- `backend/tests/df29-guide-patch.test.mjs`: Yeni adlandırma, kaynak önbelleği ve yenilemeyle invalidation, satır düzeni, içerik yok gösterimi, IMDb Türkçe seviye/çeviri düğmeleri, anti-propaganda/anti-reklam kapsamı ve DoesTheDogDie iç düğmesinin kaldırılması için odaklı regresyon kontrolleri eklenir.

### Korunan kapsam

Yalnızca yukarıda belirtilen dokuz uygulama/test dosyası ile iki eş kaynak zinciri belgesi değiştirilir. Kaynak API uçları, kimlik doğrulama, kullanıcı/yönetici iş akışları, film kartı yenilemesinin kendisi, veritabanı şeması/migration'ları, diğer filtreler, diğer AI alanları, görsel galerisi, TWA/Android dosyaları ve kaynak sağlayıcı anahtar havuzları değiştirilmez. Yeni API veya veritabanı migration'ı eklenmez.

### Test ve doğrulama durumu

`node --check` ile değiştirilen frontend/backend JavaScript ve test dosyalarının sözdizimi kontrolü yapılır. `node --test tests/df29-guide-patch.test.mjs tests/package8-ui.test.mjs tests/dec17-package6-requested-fixes.test.mjs` odaklı uyumluluk grubu **25/25 başarılıdır**. Daha geniş beş dosyalı seçilmiş grupta **39/43 başarılıdır**; kalan dört başarısızlık bu yamanın değiştirmediği önceki galeri/puanlama beklentileridir: DF23 başlık/logo ölçüsü, DF23 küçük görsel/lightbox kaynağı, DF24 galeri yenileme hata metni ve Rotten Tomatoes fallback eşikleri. Bu dört testin ilgili uygulama alanlarına bu yamada dokunulmamıştır. Gerçek IMDb/Crawlora, MDBList ve DoesTheDogDie servislerine canlı istek, mobil tarayıcı görünümü veya üretim dağıtımı uçtan uca test edilmemiştir.


## On ikinci aşama: Aile Rehberi kaynak sonuçlarının kalıcı saklanması ve özel içerik filtresi testinin düzeltilmesi

12. `df29-guide-fix-2-patch.zip` — on birinci aşama `df29-guide-fix-patch.zip` ve önceki on aşamanın birleşik çıktısı üzerine uygulanır. Yalnızca aşağıdaki dosyaları değiştirir.

### On ikinci aşamanın tek ZIP içindeki yapısı

```text
df29-guide-fix-2-patch.zip
├── frontend/
│   ├── app-render.js
│   └── kaynakzinciri.md
└── backend/
    ├── research.js
    ├── index.js
    ├── users.js
    ├── tests/
    │   ├── regression-reviewed.test.mjs
    │   └── df29-guide-fix-2.test.mjs
    └── kaynakzinciri.md
```

### Teknik değişiklikler ve kontrol listesi

- `frontend/app-render.js`: Aile Rehberi kaynak düğmesi, yeni istek oluşturmadan önce film nesnesindeki `_family_guide_sources` kalıcı kaynak durumunu ve ilgili kaynak verisini kontrol eder. Daha önce başarıyla alınmış AI, MDBList, IMDb veya DoesTheDogDie sonucu film kartından okunarak doğrudan gösterilir. Kaynak sonucu bulunmayan ancak başarıyla kontrol edilmiş kayıtlar için boş sonuç mesajı gösterilir; `error` durumundaki kayıtlar tekrar denenebilir.
- `frontend/app-render.js`: AI (`family_content`), MDBList (`parents_guide`) ve DoesTheDogDie (`doesthedogdie_info`) istekleri kaynak kimliğini `fieldOptions.familyGuideSource` üzerinden backend'e iletir. IMDb Parents Guide ilk kaynak çağrısında `refresh=1` ile alınır; yanıt film kartındaki kalıcı profil kaydına yazılır. Başarılı sonuçlar aynı sayfa içindeki Map önbelleğinde de tutulur; bu Map artık kalıcı kayıt yerine yalnızca eşzamanlı istek paylaşımı ve geçici görünüm önbelleği görevi görür.
- `backend/research.js`: Aile Rehberi kaynak çağrısı başarılı olduğunda kaynak adı, `complete` durumu ve Unix `fetched_at` değeri `movie_profiles.data_json` içindeki `_family_guide_sources` alanına kaydedilir. AI, MDBList veya DoesTheDogDie başarılı fakat boş yanıt döndürürse de kontrol edilmiş kaynak durumu ve ilgili boş alan işaretçisi saklanır; böylece sayfa yenilemesi aynı kaynağı tekrar çağırmaz. Kaynak hatasında durum `error` olur ve yeniden denemeye izin verilir. Film kartı yönetiminden yapılan `forceAll` yenilemesi bu üç kaynağın durumunu yeni denemenin sonucuna göre günceller.
- `backend/index.js`: IMDb `parents-guide` yanıtı `imdb_parents_guide` alanıyla birlikte `_family_guide_sources.imdb` kaydına yazılır.
- `backend/users.js`: Film Kartı Yönetimi yenilemesi, mevcut AI/MDBList/DoesTheDogDie `forceAll` akışına ek olarak IMDb Parents Guide kaynağını da `forceRefresh: true` ile yeniden çağırır ve yanıtı aynı film profiline kaydeder. Bu ek IMDb çağrısı yalnızca `/user/refresh-card` yönetim eyleminin açık `refreshFamilyGuideSources` bayrağıyla yapılır; CSV kart oluşturma görevleri bu ek çağrıyı tetiklemez. IMDb yenilemesi başarısız olursa marker `error` olarak kaydedilir; önceki kayıt silinmez ve sonraki kaynak düğmesi yeniden deneyebilir.
- `backend/tests/regression-reviewed.test.mjs`: Eski `familyLevelLabels`, `tr("İçerik")`, `tr("Yaklaşım")` ve `tr("Seviye/Düzey")` metin beklentileri kaldırılır. Test artık Cinsel sahneler ve çıplaklık (`sex_nudity`) filtresinin altındaki `data-name="sex_details"` ve `Düzey (özel içerik)` çoklu seçim alanını, ayrıca arama özeti aktarımını doğrular. Ülke adlarının yerelleştirilmesi ve `imdb-awards-details` kontrolleri korunur.
- `backend/tests/df29-guide-fix-2.test.mjs`: Kaynak sonuçlarının film profilinden okunmasını, kalıcı kaynak marker'larının yazılmasını ve yönetim yenilemesinin IMDb Parents Guide'ı zorunlu yenilemesini denetleyen odaklı regresyon testleri eklenir.

### Korunan kapsam

Bu aşamada yalnızca yukarıda listelenen üç uygulama dosyası, iki test dosyası ve iki eş kaynak zinciri belgesi değiştirilir. Diğer Aile Rehberi görünümü, kaynak sınıflandırma prompt'ları, filtrelerin anlamı, kimlik doğrulama, kullanıcı/yönetici izinleri, kaynak anahtar havuzları, görev kuyruğu, cron, görsel galerisi, Android/TWA, veritabanı şeması ve migration dosyaları değiştirilmez. Yeni tablo veya migration eklenmez; mevcut `movie_profiles.data_json` kalıcı saklama alanı kullanılır.

### Test ve doğrulama durumu

Değiştirilen frontend/backend JavaScript ve test dosyalarının `node --check` sözdizimi kontrolleri başarılıdır. Aile Rehberi ve regresyon odaklı test grubu (yeni `df29-guide-fix-2.test.mjs`, `regression-reviewed.test.mjs` ve önceki Aile Rehberi uyumluluk testleri) **85/85 başarılıdır**. Daha geniş seçilmiş grupta `df23-ui.test.mjs` içindeki iki eski ve bu aşamada değiştirilmeyen beklenti başarısızdır: header logo genişliği (`--df-header-logo-width: 288px`) ve görsel önizleme/lightbox'ın sıkıştırılmış küçük resim servisini kullanması. Bu iki testin ilgili CSS/görsel kodlarına bu aşamada dokunulmamıştır. Tüm backend test paketi (`node --test tests/*.test.mjs`) 200 saniyelik çalışma sınırına ulaşarak 379. testten sonra tamamlanmadan durmuştur; bu nedenle tüm backend testleri başarılı kabul edilmez. Bu sırada değiştirilmeyen eski galeri, puanlama, başlık/logo ve yetişkin içerik görünümü beklentilerinde başarısızlıklar da görülmüştür. Üretim veritabanına yazma, canlı kaynak sağlayıcı çağrıları ve gerçek tarayıcı/Android cihaz testi bu paket hazırlanırken gerçekleştirilmemiştir.
