# Lingua — KVKK Aydınlatma Metni (TASLAK)

> **Durum:** Hukuki onay bekliyor. Bu metin mühendislik envanteridir; 6698 sayılı KVKK ve ilgili mevzuata göre avukat/veri sorumlusu onaylanmadan yayınlanmamalıdır. Yayın öncesinde veri sorumlusunun unvanı, iletişim adresi ve veri sorumlusu temsilcisinin bilgileri eklenmelidir.

## 1. Veri sorumlusu ve iletişim

- **Veri sorumlusu:** `[AD SOYAD / ŞİRKET — yayın öncesi doldurulacak]`
- **İletişim:** `[E-POSTA — yayın öncesi doldurulacak]`
- **Veri sorumlusu temsilcisi:** `[ varsa — yayın öncesi doldurulacak ]`

## 2. İşlenen veriler ve amaçlar

| Veri kategorisi | Örnek alanlar | Amaç | Hukuki sebep |
|---|---|---|---|
| Öğrenme verileri | Kelimeler, anlamlar, SRS durumu, inceleme günlükleri, oturum kayıtları, hatalar | Kelime öğrenme ilerlemesini hesaplamak, tekrar planı oluşturmak | Sözleşmenin ifası / açık rıza |
| Uygulama tercihleri | Dil, tema, günlük hedef, TTS aksanı, widget ayarları, çiftlik durumu | Kullanıcı deneyimini kişiselleştirmek | Sözleşmenin ifası |
| Yedek dosyası | Yukarıdaki alanların JSON dışa aktarımı | Cihaz değişiminde/sonrasında geri yükleme | Açık rıza |
| Hesap verileri (opsiyonel) | E-posta, Supabase kullanıcı kimliği, oturum/jeton bilgileri | Bulut yedekleme ve hesap erişimi | Açık rıza / sözleşmenin ifası |
| Sosyal veriler (opsiyonel) | Görünen ad, avatar tonu, davet kodu, haftalık kelime istatistikleri, çiftlik önizlemesi, arkadaşlık istekleri, aktivite akışı, buddy serisi ve okundu bilgisi | Arkadaş bulma, ortak çalışma serisi ve haftalık meydan okumalar | Açık rıza |
| Tanısal kayıtlar (yerel) | Hata mesajı, zaman damgası, uygulama sürümü | Çökme sonrası kurtarma; **sunucuya gönderilmez** | Meşru menfaat / açık rıza |

Uygulama **varsayılan olarak çevrimdışı** çalışır. Bulut yedekleme kullanıcı açıkça giriş yapıp yedek gönderene kadar hiçbir öğrenme verisi sunucuya iletilmez. Sosyal ekranlar Supabase yapılandırılmadığında yalnızca demo/mock verisi gösterir; giriş yapılmışsa yukarıdaki sosyal alanlar RLS kapsamında sunucuda tutulur ve yalnızca kullanıcı ile onaylı arkadaşları tarafından okunabilir.

## 3. Verilerin aktarıldığı taraflar ve güvenlik

- **Yerel depolama:** IndexedDB (`lingua-studio-db`), yedek dosyası olarak kullanıcı cihazında.
- **Bulut yedek (opsiyonel):** Supabase (veritabanı + Storage) ve Upstash Redis (kısa ömürlü ayna). Erişim, kullanıcı JWT’si ve RLS politikalarıyla hesapla sınırlıdır. Sunucu sırları istemci paketine dahil edilmez.
- **Sosyal veriler (opsiyonel):** Aynı Supabase projesindeki `lingua_profiles`, `lingua_friendships`, `lingua_challenge_progress`, `lingua_activities`, `lingua_buddy_streaks` ve `lingua_social_seen` tabloları. Profil ve akış verileri yalnızca kullanıcı ve kabul edilmiş arkadaşları tarafından okunabilir; yazma işlemleri sahip kontrolü ve davet spam sınırı ile korunur.
- **Güncelleme kontrolü:** GitHub Releases API’sine yalnızca kullanıcı “Güncelleme kontrol et” dediğinde erişilir.
- **Satış/pazarlama amacıyla veri paylaşımı yapılmaz.**

## 4. Saklama süresi ve silme

- Yerel veriler, kullanıcı “Tüm verileri sil” diyene kadar cihazda kalır.
- Bulut yedek, kullanıcı hesabını veya yedeğini silene kadar saklanır; silme işlemi Supabase satırını, Storage dosyasını, Redis aynasını ve yeniden deneme kuyruğunu temizler ve silmeyi doğrular.
- Sosyal veriler, **Tüm verileri sil** ile profil, arkadaşlık, meydan okuma ilerlemesi, aktivite, buddy serisi ve okundu kayıtları dahil silinir; karşı tarafın buddy kaydı da tetikleyici ile temizlenir. Doğrulama başarısız olursa kullanıcı uyarılır.
- Yedek dosyası kullanıcı tarafından dışa aktarıldıysa, dosyanın cihaz/depolama ortamından silinmesi kullanıcının sorumluluğundadır.

## 5. Kullanıcı hakları (KVKK md. 11)

Kullanıcı; verilerinin işlenip işlenmediğini öğrenme, işlenmişse bilgi talep etme, eksik/yanlış verilerin düzeltilmesini isteme, silinmesini veya yok edilmesini isteme, otomatik sistemlerle veri işlenmesine itiraz etme ve zararın giderilmesini talep etme haklarına sahiptir.

Uygulama içinde **Ayarlar → Veri Yönetimi** yoluyla yedek indirilebilir, içe aktarma geri alınabilir ve tüm yerel/bulut veriler silinebilir. **Tüm verileri sil** seçildiğinde kullanıcıya ilerlemesinin sıfırlanacağını ve silinecek veri kategorilerini gösteren bir uyarı ekranı sunulur; açık rıza onayı verilmeden silme işlemi başlatılmaz. Bulut silme başarısız olursa kullanıcı açıkça uyarılır ve manuel kontrol yönlendirmesi gösterilir.

Başvurular `[E-POSTA — yayın öncesi doldurulacak]` adresine yapılabilir.

## 6. Çocuklar

Uygulama 18 yaşından küçük kullanıcılar için ebeveyn/velayet onayı olmadan kullanılmamalıdır. `[Yaş politikası ve okul kullanım senaryosu yayın öncesi netleştirilecek.]`

## 7. Değişiklikler

Bu metin güncellendiğinde uygulama sürümü ve güncelleme tarihi burada kaydedilir. Uygulama içindeki kısa aydınlatma metni bu belgeyle aynı kapsamı yansıtacak şekilde güncellenmelidir.
