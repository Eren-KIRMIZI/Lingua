# Lingua P0 Seviye İnceleme Raporu

> Oluşturulma: 2026-11-30T14:34:21.414Z
> **Salt okunur.** Kaynak dosyalar, CEFR etiketleri ve müfredat değiştirilmedi; bu rapor yalnızca manuel inceleme içindir.
> Üretim: `node scripts/generate_level_review_report.mjs` → `data/p0-review-report.md`
> Aynı kuyruğun CSV biçimi: `node scripts/export_content_review_queue.mjs --out queue.csv`

## 1. Bu rapor neden var?

`data/curriculum-alignment.json` ayrıntı dizilerini 500 kayıtla sınırlar. Oysa A1/A2 seviyelerinde
583 P0 uyuşmazlık satırı var; bunların tamamını görmek için kuyruk yeniden hesaplanır. Bu rapor o kuyruğu
okunabilir biçimde sunar. CEFR etiketleri sabit olduğu için hiçbir satır otomatik düzeltilmez;
her satır bir insan kararı bekler. Karar ve inceleyen sütunları bu yüzden boştur.

Eşleştirme anahtarı: küçük harfe çevrilmiş başlık + normalize edilmiş POS (`headword|pos`).
Omurga yalnızca iç QA referansıdır; resmî CEFR onayı veya kaynak metin kopyası içermez.

## 2. Özet

- Toplam P0 satır: **583**
- Kaynak dağılımı: `cefrj-1.5` (573), `octanove-c1c2-1.0` (10)
- POS dağılımı: `noun` (303), `verb` (130), `adjective` (115), `adverb` (23), `preposition` (6), `pronoun` (3), `determiner` (2), `conjunction` (1)

### Seviye geçişleri (mevcut → omurga)

| Geçiş | Satır |
| --- | ---: |
| B1 → A2 | 210 |
| A2 → A1 | 202 |
| A2 → B1 | 86 |
| B1 → A1 | 25 |
| B2 → A2 | 21 |
| A1 → A2 | 20 |
| A2 → B2 | 5 |
| A2 → C1 | 5 |
| A1 → B1 | 3 |
| A1 → C1 | 2 |
| A2 → C2 | 2 |
| A1 → C2 | 1 |
| C1 → A2 | 1 |

## 3. İnceleme yönergesi

1. İlgili satırın başlığını ve POS değerini mevcut veri setinde bulun.
2. Omurga seviyesinin gerçekten daha mı uygun olduğunu bağlamla değerlendirin.
3. Kararınızı `Karar` sütununa (`onay`, `red`, `sonra`), adınızı `İnceleyen` sütununa yazın.
4. Gerekçenizi `Not` sütununa ekleyin. CEFR etiketini bu rapor üzerinden değiştirmeyin.

Aşağıdaki tablolar kuyruğu seviye geçişine göre böler; satır numaraları rapor içi sıralamadır.

### A1 → A2 — 20 satır

| # | Başlık | POS | Kaynak | Tekrar | Karar | İnceleyen | Not |
| ---: | --- | --- | --- | ---: | --- | --- | --- |
| 1 | cheap | adjective | cefrj-1.5 | 1 |  |  |  |
| 2 | country | noun | cefrj-1.5 | 1 |  |  |  |
| 3 | decide | verb | cefrj-1.5 | 1 |  |  |  |
| 4 | during | preposition | cefrj-1.5 | 1 |  |  |  |
| 5 | early | adjective | cefrj-1.5 | 1 |  |  |  |
| 6 | explain | verb | cefrj-1.5 | 1 |  |  |  |
| 7 | film | noun | cefrj-1.5 | 1 |  |  |  |
| 8 | front | noun | cefrj-1.5 | 1 |  |  |  |
| 9 | green | noun | cefrj-1.5 | 1 |  |  |  |
| 10 | half | determiner | cefrj-1.5 | 1 |  |  |  |
| 11 | it | noun | cefrj-1.5 | 1 |  |  |  |
| 12 | need | verb | cefrj-1.5 | 1 |  |  |  |
| 13 | right | noun | cefrj-1.5 | 1 |  |  |  |
| 14 | safe | adjective | cefrj-1.5 | 1 |  |  |  |
| 15 | salt | noun | cefrj-1.5 | 1 |  |  |  |
| 16 | second | noun | cefrj-1.5 | 1 |  |  |  |
| 17 | study | noun | cefrj-1.5 | 1 |  |  |  |
| 18 | thirsty | adjective | cefrj-1.5 | 1 |  |  |  |
| 19 | understand | verb | cefrj-1.5 | 1 |  |  |  |
| 20 | university | noun | cefrj-1.5 | 1 |  |  |  |

### A1 → B1 — 3 satır

| # | Başlık | POS | Kaynak | Tekrar | Karar | İnceleyen | Not |
| ---: | --- | --- | --- | ---: | --- | --- | --- |
| 1 | foot | noun | cefrj-1.5 | 1 |  |  |  |
| 2 | march | noun | cefrj-1.5 | 1 |  |  |  |
| 3 | pharmacy | noun | cefrj-1.5 | 1 |  |  |  |

### A1 → C1 — 2 satır

| # | Başlık | POS | Kaynak | Tekrar | Karar | İnceleyen | Not |
| ---: | --- | --- | --- | ---: | --- | --- | --- |
| 1 | drive | noun | octanove-c1c2-1.0 | 1 |  |  |  |
| 2 | rich | adjective | octanove-c1c2-1.0 | 1 |  |  |  |

### A1 → C2 — 1 satır

| # | Başlık | POS | Kaynak | Tekrar | Karar | İnceleyen | Not |
| ---: | --- | --- | --- | ---: | --- | --- | --- |
| 1 | plane | noun | octanove-c1c2-1.0 | 1 |  |  |  |

### A2 → A1 — 202 satır

