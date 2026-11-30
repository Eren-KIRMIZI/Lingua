# Lingua

A1–C2 seviyelerini kapsayan Türkçe arayüzlü İngilizce öğrenme uygulaması. Kelime, dilbilgisi, konuşma, okuma stüdyosu, yazma stüdyosu, dinleme laboratuvarı, konu haritası, seviye belirleme testi, istatistikler ve 3D çiftlik modüllerini içerir.

## Geliştirme

```bash
npm install
npm run dev
```

Üretim derlemesi ve önizleme:

```bash
npm run build
npm run preview
```

PowerShell’de `npm.ps1` çalıştırma politikası engelleniyorsa doğrudan Node komutları kullanılabilir:

```bash
node node_modules/typescript/bin/tsc -b
node node_modules/vite/bin/vite.js build
```

## Ortam değişkenleri

`.env.example` dosyasını `.env.local` olarak kopyalayıp değerleri doldurun.

- `VITE_` ile başlayan değerler istemciye dahil olur; yalnızca herkese açık Supabase anahtarı gibi güvenli değerler kullanın.
- `SUPABASE_SERVICE_ROLE_KEY`, `UPSTASH_REDIS_REST_TOKEN` ve `PING_SECRET` gibi sunucu sırlarını asla `VITE_` ile prefixlemeyin ve depoya eklemeyin. `/api/backup` artık `SUPABASE_ANON_KEY` + kullanıcı JWT’siyle RLS kapsamında çalışır; service role yalnızca eski keep-alive işleri için gerekebilir.
- `.env`, `.env.*` ve özel anahtar dosyaları `.gitignore` tarafından hariç tutulur.

## Veri setleri

Yedi bağımsız A1–C2 veri yolu bulunur: `vocab`, `grammar`, `speaking`, `reading`, `mistakes`, `writing`, `listening`. Topic Map, grammar/speaking/reading/writing/listening konularını seviye bazında toplayan bir toplu görünümdür; ayrı bir veri seti değildir. Seviye Yol Haritası ve Konu Paketi ekranları bu modüllere seviye/konu bazında gezinme sağlar. Yazma parçalarında `tasks`, dinleme parçalarında `items` dizisi kullanılır; indeks kimlikleri `lingua-writing` ve `lingua-listening`'tir. Yeni modüller mevcut **Öğren** sekmesinde yer alır; alt navigasyon değişmez (Ana Sayfa, Kelimelerim, Öğren, Çiftliğim, Ayarlar). Şemayı doğrulamak için:

```bash
node scripts/build_and_validate_dataset.mjs
```

Kelime içeriği kalitesini (tanım, anlam, örnek, IPA, collocation, yineleme) denetlemek için:

```bash
node scripts/audit_vocab_quality.mjs
```

Rapor `data/quality-audit.json` dosyasına yazılır; şema doğrulamasından bağımsız, üretim zamanında kullanılan bir içerik kontrolüdür.

Müfredat referans dosyaları `data/reference/` altında, kaynak attribution bilgisi `docs/CURRICULUM_ATTRIBUTION.md` içindedir. 583 P0 seviye uyuşmazlığının tamamını (JSON’daki 500 öğelik liste sınırını aşarak) manuel incelemeye çıkaran salt-okunur CSV için:

```bash
npm run export:review-queue -- --out reviews/p0-cefr-queue.csv
```

Karar seçenekleri, delil gereksinimleri ve kabul kriterleri `docs/CONTENT_REVIEW_PLAN.md` içindedir; hiçbir CEFR etiketi otomatik değiştirilmez.

## Mobil (Capacitor / Android)

Android kaynak dosyaları depoda tutulur; `dist`, `node_modules`, `local.properties`, keystore dosyaları ve `android/app/src/main/assets/public/` gibi üretilmiş veya yerel dosyalar commit edilmez. Android derlemesinden önce web varlıkları üretim derlemesinden kopyalanır.

