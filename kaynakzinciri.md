# Disfilm kaynak zinciri

Bu belge, Disfilm frontend ve backend depolarında aynı içerikle tutulması gereken ortak kaynak zinciridir. Her yeni kaynak sürümü veya yama hazırlandığında zorunlu olarak güncellenir; iki depodaki kopyalar birebir aynı tutulur. Her aşama, önceki aşamaların birleşik çıktısına sırayla uygulanır.

## Kaynak zinciri

Bu zincir, her aşamanın önceki aşamaların birleşik çıktısına sırayla uygulanmasıyla oluşur:

1. `df31.zip` — başlangıç tam proje arşivi ve tek temel kaynak.
2. `df31-turso-transition-patch.zip` — Turso mimari modu için runtime diagnostics ve migration güvenlik düzenlemeleri.
3. `df31-turso-live-inventory-patch.zip` — D1/Turso salt okunur canlı şema ve migration envanteri.
4. `df31-turso-live-inventory-credentials-fix-patch.zip` — mevcut TEST_TURSO ve D1 credential adlarının kullanılması.
5. `df31-turso-d1-system-tables-fix-patch.zip` — Cloudflare `_cf_*` korumalı sistem tablolarının PRAGMA incelemesinden hariç tutulması.
6. `df31-turso-inventory-final-state-data-audit-patch.zip` — migration yaşam döngüsü ve aggregate salt okunur veri karşılaştırması.
7. `df31-turso-forensic-readonly-audit-patch.zip` — kimlik bazlı salt okunur kayıt karşılaştırması ve 0062–0065 nesne/sütun doğrulaması.
8. `df31-turso-forensic-comparator-fix-patch.zip` — sütun sırası kaynaklı hash tutarsızlığının giderilmesi.
9. `df31-d1-to-test-turso-transfer-patch.zip` — TEST Turso için aktarım motoru ve manuel dry-run workflow'u.
10. `df31-d1-to-test-turso-dryrun-report-fix-patch.zip` — eksik lease sütunları varken dry-run karşılaştırmasının sürdürülmesi ve güvenilir hata raporu/çıkış kodu.
11. `df31-d1-to-test-turso-forensic-detail-audit-patch.zip` — aktarım öncesi çakışma sütunlarını, örnek farklı değerleri, aday kimliklerini ve migration/şema planını yalnızca salt okunur biçimde ayrıntılandırır.

Başka DF30/DF29 arşivleri kaynak kodu tabanı olarak kullanılmaz. Hedef backend deposu yalnızca `disfilm/film-proxy-test`'tir; canlı `disfilm/film-proxy` bu zincirin hedefi değildir.

## Yedinci aşamanın kapsamı

### Güncellenen backend dosyaları

- `film-proxy-test-main/scripts/db-live-inventory.mjs`
  - `collectForensicAudit()` yalnızca dört hedef tabloyu tarar: `user_movies`, `remote_csv_import_jobs`, `csv_import_sessions`, `csv_import_session_chunks`.
  - Birincil anahtar sütunlarını PRAGMA bilgisinden alır; birincil anahtar yoksa seçilen sütun kümesini kimlik olarak kullanır.
  - Kayıt kimlikleri ve satır karşılaştırma özetleri aynı workflow çalıştırması içinde ortak, rastgele HMAC anahtarıyla hesaplanır. Anahtar rapora veya veritabanına yazılmaz.
  - Çıktı yalnızca eksik/fazla kayıt sayısı, değişen ortak kayıt sayısı, farklı sütun adları ve en fazla 20 geçici HMAC özeti içerir. Ham kayıt değerleri ve ara satır hash'leri JSON/Markdown artifact yazılmadan önce bellekten atılır.
  - `remote_csv_import_jobs.lease_token` seçilmez. CSV oturum/parça tablolarında `error_log`, `file_name`, `source_dataset`, `source_revision`, `result_json`, `carry_text`, `utf8_tail`, `headers_json` gibi içerik alanları seçilmez. Bu tablolarda açık bir sütun izin listesi kullanılır.
  - `analyzeMigrationChecksum()` 0044 kaynak dosyasının gerçek SHA-256 değerini; BOM'suz, LF normalize, son satır sonu çıkarılmış ve son satır sonu eklenmiş varyantlarla karşılaştırır. Turso'daki kayıtlı checksum ile eşleşen varyant varsa bildirir; hiçbir varyant eşleşmezse tarihsel SQL farkı ihtimalini açık bırakır.
  - `compareLateMigrationObjects()` 0062–0065 için beklenen nesneleri ve sütunları Turso ile D1 tarafında ayrı ayrı raporlar.
  - Bütün yeni veritabanı sorguları `SELECT` ile sınırlıdır. Yeni migration veya yazma sorgusu eklenmemiştir.