| # | Başlık | POS | Kaynak | Tekrar | Karar | İnceleyen | Not |
| ---: | --- | --- | --- | ---: | --- | --- | --- |
| 1 | above | preposition | cefrj-1.5 | 1 |  |  |  |
| 2 | actor | noun | cefrj-1.5 | 1 |  |  |  |
| 3 | add | verb | cefrj-1.5 | 1 |  |  |  |
| 4 | afraid | adjective | cefrj-1.5 | 1 |  |  |  |
| 5 | almost | adverb | cefrj-1.5 | 1 |  |  |  |
| 6 | alone | adverb | cefrj-1.5 | 1 |  |  |  |
| 7 | already | adverb | cefrj-1.5 | 1 |  |  |  |
| 8 | angry | adjective | cefrj-1.5 | 1 |  |  |  |
| 9 | article | noun | cefrj-1.5 | 1 |  |  |  |
| 10 | awake | adjective | cefrj-1.5 | 1 |  |  |  |
| 11 | back | noun | cefrj-1.5 | 1 |  |  |  |
| 12 | beach | noun | cefrj-1.5 | 1 |  |  |  |
| 13 | become | verb | cefrj-1.5 | 1 |  |  |  |
| 14 | begin | verb | cefrj-1.5 | 1 |  |  |  |
| 15 | behind | preposition | cefrj-1.5 | 1 |  |  |  |
| 16 | believe | verb | cefrj-1.5 | 1 |  |  |  |
| 17 | below | adverb | cefrj-1.5 | 1 |  |  |  |
| 18 | bird | noun | cefrj-1.5 | 1 |  |  |  |
| 19 | boring | adjective | cefrj-1.5 | 1 |  |  |  |
| 20 | borrow | verb | cefrj-1.5 | 1 |  |  |  |
| 21 | bottle | noun | cefrj-1.5 | 1 |  |  |  |
| 22 | bowl | noun | cefrj-1.5 | 1 |  |  |  |
| 23 | bridge | noun | cefrj-1.5 | 1 |  |  |  |
| 24 | bright | adjective | cefrj-1.5 | 1 |  |  |  |
| 25 | bring | verb | cefrj-1.5 | 1 |  |  |  |
| 26 | build | verb | cefrj-1.5 | 1 |  |  |  |
| 27 | butter | noun | cefrj-1.5 | 1 |  |  |  |
| 28 | camera | noun | cefrj-1.5 | 1 |  |  |  |
| 29 | careful | adjective | cefrj-1.5 | 1 |  |  |  |
| 30 | carry | verb | cefrj-1.5 | 1 |  |  |  |
| 31 | catch | noun | cefrj-1.5 | 1 |  |  |  |
| 32 | celebrate | verb | cefrj-1.5 | 1 |  |  |  |
| 33 | change | noun | cefrj-1.5 | 1 |  |  |  |
| 34 | check | noun | cefrj-1.5 | 1 |  |  |  |
| 35 | cinema | noun | cefrj-1.5 | 1 |  |  |  |
| 36 | clever | adjective | cefrj-1.5 | 1 |  |  |  |
| 37 | close | adjective | cefrj-1.5 | 1 |  |  |  |
| 38 | cloud | noun | cefrj-1.5 | 1 |  |  |  |
| 39 | coat | noun | cefrj-1.5 | 1 |  |  |  |
| 40 | collect | verb | cefrj-1.5 | 1 |  |  |  |
| 41 | concert | noun | cefrj-1.5 | 1 |  |  |  |
| 42 | cool | adjective | cefrj-1.5 | 1 |  |  |  |
| 43 | corner | noun | cefrj-1.5 | 1 |  |  |  |
| 44 | course | noun | cefrj-1.5 | 1 |  |  |  |
| 45 | cover | noun | cefrj-1.5 | 1 |  |  |  |
| 46 | culture | noun | cefrj-1.5 | 1 |  |  |  |
| 47 | dark | adjective | cefrj-1.5 | 1 |  |  |  |
| 48 | delicious | adjective | cefrj-1.5 | 1 |  |  |  |
| 49 | describe | verb | cefrj-1.5 | 1 |  |  |  |
| 50 | desk | noun | cefrj-1.5 | 1 |  |  |  |
| 51 | dictionary | noun | cefrj-1.5 | 1 |  |  |  |
| 52 | dish | noun | cefrj-1.5 | 1 |  |  |  |
| 53 | dream | noun | cefrj-1.5 | 1 |  |  |  |
| 54 | dry | adjective | cefrj-1.5 | 1 |  |  |  |
| 55 | each | determiner | cefrj-1.5 | 1 |  |  |  |
| 56 | enjoy | verb | cefrj-1.5 | 1 |  |  |  |
| 57 | event | noun | cefrj-1.5 | 1 |  |  |  |
| 58 | everyone | pronoun | cefrj-1.5 | 1 |  |  |  |
| 59 | everything | pronoun | cefrj-1.5 | 1 |  |  |  |
| 60 | example | noun | cefrj-1.5 | 1 |  |  |  |
| 61 | excellent | adjective | cefrj-1.5 | 1 |  |  |  |
| 62 | factory | noun | cefrj-1.5 | 1 |  |  |  |
| 63 | fair | adjective | cefrj-1.5 | 1 |  |  |  |
| 64 | false | adjective | cefrj-1.5 | 1 |  |  |  |
| 65 | farm | noun | cefrj-1.5 | 1 |  |  |  |
| 66 | file | noun | cefrj-1.5 | 1 |  |  |  |
| 67 | fill | verb | cefrj-1.5 | 1 |  |  |  |
| 68 | fire | noun | cefrj-1.5 | 1 |  |  |  |
| 69 | flat | noun | cefrj-1.5 | 1 |  |  |  |
| 70 | foreign | adjective | cefrj-1.5 | 1 |  |  |  |
| 71 | full | adjective | cefrj-1.5 | 1 |  |  |  |
| 72 | funny | adjective | cefrj-1.5 | 1 |  |  |  |
| 73 | future | noun | cefrj-1.5 | 1 |  |  |  |
| 74 | gift | noun | cefrj-1.5 | 1 |  |  |  |
| 75 | glasses | noun | cefrj-1.5 | 1 |  |  |  |
| 76 | great | adjective | cefrj-1.5 | 1 |  |  |  |
| 77 | greet | verb | cefrj-1.5 | 1 |  |  |  |
| 78 | grow | verb | cefrj-1.5 | 1 |  |  |  |
| 79 | guess | verb | cefrj-1.5 | 1 |  |  |  |
| 80 | guest | noun | cefrj-1.5 | 1 |  |  |  |
| 81 | habit | noun | cefrj-1.5 | 1 |  |  |  |
| 82 | happen | verb | cefrj-1.5 | 1 |  |  |  |
| 83 | hard | adjective | cefrj-1.5 | 1 |  |  |  |
| 84 | hat | noun | cefrj-1.5 | 1 |  |  |  |
| 85 | headache | noun | cefrj-1.5 | 1 |  |  |  |
| 86 | health | noun | cefrj-1.5 | 1 |  |  |  |
| 87 | healthy | adjective | cefrj-1.5 | 1 |  |  |  |
| 88 | heart | noun | cefrj-1.5 | 1 |  |  |  |
| 89 | heavy | adjective | cefrj-1.5 | 1 |  |  |  |
| 90 | hide | verb | cefrj-1.5 | 1 |  |  |  |
| 91 | high | adjective | cefrj-1.5 | 1 |  |  |  |
| 92 | hobby | noun | cefrj-1.5 | 1 |  |  |  |
| 93 | hold | noun | cefrj-1.5 | 1 |  |  |  |
| 94 | home | noun | cefrj-1.5 | 1 |  |  |  |
| 95 | homework | noun | cefrj-1.5 | 1 |  |  |  |
| 96 | hurt | verb | cefrj-1.5 | 1 |  |  |  |
| 97 | ice | noun | cefrj-1.5 | 1 |  |  |  |
| 98 | imagine | verb | cefrj-1.5 | 1 |  |  |  |
| 99 | information | noun | cefrj-1.5 | 1 |  |  |  |
| 100 | interesting | adjective | cefrj-1.5 | 1 |  |  |  |
| 101 | interview | noun | cefrj-1.5 | 1 |  |  |  |
| 102 | introduce | verb | cefrj-1.5 | 1 |  |  |  |
| 103 | island | noun | cefrj-1.5 | 1 |  |  |  |
| 104 | join | verb | cefrj-1.5 | 1 |  |  |  |
| 105 | jump | verb | cefrj-1.5 | 1 |  |  |  |
| 106 | keep | verb | cefrj-1.5 | 1 |  |  |  |
| 107 | knife | noun | cefrj-1.5 | 1 |  |  |  |
| 108 | large | adjective | cefrj-1.5 | 1 |  |  |  |
| 109 | laugh | verb | cefrj-1.5 | 1 |  |  |  |
| 110 | lazy | adjective | cefrj-1.5 | 1 |  |  |  |
| 111 | light | noun | cefrj-1.5 | 1 |  |  |  |
| 112 | lonely | adjective | cefrj-1.5 | 1 |  |  |  |
| 113 | lucky | adjective | cefrj-1.5 | 1 |  |  |  |
| 114 | magazine | noun | cefrj-1.5 | 1 |  |  |  |
| 115 | map | noun | cefrj-1.5 | 1 |  |  |  |
| 116 | match | noun | cefrj-1.5 | 1 |  |  |  |
| 117 | meal | noun | cefrj-1.5 | 1 |  |  |  |
| 118 | mean | verb | cefrj-1.5 | 1 |  |  |  |
| 119 | medicine | noun | cefrj-1.5 | 1 |  |  |  |
| 120 | meeting | noun | cefrj-1.5 | 1 |  |  |  |
| 121 | message | noun | cefrj-1.5 | 1 |  |  |  |
| 122 | minute | noun | cefrj-1.5 | 1 |  |  |  |
| 123 | miss | verb | cefrj-1.5 | 1 |  |  |  |
| 124 | moment | noun | cefrj-1.5 | 1 |  |  |  |
| 125 | moon | noun | cefrj-1.5 | 1 |  |  |  |
| 126 | mountain | noun | cefrj-1.5 | 1 |  |  |  |
| 127 | never | adverb | cefrj-1.5 | 1 |  |  |  |
| 128 | news | noun | cefrj-1.5 | 1 |  |  |  |
| 129 | newspaper | noun | cefrj-1.5 | 1 |  |  |  |
| 130 | noise | noun | cefrj-1.5 | 1 |  |  |  |
| 131 | notebook | noun | cefrj-1.5 | 1 |  |  |  |
| 132 | nothing | pronoun | cefrj-1.5 | 1 |  |  |  |
| 133 | often | adverb | cefrj-1.5 | 1 |  |  |  |
| 134 | once | adverb | cefrj-1.5 | 1 |  |  |  |
| 135 | order | noun | cefrj-1.5 | 1 |  |  |  |
| 136 | paint | verb | cefrj-1.5 | 1 |  |  |  |
| 137 | painting | noun | cefrj-1.5 | 1 |  |  |  |
| 138 | party | noun | cefrj-1.5 | 1 |  |  |  |
| 139 | personal | adjective | cefrj-1.5 | 1 |  |  |  |
| 140 | pet | noun | cefrj-1.5 | 1 |  |  |  |
| 141 | plan | noun | cefrj-1.5 | 1 |  |  |  |
| 142 | pocket | noun | cefrj-1.5 | 1 |  |  |  |
| 143 | poor | adjective | cefrj-1.5 | 1 |  |  |  |
| 144 | present | noun | cefrj-1.5 | 1 |  |  |  |
| 145 | push | verb | cefrj-1.5 | 1 |  |  |  |
| 146 | quickly | adverb | cefrj-1.5 | 1 |  |  |  |
| 147 | quiet | adjective | cefrj-1.5 | 1 |  |  |  |
| 148 | real | adjective | cefrj-1.5 | 1 |  |  |  |
| 149 | reason | noun | cefrj-1.5 | 1 |  |  |  |
| 150 | remember | verb | cefrj-1.5 | 1 |  |  |  |
| 151 | repeat | verb | cefrj-1.5 | 1 |  |  |  |
| 152 | ride | verb | cefrj-1.5 | 1 |  |  |  |
| 153 | river | noun | cefrj-1.5 | 1 |  |  |  |
| 154 | rude | adjective | cefrj-1.5 | 1 |  |  |  |
| 155 | rule | noun | cefrj-1.5 | 1 |  |  |  |
| 156 | salad | noun | cefrj-1.5 | 1 |  |  |  |
| 157 | sale | noun | cefrj-1.5 | 1 |  |  |  |
| 158 | save | verb | cefrj-1.5 | 1 |  |  |  |
| 159 | sea | noun | cefrj-1.5 | 1 |  |  |  |
| 160 | seat | noun | cefrj-1.5 | 1 |  |  |  |
| 161 | share | verb | cefrj-1.5 | 1 |  |  |  |
| 162 | shelf | noun | cefrj-1.5 | 1 |  |  |  |
| 163 | show | verb | cefrj-1.5 | 1 |  |  |  |
| 164 | shower | noun | cefrj-1.5 | 1 |  |  |  |
| 165 | shy | adjective | cefrj-1.5 | 1 |  |  |  |
| 166 | sick | adjective | cefrj-1.5 | 1 |  |  |  |
| 167 | sign | noun | cefrj-1.5 | 1 |  |  |  |
| 168 | singer | noun | cefrj-1.5 | 1 |  |  |  |
| 169 | skill | noun | cefrj-1.5 | 1 |  |  |  |
| 170 | smart | adjective | cefrj-1.5 | 1 |  |  |  |
| 171 | solve | verb | cefrj-1.5 | 1 |  |  |  |
| 172 | soon | adverb | cefrj-1.5 | 1 |  |  |  |
| 173 | sorry | adjective | cefrj-1.5 | 1 |  |  |  |
| 174 | special | adjective | cefrj-1.5 | 1 |  |  |  |
| 175 | spend | verb | cefrj-1.5 | 1 |  |  |  |
| 176 | star | noun | cefrj-1.5 | 1 |  |  |  |
| 177 | stop | noun | cefrj-1.5 | 1 |  |  |  |
| 178 | story | noun | cefrj-1.5 | 1 |  |  |  |
| 179 | strange | adjective | cefrj-1.5 | 1 |  |  |  |
| 180 | strong | adjective | cefrj-1.5 | 1 |  |  |  |
| 181 | subject | noun | cefrj-1.5 | 1 |  |  |  |
| 182 | successful | adjective | cefrj-1.5 | 1 |  |  |  |
| 183 | sweet | adjective | cefrj-1.5 | 1 |  |  |  |
| 184 | team | noun | cefrj-1.5 | 1 |  |  |  |
| 185 | terrible | adjective | cefrj-1.5 | 1 |  |  |  |
| 186 | through | preposition | cefrj-1.5 | 1 |  |  |  |
| 187 | tired | adjective | cefrj-1.5 | 1 |  |  |  |
| 188 | together | adverb | cefrj-1.5 | 1 |  |  |  |
| 189 | tooth | noun | cefrj-1.5 | 1 |  |  |  |
| 190 | touch | noun | cefrj-1.5 | 1 |  |  |  |
| 191 | towel | noun | cefrj-1.5 | 1 |  |  |  |
| 192 | trip | noun | cefrj-1.5 | 1 |  |  |  |
| 193 | true | adjective | cefrj-1.5 | 1 |  |  |  |
| 194 | turn | noun | cefrj-1.5 | 1 |  |  |  |
| 195 | umbrella | noun | cefrj-1.5 | 1 |  |  |  |
| 196 | until | preposition | cefrj-1.5 | 1 |  |  |  |
| 197 | visit | verb | cefrj-1.5 | 1 |  |  |  |
| 198 | warm | adjective | cefrj-1.5 | 1 |  |  |  |
| 199 | win | verb | cefrj-1.5 | 1 |  |  |  |
| 200 | wind | noun | cefrj-1.5 | 1 |  |  |  |
| 201 | wonderful | adjective | cefrj-1.5 | 1 |  |  |  |
| 202 | world | noun | cefrj-1.5 | 1 |  |  |  |

