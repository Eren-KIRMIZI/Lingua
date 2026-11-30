# Lingua — uygulanabilir sprint backlog'u

> Sıra: **doğruluk → öğrenme kalitesi → performans → yayın**.  
> İlk sprintte yeni özellik yoktur. Sosyal öğrenme, güvenilirlik ve içerik doğrulaması tamamlandıktan sonra devreye girer.  
> Mevcut CEFR etiketleri otomatik değiştirilmez; grammar veri setine dokunulmaz; alt navigasyon değişmez.
>
> Not: aşağıdaki sayılar yazıldığı turun anlık görüntüsüdür. Güncel kapsam
> (P9): 29.429 ham kelime, 22.345 kelime yolu, 145 grammar, 99 speaking,
> 388 kayıtta 1552/1552 hedef alanı; ayrıntı: [`CURRICULUM_SPEC.md`](CURRICULUM_SPEC.md).
>
> P9 notu: Writing Studio (72 görev, seviye başına 12) ve Listening Lab
> (72 öğe, seviye başına 12) mevcut **Öğren** sekmesinde; alt navigasyon değişmez
> (Ana Sayfa, Kelimelerim, Öğren, Çiftliğim, Ayarlar). Topic Map, Seviye Yol
> Haritası, Konu Paketi ve 24 Lingua teması mevcut modüllerin seviye/başlık
> bazında toplu görünümleridir; yeni kelime veri seti değildir. 36 can-do ifadesi
> yalnızca yerel öz değerlendirme içindir, puan vermez. Okunabilir P0 inceleme
> raporu da eklendi. Birleşik kapı `node scripts/check_all.mjs` geçti
> (78 regresyon testi); APK güncellenmedi.

## Sprint 0 — Temel güvenilirlik (P0 · 1 sprint)

| # | İş | Tahmin | Dosya / modül | Kabul kriteri |
|---|---|---:|---|---|
| 0.1 | Tek doğrulama akışı: `tsc`, Vite build, dataset validator, içerik denetimi, testler | 0.5 gün | `package.json`, `scripts/check_all.mjs` | `npm run check` tek komutla hepsini çalıştırır; her adım çıktı ve hata kodu üretir |
| 0.2 | `running/run`, `stopped/stop`, `children/child`, aynı yazılan farklı POS, tap-to-translate regresyon testleri | 0.5 gün | `src/core/wordLookup.ts`, `tests/wordLookup.test.ts` | 5 senaryo için testler geçer; tokenizasyon noktalama işaretlerini korur |
| 0.3 | SRS planlama, tekrar listesi ve günlük ilerleme regresyon testleri | 0.5 gün | `src/core/srs.ts`, `src/core/selectors.ts`, `tests/srs.test.ts` | Rating 0–3, due/late/struggling ve recall hesabı sabit kalır |
| 0.4 | Vocab/grammar/speaking/reading/mistakes çapraz referans + boş alan denetimi | 0.5 gün | `scripts/validate_content_references.mjs` | Okuma odak kelimeleri çözümlenir; grammar ID'leri ve koleksiyon wordId'leri mevcut; boş alan yoksa rapor temiz |
| 0.5 | Paket yükleme hatalarının görünür olması; eksik parça varsa paket kurulmaması | 0.5 gün | `src/core/builtInPack.ts`, `tests/builtInPack.test.ts` | Index/shard hatasında kullanıcıya anlaşılır mesaj ve retry çıkar; kısmi paket `installedPacks` içine yazılmaz |
| 0.6 | Yedek alma / geri yükleme ve paket güncellemesinde veri kaybı testleri | 0.5 gün | `src/core/store.ts`, `tests/store.regression.test.ts` | v22→v23 geçişinde SRS/favoriler/koleksiyon eşlemesi korunur; replace/merge senaryolarında eski ilerleme yok olmaz |
| 0.7 | İçerik kaynak/lisans/üretim yöntemi manifesti ve doğrulanmamış içerik ayrımı | 0.5 gün | `data/provenance/`, `docs/CONTENT_PROVENANCE.md`, `scripts/validate_content_provenance.mjs` | 28.573 kelimenin tamamı bir kaynak kuralıyla eşleşir; doğrulanamayanlar `unverified` olarak raporlanır |