- `film-proxy-test-main/tests/db-live-inventory.test.mjs`
  - Birincil anahtar bazlı eksik/fazla/değişmiş kayıt karşılaştırması.
  - Lease token ve CSV içerik sütunlarının sorguya dahil edilmediğinin kontrolü.
  - 0044 checksum normalizasyon varyantları.
  - 0062–0065 nesne/sütun karşılaştırması.

- `film-proxy-test-main/DB_LIVE_INVENTORY_PATCH_REPORT.md`
  - Bu aşamanın teknik kapsamı, güvenlik sınırları, testleri ve workflow adımları.

### Değişmeyen dosyalar

- `package.json` ve `.github/workflows/db-live-inventory.yml` değişmedi.
- Migration SQL dosyaları ve migration çalıştırıcıları değişmedi.
- Uygulama routing'i, API uçları, iş mantığı, D1/Turso adapterları ve frontend kodu değişmedi.
- Secret'lar, GitHub/Vercel ayarları, canlı D1/Turso şeması ve verileri değiştirilmedi.
- `global_movies` okunmadı/taşınmadı/değiştirilmedi; önceki envanterdeki mevcut COUNT davranışı korunur.

## Güvenlik ve yorumlama sınırları

- Kayıt karşılaştırması salt okunurdur; ancak hedef tablolardaki seçili satır değerleri GitHub Actions çalıştırıcısının belleğine alınır. Bunlar artifact'e yazılmaz.
- HMAC anahtarı her çalıştırmada rastgele oluşturulur. Bu nedenle rapordaki özetler farklı çalıştırmalar arasında aynı kaydı tanımak için kullanılamaz; yalnızca aynı çalıştırmadaki D1/Turso eşleştirmesine yarar.
- `user_movies` tablosunda tüm mevcut sütunlar karşılaştırılır; rapora yalnızca farklı sütun adları yazılır.
- CSV tablolarında içerik ve serbest metin alanları bilerek dışarıda bırakılmıştır. Bu nedenle karşılaştırma aktarım metadata'sı ve ilerleme durumuyla sınırlıdır; CSV içeriklerinin birebir eşitliğini kanıtlamaz.
- `remote_csv_import_jobs.lease_token` değerleri hiç seçilmez; lease token eşitliği denetlenmez.
- 0044 varyant analizi yalnızca BOM/satır sonu/son satır sonu biçim farklarını saptar. Hiçbir varyant eşleşmezse eski migration SQL içeriğiyle bugünkü dosya arasındaki tarihsel farkı tek başına açıklayamaz.
- 0062–0065 kontrolü migration kaynak beklentileri ile mevcut nesne/sütun varlığını karşılaştırır; SQL gövdelerinin tam semantik eşdeğerliğini kanıtlamaz.
- Kayıt sayısı veya kimlik eşleşmesi, veri aktarımı için onay değildir. Herhangi bir yazma/taşıma işlemi bu yamanın kapsamı dışındadır.

## Test ve doğrulama

