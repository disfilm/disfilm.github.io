# Disfilm kaynak zinciri

Bu belge, Disfilm frontend ve backend depolarında aynı içerikle tutulması gereken güncel ve ortak kaynak zincirini kaydeder. Her yeni kaynak sürümü veya yama hazırlandığında bu belge **zorunlu olarak güncellenmeli**; frontend ve backend depolarının ana dizinlerindeki kopyalar birebir aynı tutulmalıdır.

## Altı aşamalı kaynak zinciri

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