## Tek doğrulama akışı

```bash
npm run check
```

Tek komut TypeScript derlemesi, veri üreticileri, şema/referans/provenance denetimi, themes/cando doğrulaması, müfredat denetimi, secret taraması, regresyon testleri ve üretilmiş dosyaların HEAD ile senkron kontrolünü çalıştırır. Production build tüm veri üreticilerinden **sonra** çalışır. Müfredat boşlukları, P0 inceleme kuyruğu, hedef-işlev denetimi ve kelime kalitesi raporları ayrı bir **report-only (bloklamayan)** bölümde çalışır; bunlardan biri hata verirse kapı yine geçer ve uyarı basılır. Yerel içerik düzenlemesi sırasında üretilmiş dosyalar kasıtlı olarak commit edilmemişse `LINGUA_ALLOW_DIRTY_GENERATED=1` senkron kontrolünü atlar; CI’da bu bayrak asla ayarlanmaz. Aynı akış GitHub Actions’ta her push ve PR’da çalışır (`.github/workflows/ci.yml`). Ayrı `android` job’ı her build’de API 36 için imzasız debug APK üretir; imzalama secret’ları tanımlıysa imzalı AAB de üretip artifact olarak yükler (bkz. `docs/ANDROID_SIGNING_CHECKLIST.md`). PowerShell’de npm engelleniyorsa:

```bash
node scripts/check_all.mjs
```

Performans ölçümü (salt okunur, rapor üretir):

```bash
node --expose-gc scripts/benchmark_vocab_load.mjs
# veya: npm run bench:vocab
```

Ölçüm protokolü, eşikler ve gerçek cihaz sonuçları için `docs/PERFORMANCE_MEASUREMENT.md` dosyasına bakın.

## Gizlilik ve veri yönetimi

- Uygulama çevrimdışı çalışır; veriler cihazda tutulur. Supabase yalnızca `.env.local` içinde public anon anahtarlarla yapılandırıldığında bulut yedekleme açılır.
- **Ayarlar → Veri** bölümünden JSON yedek dışa aktarılabilir, JSON yedek birleştirme/değiştirme ile içe aktarılabilir ve kelime listesi CSV olarak indirilebilir.
- JSON yedek `version: 2` üretir; hata defteri, tamamlanan dersler ve yüklü paketleri de içerir. `version: 1` yedekler geriye uyumlu olarak okunur. İçe aktarmadan sonra **Son içe aktarmayı geri al** seçeneği önceki durumu geri yükler.
- KVKK aydınlatma metni taslağı `docs/PRIVACY_KVKK.md` içindedir ve Ayarlar ekranında kısa özeti gösterilir; yayın öncesi hukuki onay ve iletişim bilgileri eklenmelidir.
- `/api/backup` IP, kullanıcı ve silme işlemleri için ayrı sabit-pencere rate limit uygular (Redis, yoksa süreç içi fallback). Web dağıtımında `vercel.json` CSP ve güvenlik başlıklarını tanımlar.
- Yerel kayıtlar 250 ms’lik pencerede birleştirilir; `pagehide`/sekme gizlenince bekleyen yazı hemen tamamlanır. Disk biçimi değişmediği için eski yedekler okunmaya devam eder (ölçüm: `docs/PERFORMANCE_MEASUREMENT.md`).
- **Tüm verileri sil** işlemi önce ilerlemenizin sıfırlanacağını açıkça bildiren bir uyarı ekranı açar; kendi rızanızla onay kutusunu işaretlemeden silme düğmesi etkinleşmez. Onaydan sonra yerel veriler (kelime, koleksiyon, günlük, oturum, hata defteri, ders ilerlemesi, çiftlik, widget/settings) sıfırlanır; bekleyen bulut kuyruğu temizlenir ve hesap bağlıysa Supabase satırı, Storage dosyası ve Redis aynası silinir. DELETE yanıtı doğrulanır; `405` dahil her başarısızlık kullanıcıya gösterilir. `supabase/schema.sql` içindeki delete politikası olmadan satır sessizce silinmez.
- Depoda secret bulunup bulunmadığı `npm run scan:secrets` ile denetlenir; rapor `data/secret-scan-report.json` içindedir. Tarama `data/` ve `public/datasets/` dosyalarını da kapsar; `.env.example` artık atlanmaz ve her atamanın boş olması zorunludur.

