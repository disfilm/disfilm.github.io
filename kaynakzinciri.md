# Disfilm kaynak zinciri

Bu belge, Disfilm frontend ve backend depolarında aynı içerikle tutulması gereken güncel ve ortak kaynak zincirini kaydeder. Her yeni kaynak sürümü veya yama hazırlandığında bu belge **zorunlu olarak güncellenmeli**; frontend ve backend depolarının ana dizinlerindeki kopyalar birebir aynı tutulmalıdır.

## Beş aşamalı kaynak zinciri

Aşamalar aşağıdaki sırayla uygulanır. Her aşama, kendisinden önceki aşamanın birleşik çıktısını temel alır. Beşinci aşama, frontend ve backend'e ait dokümantasyon/uygulama dosyalarını tek bir ZIP içinde taşıyan birleşik teslimattır; zincire tek bir aşama olarak eklenir.

1. `df29.zip` — başlangıç tam proje arşivi.
2. `df29-android-launcher-browser-choice-patch.zip` — tarayıcı seçimi/başlatıcı katmanı; 1. aşamanın birleşik çıktısına uygulanır.
3. `df29-android-browser-detection-fix-patch.zip` — tarayıcı algılama ve ilgili Manifest sorguları; 2. aşamanın birleşik çıktısına uygulanır.
4. `df29-android-twa-provider-selection-fix-patch.zip` — TWA sağlayıcı seçimi ve beş tarayıcı alias'ı; 3. aşamanın birleşik çıktısına uygulanır. Bu zincirin GitHub `main` dalındaki kaynak durumu `d1c51ea` commit'idir.
5. `df29-android-twa-default-url-metadata-fix-patch.zip` — bu belgedeki beşinci ve tek birleşik aşama; 4. aşamanın (`d1c51ea`) birleşik çıktısını temel alır. Tek ZIP içinde `frontend/` ve `backend/` klasörleri bulunur.

## Beşinci aşamanın tek ZIP içindeki yapısı

```text
df29-android-twa-default-url-metadata-fix-patch.zip
├── frontend/
│   ├── android-twa/app/src/main/AndroidManifest.xml
│   └── kaynakzinciri.md
└── backend/
    └── kaynakzinciri.md
```

`frontend/android-twa/app/src/main/AndroidManifest.xml` dosyasında yalnızca `android.support.customtabs.trusted.DEFAULT_URL` metadata kaydının konumu değiştirilir: `<application>` seviyesinden kaldırılarak doğrudan `.DisfilmTwaLauncherActivity` Activity tanımının içine, açılış etiketinin hemen altına taşınır. Değer aynen `https://disfilm.github.io/` olarak korunur. Metadata Manifest içinde yalnızca bir kez bulunur ve yalnızca bu Activity altında yer alır.

Frontend klasöründeki Manifest, frontend deposunun ana dizinine göre verilen yolu izler. `frontend/kaynakzinciri.md` ve `backend/kaynakzinciri.md` içerikleri birebir aynıdır. Uygulama sırasında bu iki dosya kendi depolarının ana dizinine `kaynakzinciri.md` adıyla yerleştirilir.

## Korunan kapsam

Beşinci aşamada `BrowserChooserActivity.java`, `DisfilmTwaLauncherActivity.java`, beş tarayıcı alias'ı, `LAUNCHING_BROWSER` değerleri, `asset_statements`, splash-screen metadata'ları, FileProvider, uygulama kimliği/adı/ikonu, Gradle/SDK ayarları, build workflow'ları, PWA/web dosyaları ve backend kaynak kodları değiştirilmez. Backend klasöründe yalnızca kaynak zinciri belgesi bulunur; backend uygulama/kaynak kodlarına dokunulmaz.

## Depolardaki belge kopyaları

Bu belgenin aynı içerikli kopyası zorunlu olarak şu iki deponun ana dizininde bulunmalıdır:

- Frontend: `disfilm/disfilm.github.io/kaynakzinciri.md`
- Backend: `disfilm/film-proxy-test/kaynakzinciri.md`

Her iki depodaki dosyanın SHA-256 değeri eşit olmalıdır. Yeni bir kaynak veya yama hazırlandığında bu belge ve iki depo kopyası mutlaka güncellenmelidir.

## Test ve doğrulama durumu

Beşinci aşama hazırlanırken Manifest XML sözdizimi ve `DEFAULT_URL` metadata konumu statik olarak doğrulanır. Bu belge APK derlemesinin veya Android 9 gerçek cihaz testinin yapıldığını iddia etmez. Bu testler ayrıca gerçekleştirilmelidir; tamamlanıp sonuçları kaydedilene kadar TWA açılış sorununun kesin giderildiği söylenemez.