**Bitti sayılma ölçütü:** `npm run check` temiz; veri yükleme hatası sessizce 0 kelimeye dönüşmüyor; mevcut kullanıcı ilerlemesi korunuyor.

## Sprint 1 — İçerik kalitesi ve müfredat (P0 · 2 sprint)

| # | İş | Tahmin | Dosya / modül | Kabul kriteri |
|---|---|---:|---|---|
| 1.1 | CEFR dağılımı ve seviye doğruluğu raporu; C2 yoğunluğu gözden geçirmesi | 1 gün | `scripts/analyze_curriculum_gaps.mjs`, `data/curriculum-alignment-report.md` | A1–B2 yolu dengeli; otomatik etiket değişimi yok; rapor yenilenmiş |
| 1.2 | Provenance alanlarını üretim hattına bağlama; doğrulanamayan içerik için ayrı status | 1 gün | `docs/CONTENT_PROVENANCE.md`, validator | Her kayıt için kaynak/lisans/yöntem ya da açık `unverified` durumu var |
| 1.3 | Grammar/Speaking için öğrenme hedefi ve iletişim işlevi alanları | 2 gün | `public/datasets/grammar/*`, `public/datasets/speaking/*`, validator | Ders sayısı değil, hedef + işlev bazında eksikler raporlanır; mevcut grammar içeriği korunur |
| 1.4 | Reading referans temizliği ve eski etiket denetimi | 1 gün | `scripts/validate_content_references.mjs` | Tüm odak kelime/grammar referansları çözümlenir; bozuk etiket kalmaz |
| 1.5 | Placement sonucunu 3 soruluk örneklem olarak sunma; güven aralığı/not | 1 gün | `src/core/placement.ts`, `src/features/learning/PlacementScreen.tsx` | Sonuç "ön tahmin" olarak etiketlenir; kesin seviye iddiası kaldırılır |
| 1.6 | 583 P0 uyuşmazlığı için tam, salt-okunur inceleme kuyruğu ve triage planı | 0.5 gün | `scripts/export_content_review_queue.mjs`, `docs/CONTENT_REVIEW_PLAN.md`, `tests/contentReviewQueue.test.ts` | CSV 583 satır ve sabit başlık üretir; kaynak veri/etiketler değişmez; karar alanları manuel doldurulur |

**Sprint 1 uygulama notu:** Müfredat raporu (`scripts/analyze_curriculum_gaps.mjs`) ve hedef/işlev açığı raporu (`scripts/audit_learning_objectives.mjs`) `npm run check` içine bağlandı. C2 yoğunluğu (17.778 / 28.573) mevcut etiketlerden gelir; otomatik yeniden etiketleme yapılmaz, A1–B2 yolu (1.097 / 1.638 / 2.871 / 3.289) korunur. Grammar veri setine dokunulmaması nedeniyle hedef/işlev alanları yazılmadı; 78 ders için açık raporlanır ve uyarılar non-blocking kalır. Placement sonucu artık her seviye için 3 soruluk örneklem ve "ön tahmin" olarak açıkça işaretlidir. 1.6 için `npm run export:review-queue` 500 öğelik JSON liste sınırını aşan 583 P0 satırını salt-okunur CSV’ye çıkarır; `docs/CONTENT_REVIEW_PLAN.md` karar/delil/kabul kurallarını tanımlar, `tests/contentReviewQueue.test.ts` kuyruğu ve kaynak dosya hash’lerini korur.

## Sprint 2 — Öğrenme döngüsü (P1 · 2 sprint)

