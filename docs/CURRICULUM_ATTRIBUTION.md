# Veri atıfları

Bu klasördeki `cefr-backbone-v1.json` yalnızca kelime/tür/CEFR seviyesi bilgisi içerir ve şu açık kaynaklardan türetilmiştir:

- **CEFR-J Wordlist v1.5** — Compiled by Yukio Tono, Tokyo University of Foreign Studies (Tono Laboratory, TUFS). http://www.cefr-j.org/download.html
  Araştırma ve ticari amaçla ücretsiz kullanılabilir; doğru atıf yapılması şartıyla. Open Language Profiles deposu aracılığıyla alınmıştır: https://github.com/openlanguageprofiles/olp-en-cefrj
- **Octanove Vocabulary Profile C1/C2 v1.0** — Octanove Labs. **CC BY-SA 4.0** (https://creativecommons.org/licenses/by-sa/4.0/).
  C1/C2 satırları bu lisansla paylaşılmalıdır (share-alike): bu dosyayı yeniden dağıtırken aynı lisansı koru.

Not: Lingua'daki anlam, örnek cümle ve açıklamalar bu kaynaklardan kopyalanmamıştır; seviye etiketleri için referans olarak kullanılmıştır.

## Ek kelime girdileri (A1–B2)

`en-pdf-001`–`en-pdf-100` kimlikli 100 kelime girdisi, yerel çalışma klasöründeki **Zafer Hoca / Dil Akademisi ücretsiz kelime listeleri** (A1–A2 ve YDT B1–B2 PDF'leri) başlıkları arasından seçilerek hazırlanmıştır. Seçim, mevcut veri setinde bulunmayan ve Oxford 3000/5000 ile omurga listelerinde yer alan kelimelerden yapılmıştır. Türkçe karşılıklar ve örnek cümleler kaynak listelerden alınıp düzenlenmiş; IPA `eng-to-ipa`, eş/zıt anlamlar ve türevler WordNet üzerinden üretilmiştir. Kaynak PDF'ler `.gitignore` ile depo dışında tutulur; atıf bilgisi bu belgededir.

### 6.000 kelime omurgası genişletmesi

Mevcut 3.101 benzersiz başlık, aşağıdaki kaynaklarla **6.000 benzersiz başlığa** çıkarılmıştır:

- `en-pdf-101`–`en-pdf-2382`: 2.282 girdi yerel A1–A2 ve B1–B2 PDF listelerinden; Türkçe karşılıklar ve örnek cümleler kaynak metinden düzenlenmiştir.
- `en-bb-001`–`en-bb-617`: 617 girdi `cefr-backbone-v1.json` içindeki eksik A1/C1/C2 başlıklarından seçilmiştir. İngilizce tanımlar WordNet'ten, Türkçe karşılıklar makine çevirisi destekli olarak üretilmiş ve örneklemelerle kontrol edilmiştir.

Tüm yeni girdiler aynı `WordEntry` şemasına uyar; seviye ve tür etiketleri omurgadaki değerlerden alınmış, mevcut girdilerin seviyeleri otomatik değiştirilmemiştir. IPA `eng-to-ipa`, eş/zıt anlamlar ve türev ilişkileri WordNet üzerinden üretilmiştir. Kaynak PDF'ler ve Oxford listeleri depoya eklenmemiştir.

### Sıklık / kelime ailesi / aktif kullanım metadata katmanı

6.000 başlığın tamamı için `frequencyBand`, `wordFamily` ve `usageGoal` alanları üretilmiştir. Sıklık bantları `wordfreq` İngilizce üst-N listeleri ve Zipf eşikleriyle; kelime aileleri WordNet türev ilişkileri, düzenli çekim kuralları ve morfolojik kök eşleştirmesiyle; aktif/pasif kullanım hedefi sıklık bandı, seviye ve kullanım alanıyla belirlenmiştir. WordNet ve `wordfreq` yalnızca üretim aracı olarak kullanılmıştır; uygulamada çalışma zamanı bağımlılığı yoktur.

### 9.000 kelime omurgası (1. tur)

`en-r1-0001`–`en-r1-3354` kimlikli 3.354 girdi eklenmiştir: 3.069'u `cefr-backbone-v1.json` içindeki kalan başlıklardan, 250'si Oxford 5000 ve 35'i OPAL spoken/written listelerindendir. Omurgadan gelen girdilerin seviye ve tür etiketleri kaynak dosyadan alınmış; Oxford/OPAL girdilerinin seviyesi `wordfreq` sıklık bandına göre atanmıştır. İngilizce tanımlar WordNet'ten, Türkçe karşılıklar makine çevirisi destekli olarak üretilmiş; örnek cümleler WordNet ve şablon cümlelerden seçilmiştir. Mevcut girdilerin CEFR etiketleri değiştirilmemiştir. Yeni koleksiyon: `col-en-expanded-9000`.

### 8.000+ kelime ailesi (2. tur)

`en-r2-0001`–`en-r2-1354` ve `en-r2b-0001`–`en-r2b-0204` kimlikli 1.558 girdi, `wordfreq` İngilizce ilk 16.000 kelimesinden seçilmiştir. Özel isimler, kısaltmalar ve yalnızca çekimli formlar filtrelenmiş; yalnızca mevcut aile köklerine bağlanmayan yeni kökler eklenmiştir. Seviyeler sıklık bandına göre atanmış; tanım, çeviri ve örnek üretimi 1. turdaki aynı WordNet + makine çevirisi destekli akışla yapılmıştır. Yeni koleksiyon: `col-en-frequency-9000`. Sonuç: **10.912 benzersiz başlık / 8.167 kelime ailesi**.

### 10.000+ kelime ailesi (3. tur)

`en-r3-0001`–`en-r3-1918` ve `en-r3b-0001`–`en-r3b-0395` kimlikli 2.313 girdi, `wordfreq` İngilizce ilk 28.000 kelimesinden seçilmiştir. 2. tura göre daha sıkı filtreler uygulanmıştır: özel isimler ve kısaltmalar listesi genişletilmiş, sesli harf içermeyen biçimler, çekimli/karşılaştırma formları ve sözlük tanımında yer adı, dil, mitoloji veya kısaltma geçen maddeler dışlanmıştır. Yalnızca mevcut aile köklerine bağlanmayan yeni kökler eklenmiş; seviyeler sıklık bandına göre atanmıştır. Tanım, çeviri ve örnek üretimi önceki turlarla aynı WordNet + makine çevirisi destekli akışla yapılmıştır. Yeni koleksiyon: `col-en-frequency-10000`. Sonuç: **10.078 kelime ailesi**.

### 20.000+ kelime ailesi (4. tur)

`en-r4-00001`–`en-r4-13379` kimlikli 13.379 girdi, `wordfreq` İngilizce ilk 130.000 kelimesinden seçilmiştir. 3. tura göre daha geniş havuz kullanılmış, ancak özel isimler, kısaltmalar, çekimli/karşılaştırma formları ve tanımında yer adı, dil, mitoloji, marka veya kısaltma geçen maddeler yine dışlanmıştır. Yalnızca mevcut aile köklerine bağlanmayan yeni kökler eklenmiş; seviyeler sıklık bandına göre atanmıştır (B1: 2, B2: 2, C1: 8, C2: 13.367). Tanım, çeviri ve örnek üretimi önceki turlarla aynı WordNet + makine çevirisi destekli akışla yapılmıştır; üretim doğrulaması 0 hata vermiştir. Yeni koleksiyon: `col-en-frequency-20000`. Sonuç: **21.124 kelime ailesi / 26.657 girdi**.

### Toplu çeviri hizalaması düzeltmesi

Önceki üretim akışında çok satırlı çeviri isteklerinde Google Translate segmentleri giriş satırlarıyla indeks üzerinden eşleştiriliyordu. Çok cümleli tanımlar ek segment ürettiği için aynı partideki sonraki çeviriler bir satır kayıyordu. Üretim script'i artık API'nin döndürdüğü kaynak (`src`) alanıyla segmentleri girdilere hizalarak bu hatayı gideriyor. 21.990 önbellek girdisi yeniden çevrilmiş, 9.244'ü düzeltilmiş ve otomatik üretilen 3.974 girdide 3.872 anlam ile 5.346 örnek cümle güncellenmiştir. Elde yazılmış çekirdek girdiler ve PDF kaynaklı girdiler değiştirilmemiştir.

### CEFR-J / Octanove çapraz kontrolü

`data/reference/cefr-source-crosscheck.json`, CEFR-J Wordlist v1.5 ve Octanove C1/C2 profillerindeki başlık+POS çiftlerini mevcut Lingua girdileriyle karşılaştırır. CEFR-J için 6.151 eşleşen girdinin %85,6'sı, Octanove için 1.766 eşleşen girdinin %86,0'ı aynı seviyededir. Farklılıklar kaynak listeler ile Lingua'nın omurga/ Oxford/ sıklık tabanlı etiketleri arasındaki normal beklenen sapmalardır; **mevcut etiketler otomatik değiştirilmez**. Rapor ayrıca kaynaklarda bulunup veri setinde olmayan başlıkları gelecek düzenleme turları için aday olarak listeler. Word Atlas ilk olarak örnek keşfi için değerlendirilmiş, içerik kalitesi onarımında **Word Atlas contributors — CC BY 4.0** kaynağından İngilizce örnek cümleler ve collocation'lar kullanılmıştır. Kaynağın Çince çevirileri alınmamış, Türkçe karşılıklar ayrıca üretilmiştir. Word Atlas içeriği AI destekli ve insan tarafından tam olarak gözden geçirilmemiş olduğu için anahtar girdiler WordNet ve yerel korpus ile çapraz kontrol edilmiştir; türevler ve değişiklikler bu depoda birlikte sunulur.

### İçerik kalitesi onarımı ve son denetim

`scripts/audit_vocab_quality.mjs` ile 26.657 girdinin tamamı denetlendi. WordNet lexname eşlemesindeki `adj`/`adv` hatası düzeltildi; Word Atlas (CC BY 4.0), CEFR-J/Octanove çapraz kontrolü, CMUdict, `eng_to_ipa`, `g2p_en` ve çeviri önbellekleri yalnızca üretim zamanında kullanıldı. Onarım geçişlerinde toplam 19.646 collocation, 4.136 POS, 12.788 IPA, 22.322 örnek, 1.354 Türkçe anlam ve 1.849 İngilizce tanım güncellendi; ayrıca 12 modal grammar, 1 adjective grammar (`undated`) ve 12 yinelenen başlıkta POS düzeltmesi yapıldı. `may`, `might`, `must` ve `will` girdilerinin tanım/POS uyumu sağlandı; kullanılmayan modal çekimleri `—` ile işaretlendi. `yiddish` ve `undated` kullanıcı bildirimi üzerine gerçek tanım, örnek, collocation ve IPA ile onarıldı; `yiddish` sayılamayan dil adı olarak `plural: ""`, `countable: false` aldı. Son denetimde içerik hatası kalmadı; 53 yinelenen başlık raporlanıyor ve bunların tamamı farklı POS'a sahip geçerli girdilerdir. Strict validator 5 veri yolunda 0 şema hatası verdi. Mevcut CEFR etiketleri ve grammar veri seti değiştirilmedi.

### A1–C1 omurga dengeleme turu (5. tur)

`en-r5-00001`–`en-r5-01916` kimlikli **1.916 girdi**, `data/reference/cefr-backbone-v1.json` içinde bulunup veri setinde eksik olan `başlık|POS` çiftlerinden eklenmiştir (A1 195, A2 285, B1 533, B2 698, C1 205). Yinelenen çiftler ayıklanmış; her yeni girdinin seviyesi ve türü yalnızca omurgadan alınmış, mevcut 26.657 girdinin CEFR etiketlerinden hiçbiri değiştirilmemiştir. Toplam 28.573 girdiye ulaşılmıştır (A1 1.097, A2 1.638, B1 2.871, B2 3.289, C1 1.900, C2 17.778).

İngilizce tanımlar ve tür odaklı örnekler WordNet synset'lerinden, Türkçe karşılıklar ve örnek çevirileri makine çevirisi destekli üretim akışından, IPA `eng_to_ipa`/CMUdict/`g2p_en` üzerinden, sıklık bandı `wordfreq` üzerinden, kelime ailesi ve eş/zıt ilişkileri WordNet ile mevcut metadata üzerinden üretilmiştir. Kısa veya yanlış anlam veren synset'ler için elle yazılmış tanımlar ve çekimli örnekleri lemmasına eşleyen kontroller kullanılmıştır. Bu kaynaklar ve çeviri önbelleği yalnızca üretim zamanında kullanılmış; uygulamada çalışma zamanı bağımlılığı yoktur. Kaynak PDF'ler, Oxford/OPAL listeleri ve `kullan/` klasörü depoya eklenmemiştir.

Pack sürümü `lingua-en-core-v22`'den `lingua-en-core-v23`'e yükseltilmiştir; böylece yüklü eski paket otomatik olarak yeniden kurulacaktır. Üretim doğrulaması ve bağımsız içerik kontrolü 1.916 girdi için 0 hata vermiştir. Strict validator 5 veri yolunda 0 şema hatası, içerik denetimi içerik hatası bildirmemiştir; raporlanan 1.091 yinelenen başlık grubunun tamamı farklı POS'a sahip geçerli girdilerdir (aynı `başlık|POS` çifti yinelenmemiştir). TypeScript derlemesi ve Vite üretim derlemesi temizdir. `data/curriculum-alignment-report.md` ve `data/curriculum-alignment.json` yeni durum için yeniden üretilmiştir; grammar veri setine dokunulmamıştır.
