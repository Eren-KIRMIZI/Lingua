#!/usr/bin/env node
/* Research-backed grammar additions: C2. Original Lingua copy. */
import { g } from './lib/curriculum_builders.mjs';

export default [
  g([
    `gram-formulaic-c2`, `complexStructures`, `C2`,
    `Formulaic Subjunctive & Archaic Conditionals`,
    `Kalıplaşmış Subjunktif ve Arkaik Koşullar`,
    `En üst seviyede sık kullanılmayan ama edebî, resmî ve retorik metinlerde karşılaşılan kalıplar yer alır. Bunlar anlamı yoğun ve kesin biçimde taşır.`,
    `come what may | be it that ... | were it not for ... | if it were not for ... | long live ...`,
    [
      `Formulaic subjunctive, kalıplaşmış ifadelerde "-s" almadan kullanılır: Come what may, we will continue.`,
      `Be it that ..., whether it be ... yapıları "olsa da" anlamı katar ve resmî bir ton oluşturur.`,
      `Were it not for / If it were not for, "olmasaydı" anlamında karşılıklı gerçek dışı koşul kurar.`,
      `Bu yapılar günlük konuşmada yapay kaçabilir; register bilgisi kadar anlam da önemlidir.`,
    ],
    [
      [`Come what may, we'll finish the project.`, `Ne olursa olsun projeyi bitireceğiz.`, `Come what may`, `Kalıplaşmış subjunktif, "-s" almaz.`],
      [`Were it not for your help, we would have failed.`, `Yardımın olmasaydı başarısız olurduk.`, `Were it not for`, `Ters çevirmeli karşılıklı gerçek dışı koşul.`],
      [`Whether it be fact or fiction, the story spread.`, `Gerçek ya da kurgu olsun, hikâye yayıldı.`, `Whether it be`, `Resmî subjunktif yapı.`],
    ],
    [
      [`Comes what may, we will continue.`, `Come what may, we will continue.`, `Kalıpta fiil yalın biçimde kalır.`],
      [`If it was not for you, I would fail.`, `If it were not for you, I would fail.`, `Gerçek dışı koşulda "were" kullanılır.`],
      [`Were it not your help, we would fail.`, `Were it not for your help, we would fail.`, `Yapıda "for" zorunludur.`],
    ],
    [`work`, `time`, `problem`, `result`, `help`],
    [
      [`___ it not for your support, we'd be stuck.`, [`If`, `Were`, `Was`, `Had`], 1, `Ters çevirmeli koşul "Were it not for" ile kurulur.`],
      [`___ what may, the decision stands.`, [`Come`, `Comes`, `Coming`, `Came`], 0, `Kalıplaşmış subjunktif yalın fiille kullanılır.`],
    ],
    `Resmî ve edebî subjunktif kalıpları tanıyıp anlamını doğru çıkarabilir.`,
    `Recognise and interpret formal subjunctive set phrases.`,
    `Yüksek register yapılarını anlama ve yerinde kullanma.`,
    `Handle archaic conditional forms in advanced texts.`,
  ]),

  g([
    `gram-doublepassive-c2`, `passiveCausative`, `C2`,
    `Double Passives & Layered Causatives`,
    `Çift Edilgen ve Katmanlı Ettirgen Yapılar`,
    `Birden fazla edilgen veya ettirgen katman, sorumluluğu ve zaman ilişkisini gizler; akademik ve kurumsal dilde sık görülür.`,
    `be said/reported to have been V3 | have/get + object + V3 | have + object + V1 | get + object + V-ing`,
    [
      `It is said that the report was altered → The report is said to have been altered; bilgi ve olay iki edilgen katmana taşınır.`,
      `Have/get something done, bir işin başkasına yaptırıldığını gösterir: We had the system updated.`,
      `Have someone do, öznenin birine bir iş yaptırdığını gösterir; get someone to do daha günlük bir ton verir.`,
      `Katmanlar arttıkça ajan belirsizleşir; önemli olan sonuç ve sorumluluğun dağılımıdır.`,
    ],
    [
      [`The minister is said to have been advised by the committee.`, `Bakanın komite tarafından tavsiye edildiği söyleniyor.`, `is said to have been advised`, `İki edilgen katman iç içe geçmiş.`],
      [`We had the kitchen renovated last month.`, `Geçen ay mutfağımızı yeniledik.`, `had the kitchen renovated`, `İş başkasına yaptırılmış.`],
      [`She got her assistant to send the invitations.`, `Asistanına davetleri göndertti.`, `got her assistant to send`, `Get + kişi + to V yapısı.`],
    ],
    [
      [`The report is said to be altered yesterday.`, `The report is said to have been altered yesterday.`, `Geçmişe ait edilgen olay "to have been + V3" ile verilir.`],
      [`We had the kitchen renovate.`, `We had the kitchen renovated.`, `Ettirgen edilgen yapıda nesne sonrası V3 gerekir.`],
      [`She got her assistant send the invitations.`, `She got her assistant to send the invitations.`, `Get yapısında "to + yalın fiil" kullanılır.`],
    ],
    [`report`, `work`, `people`, `result`, `time`],
    [
      [`The findings are believed ___ by an earlier team.`, [`to publish`, `to have been published`, `publishing`, `published`], 1, `Geçmiş edilgen olay "to have been + V3".`],
      [`We ___ the system updated by an external team.`, [`had`, `have`, `did`, `made`], 0, `Bir işi yaptırmak için "have + nesne + V3" kullanılır.`],
    ],
    `Katmanlı edilgen ve ettirgen yapıları çözümleyip sorumluluğu doğru aktarabilir.`,
    `Decode layered passive and causative structures.`,
    `Kurumsal anlatımda özne ve sorumluluk ilişkisini okuma.`,
    `Interpret agency in complex institutional statements.`,
  ]),

  g([
    `gram-absolutes-c2`, `complexStructures`, `C2`,
    `Absolute Constructions & Fronted Adverbials`,
    `Mutlak Yapılar ve Öne Alınmış Zarf Öbekleri`,
    `Bir cümleye bağımsız bir durum çerçevesi eklemek için mutlak yapılar kullanılır. Öne alınan zarf öbekleri metinde cohesion sağlar.`,
    `noun + participle | with + noun + participle | That said, ... | With that in mind, ...`,
    [
      `Nominative absolute, cümlenin ana öznesinden bağımsız bir durum verir: Weather permitting, we'll leave at dawn.`,
      `With + noun + participle daha sık kullanılan bir alternatiftir: With the deadline approaching, we accelerated.`,
      `That said, All things considered, With that in mind gibi öbekler önceki söze bağlanır ve yeni bir yön açar.`,
      `Bu yapılar yazıda retorik bir çerçeve kurar; konuşmada ölçülü kullanılmalıdır.`,
    ],
    [
      [`Weather permitting, we'll start at sunrise.`, `Hava uygun olursa gün doğumunda başlayacağız.`, `Weather permitting`, `Ana özneden bağımsız durum çerçevesi.`],
      [`All things considered, the offer was fair.`, `Her şey düşünüldüğünde teklif adildi.`, `All things considered`, `Genel değerlendirme çerçevesi.`],
      [`That said, I still have reservations.`, `Yine de hâlâ çekincelerim var.`, `That said`, `Önceki söze bağlanan geçiş öbeği.`],
    ],
    [
      [`Weather permits, we'll start at sunrise.`, `Weather permitting, we'll start at sunrise.`, `Mutlak yapıda participle kullanılır.`],
      [`With the deadline approach, we accelerated.`, `With the deadline approaching, we accelerated.`, `With yapısında "-ing" participle gerekir.`],
      [`That saying, I still disagree.`, `That said, I still disagree.`, `Sabit geçiş kalıbı "That said"tır.`],
    ],
    [`time`, `work`, `result`, `problem`, `people`],
    [
      [`___ permitting, the trip will go ahead.`, [`Weather`, `The weather`, `Weather's`, `Weathers`], 0, `Mutlak yapıda artikel kullanılmaz.`],
      [`___ the deadline approaching, we hired more staff.`, [`With`, `By`, `For`, `At`], 0, `Durum çerçevesi "with" ile kurulur.`],
    ],
    `Mutlak yapı ve geçiş öbekleriyle anlatıma retorik çerçeve kurabilir.`,
    `Frame discourse with absolute constructions.`,
    `Önceki söze bağlanan üst düzey geçişler kullanma.`,
    `Set up discourse frames in formal writing and speech.`,
  ]),

  g([
    `gram-gapping-c2`, `complexStructures`, `C2`,
    `Advanced Ellipsis, Gapping & Stranding`,
    `İleri Atlama, Boşluk Bırakma ve Edat Sarkıtma`,
    `Uzun metinlerde tekrar eden fiil ve yardımcılar atlanır; karşılaştırma ve koordinasyon yapılarında boşluk bırakma sık görülür.`,
    `as do/did/have ... | if so / if not | comparative ellipsis | stranded preposition`,
    [
      `Gapping, ikinci öbekte tekrar eden fiili atar: I chose tea; Alex, coffee.`,
      `As do/did/have, önceki fiili yardımcıyla temsil eder: The figures rose, as did costs.`,
      `Karşılaştırmada tekrar atlanabilir: The second option is cheaper than the first.`,
      `Resmî yazıda edat sona sarkabilir: the proposal I objected to; bu, "to the proposal which I objected"dan daha doğaldır.`,
    ],
    [
      [`The figures rose sharply, as did costs.`, `Rakamlar keskin biçimde arttı, maliyetler de öyle.`, `as did costs`, `Tekrar eden fiil "did" ile temsil edilir.`],
      [`I wanted the blue one; Alex, the red.`, `Ben mavisini istedim; Alex kırmızıyı.`, `Alex, the red`, `Koordinasyonda fiil atlanmış.`],
      [`This is the issue I referred to earlier.`, `Bu, daha önce bahsettiğim konu.`, `referred to`, `Edat fiilin sonunda kalmış.`],
    ],
    [
      [`The figures rose, as costs did too.`, `The figures rose, as did costs.`, `As yapısında yardımcı fiil özneye önce gelir.`],
      [`This is the issue which I referred earlier.`, `This is the issue I referred to earlier.`, `Refer, edat olmadan "bahsetmek" anlamı vermez.`],
      [`I wanted the blue one; Alex, the red one.`, `I wanted the blue one; Alex, the red.`, `İkinci öbekte tekrar eden "one" atlanabilir.`],
    ],
    [`result`, `problem`, `people`, `time`, `report`],
    [
      [`Sales increased, as ___ profits.`, [`did`, `do`, `are`, `were`], 0, `Geçmişteki fiil "did" ile temsil edilir.`],
      [`The matter I referred ___ is urgent.`, [`to`, `at`, `on`, `for`], 0, `Refer to kalıbında edat zorunludur.`],
    ],
    `Tekrarları atlayarak uzun anlatımları akıcı ve zarif biçimde kurabilir.`,
    `Use gapping and stranded prepositions in advanced prose.`,
    `Uzun metinlerde ekonomik ve doğal bağ kurma.`,
    `Maintain cohesion through ellipsis and preposition stranding.`,
  ]),

  g([
    `gram-rhetorical-c2`, `sentenceForms`, `C2`,
    `Rhetorical Questions & Appositive Framing`,
    `Retorik Sorular ve Apposition Çerçevesi`,
    `Konuşmacı, cevap beklemeden soru sorarak bir noktayı vurgular; appositive yapı ise aynı öğeyi yeniden adlandırarak odağı güçlendirir.`,
    `But is that enough? | The question is whether ... | noun, appositive, verb`,
    [
      `Retorik soru cevap istemez; dinleyiciyi düşünmeye davet eder ve argümanın yönünü belirler.`,
      `The question is whether / What matters is ... yapıları tartışmanın eksenini kurar.`,
      `Appositive, virgüllerle ayrılan bir isim öbeğiyle özneyi yeniden tanımlar: the plan, a modest compromise, was rejected.`,
      `Bu araçlar ikna edici konuşmanın parçasıdır; aşırı kullanım yapay bir ton yaratır.`,
    ],
    [
      [`But is that enough to justify the risk?`, `Ama bu riski haklı çıkarmak için yeterli mi?`, `is that enough`, `Cevap beklenmeyen vurgu sorusu.`],
      [`The question is whether we can afford the delay.`, `Soru, bu gecikmeyi karşılayıp karşılayamayacağımız.`, `The question is whether`, `Tartışmanın ekseni kuruluyor.`],
      [`The proposal, a modest compromise, was rejected.`, `Öneri, mütevazı bir uzlaşma, reddedildi.`, `a modest compromise`, `Appositive yeniden adlandırma yapar.`],
    ],
    [
      [`But is that enough? Yes, it is enough.`, `But is that enough?`, `Retorik soruya cevap verilmez; vurgu asıl noktadadır.`],
      [`The question is that we can afford it.`, `The question is whether we can afford it.`, `Belirsiz seçenek "whether" ile verilir.`],
      [`The proposal a modest compromise was rejected.`, `The proposal, a modest compromise, was rejected.`, `Appositive virgüllerle ayrılır.`],
    ],
    [`problem`, `question`, `result`, `people`, `time`],
    [
      [`___ is whether the plan will work.`, [`The question`, `Question`, `A question`, `Questions`], 0, `Kalıpta belirli artikel kullanılır.`],
      [`The plan, ___ modest compromise, was accepted.`, [`a`, `the`, `an`, `—`], 0, `Sayılabilir tekil appositive "a" alır.`],
    ],
    `Retorik soru ve appositive yapılarla ikna edici bir anlatım kurabilir.`,
    `Use rhetorical questions and appositives for emphasis.`,
    `Dinleyiciyi yönlendiren retorik yapılar kullanma.`,
    `Shape an argument with emphasis and reframing.`,
  ]),

  g([
    `gram-lexical-cohesion-c2`, `complexStructures`, `C2`,
    `Lexical Cohesion & Reference Chains`,
    `Sözcüksel Bağlaşıklık ve Gönderme Zincirleri`,
    `Uzun bir metinde tekrarı önlemek için eş anlamlı, üst kavram ve gönderme zincirleri kullanılır. Bu, C2 anlatımının ayırt edici özelliğidir.`,
    `the former / the latter | such + noun | respectively | a/this/that + summary noun`,
    [
      `The former / the latter, iki öğeden birine geri gönderir; sıralama karışırsa anlam kaybolur.`,
      `Such + isim, önceki bir açıklamayı özetler: Such measures require time.`,
      `Respectively, iki listeyi aynı sırayla eşleştirir; dikkatli kullanılmalıdır.`,
      `Özetleyici isimler (this approach, that decision, such a view) paragrafı birbirine bağlar.`,
    ],
    [
      [`Two options were discussed; the former was cheaper.`, `İki seçenek tartışıldı; ilki daha ucuzdu.`, `the former`, `İlk öğeye gönderme yapar.`],
      [`Such measures require careful planning.`, `Bu tür önlemler dikkatli planlama gerektirir.`, `Such measures`, `Önceki açıklamayı özetler.`],
      [`The two reports were written by Smith and Jones, respectively.`, `İki rapor sırasıyla Smith ve Jones tarafından yazıldı.`, `respectively`, `Sıra eşleştirmesi yapar.`],
    ],
    [
      [`Two options were discussed; the last was cheaper.`, `Two options were discussed; the latter was cheaper.`, `İkinci öğe için "the latter" kullanılır.`],
      [`Such a measures require planning.`, `Such measures require planning.`, `Such sonrası çoğul isimde artikel kullanılmaz.`],
      [`The reports were written by Smith and Jones, respectful.`, `The reports were written by Smith and Jones, respectively.`, `Sıra bildiren sözcük "respectively"tır.`],
    ],
    [`report`, `result`, `problem`, `work`, `research`],
    [
      [`Two plans were proposed; ___ was more realistic.`, [`the former`, `the first of`, `former`, `the formerly`], 0, `İlk öğe için "the former" kalıbı kullanılır.`],
      [`___ changes need time.`, [`Such`, `Such a`, `Such the`, `A such`], 0, `Çoğul isimden önce "such" kullanılır.`],
    ],
    `Gönderme zincirleriyle uzun metinlerde tekrarı önleyip akıcılığı koruyabilir.`,
    `Maintain cohesion with lexical reference chains.`,
    `Uzun anlatımda tekrarı zarif biçimde yönetme.`,
    `Link extended discourse through precise reference.`,
  ]),
];
