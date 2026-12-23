# Dişli çark hesaplayıcı

Ölçüleri girince dişliyi hesaplar, çizer, 3B gösterir, STEP ve DXF dosyası kaydeder. İnternet gerektirmez.

Türler: düz, helis, çavuş, iç dişli, kremayer, düz konik, spiral konik, sonsuz vida, zincir dişlisi (ISO 606 B), triger kasnağı (T ve HTD), planet seti.

- `web/`: programın kendisi. `engine.js` geometri ve dosya yazıcıları, `types.js` dişli türleri, `app.js` arayüz, `mukavemet.js` ISO 6336 / AGMA 2101 / ISO 1328 hesapları, `rapor.js` PDF raporu, `foto.js` fotoğraf ve videodan dişli tanıma. `index.html` tarayıcıda da açılır.
- `windows/`: Electron paketi. `android/`: WebView uygulaması.
- `node test/deneme.js`: bütün türlerin çıktısını dener.
- GitHub Actions her değişiklikte Windows programını ve APK'yı derler, ikisini de çalıştırıp dener.

## Sınırlar

Mukavemet hesabı ve tolerans yoktur. Konik dişlide profil Tredgold yaklaşımıdır, spiral konikte diş yüzeyi yaklaşıktır. Sonsuz vida çarkı silindirik helis dişlidir, vidayı sarmaz. Triger diş boşluğu kayış dişi ölçülerinden türetilir; üretimden önce kayış üreticisinin profiliyle karşılaştırılmalıdır.

## Üçüncü taraf

three.js (MIT), jsPDF (MIT), IBM Plex Sans (SIL OFL 1.1), Barlow yazı tipi (SIL OFL 1.1, `web/font/LICENSE`), Electron (MIT).
