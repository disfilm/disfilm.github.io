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

## Depolardaki belge kopyaları

Bu belgenin aynı içerikli kopyası şu iki deponun ana dizininde bulunmalıdır:

- Frontend: `disfilm/disfilm.github.io/kaynakzinciri.md`
- Backend: `disfilm/film-proxy-test/kaynakzinciri.md`

İki dosyanın SHA-256 değerleri eşit olmalıdır.

## Kalıcı bakım talimatı

Aşağıdaki kullanıcı talimatı sonraki bütün kaynak güncellemelerinde aynen korunur:

> Amaçlanan değişiklikler dışında hiçbir işleve dokunma. Yanıtında hangi değişikliğin ne oranda yapıldığı, hangi değişiklik için hangi dosyada nasıl bir kod değişikliği yapıldığı konusunda teknik açıklamaların olduğu bir check-list hazırla. Verilen talimatların tamamını yerine getir ve gerçek çözümler üret, çözüm üretmiş gibi sahte kod değişiklikleri uydurma ve tamamlamadığın şeyleri tamamlamış gibi gösterme.
