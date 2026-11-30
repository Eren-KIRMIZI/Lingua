# Lingua — Kişisel İngilizce Öğrenme Stüdyosu

<p>
  <img src="https://img.shields.io/badge/s%C3%BCr%C3%BCm-1.1.1-1f4e3d?style=flat-square" alt="Sürüm 1.1.1" />
  <img src="https://img.shields.io/badge/seviye-A1%20%E2%80%93%20C2-3a7d44?style=flat-square" alt="CEFR A1-C2" />
  <img src="https://img.shields.io/badge/platform-Web%20%E2%80%A2%20Android%20(Capacitor)-2c3e50?style=flat-square" alt="Platform Web ve Android" />
  <img src="https://img.shields.io/badge/testler-82%2F82%20ge%C3%A7ti-2e8b57?style=flat-square" alt="82/82 test geçti" />
</p>

**Lingua**, Türkçe konuşan öğrenenler için sıfırdan tasarlanmış; **A1'den C2'ye** kadar kelime dağarcığını, dil bilgisini, konuşmayı, okumayı, yazmayı ve dinlemeyi tek bir çevrimdışı öncelikli mobil stüdyoda birleştiren kapsamlı bir İngilizce öğrenme uygulamasıdır.

Aralıklı tekrar (SRS) algoritması, Türkçe okunuş ve IPA desteği, Türk öğrencilerin sık düştüğü hatalara odaklanan Hata Defteri, 6 farklı çalışma modu ve öğrenilen kelimelerle büyüyen etkileşimli **3D Çiftlik** dünyasıyla dil öğrenimini düzenli, ölçülebilir ve keyifli bir alışkanlığa dönüştürür.

---

## İçindekiler

