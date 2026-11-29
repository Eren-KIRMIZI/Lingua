#!/usr/bin/env node
/* Research-backed speaking additions: A1–B1. Original Lingua copy. */
import { s } from './lib/curriculum_builders.mjs';

export default [
  // ── A1 (+1): CEFR spoken-production can-do for A1 ─────────────────────────
  s([
    `spk-describe-a1`, `introductions`, `A1`,
    `Describing Where You Live & People You Know`,
    `Yaşadığın Yeri ve Tanıdıklarını Anlatma`,
    `Kısa ve basit cümlelerle evini, mahalleni ve yakınındaki insanları tarif etme; CEFR A1 konuşma üretiminin temel işlevi.`,
    [
      [`I live in a small apartment near the station.`, `İstasyonun yakınında küçük bir dairede yaşıyorum.`, `/aɪ lɪv ɪn ə smɔːl əˈpɑːtmənt nɪər ðə ˈsteɪʃən/`, `daily`, `null`],
      [`My sister works at a hospital.`, `Kız kardeşim bir hastanede çalışıyor.`, `/maɪ ˈsɪstər wɜːks æt ə ˈhɒspɪtəl/`, `daily`, `null`],
      [`There is a park opposite my building.`, `Binamın karşısında bir park var.`, `/ðer ɪz ə pɑːk ˈɒpəzɪt maɪ ˈbɪldɪŋ/`, `daily`, `There is ile tekil, there are ile çoğul kullanılır.`],
      [`It's quiet, but it's a bit far from work.`, `Sessiz ama işe biraz uzak.`, `/ɪts ˈkwaɪət bʌt ɪts ə bɪt fɑː frɒm wɜːk/`, `daily`, `But ile zıtlık eklemek konuşmayı doğallaştırır.`],
    ],
    [
      [`Alex`, `partner`, `Where do you live? Is it far from here?`, `Nerede yaşıyorsun? Buradan uzak mı?`, `null`],
      [`You`, `self`, `I live near the central station. It takes me twenty minutes to get here.`, `Merkez istasyonun yakınında yaşıyorum. Buraya gelmem yirmi dakika sürüyor.`, `near ile mesafe, takes ile süre verilir.`],
      [`Alex`, `partner`, `Who lives with you?`, `Seninle kim yaşıyor?`, `null`],
      [`You`, `self`, `My brother and I live with our mother. Our flat is small but bright.`, `Kardeşim ve ben annemizle yaşıyoruz. Dairemiz küçük ama aydınlık.`, `Kısa sıfatlarla tanıtım yapılır.`],
    ],
    [`Sentence stress on content words`, `/ˈsteɪʃən · ˈhɒspɪtəl · ˈpɑːk/`, `Yer ve kişi adlarına vurgu yap; artikel ve edatları hızlı geç.`, [`station`, `hospital`, `park`, `apartment`, `brother`]],
    [
      [`Yaşadığın yeri ve oradaki bir özelliği iki cümleyle anlat.`, `I live in a quiet neighbourhood near the park. It's small, but I like it.`, `Sessiz bir mahallede, parkın yakınında yaşıyorum. Küçük ama seviyorum.`],
      [`Ailenizden birini tanıt: nerede çalışıyor veya ne yapıyor?`, `My sister is a nurse. She works at the hospital near my home.`, `Kız kardeşim hemşire. Evimin yakınındaki hastanede çalışıyor.`],
    ],
    `Yaşadığın yeri ve tanıdıklarını basit cümlelerle tanıtabilir.`,
    `Describe your home and people you know in simple sentences.`,
    `Kendin ve yakın çevren hakkında kısa konuşma yapma.`,
    `Give a short personal description at A1 level.`,
  ]),

  // ── A2 (+2): Companion Volume turn-taking and cooperation scales ──────────
  s([
    `spk-turntaking-a2`, `interactionStrategies`, `A2`,
    `Keeping a Short Conversation Going`,
    `Kısa Bir Sohbeti Sürdürme`,
    `Sırayı beklemek, kısa bir takip sorusu sormak ve sohbeti nazikçe kapatmak; CEFR etkileşim ölçeğinin A2+ basamağı.`,
    [
      [`That sounds interesting. Tell me more!`, `Bu ilginç görünüyor. Daha fazlasını anlat!`, `/ðæt saʊndz ˈɪntrəstɪŋ tel miː mɔː/`, `daily`, `İlgi gösteren kısa dönüşler sohbeti açar.`],
      [`What about you?`, `Sen ne dersin?`, `/wɒt ˈaʊt juː/`, `daily`, `Sözü karşı tarafa vermek için doğal bir kalıp.`],
      [`Sorry, go ahead.`, `Özür dilerim, sen devam et.`, `/ˈsɒri ɡəʊ əˈhed/`, `daily`, `Söz kesildiğinde sırayı geri verir.`],
      [`Anyway, I should get back to work.`, `Her neyse, işe dönmem gerekiyor.`, `/ˈeniweɪ aɪ ʃʊd ɡet bæk tuː wɜːk/`, `daily`, `Sohbeti nazikçe bitirme yolu.`],
    ],
    [
      [`Alex`, `partner`, `I went to a concert last night.`, `Dün gece bir konsere gittim.`, `null`],
      [`You`, `self`, `Really? What was the music like?`, `Gerçekten mi? Müzik nasıldı?`, `Kısa tepki + takip sorusu.`],
      [`Alex`, `partner`, `It was great. The singer was amazing.`, `Harikaydı. Şarkıcı muhteşemdi.`, `null`],
      [`You`, `self`, `Nice! Anyway, I should get back to work. Let's talk later.`, `Güzel! Her neyse, işe dönmem gerekiyor. Sonra konuşalım.`, `Kapanış dönüşü nazik ve net.`],
    ],
    [`Turn-taking chunking`, `/ˈriːəli · wɒts ðə mjuːzɪk laɪk/`, `Kısa dönüşlerde vurgu tek sözcüğe düşer; soruda ton yükselir.`, [`Really`, `concert`, `music`, `later`, `work`]],
    [
      [`Arkadaşının anlattığı bir olaya iki kısa dönüşle tepki ver.`, `Really? What happened next?`, `Gerçekten mi? Sonra ne oldu?`],
      [`Sohbeti nazikçe bitir.`, `Anyway, I should go now. Let's talk tomorrow!`, `Her neyse, şimdi gitmem gerekiyor. Yarın konuşalım!`],
    ],
    `Sohbet sırasını koruyup kısa takip sorularıyla konuşmayı sürdürebilir.`,
    `Take turns and keep a simple conversation going.`,
    `Sohbet başlatma, sürdürme ve bitirme.`,
    `Manage short face-to-face exchanges politely.`,
  ]),

  s([
    `spk-clarify-a2`, `interactionStrategies`, `A2`,
    `Asking for Repetition, Clarification & Advice`,
    `Tekrar, Açıklama ve Tavsiye İsteme`,
    `Anlamadığında tekrar istemek, bir sözcüğün anlamını sormak ve basit tavsiye almak; işbirliği stratejisinin temel parçası.`,
    [
      [`Sorry, could you say that again, please?`, `Özür dilerim, bunu tekrar söyler misin?`, `/ˈsɒri kʊd juː seɪ ðæt əˈɡen pliːz/`, `daily`, `Could, say ve again yumuşak bir istek kurar.`],
      [`What does "deadline" mean?`, `"Deadline" ne demek?`, `/wɒt dʌz ðə ˈdedlaɪn miːn/`, `daily`, `Kelime anlamı sormak için "mean" kullanılır.`],
      [`Do you mean tomorrow morning?`, `Yarın sabahı mı kastettin?`, `/duː juː miːn təˈmɒrəʊ ˈmɔːnɪŋ/`, `daily`, `Anladığını doğrulamak için kullanılır.`],
      [`What should I do?`, `Ne yapmalıyım?`, `/wɒt ʃʊd aɪ duː/`, `daily`, `Basit tavsiye isteği.`],
    ],
    [
      [`Alex`, `partner`, `Send me the file before the deadline.`, `Dosyayı teslim tarihinden önce gönder bana.`, `null`],
      [`You`, `self`, `Sorry, what does "deadline" mean?`, `Özür dilerim, "deadline" ne demek?`, `Bilinmeyen sözcüğü doğrudan sor.`],
      [`Alex`, `partner`, `It means the last day to send it.`, `Göndermek için son gün demek.`, `null`],
      [`You`, `self`, `Do you mean Friday? What should I do first?`, `Cuma gününü mü kastettin? Önce ne yapmalıyım?`, `Doğrulama + tavsiye isteği birleşir.`],
    ],
    [`Polite request intonation`, `/kʊd juː ˈriːpiːt ðæt/`, `Could ile istekte ton yumuşak düşer; zorlayıcı "Repeat!" denmez.`, [`Sorry`, `again`, `mean`, `should`, `Friday`]],
    [
      [`Anlamadığın bir cümle için nazikçe tekrar iste.`, `Sorry, could you say that again a bit more slowly?`, `Özür dilerim, bunu biraz daha yavaş tekrar söyler misin?`],
      [`Bir sözcüğün anlamını sor ve doğrula.`, `What does "reschedule" mean? Do you mean we move it to Monday?`, `"Reschedule" ne demek? Pazartesiye alacağımızı mı kastettin?`],
    ],
    `Anlama güçlüğünü nazikçe ifade edip basit tavsiye isteyebilir.`,
    `Request repetition, clarify meaning and ask for simple advice.`,
    `İletişim kopukluğunu onarma.`,
    `Use repair strategies in everyday interactions.`,
  ]),

  // ── B1 (+3): repair, clarification and mediation ──────────────────────────
  s([
    `spk-repair-b1`, `interactionStrategies`, `B1`,
    `Self-Correction, Reformulation & Smooth Repair`,
    `Kendini Düzeltme ve Yeniden İfade Etme`,
    `Konuşurken yanlış söylediğini fark ettiğinde akıcı kalarak düzeltmek; akıcılık ölçeğinin B1 basamağındaki temel beceri.`,
    [
      [`I mean, not next week — this week.`, `Yani, gelecek hafta değil — bu hafta.`, `/aɪ miːn nɒt nekst wiːk ðɪs wiːk/`, `daily`, `I mean ile yumuşak düzeltme yapılır.`],
      [`Sorry, let me say that differently.`, `Özür dilerim, bunu farklı söyleyeyim.`, `/ˈsɒri let miː seɪ ðæt ˈdɪfrəntli/`, `daily`, `Yeniden ifade sinyali verir.`],
      [`What I meant was that we need more time.`, `Kastettiğimiz, daha fazla zamana ihtiyacımız olduğuydu.`, `/wɒt aɪ ment wɒz ðæt wiː niːd mɔː taɪm/`, `daily`, `Önceki sözün niyetini açıklar.`],
      [`Let me put it another way.`, `Bunu başka bir şekilde ifade edeyim.`, `/let miː pʊt ɪt əˈnʌðə weɪ/`, `daily`, `Resmî olmayan ama profesyonel bir yeniden ifade kalıbı.`],
    ],
    [
      [`Alex`, `partner`, `So we'll deliver it on Friday, right?`, `Yani cuma teslim edeceğiz, değil mi?`, `null`],
      [`You`, `self`, `Actually, I mean next Monday, not Friday. Sorry.`, `Aslında cuma değil, gelecek pazartesi demek istedim. Kusura bakma.`, `I mean ile düzeltme yapılır.`],
      [`Alex`, `partner`, `That's a week later. Is that possible?`, `Bu bir hafta daha geç demek. Mümkün mü?`, `null`],
      [`You`, `self`, `What I meant was that the data arrives on Friday; we deliver on Monday.`, `Kastettiğim şu: veri cuma gelir, biz pazartesi teslim ederiz.`, `Yeniden ifade ile karışıklık giderilir.`],
    ],
    [`Repair prosody: pause and reset`, `/aɪ miːn · wɒt aɪ ment wɒz/`, `Düzeltmeden önce kısa bir duraklama, dinleyicinin algısını kolaylaştırır.`, [`mean`, `differently`, `meant`, `way`, `Friday`]],
    [
      [`Yanlış söylediğin bir tarihi düzelt.`, `Sorry, I mean Tuesday, not Monday.`, `Kusura bakma, pazartesi değil salı demek istedim.`],
      [`Bir cümleyi daha anlaşılır şekilde yeniden ifade et.`, `Let me put it another way: we need two more days.`, `Bunu başka şekilde söyleyeyim: iki güne daha ihtiyacımız var.`],
    ],
    `Konuşma sırasında kendi hatanı akıcı biçimde düzeltebilir.`,
    `Self-repair and reformulate without losing fluency.`,
    `Hataları akıcılık bozmadan yönetme.`,
    `Maintain flow while correcting your own speech.`,
  ]),

  s([
    `spk-check-b1`, `interactionStrategies`, `B1`,
    `Checking Understanding & Inviting Elaboration`,
    `Anlayıp Anlamadığını Kontrol Etme ve Ayrıntı İsteme`,
    `Karşı tarafın ne demek istediğini teyit etmek ve açılım istemek; CEFR'de B1 "ask someone to clarify or elaborate" becerisidir.`,
    [
      [`So what you're saying is that we should delay it.`, `Yani demek istediğin bunu ertelememiz gerektiği.`, `/səʊ wɒt juːə ˈseɪɪŋ ɪz ðæt wiː ʃʊd dɪˈleɪ ɪt/`, `daily`, `So ile özetleyerek teyit alınır.`],
      [`Could you give me an example?`, `Bana bir örnek verebilir misin?`, `/kʊd juː ɡɪv miː ən ɪɡˈzɑːmpl/`, `daily`, `Soyut bir açıklamayı somutlaştırır.`],
      [`Do you mean the old version or the new one?`, `Eski sürümü mü, yenisini mi kastettin?`, `/duː juː miːn ðə əʊld ˈvɜːʒən ɔː ðə njuː wʌn/`, `daily`, `Seçenekleri netleştirir.`],
      [`Could you explain why that matters?`, `Bunun neden önemli olduğunu açıklayabilir misin?`, `/kʊd juː ɪkˈspleɪn waɪ ðæt ˈmætəz/`, `daily`, `Gerekçe ister, cevabı derinleştirir.`],
    ],
    [
      [`Alex`, `partner`, `The new process should reduce errors overall.`, `Yeni süreç genelde hataları azaltmalı.`, `null`],
      [`You`, `self`, `So what you're saying is that accuracy improves, but speed may drop. Is that right?`, `Yani doğruluğun arttığını ama hızın düşebileceğini söylüyorsun. Doğru mu?`, `Özet + onay sorusu.`],
      [`Alex`, `partner`, `Exactly. But the drop is small.`, `Aynen. Ama düşüş küçük.`, `null`],
      [`You`, `self`, `Could you give me an example from last month?`, `Geçen aydan bir örnek verebilir misin?`, `Ayrıntı isteği tartışmayı somutlaştırır.`],
    ],
    [`Confirmation intonation`, `/ɪz ðæt raɪt · ˈeksəktli/`, `Teyit sorusunda ton yükselir; özet kısmı düşük tonda kalır.`, [`saying`, `example`, `version`, `matters`, `right`]],
    [
      [`Duyduğun bir görüşü özetleyip teyit et.`, `So you think we should wait. Is that right?`, `Yani beklememiz gerektiğini düşünüyorsun. Doğru mu?`],
      [`Bir iddiayı örnek isteyerek derinleştir.`, `Could you give me a real example of that problem?`, `Bu sorunun gerçek bir örneğini verebilir misin?`],
    ],
    `Başkasının sözünü özetleyip açıklama isteyebilir.`,
    `Check understanding and invite elaboration.`,
    `Tartışmada karşılıklı anlayışı sağlama.`,
    `Confirm meaning and ask for supporting detail.`,
  ]),

  s([
    `spk-relay-b1`, `mediation`, `B1`,
    `Relaying Messages & Explaining Simple Information`,
    `Mesaj İletme ve Basit Bilgiyi Açıklama`,
    `Bir kişiden aldığın bilgiyi başkasına aktarmak; CEFR Companion Volume'ın mediasyon ölçeğinin B1 düzeyindeki karşılığı.`,
    [
      [`Alex asked me to tell you the meeting is at three.`, `Alex toplantının üçte olduğunu bana iletti.`, `/ˈæleks ɑːskt miː tuː tel juː ðə ˈmiːtɪŋ ɪz æt θriː/`, `daily`, `Asked me to tell you, aktarımı net gösterir.`],
      [`According to the email, the office is closed tomorrow.`, `E-postaya göre ofis yarın kapalı.`, `/əˈkɔːdɪŋ tuː ði ˈiːmeɪl ðə ˈɒfɪs ɪz kləʊzd təˈmɒrəʊ/`, `daily`, `Kaynak bildirmek aktarımı güvenilir kılar.`],
      [`In short, we need to send it today.`, `Kısacası bugün göndermemiz gerekiyor.`, `/ɪn ʃɔːt wiː niːd tuː send ɪt təˈdeɪ/`, `daily`, `Uzun bilgiyi kısaltır.`],
      [`Would you like me to pass that on to the team?`, `Bunu ekibe ben iletmemi ister misin?`, `/wʊd juː laɪk miː tuː pɑːs ðæt ɒn tuː ðə tiːm/`, `daily`, `Gönüllü aktarım teklifi.`],
    ],
    [
      [`Alex`, `partner`, `Tell Sarah the client moved the call to 4 pm.`, `Sarah'a müşterinin görüşmeyi saat 4'e aldığını söyle.`, `null`],
      [`You`, `self`, `Sure. According to you, the call is at four, not three.`, `Tamam. Sana göre görüşme üçte değil dörtte.`, `Aktarımda kaynağı ve değişikliği netleştir.`],
      [`Alex`, `partner`, `And mention the file should be ready.`, `Ve dosyanın hazır olması gerektiğini de söyle.`, `null`],
      [`You`, `self`, `In short: the call is at four and the file must be ready. I'll pass that on.`, `Kısacası: görüşme dörtte ve dosya hazır olmalı. İleteceğim.`, `İki bilgiyi tek mesajda özetler.`],
    ],
    [`Chunking a relayed message`, `/ɪn ʃɔːt · əˈkɔːdɪŋ tuː/`, `Aktarımda kısa duraklamalar, alıcının bilgiyi işlemesini kolaylaştırır.`, [`meeting`, `email`, `team`, `client`, `ready`]],
    [
      [`Bir mesajı üçüncü bir kişiye aktar.`, `Alex asked me to tell you that the meeting starts at three.`, `Alex toplantının üçte başladığını bana iletti.`],
      [`Bir e-postanın özünü tek cümleyle aktar.`, `According to the email, the office will be closed tomorrow.`, `E-postaya göre ofis yarın kapalı olacak.`],
    ],
    `Başkasından aldığın bilgiyi kaynağını belirterek aktarabilir.`,
    `Relay a short message with accurate source and summary.`,
    `Bilgiyi doğru ve sorumlu biçimde iletme.`,
    `Mediate simple information between speakers.`,
  ]),
];