### A2 → B1 — 86 satır

| # | Başlık | POS | Kaynak | Tekrar | Karar | İnceleyen | Not |
| ---: | --- | --- | --- | ---: | --- | --- | --- |
| 1 | active | adjective | cefrj-1.5 | 1 |  |  |  |
| 2 | amazing | adjective | cefrj-1.5 | 1 |  |  |  |
| 3 | attend | verb | cefrj-1.5 | 1 |  |  |  |
| 4 | beautifully | adverb | cefrj-1.5 | 1 |  |  |  |
| 5 | behave | verb | cefrj-1.5 | 1 |  |  |  |
| 6 | book | verb | cefrj-1.5 | 1 |  |  |  |
| 7 | boot | noun | cefrj-1.5 | 1 |  |  |  |
| 8 | burn | verb | cefrj-1.5 | 1 |  |  |  |
| 9 | calm | adjective | cefrj-1.5 | 1 |  |  |  |
| 10 | cancel | verb | cefrj-1.5 | 1 |  |  |  |
| 11 | career | noun | cefrj-1.5 | 1 |  |  |  |
| 12 | careless | adjective | cefrj-1.5 | 1 |  |  |  |
| 13 | carpet | noun | cefrj-1.5 | 1 |  |  |  |
| 14 | curtain | noun | cefrj-1.5 | 1 |  |  |  |
| 15 | cut | noun | cefrj-1.5 | 1 |  |  |  |
| 16 | decision | noun | cefrj-1.5 | 1 |  |  |  |
| 17 | deliver | verb | cefrj-1.5 | 1 |  |  |  |
| 18 | design | verb | cefrj-1.5 | 1 |  |  |  |
| 19 | discount | noun | cefrj-1.5 | 1 |  |  |  |
| 20 | exchange | verb | cefrj-1.5 | 1 |  |  |  |
| 21 | express | verb | cefrj-1.5 | 1 |  |  |  |
| 22 | fall | noun | cefrj-1.5 | 1 |  |  |  |
| 23 | fix | verb | cefrj-1.5 | 1 |  |  |  |
| 24 | forgive | verb | cefrj-1.5 | 1 |  |  |  |
| 25 | generous | adjective | cefrj-1.5 | 1 |  |  |  |
| 26 | guide | verb | cefrj-1.5 | 1 |  |  |  |
| 27 | hang | verb | cefrj-1.5 | 1 |  |  |  |
| 28 | honest | adjective | cefrj-1.5 | 1 |  |  |  |
| 29 | hope | verb | cefrj-1.5 | 1 |  |  |  |
| 30 | huge | adjective | cefrj-1.5 | 1 |  |  |  |
| 31 | inform | verb | cefrj-1.5 | 1 |  |  |  |
| 32 | joke | verb | cefrj-1.5 | 1 |  |  |  |
| 33 | keyboard | noun | cefrj-1.5 | 1 |  |  |  |
| 34 | knock | verb | cefrj-1.5 | 1 |  |  |  |
| 35 | land | noun | cefrj-1.5 | 1 |  |  |  |
| 36 | lie | noun | cefrj-1.5 | 1 |  |  |  |
| 37 | lift | noun | cefrj-1.5 | 1 |  |  |  |
| 38 | lock | verb | cefrj-1.5 | 1 |  |  |  |
| 39 | loud | adjective | cefrj-1.5 | 1 |  |  |  |
| 40 | luggage | noun | cefrj-1.5 | 1 |  |  |  |
| 41 | neighborhood | noun | cefrj-1.5 | 1 |  |  |  |
| 42 | notice | verb | cefrj-1.5 | 1 |  |  |  |
| 43 | own | verb | cefrj-1.5 | 1 |  |  |  |
| 44 | pain | noun | cefrj-1.5 | 1 |  |  |  |
| 45 | passport | noun | cefrj-1.5 | 1 |  |  |  |
| 46 | password | noun | cefrj-1.5 | 1 |  |  |  |
| 47 | pick | noun | cefrj-1.5 | 1 |  |  |  |
| 48 | platform | noun | cefrj-1.5 | 1 |  |  |  |
| 49 | prize | noun | cefrj-1.5 | 1 |  |  |  |
| 50 | promise | verb | cefrj-1.5 | 1 |  |  |  |
| 51 | protect | verb | cefrj-1.5 | 1 |  |  |  |
| 52 | proud | adjective | cefrj-1.5 | 1 |  |  |  |
| 53 | prove | verb | cefrj-1.5 | 1 |  |  |  |
| 54 | public | adjective | cefrj-1.5 | 1 |  |  |  |
| 55 | race | noun | cefrj-1.5 | 1 |  |  |  |
| 56 | record | noun | cefrj-1.5 | 1 |  |  |  |
| 57 | refuse | verb | cefrj-1.5 | 1 |  |  |  |
| 58 | relative | noun | cefrj-1.5 | 1 |  |  |  |
| 59 | remove | verb | cefrj-1.5 | 1 |  |  |  |
| 60 | reply | verb | cefrj-1.5 | 1 |  |  |  |
| 61 | reserve | verb | cefrj-1.5 | 1 |  |  |  |
| 62 | respect | verb | cefrj-1.5 | 1 |  |  |  |
| 63 | rest | verb | cefrj-1.5 | 1 |  |  |  |
| 64 | rise | noun | cefrj-1.5 | 1 |  |  |  |
| 65 | rush | verb | cefrj-1.5 | 1 |  |  |  |
| 66 | scared | adjective | cefrj-1.5 | 1 |  |  |  |
| 67 | search | verb | cefrj-1.5 | 1 |  |  |  |
| 68 | serious | adjective | cefrj-1.5 | 1 |  |  |  |
| 69 | service | noun | cefrj-1.5 | 1 |  |  |  |
| 70 | shake | verb | cefrj-1.5 | 1 |  |  |  |
| 71 | shout | verb | cefrj-1.5 | 1 |  |  |  |
| 72 | silent | adjective | cefrj-1.5 | 1 |  |  |  |
| 73 | since | conjunction | cefrj-1.5 | 1 |  |  |  |
| 74 | smile | verb | cefrj-1.5 | 1 |  |  |  |
| 75 | sometimes | adverb | cefrj-1.5 | 1 |  |  |  |
| 76 | taste | verb | cefrj-1.5 | 1 |  |  |  |
| 77 | terrorist | noun | cefrj-1.5 | 1 |  |  |  |
| 78 | tiny | adjective | cefrj-1.5 | 1 |  |  |  |
| 79 | translate | verb | cefrj-1.5 | 1 |  |  |  |
| 80 | upload | verb | cefrj-1.5 | 1 |  |  |  |
| 81 | wake | verb | cefrj-1.5 | 1 |  |  |  |
| 82 | warn | verb | cefrj-1.5 | 1 |  |  |  |
| 83 | waste | verb | cefrj-1.5 | 1 |  |  |  |
| 84 | while | noun | cefrj-1.5 | 1 |  |  |  |
| 85 | worth | adjective | cefrj-1.5 | 1 |  |  |  |
| 86 | wrap | verb | cefrj-1.5 | 1 |  |  |  |

