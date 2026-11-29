# Lingua — performans ölçüm protokolü (Sprint 3)

Bu belge **tekrarlanabilir ölçüm** ve **eşik** tanımlar. Kaynak veriye, CEFR etiketlerine ve çiftlik ekonomi kurallarına dokunmaz. Gerçek cihaz sonuçları kullanıcı tarafından girilene kadar “bekliyor” olarak kalır; tahmini sonuç yazılmaz.

> Not: aşağıdaki 28.573 kelime / 55,67 MiB değerleri ölçüm tarihindeki veri
> kümesine aittir. Üç dengeli tur ve P8 C2 QA kapanışından sonra ham kelime
> sayısı **29.429**'dur; benchmark yeniden çalıştırılmadığı için eski ölçüm
> sonuçları olduğu gibi korunmuştur.

## 1. Vocab yükleme / arama (Sprint 3.1)

```bash
node --expose-gc scripts/benchmark_vocab_load.mjs
# veya: npm run bench:vocab
```

Çıktı: `data/performance-report.json` ve `data/performance-report.md`. Betik salt okunur; `src/core/wordLookup.ts` esbuild ile bundle edilip doğrudan ölçülür, böylece benchmark ile çalışma zamanı kodu ayrışmaz.

Referans çalıştırma (Node v26.13.1, win32/x64, GC açık, 2026-11-29):

| Ölçüm | Sonuç | Not |
|---|---:|---|
| 6 shard / 28.573 kelime | 55,67 MiB JSON | C2: 17.778 kelime / 33,61 MiB (%62,2 / %60,4) |
| Tüm shard parse | 342,91 ms | C2 tek başına 225,99 ms |
| Lookup indeksi | 93.356 form / 115,94 ms | C2 alt indeksi 54.528 form / 56,31 ms |
| Lookup | 22.185 sorgu / 14,21 ms | ort. 0,641 µs, çözülme %99,1 |
| Tap-to-translate tokenize | 500 × 267 token | ort. 0,022 ms |
| Tutulan heap | 115,87 MB | referans bütçe 200 MB |

**Karar:** Şu an seviyeye göre parçalı yükleme gerekmiyor; lookup maliyeti ihmal edilebilir. C2 parse maliyeti yüksek olduğu için gerçek cihazda açılış süresi ölçülürse A1–B2 → C1/C2 sıralı yükleme tek iyileştirme adayıdır. Bu, mevcut etiketleri değiştirmeyi gerektirmez.

## 2. Çiftlik 3D (Sprint 3.2 / 3.3)

Geliştirme sunucusunda (`npm run dev`) çiftlik açıkken konsoldan:

```js
// 1) 10 saniye ısınma, sonra 20 örnek al (yaklaşık 5 saniye)
const samples = [];
const id = setInterval(() => samples.push(window.__linguaFarmStats()), 250);
setTimeout(() => { clearInterval(id); console.table(samples); }, 5000);
```

`window.__linguaFarmStats()` yalnızca `DEV` derlemelerinde tanımlıdır ve şunları döner: `calls`, `triangles`, `geometries`, `textures`, `fps` (yumuşatılmış), `reduceMotion`, `contextLost` renderer bilgisi. FPS ölçümü gerçek `requestAnimationFrame` zamanından gelir; `reduceMotion` açıkken zaman donar ama etkileşim (OrbitControls, yerleşim, atmosfer değişimi) render edilmeye devam eder.

Bazı headless/automation ortamları `requestAnimationFrame`’i askıya alır. Bu durumda `window.__linguaFarmRenderOnce()` senkron olarak tek bir frame çizer ve aynı renderer sayılarını döner; ölçüm rAF’a bağımlı kalmaz. Üretim derlemesinde iki hook da yoktur.

Context kaybı senaryosu (aynı sekmede):

```js
const gl = document.querySelector('.farm-viewport canvas')?.getContext('webgl2')
  ?? document.querySelector('.farm-viewport canvas')?.getContext('webgl');
gl?.getExtension('WEBGL_lose_context')?.loseContext();
// ~1 sn sonra "3D grafik bağlamı yenileniyor..." görünmeli;
// restoreContext() çağrılınca sahne geri gelmeli.
gl?.getExtension('WEBGL_lose_context')?.restoreContext();
```

Bellek için aynı sekmede çiftliği 3 kez aç/kapat; her turdan sonra `performance.memory.usedJSHeapSize` (Chrome, non-standard) veya Chrome Task Manager “JavaScript memory” değerini kaydet. Üretim derlemesinde `window.__linguaFarmStats()` kasıtlı olarak yoktur.

### Eşikler (düşük güçlü cihaz hedefi: ≤4 CPU / ≤4 GB RAM)

| Metrik | Hedef | Ölçüm yöntemi |
|---|---:|---|
| Boşta FPS | ≥ 30 | `__linguaFarmStats().fps` medyanı |
| Etkileşimde FPS | ≥ 24 | yerleştirme/sürükleme sırasında medyan |
| Draw calls | ≤ 60 | `calls` |
| Üçgen | ≤ 40.000 | `triangles` |
| 3 aç/kapat sonrası heap artışı | < 25 MB | Chrome bellek ölçümü |
| Context kaybı kurtarma | < 3 sn | fallback görünür + sahne geri gelir |
| Gizli sekme / ekran dışı | 0 render | mevcut `visibilitychange` + `IntersectionObserver` akışı |
| `reduceMotion` açık | zaman bağlı animasyon yok | `fps` devam eder, `animatePlacedModel` t=0, hayvanlar başlangıçta |

