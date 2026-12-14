---
title: Kestiktest
emoji: 🎬 
colorFrom: green
colorTo: red
sdk: static
pinned: false
---

REF: HF

## Merkezi frontend ayarları

`options.js`, arayüzün merkezi yapılandırma kaynağıdır. `index.html` içinde tüm diğer `defer` JavaScript dosyalarından önce yüklenmelidir. Dosya `window.FILM_OPTIONS` nesnesini oluşturur; arama, API adresi, filtre sınırları, çoklu seçim araması, sayfalama, UI zamanlamaları ve görsel boyutları bu nesneden okunur. Sayısal filtrelerin `min`, `max`, `step` ve `placeholder` değerleri sayfa yüklenirken HTML kontrollerine uygulanır. API adresi değiştiğinde `app-defs.js`, kullanıcı arayüzü modülleri ve diagnostics için ayrı sabitleri değiştirmek yerine `options.js` içindeki ortam adresini güncelleyin. Secret değerler frontend dosyalarına hiçbir zaman eklenmez.