### A2 → B2 — 5 satır

| # | Başlık | POS | Kaynak | Tekrar | Karar | İnceleyen | Not |
| ---: | --- | --- | --- | ---: | --- | --- | --- |
| 1 | colleague | noun | cefrj-1.5 | 1 |  |  |  |
| 2 | correct | verb | cefrj-1.5 | 1 |  |  |  |
| 3 | deep | adjective | cefrj-1.5 | 1 |  |  |  |
| 4 | friendly | adjective | cefrj-1.5 | 1 |  |  |  |
| 5 | salary | noun | cefrj-1.5 | 1 |  |  |  |

### A2 → C1 — 5 satır

| # | Başlık | POS | Kaynak | Tekrar | Karar | İnceleyen | Not |
| ---: | --- | --- | --- | ---: | --- | --- | --- |
| 1 | automatically | adverb | octanove-c1c2-1.0 | 1 |  |  |  |
| 2 | behind | preposition | octanove-c1c2-1.0 | 1 |  |  |  |
| 3 | drill | noun | octanove-c1c2-1.0 | 1 |  |  |  |
| 4 | drive | verb | octanove-c1c2-1.0 | 1 |  |  |  |
| 5 | fit | adjective | octanove-c1c2-1.0 | 1 |  |  |  |

### A2 → C2 — 2 satır