| # | İş | Tahmin | Dosya / modül | Kabul kriteri |
|---|---|---:|---|---|
| 2.1 | Oturum sonrası "ne öğrendim / neyi tekrar etmeliyim" özeti | 2 gün | `src/features/learning/SessionScreen.tsx`, `src/core/selectors.ts` | Özet gerçek oturum verisinden üretilir; SRS bozulmaz |
| 2.2 | Grammar/Reading ödüllerini doğru cevap ve öğrenme sonucuna bağlama | 1 gün | `src/core/store.ts`, ilgili ekranlar | Tamamlama tek başına ödül vermez; coin hareketi testlerle sabitlenir |
| 2.3 | Speaking modülünü doğru tanımla: TTS, gölgeleme, manuel tamamlama | 0.5 gün | `src/features/learning/SpeakingScreen.tsx`, localization | Otomatik telaffuz puanı/idiası yok; metin + ses birlikte sunulur |
| 2.4 | Yanlış cevaplardan kişisel tekrar listesi ve mini oturum | 1.5 gün | `src/features/learning/MistakesScreen.tsx`, `src/core/store.ts` | Hatalı kayıtlar tekrar listesine dönüşür; mevcut hata defteri korunur |
| 2.5 | SRS, günlük hedef, coin ve istatistiklerin aynı olaya tutarlı tepkisi | 1 gün | `tests/store.regression.test.ts` | Tek review olayında 4 sistem tutarlı güncellenir |

**Sprint 2 uygulama notu:** Grammar/Reading ders ödülü artık quiz doğruluğuna bağlı (`≥%70` ve en az bir soru); yalnızca tamamlama veya Speaking’de manuel tamamlama jeton vermez. Oturum sonucu kaydedilen `correctWordIds`/`reviewWordIds` alanlarından "öğrendiklerin / tekrar etmelilerin" listeleri üretilir; SRS bu özet tarafından değiştirilmez. Yanlış cevaplar hata defterine ve kişisel tekrar listesine eklenir; hata defterinden mini oturum başlatılabilir. Eski oturum kayıtlarında word ID alanı yoksa özet boş döner, hata verilmez.

## Sprint 3 — Mobil performans ve çiftlik (P1 · 2 sprint)

| # | İş | Tahmin | Dosya / modül | Kabul kriteri |
|---|---|---:|---|---|
| 3.1 | C2 verisi açılış süresi, bellek ve arama ölçümü | 1.5 gün | `scripts/`, `src/core/builtInPack.ts` | Ölçüm raporu var; gerekirse seviyeye göre parçalı yükleme |
| 3.2 | Çiftlik açılış/FPS/bellek/düşük güç ölçümü | 2 gün | `src/features/farm/`, `android/` | Gerçek cihaz sonuçları kayıtlı; eşikler belirli |
| 3.3 | `reduceMotion`, WebGL context kaybı ve sahne temizliği | 1.5 gün | `src/features/farm/LinguaFarm3D.tsx` | Animasyonlar kapanır; context kaybında geri dönüş çalışır |
| 3.4 | GLB model/çarpışma/yerleşim sınırları | 2 gün | `farm3dModels.ts`, `farmModelRegistry.ts` | Ölçümden sonra, ayrı ve geri alınabilir değişiklik |