## Sosyal öğrenme önizlemesi

Ana Sayfa sağ üstteki compact arkadaşlar ikonu Arkadaşlar ekranını açar; alt navigasyon değişmez. Buddy Streak, arkadaşlar, haftalık meydan okumalar, aktivite akışı, arkadaş profili ve çiftlik ziyareti akışları `socialRepository.ts` üzerinden okunur. Supabase yapılandırılmış ve kullanıcı giriş yapmışsa gerçek veri kullanılır; aksi hâlde `mockSocialData` açıkça “önizleme” olarak işaretlenir. `repo.isMock` olduğunda Ana Sayfa buddy kartı, Arkadaşlar, Arkadaş Ekle, Arkadaş Profili ve Arkadaş Çiftliği dâhil **beş yüzeyin tamamı** aynı `PreviewBadge` bileşeniyle rozet gösterir; gerçek repoda rozet render edilmez. Bildirim noktası `unreadCount` kullanır; Arkadaşlar ekranı açıldığında okundu olarak işaretlenir.

Sosyal veriler `supabase/schema.sql` içindeki RLS’li tabloları kullanır. İstek gönder/kabul et, meydan okumaya katıl ve günlük buddy tamamla yazma işlemleri repository üzerinden çağrılır; davet kodu araması ve spam sınırı (saatte en fazla 10 istek) veritabanı tarafında zorunlu kılınır. **Tüm verileri sil** sosyal satırları da temizler ve silmeyi doğrular. SQL’i canlı Supabase projesinde uygulamak ve RLS/RPC’leri gerçek oturumla sınamak yayın öncesi adımdır. API key/secret depoya eklenmez; istemci yalnızca public anon anahtar + kullanıcı JWT’si kullanır.

## İçerik durumu

`data/curriculum-alignment-report.md`, `data/learning-objectives-report.md`, `data/p0-review-report.md`, `data/p9-validation-report.json` ve `data/provenance-report.json` güncel otomatik raporlardır. Birleşik kapı `node scripts/check_all.mjs` geçti: provenance `unverified: 0`, secret taramasında 0 bulgu, themes/cando doğrulamasında 0 hata, **81 regresyon testi** (TR/EN anahtar eşitliği ve `removeSample()` oturum koruması dâhil). 388 kayıtta (145 grammar + 99 speaking + 72 writing + 72 listening) 1552/1552 hedef alanı dolu, 0 eksik. Tema bağlantıları 165/165 çözülüyor; 14 reading bağlantısının hedef metni artık dolu. P9 ayrıca 24 Lingua editörel teması (seviye başına 4; mevcut derslere bağlı) ve 36 isteğe bağlı can-do öz değerlendirme ifadesi (seviye başına 6) ekledi; can-do seçimleri yalnızca cihazda tutulur, otomatik puan veya belge üretmez. 583 P0 satırı CSV ile aynı kuyruktan üretilen okunabilir raporda manuel inceleme için tutulur; CEFR etiketleri otomatik değiştirilmez. Mevcut grammar/speaking kural, örnek ve quiz metinleri ile mevcut writing/listening görev ve soru metinleri değiştirilmedi. `scripts/polish_vocab_copy.mjs` yalnızca üretilmiş vocab kopya/çekim alanlarını düzeltti (kelime silinmedi, seviye etiketi değişmedi); ikinci çalıştırma değişiklik üretmiyor. İsteğe bağlı P4 C2→C1 etiket güncellemesi ayrı onay bekler. APK yeniden derlenmedi.
