#!/usr/bin/env node
/* Research-backed grammar additions: A1, A2 and B1. Original Lingua copy. */
import { g } from './lib/curriculum_builders.mjs';

export default [
  // ── A1 (+2): Core Inventory basics not yet represented ─────────────────────
  g([
    `gram-havegot-a1`, `verbsAuxiliaries`, `A1`,
    `Have Got, Demonstratives & Possessive 's`,
    `Have Got, İşaret Zamirleri ve İyelik Eki`,
    `Türkçede "var" tek bir sözcükle anlatılır; İngilizcede hem have got hem de have kullanılır. Aynı şekilde işaret zamirleri yakınlığa göre dört biçime ayrılır.`,
    `I/you/we/they have got ... | he/she/it has got ... | this/that/these/those | noun + 's`,
    [
      `Have got, sahip olma ve varlık anlatımında have ile aynı anlamı taşır; günlük konuşmada daha yaygındır: I've got a phone.`,
      `Olumsuzda haven't got / hasn't got, soruda Have you got ...? / Has she got ...? kullanılır; "Do you have got?" denmez.`,
      `This/these konuşana yakın, that/those uzaktaki şeyleri gösterir; çoğulde these/those ve fiil are olur.`,
      `İyelik, isimden sonra 's ile kurulur: Alex's book. Çoğul isimde sadece kesme işareti konur: the students' books.`,
    ],
    [
      [`I've got a new phone, but my brother has got an old one.`, `Yeni bir telefonum var ama kardeşimin eski bir telefonu var.`, `I've got / has got`, `Birinci kişi have got, üçüncü tekil şahıs has got alır.`],
      [`These are my books and those are Alex's.`, `Bunlar benim kitaplarım, şunlar Alex'in.`, `These / those / Alex's`, `Yakın çoğul these, uzak çoğul those; iyelikte isme 's eklenir.`],
      [`Have you got an umbrella? It's raining.`, `Şemsiyen var mı? Yağmur yağıyor.`, `Have you got`, `Soru have ile kurulur; "Have got you?" yanlıştır.`],
    ],
    [
      [`I have got a bike.`, `I have got a bike. → I've got a bike.`, `Kısa biçim günlük konuşmada standarttır; uzun biçim yazılışta da doğrudur ama konuşmada yapay kaçar.`],
      [`This are my friends.`, `These are my friends.`, `Çoğul işaret zamiri these'dir ve fiil are ile uyum sağlar.`],
      [`The book of Alex is on the table.`, `Alex's book is on the table.`, `Kişi sahipliği Türkçedeki gibi "of" ile değil, 's ile anlatılır.`],
    ],
    [`time`, `phone`, `book`, `friend`, `hour`],
    [
      [`She ___ a laptop and a phone.`, [`have got`, `has got`, `have goted`, `is got`], 1, `Üçüncü tekil şahıs "has got" kullanır.`],
      [`___ are my keys; ___ are yours over there.`, [`This / that`, `These / those`, `That / these`, `These / this`], 1, `Yakın çoğul these, uzak çoğul those olur.`],
    ],
    `Yakın/uzak işaret zamirleri ve have got ile eşyalarını tanıtabilir.`,
    `Introduce possessions and distinguish near/far objects using have got and demonstratives.`,
    `Eşya ve kişi sahipliğini günlük dille ifade etme.`,
    `Identify and talk about possessions and nearby people.`,
  ]),

  g([
    `gram-frequency-a1`, `adjectivesAdverbs`, `A1`,
    `Adverbs of Frequency & Basic Word Order`,
    `Sıklık Zarfları ve Temel Cümle Düzeni`,
    `Ne sıklıkla bir şey yaptığını anlatmak için always, usually, often, sometimes, never gibi sözcükler kullanılır; bunların yeri cümlenin öğesine göre değişir.`,
    `S + frequency adverb + V | S + be + frequency adverb | How often + do/does + S + V?`,
    [
      `Sıklık zarfı, be fiili dışındaki fiilden önce gelir: I usually walk to work.`,
      `be, have veya yardımcı fiilden sonra gelir: She is always late; I have never tried it.`,
      `Never ve hardly ever olumsuz anlam taşır; aynı cümlede "not" ile birlikte kullanılmaz.`,
      `Soru How often ...? ile sorulur; cevapta "once a week", "every day" gibi süre ifadeleri gelir.`,
    ],
    [
      [`I usually get up at seven, but I sometimes get up at eight.`, `Genellikle yedide kalkarım ama bazen sekizde kalkarım.`, `usually / sometimes`, `Sıklık zarfı ana fiilin önünde yer alır.`],
      [`She is never late for meetings.`, `Toplantılara hiç geç kalmaz.`, `is never`, `be fiilinden sonra gelir; "never is" yanlıştır.`],
      [`How often do you exercise? — Three times a week.`, `Ne sıklıkla egzersiz yaparsın? — Haftada üç kez.`, `How often`, `Soru sıklığı, cevap süre ifadesini verir.`],
    ],
    [
      [`I don't never drink coffee.`, `I never drink coffee.`, `"never" zaten olumsuzdur; "don't" ile tekrar olumsuzlama yapılmaz.`],
      [`He goes often to the gym.`, `He often goes to the gym.`, `Tekil ana fiil öncesinde zarf gelir.`],
      [`She always is helpful.`, `She is always helpful.`, `be fiili zarfı önce alır.`],
    ],
    [`work`, `time`, `hour`, `question`, `meeting`],
    [
      [`She ___ late.`, [`is always`, `always is`, `always`, `is ever`], 0, `be fiili sıklık zarfından önce gelir.`],
      [`___ do you visit your parents? — Every weekend.`, [`How long`, `How often`, `How much`, `How many`], 1, `Sıklık sorusu How often ile yapılır.`],
    ],
    `Günlük alışkanlıklarını sıklık zarflarıyla doğru sırada anlatabilir.`,
    `Describe routines with frequency adverbs in correct position.`,
    `Rutin ve alışkanlıkları doğal biçimde tarif etme.`,
    `Talk about everyday habits and their frequency.`,
  ]),

  // ── A2 (+2): Core Inventory A2 points missing from the current path ────────
  g([
    `gram-usedto-a2`, `tenses`, `A2`,
    `Used to for Past Habits & States`,
    `Used to ile Geçmiş Alışkanlıklar`,
    `Artık yapmadığın eski alışkanlıkları ve geçmişteki durumları anlatmak için used to kullanılır. Bu yapı B1'deki be used to ile karıştırılmamalıdır.`,
    `S + used to + V1 | S + didn't use to + V1 | Did + S + use to + V1?`,
    [
      `Used to + fiil, geçmişte tekrarlanan alışkanlık veya eski bir durumu anlatır: I used to live in Izmir.`,
      `Olumsuz ve soru biçiminde "use to" yazılır çünkü yardımcı did zaten geçmişi gösterir: I didn't use to smoke.`,
      `Used to yalnızca geçmiş içindir; şu anki alışkanlık için present simple kullanılır.`,
      `B1'de göreceğin be used to V-ing "buna alışkın olmak", get used to V-ing ise "buna alışmak" anlamına gelir; üçü birbirinden ayrıdır.`,
    ],
    [
      [`I used to take the bus, but now I walk.`, `Eskiden otobüse binerdim ama şimdi yürüyorum.`, `used to take`, `Eski alışkanlık used to ile anlatılır.`],
      [`She didn't use to like coffee.`, `Kahveyi eskiden sevmezdi.`, `didn't use to like`, `did sonrası "used" değil "use" gelir.`],
      [`Did you use to play basketball at school?`, `Okulda basketbol oynar mıydın?`, `Did you use to`, `Soruda did kullanıldığı için use to yazılır.`],
    ],
    [
      [`I used to going there every summer.`, `I used to go there every summer.`, `used to'dan sonra fiil yalın biçimde gelir.`],
      [`I didn't used to live here.`, `I didn't use to live here.`, `Olumsuzda did kullanıldığı için ikinci "d" kalkar.`],
      [`I am used to wake up early.`, `I am used to waking up early.`, `Be used to, "-ing" ister; bu ayrı bir yapıdır.`],
    ],
    [`time`, `work`, `city`, `water`, `friend`],
    [
      [`I ___ to live near the sea when I was a child.`, [`use`, `used`, `am used`, `using`], 1, `Geçmiş alışkanlık için "used to" gerekir.`],
      [`She didn't ___ coffee before she moved to Rome.`, [`used to drink`, `use to drink`, `uses to drink`, `using to drink`], 1, `did sonrası yalın "use to drink" gelir.`],
    ],
    `Geçmiş alışkanlıklarını used to ile anlatıp bugünle karşılaştırabilir.`,
    `Describe past habits and contrast them with present routines.`,
    `Geçmişteki alışkanlık ve durumları aktarma.`,
    `Talk about how habits and situations have changed.`,
  ]),

  g([
    `gram-phrasal-a2`, `verbsAuxiliaries`, `A2`,
    `Common Phrasal Verbs & Particle Meaning`,
    `Yaygın Phrasal Verbler ve Edat Anlamı`,
    `Bir fiil ve küçük bir edatın birleşmesi yeni bir anlam üretir. Bazıları ayrılabilir, bazıları hiç ayrılmaz; nesne zamiri her zaman araya girer.`,
    `verb + particle | verb + object + particle | verb + particle + object`,
    [
      `Phrasal verb, fiil + edat/zarflı parçacıktan oluşur: turn off = kapatmak, look after = bakmak.`,
      `Ayrılabilir yapılarda nesne isim ise iki yere de konabilir: turn off the light / turn the light off.`,
      `Nesne zamir ise zorunlu olarak araya girer: turn it off, değil turn off it.`,
      `Ayrılamayan yapılarda nesne parçacıktan sonra gelir: look after the children; look after them.`,
    ],
    [
      [`Please turn off the lights before you leave.`, `Çıkmadan önce lütfen ışıkları kapat.`, `turn off`, `Ayrılabilir phrasal verb; nesne isim sona konabilir.`],
      [`Can you turn it down? The music is too loud.`, `Sesi kısabilir misin? Müzik çok yüksek.`, `turn it down`, `Zamir nesne fiil ile parçacık arasına girer.`],
      [`I look after my little brother after school.`, `Okuldan sonra küçük kardeşime bakıyorum.`, `look after`, `Bu phrasal verb ayrılamaz.`],
    ],
    [
      [`Please turn off it.`, `Please turn it off.`, `Zamir nesne araya girmek zorundadır.`],
      [`I look my brother after.`, `I look after my brother.`, `Look after ayrılamayan bir yapıdır.`],
      [`She gave up to smoke.`, `She gave up smoking.`, `Give up'tan sonra "-ing" gelir.`],
    ],
    [`work`, `time`, `problem`, `question`, `people`],
    [
      [`The music is too loud. Can you ___?`, [`turn down it`, `turn it down`, `turn down`, `turn it off`], 1, `Zamir nesne araya girer.`],
      [`Who does your sister ___ at home?`, [`look after`, `look afters`, `look after to`, `looks after`], 0, `Ayrılamayan yapıda nesne parçacıktan sonra gelir.`],
    ],
    `Günlük phrasal verleri ayırma kurallarına dikkat ederek kullanabilir.`,
    `Use common phrasal verbs with correct pronoun placement.`,
    `Günlük eylemleri doğal phrasal verlerle anlatma.`,
    `Handle everyday actions using separable and inseparable phrasal verbs.`,
  ]),

  // ── B1 (+4): criterial structures placed at B1 by reference inventories ───
  g([
    `gram-ppcont-b1`, `tenses`, `B1`,
    `Present Perfect Continuous & For/Since`,
    `Present Perfect Continuous ve For/Since`,
    `Bir eylemin geçmişte başlayıp şu ana kadar sürdüğünü veya yakın zamanda yoğun biçimde devam ettiğini anlatır.`,
    `S + have/has + been + V-ing | for + süre | since + başlangıç noktası`,
    [
      `Present perfect continuous, süreç ve devamlılığı vurgular: I've been studying for three hours.`,
      `For bir süre miktarı, since ise başlangıç anını verir: for two days / since Monday.`,
      `Sonuç tamamlanmışsa present perfect, süreç öne çıkıyorsa continuous kullanılır: I've written the report / I've been writing the report.`,
      `Know, believe, own gibi durum fiilleri genellikle continuous kullanılmaz; "I've known her for years" denir.`,
    ],
    [
      [`I've been working on this problem since morning.`, `Sabahından beri bu problem üzerinde çalışıyorum.`, `'ve been working / since`, `Süreç since ile başlangıç noktasından bildirilir.`],
      [`She has been learning English for six years.`, `İngilizceyi altı yıldır öğreniyor.`, `has been learning / for`, `For süre miktarını verir.`],
      [`I've finished the report, so we can send it.`, `Raporu bitirdim, gönderebiliriz.`, `'ve finished`, `Tamamlanan sonuçta continuous değil simple kullanılır.`],
    ],
    [
      [`I've been knowing her for years.`, `I've known her for years.`, `Durum fiilleri continuous ile kullanılmaz.`],
      [`I am studying here since January.`, `I have been studying here since January.`, `Geçmişten süregelen durumda present perfect continuous gerekir.`],
      [`She has been work here for a year.`, `She has been working here for a year.`, `been sonrası "-ing"li fiil gelir.`],
    ],
    [`work`, `time`, `problem`, `language`, `report`],
    [
      [`I ___ here since 2020.`, [`have been working`, `am working`, `was working`, `work`], 0, `since ile geçmişten süren eylem present perfect continuous ister.`],
      [`She's tired because she ___ all day.`, [`has been studying`, `studies`, `is study`, `has study`], 0, `Süreç vurgusu için have been V-ing kullanılır.`],
    ],
    `Bir durumun ne zamandır sürdüğünü for/since ile açıklayabilir.`,
    `Explain ongoing activities with for and since.`,
    `Süre bildiren açıklamalar yapma.`,
    `Describe how long an activity has been in progress.`,
  ]),

  g([
    `gram-futurecont-b1`, `tenses`, `B1`,
    `Future Continuous & Future in the Past`,
    `Future Continuous ve Geçmişten Gelecek Planı`,
    `Gelecekte belirli bir anda sürmekte olacak eylemleri ve eskiden planlanıp iptal edilmiş durumları anlatır.`,
    `S + will be + V-ing | S + was/were going to + V1`,
    [
      `Future continuous, gelecekteki bir zaman diliminde devam edecek eylemi gösterir: I'll be driving at 8.`,
      `Genellikle "at this time tomorrow", "this time next week" gibi zaman işaretleriyle kullanılır.`,
      `Niyet değil, o andaki süreç anlatılır; "I'll be at home" ile "I'll be working" farklıdır.`,
      `Was/were going to, geçmişte planlanmış ama gerçekleşmemiş işler için kullanılır: We were going to call you.`,
    ],
    [
      [`This time tomorrow I'll be flying to London.`, `Yarın bu saatte Londra'ya uçuyor olacağım.`, `I'll be flying`, `Gelecekteki belirli anda süren eylem.`],
      [`Don't call at nine; we'll be having dinner.`, `Dokuzda arama; akşam yemeği yiyor olacağız.`, `we'll be having`, `O anda sürecek eylem continuous ile anlatılır.`],
      [`We were going to visit them, but it rained.`, `Onları ziyaret etmeye gidiyorduk ama yağmur yağdı.`, `were going to visit`, `Gerçekleşmeyen eski plan.`],
    ],
    [
      [`I will be work tomorrow at this time.`, `I will be working tomorrow at this time.`, `will be sonrası "-ing"li fiil gelir.`],
      [`I was going to called you.`, `I was going to call you.`, `going to sonrası yalın fiil gelir.`],
      [`I'll be at home and work on my report.`, `I'll be working on my report at home.`, `Süreç anlatımı için continuous gerekir.`],
    ],
    [`time`, `work`, `meeting`, `city`, `hour`],
    [
      [`At 8pm tonight we ___ dinner.`, [`will have`, `will be having`, `are have`, `will be have`], 1, `Belirli gelecek zamanda süren eylem future continuous olur.`],
      [`We ___ you, but the train was cancelled.`, [`are going to call`, `were going to call`, `will call`, `call`], 1, `Gerçekleşmeyen geçmiş plan "was/were going to" ile anlatılır.`],
    ],
    `Gelecek planlarını ve iptal edilmiş niyetleri doğru zamanla anlatabilir.`,
    `Talk about future-in-progress events and abandoned plans.`,
    `Gelecekteki o anı ve değişen planları tarif etme.`,
    `Describe what will be happening and what no longer will happen.`,
  ]),

  g([
    `gram-tags-b1`, `sentenceForms`, `B1`,
    `Question Tags & Short Responses`,
    `Soru Etiketleri ve Kısa Cevaplar`,
    `Bir cümleye eklenen kısa soru, karşı tarafı onay almaya davet eder. Kısa cevaplar ise teyit ve ortak fikir bildirir.`,
    `positive statement + negative tag | negative statement + positive tag | So do I / Neither do I`,
    [
      `Olumlu cümlenin etiketi olumsuz, olumsuz cümlenin etiketi olumlu olur: It's cold, isn't it?`,
      `Etikette özne zamire, fiil ise aynı yardımcı fiile dönüşür: have, do, can, will vb.`,
      `Yükselen ton gerçek soru, düşen ton ise teyit beklentisi verir; yazıda anlam bağlamdan çıkar.`,
      `Ortak fikir için "So do I", ortak olumsuzluk için "Neither do I" kullanılır; yardımcı fiil özneye göre değişir.`,
    ],
    [
      [`You've finished the report, haven't you?`, `Raporu bitirdin, değil mi?`, `haven't you`, `Have ile kurulan cümlenin etiketi haven't olur.`],
      [`She doesn't work here, does she?`, `Burada çalışmıyor, değil mi?`, `does she`, `Olumsuz cümlede etiket olumlu olur.`],
      [`I love coffee. — So do I.`, `Kahveyi seviyorum. — Ben de.`, `So do I`, `Ortak olumlu fikirde so + yardımcı fiil + özne.`],
    ],
    [
      [`You are coming, aren't I?`, `You are coming, aren't you?`, `I am için etiket "aren't I" biçiminde özel olarak kurulur.`],
      [`He likes tea, doesn't him?`, `He likes tea, doesn't he?`, `Etiketteki özne daima zamir olur; "him" nesne zamiridir.`, `Özne etikette daima zamir olur.`],
      [`I don't like it. — So do I.`, `I don't like it. — Neither do I.`, `Olumsuz ortaklık "Neither do I" ister.`],
    ],
    [`work`, `people`, `question`, `time`, `meeting`],
    [
      [`She can speak French, ___?`, [`can't she`, `doesn't she`, `isn't she`, `can she`], 0, `Can ile kurulan olumlu cümlenin etiketi can't olur.`],
      [`They didn't call, ___?`, [`did they`, `didn't they`, `do they`, `were they`], 0, `Olumsuz cümlede etiket olumlu kurulur.`],
    ],
    `Onay soruları ve kısa ortaklık cevaplarıyla sohbeti sürdürebilir.`,
    `Confirm information and respond with short agreement turns.`,
    `Fikri teyit etme ve katılma bildirme.`,
    `Check assumptions and show agreement in conversation.`,
  ]),

  g([
    `gram-deduction-b1`, `modals`, `B1`,
    `Present Deduction: must, can't, might`,
    `Şu An İçin Çıkarım: must, can't, might`,
    `Kanıta dayanarak şu anki bir durumun ne olduğunu tahmin etmek için modal fiiller kullanılır. Kesinlik derecesi seçilen modal ile belirlenir.`,
    `must be | can't be | might/may be | probably is`,
    [
      `Must be, güçlü olumlu çıkarım bildirir: The lights are on — she must be at home.`,
      `Can't be, güçlü olumsuz çıkarım bildirir; "mustn't be" bu anlamda kullanılmaz.`,
      `Might be veya may be, düşük veya orta olasılığı gösterir; kesin yargı vermez.`,
      `Çıkarım şu an için "modal + yalın fiil", geçmiş için "modal + have + past participle" kurulur; ikincisi B2'de ayrıntılı işlenir.`,
    ],
    [
      [`The door is open — someone must be inside.`, `Kapı açık — biri içeride olmalı.`, `must be`, `Güçlü kanıta dayanan olumlu çıkarım.`],
      [`That can't be Alex; he's on holiday.`, `Bu Alex olamaz; tatile gitti.`, `can't be`, `Güçlü olumsuz çıkarımda can't kullanılır.`],
      [`She might be in the library, but I'm not sure.`, `Kütüphanede olabilir ama emin değilim.`, `might be`, `Belirsiz olasılık might ile verilir.`],
    ],
    [
      [`He mustn't be at home; his car is gone.`, `He can't be at home; his car is gone.`, `Yasak anlamındaki mustn't, çıkarım için kullanılmaz.`],
      [`She must is tired.`, `She must be tired.`, `Modal sonrası yalın "be" gelir.`],
      [`It can be him — I saw him here.`, `It must be him — I saw him here.`, `Güçlü kanıtta can değil must gerekir.`],
    ],
    [`problem`, `work`, `people`, `phone`, `station`],
    [
      [`His bag is here, so he ___ be nearby.`, [`must`, `mustn't`, `can't`, `needn't`], 0, `Güçlü olumlu çıkarım için must kullanılır.`],
      [`That ___ be true — the numbers are wrong.`, [`must`, `can't`, `may`, `should`], 1, `Güçlü olumsuz çıkarım can't ile yapılır.`],
    ],
    `Kanıt derecesine göre şu anki durumları çıkarımla anlatabilir.`,
    `Make present deductions with different degrees of certainty.`,
    `Belirsiz durumlar hakkında gerekçeli tahmin yürütme.`,
    `Speculate about present situations using evidence.`,
  ]),
];
