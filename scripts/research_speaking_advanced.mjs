#!/usr/bin/env node
/* Research-backed speaking additions: B2–C2. Original Lingua copy. */
import { s } from './lib/curriculum_builders.mjs';

export default [
  // ── B2 (+3) ────────────────────────────────────────────────────────────────
  s([
    `spk-fluency-b2`, `fluencyPronunciation`, `B2`,
    `Fluency Under Pressure: Pausing & Reformulating`,
    `Baskı Altında Akıcılık: Duraklama ve Yeniden Kurma`,
    `Düşünmek için zaman kazanmak, bilgiyi parçalara bölmek ve yarım kalan cümleyi toparlamak; B2 akıcılık ölçeğinin pratik karşılığı.`,
    [
      [`Let me think for a second.`, `Bir saniye düşüneyim.`, `/let miː θɪŋk fɔːr ə ˈsekənd/`, `daily`, `Duraklamayı doğal kılan short filler.`],
      [`There are two things to consider here.`, `Burada dikkate alınacak iki şey var.`, `/ðer ɑː tuː θɪŋz tuː kənˈsɪdə hɪər/`, `daily`, `Yapıyı önceden haber vererek akıcılığı korur.`],
      [`Sorry, I lost my train of thought.`, `Kusura bakma, düşüncemi kaybettim.`, `/ˈsɒri aɪ lɒst maɪ treɪn əv θɔːt/`, `daily`, `Konu kopmasını dürüstçe onarır.`],
      [`Where was I? Ah yes, the budget.`, `Nerede kalmıştım? Ha evet, bütçe.`, `/weər wɒz aɪ ɑː jes ðə ˈbʌdʒɪt/`, `daily`, `Kaldığın yere dönmeyi sağlar.`],
    ],
    [
      [`Alex`, `partner`, `Can you explain the delay in one minute?`, `Gecikmeyi bir dakikada açıklar mısın?`, `null`],
      [`You`, `self`, `Sure. Let me think for a second. There are two things to consider: the data and the approval.`, `Tabii. Bir saniye düşüneyim. İki şey var: veri ve onay.`, `Duraklama + yapı sinyali.`],
      [`Alex`, `partner`, `And which one is the real problem?`, `Hangisi asıl sorun?`, `null`],
      [`You`, `self`, `Sorry, I lost my train of thought. Where was I? Ah yes — the approval took ten days.`, `Kusura bakma, düşüncemi kaybettim. Neredeydim? Ha evet — onay on gün sürdü.`, `Onarım sonrası ana noktaya dönüş.`],
    ],
    [`Chunking and pausing`, `/let miː θɪŋk · ðer ɑː tuː θɪŋz/`, `Uzun cümleyi iki-üç parçaya böl; her parçada bir ana fikir olsun.`, [`second`, `consider`, `budget`, `approval`, `delay`]],
    [
      [`Bir dakikalık açıklamaya yapı sinyaliyle başla.`, `There are two reasons for this: timing and cost.`, `Bunun iki nedeni var: zamanlama ve maliyet.`],
      [`Düşüncen koptuğunda konuşmayı toparla.`, `Where was I? Ah yes, the client's decision came late.`, `Nerede kalmıştım? Ha evet, müşterinin kararı geç geldi.`],
    ],
    `Zaman baskısı altında duraklayıp yeniden yapılandırarak akıcı konuşabilir.`,
    `Maintain fluency under pressure with pauses and reformulation.`,
    `Akıcılığı düşünme süresiyle birlikte yönetme.`,
    `Keep speaking coherently while organising your thoughts.`,
  ]),

  s([
    `spk-signpost-b2`, `interactionStrategies`, `B2`,
    `Signposting & Structuring a Spoken Argument`,
    `Sözlü Argümanı Yönlendirme ve Yapılandırma`,
    `Dinleyiciyi giriş, ana noktalar ve sonuç arasında taşımak; B2 sunum ve tartışma becerisinin çekirdeği.`,
    [
      [`I'd like to make three points.`, `Üç noktaya değinmek istiyorum.`, `/aɪd laɪk tuː meɪk θriː pɔɪnts/`, `daily`, `Dinleyiciye yapıyı önceden verir.`],
      [`Turning to the second issue...`, `İkinci konuya geçerken...`, `/ˈtɜːnɪŋ tuː ðə ˈsekənd ˈɪʃuː/`, `formal`, `Geçişi açıkça işaretler.`],
      [`Let me illustrate that with a number.`, `Bunu bir rakamla örneklendireyim.`, `/let miː ˈɪləstreɪt ðæt wɪð ə ˈnʌmbər/`, `daily`, `Soyut iddiayı somut kanıtla destekler.`],
      [`To wrap up, the safest option is the second one.`, `Özetle, en güvenli seçenek ikincisi.`, `/tuː ræp ʌp ðə ˈseɪfɪst ˈɒpʃən ɪz ðə ˈsekənd wʌn/`, `daily`, `Sonuç sinyali verir.`],
    ],
    [
      [`Alex`, `partner`, `How would you defend the new proposal?`, `Yeni öneriyi nasıl savunursun?`, `null`],
      [`You`, `self`, `I'd like to make three points: cost, risk and timing.`, `Üç noktaya değineceğim: maliyet, risk ve zamanlama.`, `Yapı sinyali.`],
      [`Alex`, `partner`, `Start with cost.`, `Maliyetle başla.`, `null`],
      [`You`, `self`, `Turning to cost, we save around fifteen percent. To wrap up, the proposal is worth testing.`, `Maliyete gelince yaklaşık yüzde on beş tasarruf ediyoruz. Özetle öneri denenmeye değer.`, `Geçiş + sonuç.`],
    ],
    [`Signpost stress`, `/ˈfɜːst · ˈsekənd · tuː ræp ʌp/`, `Yönlendirici sözcüklere vurgu yap; aralarında kısa duraklama bırak.`, [`first`, `second`, `proposal`, `cost`, `wrap`]],
    [
      [`Üç ana noktalı kısa bir argüman kur.`, `I'd like to make three points: price, support and timing.`, `Üç noktaya değinmek istiyorum: fiyat, destek ve zamanlama.`],
      [`Bir argümanı sonuç cümlesiyle kapat.`, `To wrap up, I recommend a small pilot first.`, `Özetle, önce küçük bir pilot öneriyorum.`],
    ],
    `Sözlü argümanı açık giriş, geçiş ve sonuçla yapılandırabilir.`,
    `Signpost a spoken argument for a listener.`,
    `Dinleyiciyi bir sunumda yönlendirme.`,
    `Organise extended speech into clear stages.`,
  ]),

  s([
    `spk-summary-b2`, `mediation`, `B2`,
    `Summarising a Text, Chart or Conversation`,
    `Metin, Tablo veya Sohbeti Özetleme`,
    `Bir kaynağın ana noktalarını seçip başka bir dinleyiciye aktarmak; mediasyon ölçeğinin B2 düzeyi.`,
    [
      [`The main point is that costs have doubled.`, `Ana nokta maliyetlerin iki katına çıktığı.`, `/ðə meɪn pɔɪnt ɪz ðæt kɒsts həv ˈdʌbəld/`, `daily`, `Tek cümlelik ana mesaj.`],
      [`The chart shows a sharp rise after June.`, `Grafik Haziran'dan sonra keskin bir artış gösteriyor.`, `/ðə tʃɑːt ʃəʊz ə ʃɑːp raɪz ˈɑːftə ˈdʒuːn/`, `academic`, `Görsel veriyi söze çevirir.`],
      [`Two details are worth mentioning.`, `İki ayrıntı değinmeye değer.`, `/tuː ˈdɪteɪlz ɑː wɜːθ ˈmenʃənɪŋ/`, `daily`, `Seçici özet sinyali.`],
      [`I've left out the figures because they're not final.`, `Rakamları dahil etmedim çünkü kesin değiller.`, `/aɪv left aʊt ðə ˈfɪɡəz bɪˈkɒz ðeə nɒt ˈfaɪnəl/`, `daily`, `Neden atlandığını açıklamak şeffaflığı artırır.`],
    ],
    [
      [`Alex`, `partner`, `Read this short report and tell me what matters.`, `Bu kısa raporu oku ve önemli olanı bana söyle.`, `null`],
      [`You`, `self`, `The main point is that costs have doubled. The chart shows a sharp rise after June.`, `Ana nokta maliyetlerin iki katına çıktığı. Grafik Haziran'dan sonra keskin artış gösteriyor.`, `Ana fikir + görsel kanıt.`],
      [`Alex`, `partner`, `What about the recommendations?`, `Öneriler ne?`, `null`],
      [`You`, `self`, `Two details are worth mentioning: a pilot and a later review. I've left out the figures because they're not final.`, `İki ayrıntı önemli: pilot ve sonraki gözden geçirme. Kesin olmadığı için rakamları atladım.`, `Seçim gerekçesiyle birlikte aktarım.`],
    ],
    [`Summary stress on key nouns`, `/ˈmeɪn pɔɪnt · ʃɑːp raɪz/`, `Özetin ana isimlerine vurgu yap; yardımcı sözcükleri hızlı geç.`, [`report`, `costs`, `chart`, `rise`, `pilot`]],
    [
      [`Bir grafiği iki cümleyle özetle.`, `The chart shows a rise in March and a fall in July.`, `Grafik Mart'ta artış, Temmuz'da düşüş gösteriyor.`],
      [`Bir metnin ana noktasını aktar ve bir ayrıntıyı atla.`, `The main point is the delay; I've left out the prices because they may change.`, `Ana nokta gecikme; fiyatların değişebileceği için onları atladım.`],
    ],
    `Bir kaynağın özünü seçip başka birine doğru aktarabilir.`,
    `Summarise source material for another listener.`,
    `Bilgiyi süzüp yeniden sunma.`,
    `Mediate written or visual information into speech.`,
  ]),

  // ── C1 (+3) ────────────────────────────────────────────────────────────────
  s([
    `spk-synthesis-c1`, `mediation`, `C1`,
    `Synthesising Viewpoints & Building on Contributions`,
    `Farklı Görüşleri Birleştirme ve Sözü Geliştirme`,
    `Birden fazla konuşmacının katkısını bir araya getirip tartışmayı ileri taşımak; C1 etkileşim ve mediasyonun birleştiği nokta.`,
    [
      [`Building on what Alex said, there's a second constraint.`, `Alex'in söylediğinin üzerine, ikinci bir kısıt var.`, `/ˈbɪldɪŋ ɒn wɒt ˈæleks sed ðerz ə ˈsekənd kənˈstreɪnt/`, `daily`, `Önceki katkıya açıkça dayanır.`],
      [`To bring the threads together, both risks point to timing.`, `Bağları bir araya getirmek gerekirse, iki risk de zamanlamaya işaret ediyor.`, `/tuː brɪŋ ðə θriːdz təˈɡeðə bəʊθ rɪsks pɔɪnt tuː ˈtaɪmɪŋ/`, `formal`, `Dağınık fikirleri tek sonuçta birleştirir.`],
      [`I see it slightly differently.`, `Ben biraz farklı görüyorum.`, `/aɪ siː ɪt ˈslaɪtli ˈdɪfrəntli/`, `daily`, `Nazık muhalefet bildirir.`],
      [`That connects with the point Mina made earlier.`, `Bu, Mina'nın önceki noktasıyla bağlantılı.`, `/ðæt kəˈnekts wɪð ðə pɔɪnt ˈmiːnə meɪd ˈɜːliər/`, `daily`, `Katılımcılar arasında köprü kurar.`],
    ],
    [
      [`Alex`, `partner`, `The budget is the biggest risk in my view.`, `Bence bütçe en büyük risk.`, `null`],
      [`Mina`, `partner`, `I'd say the timeline is more urgent.`, `Zaman çizelgesinin daha acil olduğunu söylerim.`, `null`],
      [`You`, `self`, `Building on what you both said, the real issue is timing because it affects the budget too.`, `İkinizin söylediğinden yola çıkarak asıl sorun zamanlama; çünkü bütçeyi de etkiliyor.`, `İki görüşü tek bir çerçevede birleştirir.`],
      [`Alex`, `partner`, `So we should renegotiate the deadline?`, `Yani teslim tarihini yeniden müzakere etmeliyiz?`, `null`],
      [`You`, `self`, `To bring the threads together: yes, but with a smaller scope. I see it slightly differently on cost.`, `Bağları toparlamak gerekirse: evet, ama daha küçük kapsamla. Maliyette biraz farklı görüyorum.`, `Sonuç + farklılık bildirimi.`],
    ],
    [`Synthesis intonation`, `/tuː brɪŋ ðə θriːdz təˈɡeðə/`, `Birleştirme cümlesinde ton düşer; yeni katkıda hafifçe yükselir.`, [`threads`, `constraint`, `timeline`, `budget`, `scope`]],
    [
      [`İki farklı görüşü tek bir noktada birleştir.`, `Building on both views, the main risk is the schedule.`, `İki görüşü de dikkate alınca ana risk takvim.`],
      [`Daha önce söylenen bir noktaya nazikçe katılma.`, `That connects with the concern Mina raised earlier.`, `Bu, Mina'nın daha önce gündeme getirdiği kaygıyla bağlantılı.`],
    ],
    `Birden fazla görüşü sentezleyip tartışmayı yeni bir noktaya taşıyabilir.`,
    `Synthesise several contributions in a discussion.`,
    `Çok sesli tartışmayı yönetme.`,
    `Integrate others' ideas into a coherent position.`,
  ]),

  s([
    `spk-prosody-c1`, `fluencyPronunciation`, `C1`,
    `Prosody for Nuance: Stress, Intonation & Implicature`,
    `İncelik İçin Prozodi: Vurgu, Tonlama ve İma`,
    `Aynı cümlede vurgunun yerini değiştirerek anlamı inceltmek; CEFR fonolojik kontrol ölçeğinin C1 düzeyindeki hedefi.`,
    [
      [`I never said she took the money.`, `Parayı aldığını hiç söylemedim.`, `/aɪ ˈnevər sed ʃiː tʊk ðə ˈmʌni/`, `daily`, `Vurgu değişince ima değişir.`],
      [`I never said she took the money.`, `Ben değil, başkası söyledi anlamı.`, `/aɪ ˈnevər sed ʃiː tʊk ðə ˈmʌni/`, `daily`, `I'ye vurgu, "ben söylemedim" anlamı verir.`],
      [`I never said she took the money.`, `Onun aldığını söylemedim, başkasının olduğunu söyledim.`, `/aɪ ˈnevər sed ʃiː tʊk ðə ˈmʌni/`, `daily`, `She'ye vurgu özneyi değiştirir.`],
      [`I never said she took it — I said she borrowed it.`, `Almadığını söyledim — ödünç aldığını söyledim.`, `/aɪ ˈnevər sed ʃiː tʊk ɪt aɪ sed ʃiː ˈbɒrəʊd ɪt/`, `daily`, `Zıtlık vurgusu anlamı düzeltir.`],
    ],
    [
      [`Alex`, `partner`, `You said she stole the money!`, `Onun parayı çaldığını söyledin!`, `null`],
      [`You`, `self`, `No — I never said she TOOK it. I said she borrowed it.`, `Hayır — onun ALDIĞINI söylemedim. Ödünç aldığını söyledim.`, `TOOK vurgusu yanlış anlamayı düzeltir.`],
      [`Alex`, `partner`, `So who told you?`, `Peki sana kim söyledi?`, `null`],
      [`You`, `self`, `Mina did. I never SAID it myself.`, `Mina. Bunu ben kendim SÖYLEMEDİM.`, `SAID vurgusu kaynağı ayırır.`],
    ],
    [`Contrastive sentence stress`, `/aɪ ˈnevər sed ʃiː tʊk ðə ˈmʌni/`, `Aynı cümleyi dört farklı sözcüğe vurgu yaparak söyle; anlamın nasıl değiştiğini duy.`, [`never`, `said`, `took`, `money`, `borrowed`]],
    [
      [`Aynı cümleyi iki farklı vurguyla söyle ve anlam farkını açıkla.`, `I never promised YOU. / I never PROMISED.`, `Sana söz vermedim. / Söz vermedim.`],
      [`Bir yanlış anlamayı vurguyla düzelt.`, `I said they REQUESTED it, not demanded it.`, `Bunu talep etmediler, rica ettiler dedim.`],
    ],
    `Vurgu ve tonlamayla ima inceliklerini ifade edebilir.`,
    `Use prosody to signal finer shades of meaning.`,
    `Söylenmeyen anlamı sesle taşıma.`,
    `Control stress and intonation for precise intent.`,
  ]),

  s([
    `spk-online-c1`, `interactionStrategies`, `C1`,
    `Turn Management in Remote & Online Meetings`,
    `Uzaktan Toplantılarda Söz Yönetimi`,
    `Gecikme, bağlantı sorunu ve yazı kanalı nedeniyle oluşan kopmaları onarmak; CEFR Companion Volume'ın çevrimiçi etkileşim ölçeğiyle uyumlu bir beceri.`,
    [
      [`Sorry, you're breaking up. Could you repeat the last part?`, `Özur dilerim, sesin kesiliyor. Son kısmı tekrar eder misin?`, `/ˈsɒri juːə ˈbreɪkɪŋ ʌp kʊd juː riˈpiːt ðə lɑːst pɑːt/`, `daily`, `Teknik kopmayı suçlamadan bildirir.`],
      [`Can you put that in the chat?`, `Bunu sohbete yazabilir misin?`, `/kæn juː pʊt ðæt ɪn ðə tʃæt/`, `daily`, `Sözlü bilgiyi yazılı kanala taşır.`],
      [`I think we have a hand raised — go ahead, Mina.`, `Kaldırılmış bir el var gibi — buyur Mina.`, `/aɪ θɪŋk wiː həv ə hænd reɪzd ɡəʊ əˈhed ˈmiːnə/`, `daily`, `Görsel sıra sinyalini söze çevirir.`],
      [`Just to check, we agreed on Friday, right?`, `Kontrol etmek için, cuma konusunda anlaştık, değil mi?`, `/dʒʌst tuː tʃek wiː əˈɡriːd ɒn ˈfraɪdeɪ raɪt/`, `daily`, `Yazılı kanaldaki kararı teyit eder.`],
    ],
    [
      [`Mina`, `partner`, `I think the deadline should be—`, `Teslim tarihi şu olmalı—`, `null`],
      [`You`, `self`, `Sorry, you're breaking up. Could you repeat the last part?`, `Özür dilerim, sesin kesiliyor. Son kısmı tekrar eder misin?`, `Kopmayı nazikçe onarır.`],
      [`Mina`, `partner`, `Friday. Can you put that in the chat?`, `Cuma. Bunu sohbete yazabilir misin?`, `null`],
      [`You`, `self`, `Done. Just to check, we agreed on Friday, right?`, `Yazdım. Kontrol etmek için, cuma diye anlaştık, değil mi?`, `Yazı kanalıyla sözü birleştirir.`],
    ],
    [`Online turn-taking rhythm`, `/ˈbreɪkɪŋ ʌp · ɡəʊ əˈhed/`, `Teknik onarım kısa ve sakin söylenir; sıra devri net vurgulanır.`, [`chat`, `Friday`, `repeat`, `raised`, `agreed`]],
    [
      [`Bağlantı kesildiğinde konuşmacıyı nazikçe durdur.`, `Sorry, you're breaking up. Could you say that once more?`, `Özür dilerim, sesin kesiliyor. Bunu bir kez daha söyler misin?`],
      [`Kararı yazılı kanala taşı ve teyit et.`, `I'll put the date in the chat. Just to check: Friday?`, `Tarihi sohbete yazacağım. Kontrol: cuma, değil mi?`],
    ],
    `Çevrimiçi toplantılarda sıra ve anlayışı teknik kopmalara rağmen koruyabilir.`,
    `Manage turns and repair breakdowns in online interaction.`,
    `Dijital ortamda etkili iletişim kurma.`,
    `Handle overlap, latency and chat in remote meetings.`,
  ]),

  // ── C2 (+3) ────────────────────────────────────────────────────────────────
  s([
    `spk-improv-c2`, `fluencyPronunciation`, `C2`,
    `Extended Improvised Discourse with Minimal Repair`,
    `Minimal Düzeltmeyle Uzun Doğaçlama Konuşma`,
    `Uzun, yapılandırılmış ve akıcı bir anlatımı önceden hazırlanmadan sürdürmek; C2 genel sözlü üretimin ayırt edici özelliği.`,
    [
      [`Let me set this out in three parts.`, `Bunu üç bölümde açayım.`, `/let miː set ðɪs aʊt ɪn θriː pɑːts/`, `formal`, `Uzun anlatım için hemen bir çerçeve kurar.`],
      [`The first point follows from what we saw earlier.`, `İlk nokta önce gördüğümüzden kaynaklanıyor.`, `/ðə fɜːst pɔɪnt ˈfɒləʊz frɒm wɒt wiː sɔː ˈɜːliər/`, `academic`, `Bölümler arası mantıksal bağ kurar.`],
      [`I should qualify that slightly.`, `Bunu biraz sınırlandırmam gerekiyor.`, `/aɪ ʃʊd ˈkwɒlɪfaɪ ðæt ˈslaɪtli/`, `formal`, `İnce ayar, düzeltme değil.`],
      [`Having said that, the conclusion remains unchanged.`, `Yine de sonuç değişmiyor.`, `/ˈhævɪŋ sed ðæt ðə kənˈkluːʒən rɪˈmeɪnz ʌnˈtʃeɪndʒd/`, `formal`, `Ödünleşme sonrası ana yargıyı korur.`],
    ],
    [
      [`Alex`, `partner`, `Could you walk us through the whole decision, without notes?`, `Notlar olmadan tüm kararı anlatır mısın?`, `null`],
      [`You`, `self`, `Let me set this out in three parts: evidence, constraints and outcome. The first point follows from the data we saw in June.`, `Üç bölümde açayım: kanıt, kısıtlar ve sonuç. İlk nokta Haziran'da gördüğümüz veriden kaynaklanıyor.`, `Erken çerçeve + mantıksal bağ.`],
      [`Alex`, `partner`, `And the risk?`, `Risk ne?`, `null`],
      [`You`, `self`, `I should qualify that slightly: the risk is real, but it is concentrated in one phase. Having said that, the conclusion remains unchanged.`, `Bunu biraz sınırlandırayım: risk gerçek ama tek bir aşamada yoğunlaşmış. Yine de sonuç değişmiyor.`, `İnce ayar ve ana yargının korunması.`],
    ],
    [`Extended chunking with falling cadence`, `/let miː set ðɪs aʊt · ðə fɜːst pɔɪnt/`, `Her bölüm düşen tonla kapanır; bu dinleyiciye yapıyı hissettirir.`, [`evidence`, `constraints`, `outcome`, `phase`, `conclusion`]],
    [
      [`Üç bölümlü bir çerçeveyle uzun bir açıklama yap.`, `Let me set this out in three parts: context, evidence and result.`, `Üç bölümde açayım: bağlam, kanıt ve sonuç.`],
      [`Bir iddiayı inceltip ana yargını koru.`, `I should qualify that slightly; the conclusion still holds.`, `Bunu biraz sınırlandırmalıyım; sonuç yine geçerli.`],
    ],
    `Hazırlıksız uzun ve yapılandırılmış bir konuşmayı akıcı sürdürebilir.`,
    `Sustain long improvised discourse with minimal repair.`,
    `Uzun konuşmayı zahmetsizce yapılandırma.`,
    `Deliver extended spontaneous speech coherently.`,
  ]),

  s([
    `spk-mediation-c2`, `mediation`, `C2`,
    `Mediating Stance, Register & Cultural Assumptions`,
    `Tutum, Register ve Kültürel Varsayımları Aracılık Etme`,
    `İki konuşmacının farklı üslup ve varsayımlarını birbirine çevirmek; C2 mediasyonun en incelikli biçimi.`,
    [
      [`What she means by "direct" is firm but polite.`, `Onun "doğrudan" derken kastettiği şey net ama kibar.`, `/wɒt ʃiː miːnz baɪ ˈdɑːrekt ɪz fɜːm bʌt ˈpəlaɪt/`, `daily`, `Bir terimi kültürel olarak açıklar.`],
      [`He's not being rude; that's just how feedback is framed here.`, `Kaba davranmıyor; burada geri bildirim böyle çerçeveleniyor.`, `/hiːz nɒt biːɪŋ ruːd ðæts dʒʌst haʊ ˈfiːdbæk ɪz ˈfreɪmd hɪər/`, `daily`, `Yanlış yorumu kültürel bağlamla düzeltir.`],
      [`Let me put that in less formal terms.`, `Bunu daha az resmî bir dille ifade edeyim.`, `/let miː pʊt ðæt ɪn les ˈfɔːməl tɜːmz/`, `daily`, `Register'ı dinleyiciye uyarlar.`],
      [`The underlying concern is about trust, not speed.`, `Altındaki kaygı hız değil, güvenle ilgili.`, `/ði ˌʌndəˈlaɪɪŋ kənˈsɜːn ɪz əˈbaʊt trʌst nɒt spiːd/`, `formal`, `Yüzeydeki itirazın nedenini ortaya çıkarır.`],
    ],
    [
      [`Alex`, `partner`, `Her reply felt cold. Why was she so direct?`, `Cevabı soğuk geldi. Neden bu kadar doğrudan?`, `null`],
      [`You`, `self`, `What she means by "direct" is firm but polite. In her team that's normal feedback.`, `Onun "doğrudan" derken kastettiği net ama kibar. Ekibinde bu normal geri bildirim.`, `Terimi ve kültürel çerçeveyi açıklar.`],
      [`Alex`, `partner`, `I still think it was abrupt.`, `Yine de bana ani geldi.`, `null`],
      [`You`, `self`, `Let me put that in less formal terms: she was brief, not dismissive. The underlying concern is about trust, not speed.`, `Daha sade söyleyeyim: kısa konuştu, küçümsemedi. Asıl kaygı hız değil güven.`, `Register uyarlaması + derin neden.`],
    ],
    [`Register-shifting cadence`, `/les ˈfɔːməl tɜːmz · ˈʌndəˈlaɪɪŋ/`, `Resmî terimden günlük ifadeye geçerken tempo biraz yavaşlar.`, [`direct`, `feedback`, `polite`, `trust`, `brief`]],
    [
      [`Bir terimi kültürel bağlamıyla açıkla.`, `By "direct" she means clear, not unkind.`, `"Doğrudan" derken kastettiği açık olmak, kabalık değil.`],
      [`Bir itirazın altındaki nedeni göster.`, `The real concern seems to be trust rather than timing.`, `Asıl kaygı zamanlama değil, güven gibi görünüyor.`],
    ],
    `Farklı üslup ve kültürel varsayımları taraflara anlaşılır biçimde aktarabilir.`,
    `Mediate register and cultural assumptions between speakers.`,
    `İki üslup arasında anlam köprüsü kurma.`,
    `Bridge pragmatic and cultural gaps in advanced interaction.`,
  ]),

  s([
    `spk-restraint-c2`, `fluencyPronunciation`, `C2`,
    `Understatement, Irony & Strategic Pause`,
    `Ölçülü Anlatım, İroni ve Stratejik Duraklama`,
    `Az söyleyerek çok anlatmak, ton ve duraklamayla ima yaratmak; C2 retorik inceliğin sesli karşılığı.`,
    [
      [`It's not ideal.`, `Pek ideal değil.`, `/ɪts nɒt aɪˈdɪəl/`, `daily`, `Understatement: ciddi bir sorunu yumuşak ifade eder.`],
      [`That's one way of putting it.`, `Bunun bir ifade biçimi.`, `/ðæts wʌn weɪ əv ˈpʊtɪŋ ɪt/`, `daily`, `İronik mesafe yaratır, doğrudan itiraz etmez.`],
      [`I wouldn't go that far.`, `O kadar ileri gitmem.`, `/aɪ ˈwʊdnt ɡəʊ ðæt fɑː/`, `daily`, `Kısmi katılım ve sınır çizer.`],
      [`...and that, I think, is the whole problem.`, `...ve bence asıl sorun bu.`, `/ənd ðæt aɪ θɪŋk ɪz ðə həʊl ˈprɒbləm/`, `formal`, `Duraklama sonrası vurgu, sonucu ağırlaştırır.`],
    ],
    [
      [`Alex`, `partner`, `The launch was a complete disaster, wouldn't you say?`, `Lansman tam bir felaketti, değil mi?`, `null`],
      [`You`, `self`, `It's not ideal. We did learn something, though.`, `Pek ideal değil. Yine de bir şey öğrendik.`, `Ölçülü ifade tonu düşürür.`],
      [`Alex`, `partner`, `You're being too diplomatic.`, `Fazla diplomatik davranıyorsun.`, `null`],
      [`You`, `self`, `That's one way of putting it. I wouldn't go that far, but the timeline was unrealistic.`, `Öyle de söylenebilir. O kadar ileri gitmem ama takvim gerçekçi değildi.`, `İronik mesafe + sınır çizgisi.`],
      [`Alex`, `partner`, `So what do we do now?`, `Peki şimdi ne yapıyoruz?`, `null`],
      [`You`, `self`, `...and that, I think, is the whole problem. We planned for a perfect week.`, `...ve bence asıl sorun bu. Mükemmel bir hafta için plan yaptık.`, `Stratejik duraklama sonucu vurgular.`],
    ],
    [`Pause as punctuation`, `/ænd ðæt · aɪ θɪŋk · ɪz ðə həʊl ˈprɒbləm/`, `Kritik sözcükten önce yarım saniyelik duraklama, dinleyicinin dikkatini toplar.`, [`ideal`, `diplomatic`, `timeline`, `problem`, `perfect`]],
    [
      [`Ciddi bir sorunu ölçülü bir ifadeyle anlat.`, `It's not quite what we promised, but it works.`, `Tam vaat ettiğimiz gibi değil ama çalışıyor.`],
      [`Bir iddiaya nazik mesafeyle katılma.`, `I wouldn't go that far, but I see your point.`, `O kadar ileri gitmem ama haklısın.`],
    ],
    `İroni, ölçülülük ve duraklamayla anlamı incelikli biçimde taşıyabilir.`,
    `Use understatement, irony and pause for rhetorical effect.`,
    `Azla çok anlatma sanatını sesle yansıtma.`,
    `Convey nuanced stance through restraint and timing.`,
  ]),
];