- `node --check scripts/db-live-inventory.mjs`: başarılı.
- `node --check tests/db-live-inventory.test.mjs`: başarılı.
- `node --test tests/db-live-inventory.test.mjs`: 15/15 başarılı.
- DF31'in 65 migration dosyasını tarayan önceki regresyon testi korunmuştur ve başarılıdır.
- ZIP bütünlüğü, dosya listesi, iki kaynak zinciri kopyasının byte eşitliği ve SHA-256 teslim öncesi kontrol edilir.
- Canlı D1/Turso bağlantısı bu yama hazırlanırken açılmamıştır. Yeni sonuçlar mevcut manuel salt-okunur workflow tekrar çalıştırıldığında alınır.

## Sonraki adım

Bu yama altıncı aşamanın üzerine uygulanmalıdır. GitHub Actions'ta mevcut `Read-only D1 and Turso Inventory` workflow'u `confirm_read_only_inventory=true` ile yeniden çalıştırılmalıdır. Yeni JSON artifact'teki `forensicComparison`, `turso.checksumForensics` ve `lateMigrationObjectComparison` alanları incelenmeden veri aktarımı veya migration çalıştırılmamalıdır.

## Kalıcı bakım talimatı

> Amaçlanan değişiklikler dışında hiçbir işleve dokunma. Yanıtında hangi değişikliğin ne oranda yapıldığı, hangi değişiklik için hangi dosyada nasıl bir kod değişikliği yapıldığı konusunda teknik açıklamaların olduğu bir check-list hazırla. Verilen talimatların tamamını yerine getir ve gerçek çözümler üret, çözüm üretmiş gibi sahte kod değişiklikleri uydurma ve tamamlamadığın şeyleri tamamlamış gibi gösterme.

8. `df31-turso-forensic-comparator-fix-patch.zip` — adli kayıt karşılaştırmasında sütun sırası kaynaklı hash tutarsızlığını giderir; gerçek ortak sütun değer farklarını sayar ve şema sütunu farklarını ayrı raporlar.

## Sekizinci aşamanın kapsamı

### Güncellenen backend dosyaları

- `film-proxy-test-main/scripts/db-live-inventory.mjs`
  - `canonical()` nesne anahtarlarını özyinelemeli sıralayarak sürücülerin sütun sırası farkının hash sonucunu etkilemesini önler.
  - `collectForensicAudit()` seçilmiş sütun listesini `selectedColumns` olarak rapor metadatasına ekler; ham satır değerlerini rapora yazmaz.
  - `compareForensicAudits()` ortak sütunları karşılaştırır; `changedCommonCount` yalnızca gerçek değer farkı bulunan ortak kayıtları sayar.
  - `onlyTursoColumns` ve `onlyD1Columns` şema sütun farklarını kayıt verisi farklarından ayrı tutar.
  - HMAC kimlikleri, kayıt eksik/fazla sayımı, gizli lease token hariç tutma ve CSV allowlist davranışları korunur.

- `film-proxy-test-main/tests/db-live-inventory.test.mjs`
  - Farklı sütun sırasındaki eşit kayıtların değişmiş sayılmadığını doğrulayan regresyon testi.
  - Gerçek alan farkının doğru sütun adıyla sayıldığını doğrulayan regresyon testi.
  - Yalnızca şema sütunu farkının satır değişikliği sayılmadığını doğrulayan regresyon testi.

- `film-proxy-test-main/DB_LIVE_INVENTORY_COMPARATOR_FIX_REPORT.md`
  - Sorun, teknik düzeltme, kapsam, güvenlik ve test sonuçları.

### Değişmeyen dosyalar ve işlevler

- Migration SQL dosyaları, migration registry/checksum kayıtları ve migration çalıştırıcıları değişmedi.
- `package.json`, GitHub Actions workflow'ları, API uçları, uygulama iş mantığı, frontend, D1/Turso bağlantı yapılandırması ve secret'lar değişmedi.
- Canlı D1/Turso şeması ve verileri üzerinde işlem yapılmadı.
- Önceki yedi aşamanın bütün davranışları korunmuştur.

### Test ve doğrulama