**Sprint 3 uygulama notu:** 3.1 için `scripts/benchmark_vocab_load.mjs` eklendi (`npm run bench:vocab`); salt okunur ölçüm çalışma zamanı `wordLookup.ts` kodunu doğrudan bundle eder ve `data/performance-report.*` üretir. Referans çalıştırmada C2 parse yükü belirgin (226/343 ms) olsa da lookup 0,64 µs ve tüm bütçeler içinde; parçalı yükleme şu an gerekmiyor. 3.3’te `settings.reduceMotion` 3D render loop’una bağlandı: zaman sabitlenir, hayvanlar başlangıç noktasına döner, context kaybında WebGL işi atlanır; DEV `window.__linguaFarmStats()` artık FPS/reduceMotion/context bilgisi verir. 3.2 gerçek cihaz ölçümleri ve eşik protokolü `docs/PERFORMANCE_MEASUREMENT.md` içinde; cihaz sonuçları bekleniyor. Tarayıcı smoke testinde canvas, `reduceMotion` açık/kapalı geçişi, context kaybı kurtarma ve DEV stats doğrulandı; konsol hatası yok. Headless ölçümde 211 draw call rehber eşiğin üzerinde olduğu için 3.4’ün ilk, ayrı ve geri alınabilir adımı uygulandı: statik outline’lar ve statik gölge casters model başına tek geometry’ye birleştirildi. İkinci küçük adımda hareketli gölge veren parçalar da kendi animasyon kökü altında tek layer-1 proxy’de toplandı; hareketli outline’lar korundu. Aynı ölçümde çağrılar 211 → 151 → 136’ya indi, fakat 60’lık rehber eşik hâlâ aşılıyor; bir sonraki adım gerçek cihaz sonucuna göre değerlendirilecek.

## Sprint 4 — Sosyal öğrenme (P1 · 2 sprint)

> Alt navigasyon **değişmez**: Ana Sayfa, Kelimelerim, Öğren, Çiftliğim, Ayarlar.  
> Giriş noktası Ana Sayfa sağ üstteki compact arkadaşlar ikonudur; Ana Sayfa'da yalnızca küçük Buddy Streak önizlemesi bulunur.

| # | İş | Tahmin | Dosya / modül | Kabul kriteri |
|---|---|---:|---|---|
| 4.1 | Route + Ana Sayfa header ikonu + subtle indicator | 0.5 gün | `src/app/navigation.ts`, `src/app/App.tsx`, `src/features/home/HomeScreen.tsx` | Nav sekmesi eklenmez; ikon Arkadaşlar ekranını açar; indicator pending/activity için çalışır |
| 4.2 | Arkadaşlar ekranı: Buddy Streak önce, ardından arkadaşlar/meydan okumalar/aktivite | 1.5 gün | `src/features/social/FriendsScreen.tsx`, `src/theme/styles/social.css` | İlk odak Buddy Streak; mobilde taşma yok; boş durumlar tamam |
| 4.3 | Friend Profile, Add Friend, Farm Visit akışları | 1.5 gün | `src/features/social/` | Profil/istek/çiftlik gezintisi çalışır; özel bilgi gösterilmez |
| 4.4 | Mock/production ayrımı ve Supabase hazırlığı | 0.5 gün | `src/features/social/socialRepository.ts`, `mockSocialData.ts` | Production verisi mock içinde değil; API key/secret yok; arayüz temiz |
| 4.5 | Animasyon, `reduceMotion`, responsive ve güvenlik alanları | 1 gün | `social.css`, `app.css` | Kısa animasyonlar; 44px+ dokunma hedefi; safe-area; dark palette uyumu |

## Sprint 5 — Yayın hazırlığı (P0 · beta öncesi)

| # | İş | Tahmin | Dosya / modül | Kabul kriteri |
|---|---|---:|---|---|
| 5.1 | CI: `tsc`, build, veri doğrulama, testler | 1 gün | `.github/workflows/ci.yml`, `package.json` | Her PR'da `npm run check` çalışır |
| 5.2 | Android release imzalama, sürüm ve güncelleme/geri dönüş | 2 gün | `android/`, `capacitor.config.ts` | İmzalı APK/AAB; sürüm artırımı ve rollback notu var |
| 5.3 | `.env.example`, kurulum/yayın dokümanları, secret taraması | 0.5 gün | `.env.example`, `README.md`, `docs/` | Repoda secret yok; kurulum adımları doğru |
| 5.4 | KVKK/gizlilik, veri silme ve dışa aktarma akışı | 1 gün | `src/features/settings/`, `docs/` | Silme ve export akışı uçtan uca test edilir |
| 5.5 | Kapalı beta ve geri bildirim döngüsü | 1 gün | beta notları | Çökme/veri kaybı/öğrenme akışı sorunları öncelikli kapanır |

