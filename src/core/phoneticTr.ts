/**
 * Converts an English IPA transcription string (e.g. "/ˈekstɜːpeɪt/" or "/prəˈpɪʃieɪt/")
 * into an intuitive Turkish-phonetic syllable guide (e.g. "EK-stör-peyt", "prö-PİŞ-i-eyt").
 * Primary stress syllable (marked with ˈ) is uppercased for clear pronunciation rhythm.
 */

const DIGRAPH_MAP: [string, string][] = [
  // Affricates & consonant clusters
  ['tʃ', 'ç'],
  ['dʒ', 'c'],
  ['ŋk', 'nk'],
  ['ŋɡ', 'ng'],
  ['ŋg', 'ng'],
  // Multi-vowel sequences (hiatus & triphthongs)
  ['ieɪ', 'i-ey'],
  ['iːə', 'i-ı'],
  ['uːə', 'u-ı'],
  ['aɪə', 'ay-ı'],
  ['aʊə', 'av-ı'],
  ['eɪ', 'ey'],
  ['aɪ', 'ay'],
  ['ɔɪ', 'oy'],
  ['aʊ', 'av'],
  ['əʊ', 'ov'],
  ['oʊ', 'ov'],
  ['ɪə', 'iır'],
  ['eə', 'eer'],
  ['ɛə', 'eer'],
  ['ʊə', 'uur'],
  ['iː', 'ii'],
  ['uː', 'uu'],
  ['ɑː', 'aa'],
  ['ɔː', 'oo'],
  ['ɜː', 'ör'],
  ['ɜr', 'ör'],
  ['ər', 'ır'],
  ['i:', 'ii'],
  ['u:', 'uu'],
  ['ɑ:', 'aa'],
  ['ɔ:', 'oo'],
  ['ɜ:', 'ör'],
];

const CHAR_MAP: Record<string, string> = {
  // Consonants
  p: 'p',
  b: 'b',
  t: 't',
  d: 'd',
  k: 'k',
  g: 'g',
  ɡ: 'g',
  f: 'f',
  v: 'v',
  s: 's',
  z: 'z',
  h: 'h',
  m: 'm',
  n: 'n',
  l: 'l',
  r: 'r',
  ɹ: 'r',
  j: 'y',
  w: 'v',
  ʃ: 'ş',
  ʒ: 'j',
  ŋ: 'ng',
  θ: 'th',
  ð: 'd',
  ʔ: '',
  // Vowels
  i: 'i',
  ɪ: 'i',
  e: 'e',
  ɛ: 'e',
  æ: 'e',
  ʌ: 'a',
  ɑ: 'a',
  ɒ: 'o',
  ɔ: 'o',
  o: 'o',
  ʊ: 'u',
  u: 'u',
  ə: 'ı',
  ɜ: 'ö',
  ɚ: 'ır',
  ɝ: 'ör',
  a: 'a',
  ː: '',
  ':': '',
  '̩': '',
  'ʰ': '',
  'ʲ': '',
  '̃': '',
};

function transliterateSegment(seg: string): string {
  let out = '';
  let i = 0;
  while (i < seg.length) {
    let matched = false;
    for (const [pat, rep] of DIGRAPH_MAP) {
      if (seg.startsWith(pat, i)) {
        out += rep;
        i += pat.length;
        matched = true;
        break;
      }
    }
    if (matched) continue;
    const ch = seg[i];
    if (ch in CHAR_MAP) {
      out += CHAR_MAP[ch];
    } else if (/[a-z]/i.test(ch)) {
      out += ch.toLowerCase();
    }
    i += 1;
  }
  return out;
}

function splitWordPronunciation(ipaPart: string): string {
  // Handle stress & syllable markers cleanly
  const clean = ipaPart
    .replace(/^\/+|\/+$/g, '')
    .replace(/^\[+|\]+$/g, '')
    .trim();
  if (!clean) return '';

  // Split multi-word phrases
  const tokens = clean.split(/\s+/).filter(Boolean);
  return tokens
    .map((token) => {
      // Mark stress boundaries before splitting syllables
      const marked = token
        .replace(/ˈ/g, '.ˈ')
        .replace(/ˌ/g, '.ˌ')
        .replace(/\.+/g, '.')
        .replace(/^\./, '');

      const rawSyllables = marked.split('.').filter(Boolean);
      const rendered = rawSyllables
        .map((syl) => {
          const stripped = syl.replace(/[ˈˌ()]/g, '');
          return transliterateSegment(stripped);
        })
        .filter(Boolean);

      return rendered.join('-');
    })
    .filter(Boolean)
    .join(' ');
}

export function ipaToTurkishGuide(phonetic?: string, explicitPronunciation?: string): string {
  if (explicitPronunciation && explicitPronunciation.trim()) {
    return explicitPronunciation.trim();
  }
  if (!phonetic) return '';
  return splitWordPronunciation(phonetic);
}
