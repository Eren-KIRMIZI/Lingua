# Android yayın senkronizasyonu

Bu belge, web çıktısı ile Capacitor Android projesinin **aynı sürümde** tutulması için zorunlu sırayı ve dağıtım paketi kurallarını kaydeder.

## 1. Zorunlu derleme öncesi sıra

Her Android derlemesinden (yerel veya CI) önce, **bu sırayla**:

```bash
npm ci
npm run check
npm run build
npx cap sync android
```

- `npm ci`: kilit dosyasıyla birebir bağımlılık kurar.
- `npm run check`: TypeScript/build/data/test/secret gate’ini çalıştırır.
- `npm run build`: `dist/` içini taze Vite çıktısıyla yeniler.
- `npx cap sync android`: `dist/` → `android/app/src/main/assets/public/` kopyasını ve Capacitor plugin/config dosyalarını günceller.

Sıra atlanırsa Android uygulaması eski JS/CSS dosyalarını paketleyebilir; özellikle Vite hash’li asset adları kaybolur veya yanlış kalır.

> **Bilinen tuzak:** çalışma ağacındaki `android/app/src/main/assets/public/` kopyası bayattı (eski derleme çıktıları). Bu dizin `.gitignore` ile hariç tutulduğu için taze kaynak olarak kabul edilmemeli; yalnızca `npm run build` + `npx cap sync android` sonrası oluşan hâli yayın artefaktı olarak kullanılmalıdır. Eski dosyaların varlığı “sync yapıldı” anlamına gelmez.

Sonrasında:

```bash
cd android
./gradlew :app:assembleDebug       # geliştirme / smoke
./gradlew :app:bundleRelease       # Play için imzalı AAB
./gradlew :app:assembleSideload    # yalnızca sideload APK (REQUEST_INSTALL_PACKAGES içerir)
```

İmzalama değerleri `android/local.properties` veya env değişkenlerinden gelir; `.github/workflows/ci.yml` aynı sırayı izler ve secret varsa `:app:bundleRelease` üretir. Detaylar: `docs/ANDROID_SIGNING_CHECKLIST.md`.

## 2. Play ve sideload ayrımı

`REQUEST_INSTALL_PACKAGES` ana manifest’ten kaldırıldı. Yalnızca **`sideload` build type** manifest’inde (`android/app/src/sideload/AndroidManifest.xml`) bildiriliyor:

- `debug` ve `release`: izin **yok** → Play için güvenli.
- `sideload`: izin **var** → kendi kendine APK güncelleme gerektiren dağıtım; Play’e yüklenmez.

`android/app/build.gradle` içinde `sideload`, `initWith release` ile aynı imzalama/proguard ayarlarını alır. Mevcut `release` çıktı yolu değişmez (`android/app/build/outputs/bundle/release/app-release.aab`); sideload çıktısı `android/app/build/outputs/apk/sideload/app-sideload.apk` olur. Uygulama kodundaki `AppUpdater` eklentisi yerinde kaldı; Play sürümünde güncelleme Play Store üzerinden yapılmalı, sideload izni bu variantta beklenmelidir.

## 3. ZIP ile paylaşım

Dağıtılan içerik tamamen depoda üretilir; dış kaynak dosyası gerekmez. Yine de yerel geliştirme artefaktları `kullan/` altında tutuluyorsa `.gitignore` ile depo dışındadır; elle zip oluştururken bu klasör **kesinlikle dahil edilmemelidir**.

Güvenli yol, izlenen dosyalardan üretmektir:

```bash
git archive --format=zip --output=lingua-release.zip HEAD
```

`git archive` yalnızca git tarafından izlenen dosyaları alır; `kullan/`, `node_modules/`, `dist/` ve bayat `android/app/src/main/assets/public/` otomatik olarak dışarıda kalır. Kontrol:

```bash
# zip içinde kullan/ olmadığını doğrula (PowerShell)
tar -tf lingua-release.zip | Select-String '^kullan/'
```

Boş çıktı beklenir. Dağıtım için gereken `dist/` veya Capacitor asset kopyası ayrıca, yukarıdaki sıra ile üretilip ilgili artefakt olarak eklenmelidir; kaynak ZIP’e `kullan/` eklenmez.
