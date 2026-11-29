#!/usr/bin/env node
/* Original Lingua mistake-book entries for the P5b curriculum expansion. */
import { m } from './lib/content_builders.mjs';

export default [
  // ── B1 (+1) ────────────────────────────────────────────────────────────────
  m([
    'mk-b1-08', 'B1', 'grammar',
    'I am used to wake up early.',
    'I am used to waking up early.',
    'Erken kalkmaya alışkınım.',
    '"be used to" yapısındaki "to" bir edattır; ardından yalın fiil değil "-ing" biçimi gelir. "Used to + V1" ise geçmiş alışkanlık anlatır ve bu kullanımla karıştırılmamalıdır.',
  ]),

  // ── B2 (+2) ────────────────────────────────────────────────────────────────
  m([
    'mk-b2-09', 'B2', 'grammar',
    'The report is being check by the team.',
    'The report is being checked by the team.',
    'Rapor ekip tarafından şu an kontrol ediliyor.',
    'Süren edilgen yapı "be + being + V3" kurulur. "being" sonrası yalın fiil değil, üçüncü biçim (checked) gerekir.',
  ]),

  m([
    'mk-b2-10', 'B2', 'preposition',
    'Despite of the delay, we finished on time.',
    'Despite the delay, we finished on time.',
    'Gecikmeye rağmen zamanında bitirdik.',
    '"Despite" sonrası "of" gelmez; doğrudan isim öbeği alır. Aynı anlamı "in spite of the delay" ile verebilirsin, ama "despite of" yanlıştır.',
  ]),

  // ── C1 (+2) ────────────────────────────────────────────────────────────────
  m([
    'mk-c1-08', 'C1', 'grammar',
    'The findings appear supporting the model.',
    'The findings appear to support the model.',
    'Bulgular modeli destekliyor gibi görünüyor.',
    '"Appear" gibi görünüm fiillerinden sonra "to + yalın fiil" gelir; "-ing" biçimi bu yapıda kullanılmaz. Bu aynı zamanda iddiayı yumuşatan bir çekimserlik aracıdır.',
  ]),

  m([
    'mk-c1-09', 'C1', 'grammar',
    'No sooner we had left than it started to rain.',
    'No sooner had we left than it started to rain.',
    'Ayrılmamızla yağmur başladı.',
    '"No sooner" cümle başına gelirse yardımcı fiil özneye geçer (ters çevirme): "No sooner had we left ...". Ardından "than" gelir, "when" değil.',
  ]),

  // ── C2 (+2) ────────────────────────────────────────────────────────────────
  m([
    'mk-c2-06', 'C2', 'grammar',
    'The policy is said being changed.',
    'The policy is said to have been changed.',
    'Politikanın değiştirildiği söyleniyor.',
    'Aktarılan bilgi edilgen ve geçmişe aitse "is said to have been + V3" kurulur. "is said being" biçimi dilbilgisel olarak geçersizdir.',
  ]),

  m([
    'mk-c2-07', 'C2', 'grammar',
    'Weather permits, we will start at sunrise.',
    'Weather permitting, we will start at sunrise.',
    'Hava uygun olursa gün doğumunda başlayacağız.',
    'Mutlak yapıda fiil "-ing" biçiminde olur: "Weather permitting". Burada "permits" bir ana fiil olarak kullanılamaz; yapı cümlenin ana öznesinden bağımsız bir koşul çerçevesi kurar.',
  ]),
];