- `node --check scripts/db-live-inventory.mjs`: başarılı.
- `node --check tests/db-live-inventory.test.mjs`: başarılı.
- `node --test tests/db-live-inventory.test.mjs`: 17/17 başarılı.
- Canlı veritabanı bağlantısı veya yazma işlemi yapılmadı.
- İki depodaki `kaynakzinciri.md` dosyaları byte düzeyinde aynı tutulur.

### Sonraki adım

Bu yama yedinci aşamanın üzerine uygulanmalıdır. Ardından mevcut salt-okunur envanter workflow'u `confirm_read_only_inventory=true` ile yeniden çalıştırılmalı; yeni raporun gerçek `changedCommonCount` ve sütun farkları incelenmelidir. Bu inceleme tamamlanmadan veri taşıma veya migration yapılmamalıdır.


9. `df31-d1-to-test-turso-transfer-patch.zip` — yalnızca `disfilm/film-proxy-test` için D1 → TEST Turso aktarım motoru, testleri ve manuel workflow'u ekler. Varsayılanı salt okunur dry-run'dır; canlı `disfilm/film-proxy` deposu hedef değildir.

## Dokuzuncu aşamanın kapsamı

### Eklenen / güncellenen backend dosyaları

- `film-proxy-test-main/scripts/d1-to-turso-transfer.mjs`
  - TEST Turso hedefi ve D1 kaynak bağlantısıyla şema ve kayıt karşılaştırması yapar.
  - D1-only `cloudflare_ai_daily_usage` ve `groq_model_usage` tablolarını; ortak tablolardaki D1-only kimlikleri; güvenli PK/UNIQUE kimliklerini esas alır.
  - Aynı kimlikte farklı içerik varsa üzerine yazmadan çakışma olarak raporlar.
  - `legal_conversations`, `legal_messages`, `global_movies`, migration registry tabloları ve `_cf_*` sistem tablolarını dışarıda tutar.
  - Gerçek yazma için `apply=true` ile birlikte `YES_I_CONFIRM_TEST_TURSO_WRITE` onayını zorunlu kılar.
- `film-proxy-test-main/tests/d1-to-turso-transfer.test.mjs`
  - Kanonik satır karşılaştırması, güvenilir kimlik seçimi ve yabancı anahtar bağımlılık sırası testleri.
- `film-proxy-test-main/.github/workflows/d1-to-turso-transfer.yml`
  - Yalnızca `disfilm/film-proxy-test` deposunda çalışacak manuel workflow.
- `film-proxy-test-main/package.json`
  - Aktarım ve aktarım test komutlarını ekler.

### Dokuzuncu aşamada tespit edilen eksiklik

- `remote_csv_import_jobs` tablosundaki `paused`, `lease_token`, `lease_until` sütunları eksik olduğunda `planTable()` dry-run'ı erken durduruyordu. Böylece eksik şema planlanmasına rağmen ortak sütunlar üzerinden kayıt karşılaştırması tamamlanamıyordu.
- Workflow komutunda `tee` kullanılırken `pipefail` etkin değildi. Node.js hata kodu kaybolabildiği için rapor üretim adımı hata almasına rağmen workflow yeşil görünebiliyordu.
- Hata halinde artifact'e geçerli, yapılandırılmış JSON raporu bırakılması garanti değildi.

10. `df31-d1-to-test-turso-dryrun-report-fix-patch.zip` — dokuzuncu aşamadaki dry-run şema karşılaştırması ve hata raporlama sorunlarını düzeltir; kaynak zincirine bu belgeyi de ekler.

## Onuncu aşamanın kapsamı

### Güncellenen backend dosyaları

- `film-proxy-test-main/scripts/d1-to-turso-transfer.mjs`
  - `comparisonColumns()` yalnızca `remote_csv_import_jobs` için onaylanmış üç lease sütununun dry-run sırasında eksik olmasına izin verir.
  - Dry-run, Turso'da mevcut ortak sütunları kullanarak kimlik ve satır karşılaştırmasını sürdürür; eksik sütunları şema eylemi olarak raporlar.
  - Beklenmeyen eksik sütunlarda güvenli biçimde durur.
  - Hata durumunda da `status: failed` ve hata açıklaması içeren geçerli JSON raporu stdout'a yazar; başarısız çıkış kodunu korur.