**Sprint 5 uygulama notu:** 5.1 için `.github/workflows/ci.yml` her push/PR’da `npm run check` çalıştırır; akış secret taramasını da içerir. 5.3 için `.env.example` ve README zaten vardı; `scripts/scan_secrets.mjs` git-tracked dosyaları tarar, bulguda hata kodu verir ve `data/secret-scan-report.json` üretir (mevcut taramada 0 bulgu). 5.4 için `resetAll` artık tüm kullanıcı verisi dilimlerini siler; `deleteAllCloudData()` bekleyen kuyruğu, Supabase Storage/DB yedeğini ve oturumu temizler, başarısızlık kullanıcıya açıkça bildirilir. 5.2 için `docs/ANDROID_SIGNING_CHECKLIST.md` eklendi; `android/app/build.gradle` release yapısını `signingConfigs.release` kullanacak şekilde bağladı ve eksik keystore değerlerinde yalnızca release görevlerini fail-fast ediyor. Gerçek keystore + cihaz bekleniyor. 5.5 için `docs/BETA_FEEDBACK_TEMPLATE.md` hazır: katılımcı kodu, sürüm/cihaz kimliği, P0–P3 öncelikleri, doğruluk/sosyal/çiftlik/veri-silme kontrol akışları ve 7 günlük döngü tanımlı; katılımcı listesi ve build bağlantısı bekleniyor. Push yapılmadı.

## Sprint 6 — kritik audit zinciri (P0/P1 · beta öncesi)

| # | İş | Durum | Kabul kriteri |
|---|
|---|---|---|---|
| 6.1 | `lingua_user_backups` RLS delete politikası + satır doğrulaması | Yapıldı | `schema.sql` delete politikası var; `deleteUserBackup` silsonrası `select` ile satırın yokluğunu doğruluyor |
| 6.2 | `DELETE /api/backup` + Redis/Storage temizliği | Yapıldı | User-scoped anon JWT ile RLS uygulanıyor; DB/Storage/Redis aynası ve `lingua:fallback:pending` temizleniyor; doğrulama başarısızsa 503 |
| 6.3 | `deleteAllCloudData` 405’i sessiz geçmesin | Yapıldı | 405 ve diğer non-2xx durumları kararlı hata kodu olarak UI’ya taşınıyor; 404 yalnızca serverless route’u olmayan Capacitor derlemesi için kabul ediliyor |
| 6.4 | Yedek `version: 2` + eksik alanlar | Yapıldı | `mistakes`, `completedLessonIds`, `installedPacks` eklendi; v1 geriye uyumlu; import şema doğrulaması var |
| 6.5 | API sertleştirmesi (ilk tur) | Yapıldı | 4 MB gövde limiti, JSON try/catch, backup şeması doğrulaması, service role yerine kullanıcı JWT’si |
| 6.6 | Yerel gün anahtarı, persist `version`/`migrate`, görünür kayıt hatası, ErrorBoundary | Yapıldı | `localDateKey` TZ testleri; persist v1 migrasyonu; IDB/localStorage yazma hatası banner; lokal hata günlüğü + kurtarma exportu |
| 6.7 | Bildirim noktası okundu state’i + 320–360px header | Yapıldı | `unreadCount`; Arkadaşlar açılınca `markSeen`; ikonlar 44px+, streak kompakt |
| 6.8 | targetSdk 36 + uyumlu AGP/Gradle, CI Android job | Yapıldı (yapılandırma) | AGP 8.13 + Gradle 8.13, compile/target 36, CI her build’de debug APK; imzalı AAB secret’lara bağlı. Gerçek cihaz/Play doğrulaması bekliyor |
| 6.8b | API rate limit, CSP/güvenlik başlıkları, PKCE, KVKK metni, import undo | Yapıldı | Redis + fallback rate limit (429 + Retry-After), `vercel.json` CSP, Supabase PKCE, `docs/PRIVACY_KVKK.md` taslağı + uygulama içi özet, tek kullanımlık import snapshot/undo |
| 6.9 | Persist yazım maliyeti → serileştirme ertelemesi | Yapıldı | `deferredPersistStorage` 250 ms’lik pencerede tek yazı; pagehide/visibilitychange flush; `getItem` önce flush, `removeItem` bekleyen yazıyı iptal eder; disk biçimi korundu. Sprint 8’de `words` yalnızca kullanıcı kelimelerine indirildi, paket ilerlemesi `wordProgress` overlay’ine taşındı (bkz. 8.1) |
| 6.10 | Gerçek sosyal backend ve yazma işlemleri | Yapıldı (Sprint 7) | RLS’li sosyal tablolar, yazma RPC’leri ve repository adaptörü eklendi; offline mock önizlemesi korundu |
| 6.11 | Silme öncesi açık rıza uyarı ekranı | Yapıldı | `DeleteAllModal` ilerleme sıfırlamasını ve kapsamı açıkça bildirir; onay kutusu işaretlenmeden Sil düğmesi devre dışıdır; TR/EN metinler ve kapı testi var |

