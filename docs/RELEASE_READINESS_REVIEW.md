# Sürüm hazırlık incelemesi — triage

Kaynak: kullanıcı tarafından yapıştırılan sürüm incelemesi bulguları. Temel triage depo üzerinde (`4f4d144`) yapıldı; aşağıdaki ✅ satırları **bu partideki yeni düzeltmeleri** de kapsar. Son doğrulama (P9): `node scripts/check_all.mjs` temiz (78 regresyon testi, `unverified: 0`, secret taramasında 0 bulgu). Güncel kapsam: 29.429 ham kelime / 22.345 kelime yolu, 145 grammar, 99 speaking, 27 okuma metni, 65 hata kaydı, 72 writing görevi, 72 listening öğesi, 24 Lingua teması, 36 can-do ifadesi; B7 satırındaki 28.573 sayısı ilk özgün içerik turuna aittir.

> P9 notu: Writing Studio ve Listening Lab mevcut **Öğren** sekmesinde; alt navigasyon değişmez (Ana Sayfa, Kelimelerim, Öğren, Çiftliğim, Ayarlar). Topic Map, mevcut grammar/speaking/reading/writing/listening konularının seviye bazlı toplu görünümüdür; yeni veri seti değildir. Seviye Yol Haritası, Konu Paketi ve Lingua temaları da Öğren sekmesindedir; temalar doğrulanabilir ders kimliklerine bağlanır. 388 kayıtta 1552/1552 hedef alanı dolu; 36 can-do ifadesi yalnızca yerel öz değerlendirmedir ve otomatik puan/belge üretmez. 583 P0 satırı manuel incelemede tutuluyor ve okunabilir raporu `data/p0-review-report.md`. Mevcut CEFR etiketleri ve ders/görev metinleri değişmedi; APK yeniden derlenmedi.

Durum etiketleri:

- ✅ **Depoda düzeltildi / mevcut** — kod veya yapılandırma değişikliği zaten var.
- 🟦 **Kullanıcı / hukuki karar bekliyor** — depoda “tamam” denemez; onay metin veya Play Console işlemi gerekir.
- 🟡 **Açık takip** — teknik olarak biliniyor ama henüz çözülmedi / CI’a bağlanmadı.
- ℹ️ **Doğrulama düzeltmesi** — inceleme metnindeki iddianın gerçek kodla uyuşmayan kısmı.

## Blocker

| # | Bulgu | Durum | Kanıt / not |
|---|---|---|---|
| B1 | Veri silme işlemi için açık onay ekranı | ✅ | `src/features/settings/DeleteAllModal.tsx` içinde checkbox zorunlu; `SettingsScreen.tsx` silme sonrası sheet’i kapatıyor. |
| B2 | Sosyal backend tabloları ve RLS | ✅ | `supabase/schema.sql`: `lingua_profiles`, `lingua_friendships`, `lingua_challenges`, `lingua_challenge_progress`, `lingua_activities`, `lingua_buddy_streaks`, `lingua_social_seen`; RLS politikaları ve `SECURITY DEFINER` yardımcıları mevcut. **Canlı DB doğrulaması henüz yok** (bkz. `supabase/tests/`). |
| B3 | Tam P0 CEFR inceleme kuyruğu dışa aktarımı | ✅ | `scripts/export_content_review_queue.mjs` salt okunur; `docs/CONTENT_REVIEW_PLAN.md` 583 satırlık tam kuyruğu ve karar akışını tarif ediyor. |
| B4 | Android `targetSdk 36` | ✅ | `android/variables.gradle` (`compileSdkVersion = 36`, `targetSdkVersion = 36`). |
| B5 | CI’da Android job | ✅ | `.github/workflows/ci.yml`: `npm ci` → web build → `npx cap sync android` → `:app:assembleDebug`; secret varsa `:app:bundleRelease`. |
| B6 | Resolve/persist yazımlarının ertelenmesi | ✅ | `src/core/deferredPersistStorage.ts` (`JSON.stringify` ve yazma erteleniyor), `src/core/store.ts` tarafından kullanılıyor. |
| B7 | İçerik lisansı / share-alike | ✅ | Tüm tanım/örnek/collocation metinleri `scripts/regenerate_original_vocab.mjs` ile özgün olarak yeniden yazıldı; manifest tek `lingua-original-v24` kuralı, 28.573 kayıt `internal`, `unverified: 0`. Atıf veya share-alike yükümlülüğü yok. |
| B8 | Yerel PDF listeleri için yeniden dağıtım izni | ✅ | Konu kalmadı: PDF kaynaklı içerik tamamen değiştirildi; dağıtımda üçüncü taraf metni veya bekleyen izin yok. |
| B9 | Yedek boyutunun 4 MB API sınırını aşması | ✅ | `src/core/backup.ts` `BACKUP_VERSION = 3`; `words` yalnızca kullanıcı kelimeleri, paket kelimeleri `sourcePackId` ile etiketli; ilerleme `wordProgress` kompakt tuple overlay’i ile geri yükleniyor; `partialize` paket gövdelerini diskte tutmuyor. `node scripts/measure_backup_size.mjs`: 41,38 MB → 2,81 MB (%93,2), 4 MB sınırı altında. v1/v2 geri yükleme korundu; kota hatasında `provider: 'none'` + görünür mesaj. |
| B10 | İçerik lisansı bildirimi / uygulama içi köken | ✅ | `NOTICE`, `docs/THIRD_PARTY_LICENSES.md`, `docs/CONTENT_PROVENANCE.md` ve Ayarlar → “Lisanslar ve atıflar” modalı TR/EN olarak özgün içerik beyanını gösteriyor; bekleyen izin veya üçüncü taraf atıf satırı yok. |