- `film-proxy-test-main/tests/d1-to-turso-transfer.test.mjs`
  - Onaylı lease sütunu farkının ortak sütun karşılaştırmasını engellemediğini, beklenmeyen sütun farkının reddedildiğini ve tam şemanın tüm sütunları kullandığını doğrulayan testler eklenir.
- `film-proxy-test-main/.github/workflows/d1-to-turso-transfer.yml`
  - `set -o pipefail` etkinleştirilir; `tee` artık Node.js hata kodunu gizleyemez.
  - Artifact yükleme adımı hata durumunda da çalışır; script'in hata JSON'u rapor olarak saklanır.
- `film-proxy-test-main/kaynakzinciri.md` ve `disfilm.github.io-main/kaynakzinciri.md`
  - Bu onuncu aşama dahil kaynak zinciri ve teknik kapsam iki depoda aynı içerikle tutulur.

### Değişmeyen dosyalar ve işlevler

- D1 veya TEST Turso üzerinde bu yama hazırlanırken hiçbir şema veya veri yazma işlemi yapılmadı.
- `legal_conversations`, `legal_messages`, `global_movies`, CSV oturum/parça verileri ve Turso'daki mevcut kayıtlar korunur.
- Aynı kimliğe sahip farklı içerikler güncellenmez; D1'de bulunmayan Turso kayıtları silinmez.
- Canlı `disfilm/film-proxy` deposu, frontend uygulama kodu, API uçları, migration dosyaları, secret değerleri ve Vercel ayarları değiştirilmedi.

### Test ve doğrulama

- `node --check scripts/d1-to-turso-transfer.mjs`: başarılı olmalıdır.
- `node --check tests/d1-to-turso-transfer.test.mjs`: başarılı olmalıdır.
- `node --test tests/d1-to-turso-transfer.test.mjs tests/db-live-inventory.test.mjs`: teslim öncesi çalıştırılan gerçek sonuç rapor dosyasında belirtilir.
- Workflow dry-run'ı `apply=false` ile çalıştırılmalıdır. Yazma onayı verilmedikçe TEST Turso'ya şema veya kayıt eklenmez.
- Hata halinde workflow başarısız görünmeli; artifact içinde boş dosya yerine JSON hata raporu bulunmalıdır.
- Backend ve frontend `kaynakzinciri.md` dosyaları byte düzeyinde aynı tutulur.

### Sonraki adım

Onuncu aşama dokuzuncu aşamanın üzerine uygulanmalıdır. `disfilm/film-proxy-test` deposunda workflow `target_confirmation=film-proxy-test`, `apply=false` ve `write_confirmation` boş bırakılarak yeniden çalıştırılmalıdır. Dry-run raporu incelenip açıkça ayrıca onaylanmadan gerçek yazma yapılmamalıdır.


11. `df31-d1-to-test-turso-forensic-detail-audit-patch.zip` — 10. aşamanın üzerine eklenen salt okunur adli ayrıntı denetimi.

## On birinci aşamanın kapsamı

### Eklenen / güncellenen backend dosyaları

- `scripts/d1-to-turso-forensic-detail-audit.mjs`
  - D1 ve yalnızca TEST Turso hedefini okur; aktarım planlayıcısının aynı güvenilir kimlik ve ortak sütun karşılaştırmasını kullanır.
  - Tablo başına D1/Turso satır sayısı, özdeş kayıt, aynı kimlikte farklı içerik ve D1-only aday sayılarını raporlar.
  - Farklı değer bulunan sütunları, sütun başına etkilenen kayıt sayılarını ve sınırlı örnekleri gösterir.
  - Her tabloda en fazla 40 çakışma örneği ve 500 aday kimliği gösterilir; kalan kayıt sayıları ayrıca `conflictSamplesTruncated` / `candidateIdentitySamplesTruncated` alanlarında belirtilir.
  - `users`, `user_sessions`, `user_movies`, kullanıcı ayarları, oturum/anahtar tabloları gibi hassas kimlikleri HMAC ile maskeler. HMAC anahtarı her çalıştırmada rastgele oluşturulur; raporlar arası izleme sağlamaz.
  - Token, parola, e-posta, IP, oturum, prompt/response ve benzeri hassas sütun değerlerini örneklerden redakte eder; ham satırları rapora koymaz.
  - 0062–0065 migration checksum/kayıt ve eksik şema nesnesi planını salt okunur olarak raporlar.
  - APPLY modu veya yazma onayı değişkeni algılanırsa çalışmayı reddeder. Script içinde INSERT/UPDATE/DELETE/DDL çağrısı yoktur; şema planlayıcısı yalnızca `dryRun=true` ile çağrılır.