**Doğrulama:** Sprint 6 sonunda `node scripts/check_all.mjs` temizdi; 61 test geçiyordu. Testler silme zincirini (405/401 + sosyal satırlar), yedek v1/v2 + undo, rate limit pencereleri, yerel gece yarısı sınırını, bildirim okundu durumunu, persist debounce/flush/iptal akışını, sosyal mapper/SQL korumalarını, P0 içerik inceleme kuyruğunun salt-okunurluğunu ve silme öncesi açık rıza kapısını kapsıyordu. Android API 36 yapılandırması yerel doğrulanamadı (JAVA_HOME/SDK yok); CI job ilk push sonrası doğrulayacak. Güncel doğrulama Sprint 8 notunda.

## Sprint 7 — sosyal backend (kod tamamlandı, canlı DB bekliyor)

| # | İş | Durum | Kabul kriteri |
|---|---|---|---|
| 7.1 | Sosyal tablolar + RLS | Kod tamam | `lingua_profiles`, `lingua_friendships`, `lingua_challenges`, `lingua_challenge_progress`, `lingua_activities`, `lingua_buddy_streaks`, `lingua_social_seen`; okuma kabul edilmiş arkadaşlarla sınırlı |
| 7.2 | Buddy → Arkadaşlar → Meydan okuma → Akış → Profil → Davet → Çiftlik veri yolu | Kod tamam | `supabaseSocialRepository` tüm ekranları tek arayüzden besliyor; yapılandırma/oturum yoksa boş snapshot, mock adaptör açıkça önizleme olarak kalıyor |
| 7.3 | Yazma işlemleri + davet spam koruması | Kod tamam | İstek gönder/kabul-ret, meydan okumaya katıl, günlük buddy tamamla; SQL tetikleyicisi doğrudan insert/update’da da saatte 10 istek sınırını ve sahiplik kontrolünü zorunlu kılıyor |
| 7.4 | Silme zinciri | Kod tamam | `deleteAllCloudData` sosyal satırları da silip doğruluyor; arkadaşlık silme tetikleyicisi karşı tarafın buddy kaydını temizliyor; hata kodu UI’da görünür |
| 7.5 | Canlı Supabase uygulaması | Bekliyor | `supabase/schema.sql` gerçek projede çalıştırılıp anon JWT + iki test kullanıcısıyla RLS/RPC akışları doğrulanmalı; yerel ortamda DB yok |

## Sprint 8 — yayın öncesi sağlamlaştırma (bu partide)

