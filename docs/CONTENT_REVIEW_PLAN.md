# P0 içerik inceleme planı (CEFR A1/A2 uyuşmazlıkları)

## Amaç ve sınırlar

`data/curriculum-alignment-report.md` 583 P0 satırı raporluyor; ancak `data/curriculum-alignment.json` içindeki detay dizileri 500 öğeyle sınırlıdır. Bu nedenle tam kuyruk, `scripts/lib/content_review_queue.mjs` içindeki ortak `collectP0Rows()` fonksiyonundan yeniden üretilir. CSV görünümü `scripts/export_content_review_queue.mjs`, okunabilir markdown görünümü `scripts/generate_level_review_report.mjs` tarafından yazılır. İki betik de **salt okunur**; kaynak veri dosyalarını, CEFR etiketlerini, grammar veri setini veya raporları değiştirmez. Markdown raporu `data/p0-review-report.md` adresindedir ve `check_all` adımı olarak doğrulanır.

Bu plan yalnızca A1/A2 ile ilişkili seviye uyuşmazlıklarını kapsar. Tüm içerik `lingua-original-v24` kuralı altında `internal` olduğundan provenance kaynaklı bir inceleme kalemi yoktur; grammar/speaking hedef-iletişim alanı eksikleri ayrı iş kalemleridir. Mevcut etiketler otomatik değiştirilmez; her değişiklik ayrı, insan onaylı bir içerik PR’ı ile yapılır.

## Kuyruğu üretme

```bash
npm run export:review-queue -- --out reviews/p0-cefr-queue.csv
# veya doğrudan:
node scripts/export_content_review_queue.mjs --out reviews/p0-cefr-queue.csv
```

`--out` verilmezse CSV stdout’a yazılır. Çıktı UTF-8 + CRLF’tir ve başlık sabittir:

```text
priority,headword,pos,currentLevel,backboneLevel,source,occurrences,decision,reviewer,notes
```

- `priority`: her satırda `P0`.
- `headword` / `pos`: analyzer ile aynı normalizasyonla üretilen eşleştirme anahtarı.
- `currentLevel`: Lingua veri setindeki mevcut etiket.
- `backboneLevel` / `source`: `data/reference/cefr-backbone-v1.json` kaynağındaki etiket ve kaynak adı.
- `occurrences`: aynı `headword|POS|seviye|seviye|kaynak` imzasının kaç satırda tekrarlandığı.
- `decision`, `reviewer`, `notes`: manuel doldurulur; exporter bunları boş bırakır.

Kaynak ve lisans notları `docs/CURRICULUM_ATTRIBUTION.md` içindedir. `backboneLevel` yalnızca dahili QA referansından gelir; dağıtılan anlam/örnek içeriğinin tamamı Lingua özgün yazımıdır.

## Karar seçenekleri

| `decision` | Anlamı | Zorunlu `notes` içeriği |
|---|---|---|
| `keep` | Mevcut `currentLevel` korunur. | Neden mevcut etiketin doğru olduğuna dair somut delil; kaynak etiketinin neden farklı olabileceği (farklı anlam, bölgesel kullanım, POS ayrımı). |
| `change` | `backboneLevel` lehine değişiklik önerilir. | Hedef seviye açıkça yazılır; kaynak adı/URL/sayfa veya sözlük/korpus girdisi; örnek cümle; mevcut etiketten neden daha güvenilir olduğu. |
| `ambiguous` | Başlık/POS birden fazla anlamı birleştiriyor veya kaynaklar çelişiyor; karar ertelenir. | Sorunun tanımı, takip issue kimliği ve hangi ek veriyle karar verileceği. Etiket değiştirilmez. |

Geçersiz veya boş bir `decision` kabul edilmez. `change` ve `ambiguous` satırları ikinci bir inceleyici tarafından kontrol edilir; `keep` satırlarından en az %10 örnekleme yapılır.

## Üç adımlı triage akışı

1. **Hazırlık:** Kuyruğu üret, partiyi (50–100 satır) bir inceleyiciye ata ve `reviewer` alanına ad/initials + tarih yaz.
2. **Delil kontrolü:** İlgili `public/datasets/vocab/{level}.json` girdisinin anlam, örnek ve POS alanını; omurgadaki aynı `headword|POS` satırını ve `source` değerini oku. Aynı imza birden fazla satıra işaret ediyorsa (`occurrences > 1`) hepsini birlikte değerlendir.
3. **Karar ve kayıt:** `decision` değerini yukarıdaki üç seçenekten biriyle doldur; `notes` alanına delili yaz. `ambiguous` için takip kimliği olmadan satır kapatılmaz.

4. **Uygulama (yalnızca onaylı `change` satırları):** İlgili vocab shard’ında tek satırlık, manuel bir düzeltme yap; aynı PR’da delil bağlantısını ve etkilenen kelime kimliklerini belirt. Üretim paketinin dağıtılmış bir sürümü güncelleniyorsa pack sürümünü artır. Exporter veya analyzer ile otomatik düzeltme yapılmaz.

5. **Doğrulama:** `npm run check` temiz olmalı; `node scripts/export_content_review_queue.mjs` yeniden çalıştırıldığında karar alanları hâlâ boşsa bu, kuyruğun orijinal olduğunu ve kaynakların korunduğunu gösterir. Tamamlanan CSV uygulama demetine eklenmez; `reviews/` veya özel takip alanında tutulur.

## Kabul kriterleri

- Exporter ve markdown rapor regression testleri başlık, 583 satır, benzersiz imzalar ve kaynak dosya hash’lerinin değişmediğini doğrular; iki görünüm aynı kuyruktan üretildiği için satır sayıları eşleşir.
- 583 satırın tamamında `decision` üç geçerli değerden biri, `reviewer` dolu ve `notes` delil içeriyor.
- Her `change` satırında hedef seviye ve en az bir doğrulanabilir kaynak/örnek var; her `ambiguous` satırında takip kimliği var.
- Grammar veri setine ve mevcut otomatik etiketleme akışına dokunulmaz; `npm run check` 77/77 test dahil temiz geçer.
- İnceleme tamamlandığında sonuç sayıları (`keep` / `change` / `ambiguous`) ve tarih bu belgeye veya bağlı issue’ya kaydedilir; uygulanan değişiklikler ayrı PR’larda izlenebilir.

## Kapsam dışı

- Canlı Supabase şeması/RLS doğrulaması (Sprint 7.5).
- KVKK metninin hukuki onayı ve veri sorumlusu iletişim bilgileri.
- Gerçek Android cihaz/keystore/Play doğrulaması.
- 78 grammar/speaking hedef-iletişim alanı eksikliği; grammar verisi değiştirilmeden ayrı rapor/plan gerektirir.