- `scripts/d1-to-turso-transfer.mjs`
  - Yalnızca denetim modülünün kullanabilmesi için mevcut salt okunur sorgu, şema inceleme, tablo planlama ve kimlik yardımcıları export edilir. Mevcut aktarım CLI davranışı ve yazma mantığı değiştirilmez.
- `tests/d1-to-turso-forensic-detail-audit.test.mjs`
  - Hassas değer redaksiyonu, kullanıcı kimliği HMAC maskelemesi, sütun farkı sayımı, aday kimliği gösterimi ve APPLY/yazma onayının reddedilmesi testleri.
- `.github/workflows/d1-to-turso-forensic-detail-audit.yml`
  - Yalnızca `disfilm/film-proxy-test` deposunda manuel çalışır; `apply` seçeneği ve yazma onay alanı içermez. Artifact'i hata durumunda da yükler.
- `package.json`
  - `audit:d1-to-test-turso:readonly` ve `test:d1-to-turso:forensic-audit` komutları eklenir.
- `kaynakzinciri.md` (backend ve frontend kopyaları)
  - 11 aşamalı zincir ve bu aşamanın teknik kapsamı aynı içerikle eklenir.
- `D1_TO_TEST_TURSO_FORENSIC_DETAIL_AUDIT_PATCH_REPORT.md`
  - Teknik değişiklikler, güvenlik sınırları, testler ve çalıştırma adımları.

### Değişmeyenler ve güvenlik sınırları

- D1 veya TEST Turso üzerinde hiçbir veri/şema yazımı, migration kaydı, güncelleme veya silme yapılmaz.
- Canlı `disfilm/film-proxy` deposu ve canlı Turso hedefi kullanılmaz.
- `legal_conversations`, `legal_messages`, `global_movies`, `d1_migrations`, `schema_migrations` kaynak aktarım tabloları olarak dışarıda kalır; migration registry yalnızca önceki denetim davranışı kapsamında okunur.
- Mevcut aktarım workflow'u, `APPLY_D1_TO_TURSO` güvenlik kontrolü, veri aktarım kuralları ve önceki 10 aşamanın işlevleri korunur.
- Rapor tüm 91.077 aday kaydın ham içeriğini taşımaz; tam sayıları, tablo bazında örnek kimlikleri ve örnek sınırlarının dışında kalan adetleri gösterir. Çakışma sütun sayımları tüm karşılaştırılan satırlar üzerinden hesaplanır; örnek değerler sınırlıdır.

### Test ve doğrulama

- `node --check scripts/d1-to-turso-transfer.mjs`: başarılı.
- `node --check scripts/d1-to-turso-forensic-detail-audit.mjs`: başarılı.
- `node --check tests/d1-to-turso-forensic-detail-audit.test.mjs`: başarılı.
- `node --test tests/d1-to-turso-transfer.test.mjs tests/db-live-inventory.test.mjs tests/d1-to-turso-forensic-detail-audit.test.mjs`: teslim öncesi gerçek sonuç raporunda belirtilir.
- Gerçek D1/Turso bağlantısı, GitHub Actions çalıştırması, deploy veya yazma işlemi bu paketi hazırlarken yapılmamıştır.

### Sonraki adım