| # | Başlık | POS | Kaynak | Tekrar | Karar | İnceleyen | Not |
| ---: | --- | --- | --- | ---: | --- | --- | --- |
| 1 | agency | noun | octanove-c1c2-1.0 | 1 |  |  |  |
| 2 | succeed | verb | octanove-c1c2-1.0 | 1 |  |  |  |

### B1 → A1 — 25 satır

| # | Başlık | POS | Kaynak | Tekrar | Karar | İnceleyen | Not |
| ---: | --- | --- | --- | ---: | --- | --- | --- |
| 1 | agree | verb | cefrj-1.5 | 1 |  |  |  |
| 2 | block | noun | cefrj-1.5 | 1 |  |  |  |
| 3 | breathe | verb | cefrj-1.5 | 1 |  |  |  |
| 4 | business | noun | cefrj-1.5 | 1 |  |  |  |
| 5 | celebration | noun | cefrj-1.5 | 1 |  |  |  |
| 6 | code | noun | cefrj-1.5 | 1 |  |  |  |
| 7 | difference | noun | cefrj-1.5 | 1 |  |  |  |
| 8 | discuss | verb | cefrj-1.5 | 1 |  |  |  |
| 9 | focus | verb | cefrj-1.5 | 1 |  |  |  |
| 10 | goal | noun | cefrj-1.5 | 1 |  |  |  |
| 11 | grade | noun | cefrj-1.5 | 1 |  |  |  |
| 12 | ideal | adjective | cefrj-1.5 | 1 |  |  |  |
| 13 | item | noun | cefrj-1.5 | 1 |  |  |  |
| 14 | judge | verb | cefrj-1.5 | 1 |  |  |  |
| 15 | memory | noun | cefrj-1.5 | 1 |  |  |  |
| 16 | pollution | noun | cefrj-1.5 | 1 |  |  |  |
| 17 | result | noun | cefrj-1.5 | 1 |  |  |  |
| 18 | role | noun | cefrj-1.5 | 1 |  |  |  |
| 19 | science | noun | cefrj-1.5 | 1 |  |  |  |
| 20 | section | noun | cefrj-1.5 | 1 |  |  |  |
| 21 | strict | adjective | cefrj-1.5 | 1 |  |  |  |
| 22 | survey | noun | cefrj-1.5 | 1 |  |  |  |
| 23 | technology | noun | cefrj-1.5 | 1 |  |  |  |
| 24 | top | noun | cefrj-1.5 | 1 |  |  |  |
| 25 | topic | noun | cefrj-1.5 | 1 |  |  |  |

