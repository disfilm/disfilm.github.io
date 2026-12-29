# Disfilm kaynak zinciri

Bu belge, Disfilm frontend ve backend depolarında aynı içerikle tutulması gereken ortak kaynak zincirini kaydeder. Her yeni kaynak sürümü veya yama hazırlandığında bu belge güncellenmeli; iki depodaki kopyalar birebir aynı tutulmalıdır. Güncellemede listeye yeni zip yama paketinin kitaplıktaki ismi eklenir, dosya içeriği ve değişiklerin açıklaması bu dosyada yer almaz, kullanıcıya verilen yanıtta yet alır.

## Kaynak zinciri

Aşamalar aşağıdaki sırayla uygulanır. Her yama, önceki aşamaların birleşik çıktısının üzerine sırayla uygulanır. Sonraki aşamadaki dosyalar, aynı yoldaki önceki dosyaların yerini alır.

1. `df30.zip` — temel proje arşividir. Üzerinde hiç değişiklik yapılmamış dosyalar yalnızca bu arşivde bulunabilir.
2. `df30-score-card-patch.zip` — puan şeridini dört sütun/iki satır düzenine taşır; Rotten Tomatoes ve Metacritic kartlarını ortak panellerde gruplar, alt sıradaki dört sağlayıcı kartını kare tutar ve istenen Metacritic/Trakt gösterge düzeltmelerini uygular. Yalnızca bu yamanın içerdiği dosyalar değiştirilir.

## Depolardaki belge kopyaları

Bu belgenin aynı içerikli kopyası şu iki deponun ana dizininde bulunmalıdır:

- Frontend: `disfilm/disfilm.github.io/kaynakzinciri.md`
- Backend: `disfilm/film-proxy-test/kaynakzinciri.md`

İki dosyanın SHA-256 değerleri eşit olmalıdır.

## Kalıcı bakım talimatı

Aşağıdaki kullanıcı talimatı sonraki bütün kaynak güncellemelerinde aynen korunur:

> Amaçlanan değişiklikler dışında hiçbir işleve dokunma. Yanıtında hangi değişikliğin ne oranda yapıldığı, hangi değişiklik için hangi dosyada nasıl bir kod değişikliği yapıldığı konusunda teknik açıklamaların olduğu bir check-list hazırla. Verilen talimatların tamamını yerine getir ve gerçek çözümler üret, çözüm üretmiş gibi sahte kod değişiklikleri uydurma ve tamamlamadığın şeyleri tamamlamış gibi gösterme.
