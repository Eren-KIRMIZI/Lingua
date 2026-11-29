#!/usr/bin/env node
/**
 * Adds the four curriculum objective fields to every grammar and speaking
 * lesson. The values are authored per lesson (not generated from a template);
 * all other lesson content, ids and levels are preserved byte-for-byte in
 * structure.
 *
 * Usage: node scripts/fill_learning_objectives.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LEVELS = ['a1', 'a2', 'b1', 'b2', 'c1', 'c2'];

// [learningObjectiveTr, learningObjectiveEn, communicativeFunctionTr, communicativeFunctionEn]
const OBJECTIVES = {
  'gram-nouns-a1': [
    'Belirli ve belirsiz tekil isimleri a/an/the ya da artikelsiz kullanarak doğru tanıtabilir.',
    'Introduce singular nouns with a/an/the or no article, and explain the choice.',
    'Yeni bir şeyden ilk kez ve sonra tekrar bahsetme.',
    'Mention something for the first time and refer back to it.',
  ],
  'gram-tenses-a1-present': [
    'Rutinler ile şu an olan eylemleri Present Simple ve Present Continuous ile ayırt edebilir.',
    'Distinguish routines from actions happening now using Present Simple and Continuous.',
    'Günlük alışkanlıkları ve anlık durumu anlatma.',
    'Describe habits and what is happening at the moment.',
  ],
  'gram-tobe-a1': [
    'am/is/are ile olumlu, olumsuz ve soru cümleleri kurabilir.',
    'Form affirmative, negative and question sentences with am/is/are.',
    'Kendini tanıtma ve basit durum bildirme.',
    'Introduce yourself and state simple facts.',
  ],
  'gram-pronouns-a1': [
    'Özne, nesne ve iyelik zamirlerini cümlede doğru yerde kullanabilir.',
    'Use subject, object and possessive pronouns correctly in sentences.',
    'Kişileri ve eşyaları tekrar etmeden işaret etme.',
    'Refer to people and things without repeating their names.',
  ],
  'gram-there-is-a1': [
    'Bir yerin varlığını ve konumunu There is/are ve temel edatlarla tarif edebilir.',
    'Describe existence and location with There is/are and basic place prepositions.',
    'Bir mekânda ne olduğunu tarif etme.',
    'Say what exists in a place and where it is.',
  ],
  'gram-modals-a1-can': [
    'can ve can’t ile yetenek ve nazik rica cümleleri kurabilir.',
    'Express ability and make polite requests with can and can’t.',
    'Yetenek bildirme ve yardım isteme.',
    'Say what you can do and ask for something politely.',
  ],
  'gram-prep-a1-time-place': [
    'Zaman ve yer bildiren in/on/at edatlarını doğru seçebilir.',
    'Choose in, on and at correctly for time and place expressions.',
    'Zaman ve konum bilgisi verme.',
    'Give time and location details clearly.',
  ],
  'gram-sentence-a1-wh': [
    'Wh- soruları ve basit emir cümleleriyle günlük bilgi isteyebilir.',
    'Ask everyday questions with Wh-words and give simple instructions.',
    'Bilgi sorma ve kısaca yönlendirme.',
    'Ask for information and give short directions.',
  ],
  'gram-nouns-a2': [
    'Sayılabilir ve sayılamayan isimleri çokluk ve miktar ifadeleriyle doğru kullanabilir.',
    'Use countable and uncountable nouns with correct plurals and quantities.',
    'Miktar ve adet bildirme.',
    'Talk about quantities and counts.',
  ],
  'gram-pronouns-a2': [
    'some/any/much/many/a few/a little ile miktarı doğru ifade edebilir.',
    'Express quantity with some, any, much, many, a few and a little.',
    'Miktar sorma ve az veya çok olduğunu belirtme.',
    'Ask about and describe amounts.',
  ],
  'gram-tenses-a2-past': [
    'Tamamlanmış geçmiş olaylarla o sırada süren olayları ayırt edebilir.',
    'Distinguish finished past events from ongoing ones in the past.',
    'Geçmişte olanları ve o an devam edenleri anlatma.',
    'Narrate completed events and background actions.',
  ],
  'gram-adj-adv-a2': [
    'Sıfat ve zarf farkını karşılaştırma yapılarında doğru uygulayabilir.',
    'Use adjectives and adverbs correctly, including basic comparisons.',
    'Nitelik ve karşılaştırma bildirme.',
    'Describe qualities and compare people or things.',
  ],
  'gram-prep-a2': [
    'in/on/at ve fiile bağlı edatları yaygın bağlamlarda doğru seçebilir.',
    'Choose in, on, at and common dependent prepositions in context.',
    'Zaman, yer ve kelime ilişkisi bildirme.',
    'Express time, place and connections between words.',
  ],
  'gram-tenses-a2-future': [
    'Will ve be going to arasında plan, niyet ve tahmin ayrımı yapabilir.',
    'Choose between will and be going to for plans, intentions and predictions.',
    'Gelecek plan ve tahminlerini paylaşma.',
    'Share future plans and predictions.',
  ],
  'gram-tenses-a2-prescont-future': [
    'Kesinleşmiş gelecek planlarını Present Continuous ile ifade edebilir.',
    'Express fixed future arrangements with Present Continuous.',
    'Kesin tarihli planları bildirme.',
    'State arrangements that are already fixed.',
  ],
  'gram-modals-a2-obligation': [
    'must, have to ve should ile zorunluluk ve tavsiye bildirebilir.',
    'Express obligation and advice with must, have to and should.',
    'Kural bildirme ve öneri verme.',
    'State rules and give recommendations.',
  ],
  'gram-tenses-a2-presperf': [
    'ever/never/just/already/yet ile deneyim ve yakın geçmişi anlatabilir.',
    'Describe experiences and recent past with ever, never, just, already and yet.',
    'Deneyim bildirme ve sonuç sorgulama.',
    'Talk about life experience and recent results.',
  ],
  'gram-cond-a2-first': [
    'Gerçek koşullarda zero ve first conditional cümleleri kurabilir.',
    'Form zero and first conditional sentences for real situations.',
    'Koşul ve sonuç ilişkisi kurma.',
    'Link conditions to likely results.',
  ],
  'gram-verbs-b1': [
    'Fiilden sonra gelen -ing ve to formlarını anlam farkına göre seçebilir.',
    'Choose gerund or infinitive forms after common verbs based on meaning.',
    'Etkinlik ve niyetleri doğru yapıda anlatma.',
    'Talk about activities and intentions with the right verb form.',
  ],
  'gram-tenses-b1-perfect': [
    'Present Perfect ile Past Simple arasında zaman ilişkisini doğru kurabilir.',
    'Choose between Present Perfect and Past Simple for past-to-present links.',
    'Geçmiş deneyimi şimdiyle ilişkilendirme.',
    'Connect past events to the present situation.',
  ],
  'gram-modals-b1': [
    'must/might/should ile zorunluluk, olasılık ve tavsiye derecelerini ifade edebilir.',
    'Express degrees of obligation, possibility and advice with modal verbs.',
    'Olasılık değerlendirme ve öneri sunma.',
    'Assess likelihood and offer suggestions.',
  ],
  'gram-questions-b1': [
    'Dolaylı soru yapılarıyla nazik ve düzenli sorular sorabilir.',
    'Ask polite, well-structured questions using indirect question forms.',
    'Nazik biçimde bilgi isteme.',
    'Request information in a polite register.',
  ],
  'gram-passive-b1-b2': [
    'Edilgen çatı ve have something done yapılarını uygun bağlamda kullanabilir.',
    'Use passive voice and causatives when the action matters more than the actor.',
    'Süreç ve hizmet sonuçlarını aktarma.',
    'Report processes and services without naming the doer.',
  ],
  'gram-used-to-b1': [
    'Geçmiş alışkanlıkları ve şimdiki duruma uyumu used to yapılarıyla anlatabilir.',
    'Describe past habits and present familiarity with used to structures.',
    'Geçmişle şimdiyi karşılaştırma.',
    'Contrast former habits with present reality.',
  ],
  'gram-relative-b1': [
    'who/which/that/where ile tanımlayıcı ilgi cümleleri kurabilir.',
    'Build defining relative clauses with who, which, that and where.',
    'Bir kişi veya nesneyi ayırt edici biçimde tanımlama.',
    'Identify a person or thing precisely in a sentence.',
  ],
  'gram-reported-b1': [
    'say/tell ve zaman kaydırmasıyla temel dolaylı anlatım yapabilir.',
    'Report what others said using say, tell and basic tense shifts.',
    'Başkasının sözünü aktarma.',
    'Relay someone else’s words accurately.',
  ],
  'gram-cond-b1-second': [
    'Hayali şimdi ve gelecek durumlar için second conditional kullanabilir.',
    'Use the second conditional for imaginary present and future situations.',
    'Varsayımsal durum ve sonuçları tartışma.',
    'Discuss hypothetical situations and their outcomes.',
  ],
  'gram-prepositions-b1': [
    'Yaygın fiil ve sıfat+edat kalıplarını doğru kullanabilir.',
    'Use common verb and adjective plus preposition patterns accurately.',
    'İlişki, ilgi ve sorumluluk bildirme.',
    'Express interest, dependence and responsibility patterns.',
  ],
  'gram-tenses-b2-past-perfect': [
    'Past Perfect ile olayların kronolojisini ve gelecek yapılarını netleştirebilir.',
    'Clarify event sequences with Past Perfect and use advanced future forms.',
    'Geçmiş olayların sırasını açıklama.',
    'Explain which past event happened first.',
  ],
  'gram-modals-b2-past': [
    'should have/must have/could have ile pişmanlık ve geçmiş çıkarımı ifade edebilir.',
    'Express regret and deductive reasoning about the past with modal perfects.',
    'Pişmanlık ve geçmişe dönük tahmin bildirme.',
    'Comment on past choices and infer what happened.',
  ],
  'gram-conditionals-b1-b2': [
    'Tüm koşul tiplerini ve karışık yapıları bağlama uygun seçebilir.',
    'Select zero, first, second, third and mixed conditionals by context.',
    'Farklı koşul ve sonuç ilişkileri kurma.',
    'Express real, unreal and mixed condition-result links.',
  ],
  'gram-reported-b2': [
    'Aktarım fiilleriyle dolaylı anlatımı üsluba uygun biçimde aktarabilir.',
    'Report speech with reporting verbs and appropriate style.',
    'Görüş ve iddiaları kaynak göstererek aktarma.',
    'Attribute claims and opinions in discussion.',
  ],
  'gram-complex-b2-relative': [
    'Tanımlayıcı ve tanımsız ilgi cümleciklerini ayırt ederek kullanabilir.',
    'Distinguish defining from non-defining relative clauses in use.',
    'Ek bilgi ile tanımlama yapma.',
    'Add defining and non-essential information smoothly.',
  ],
  'gram-participle-b2': [
    'Ortaç cümlecikleri ve zıtlık bağlaçlarıyla anlatımı sıkıştırabilir.',
    'Use participle clauses and contrast connectors to compress writing.',
    'Zaman ve zıtlık ilişkilerini kısa ifade etme.',
    'Pack timing and contrast into concise sentences.',
  ],
  'gram-cond-b2-third-mixed': [
    'Geçmiş pişmanlıkları ve bunların şimdiki sonuçlarını karma koşullarla anlatabilir.',
    'Express past regrets and their present results with third and mixed conditionals.',
    'Pişmanlık ile bugünkü durum arasında bağ kurma.',
    'Link a past regret to a present consequence.',
  ],
  'gram-wish-b2': [
    'wish/if only/would rather ile istek ve pişmanlıkları ifade edebilir.',
    'Express wishes, regrets and preferences with wish, if only and would rather.',
    'Keşke ve tercih bildirme.',
    'Voice wishes and preferences tactfully.',
  ],
  'gram-causative-b2': [
    'have/get something done ve make/let yapılarını doğru özneyle kullanabilir.',
    'Use have/get something done and make/let constructions accurately.',
    'Bir işi başkasına yaptırma ve izin verme.',
    'Talk about services arranged for you and permission given.',
  ],
  'gram-cleft-emphasis-b2': [
    'Cleft yapılarla cümlede vurgulamak istediği öğeyi öne çıkarabilir.',
    'Highlight the focused element of a message with cleft sentences.',
    'Vurgu ve odak yaratma.',
    'Shift emphasis to the information that matters most.',
  ],
  'gram-complex-c1-inversion': [
    'Devrik yapı, vurgu cümlesi ve ortaç cümleciklerini akademik üslupta kullanabilir.',
    'Use inversion, clefts and participle clauses in formal academic prose.',
    'İleri düzey vurgu ve akış yaratma.',
    'Create emphasis and cohesion in advanced texts.',
  ],
  'gram-subjunctive-c1': [
    'Mandative subjunctive ve devrik koşulları resmî bağlamda doğru kurabilir.',
    'Form mandative subjunctives and inverted conditionals in formal contexts.',
    'Talep, öneri ve varsayım bildirme.',
    'State demands, recommendations and unreal conditions formally.',
  ],
  'gram-discourse-c1': [
    'albeit/notwithstanding/insofar as gibi bağlaçlarla ödün ve sınır ifade edebilir.',
    'Express concession and scope with advanced discourse connectors.',
    'Karşı görüşü kabul edip sınır çizme.',
    'Concede a point while defining its limits.',
  ],
  'gram-nominal-c1': [
    'İsim cümlecikleri, extraposition ve wh-ever yapılarını esnek biçimde kullanabilir.',
    'Use nominal clauses, extraposition and wh-ever structures flexibly.',
    'Soyut özne ve odak oluşturma.',
    'Frame abstract subjects and focal points in argumentation.',
  ],
  'gram-passive-c1': [
    'İleri edilgen aktarım yapılarıyla kaynak belirtmeden iddia sunabilir.',
    'Present attributed claims with advanced passive reporting structures.',
    'Genel kabul ve uzman görüşü aktarma.',
    'Report general belief and expert claims impersonally.',
  ],
  'gram-modals-c1': [
    'Modal nüansları, geçmiş çıkarım ve yumuşatma ile kesinlik derecesini ayarlayabilir.',
    'Adjust certainty with modal nuance, past deduction and hedging.',
    'İddia gücünü ayarlama ve ihtiyatlı konuşma.',
    'Calibrate claims and speak with appropriate caution.',
  ],
  'gram-complex-c2-nuance': [
    'Subjunctive, ellipsis ve fronting yapılarını retorik hassasiyetle kullanabilir.',
    'Employ subjunctive, ellipsis and fronting for rhetorical precision.',
    'Üslupsal yoğunluk ve vurgu yaratma.',
    'Create stylistic density and controlled emphasis.',
  ],
  'gram-hedging-c2': [
    'Hedging, litotes ve üslup kaydırmasıyla anlamı incelikle sınırlandırabilir.',
    'Use hedging, litotes and register shifts to qualify meaning subtly.',
    'Ölçülü ifade ve ima yoluyla anlam verme.',
    'Convey meaning through restraint and implication.',
  ],
  'gram-fronting-so-such-c2': [
    'So/such devriki, pied-piping ve üslupsal öne çekmeyi resmî metinde kullanabilir.',
    'Apply so/such inversion, pied-piping and stylistic fronting in formal text.',
    'Resmî anlatımda ritim ve vurgu kurma.',
    'Shape rhythm and emphasis in high-register writing.',
  ],
  'gram-nominalisation-c2': [
    'Adlaştırma ve dilbilgisel metaforla akademik metni yoğunlaştırabilir.',
    'Condense academic writing through nominalisation and grammatical metaphor.',
    'Akademik yoğunluk ve nesnellik kazandırma.',
    'Achieve academic density and objectivity in prose.',
  ],
  'spk-intro-a1': [
    'Adını, geldiği yeri ve işini 2–3 cümleyle tanıtabilir.',
    'Introduce yourself with your name, origin and job in short turns.',
    'Sohbet başlatma ve kendini tanıtma.',
    'Open a conversation and introduce yourself.',
  ],
  'spk-daily-cafe-a1': [
    'Kafede sipariş verebilir, fiyat ve ödeme hakkında kısa sorular sorabilir.',
    'Order food and ask short questions about price and payment.',
    'Sipariş verme ve ödeme sorma.',
    'Place an order and handle payment.',
  ],
  'spk-directions-a1': [
    'Yol tarifi sorabilir ve basit yönlendirmeleri anlayabilir.',
    'Ask for directions and follow simple route instructions.',
    'Yer bulma ve ulaşım sorma.',
    'Find your way and ask about transport.',
  ],
  'spk-shopping-a1': [
    'Beden, renk ve fiyat sorarak kısa alışveriş diyaloğu yürütebilir.',
    'Ask about size, colour and price in a short shopping exchange.',
    'Alışverişte ihtiyaç belirtme.',
    'State what you want while shopping.',
  ],
  'spk-hotel-a1': [
    'Otele girişte rezervasyonunu ve oda tercihini kısaca ifade edebilir.',
    'Check in at a hotel and state your reservation and room preference.',
    'Konaklama işlemlerini başlatma.',
    'Handle a simple hotel check-in.',
  ],
  'spk-daily-a2': [
    'Restoran ve alışverişte nazik istek ve iade cümleleri kurabilir.',
    'Make polite requests and returns in restaurants and shops.',
    'Nazik istek ve şikâyet iletme.',
    'Request changes politely and report a problem.',
  ],
  'spk-travel-a2': [
    'Otel ve daire kiralama görüşmesinde temel koşulları sorabilir.',
    'Ask about basic terms when arranging a hotel or rental apartment.',
    'Seyahat düzenlemesi yapma.',
    'Arrange travel and accommodation details.',
  ],
  'spk-health-a2': [
    'Eczane ve klinikte belirti tarif edip temel sorular sorabilir.',
    'Describe symptoms and ask basic questions at a pharmacy or clinic.',
    'Sağlık sorunu bildirme.',
    'Explain a health issue to a professional.',
  ],
  'spk-invitations-a2': [
    'Davet edebilir, kabul edebilir ve kibarca reddedebilir.',
    'Invite someone, accept and decline politely with a reason.',
    'Sosyal plan yapma ve yanıtlama.',
    'Make and respond to social plans.',
  ],
  'spk-airport-a2': [
    'Havalimanında check-in, bagaj ve kapı bilgisi alabilir.',
    'Handle check-in, luggage and gate information at the airport.',
    'Seyahat sürecinde bilgi alma.',
    'Get the information needed before boarding.',
  ],
  'spk-work-routine-a2': [
    'İşini ve günlük çalışma düzenini anlaşılır cümlelerle anlatabilir.',
    'Describe your job and daily routine in clear simple sentences.',
    'Meslek ve rutin hakkında konuşma.',
    'Talk about work and daily routine.',
  ],
  'spk-health-b1': [
    'Doktor randevusu alabilir ve resmî kurumda ihtiyacını açıklayabilir.',
    'Book a doctor’s appointment and explain your need at an official office.',
    'Resmî ve sağlık görüşmelerini yürütme.',
    'Manage appointments and official interactions.',
  ],
  'spk-work-b1': [
    'İş görüşmesinde deneyimini STAR yöntemiyle örnekleyerek anlatabilir.',
    'Present experience in an interview using STAR-style examples.',
    'Yetkinlikleri örnekle sunma.',
    'Demonstrate competence with concrete examples.',
  ],
  'spk-meetings-b1': [
    'Toplantıda fikrini söyleyebilir ve kibar biçimde karşı çıkabilir.',
    'Share an opinion in a meeting and disagree politely.',
    'Görüş alışverişi yapma.',
    'Exchange views without causing friction.',
  ],
  'spk-problem-solving-b1': [
    'Bir sorunu tarif edebilir ve yardım ya da çözüm isteyebilir.',
    'Describe a problem and ask for practical help or a solution.',
    'Sorun bildirme ve destek isteme.',
    'Report an issue and request assistance.',
  ],
  'spk-opinion-b1': [
    'Görüşünü gerekçesiyle savunabilir ve farklı görüşe nazikçe yanıt verebilir.',
    'Defend an opinion with reasons and respond to a different view politely.',
    'Görüş savunma ve tartışmaya katılma.',
    'Justify your position in a discussion.',
  ],
  'spk-narrating-b1': [
    'Geçmiş bir olayı zaman sırası ve beklenmedik dönüşlerle anlatabilir.',
    'Narrate a past event with clear sequence and an unexpected turn.',
    'Hikâye anlatma ve akış kurma.',
    'Tell a story that holds the listener’s attention.',
  ],
  'spk-meetings-b2': [
    'Toplantıda görüş belirtip uzlaşma sağlayan değişiklik önerileri sunabilir.',
    'State views in a meeting and propose changes that build agreement.',
    'Uzlaşma arayan tartışma yürütme.',
    'Keep a discussion constructive and solution-focused.',
  ],
  'spk-tech-b2': [
    'Teknik tercihleri, ödünleşimleri ve kod incelemesi yorumlarını açıklayabilir.',
    'Explain technical choices, trade-offs and code review comments.',
    'Teknik kararları gerekçelendirme.',
    'Justify technical decisions to colleagues.',
  ],
  'spk-work-b2': [
    'Proje durumu ve kapsam değişikliğini net biçimde aktarıp müzakere edebilir.',
    'Report project status and negotiate scope changes clearly.',
    'İş güncellemesi ve müzakere.',
    'Update stakeholders and negotiate scope.',
  ],
  'spk-negotiation-b2': [
    'Teslim tarihi, kapsam ve ücret konularında sakin biçimde pazarlık yapabilir.',
    'Negotiate deadlines, scope and fees calmly and professionally.',
    'Karşılıklı kabul edilebilir koşullar kurma.',
    'Reach mutually acceptable terms.',
  ],
  'spk-presentation-b2': [
    'Sunumunu yapılandırabilir ve gelen soruları düzenli yanıtlayabilir.',
    'Structure a presentation and handle audience questions coherently.',
    'Bilgi sunma ve soru yönetme.',
    'Present information and manage Q&A.',
  ],
  'spk-debate-b2': [
    'Artıları eksileri tartıp karşı argümanı ölçülü biçimde yanıtlayabilir.',
    'Weigh trade-offs and answer counterarguments without overstating.',
    'Argüman değerlendirme ve yanıtlama.',
    'Evaluate arguments and respond fairly.',
  ],
  'spk-fluency-c1': [
    'Yumuşatma ve nüans kullanarak akıcı, ikna edici ve ölçülü konuşabilir.',
    'Speak with fluency, nuance and persuasive hedging in senior contexts.',
    'Üst düzey akıcılık ve ikna.',
    'Persuade with controlled nuance.',
  ],
  'spk-tech-c1': [
    'Mimari ödünleşimleri, olay analizini ve stratejik itirazı net ifade edebilir.',
    'Explain architecture trade-offs, post-mortems and strategic pushback.',
    'Teknik strateji tartışması yürütme.',
    'Challenge technical strategy constructively.',
  ],
  'spk-debate-c1': [
    'Varsayımları sorgulayarak akademik ve politika tartışmasına katılabilir.',
    'Challenge assumptions gracefully in academic and policy debates.',
    'Varsayım sorgulama ve tartışma yönetme.',
    'Question premises and steer a high-level debate.',
  ],
  'spk-work-c1': [
    'Yüksek riskli müzakerede kapsamı koruyabilir ve durumu üst birime taşıyabilir.',
    'Protect scope in high-stakes negotiation and escalate issues professionally.',
    'Kapsam koruma ve eskalasyon.',
    'Hold your position and escalate when needed.',
  ],
  'spk-fluency-c2': [
    'Diplomasi, ince vurgu ve ironik anlamı bağlama uygun kullanabilir.',
    'Use diplomacy, subtle emphasis and irony appropriately in high-stakes talk.',
    'İma ve diplomasi ile anlam yönetme.',
    'Manage meaning through implication and restraint.',
  ],
  'spk-debate-c2': [
    'Bir argümanı yeniden çerçevelendirip epistemik hassasiyetle tartışabilir.',
    'Reframe an argument and discuss it with epistemic precision.',
    'Çerçeve değiştirme ve kesinlik derecesi bildirme.',
    'Reframe debate and signal degrees of certainty.',
  ],
  'spk-work-c2': [
    'Kriz brifingi verip ölçülü ifade ve ikna edici itidalle yönlendirme yapabilir.',
    'Deliver crisis briefings with understatement and persuasive restraint.',
    'Kriz iletişimi ve ölçülü ikna.',
    'Guide others through a crisis with calm precision.',
  ],
};

const FIELDS = [
  'learningObjectiveTr',
  'learningObjectiveEn',
  'communicativeFunctionTr',
  'communicativeFunctionEn',
];

let written = 0;
for (const mod of ['grammar', 'speaking']) {
  for (const level of LEVELS) {
    const file = join(ROOT, 'public', 'datasets', mod, `${level}.json`);
    const shard = JSON.parse(readFileSync(file, 'utf8'));
    shard.lessons = shard.lessons.map((lesson) => {
      const values = OBJECTIVES[lesson.id];
      if (!values) throw new Error(`No authored objectives for ${mod}/${level} lesson "${lesson.id}"`);
      const out = { ...lesson };
      FIELDS.forEach((key, i) => { out[key] = values[i]; });
      return out;
    });
    writeFileSync(file, `${JSON.stringify(shard, null, 2)}\n`);
    written += shard.lessons.length;
    console.log(`${mod}/${level}: ${shard.lessons.length}`);
  }
}

if (written !== Object.keys(OBJECTIVES).length) {
  throw new Error(`Lesson count mismatch: wrote ${written}, authored ${Object.keys(OBJECTIVES).length}`);
}
console.log(`Filled ${FIELDS.length} objective fields on ${written} lessons (${written * FIELDS.length} values).`);