## P1

| # | Bulgu | Durum | Kanıt / not |
|---|---|---|---|
| P1-1 | Yaş kapısı ve sosyal özellikler için onay | 🟦 | Kullanıcı/hukuki karar: yaş sınırı, veli onayı ve sosyal veri işleme beyanı. Depoda “uygulandı” iddiası yok. |
| P1-2 | Play hedef kitle / içerik beyanı | 🟦 | Play Console ayarı; depo tarafında doğrulanabilir bir değişiklik değil. |
| P1-3 | Play variantında `REQUEST_INSTALL_PACKAGES` | ✅ | Bu partide ana manifest’ten kaldırıldı; yalnızca `android/app/src/sideload/AndroidManifest.xml` (sideload build type) içinde. Play AAB/APK yolu değişmedi. Ayrıntı: `docs/ANDROID_RELEASE_SYNC.md`. |
| P1-4 | Android asset kopyasının bayat kalması | ✅ / 🟡 | Yayın öncesi zorunlu sıra ve `kullan/` dışlayan `git archive` akışı `docs/ANDROID_RELEASE_SYNC.md` içinde kaydedildi; gerçek cihaz doğrulaması hâlâ kullanıcıda. |
| P1-5 | “Upstash Redis istemci paketinde” iddiası | ℹ️ | **Doğru değil.** `vite.config.ts` içinde `@upstash/redis` açıkça `build.rollupOptions.external` ile dışlanıyor ve “server-only (api/); never resolve it into a client chunk” notu var; istemci kaynaklarında import yok (`api/_lib/redis.ts`, `api/health.ts` yalnızca sunucu). `dist/**/*.js` taramasında Upstash kodu bulunmadı; görülen `upstash-redis` ifadeleri `src/core/cloudSync.ts` ve gizlilik metnindeki **kaynak etiketi/UI metni**. Gizli anahtarlar istemciye girmez. |
| P1-6 | “1.091 aynı başlık farklı POS grubu otomatik P0 yanlış alarmı” iddiası | ℹ️ | **Doğru değil.** CEFR karşılaştırması `scripts/analyze_curriculum_gaps.mjs` ve `scripts/export_content_review_queue.mjs` içinde normalize edilmiş **`headword|POS`** anahtarıyla yapılıyor (`data/curriculum-alignment-report.md`). Aynı başlık farklı POS iki ayrı geçerli girdi olabilir; bu gruplar otomatik P0 hatası sayılmaz. |
| P1-7 | Sosyal yazma güvenliği | ✅ / 🟡 | Bu partide: `lingua_challenge_progress` istemci yazımları RPC’ye taşındı (select/delete RLS); nötr `display_name`; alıcı başına 20 bekleyen istek; haftalık challenge yenileme; idempotent ödül; buddy/challenge yerel tarih ±1 gün doğrulaması; aktivite uzunluğu sınırı; arkadaş silme UI’ı; oturum bitiminde progress hook’u. **Açık kalan:** Reading Studio dakikaları `recordChallengeSession`’a bağlı değil; oturum kaydı word-progress açısından session ID bazında idempotent değil; mevcut DB’ler için migration uygulanmalı. |

## P2

| # | Bulgu | Durum | Kanıt / not |
|---|---|---|---|
| P2-1 | `audit_vocab_quality` `duplicate_word_pos` yanlış pozitifi | 🟡 | `scripts/audit_vocab_quality.mjs` yalnızca başlığa göre gruplayıp POS çeşitliliğini sorun olarak işaretliyor; `data/quality-audit.json` `duplicate_word` ve `duplicate_word_pos` için 1.091 değerini raporluyor. Denetim aracındaki bu false positive **açık**; içerik otomatik değiştirilmedi. |
| P2-2 | Canlı RLS testleri | 🟡 | `supabase/tests/social_rls.test.sql` pgTAP iskeleti ve `supabase/tests/README.md` eklendi; **CI’a bağlı değil**, yalnızca disposable local DB için. |
| P2-3 | Supabase migrasyon / ortam ayrımı | 🟡 | `docs/SUPABASE_MIGRATION_PLAN.md` plan/iskelet; henüz uygulanan migration veya otomatik smoke test yok. |

## Karar bekleyen maddeler için kabul kriterleri

- B7: CC BY-SA 4.0 share-alike yükümlülüğünün ürün dağıtımında nasıl karşılanacağı yazılı onayla netleşmeli.
- B8: Yerel PDF kaynaklarından üretilen girdiler için yeniden dağıtım izni belgelenmeli; izin gelmezse ilgili içerik planı ayrıca ele alınmalı.
- P1-1 / P1-2: Yaş kapısı, sosyal onay metni ve Play audiences beyanı kullanıcı tarafından onaylanmadan “release ready” sayılmaz.

Bu belge bir **rapordur**; yukarıdaki 🟦 maddeler için depoda yapılmış bir düzeltme iddia edilmez. ✅ maddeler bu partideki kod değişikliklerini de içerir; canlı DB, Android cihaz/Play ve 🟦 hukuki/ürün onayları ayrıca bekler.

P8 sonrası da açık kalanlar aynıdır: 583 P0 satırının manuel incelemesi, canlı Supabase projesi ve RLS/RPC doğrulaması, KVKK metnindeki yer tutucu iletişim bilgileri, yaş/veli onayı ve sosyal onay akışı, Play hedef kitle beyanı, Buddy Streak davranışı ve meydan okuma ödülünün kalıcılığı, isteğe bağlı P4 C2→C1 etiket güncellemesi, terfi eden kelimeler için öğretmen incelemesi, AI sağlayıcısının ticari koşulları ve yerel Android SDK/keystore.
