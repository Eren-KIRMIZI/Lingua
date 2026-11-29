# Kapalı beta geri bildirim şablonu (Sprint 5.5)

Bu şablon, imzalı build çıktıktan sonra 5–10 katılımcıyla yürütülecek kapalı beta için hazırdır. Katılımcı listesi ve build dağıtım bağlantısı henüz yok; form alanları ve öncelik kuralları aşağıda sabit.

## Katılımcıya verilecek kısa not

> Lingua Beta — 7 günlük kapalı test. Uygulamayı günlük öğrenme akışında kullanın; çıkan sorunları aşağıdaki formatta gönderin. **Sosyal ekranlardaki arkadaş/meydan okuma verileri mock’tur**, gerçek kullanıcı verisi gönderilmez. Speaking akışı TTS + gölgeleme + manuel tamamlamadır; otomatik telaffuz puanı yoktur. Gönderdiğiniz geri bildirimde kişisel veri veya şifre yazmayın.

## Zorunlu kimlik bilgileri

| Alan | Örnek / not |
|---|---|
| Katılımcı kodu | `BETA-01` (isim yerine kod) |
| Uygulama sürümü | `1.1.1 (5)` — Ayarlar > sürüm |
| Build türü | `APK` / `AAB->APK` / `debug` |
| Cihaz + Android | `Pixel 6a · Android 15` |
| Bellek / düşük güç | `6 GB` veya bilinmiyorsa `bilinmiyor` |
| `reduceMotion` | `açık` / `kapalı` (Ayarlar) |
| Kurulum kaynağı | `adb install` / Play Internal / diğer |

## Geri bildirim formu (kopyala / gönder)

```text
Katılımcı: BETA-01
Sürüm: 1.1.1 (5) | Build: APK | Cihaz: Pixel 6a / Android 15
reduceMotion: kapalı | Kurulum: adb install

Öncelik: P1
Başlık: Çiftliğe girince 3D sahne 3 sn erken donuyor

Adımlar:
1. Ana Sayfa > Çiftliğim
2. Gündüz atmosferinde 10 sn bekledim
3. Hayvanları sürükleyince kareler düştü

Beklenen: Akıcı kamera hareketi
Gerçek: Kamera birkaç kare takılıyor, sonra düzeliyor

Yan etkiler: Bildirim/widget etkilenmedi.
Ek: Aynı cihazda reduceMotion açıkken sorun yok.
Log/ekran görüntüsü: [ varsa ekle ]
```

Öncelik tanımları:

- **P0** — Çökme, veri kaybı, oturum açılamama, silme akışının yanlış çalışması.
- **P1** — Ana öğrenme akışını bozan hata (kelime/ders/SRS/ödül), ciddi performans düşüşü.
- **P2** — Sosyal ekranlarda mock akışın kafa karıştırması, UI metin taşması, küçük çökmeler.
- **P3** — Öneri, kozmetik görsel geri bildirimi.

## Kontrol edilecek akışlar

1. **Doğruluk / öğrenme**
   - Placement 3 soruluk örneklem uyarısı görünüyor mu? Sonuç “ön tahmin” mi?
   - Ders ödülü yalnızca quiz doğruluğu ≥ %0.7 ise geliyor mu? Speaking manuel tamamlamada jeton gelmiyor mu?
   - Yanlış cevaplar hata defterine ve tekrar listesine düşüyor mu?
   - SRS dereceleri (0/2/3) ve günlük hedef tutarlı mı?

2. **Sosyal (mock)**
   - Ana Sayfa sağ üst Users ikonu ve subtle indicator görünüyor mu? Bottom nav sabit mi?
   - Buddy Streak → Arkadaşlar → Haftalık Meydan Okumalar → Activity Feed → Friend Profile → Add Friend → Farm Visit sırası takip edilebiliyor mu?
   - Katılımcıya açıkça “mock veri” mesajı görünüyor mu? Join/accept/send yerel UI state olarak mı kalıyor?

3. **Çiftlik / performans**
   - 3D canvas açılıyor mu; `reduceMotion` açıkken etiket “durağan atmosfer” mi?
   - Context kaybı sonrası fallback ve geri dönüş çalışıyor mu?
   - Düşük güçte gölgeler/pixel ratio adaptif olarak kapanıyor mu? Takılma varsa cihaz bilgisiyle birlikte yazılsın.
   - Gerçek ölçüm istenirse `docs/PERFORMANCE_MEASUREMENT.md` DEV protokolü kullanılır; beta (production) build’inde DEV hook’ları yoktur.

4. **Veri / gizlilik**
   - Ayarlar > tüm veriyi sil akışı bulut kuyruğu + yedek + yerel store sırasını izliyor mu?
   - Başarısızlık durumunda kullanıcıya açık hata mesajı çıkıyor mu?
   - Hiçbir katılımcı şifre/token/e-posta göndermesin; yalnızca `BETA-XX` kodu kullanılsın.

## Döngü

- **Gün 0:** Build + bu şablon dağıtılır; katılımcı kodu atanır.
- **Gün 1–6:** Günlük tek check-in; P0/P1 aynı gün triyaj edilir.
- **Gün 7:** Kısa final anketi: “en çok ne işe yaradı / en çok ne engelledi / bir cümlelik öneri”.
- Kapanışta çözülen maddeler `docs/SPRINT_BACKLOG.md` 5.5 satırına işlenir; push yalnızca açık istekle yapılır.