### B1 → A2 — 210 satır

| # | Başlık | POS | Kaynak | Tekrar | Karar | İnceleyen | Not |
| ---: | --- | --- | --- | ---: | --- | --- | --- |
| 1 | ability | noun | cefrj-1.5 | 1 |  |  |  |
| 2 | acceptable | adjective | cefrj-1.5 | 1 |  |  |  |
| 3 | account | noun | cefrj-1.5 | 1 |  |  |  |
| 4 | achieve | verb | cefrj-1.5 | 1 |  |  |  |
| 5 | additional | adjective | cefrj-1.5 | 1 |  |  |  |
| 6 | admire | verb | cefrj-1.5 | 1 |  |  |  |
| 7 | admit | verb | cefrj-1.5 | 1 |  |  |  |
| 8 | advantage | noun | cefrj-1.5 | 1 |  |  |  |
| 9 | adventure | noun | cefrj-1.5 | 1 |  |  |  |
| 10 | advertising | noun | cefrj-1.5 | 1 |  |  |  |
| 11 | alarm | noun | cefrj-1.5 | 1 |  |  |  |
| 12 | ambition | noun | cefrj-1.5 | 1 |  |  |  |
| 13 | annoy | verb | cefrj-1.5 | 1 |  |  |  |
| 14 | anxious | adjective | cefrj-1.5 | 1 |  |  |  |
| 15 | apparently | adverb | cefrj-1.5 | 1 |  |  |  |
| 16 | apply | verb | cefrj-1.5 | 1 |  |  |  |
| 17 | appreciate | verb | cefrj-1.5 | 1 |  |  |  |
| 18 | appropriate | adjective | cefrj-1.5 | 1 |  |  |  |
| 19 | argue | verb | cefrj-1.5 | 1 |  |  |  |
| 20 | argument | noun | cefrj-1.5 | 1 |  |  |  |
| 21 | artificial | adjective | cefrj-1.5 | 1 |  |  |  |
| 22 | attempt | noun | cefrj-1.5 | 1 |  |  |  |
| 23 | attention | noun | cefrj-1.5 | 1 |  |  |  |
| 24 | attitude | noun | cefrj-1.5 | 1 |  |  |  |
| 25 | attractive | adjective | cefrj-1.5 | 1 |  |  |  |
| 26 | audience | noun | cefrj-1.5 | 1 |  |  |  |
| 27 | author | noun | cefrj-1.5 | 1 |  |  |  |
| 28 | automatic | adjective | cefrj-1.5 | 1 |  |  |  |
| 29 | average | adjective | cefrj-1.5 | 1 |  |  |  |
| 30 | award | noun | cefrj-1.5 | 1 |  |  |  |
| 31 | background | noun | cefrj-1.5 | 1 |  |  |  |
| 32 | base | noun | cefrj-1.5 | 1 |  |  |  |
| 33 | basic | adjective | cefrj-1.5 | 1 |  |  |  |
| 34 | battery | noun | cefrj-1.5 | 1 |  |  |  |
| 35 | beg | verb | cefrj-1.5 | 1 |  |  |  |
| 36 | blame | verb | cefrj-1.5 | 1 |  |  |  |
| 37 | bother | verb | cefrj-1.5 | 1 |  |  |  |
| 38 | branch | noun | cefrj-1.5 | 1 |  |  |  |
| 39 | brand | noun | cefrj-1.5 | 1 |  |  |  |
| 40 | brilliant | adjective | cefrj-1.5 | 1 |  |  |  |
| 41 | budget | noun | cefrj-1.5 | 1 |  |  |  |
| 42 | campus | noun | cefrj-1.5 | 1 |  |  |  |
| 43 | challenge | noun | cefrj-1.5 | 1 |  |  |  |
| 44 | chapter | noun | cefrj-1.5 | 1 |  |  |  |
| 45 | chart | noun | cefrj-1.5 | 1 |  |  |  |
| 46 | choice | noun | cefrj-1.5 | 1 |  |  |  |
| 47 | citizen | noun | cefrj-1.5 | 1 |  |  |  |
| 48 | claim | verb | cefrj-1.5 | 1 |  |  |  |
| 49 | clue | noun | cefrj-1.5 | 1 |  |  |  |
| 50 | coast | noun | cefrj-1.5 | 1 |  |  |  |
| 51 | committee | noun | cefrj-1.5 | 1 |  |  |  |
| 52 | communicate | verb | cefrj-1.5 | 1 |  |  |  |
| 53 | communication | noun | cefrj-1.5 | 1 |  |  |  |
| 54 | compare | verb | cefrj-1.5 | 1 |  |  |  |
| 55 | competition | noun | cefrj-1.5 | 1 |  |  |  |
| 56 | complaint | noun | cefrj-1.5 | 1 |  |  |  |
| 57 | concentrate | verb | cefrj-1.5 | 1 |  |  |  |
| 58 | concern | noun | cefrj-1.5 | 1 |  |  |  |
| 59 | condition | noun | cefrj-1.5 | 1 |  |  |  |
| 60 | confident | adjective | cefrj-1.5 | 1 |  |  |  |
| 61 | confuse | verb | cefrj-1.5 | 1 |  |  |  |
| 62 | confused | adjective | cefrj-1.5 | 1 |  |  |  |
| 63 | consider | verb | cefrj-1.5 | 1 |  |  |  |
| 64 | consist | verb | cefrj-1.5 | 1 |  |  |  |
| 65 | contact | noun | cefrj-1.5 | 1 |  |  |  |
| 66 | context | noun | cefrj-1.5 | 1 |  |  |  |
| 67 | contrast | noun | cefrj-1.5 | 1 |  |  |  |
| 68 | convenience | noun | cefrj-1.5 | 1 |  |  |  |
| 69 | convenient | adjective | cefrj-1.5 | 1 |  |  |  |
| 70 | creative | adjective | cefrj-1.5 | 1 |  |  |  |
| 71 | creativity | noun | cefrj-1.5 | 1 |  |  |  |
| 72 | creature | noun | cefrj-1.5 | 1 |  |  |  |
| 73 | credit | noun | cefrj-1.5 | 1 |  |  |  |
| 74 | crime | noun | cefrj-1.5 | 1 |  |  |  |
| 75 | criticize | verb | cefrj-1.5 | 1 |  |  |  |
| 76 | custom | noun | cefrj-1.5 | 1 |  |  |  |
| 77 | deal | noun | cefrj-1.5 | 1 |  |  |  |
| 78 | debate | noun | cefrj-1.5 | 1 |  |  |  |
| 79 | degree | noun | cefrj-1.5 | 1 |  |  |  |
| 80 | depend | verb | cefrj-1.5 | 1 |  |  |  |
| 81 | description | noun | cefrj-1.5 | 1 |  |  |  |
| 82 | detail | noun | cefrj-1.5 | 1 |  |  |  |
| 83 | difficulty | noun | cefrj-1.5 | 1 |  |  |  |
| 84 | direct | adjective | cefrj-1.5 | 1 |  |  |  |
| 85 | director | noun | cefrj-1.5 | 1 |  |  |  |
| 86 | disappointed | adjective | cefrj-1.5 | 1 |  |  |  |
| 87 | discover | verb | cefrj-1.5 | 1 |  |  |  |
| 88 | discussion | noun | cefrj-1.5 | 1 |  |  |  |
| 89 | display | noun | cefrj-1.5 | 1 |  |  |  |
| 90 | disturb | verb | cefrj-1.5 | 1 |  |  |  |
| 91 | divide | verb | cefrj-1.5 | 1 |  |  |  |
| 92 | doubt | noun | cefrj-1.5 | 1 |  |  |  |
| 93 | education | noun | cefrj-1.5 | 1 |  |  |  |
| 94 | effect | noun | cefrj-1.5 | 1 |  |  |  |
| 95 | effort | noun | cefrj-1.5 | 1 |  |  |  |
| 96 | elderly | adjective | cefrj-1.5 | 1 |  |  |  |
| 97 | emergency | noun | cefrj-1.5 | 1 |  |  |  |
| 98 | encourage | verb | cefrj-1.5 | 1 |  |  |  |
| 99 | enormous | adjective | cefrj-1.5 | 1 |  |  |  |
| 100 | entertainment | noun | cefrj-1.5 | 1 |  |  |  |
| 101 | entrance | noun | cefrj-1.5 | 1 |  |  |  |
| 102 | error | noun | cefrj-1.5 | 1 |  |  |  |
| 103 | evidence | noun | cefrj-1.5 | 1 |  |  |  |
| 104 | exchange | noun | cefrj-1.5 | 1 |  |  |  |
| 105 | exhibition | noun | cefrj-1.5 | 1 |  |  |  |
| 106 | exist | verb | cefrj-1.5 | 1 |  |  |  |
| 107 | experience | noun | cefrj-1.5 | 1 |  |  |  |
| 108 | expert | noun | cefrj-1.5 | 1 |  |  |  |
| 109 | explanation | noun | cefrj-1.5 | 1 |  |  |  |
| 110 | expression | noun | cefrj-1.5 | 1 |  |  |  |
| 111 | extremely | adverb | cefrj-1.5 | 1 |  |  |  |
| 112 | fail | verb | cefrj-1.5 | 1 |  |  |  |
| 113 | familiar | adjective | cefrj-1.5 | 1 |  |  |  |
| 114 | fashion | noun | cefrj-1.5 | 1 |  |  |  |
| 115 | fault | noun | cefrj-1.5 | 1 |  |  |  |
| 116 | feature | noun | cefrj-1.5 | 1 |  |  |  |
| 117 | fee | noun | cefrj-1.5 | 1 |  |  |  |
| 118 | fiction | noun | cefrj-1.5 | 1 |  |  |  |
| 119 | figure | noun | cefrj-1.5 | 1 |  |  |  |
| 120 | flood | noun | cefrj-1.5 | 1 |  |  |  |
| 121 | forbid | verb | cefrj-1.5 | 1 |  |  |  |
| 122 | force | noun | cefrj-1.5 | 1 |  |  |  |
| 123 | fortunately | adverb | cefrj-1.5 | 1 |  |  |  |
| 124 | fortune | noun | cefrj-1.5 | 1 |  |  |  |
| 125 | freedom | noun | cefrj-1.5 | 1 |  |  |  |
| 126 | friendship | noun | cefrj-1.5 | 1 |  |  |  |
| 127 | gender | noun | cefrj-1.5 | 1 |  |  |  |
| 128 | generation | noun | cefrj-1.5 | 1 |  |  |  |
| 129 | gradually | adverb | cefrj-1.5 | 1 |  |  |  |
| 130 | grateful | adjective | cefrj-1.5 | 1 |  |  |  |
| 131 | hardly | adverb | cefrj-1.5 | 1 |  |  |  |
| 132 | harmful | adjective | cefrj-1.5 | 1 |  |  |  |
| 133 | harmony | noun | cefrj-1.5 | 1 |  |  |  |
| 134 | illegal | adjective | cefrj-1.5 | 1 |  |  |  |
| 135 | imagination | noun | cefrj-1.5 | 1 |  |  |  |
| 136 | inspiration | noun | cefrj-1.5 | 1 |  |  |  |
| 137 | intelligence | noun | cefrj-1.5 | 1 |  |  |  |
| 138 | intelligent | adjective | cefrj-1.5 | 1 |  |  |  |
| 139 | invention | noun | cefrj-1.5 | 1 |  |  |  |
| 140 | joy | noun | cefrj-1.5 | 1 |  |  |  |
| 141 | knowledge | noun | cefrj-1.5 | 1 |  |  |  |
| 142 | lack | noun | cefrj-1.5 | 1 |  |  |  |
| 143 | landscape | noun | cefrj-1.5 | 1 |  |  |  |
| 144 | law | noun | cefrj-1.5 | 1 |  |  |  |
| 145 | lawyer | noun | cefrj-1.5 | 1 |  |  |  |
| 146 | leisure | noun | cefrj-1.5 | 1 |  |  |  |
| 147 | level | noun | cefrj-1.5 | 1 |  |  |  |
| 148 | liberty | noun | cefrj-1.5 | 1 |  |  |  |
| 149 | lifestyle | noun | cefrj-1.5 | 1 |  |  |  |
| 150 | likely | adjective | cefrj-1.5 | 1 |  |  |  |
| 151 | logical | adjective | cefrj-1.5 | 1 |  |  |  |
| 152 | mainly | adverb | cefrj-1.5 | 1 |  |  |  |
| 153 | major | adjective | cefrj-1.5 | 1 |  |  |  |
| 154 | method | noun | cefrj-1.5 | 1 |  |  |  |
| 155 | model | noun | cefrj-1.5 | 1 |  |  |  |
| 156 | native | adjective | cefrj-1.5 | 1 |  |  |  |
| 157 | nature | noun | cefrj-1.5 | 1 |  |  |  |
| 158 | nearly | adverb | cefrj-1.5 | 1 |  |  |  |
| 159 | necessary | adjective | cefrj-1.5 | 1 |  |  |  |
| 160 | negative | adjective | cefrj-1.5 | 1 |  |  |  |
| 161 | official | adjective | cefrj-1.5 | 1 |  |  |  |
| 162 | operate | verb | cefrj-1.5 | 1 |  |  |  |
| 163 | opinion | noun | cefrj-1.5 | 1 |  |  |  |
| 164 | opportunity | noun | cefrj-1.5 | 1 |  |  |  |
| 165 | original | adjective | cefrj-1.5 | 1 |  |  |  |
| 166 | peaceful | adjective | cefrj-1.5 | 1 |  |  |  |
| 167 | perform | verb | cefrj-1.5 | 1 |  |  |  |
| 168 | permission | noun | cefrj-1.5 | 1 |  |  |  |
| 169 | physical | adjective | cefrj-1.5 | 1 |  |  |  |
| 170 | political | adjective | cefrj-1.5 | 1 |  |  |  |
| 171 | population | noun | cefrj-1.5 | 1 |  |  |  |
| 172 | powerful | adjective | cefrj-1.5 | 1 |  |  |  |
| 173 | predict | verb | cefrj-1.5 | 1 |  |  |  |
| 174 | prefer | verb | cefrj-1.5 | 1 |  |  |  |
| 175 | pressure | noun | cefrj-1.5 | 1 |  |  |  |
| 176 | prevent | verb | cefrj-1.5 | 1 |  |  |  |
| 177 | professional | adjective | cefrj-1.5 | 1 |  |  |  |
| 178 | provide | verb | cefrj-1.5 | 1 |  |  |  |
| 179 | publish | verb | cefrj-1.5 | 1 |  |  |  |
| 180 | purpose | noun | cefrj-1.5 | 1 |  |  |  |
| 181 | quality | noun | cefrj-1.5 | 1 |  |  |  |
| 182 | recent | adjective | cefrj-1.5 | 1 |  |  |  |
| 183 | recently | adverb | cefrj-1.5 | 1 |  |  |  |
| 184 | remote | adjective | cefrj-1.5 | 1 |  |  |  |
| 185 | research | noun | cefrj-1.5 | 1 |  |  |  |
| 186 | sample | noun | cefrj-1.5 | 1 |  |  |  |
| 187 | scale | noun | cefrj-1.5 | 1 |  |  |  |
| 188 | schedule | noun | cefrj-1.5 | 1 |  |  |  |
| 189 | scientific | adjective | cefrj-1.5 | 1 |  |  |  |
| 190 | sense | noun | cefrj-1.5 | 1 |  |  |  |
| 191 | significant | adjective | cefrj-1.5 | 1 |  |  |  |
| 192 | situation | noun | cefrj-1.5 | 1 |  |  |  |
| 193 | society | noun | cefrj-1.5 | 1 |  |  |  |
| 194 | software | noun | cefrj-1.5 | 1 |  |  |  |
| 195 | solution | noun | cefrj-1.5 | 1 |  |  |  |
| 196 | source | noun | cefrj-1.5 | 1 |  |  |  |
| 197 | specific | adjective | cefrj-1.5 | 1 |  |  |  |
| 198 | statement | noun | cefrj-1.5 | 1 |  |  |  |
| 199 | strategy | noun | cefrj-1.5 | 1 |  |  |  |
| 200 | structure | noun | cefrj-1.5 | 1 |  |  |  |
| 201 | suitable | adjective | cefrj-1.5 | 1 |  |  |  |
| 202 | summary | noun | cefrj-1.5 | 1 |  |  |  |
| 203 | system | noun | cefrj-1.5 | 1 |  |  |  |
| 204 | target | noun | cefrj-1.5 | 1 |  |  |  |
| 205 | tradition | noun | cefrj-1.5 | 1 |  |  |  |
| 206 | unfortunately | adverb | cefrj-1.5 | 1 |  |  |  |
| 207 | value | noun | cefrj-1.5 | 1 |  |  |  |
| 208 | view | noun | cefrj-1.5 | 1 |  |  |  |
| 209 | wealth | noun | cefrj-1.5 | 1 |  |  |  |
| 210 | wise | adjective | cefrj-1.5 | 1 |  |  |  |

