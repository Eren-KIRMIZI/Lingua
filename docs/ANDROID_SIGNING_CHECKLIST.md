# Android imzalama kontrol listesi (Sprint 5.2)

Bu dosya, imzalı APK/AAB üretimi için gerekenleri ve mevcut depodaki tam noktaları özetler. Sırada **cihaz/keystore bilgisi** bekleniyor; sırada gizli anahtar yok, aşağıdaki dosyalara da yazılmamalı.

## Mevcut durum (doğrulandı)

- `applicationId` / `namespace`: `com.lingua.app` (`capacitor.config.ts`, `android/app/build.gradle`)
- `versionCode 5`, `versionName "1.1.1"`
- `minSdk 23`, `compileSdk 36`, `targetSdk 36` (`android/variables.gradle`) — Play’in API 36 zorunluluğu için.
- AGP `8.13.0` + Gradle `8.13` uyumlu çifti kullanılıyor (`android/build.gradle`, wrapper). AGP 8.7 yalnızca API 35’i destekler, Gradle 9 ile de uyumlu değildir.
- `androidResources.ignoreAssetsPattern` modern AGP söz dizimi kullanılıyor (`aaptOptions` kaldırıldı).
- Release artık `signingConfigs.release` kullanıyor (`android/app/build.gradle`); değerler yoksa release görevi açık hata veriyor, debug anahtarına düşülmüyor.
- `.gitignore` `*.jks`, `*.keystore`, `android/local.properties` zaten hariç tutuyor.
- `android/gradle.properties` içinde makineye özel `org.gradle.java.home` kaldırıldı; JDK 21 (Capacitor 7, `android/app/capacitor.build.gradle` source/target 21) CI’da `actions/setup-java`, yerelde `~/.gradle/gradle.properties` veya `android/local.properties` ile seçilir.

## 1. Anahtar hazırlığı (kullanıcıdan gelecek)

1. Upload keystore’u oluştur (Play App Signing kullanılacaksa ayrı upload anahtarı önerilir):

   ```bash
   keytool -genkeypair -v -storetype PKCS12 \
     -keystore lingua-upload.jks \
     -alias lingua-upload \
     -keyalg RSA -keysize 2048 -validity 10000
   ```

2. Kayıt altına alınacak değerler: keystore dosyası, store şifresi, alias, key şifresi, sertifika SHA-256 parmak izi.
3. Keystore’u depoya koymayın; yerelde `android/` dışında veya `*.jks` ile gitignore altında tutun.

## 2. Yerel Gradle yapılandırması

`android/local.properties` (gitignore altında, örnek):

```properties
LINGUA_KEYSTORE_FILE=/mutlak/yol/lingua-upload.jks
LINGUA_KEYSTORE_PASSWORD=...
LINGUA_KEY_ALIAS=lingua-upload
LINGUA_KEY_PASSWORD=...
```

`android/app/build.gradle` içinde bu yapı **zaten uygulandı**: ortam değişkeni veya `local.properties` değeri okunur, `buildTypes.release` `signingConfigs.release` kullanır. Eksik değerler `gradle.taskGraph.whenReady` içinde yakalanır ve yalnızca release/assemble/bundle/sign görevi istenirse `GradleException` fırlatılır; debug derlemesi etkilenmez.

```groovy
def envOrProp = { String key -> System.getenv(key) ?: project.findProperty(key)?.toString() }

// android { ... }
signingConfigs {
    release {
        def keystorePath = envOrProp('LINGUA_KEYSTORE_FILE')
        if (keystorePath) storeFile file(keystorePath)
        storePassword envOrProp('LINGUA_KEYSTORE_PASSWORD')
        keyAlias envOrProp('LINGUA_KEY_ALIAS')
        keyPassword envOrProp('LINGUA_KEY_PASSWORD')
    }
}
buildTypes {
    release {
        signingConfig signingConfigs.release
        minifyEnabled false
        proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
    }
}
```

Dosya yolu `file(...)` için mutlak yol veya `android/app`’e göreli yol olmalı. Şifreler depoda değil, yalnızca env/`local.properties`/CI secret içinde tutulmalı.

## 3. Derleme ve doğrulama

```bash
npm run build
npx cap sync android
cd android
./gradlew :app:assembleRelease      # APK
./gradlew :app:bundleRelease        # AAB (Play için tercih edilen)
```

Çıktılar: `android/app/build/outputs/apk/release/app-release.apk`, `android/app/build/outputs/bundle/release/app-release.aab`.

Sertifika kontrolü:

```bash
keytool -list -v -keystore lingua-upload.jks -alias lingua-upload
apksigner verify --print-certs app-release.apk
jarsigner -verify -verbose -certs app-release.aab
```

Cihaz smoke testi (`adb install -r ...` sonrası): ana sayfa → çiftlik 3D canvas, `reduceMotion` açık/kapalı, context kaybı kurtarma, veri silme akışı, bildirim/widget. Konsol hatası olmamalı.

## 4. CI’da imzalama (opsiyonel, credential gelince)

GitHub Secrets: `LINGUA_KEYSTORE_BASE64`, `LINGUA_KEYSTORE_PASSWORD`, `LINGUA_KEY_ALIAS`, `LINGUA_KEY_PASSWORD`.

`.github/workflows/ci.yml` içindeki `android` job’ı her PR/push’ta web build + `cap sync` + imzasız `:app:assembleDebug` çalıştırır. Dört secret da (keystore için en az `LINGUA_KEYSTORE_BASE64`) tanımlıysa keystore `$RUNNER_TEMP` içine decode edilir, `:app:bundleRelease` imzalı AAB üretir, artifact yüklenir ve keystore job sonunda silinir. Secret yoksa release adımları atlanır; debug derlemesi etkilenmez. Secret’ları loglamayın; `npm run scan:secrets` zaten tracked dosyaları tarar, yine de base64 içeriği depoya yazılmamalı.

## 5. Yayın öncesi son kontroller

- `versionCode` her yeni build’de artırılmalı; `versionName` kullanıcıya görünen sürüm.
- Play Console’da App Signing etkinleştirilmeli; upload sertifikası kaydedilmeli.
- `google-services.json` yoksa Firebase/push devre dışı kalır; bu bilinçli bir tercih ise not edilmeli.
- `npm run check` temiz olmalı; imzalama değişikliği TypeScript/testleri etkilemiyor olsa da gate tekrar çalıştırılmalı.
- Commit yerel kalır; push yalnızca açık istekle yapılır.