Bu eşikler **rehber**; cihaz sonuçları gelene kadar “geçti” işareti verilmez.

### Gerçek cihaz sonuçları

| Cihaz / OS / Chrome | Boşta FPS | Etkileşim FPS | calls | triangles | Heap artışı | Context kurtarma | Tarih |
|---|---:|---:|---:|---:|---:|---|---|
| Chromium (headless smoke, bu ortam) | 230* | 20* | 136 | 24.072 | ölçülmedi | < 1 sn | 2026-11-29 |
| _gerçek cihaz bekliyor_ | — | — | — | — | — | — | — |

\* Headless Chromium’da `requestAnimationFrame` gerçek ekran yenileme hızına bağlı değildir; FPS değerleri **gerçek cihaz yerine geçmez** ve eşik değerlendirmesinde kullanılmaz. Smoke testinde `reduceMotion` açıkken etiket “durağan atmosfer”, kapalıyken “canlı atmosfer” olarak doğrulandı; `stats.reduceMotion` değeri anlık olarak `true`/`false` döndü. `WEBGL_lose_context` ile context kaybı fallback’i göründü, `stats.contextLost: true` oldu; `restoreContext()` sonrası fallback kayboldu, canvas geri geldi. Konsol hatası oluşmadı.

Sprint 3.4 ilk adımı olarak statik inverted-hull outline’lar ve statik gölge veren parçalar model başına tek birer birleştirilmiş geometry’ye indirildi. İkinci adımda hareketli parçaların gölgesi de kendi animasyon kökü (ör. kafa, kanopi, bacaklar) altında tek bir layer-1 proxy’de toplandı; outline’lar hareketli parçaya bağlı kalmaya devam etti. Gölge proxy’leri yalnızca gölge kamerasının layer’ında olduğu için ana render’a ek çağrı getirmiyor. Aynı headless smoke testinde çağrılar **211 → 151 → 136** (−%36), üçgenler 24.008 → 24.128 → 24.072, geometriler 88 → 99 → 101 oldu. Artan geometri sayısı, modele/köke özel birleştirilmiş outline/proxy buffer’larının beklenen sonucudur.

**136 draw call hâlâ 60 call’lık rehber eşiğin üzerindedir.** Üçgen sayısı (24.072) 40.000’in altındadır. Mevcut adaptif kalite akışı yavaş karelerde gölgeleri ve yüksek pixel ratio’yu zaten kapatır; gerçek cihaz ölçümü bu yolu tetikleyip tetiklemediğini gösterecek. Kullanıcı bir cihazda yukarıdaki adımları çalıştırıp sonuçları paylaştığında tablo doldurulur; eşik aşımı sürerse 3.4’ün bir sonraki, yine ayrı ve geri alınabilir adımı (küçük parça gölgelerinin kaldırılması / GLB yerleşim sınırları) değerlendirilir.

## 3. Persist yazma maliyeti (Sprint 6.9)

Zustand’ın varsayılan `createJSONStorage` katmanı her `set()` çağrısında tüm kalıcı state’i senkron olarak serileştirir. 28.573 kelime / 35.430.524 byte için bu işlem bu ortamda ort. **239,72 ms** sürer (Node v26.13.1, win32/x64, 5 tekrar) — tek bir kelime puanı güncellemesi bile ana iş parçacığını yüzlerce ms bloke edebilir.

`src/core/deferredPersistStorage.ts` `PersistStorage` katmanında `setItem`’i kuyruğa alır: aynı anahtar için yalnızca son state tutulur, `JSON.stringify` + IDB yazımı 250 ms’lik pencerede bir kez yapılır. `pagehide`, `beforeunload` ve `visibilitychange:hidden` bekleyen yazıyı hemen temizler; `getItem` okumadan önce kuyruğu boşaltır, `removeItem` bekleyen yazıyı iptal eder (silme işleminin geri gelmesini önler). Disk biçimi değişmediği için mevcut yedekler okunmaya devam eder.

| Ölçüm | Sonuç | Not |
|---|---:|---|
| Tam state serileştirme | 239,72 ms | 5 tekrar ortalaması, 35.430.524 byte |
| Art arda 6 `setItem` | 1 yazı | `tests/persistDebounce.test.ts` ile doğrulandı |

Gerçek cihazda serileştirme süresi ölçülmedi; üst sınır cihaz CPU’suna bağlı kalmaya devam eder. Bu değişiklik yazı **sayısını** azaltır, serileştirmenin kendisini ortadan kaldırmaz. Düşük cihaz sonuçlarına göre kademeli/parçalı yazım ayrı bir adım olarak değerlendirilecek.

## 4. Doğrulama

```bash
node scripts/check_all.mjs
```

Farm kodu için otomatik test yoktur (WebGL gerçek cihaz gerektirir); ancak TypeScript derlemesi ve production build her değişiklikte çalışır. Context kaybı, dispose ve `reduceMotion` davranışı yukarıdaki protokolle doğrulanır.