| # | İş | Durum | Kabul kriteri |
|---|---|---|---|
| 8.1 | Yedek boyutu v3 | Kod tamam | `BACKUP_VERSION = 3`; `words` yalnızca kullanıcı kelimeleri, paket kelimeleri `sourcePackId` ile etiketli; ilerleme `wordProgress` kompakt tuple overlay’i; v1/v2 geri yükleme uyumlu; `partialize` paket gövdelerini yazmıyor; ölçüm 41,38 MB → 2,81 MB (%93,2) ve 4 MB API sınırı altında; kota hatası `provider: 'none'` + görünür mesaj |
| 8.2 | Sosyal yazma güvenliği | Kod tamam | Challenge progress yalnızca RPC ile yazılıyor (select/delete RLS); nötr `display_name`; alıcı başına 20 bekleyen istek; haftalık challenge yenileme; idempotent ödül; buddy/challenge yerel tarih ±1 gün doğrulaması; aktivite uzunluğu sınırı; arkadaş silme UI’ı; oturum bitiminde progress hook’u |
| 8.3 | Özgün içerik dönüşümü | Kod tamam | `scripts/regenerate_original_vocab.mjs` 28.573 girdinin tanım/örnek/collocation alanlarını özgün metinle yeniden yazdı; kaynak etiketleri temizlendi; manifest tek `lingua-original-v24` kuralı, `unverified: 0`; `NOTICE`, lisans/köken dokümanları ve Ayarlar → “Lisanslar ve atıflar” TR/EN metinleri özgün içerik beyanını gösteriyor; bekleyen izin/atıf yok |
| 8.4 | Android / RLS / rapor iskeleti | Kod tamam | `REQUEST_INSTALL_PACKAGES` yalnızca sideload manifest/build type’ında; `docs/ANDROID_RELEASE_SYNC.md`, `docs/SUPABASE_MIGRATION_PLAN.md`, `docs/RELEASE_READINESS_REVIEW.md`; `supabase/tests/social_rls.test.sql` iskelet; `vite.config.ts` Upstash external. Gerçek DB/CI/canlı cihaz/Play doğrulaması bekliyor |
| 8.5 | Müfredat spesifikasyonu | Kod tamam | `docs/CURRICULUM_SPEC.md` onaylı; 6 `col-en-path-*` koleksiyonu A1 1.097 / A2 1.638 / B1 2.871 / B2 3.289 / C1 5.200 / C2 7.500, C2/C1 = 1,44; 3.300 C2 `r4` kelimesi C1 yoluna alındı, 6.978'i arşivde; CEFR etiketi değişmedi; 78 grammar/speaking dersinde 312/312 hedef alanı dolu ve ders ekranında görünür; `data/curriculum-path-review.csv` + `data/curriculum-validation.json`; 4 yeni test |

**Doğrulama:** `node scripts/check_all.mjs` temiz; **73/73 test** geçti (TypeScript, production build, 6 veri doğrulayıcı, secret scan, regression). Yeni testler v3 yedek şemasını/kompakt boyutu/v1-v2 uyumluluğunu/undo’yu, kota hatasını, sideload/sosyal SQL korumalarını ve silme rıza kapısını kapsıyor. `node scripts/measure_backup_size.mjs` salt-okunur ölçümü yukarıdaki değerleri üretiyor. Canlı Supabase + Android cihaz/Play doğrulaması ve 🟦 hukuki/ürün kararları hâlâ açık. Müfredat değişiklikleri bu turda commit/push edildi.

## Notlar

- YDS/YÖKDİL ana CEFR rotasına karıştırılmaz; temel sağlamlaştıktan sonra ayrı akademik kelime/okuma rotası olarak ele alınır.
- Dinamik yazı boyutu, ekran okuyucu, renk körlüğü, altyazı/metin desteği ve çevrimdışı deneyim Sprint 2–4 içinde küçük iyileştirmeler olarak takip edilir; ana öğrenme akışını bozan büyük refactor yapılmaz.
- Commit'ler yerel yapılır; push yalnızca açıkça istendiğinde.