Bu 11. aşama 10. aşamanın üzerine uygulanmalıdır. `D1 to Test Turso Forensic Detail Audit (Read Only)` workflow'u `target_confirmation=film-proxy-test` ile çalıştırılır. Bu workflow'da `apply` veya yazma onayı alanı yoktur. Artifact incelenmeden gerçek aktarım için onay verilmemelidir.


## 02.01.2027 – DF31 12. paket: D1/Turso okuma optimizasyonu ve kartta hedefli site puanı

Güncel kaynak zinciri: `df31.zip` → `df31-turso-transition-patch.zip` → `df31-turso-live-inventory-patch.zip` → `df31-turso-live-inventory-credentials-fix-patch.zip` → `df31-turso-d1-system-tables-fix-patch.zip` → `df31-turso-inventory-final-state-data-audit-patch.zip` → `df31-turso-forensic-readonly-audit-patch.zip` → `df31-turso-forensic-comparator-fix-patch.zip` → `df31-d1-to-test-turso-transfer-patch.zip` → `df31-d1-to-test-turso-dryrun-report-fix-patch.zip` → `df31-d1-to-test-turso-forensic-detail-audit-patch.zip` → `df31-package12-d1-turso-read-optimization-site-rating-card-patch.zip`. Eski `df31-d1-to-turso-transfer-patch.zip` canlı repo/hedef kullandığı için bu zincire dahil değildir.

Bu paket, 6–8. aşamalardaki envanter ve adli karşılaştırmanın varsayılan tam tablo taramalarını kapatır; büyük `global_movies` sayımını atlar; adli örneklemeyi 200 satırla sınırlar. 9–11. aşamalarda `OFFSET` sayfalaması kaldırılır; D1 keyset sayfalaması ve Turso hedefinde kimlik bazlı sınırlı sorgular kullanılır. DRY-RUN'da yalnızca ortak karşılaştırma sütunları alınır. D1 `meta.rows_read` bütçeleri ve ölçüm eksikse güvenli durdurma eklenir.

Normal aramadaki `getSiteRatingsBatch()` çağrısı kaldırılır. Site puanı, gerçek film kartı `data-toggle=details` açılışında `/movie/details` hedefli alan isteğiyle tek film için alınır. `getSiteRatingForMovie()` korunur; 60 saniye TTL, eşzamanlı istek birleştirme, 1.000 kayıt sınırı ve puan yazımlarında cache invalidation eklenir. Kart tekrar açıldığında yalnızca site puanı alanları hedefli yenilenir; sunucu cache'i geçerliyse veritabanı sorgusu tekrarlanmaz.

Değişen backend dosyaları: `db.js`, `research.js`, `users.js`, `turso-adapter-core.js`, `scripts/db-live-inventory.mjs`, `scripts/d1-to-turso-transfer.mjs`, `scripts/d1-to-turso-forensic-detail-audit.mjs`, üç ilgili GitHub Actions workflow'u ve test dosyaları. Frontend: `app-render.js` ve yeni kart puanı regresyon testi. Teknik ayrıntılar `DF31_PACKAGE12_PATCH_REPORT.md` içindedir.

Korunanlar: kişisel `user_rating`, izleme ve kullanıcı listeleri, `/movie/rating-stats/`, `showRatingDistribution()`, puan dağılımı cache'i, kart tasarımı, kullanıcı verileri ve bütün diğer puan/kaynak zincirleri. Migration, tablo, indeks veya trigger değişikliği yapılmaz.

Testler: backend hedefli test kümesi 51/51; frontend kart testi 1/1 başarılı. Tam backend test paketi 300 saniyelik süre sınırında tamamlanmadı. Yerel SQLite `EXPLAIN QUERY PLAN` testinde `MULTI-INDEX OR` ve TMDB/IMDb/movie_id indeksli `SEARCH` doğrulandı; tam tablo `SCAN` görülmedi. Canlı D1/Turso `rows_read`, gerçek Turso query planı ve canlı workflow sonucu ölçülmedi. Paket hazırlanırken hiçbir veritabanına bağlanılmadı ve veri/şema yazılmadı.

