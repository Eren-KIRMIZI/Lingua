#!/usr/bin/env node
/* Original Lingua reading texts for the P5b curriculum expansion. */
import { r } from './lib/content_builders.mjs';

export default [
  // ── A1 (+2) ────────────────────────────────────────────────────────────────
  r([
    'read-a1-03', 'A1', 'At the market', 'Pazarda', 'food', 2,
    [
      'On Saturday, Deniz goes to the market with her mother. They buy bread, apples and a bottle of water. The market is near their home, so they walk there.',
      'Her mother has a small bag. Deniz puts the bread and the apples in it. They pay with cash and then drink a coffee at a small café.',
    ],
    [
      'Cumartesi günü Deniz annesiyle pazara gider. Ekmek, elma ve bir şişe su alırlar. Pazar evlerinin yakınında olduğu için oraya yürüyerek giderler.',
      'Annesinin küçük bir çantası var. Deniz ekmeği ve elmaları içine koyar. Nakit ödeme yapar, sonra küçük bir kafede kahve içerler.',
    ],
    ['market', 'bread', 'apple', 'water', 'coffee'],
    ['gram-nouns-a1', 'gram-tenses-a1-present'],
    [
      ['q1', 'Deniz pazara kimle gider?', ['Annesiyle.', 'Arkadaşıyla.', 'Öğretmeniyle.'], 0, '"goes to the market with her mother" ifadesi yol arkadaşını gösterir.'],
      ['q2', 'Nasıl ödeme yaparlar?', ['Kartla.', 'Nakit.', 'Telefonla.'], 1, '"They pay with cash" cümlesi ödeme biçimini verir.'],
    ],
  ]),

  r([
    'read-a1-04', 'A1', 'My neighbourhood', 'Mahallem', 'community', 2,
    [
      'I live in a small neighbourhood near the station. There is a park, a school and two shops on my street. My friend lives in the same street.',
      'Every morning, people walk to the park with their dogs. In the afternoon, children play there. I like this place because it is quiet and friendly.',
    ],
    [
      'İstasyonun yakınında küçük bir mahallede yaşıyorum. Sokağımda bir park, bir okul ve iki dükkân var. Arkadaşım aynı sokakta oturuyor.',
      'Her sabah insanlar köpekleriyle parka yürür. Öğleden sonra çocuklar orada oynar. Burayı seviyorum çünkü sessiz ve samimi.',
    ],
    ['neighbourhood', 'station', 'friend', 'people', 'park'],
    ['gram-there-is-a1', 'gram-prep-a1-time-place'],
    [
      ['q1', 'Sokakta kaç dükkân var?', ['Bir.', 'İki.', 'Üç.'], 1, '"two shops on my street" dükkân sayısını verir.'],
      ['q2', 'İnsanlar sabah parka neyle gider?', ['Köpekleriyle.', 'Bisikletle.', 'Trenle.'], 0, '"walk to the park with their dogs" ifadesi cevabı içerir.'],
    ],
  ]),

  // ── A2 (+2) ────────────────────────────────────────────────────────────────
  r([
    'read-a2-03', 'A2', 'A trip to the coast', 'Sahile yolculuk', 'travel', 3,
    [
      'Last summer, our family took a train to the coast. We bought our tickets a week before the trip. The journey took four hours, and my brother slept for most of it.',
      'At the station, a woman helped us find the right platform. In the afternoon we walked along the beach and had dinner in a small restaurant. I took photos of the sea and the old town.',
    ],
    [
      'Geçen yaz ailemiz sahile trenle gitti. Yolculuktan bir hafta önce biletlerimizi aldık. Yolculuk dört saat sürdü ve kardeşimin çoğunda uyudu.',
      'İstasyonda bir kadın doğru peronu bulmamıza yardım etti. Öğleden sonra sahil boyunca yürüdük ve küçük bir restoranda akşam yemeği yedik. Denizin ve eski şehrin fotoğraflarını çektim.',
    ],
    ['station', 'ticket', 'train', 'coast', 'help'],
    ['gram-tenses-a2-past', 'gram-prep-a2'],
    [
      ['q1', 'Biletleri ne zaman aldılar?', ['Yolculuktan bir hafta önce.', 'Yolculuk günü.', 'Yolculuktan sonra.'], 0, '"a week before the trip" zamanı net biçimde belirtir.'],
      ['q2', 'İstasyonda kim yardım etti?', ['Bir kadın.', 'Bir çocuk.', 'Bir sürücü.'], 0, '"a woman helped us find the right platform" cevabı verir.'],
    ],
  ]),

  r([
    'read-a2-04', 'A2', 'A garden for everyone', 'Herkes için bir bahçe', 'environment', 3,
    [
      'Last spring, our street started a small garden. People brought plants and water, and a local shop gave us free seeds. Everyone worked for two hours on Saturday.',
      'Now the garden has tomatoes and flowers. Children water the plants after school, and older neighbours sit there in the evening. The street is greener and quieter than before.',
    ],
    [
      'Geçen ilkbaharda sokağımız küçük bir bahçe kurdu. İnsanlar bitki ve su getirdi, yerel bir dükkân bize ücretsiz tohum verdi. Cumartesi günü herkes iki saat çalıştı.',
      'Şimdi bahçede domatesler ve çiçekler var. Çocuklar okuldan sonra bitkileri suluyor, yaşlı komşular akşamları orada oturuyor. Sokak eskisinden daha yeşil ve daha sessiz.',
    ],
    ['garden', 'plant', 'water', 'people', 'time'],
    ['gram-tenses-a2-past', 'gram-adj-adv-a2'],
    [
      ['q1', 'Dükkân ne verdi?', ['Ücretsiz tohum.', 'Yeni bir bitki.', 'Bir su borusu.'], 0, '"a local shop gave us free seeds" ifadesi cevabı içerir.'],
      ['q2', 'Bahçe şimdi nasıl?', ['Eskisinden daha gürültülü.', 'Eskisinden daha yeşil.', 'Eskisinden daha küçük.'], 1, '"greener and quieter than before" karşılaştırmayı verir.'],
    ],
  ]),

  // ── B1 (+3) ────────────────────────────────────────────────────────────────
  r([
    'read-b1-03', 'B1', 'Cooking for a crowd', 'Kalabalık için yemek', 'food', 3,
    [
      'Every year, our neighbourhood organises a dinner for new families. Volunteers cook at home and bring their dishes to a community hall. Nobody is paid; people simply enjoy helping.',
      'Last week, I made a large pot of soup. I had never cooked for so many people before, so I asked my aunt for advice. In the end, the soup finished first and the recipes were shared by everyone.',
    ],
    [
      'Her yıl mahallemiz yeni aileler için bir akşam yemeği düzenler. Gönüllüler evde yemek yapar ve yemeklerini bir topluluk salonuna getirir. Kimseye para ödenmez; insanlar yardım etmekten hoşlanır.',
      'Geçen hafta büyük bir tencere çorba yaptım. Daha önce bu kadar insan için hiç yemek yapmamıştım, bu yüzden teyzemden tavsiye istedim. Sonuçta çorba ilk biten yemek oldu ve tarifler herkes tarafından paylaşıldı.',
    ],
    ['food', 'people', 'help', 'question', 'work'],
    ['gram-passive-b1-b2', 'gram-tenses-b1-perfect'],
    [
      ['q1', 'Gönüllüler yemekleri nerede hazırlıyor?', ['Evlerinde.', 'Bir restoranda.', 'Okulda.'], 0, '"Volunteers cook at home" ifadesi yeri gösterir.'],
      ['q2', 'Anlatıcı neden teyzesine danıştı?', ['Daha önce kalabalık için yemek yapmadığı için.', 'Tarifini unuttuğu için.', 'Çorbayı sevmediği için.'], 0, '"I had never cooked for so many people before" gerekçeyi verir.'],
    ],
  ]),

  r([
    'read-b1-04', 'B1', 'Choosing a phone plan', 'Telefon planı seçmek', 'technology', 3,
    [
      'I wanted to change my phone plan, but the options were confusing. One company offered unlimited messages; another one was cheaper but had less data. I wrote down the prices and compared them at home.',
      'A friend told me to check the coverage map before signing. I did that and discovered that the cheap plan would not work in my neighbourhood. In the end, I chose the more expensive one and I have never regretted it.',
    ],
    [
      'Telefon planımı değiştirmek istedim ama seçenekler kafa karıştırıcıydı. Bir şirket sınırsız mesaj sunuyordu; diğeri daha ucuzdu ama daha az veri vardı. Fiyatları yazıp evde karşılaştırdım.',
      'Bir arkadaşım imza atmadan önce kapsama haritasını kontrol etmemi söyledi. Bunu yaptım ve ucuz planın mahallemde çalışmayacağını gördüm. Sonuçta daha pahalı olanı seçtim ve hiç pişman olmadım.',
    ],
    ['phone', 'decision', 'problem', 'question', 'money'],
    ['gram-verbs-b1', 'gram-reported-b1'],
    [
      ['q1', 'Anlatıcı fiyatları nerede karşılaştırdı?', ['Dükkânda.', 'Evde.', 'Telefonda.'], 1, '"compared them at home" yeri belirtir.'],
      ['q2', 'Ucuz planın sorunu neydi?', ['Mahallede çalışmıyordu.', 'Hiç mesajı yoktu.', 'Çok pahalıydı.'], 0, '"would not work in my neighbourhood" cevabı verir.'],
    ],
  ]),

  r([
    'read-b1-05', 'B1', 'A first week at work', 'İşte ilk hafta', 'work', 3,
    [
      'My first week at the new job was busy. Everyone was friendly, but I had many questions about the system. My manager asked me to write them down and promised to answer them on Friday.',
      'By Wednesday, I had already learned the basic steps. I still made a small mistake in a report, but a colleague showed me how to fix it quickly. Now I feel more confident about asking for help.',
    ],
    [
      'Yeni işimdeki ilk haftam yoğundu. Herkes arkadaş canlısıydı ama sistemle ilgili birçok sorum vardı. Yöneticim bunları yazmamı istedi ve cuma günü cevaplayacağına söz verdi.',
      'Çarşamba gününe kadar temel adımları öğrenmiştim. Yine de bir raporda küçük bir hata yaptım ama bir meslektaşım bunu hızlıca nasıl düzelteceğimi gösterdi. Şimdi yardım istemek konusunda daha güvenli hissediyorum.',
    ],
    ['work', 'question', 'report', 'help', 'people'],
    ['gram-tenses-b1-perfect', 'gram-reported-b1'],
    [
      ['q1', 'Yönetici soruları ne zaman cevaplayacaktı?', ['Pazartesi.', 'Cuma.', 'Çarşamba.'], 1, '"promised to answer them on Friday" günü belirtir.'],
      ['q2', 'Anlatıcı hatasını nasıl düzeltti?', ['Bir meslektaşı gösterdi.', 'Kendi başına buldu.', 'Yönetici düzeltti.'], 0, '"a colleague showed me how to fix it" cevabı içerir.'],
    ],
  ]),

  // ── B2 (+3) ────────────────────────────────────────────────────────────────
  r([
    'read-b2-03', 'B2', 'Decisions in a remote team', 'Dağınık ekipte kararlar', 'technology', 4,
    [
      'Our team works in four cities, so most decisions are made online. At first, meetings lasted too long because everyone spoke in turn. Now we share a short note before the call and discuss only the open questions.',
      'Last month, a decision was reversed after someone had spotted an old figure in the report. Since then, every document is checked by two people before it is shared. It takes more time, but the team trusts the result.',
    ],
    [
      'Ekibimiz dört şehirde çalışıyor, bu yüzden kararların çoğu çevrimiçi alınıyor. Başlangıçta toplantılar çok uzun sürüyordu çünkü herkes sırayla konuşuyordu. Şimdi görüşmeden önce kısa bir not paylaşıyor ve sadece açık soruları tartışıyoruz.',
      'Geçen ay raporda eski bir rakam fark edildikten sonra bir karar geri alındı. O zamandan beri her belge paylaşılmadan önce iki kişi tarafından kontrol ediliyor. Daha fazla zaman alıyor ama ekip sonuca güveniyor.',
    ],
    ['team', 'meeting', 'decision', 'report', 'result'],
    ['gram-passives-b2', 'gram-tenses-b2-past-perfect'],
    [
      ['q1', 'Toplantılar başlangıçta neden uzun sürüyordu?', ['Herkes sırayla konuştuğu için.', 'Bağlantı kötü olduğu için.', 'Karar çok karmaşık olduğu için.'], 0, '"everyone spoke in turn" nedeni verir.'],
      ['q2', 'Belgeler şimdi kaç kişi tarafından kontrol ediliyor?', ['Bir kişi.', 'İki kişi.', 'Üç kişi.'], 1, '"checked by two people" sayıyı belirtir.'],
    ],
  ]),

  r([
    'read-b2-04', 'B2', 'How we remember words', 'Kelimeleri nasıl hatırlarız', 'academic', 4,
    [
      'A recent study suggests that people remember a list better when they say it aloud. Researchers asked two groups to learn the same words; one group read them silently, while the other repeated them. The results were surprisingly different.',
      'However, the effect was smaller for words that learners did not understand. This means that repetition helps only when the meaning is already clear. Teachers who rely on drilling alone may therefore miss the real problem.',
    ],
    [
      'Yakın tarihli bir çalışma, insanların bir listeyi yüksek sesle söylediklerinde daha iyi hatırladığını öne sürüyor. Araştırmacılar iki gruba aynı kelimeleri öğretmiş; bir grup sessizce okurken diğeri tekrar etmiş. Sonuçlar şaşırtıcı biçimde farklıydı.',
      'Ancak öğrenenlerin anlamadığı kelimelerde etki daha küçüktü. Bu, tekrarın yalnızca anlam zaten açıksa yardımcı olduğu anlamına gelir. Sadece tekrar çalıştırmaya dayanan öğretmenler gerçek sorunu gözden kaçırabilir.',
    ],
    ['research', 'evidence', 'result', 'language', 'study'],
    ['gram-reported-b2', 'gram-attitudinal-b2'],
    [
      ['q1', 'İki grup neyi aynı şekilde yaptı?', ['Aynı kelimeleri öğrendiler.', 'Aynı sesle okudular.', 'Aynı süre uyudular.'], 0, '"learn the same words" ortak noktayı verir.'],
      ['q2', 'Tekrar ne zaman daha az işe yarar?', ['Anlam açıkken.', 'Anlam belirsizken.', 'Kelimeler kısayken.'], 1, '"words that learners did not understand" koşulu gösterir.'],
    ],
  ]),

  r([
    'read-b2-05', 'B2', 'The market moves outward', 'Pazar taşınıyor', 'food', 4,
    [
      'For years, the city market was held in the main square. Traders arrived before sunrise and packed their stalls by noon. Last year, the council moved it to a covered building near the station.',
      'Many customers complained at first, but the new hall has cleaner floors and better light. Farmers say that sales have improved since the move, although they miss the old square. The market is now open on three days instead of two.',
    ],
    [
      'Yıllar boyunca şehir pazarı ana meydanda kuruluyordu. Satıcılar gün doğumundan önce gelir, öğleye kadar tezgâhlarını toplardı. Geçen yıl belediye pazarı istasyonun yakınındaki kapalı bir binaya taşıdı.',
      'Birçok müşteri önce şikâyet etti ama yeni salonun zeminleri daha temiz, ışığı daha iyi. Çiftçiler taşınmadan sonra satışların arttığını söylüyor, eski meydanı özlemelerine rağmen. Pazar artık iki gün yerine üç gün açık.',
    ],
    ['market', 'city', 'food', 'money', 'people'],
    ['gram-passive-b1-b2', 'gram-tenses-b1-perfect'],
    [
      ['q1', 'Pazar yıllar boyunca nerede kuruluyordu?', ['Ana meydanda.', 'İstasyonda.', 'Bir okulda.'], 0, '"was held in the main square" yeri verir.'],
      ['q2', 'Çiftçiler satışlar hakkında ne diyor?', ['Azaldığını.', 'Arttığını.', 'Değişmediğini.'], 1, '"sales have improved since the move" cevabı içerir.'],
    ],
  ]),

  // ── C1 (+3) ────────────────────────────────────────────────────────────────
  r([
    'read-c1-03', 'C1', 'When instructions disagree', 'Talimatlar çeliştiğinde', 'work', 5,
    [
      'In large organisations, a written policy and an informal habit often coexist. Employees follow the habit because it is faster, while the policy remains on the website for audit purposes. The gap is rarely discussed openly.',
      'A manager who tries to close that gap must first understand why the shortcut appeared. If it saves time without creating risk, the policy may be the part that needs revision. Treating the habit as misconduct would only drive it underground.',
    ],
    [
      'Büyük kuruluşlarda yazılı bir politika ile gayriresmî bir alışkanlık sıklıkla yan yana var olur. Çalışanlar alışkanlığı izler çünkü daha hızlıdır; politika ise denetim amacıyla web sitesinde kalır. Bu uçurum nadiren açıkça tartışılır.',
      'Bu uçurumu kapatmaya çalışan bir yöneticinin önce kestirmenin neden ortaya çıktığını anlaması gerekir. Risk yaratmadan zaman kazandırıyorsa, gözden geçirilmesi gereken politika olabilir. Alışkanlığı suç saymak onu sadece gizli hale getirir.',
    ],
    ['work', 'people', 'decision', 'report', 'problem'],
    ['gram-nounphrases-c1', 'gram-concession-c1'],
    [
      ['q1', 'Çalışanlar neden alışkanlığı izler?', ['Daha hızlı olduğu için.', 'Politika yazılmadığı için.', 'Denetim istediği için.'], 0, '"because it is faster" gerekçeyi verir.'],
      ['q2', 'Yönetici önce neyi anlamalı?', ['Kestirmenin nedenini.', 'Web sitesini.', 'Denetim tarihini.'], 0, '"understand why the shortcut appeared" cevabı içerir.'],
    ],
  ]),

  r([
    'read-c1-04', 'C1', 'Reading between the lines', 'Satırların arasını okumak', 'literature', 5,
    [
      `A sentence in a novel rarely carries only its dictionary meaning. The choice of a single word can suggest a character's attitude, and the order of two clauses can quietly shift the blame. Readers who notice this follow the author's design rather than the plot alone.`,
      'Translations face a harder task: they must rebuild that design in another language without explaining it away. A literal version may preserve the words and lose the tension. This is why the best translations sometimes look surprisingly free.',
    ],
    [
      'Bir romandaki cümle nadiren yalnızca sözlük anlamını taşır. Tek bir sözcüğün seçimi bir karakterin tutumunu ima edebilir; iki cümlenin sırası ise suçu sessizce kaydırabilir. Bunu fark eden okuyucu yalnızca olay örgüsünü değil, yazarın kurgusunu izler.',
      'Çeviriler daha zor bir işle karşı karşıyadır: o kurguyu açıklayıp tüketmeden başka bir dilde yeniden kurmalıdır. Kelimesi kelimesine bir çeviri sözcükleri koruyup gerilimi kaybedebilir. Bu yüzden en iyi çeviriler bazen şaşırtıcı derecede özgür görünür.',
    ],
    ['language', 'book', 'culture', 'evidence', 'history'],
    ['gram-nominal-c1', 'gram-reducedrel-c1'],
    [
      ['q1', 'İki cümlenin sırası ne yapabilir?', ['Suçu kaydırabilir.', 'Sayfa sayısını artırabilir.', 'Karakteri değiştirebilir.'], 0, '"the order of two clauses can quietly shift the blame" ifadesi cevabı verir.'],
      ['q2', 'Kelimesi kelimesine çeviri neyi kaybedebilir?', ['Gerilimi.', 'Sayfaları.', 'Başlığı.'], 0, '"preserve the words and lose the tension" karşılaştırması cevabı verir.'],
    ],
  ]),

  r([
    'read-c1-05', 'C1', 'Designing for attention', 'Dikkat için tasarım', 'technology', 5,
    [
      'Most phone apps are built to bring the user back. A small red mark or a short sound is enough to interrupt a conversation, and the effect is rarely noticed by the person holding the device. Designers call this attention capture, though users seldom describe it that way.',
      'Research suggests that the cost is not the minutes lost but the fragments left behind. After an interruption, people return to a task with a weaker sense of where they stopped. If that finding holds, a quieter interface may be a feature rather than a limitation.',
    ],
    [
      'Çoğu telefon uygulaması kullanıcıyı geri çekmek için tasarlanır. Küçük bir kırmızı işaret veya kısa bir ses bir sohbeti bölmeye yeter; cihazı tutan kişi bunu genellikle fark etmez. Tasarımcılar buna dikkat yakalama der, kullanıcılar ise bunu pek öyle adlandırmaz.',
      'Araştırma, maliyetin kaybedilen dakikalar değil geride kalan parçalar olduğunu gösteriyor. Bir kesintiden sonra insanlar işe nerede kaldıklarına dair zayıf bir hisle döner. Bu bulgu geçerliyse, sessiz bir arayüz bir kısıt değil, bir özellik olabilir.',
    ],
    ['phone', 'research', 'result', 'decision', 'problem'],
    ['gram-stance-c1', 'gram-nominal-c1'],
    [
      ['q1', 'Kesintinin asıl maliyeti nedir?', ['Kaybedilen dakikalar.', 'Geride kalan parçalar.', 'Telefonun fiyatı.'], 1, '"not the minutes lost but the fragments left behind" cevabı verir.'],
      ['q2', 'Sessiz bir arayüz nasıl görülebilir?', ['Bir kısıt olarak.', 'Bir özellik olarak.', 'Bir hata olarak.'], 1, '"a feature rather than a limitation" ifadesi cevabı içerir.'],
    ],
  ]),

  // ── C2 (+2) ────────────────────────────────────────────────────────────────
  r([
    'read-c2-03', 'C2', 'What institutions remember', 'Kurumlar neyi hatırlar', 'academic', 5,
    [
      'Institutions rarely forget by accident. What they keep is selected by committees, stored in formats that favour some records over others, and eventually treated as the official past. The silence around the missing documents becomes part of the story.',
      'Researchers who work with such archives must therefore read the gaps as carefully as the pages. If a decision was never written down, the absence may tell us more about the pressure of the time than any memo that survived. Evidence, in other words, is shaped before it is found.',
    ],
    [
      'Kurumlar nadiren kazara unutur. Sakladıkları şeyler komiteler tarafından seçilir, bazı kayıtları diğerlerine tercih eden biçimlerde depolanır ve sonunda resmî geçmiş olarak kabul edilir. Eksik belgelerin çevresindeki sessizlik de hikâyenin bir parçası olur.',
      'Bu tür arşivlerle çalışan araştırmacıların boşlukları sayfalar kadar dikkatle okuması gerekir. Bir karar hiç yazılmadıysa, bu yokluk dönemin baskısı hakkında korunmuş herhangi bir nottan daha fazlasını anlatabilir. Başka bir deyişle kanıt, bulunmadan önce şekillenir.',
    ],
    ['research', 'evidence', 'history', 'report', 'result'],
    ['gram-nominalisation-c2', 'gram-lexical-cohesion-c2'],
    [
      ['q1', 'Kayıtlar nasıl seçilir?', ['Komiteler tarafından.', 'Rastgele.', 'Ziyaretçiler tarafından.'], 0, '"selected by committees" ifadesi cevabı verir.'],
      ['q2', 'Bir kararın yazılmamış olması neden önemlidir?', ['Dönemin baskısını gösterebilir.', 'Sayfayı uzatır.', 'Arşivi kapatır.'], 0, '"the absence may tell us more about the pressure of the time" cümlesi cevabı içerir.'],
    ],
  ]),

  r([
    'read-c2-04', 'C2', 'The quiet return of the neighbourhood', 'Mahallenin sessiz dönüşü', 'community', 5,
    [
      'For a decade, the street had been defined by what it lacked: a shop, a bus, safe light at night. Then a few residents began meeting in a doorway, and the changes that followed were too small for any plan to claim. A bench appeared; someone painted the railings.',
      'City officials later described the recovery as a strategy, but nobody had written one. What had actually happened was simpler: people started using the street as if it already belonged to them, and the institutions followed where the habits led. Change, here, was not commanded; it was permitted.',
    ],
    [
      'On yıl boyunca sokak, sahip olmadığı şeylerle tanımlanıyordu: bir dükkân, bir otobüs, geceleri güvenli bir ışık. Ardından birkaç kişi bir kapı önünde toplanmaya başladı ve sonraki değişiklikler hiçbir planın sahiplenemeyeceği kadar küçüktü. Bir bank geldi; biri korkulukları boyadı.',
      'Şehir yetkilileri daha sonra toparlanmayı bir strateji olarak anlattı ama kimse böyle bir plan yazmamıştı. Olan şey daha basitti: insanlar sokağı sanki zaten kendilerinmiş gibi kullanmaya başladı, kurumlar da alışkanlıkların peşinden gitti. Değişim burada emredilmedi; izin verildi.',
    ],
    ['city', 'people', 'neighbourhood', 'change', 'result'],
    ['gram-absolutes-c2', 'gram-lexical-cohesion-c2'],
    [
      ['q1', 'Değişiklikler nasıl başladı?', ['Küçük toplantılarla.', 'Büyük bir planla.', 'Belediye emriyle.'], 0, '"a few residents began meeting in a doorway" başlangıcı gösterir.'],
      ['q2', 'Yetkililer toparlanmayı nasıl anlattı?', ['Bir strateji olarak.', 'Bir hata olarak.', 'Bir tesadüf olarak.'], 0, '"described the recovery as a strategy" cevabı verir.'],
    ],
  ]),
];
