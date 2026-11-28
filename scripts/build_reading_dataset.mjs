#!/usr/bin/env node
/**
 * Generates the Reading Studio dataset (5th learning path) using the same
 * level-sharded layout as the other Lingua datasets.
 * Usage: node scripts/build_reading_dataset.mjs
 */
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, 'public', 'datasets', 'reading');
mkdirSync(outDir, { recursive: true });

/** Sentence pairs are authored by Lingua; every focusWord must exist in vocab. */
const texts = [
  {
    id: 'read-a1-01', level: 'A1', title: 'A day in the countryside', titleTr: 'Kırda bir gün',
    topic: 'daily life', minutes: 2,
    paragraphs: [
      'Every morning, Emma walks through the countryside and visits her grandmother. She lives in a small house near a garden.',
      'The garden has tomatoes, onions and flowers. Emma helps her grandmother in the morning and reads a book in the afternoon.',
    ],
    translations: [
      'Her sabah Emma kırsal bölgede yürür ve büyükannesini ziyaret eder. Büyükannesi bir bahçenin yakınındaki küçük bir evde yaşar.',
      'Bahçede domatesler, soğanlar ve çiçekler var. Emma sabahları büyükannesine yardım eder, öğleden sonra bir kitap okur.',
    ],
    focusWords: ['walk', 'grandmother', 'garden', 'house', 'book', 'morning'],
    focusGrammar: ['gram-tenses-a1-present', 'gram-prep-a1-time-place'],
    questions: [
      { id: 'q1', promptTr: 'Emma öğleden sonra ne yapar?', optionsTr: ['Kitap okur.', 'Domates satın alır.', 'Trenle şehre gider.'], answerIndex: 0, explanationTr: '"reads a book in the afternoon" ifadesi öğleden sonraki eylemi anlatır.' },
      { id: 'q2', promptTr: 'Büyükannesi nerede oturuyor?', optionsTr: ['Bir otelde.', 'Bir bahçenin yakınındaki küçük evde.', 'Bir okulda.'], answerIndex: 1, explanationTr: '"a small house near a garden" ifadesi yeri belirtir.' },
    ],
  },
  {
    id: 'read-a1-02', level: 'A1', title: 'At the station', titleTr: 'İstasyonda',
    topic: 'travel', minutes: 2,
    paragraphs: [
      'Tom is at the station with his ticket. The train to London is at ten o’clock. He has a small bag and a cup of coffee.',
      'His friend is on the platform. They talk about the weather and the journey. Then the train arrives and they say goodbye.',
    ],
    translations: [
      'Tom biletle birlikte istasyonda. Londra’ya giden tren saat onda. Elinde küçük bir çanta ve bir fincan kahve var.',
      'Arkadaşı peronda. Hava ve yolculuk hakkında konuşuyorlar. Sonra tren gelir ve vedalaşırlar.',
    ],
    focusWords: ['station', 'ticket', 'train', 'bag', 'coffee', 'friend', 'journey'],
    focusGrammar: ['gram-tobe-a1', 'gram-prep-a1-time-place'],
    questions: [
      { id: 'q1', promptTr: 'Tren saat kaçta?', optionsTr: ['Saat sekizde.', 'Saat onda.', 'Saat ikide.'], answerIndex: 1, explanationTr: '"at ten o’clock" zamanı belirtir.' },
      { id: 'q2', promptTr: 'Tom arkadaşıyla ne hakkında konuşuyor?', optionsTr: ['Hava ve yolculuk.', 'Yemek ve fiyatlar.', 'Kitap ve müzik.'], answerIndex: 0, explanationTr: '"talk about the weather and the journey" cümlesi konuyu verir.' },
    ],
  },
  {
    id: 'read-a2-01', level: 'A2', title: 'Borrowing a book', titleTr: 'Kitap ödünç almak',
    topic: 'daily life', minutes: 3,
    paragraphs: [
      'Last Saturday, Anna went to the library because she wanted to borrow a book about plants. The librarian helped her find a good one.',
      'She took the book home and read two chapters before dinner. Her neighbour grows vegetables in a small garden and asked Anna for advice.',
    ],
    translations: [
      'Geçen cumartesi Anna bitkiler hakkında bir kitap ödünç almak için kütüphaneye gitti. Kütüphaneci ona iyi bir kitap bulmasında yardım etti.',
      'Kitabı eve götürdü ve akşam yemeğinden önce iki bölüm okudu. Komşusu küçük bir bahçede sebze yetiştiriyordu ve Anna’dan tavsiye istedi.',
    ],
    focusWords: ['library', 'borrow', 'plant', 'neighbour', 'garden', 'dinner', 'advice'],
    focusGrammar: ['gram-tenses-a2-past', 'gram-verbs-b1'],
    questions: [
      { id: 'q1', promptTr: 'Anna neden kütüphaneye gitti?', optionsTr: ['Bir kitap ödünç almak için.', 'Arkadaşını ziyaret etmek için.', 'Bir toplantıya katılmak için.'], answerIndex: 0, explanationTr: '"wanted to borrow a book" sebep cümlesidir.' },
      { id: 'q2', promptTr: 'Komşusu Anna’dan ne istedi?', optionsTr: ['Bir bilet.', 'Tavsiye.', 'Bir fincan çay.'], answerIndex: 1, explanationTr: '"asked Anna for advice" ifadesi isteği gösterir.' },
    ],
  },
  {
    id: 'read-a2-02', level: 'A2', title: 'A trip to the market', titleTr: 'Pazara yolculuk',
    topic: 'food', minutes: 3,
    paragraphs: [
      'Every Sunday, Mehmet and his sister walk to the market. They buy bread, cheese and fresh fruit. The market is crowded, but the prices are good.',
      'This week they also bought eggs and tried a new recipe for dinner. Their mother was happy because the kitchen smelled wonderful.',
    ],
    translations: [
      'Her pazar Mehmet ve kız kardeşi pazara yürürler. Ekmek, peynir ve taze meyve alırlar. Pazar kalabalıktır ama fiyatlar iyidir.',
      'Bu hafta yumurta da aldılar ve akşam yemeği için yeni bir tarif denediler. Mutfağın harika kokması annelerini mutlu etti.',
    ],
    focusWords: ['market', 'bread', 'cheese', 'fruit', 'price', 'recipe', 'kitchen'],
    focusGrammar: ['gram-tenses-a1-present', 'gram-adj-adv-a2'],
    questions: [
      { id: 'q1', promptTr: 'Pazar nasıl?', optionsTr: ['Sessiz ve boş.', 'Kalabalık ama fiyatlar iyi.', 'Çok uzakta.'], answerIndex: 1, explanationTr: '"crowded, but the prices are good" ifadesi açıkça belirtilmiş.' },
      { id: 'q2', promptTr: 'Bu hafta neyi denediler?', optionsTr: ['Yeni bir tarif.', 'Yeni bir iş.', 'Yeni bir oyun.'], answerIndex: 0, explanationTr: '"tried a new recipe for dinner" doğru cevabı verir.' },
    ],
  },
  {
    id: 'read-b1-01', level: 'B1', title: 'A changing neighbourhood', titleTr: 'Değişen bir mahalle',
    topic: 'community', minutes: 4,
    paragraphs: [
      'The neighbourhood has changed a lot in the last ten years. New families have moved in, and several old shops have become offices.',
      'Residents say that the streets are cleaner now, but they also worry about rising rents. A community group has started a small garden where children learn about plants.',
    ],
    translations: [
      'Mahalle son on yılda çok değişti. Yeni aileler taşındı ve birkaç eski dükkan ofise dönüştü.',
      'Sakinler sokakların artık daha temiz olduğunu söylüyor, ancak artan kiralar konusunda endişeleniyorlar. Bir topluluk grubu, çocukların bitkileri öğrendiği küçük bir bahçe kurdu.',
    ],
    focusWords: ['community', 'resident', 'rent', 'street', 'family', 'plant', 'change'],
    focusGrammar: ['gram-tenses-b1-perfect', 'gram-adj-adv-a2'],
    questions: [
      { id: 'q1', promptTr: 'Sakinlerin endişesi nedir?', optionsTr: ['Artan kiralar.', 'Temiz sokaklar.', 'Yeni bahçe.'], answerIndex: 0, explanationTr: '"worry about rising rents" ifadesi endişeyi belirtir.' },
      { id: 'q2', promptTr: 'Topluluk grubu ne yaptı?', optionsTr: ['Ofis açtı.', 'Küçük bir bahçe kurdu.', 'Dükkatları kapattı.'], answerIndex: 1, explanationTr: '"has started a small garden" doğru cevaptır.' },
    ],
  },
  {
    id: 'read-b1-02', level: 'B1', title: 'Energy at home', titleTr: 'Evde enerji',
    topic: 'environment', minutes: 4,
    paragraphs: [
      'Our family wanted to reduce energy costs, so we changed a few habits. We switched off the lights when we left a room and washed clothes in cold water.',
      'The biggest difference came from the heating system. A technician checked the boiler and explained how to use less gas without feeling cold.',
    ],
    translations: [
      'Ailemiz enerji maliyetlerini azaltmak istedi, bu yüzden birkaç alışkanlığımızı değiştirdik. Bir odadan çıkarken ışıkları kapatıyor ve çamaşırları soğuk suda yıkıyorduk.',
      'En büyük fark ısıtma sisteminden geldi. Bir teknisyen kazanı kontrol etti ve üşümeden daha az gaz kullanmayı anlattı.',
    ],
    focusWords: ['energy', 'cost', 'habit', 'light', 'heating', 'system', 'gas'],
    focusGrammar: ['gram-cond-a2-first', 'gram-adj-adv-a2'],
    questions: [
      { id: 'q1', promptTr: 'En büyük fark nereden geldi?', optionsTr: ['Işıklardan.', 'Isıtma sisteminden.', 'Çamaşır makinesinden.'], answerIndex: 1, explanationTr: 'Metinde "The biggest difference came from the heating system." deniyor.' },
      { id: 'q2', promptTr: 'Teknisyen ne yaptı?', optionsTr: ['Kazanı kontrol etti.', 'Yeni bir ev aldı.', 'Işıkları değiştirdi.'], answerIndex: 0, explanationTr: '"checked the boiler" ifadesi teknisyenin işini anlatır.' },
    ],
  },
  {
    id: 'read-b2-01', level: 'B2', title: 'Working across time zones', titleTr: 'Farklı saat dilimlerinde çalışmak',
    topic: 'work', minutes: 5,
    paragraphs: [
      'Distributed teams often struggle with meetings because colleagues work in different time zones. A good rule is to rotate the meeting hour so that nobody is always disadvantaged.',
      'Written updates also help: a short summary before the call gives everyone time to prepare questions. If a decision must be made quickly, a shared document can record it and reduce confusion later.',
    ],
    translations: [
      'Dağıtık ekipler, çalışanlar farklı saat dilimlerinde olduğu için toplantılarda zorlanabilir. İyi bir kural, kimsenin sürekli dezavantajlı olmaması için toplantı saatini döndürmektir.',
      'Yazılı güncellemeler de yardımcı olur: görüşmeden önce kısa bir özet herkese soru hazırlama zamanı verir. Hızlı bir karar verilmesi gerekiyorsa paylaşılan bir belge kararı kaydedip sonraki karışıklığı azaltabilir.',
    ],
    focusWords: ['colleague', 'meeting', 'decision', 'document', 'summary', 'prepare', 'record'],
    focusGrammar: ['gram-cond-b1-second', 'gram-passive-b1-b2'],
    questions: [
      { id: 'q1', promptTr: 'Yazar toplantı saati için ne öneriyor?', optionsTr: ['Sabit bir saat.', 'Saati döndürmek.', 'Toplantıyı iptal etmek.'], answerIndex: 1, explanationTr: '"rotate the meeting hour" öneridir.' },
      { id: 'q2', promptTr: 'Paylaşılan belge neyi azaltır?', optionsTr: ['Karışıklığı.', 'Maliyeti.', 'Uzunluğu.'], answerIndex: 0, explanationTr: '"reduce confusion later" ifadesi doğrudan verilmiştir.' },
    ],
  },
  {
    id: 'read-b2-02', level: 'B2', title: 'Sustainable cities', titleTr: 'Sürdürülebilir şehirler',
    topic: 'environment', minutes: 5,
    paragraphs: [
      'Urban planners increasingly design neighbourhoods where people can walk to shops, schools and parks. This reduces traffic and makes the streets safer for children.',
      'However, a sustainable city is not only about transport. It also needs affordable housing, green spaces and a reliable system for waste. If these parts are ignored, the project will not last.',
    ],
    translations: [
      'Şehir plancıları, insanların dükkanlara, okullara ve parklara yürüyerek gidebileceği mahalleler tasarlıyor. Bu trafiği azaltır ve sokakları çocuklar için daha güvenli hale getirir.',
      'Ancak sürdürülebilir bir şehir sadece ulaşımla ilgili değildir. Uygun fiyatlı konut, yeşil alanlar ve güvenilir bir atık sistemi de gerekir. Bu parçalar göz ardı edilirse proje uzun sürmez.',
    ],
    focusWords: ['urban', 'sustainable', 'traffic', 'housing', 'waste', 'reliable', 'ignore'],
    focusGrammar: ['gram-cond-a2-first', 'gram-complex-b2-relative'],
    questions: [
      { id: 'q1', promptTr: 'Yürünebilir mahallelerin faydası nedir?', optionsTr: ['Daha fazla araç.', 'Daha az trafik ve daha güvenli sokaklar.', 'Daha yüksek kiralar.'], answerIndex: 1, explanationTr: 'İlk paragrafta bu faydalar açıkça yazıyor.' },
      { id: 'q2', promptTr: 'Yazara göre projenin sürmesi için ne gerekir?', optionsTr: ['Sadece ulaşım.', 'Konut, yeşil alan ve atık sistemi.', 'Büyük otoparklar.'], answerIndex: 1, explanationTr: 'İkinci paragrafta bu üç unsur sayılıyor.' },
    ],
  },
  {
    id: 'read-c1-01', level: 'C1', title: 'The paradox of choice', titleTr: 'Seçim paradoksu',
    topic: 'psychology', minutes: 6,
    paragraphs: [
      'More options do not necessarily make people happier. When a decision offers too many alternatives, shoppers often delay it or choose the safest option, then wonder whether they made the right one.',
      'Researchers describe this as a paradox: abundance creates anxiety rather than freedom. A modest, well-curated selection can be more satisfying because it reduces the mental effort of comparison.',
    ],
    translations: [
      'Daha fazla seçenek insanları mutlu etmek zorunda değildir. Bir karar çok fazla alternatif sunduğunda, alıcılar genellikle kararı erteler veya en güvenli seçeneği seçer, sonra doğru yapıp yapmadıklarını merak ederler.',
      'Araştırmacılar bunu bir paradoks olarak tanımlar: bolluk özgürlük değil kaygı yaratır. Özenle seçilmiş küçük bir seçki, karşılaştırma zihinsel çabasını azalttığı için daha tatmin edici olabilir.',
    ],
    focusWords: ['paradox', 'alternative', 'abundance', 'anxiety', 'satisfying', 'comparison', 'modest'],
    focusGrammar: ['gram-participle-b2', 'gram-cleft-emphasis-b2'],
    questions: [
      { id: 'q1', promptTr: 'Bolluk ne yaratır?', optionsTr: ['Özgürlük.', 'Kaygı.', 'Kesinlik.'], answerIndex: 1, explanationTr: '"abundance creates anxiety rather than freedom" cümlesi açıktır.' },
      { id: 'q2', promptTr: 'Küçük bir seçki neden tatmin edicidir?', optionsTr: ['Karşılaştırma çabasını azalttığı için.', 'Daha ucuz olduğu için.', 'Daha fazla seçenek sunduğu için.'], answerIndex: 0, explanationTr: '"reduces the mental effort of comparison" gerekçedir.' },
    ],
  },
  {
    id: 'read-c1-02', level: 'C1', title: 'Evidence in public debate', titleTr: 'Kamu tartışmasında kanıt',
    topic: 'academic', minutes: 6,
    paragraphs: [
      'Public debate frequently treats a striking statistic as proof, although a single figure rarely establishes a general pattern. Reliable conclusions depend on context, method and the quality of the underlying data.',
      'For that reason, journalists and teachers increasingly emphasise evidence literacy: the ability to ask where a number came from, what it measures and which questions it leaves unanswered.',
    ],
    translations: [
      'Kamu tartışması çarpıcı bir istatistiği sık sık kanıt olarak ele alır, oysa tek bir rakam genel bir örüntüyü nadiren ortaya koyar. Güvenilir sonuçlar bağlama, yönteme ve temel verinin niteliğine bağlıdır.',
      'Bu nedenle gazeteciler ve öğretmenler kanıt okuryazarlığını giderek daha fazla vurguluyor: bir sayının nereden geldiğini, neyi ölçtüğünü ve hangi soruları yanıtsız bıraktığını sorma becerisi.',
    ],
    focusWords: ['evidence', 'statistic', 'reliable', 'conclusion', 'method', 'quality', 'measure'],
    focusGrammar: ['gram-reported-b2', 'gram-complex-b2-relative'],
    questions: [
      { id: 'q1', promptTr: 'Güvenilir sonuçlar neye bağlıdır?', optionsTr: ['Tek bir çarpıcı rakama.', 'Bağlam, yöntem ve veri niteliğine.', 'Kamuoyu görüşüne.'], answerIndex: 1, explanationTr: 'İlk paragrafın son cümlesi bu unsurları sıralar.' },
      { id: 'q2', promptTr: 'Kanıt okuryazarlığı nedir?', optionsTr: ['Sayıları ezberlemek.', 'Sorular sorma becerisi.', 'Tartışmadan kaçınmak.'], answerIndex: 1, explanationTr: 'İkinci paragrafta beceri olarak tanımlanıyor.' },
    ],
  },
  {
    id: 'read-c2-01', level: 'C2', title: 'The architecture of memory', titleTr: 'Hafızanın mimarisi',
    topic: 'literature', minutes: 7,
    paragraphs: [
      'Memory is less a repository than a reconstruction. Each time we recall an event, we reassemble it from fragments, and the act of reassembly subtly alters what we believe we stored.',
      'This is why two witnesses of the same incident can recount it with equal conviction yet irreconcilable detail. The mind favours coherence over accuracy, smoothing gaps with inferences it later mistakes for fact.',
    ],
    translations: [
      'Hafıza bir depo değil, daha çok bir yeniden kurmadır. Bir olayı her hatırlayışımızda onu parçalardan yeniden birleştiririz ve bu birleştirme eylemi sakladığımızı sandığımız şeyi incelikle değiştirir.',
      'Bu yüzden aynı olaya tanık olan iki kişi aynı kesinlikle ama uzlaştırılamayacak ayrıntılarla anlatabilir. Zihin doğruluk yerine tutarlılığı tercih eder, boşlukları sonradan gerçek sanacağı çıkarımlarla doldurur.',
    ],
    focusWords: ['repository', 'reconstruction', 'fragment', 'witness', 'coherence', 'accuracy', 'inference'],
    focusGrammar: ['gram-cleft-emphasis-b2', 'gram-participle-b2'],
    questions: [
      { id: 'q1', promptTr: 'Zihin neyi tercih eder?', optionsTr: ['Doğruluğu.', 'Tutarlılığı.', 'Kısalığı.'], answerIndex: 1, explanationTr: '"favours coherence over accuracy" ifadesi kesindir.' },
      { id: 'q2', promptTr: 'İki tanığın anlatımı neden farklılaşabilir?', optionsTr: ['Yalan söyledikleri için.', 'Yeniden kurma sırasında ayrıntıların değişmesi nedeniyle.', 'Aynı olayı görmedikleri için.'], answerIndex: 1, explanationTr: 'İlk paragraftaki yeniden kurma açıklaması buna dayanak oluşturur.' },
    ],
  },
  {
    id: 'read-c2-02', level: 'C2', title: 'Technology and attention', titleTr: 'Teknoloji ve dikkat',
    topic: 'technology', minutes: 7,
    paragraphs: [
      'The claim that technology has destroyed attention is too sweeping to be useful. What has changed is the economics of interruption: every notification is designed to be cheap to send and costly to ignore.',
      'Rather than resisting tools altogether, a more promising approach is to redesign the conditions in which we use them. Attention is not a fixed resource; it is a practice shaped by environment, habit and intention.',
    ],
    translations: [
      'Teknolojinin dikkati yok ettiği iddiası, faydalı olmayacak kadar geneldir. Değişen şey kesintinin ekonomisidir: her bildirim gönderilmesi ucuz, göz ardı edilmesi pahalı olacak şekilde tasarlanır.',
      'Araçlara tamamen direnmek yerine daha umut verici bir yaklaşım, onları kullanma koşullarını yeniden tasarlamaktır. Dikkat sabit bir kaynak değil; çevre, alışkanlık ve niyetle şekillenen bir uygulamadır.',
    ],
    focusWords: ['claim', 'interruption', 'notification', 'resist', 'redesign', 'intention', 'resource'],
    focusGrammar: ['gram-cond-b2-third-mixed', 'gram-wish-b2'],
    questions: [
      { id: 'q1', promptTr: 'Yazara göre değişen şey nedir?', optionsTr: ['Dikkatin kendisi.', 'Kesintinin ekonomisi.', 'İnsanların zekâsı.'], answerIndex: 1, explanationTr: '"the economics of interruption" doğrudan belirtilmiştir.' },
      { id: 'q2', promptTr: 'Dikkat nasıl tanımlanıyor?', optionsTr: ['Sabit bir kaynak.', 'Şekillenen bir uygulama.', 'Doğuştaki bir yetenek.'], answerIndex: 1, explanationTr: '"a practice shaped by environment, habit and intention" tanımdır.' },
    ],
  },
];

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const byLevel = Object.fromEntries(LEVELS.map((l) => [l, []]));
for (const text of texts) byLevel[text.level].push(text);

const index = {
  id: 'lingua-reading',
  version: 1,
  levels: LEVELS,
  totalTexts: texts.length,
  note: 'Reading Studio metinleri; tap-to-translate kelime anlamlarını vocab datasetinden çözer.',
};
writeFileSync(join(outDir, 'index.json'), JSON.stringify(index, null, 2) + '\n');
for (const level of LEVELS) {
  writeFileSync(join(outDir, `${level.toLowerCase()}.json`), JSON.stringify({ level, texts: byLevel[level] }, null, 2) + '\n');
}
console.log(`Reading dataset: ${texts.length} texts across ${LEVELS.join('/')}`);
