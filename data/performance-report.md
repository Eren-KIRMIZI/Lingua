# Lingua — Vocab yükleme / bellek / arama benchmark

> Oluşturulma: 2026-11-29T13:18:31.576Z
> Salt okunur ölçüm: veri dosyaları ve CEFR etiketleri değiştirilmez.
> Çalıştır: `node --expose-gc scripts/benchmark_vocab_load.mjs` (veya `npm run bench:vocab`).

## 1. Ortam ve toplam

- Node v26.13.1 · win32/x64 · GC: açık
- Paket: lingua-en-core v23; 6 shard, 28.573 kelime, 55.67 MiB JSON.
- C2: 17.778 kelime (62.2%). Bu oran mevcut etiketlerden gelir; otomatik yeniden etiketleme yapılmaz.
- Tüm shard parse: **342.91 ms**; shard sonrası heap: **82.48 MB** (başlangıç 9.94 MB).

## 2. Seviye bazında yük

| Seviye | Kelime | Boyut (KiB) | Parse (ms) | Heap artışı (MB) |
|---|---:|---:|---:|---:|
| A1 | 1097 | 2024 | 10.16 | 2.72 |
| A2 | 1638 | 3109 | 16.31 | 4.14 |
| B1 | 2871 | 5578 | 27.22 | 7.42 |
| B2 | 3289 | 6448 | 31.45 | 8.56 |
| C1 | 1900 | 3746 | 18.28 | 4.95 |
| C2 | 17778 | 33608 | 225.99 | 43.98 |

## 3. Arama indeksi ve lookup

- Tüm veri: 93.356 yüzey formu, **115.94 ms**, heap +33.93 MB.
- Yalnız C2: 54.528 form, 56.31 ms, heap +19.27 MB.
- 22.185 lookup: **14.21 ms**, ort. **0.641 µs** (çözülen 99.1%).
- Tap-to-translate tokenizasyonu: 500 × 267 token, ort. 0.022 ms/çalıştırma.

## 4. Bütçe (referans, gate değil)

| Ölçüm | Bütçe | Ölçülen | Durum |
|---|---:|---:|---|
| parseAllMs | 1200 | 342.91 | ✅ |
| lookupIndexMs | 800 | 115.94 | ✅ |
| lookupAvgUs | 50 | 0.641 | ✅ |
| retainedHeapMb | 200 | 115.87 | ✅ |

## 5. Yorum

- C2 yoğunluğu yüksekse parçalı yükleme (önce A1–B2, sonra C1/C2) tek olası iyileştirmedir; mevcut etiketler değiştirilmez.
- Lookup maliyeti düşükse parçalı yükleme gerekmez; ölçümü gerçek cihazda tekrarla.
- Budgets desktop/Node içindir; mobil karar için gerçek cihaz farm ölçümü ile birlikte değerlendir.