## 02.01.2027 – DF31 12. paket: D1/Turso okuma optimizasyonu ve film kartında hedefli site puanı

Güncel kaynak zinciri: `df31.zip` → `df31-turso-transition-patch.zip` → `df31-turso-live-inventory-patch.zip` → `df31-turso-live-inventory-credentials-fix-patch.zip` → `df31-turso-d1-system-tables-fix-patch.zip` → `df31-turso-inventory-final-state-data-audit-patch.zip` → `df31-turso-forensic-readonly-audit-patch.zip` → `df31-turso-forensic-comparator-fix-patch.zip` → `df31-d1-to-test-turso-transfer-patch.zip` → `df31-d1-to-test-turso-dryrun-report-fix-patch.zip` → `df31-d1-to-test-turso-forensic-detail-audit-patch.zip` → `df31-package12-d1-turso-read-optimization-site-rating-card-patch.zip`. Eski `df31-d1-to-turso-transfer-patch.zip` canlı repo/hedef kullandığı için bu zincire dahil değildir.

Bu paket, 6–8. aşamalardaki envanter ve adli karşılaştırmanın varsayılan tam tablo taramalarını kapatır; büyük `global_movies` sayımını atlar; adli örneklemeyi 200 satırla sınırlar. 9–11. aşamalarda `OFFSET` sayfalaması kaldırılır; D1 keyset sayfalaması ve Turso hedefinde kimlik bazlı sınırlı sorgular kullanılır. DRY-RUN'da yalnızca ortak karşılaştırma sütunları alınır. D1 `meta.rows_read` ve sürücü sağlıyorsa Turso `rowsRead` bütçeleri eklenir; D1 ölçümü yoksa işlem durur, Turso ölçümü yoksa bilinmeyen olarak raporlanır ve hedef sorguları kimlik başına 80 kayıtla sınırlandırılır.

Normal aramadaki `getSiteRatingsBatch()` çağrısı kaldırılır. Site puanı, gerçek film kartı `data-toggle=details` açılışında `/movie/details` hedefli alan isteğiyle tek film için alınır. `getSiteRatingForMovie()` korunur; 60 saniye TTL, eşzamanlı istek birleştirme, 1.000 kayıt sınırı ve puan yazımlarında cache invalidation eklenir. Kart tekrar açıldığında yalnızca site puanı alanları hedefli yenilenir; sunucu cache'i geçerliyse veritabanı sorgusu tekrarlanmaz.

Değişen backend dosyaları: `db.js`, `research.js`, `users.js`, `turso-adapter-core.js`, `scripts/db-live-inventory.mjs`, `scripts/d1-to-turso-transfer.mjs`, `scripts/d1-to-turso-forensic-detail-audit.mjs`, üç ilgili GitHub Actions workflow'u ve test dosyaları. Frontend: `app-render.js` ve yeni kart puanı regresyon testi. Teknik ayrıntılar `DF31_PACKAGE12_PATCH_REPORT.md` içindedir.

Korunanlar: kişisel `user_rating`, izleme ve kullanıcı listeleri, `/movie/rating-stats/`, `showRatingDistribution()`, puan dağılımı cache'i, kart tasarımı, kullanıcı verileri ve bütün diğer puan/kaynak zincirleri. Migration, tablo, indeks veya trigger değişikliği yapılmaz.

Testler: backend hedefli test kümesi 53/53; frontend kart testi 1/1 başarılı. Tam backend test paketi 300 saniyelik süre sınırında tamamlanmadı. Yerel SQLite `EXPLAIN QUERY PLAN` testinde `MULTI-INDEX OR` ve TMDB/IMDb/movie_id indeksli `SEARCH` doğrulandı; tam tablo `SCAN` görülmedi. Canlı D1/Turso `rows_read`, gerçek Turso query planı ve canlı workflow sonucu ölçülmedi. Paket hazırlanırken hiçbir veritabanına bağlanılmadı ve veri/şema yazılmadı.
