# Üçüncü taraf lisanslar ve atıflar

Bu belge, Lingua'nın kelime verilerini üretirken yararlandığı kaynakları ve
bilinen lisans/atıf koşullarını kaydeder. Kaynaklar:
[`CURRICULUM_ATTRIBUTION.md`](CURRICULUM_ATTRIBUTION.md),
[`CONTENT_PROVENANCE.md`](CONTENT_PROVENANCE.md) ve
[`data/provenance/vocab-v23.json`](../data/provenance/vocab-v23.json).
Kök [`NOTICE`](../NOTICE) aynı bilgilerin kısa özetidir.

**Bu belge hukuki görüş değildir.** Aşağıda *bekliyor* olarak işaretlenen
konularda kullanıcı onayı alınmadan lisans veya izin iddiası yapılmaz.

## Atıf verilen kaynaklar

### CEFR-J Wordlist v1.5

- Atıf: Compiled by Yukio Tono, Tokyo University of Foreign Studies
  (Tono Laboratory, TUFS). <http://www.cefr-j.org/download.html>
- Depo üzerinden alındı: <https://github.com/openlanguageprofiles/olp-en-cefrj>
- Koşul: araştırma ve ticari kullanım ücretsizdir; **doğru atıf şarttır**.
- Kullanım: CEFR seviye etiketleri için referans. Lingua'nın anlam, örnek
  cümle ve açıklamaları bu kaynaktan kopyalanmamıştır.
- Durum: atıf belgelenmiştir; lisans metni depoya dahil değildir.

### Octanove Vocabulary Profile C1/C2 v1.0

- Atıf: Octanove Labs. **CC BY-SA 4.0** —
  <https://creativecommons.org/licenses/by-sa/4.0/>
- CC BY yükümlülükleri: kaynağa atıf, lisans bağlantısı ve değişikliklerin
  bildirilmesi.
- **Share-alike uyarısı:** C1/C2 satırları yeniden dağıtılırken aynı lisans
  korunmalıdır. Türev veri setinin tamamına hangi lisansın uygulanacağı
  ayrıca hukuki onay gerektirir; bu belge o kararı vermez.

### Word Atlas contributors — CC BY 4.0

- Lisans: **CC BY 4.0** — <https://creativecommons.org/licenses/by/4.0/>
- Kullanım: içerik kalitesi onarımında seçili İngilizce örnek cümleler ve
  collocation'lar. Kaynağın Çince çevirileri alınmadı; Türkçe karşılıklar
  ayrıca üretildi.
- CC BY yükümlülükleri: atıf, lisans bağlantısı ve değişiklik bildirimi.
  Word Atlas içeriği AI destekli olduğu için anahtar girdiler WordNet ve yerel
  korpus ile çapraz kontrol edildi; türevler ve değişiklikler bu depoda
  birlikte sunulur.

## Üretim zamanı kaynakları

### WordNet (Princeton)

Tanım, eş/zıt anlam, türev ilişkileri ve kelime aileleri için yalnızca üretim
zamanında kullanıldı; uygulamada çalışma zamanı bağımlılığı yoktur. Provenance
manifesti lisansı "permissive" olarak kaydeder, ancak lisans metni depoda
yer almaz. Yeniden dağıtım kapsamı incelemeye bırakılmıştır.

### wordfreq — LİSANS DOĞRULAMASI BEKLİYOR

Sıklık bantları ve bazı turlarda kelime seçimi için yalnızca üretim zamanında
kullanıldı; uygulamada çalışma zamanı bağımlılığı yoktur. **Belirli bir lisans
veya yeniden dağıtım hakkı doğrulanmadı ve bu belgede iddia edilmiyor.**
Yayın öncesinde lisans sahibi/kaynak lisansı doğrulanmalı ve hukuki onay
alınmalıdır.

## İzin / hukuki onay bekleyen içerik

- `en-pdf-001`–`en-pdf-2382` (2.382 kayıt): yerel çalışma klasöründeki **Zafer
  Hoca / Dil Akademisi ücretsiz kelime listeleri** (A1–A2 ve YDT B1–B2
  PDF'leri) başlıklarından türetildi; Türkçe karşılıklar ve örnek cümleler
  kaynak listelerden alınıp düzenlendi. **Yayın/yeniden dağıtım izni
  doğrulanmadı; hukuki onay bekliyor.** Bu girdiler onaylanmış sayılmamalıdır.
- Oxford 3000/5000, OPAL ve diğer PDF kaynaklı girdiler
  `data/provenance/vocab-v23.json` içinde `unverified` olarak işaretlidir;
  madde bazlı lisans doğrulaması ayrı bir karardır.
- Mevcut CEFR etiketleri, grammar veri seti ve üretilmiş raporlar bu
  bildirimlerle değiştirilmemiştir.

## Paketleme notu

Kaynak PDF'ler, Oxford/OPAL listeleri ve `kullan/` klasörü `.gitignore` ile
depo dışında tutulur. Sürüm ZIP'lerini **`git archive`** ile oluşturun;
`git archive` yalnızca Git tarafından izlenen dosyaları paketler, böylece
yerel kaynak dosyalar dağıtıma sızmaz.

## Uygulamada

Ayarlar → Uygulama → **Lisanslar ve atıflar** ekranı aynı özeti TR/EN olarak
gösterir ve bekleyen hukuki onayları gizlemez.