- [Proje Ne İşe Yarar?](#proje-ne-işe-yarar)
- [Modüller ve Mobil Ekran Görüntüleri](#modüller-ve-mobil-ekran-görüntüleri)
  - [Ana Sayfa ve Sosyal Akış](#ana-sayfa-ve-sosyal-akış)
  - [Kelimelerim ve Koleksiyonlar](#kelimelerim-ve-koleksiyonlar)
  - [Öğren Merkezi ve Çalışma Oturumları](#öğren-merkezi-ve-çalışma-oturumları)
  - [Müfredat, Dil Bilgisi ve Konuşma](#müfredat-dil-bilgisi-ve-konuşma)
  - [Okuma, Yazma ve Dinleme Stüdyoları](#okuma-yazma-ve-dinleme-stüdyoları)
  - [Konu Haritası, Öz Değerlendirme ve Hata Defteri](#konu-haritası-öz-değerlendirme-ve-hata-defteri)
  - [3D Çiftliğim](#3d-çiftliğim)
  - [Ayarlar, Veri Yönetimi ve İstatistikler](#ayarlar-veri-yönetimi-ve-istatistikler)
- [Teknoloji Yığını ve Mimari](#teknoloji-yığını-ve-mimari)
- [Kurulum ve Geliştirme](#kurulum-ve-geliştirme)
- [Veri Setleri ve Doğrulama](#veri-setleri-ve-doğrulama)
- [Mobil (Capacitor / Android)](#mobil-capacitor--android)
- [Ortam Değişkenleri](#ortam-değişkenleri)
- [Gizlilik ve Veri Yönetimi](#gizlilik-ve-veri-yönetimi)
- [Sosyal Öğrenme Önizlemesi](#sosyal-öğrenme-önizlemesi)
- [İçerik Durumu](#içerik-durumu)

---

## Proje Ne İşe Yarar?

- **Türkçe Odaklı İngilizce Eğitimi:** Her kelimede Türkçe anlam, Türkçe fonetik okunuş kılavuzu, IPA transkripsiyonu, eşdizimler (*collocations*), fiil çekimleri ve doğal örnek cümleler sunar.
- **Bilimsel Aralıklı Tekrar (SRS):** Öğrenme durumunu (`yeni`, `öğreniliyor`, `öğrenildi`, `zorlanılan`) takip eder; tekrar zamanı gelen kelimeleri unutma eşiğinden önce hatırlatır.
- **Tam Beceri Seti (7 Bağımsız Veri Yolu):** Kelime kartlarının yanında Dil Bilgisi Stüdyosu, Konuşma & Diyalog Stüdyosu, Dokun-Çevir Okuma Stüdyosu, Rehberli Yazma Stüdyosu, Sesli Dinleme Laboratuvarı ve Hata Defteri modüllerini içerir.
- **Oyunlaştırılmış İlerleme (3D Çiftlik):** Doğru cevaplar, öğrenilen yeni kelimeler, günlük hedefler ve seriler **Jeton** kazandırır; CEFR seviyeleri açıldıkça Three.js tabanlı izometrik 3D çiftlik büyür ve yeni hayvanlar, bitkiler, yapılar ve dekorasyonlarla özelleştirilir.
- **Çevrimdışı Öncelikli & Çoklu Platform:** Tüm kullanıcı ilerlemesi cihazda `IndexedDB` üzerinde saklanır; internet bağlantısı olmadan çalışır. İsteğe bağlı olarak Supabase bulut yedeği ve Android (Capacitor) derlemesi desteklenir.

---

## Modüller ve Mobil Ekran Görüntüleri

Aşağıdaki tüm ekran görüntüleri uygulamanın mobil görünümünden (`412×915`) birebir yakalanmıştır.

### Ana Sayfa ve Sosyal Akış

#### Ana Sayfa (`HomeScreen`)
<img src="docs/screenshots/01-home.png" width="280" alt="Ana Sayfa" />

Günün ilerleyişini tek bakışta sunar: günlük kelime hedefi halkası, aktif çalışma serisi (gün), arkadaş serisi özeti (*Buddy Streak*), sesli ve örnek cümleli **Günün Kelimesi** kartı, tekrar bekleyen kelimeler için tek dokunuşluk **Tekrara Başla** çağrısı, hızlı kısayollar ve alt tarafta 3D çiftlik durum özeti.

#### Arkadaşlar ve Buddy Streak (`FriendsScreen`)
<img src="docs/screenshots/14-friends.png" width="280" alt="Arkadaşlar" />

Ana Sayfa sağ üstteki arkadaşlar ikonundan açılır. Ortak çalışma serisini (*Buddy Streak*), çevrimiçi arkadaşların haftalık kelime hedeflerini, 7 günlük mini aktivite grafiklerini ve katılınabilecek haftalık meydan okumaları listeler. Supabase yapılandırılmadığında arayüz şeffaf biçimde **Önizleme** rozeti gösterir.

#### Arkadaş Ekleme ve Davet Kodu (`AddFriendScreen`)
<img src="docs/screenshots/14b-add-friend.png" width="280" alt="Arkadaş Ekle" />

Kullanıcı adı araması, tek dokunuşla kopyalanabilen kişisel davet kodu, gelen davetleri kabul/reddetme ve önerilen arkadaş listesi bu ekranda yönetilir.

#### Arkadaş Profili (`FriendProfileScreen`)
<img src="docs/screenshots/14c-friend-profile.png" width="280" alt="Arkadaş Profili" />

Seçilen arkadaşın toplam/öğrenilen kelime sayısını, haftalık çalışma temposunu, tamamladığı meydan okumaları, meydan okumaya davet etme ve çiftliğini ziyaret etme aksiyonlarını gösterir.

#### Arkadaşın Çiftliğini Ziyaret (`FriendFarmScreen`)
<img src="docs/screenshots/14d-friend-farm.png" width="280" alt="Arkadaşın Çiftliği" />

Arkadaşının çiftlik unvanını, sahnesini ve kurduğu dekorasyon listesini gezmeyi sağlar; tek tuşla kendi çiftliğine dönüş sunar.

---

### Kelimelerim ve Koleksiyonlar

#### Kelime Listesi ve Filtreleme (`VocabularyScreen`)
<img src="docs/screenshots/02-vocabulary.png" width="280" alt="Kelimelerim" />

Kayıtlı tüm kelimeleri anlık arama, hızlı filtre çipleri (`Tümü`, `Favoriler`, `A1–C2`), sıralama seçenekleri, liste/ızgara görünüm anahtarı, sesli okuma ve yeni kelime ekleme (`+ Kelime Ekle`) düğmesiyle yönetir.

#### Kelime Detayı (`WordDetailScreen`)
<img src="docs/screenshots/02b-word-detail.png" width="280" alt="Kelime Detayı" />

Bir kelimenin CEFR seviyesini, kelime türünü, SRS durumunu, Türkçe okunuşunu ve IPA bilgisini gösterir. Birincil anlamı, doğal eşdizimleri (*collocations*), düzensiz fiil çekim tablolarını (`V2`, `V3`, `-ing`), örnek cümleleri, eş/zıt anlamlıları ve kişisel tekrar listesine ekleme/düzenleme aksiyonlarını bir araya getirir.

#### Kelime Ekleme ve Düzenleme (`WordEditorScreen`)
<img src="docs/screenshots/02c-word-editor.png" width="280" alt="Kelime Ekle" />

**Hızlı** ve **Detaylı** mod seçenekleriyle kullanıcıya kendi İngilizce kelimesini, IPA telaffuzunu, kelime türünü, birden fazla anlamını, CEFR seviyesini, örnek cümlelerini ve koleksiyon atamasını ekleme veya güncelleme imkânı verir.

#### Koleksiyonlar (`CollectionsScreen`)
<img src="docs/screenshots/02d-collections.png" width="280" alt="Koleksiyonlar" />

Kelimeleri temalara ve hedeflere göre gruplar (`A2 Temel Geçiş`, `İş & Toplantı İngilizcesi`, `Akademik & B2–C1`, `Yazılım & Teknoloji`, `Phrasal Verbs & Zorlar` gibi hazır paketler veya kullanıcının kendi oluşturduğu özel koleksiyonlar). Her kartta toplam kelime sayısı ve öğrenilme yüzdesi yer alır.

#### Koleksiyon Detayı (`CollectionDetailScreen`)
<img src="docs/screenshots/02e-collection-detail.png" width="280" alt="Koleksiyon Detayı" />

Bir koleksiyonun içindeki tüm kelimeleri listeler, koleksiyonun tamamlanma ilerlemesini gösterir ve tek dokunuşla **Bu Koleksiyonu Çalış** oturumu başlatır.

---

### Öğren Merkezi ve Çalışma Oturumları

#### Öğren Merkezi (`LearnScreen`)
<img src="docs/screenshots/03-learn.png" width="280" alt="Öğren Merkezi" />

Tüm öğrenme modüllerinin ana üssüdür. Üst bölümde çoklu CEFR seviye seçicili günlük özet kartı, tekrar bekleyen/yeni/zor kelime sayıları ve **Akıllı Tekrarı Başlat** düğmesi; alt bölümde ise yol haritası, dil bilgisi, konuşma, okuma, yazma, dinleme, konu haritası, yeterliliklerim, seviye belirleme, hata defteri ve 6 çalışma modu yer alır.

#### Çalışma Oturumu Ayarları (`SessionSetupScreen`)
<img src="docs/screenshots/03b-session-setup.png" width="280" alt="Çalışma Ayarları" />

Oturumu kişiselleştirmeyi sağlar: çalışma modu (`Hafıza Kartları`, `Anlam Testi`, `Ters Anlam Testi`, `Yazma Testi`, `Dinleme Testi`, `Eşleştirme`, `Cümle Tamamlama`), kelime kaynağı, koleksiyon filtresi, CEFR seviyesi ve oturumdaki kelime sayısı burada ayarlanır.

#### Aktif Çalışma Oturumu — Ön Yüz (`SessionScreen`)
<img src="docs/screenshots/03c-session.png" width="280" alt="Çalışma Oturumu Ön Yüz" />

Dikkat dağıtmayan tam ekran kart arayüzüdür. Üst ilerleme çubuğu, CEFR seviyesi, kelime türü, telaffuz (Türkçe okunuş + IPA) ve sesli dinleme düğmesini sunar.

#### Aktif Çalışma Oturumu — Arka Yüz ve SRS Puanlama (`SessionScreen`)
<img src="docs/screenshots/03d-session-flipped.png" width="280" alt="Çalışma Oturumu Arka Yüz" />

Kart çevrildiğinde Türkçe anlamı, doğal kalıpları ve çift dilli örnek cümleyi gösterir. Alttaki 4 dereceli SRS butonları (`Tekrar`, `Zorlandım`, `Bildim`, `Çok kolaydı`) bir sonraki tekrar aralığını hesaplar ve çiftlik jetonu kazandırır.

---

### Müfredat, Dil Bilgisi ve Konuşma

#### Seviye Yol Haritası (`LevelRoadmapScreen`)
<img src="docs/screenshots/04-roadmap.png" width="280" alt="Seviye Yol Haritası" />

A1'den C2'ye kadar her seviyedeki kelime, dil bilgisi, konuşma, okuma, yazma, dinleme ve hata defteri kayıt sayılarını tek bakışta sunar; her modüle ve seviyeye özel konu paketine doğrudan geçiş sağlar.

#### Konu Paketi (`TopicPackScreen`)
<img src="docs/screenshots/04b-topic-pack.png" width="280" alt="Konu Paketi" />

Seçilen CEFR seviyesi veya tema altında tüm becerilerden (dil bilgisi, okuma, yazma, dinleme, konuşma) gelen kayıtları konu başlıklarına göre gruplayarak tek bir çalışma paketinde toplar.

#### Dil Bilgisi Stüdyosu — Ders Listesi (`GrammarScreen`)
<img src="docs/screenshots/05-grammar.png" width="280" alt="Dil Bilgisi Listesi" />

A1–C2 gramer derslerini seviye ve konu kategorisi filtreleriyle listeler; Türkçe düşünme biçimiyle karşılaştırmalı açıklamalar sunar.

#### Dil Bilgisi Stüdyosu — Ders Detayı (`GrammarScreen`)
<img src="docs/screenshots/05b-grammar-lesson.png" width="280" alt="Dil Bilgisi Ders Detayı" />

Her ders kartı kazanım hedefini, iletişim işlevini, formül özetini, temel kuralları, sesli örnek cümleleri, Türk öğrenenlerin sık yaptığı hataları, bağlantılı kelimeleri ve anında geri bildirimli mini alıştırmaları içerir.

#### Konuşma & Diyalog Stüdyosu — Senaryo Listesi (`SpeakingScreen`)
<img src="docs/screenshots/06-speaking.png" width="280" alt="Konuşma Pratiği Listesi" />

Tanışma, kafe siparişi, yol tarifi, alışveriş, otel girişi, iş mülakatı ve teknik toplantılar gibi gerçek hayat senaryolarını A1–C2 aralığında ve alan kategorileriyle sunar.

#### Konuşma & Diyalog Stüdyosu — Diyalog Detayı (`SpeakingScreen`)
<img src="docs/screenshots/06b-speaking-lesson.png" width="280" alt="Konuşma Dersi Detayı" />

Anahtar konuşma kalıplarını, Türkçe fonetik okunuş ve IPA desteğiyle sesli dinleme butonlarını, örnek diyaloğu, Türkçe çeviri aç/kapa anahtarını ve gölgeleme (*shadowing*) ipuçlarını barındırır.

---

### Okuma, Yazma ve Dinleme Stüdyoları

#### Reading Studio — Metin Kütüphanesi (`ReadingLibraryScreen`)
<img src="docs/screenshots/07-reading.png" width="280" alt="Reading Studio Listesi" />

A1–C2 seviyelerine göre filtrelenebilen okuma parçalarını, tahmini okuma süresini, odak kelime sayısını ve tamamlanma durumunu listeler.

#### Reading Studio — Etkileşimli Metin Okuma (`ReadingTextScreen`)
<img src="docs/screenshots/07b-reading-detail.png" width="280" alt="Reading Studio Detay" />

Metni sesli dinleme, Türkçe çeviriyi açıp kapatma, metin içindeki herhangi bir kelimeye dokunarak anında anlamını görme, odak kelimeler/ilgili gramer konuları ve anlama sorularını içerir.

#### Yazma Stüdyosu — Görev Listesi (`WritingLibraryScreen`)
<img src="docs/screenshots/08-writing.png" width="280" alt="Yazma Stüdyosu Listesi" />

Seviyelere göre sınıflandırılmış rehberli yazma görevlerini konu etiketi ve hedef kelime sayısıyla birlikte sunar.

#### Yazma Stüdyosu — Görev ve Kontrol Listesi (`WritingTaskScreen`)
<img src="docs/screenshots/08b-writing-detail.png" width="280" alt="Yazma Stüdyosu Detay" />

Otomatik puanlama baskısı olmadan adım adım yazma planı, öz değerlendirme kontrol listesi, örnek cevap görünümü ve görevi tamamlama akışı sunar.

#### Dinleme Laboratuvarı — Parça Listesi (`ListeningLibraryScreen`)
<img src="docs/screenshots/09-listening.png" width="280" alt="Dinleme Laboratuvarı Listesi" />

Günlük konuşmalardan kısa anlatılara kadar A1–C2 dinleme parçalarını soru sayılarıyla listeler.

#### Dinleme Laboratuvarı — Sesli Dinleme ve Transkript (`ListeningItemScreen`)
<img src="docs/screenshots/09b-listening-detail.png" width="280" alt="Dinleme Laboratuvarı Detay" />

Metni cihaz seslendirmesiyle dinleme, çoktan seçmeli anlama sorularını yanıtlama, odak kelimeleri inceleme ve istendiğinde transkripti açma özellikleri sunar.

---

### Konu Haritası, Öz Değerlendirme ve Hata Defteri

#### Konu Haritası ve Tema Paketleri (`TopicsScreen`)
<img src="docs/screenshots/10-topics.png" width="280" alt="Konu Haritası" />

Müfredattaki 24 Lingua tema paketini ve tüm becerilerdeki konu başlıklarını A1–C2 seviyesine göre tek ekranda toplar.

#### Yeterliliklerim / Can-Do Öz Değerlendirme (`CanDoScreen`)
<img src="docs/screenshots/10b-cando.png" width="280" alt="Yeterliliklerim" />

Her seviye için sunulan Can-Do ifadelerini (`Anlama`, `Etkileşim`, `Sözlü Anlatım`, `Yazma`, `Aracılık`, `Stratejiler`) öğrencinin kendi değerlendirmesi (`Henüz değil`, `Gelişiyor`, `Rahatım`) için cihazda tutar; resmî sertifika veya otomatik puan üretmez.

#### Seviye Belirleme Testi (`PlacementScreen`)
<img src="docs/screenshots/11-placement.png" width="280" alt="Seviye Belirleme Testi" />

Kelime ve gramer sorularıyla uyarlanır kısa örnekleme testi çalıştırarak kullanıcının başlangıç CEFR seviyesini tahmin etmeye yardımcı olur.

#### Hata Defteri & Sahte Dostlar (`MistakesScreen`)
<img src="docs/screenshots/12-mistakes.png" width="280" alt="Hata Defteri" />

Türkçe düşünmekten kaynaklanan yaygın hataları, *False Friends* (sahte dost kelimeler), edat/zaman/gramer tuzaklarını ve kullanıcının kendi eklediği kişisel düzeltmeleri yanlış/doğru karşılaştırması ve seslendirmesiyle sunar.

---

### 3D Çiftliğim

#### 3D İzometrik Çiftlik Sahnesi (`LinguaFarm3D`)
<img src="docs/screenshots/13-farm.png" width="280" alt="3D Çiftlik" />

Three.js ile oluşturulmuş etkileşimli 3D çiftlik alanıdır. Ortadaki verandalı kır evi, bahçe çitleri, sebze tarhları, taş yollar, nilüferli ve sandallı gölet, rüzgârda sallanan çiçekler/çimenler ve çevredeki tepelerle canlı bir vadi oluşturur. Sağ üstten **Sabah / Gündüz / Gün Batımı / Gece** atmosferi seçilebilir; parmakla döndürme, yakınlaştırma, kaydırma ve yeni öğe yerleştirme desteklenir. Öğrenilen kelime sayısı arttıkça çiftlik rütbesi ve CEFR kademesi (`A1` → `C2`) yükselir.

#### Çiftlik Mağazası (`LinguaFarm3D` — Shop Drawer)
<img src="docs/screenshots/13b-farm-shop.png" width="280" alt="Çiftlik Mağazası" />

Ekranın altından açılan mağaza çekmecesi `Hayvanlar`, `Bitkiler`, `Yapılar` ve `Dekorasyon` kategorilerini barındırır. Öğrencinin kazandığı Jetonlar ve ulaştığı CEFR seviyesi doğrultusunda açılan öğeler (köpek, tavuk kümesi, kedi, ördek, koyun, inek, arı kovanı, ağaçlar, sera, yel değirmeni, çardak vb.) satın alınıp sahneye yerleştirilebilir, döndürülebilir veya yeri değiştirilebilir.

---

### Ayarlar, Veri Yönetimi ve İstatistikler

#### Ayarlar — Görünüm ve Öğrenme (`SettingsScreen`)
<img src="docs/screenshots/15-settings.png" width="280" alt="Ayarlar" />

Arayüz ve anlam dili (`TR` / `EN`), günlük kelime hedefi, yazma toleransı, açık/koyu/sistem teması, 6 farklı renk paleti, yazı boyutu ölçeği, hatırlatma bildirimleri ve widget önizlemesi buradan yönetilir.

#### Ayarlar — Bulut Senkronizasyonu ve Veri Yönetimi (`SettingsScreen`)
<img src="docs/screenshots/15b-settings-more.png" width="280" alt="Ayarlar Veri Yönetimi" />

Yerel/Bulut senkronizasyon durumunu, JSON yedek dışa/içe aktarmayı (`version: 2` ve geriye dönük `version: 1` / `v3` uyumu), CSV kelime aktarımını, IndexedDB depolama özetini, KVKK aydınlatma özetini, örnek veri kaldırmayı ve rıza onaylı **Tüm verileri sil** akışını içerir.

#### İstatistikler (`StatsScreen`)
<img src="docs/screenshots/16-stats.png" width="280" alt="İstatistikler" />

7 gün, 30 gün, 90 gün ve tüm zamanlar pencerelerinde toplam/öğrenilen kelime sayısını, tekrar bekleyen kelimeleri, hatırlama oranını, haftalık öğrenme çubuk grafiğini, kelime durumu dağılımını ve en çok zorlanılan kelimeleri görselleştirir.

---

## Teknoloji Yığını ve Mimari

| Katman | Teknoloji |
| :--- | :--- |
| **Arayüz** | React 18, TypeScript 5, Vite 6, Lucide Icons |
| **Durum Yönetimi & Depolama** | Zustand 5 + özel coalescing `IndexedDB` (`idbStorage`) persist katmanı |
| **3D Sahne & Grafik** | Three.js (`OrbitControls`, `BufferGeometryUtils`, procedural sky/wind shaders) |
| **Mobil Paketleme** | Capacitor 7 (Android), `@capacitor-community/text-to-speech`, `@capacitor/local-notifications` |
| **İsteğe Bağlı Bulut** | Supabase (`@supabase/supabase-js` + RLS) & Upstash Redis rate limit |
| **Tipografi** | Fraunces, Plus Jakarta Sans, JetBrains Mono (yerel Fontsource paketleri) |

### Proje Dizin Yapısı

```text
Lingua/
├── src/
│   ├── app/             # Uygulama kabuğu ve navigasyon (App.tsx, navigation.ts)
│   ├── core/            # Zustand store, SRS motoru, built-in pack yükleyici, backup, cloudSync, ses
│   ├── features/        # Modül ekranları (home, vocabulary, learning, farm, social, stats, settings...)
│   ├── localization/    # Türkçe (tr.ts) ve İngilizce (en.ts) tam sözlükler
│   ├── shared/          # Ortak UI bileşenleri (TopBar, Modal, Badge, ProgressRing...)
│   └── theme/           # Özellik bazlı ayrıştırılmış CSS modülleri
├── public/
│   └── data/            # Üretilmiş parça (shard) veri setleri ve indeks dosyaları
├── data/                # Kaynak müfredat raporları ve doğrulama çıktıları
├── scripts/             # Veri doğrulama, kalite denetimi, test ve benchmark scriptleri
├── tests/               # 18 regresyon test paketi (toplam 82 test)
├── android/             # Capacitor Android projesi
├── supabase/            # RLS ve sosyal/yedekleme SQL şeması
└── docs/                # Ekran görüntüleri, KVKK taslağı, imzalama ve performans dokümanları
```

---

## Kurulum ve Geliştirme

```bash
npm install
npm run dev
```

Üretim derlemesi ve önizleme:

```bash
npm run build
npm run preview
```

PowerShell'de `npm.ps1` çalıştırma politikası engelleniyorsa doğrudan Node komutları kullanılabilir:

```bash
node node_modules/typescript/bin/tsc -b
node node_modules/vite/bin/vite.js build
```

Testleri çalıştırmak için:

```bash
npm test
# veya: node scripts/run_tests.mjs
```

### Tek Doğrulama Akışı

```bash
npm run check
# veya: node scripts/check_all.mjs
```

Tek komut TypeScript derlemesi, veri üreticileri, şema/referans/provenance denetimi, `themes`/`cando` doğrulaması, müfredat denetimi, secret taraması, 82 regresyon testi ve üretilmiş dosyaların `HEAD` ile senkron kontrolünü çalıştırır. Production build tüm veri üreticilerinden **sonra** çalışır.

Performans ölçümü (salt okunur, rapor üretir):

```bash
node --expose-gc scripts/benchmark_vocab_load.mjs
# veya: npm run bench:vocab
```

Ölçüm protokolü, eşikler ve gerçek cihaz sonuçları için [docs/PERFORMANCE_MEASUREMENT.md](docs/PERFORMANCE_MEASUREMENT.md) dosyasına bakabilirsiniz.

---

## Veri Setleri ve Doğrulama

Yedi bağımsız A1–C2 veri yolu bulunur: `vocab`, `grammar`, `speaking`, `reading`, `mistakes`, `writing`, `listening`. Konu Haritası (`TopicsScreen`), grammar/speaking/reading/writing/listening konularını seviye bazında toplayan bir görünümdür; ayrı bir veri seti değildir. Seviye Yol Haritası ve Konu Paketi ekranları bu modüllere seviye/konu bazında gezinme sağlar.

Şemayı ve referansları doğrulamak için:

```bash
node scripts/build_and_validate_dataset.mjs
```

Kelime içeriği kalitesini (tanım, anlam, örnek, IPA, collocation, yineleme) denetlemek için:

```bash
node scripts/audit_vocab_quality.mjs
```

Müfredat referans dosyaları `data/reference/` altında, kaynak atıf bilgisi `docs/CURRICULUM_ATTRIBUTION.md` içindedir. Manuel P0 seviye inceleme kuyruğu için:

```bash
npm run export:review-queue -- --out reviews/p0-cefr-queue.csv
```

---

## Mobil (Capacitor / Android)

Android kaynak dosyaları depoda tutulur; `dist`, `node_modules`, `local.properties`, keystore dosyaları ve `android/app/src/main/assets/public/` gibi üretilmiş veya yerel dosyalar commit edilmez. Web varlıklarını Android projesine eşitlemek için:

```bash
npm run build
npx cap sync android
```

GitHub Actions'ta `.github/workflows/ci.yml` içindeki `android` işi her derlemede API 36 için imzasız debug APK üretir; imzalama secret'ları tanımlıysa imzalı AAB de üretir (bkz. `docs/ANDROID_SIGNING_CHECKLIST.md`).

---

## Ortam Değişkenleri

`.env.example` dosyasını `.env.local` olarak kopyalayıp değerleri doldurun.

- `VITE_` ile başlayan değerler istemciye dahil olur; yalnızca herkese açık Supabase anon anahtarı gibi güvenli değerler kullanın.
- `SUPABASE_SERVICE_ROLE_KEY`, `UPSTASH_REDIS_REST_TOKEN` ve `PING_SECRET` gibi sunucu sırlarını asla `VITE_` ile prefixlemeyin ve depoya eklemeyin. `/api/backup` artık `SUPABASE_ANON_KEY` + kullanıcı JWT'siyle RLS kapsamında çalışır.
- `.env`, `.env.*` ve özel anahtar dosyaları `.gitignore` tarafından hariç tutulur.

---

## Gizlilik ve Veri Yönetimi

- Uygulama çevrimdışı çalışır; veriler cihazda `IndexedDB` üzerinde tutulur. Supabase yalnızca `.env.local` içinde public anon anahtarlarla yapılandırıldığında bulut yedekleme açılır.
- **Ayarlar → Veri Yönetimi** bölümünden JSON yedek dışa aktarılabilir, birleştirme/değiştirme ile içe aktarılabilir ve kelime listesi CSV olarak indirilebilir. İçe aktarmadan sonra **Son içe aktarmayı geri al** seçeneği önceki durumu geri yükler.
- KVKK aydınlatma metni taslağı `docs/PRIVACY_KVKK.md` içindedir ve Ayarlar ekranında kısa özeti gösterilir.
- `/api/backup` IP, kullanıcı ve silme işlemleri için sabit-pencere rate limit uygular; web dağıtımında `vercel.json` CSP ve güvenlik başlıklarını tanımlar.
- Yerel kayıtlar 250 ms'lik birleştirme penceresinde yazılır; `pagehide` / sekme gizlenince bekleyen yazı hemen tamamlanır.
- **Tüm verileri sil** işlemi açık rıza onay kutusu işaretlenmeden etkinleşmez; onay sonrası yerel verileri, bekleyen bulut kuyruğunu ve hesap bağlıysa Supabase + Storage + Redis verilerini temizleyip silme yanıtını doğrular.
- Depoda secret taraması `npm run scan:secrets` ile yapılır (`data/secret-scan-report.json`).

---

## Sosyal Öğrenme Önizlemesi

Ana Sayfa sağ üstteki arkadaşlar ikonu **Arkadaşlar** ekranını açar; alt navigasyon değişmez. `Buddy Streak`, arkadaşlar, haftalık meydan okumalar, aktivite akışı, arkadaş profili ve çiftlik ziyareti `socialRepository.ts` üzerinden okunur.

- Supabase yapılandırılmış ve kullanıcı giriş yapmışsa gerçek veri kullanılır.
- Yapılandırılmamışsa `mockSocialData` kullanılır ve tüm sosyal yüzeyler (Ana Sayfa buddy kartı, Arkadaşlar, Arkadaş Ekle, Arkadaş Profili, Arkadaş Çiftliği) ortak `PreviewBadge` bileşeniyle **Önizleme** rozeti gösterir.
- Sosyal veriler `supabase/schema.sql` içindeki RLS politikalarını ve davet kodu spam sınırını (saatte en fazla 10 istek) kullanır.

---

## İçerik Durumu

- `tsc --noEmit`: 0 hata
- Regresyon testleri (`node scripts/run_tests.mjs`): **18 paket, 82/82 test geçti**
- Otomatik raporlar (`data/curriculum-alignment-report.md`, `data/learning-objectives-report.md`, `data/p0-review-report.md`, `data/p9-validation-report.json`, `data/provenance-report.json`): provenance `unverified: 0`, secret taramasında 0 bulgu, `themes`/`cando` doğrulamasında 0 hata.
- 388 ders kaydında (`145` grammar + `99` speaking + `72` writing + `72` listening) `1552/1552` hedef alanı dolu; 24 Lingua editörel teması ve 36 Can-Do öz değerlendirme ifadesi yer alır.