### B2 → A2 — 21 satır

| # | Başlık | POS | Kaynak | Tekrar | Karar | İnceleyen | Not |
| ---: | --- | --- | --- | ---: | --- | --- | --- |
| 1 | adjust | verb | cefrj-1.5 | 1 |  |  |  |
| 2 | ancestor | noun | cefrj-1.5 | 1 |  |  |  |
| 3 | architecture | noun | cefrj-1.5 | 1 |  |  |  |
| 4 | association | noun | cefrj-1.5 | 1 |  |  |  |
| 5 | bargain | noun | cefrj-1.5 | 1 |  |  |  |
| 6 | bear | verb | cefrj-1.5 | 1 |  |  |  |
| 7 | bonus | noun | cefrj-1.5 | 1 |  |  |  |
| 8 | brake | noun | cefrj-1.5 | 1 |  |  |  |
| 9 | childhood | noun | cefrj-1.5 | 1 |  |  |  |
| 10 | column | noun | cefrj-1.5 | 1 |  |  |  |
| 11 | commitment | noun | cefrj-1.5 | 1 |  |  |  |
| 12 | consequence | noun | cefrj-1.5 | 1 |  |  |  |
| 13 | disadvantage | noun | cefrj-1.5 | 1 |  |  |  |
| 14 | envy | noun | cefrj-1.5 | 1 |  |  |  |
| 15 | episode | noun | cefrj-1.5 | 1 |  |  |  |
| 16 | establish | verb | cefrj-1.5 | 1 |  |  |  |
| 17 | frame | noun | cefrj-1.5 | 1 |  |  |  |
| 18 | impact | noun | cefrj-1.5 | 1 |  |  |  |
| 19 | indicate | verb | cefrj-1.5 | 1 |  |  |  |
| 20 | invade | verb | cefrj-1.5 | 1 |  |  |  |
| 21 | state | noun | cefrj-1.5 | 1 |  |  |  |

### C1 → A2 — 1 satır

| # | Başlık | POS | Kaynak | Tekrar | Karar | İnceleyen | Not |
| ---: | --- | --- | --- | ---: | --- | --- | --- |
| 1 | widely | adverb | cefrj-1.5 | 1 |  |  |  |

## 4. Sınırlar

- Bu rapor otomatik düzeltme önermez; yalnızca karar için kanıt sunar.
- Yinelenen omurga satırları aynı imzada birleştirilir; `Tekrar` sütunu kaç kez görüldüğünü gösterir.
- CSV ve markdown görünümleri aynı `collectP0Rows()` fonksiyonundan üretildiği için satır sayıları her zaman eşleşir.
