# Lingua — içerik kaynak / lisans / üretim yöntemi izi

Bu belge, `public/datasets/` içindeki içeriğin **nereden geldiğini**, **hangi lisans/izin durumunda olduğunu** ve **nasıl üretildiğini** kaydeder. Kaynak dosyalar (PDF, Oxford/OPAL listeleri, WordNet/wordfreq önbellekleri, `kullan/`) depoya eklenmez; yalnızca atıf ve üretim yöntemi tutulur. Çalışma zamanında bu kaynaklara ihtiyaç yoktur.

## Nasıl doğrulanır?

```bash
node scripts/validate_content_provenance.mjs
# veya tüm doğrulama akışı:
npm run check
```

Rapor: `data/provenance-report.json`.

## Manifest

`data/provenance/vocab-v23.json` iki bölümden oluşur:

1. `sources`: Kelime kayıtları için **etiket (tag)** veya **ID öneki** eşleştirme kuralları. İlk eşleşen kural uygulanır; hiçbiri eşleşmezse doğrulama hata verir.
2. `contentSources`: Grammar, Speaking, Reading ve Mistakes için modül bazlı kaynak kaydı.

Her kural şunları içermek zorundadır: `label`, `license`, `licenseStatus`, `method`, `verification`.

## Durumlar

| `verification` | Anlamı |
|---|---|
| `attributed` | Kaynak ve lisans/atıf belgelenmiş (örn. CEFR-J atıf, Octanove CC BY-SA 4.0). |
| `internal` | Lingua tarafından elle yazılmış özgün içerik; üçüncü taraf lisansı yok. |
| `unverified` | Kaynak veya madde bazlı lisans/izin doğrulanamamış. Bu içerik **doğrulanmış gibi sunulamaz**; raporda ayrı sayılır. |

`unverified` bir hata değildir; içerik silinmez veya etiketi değiştirilmez. Ancak yeni üretimde bu durum azaltılmalı, kaynak bulunduğunda manifest kuralı güncellenmelidir. Şu an raporlanan başlıca `unverified` grupları: sıklık turları (WordNet/wordfreq + üretilmiş içerik), Oxford/OPAL başlıkları, yerel PDF listeleri ve sınıflandırılmamış çekirdek girdiler.

## Yeni içerik eklerken

1. Yeni kaynak kullanıyorsanız `docs/CURRICULUM_ATTRIBUTION.md` içine atıf/lisans notunu ekleyin.
2. `data/provenance/vocab-v23.json` içine eşleşen bir kural ekleyin (etiket tercih edilir; ID öneki yalnızca fallback içindir).
3. `licenseStatus` alanını `documented`, `internal` veya `unverified` olarak açıkça yazın.
4. `verification` alanını yukarıdaki üç durumdan biriyle işaretleyin.
5. `node scripts/validate_content_provenance.mjs` temiz geçene kadar commit etmeyin.

## Önemli notlar

- Mevcut 28.573 girdinin (`lingua-en-core-v23`) CEFR etiketleri otomatik değiştirilmemiştir; 5. turda eklenen 1.916 girdinin seviyesi yalnızca `data/reference/cefr-backbone-v1.json` kaynağından alınmıştır.
- Kaynak kısıtları nedeniyle içerik yeniden dağıtıldığında Octanove C1/C2 satırlarının CC BY-SA 4.0 koşulu korunmalıdır.
- Madde bazlı doğrulama yapılamayan içerikler `unverified` olarak işaretlenir; bu durum kullanıcıya gizlenmez ve yayın öncesi raporda görünür kalır.
