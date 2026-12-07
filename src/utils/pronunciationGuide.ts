import type { UILang } from '../types';

/**
 * Curated natural Thai pronunciation dictionary for common phrases & words
 * so Thai learners get ultra-natural reading guides (e.g., Hola -> โอ-ล่า).
 */
const THAI_EXACT_READINGS: Record<string, string> = {
  // Spanish
  hola: 'โอ-ล่า',
  gracias: 'กรา-เซียส',
  sí: 'ซี',
  si: 'ซี',
  agua: 'อา-กวา',
  'buenos días': 'บวย-โนส ดี-อัส',
  'por favor': 'ปอร์ ฟา-บอร์',
  'muy rico': 'มุย รี-โก',
  'hasta pronto': 'อัส-ตา ปรอน-โต',
  'cómo estás': 'โก-โม เอส-ตัส',
  'mucho gusto': 'มู-โช กุส-โต',
  'agua por favor': 'อา-กวา ปอร์ ฟา-บอร์',
  'me gusta esto': 'เม กุส-ตา เอส-โต',
  'un café por favor': 'อุน กา-เฟ ปอร์ ฟา-บอร์',
  'cuánto cuesta esto': 'กวัน-โต กเวส-ตา เอส-โต',
  'dónde está el hotel': 'ดอน-เด เอส-ตา เอล โอ-เตล',

  // Japanese
  こんにちは: 'คน-นิ-จิ-วะ',
  ありがとう: 'อะ-ริ-งะ-โต',
  はい: 'ไฮ้',
  みず: 'มิ-ซึ',
  'おはよう ございます': 'โอะ-ฮะ-โย โกะ-ไซ-มะ-สึ',
  おはよう: 'โอะ-ฮะ-โย',
  ございます: 'โกะ-ไซ-มะ-สึ',
  すみません: 'ซึ-มิ-มะ-เซ็ง',
  'おいしい です': 'โอะ-อิ-ชี เดส',
  'また ね': 'มะ-ตะ เน๊ะ',
  'お元気 ですか': 'โอะ-เก็ง-กิ เดส-กะ',
  'みず を ください': 'มิ-ซึ โอะ คุ-ดะ-ไซ',
  'これ が すき': 'โคะ-เระ งะ ซึ-กิ',
  はじめまして: 'ฮะ-จิ-เมะ-มะ-ชิ-เตะ',
  'いくら ですか': 'อิ-คุ-ระ เดส-กะ',

  // Korean
  안녕하세요: 'อัน-นยอง-ฮา-เซ-โย',
  감사합니다: 'คัม-ซา-ฮัม-นิ-ดา',
  네: 'เน',
  물: 'มุล',
  '좋은 아침': 'โช-อึน อา-ชิม',
  실례합니다: 'ชิล-ลเย-ฮัม-นิ-ดา',
  '정말 맛있어요': 'ชอง-มัล มา-ชิ-ซอ-โย',
  '또 만나요': 'โต มัน-นา-โย',
  '물 주세요': 'มุล จู-เซ-โย',
  반갑습니다: 'พัน-กับ-ซึม-นิ-ดา',
  '이거 좋아요': 'อี-กอ โช-อา-โย',
  '이거 얼마예요': 'อี-กอ ออล-มา-เย-โย',

  // Chinese
  你好: 'หนี-ห่าว',
  谢谢: 'เซี่ย-เซี่ย',
  是: 'ซื่อ',
  水: 'สุ่ย',
  '早上 好': 'จ่าว-ซ่าง ห่าว',
  对不起: 'ตุ้ย-ปู้-ฉี่',
  '很 好吃': 'เหิ่น ห่าว-ชือ',
  再见: 'ไจ้-เจี้ยน',
  '你 好 吗': 'หนี ห่าว มะ',

  // French
  bonjour: 'บง-ชูร์',
  merci: 'แมร์-ซี',
  oui: 'วี',
  eau: 'โอ',
  'merci beaucoup': 'แมร์-ซี โบ-กู',
  'excusez moi': 'เอกซ์-กูว์-เซ มัว',
  'très bon': 'เทร บง',
  'à bientôt': 'อา เบียง-โต',
  'comment allez vous': 'โก-มอง ตา-เล วู',

  // English
  hello: 'เฮล-โล',
  'thank you': 'แทงก์-ยู',
  yes: 'เยส',
  water: 'วอ-เทอร์',
  'good morning': 'กู๊ด มอร์-นิง',
  'excuse me': 'เอ็กซ์-คิวส์ มี',
  'hot coffee': 'ฮอต คอฟ-ฟี',
  'very good': 'เว-รี กู๊ด',
  'how are you': 'ฮาว อาร์ ยู',
  'nice to meet you': 'ไนซ์ ทู มีต ยู',
  'water please': 'วอ-เทอร์ พลีส',
  'i like this': 'ไอ ไลก์ ดิส',

  // German
  hallo: 'ฮัล-โล',
  danke: 'ดัง-เคอะ',
  ja: 'ยา',
  wasser: 'วัส-เซอร์',
  'guten morgen': 'กู-เทิน มอร์-เกิน',
  'bitte schön': 'บิท-เทอะ เชิน',
  'sehr lecker': 'แซร์ เล็ค-เคอร์',
  'bis bald': 'บิส บัลท์',

  // Italian
  ciao: 'เชา',
  grazie: 'กรา-เซีย',
  sì: 'ซี',
  acqua: 'อัก-กวา',
  buongiorno: 'บวน-จอร์-โน',
  'per favore': 'แปร์ ฟา-โว-เร',
  'molto buono': 'มอล-โต บวอ-โน',
  'a presto': 'อา เปรส-โต',

  // Finnish
  moi: 'มอย',
  kiitos: 'คี-โตส',
  kyllä: 'คึล-ละ',
  vesi: 'เว-สิ',
  'hyvää huomenta': 'ฮือ-แว ฮัว-เมน-ตะ',
  'ole hyvä': 'โอ-เละ ฮือ-แว',
  ei: 'เอ็ย',
  anteeksi: 'อัน-เตก-สิ',
  näkemiin: 'แน-เคะ-มีน',
  'mitä kuuluu': 'มิ-แต คู-ลู',

  // Russian
  привет: 'พรี-เวียต',
  спасибо: 'สปา-ซี-โบ',
  да: 'ดา',
  вода: 'โว-ดา',
  'доброе утро': 'โด-บรอ-เย อู-โทร',

  // Arabic
  مرحبا: 'มัร-ฮะ-บัน',
  شكرا: 'ชุก-รัน',
  نعم: 'นะ-อัม',
  ماء: 'มาอ์',
  'صباح الخير': 'ซอ-บาห์ อัล-คอยร์',

  // Vietnamese
  'xin chào': 'ซิน จ่าว',
  'cảm ơn': 'ก๋าม เอิน',
  vâng: 'เวิง',
  nước: 'เนื๊อก',
};

const KOREAN_EXACT_READINGS: Record<string, string> = {
  hola: '올라',
  gracias: '그라시아스',
  sí: '시',
  agua: '아구아',
  'buenos días': '부에노스 디아스',
  bonjour: '봉주르',
  merci: '메르시',
  oui: '위',
  eau: '오',
  hello: '헬로',
  'thank you': '땡큐',
  yes: '예스',
  water: '워터',
  こんにちは: '곤니치와',
  ありがとう: '아리가토',
  はい: '하이',
  みず: '미즈',
  สวัสดี: '사와디',
  ขอบคุณ: '컵쿤',
  moi: '모이',
  kiitos: '키토스',
  ciao: '차오',
  grazie: '그라치에',
  hallo: '할로',
  danke: '당케',
  你好: '니하오',
  谢谢: '셰셰',
};

const JAPANESE_EXACT_READINGS: Record<string, string> = {
  hola: 'オラ',
  gracias: 'グラシアス',
  sí: 'シ',
  agua: 'アグア',
  bonjour: 'ボンジュール',
  merci: 'メルシー',
  oui: 'ウィ',
  hello: 'ハロー',
  'thank you': 'サンキュー',
  yes: 'イエス',
  water: 'ウォーター',
  안녕하세요: 'アンニョンハセヨ',
  감사합니다: 'カムサハムニダ',
  สวัสดี: 'サワディー',
  ขอบคุณ: 'コップクン',
  moi: 'モイ',
  kiitos: 'キートス',
  ciao: 'チャオ',
  grazie: 'グラッツェ',
  你好: 'ニーハオ',
  谢谢: 'シェイシェイ',
};

/**
 * Syllable-by-syllable romanization -> Thai script phonetic converter
 * Guarantees EVERY phrase across all 47 languages gets a readable Thai pronunciation!
 */
function syllableToThai(raw: string): string {
  const s = raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]/g, '');
  if (!s) return '';

  // Consonant onset table (longest first)
  const onsets: [string, string][] = [
    ['khr', 'คร'], ['phr', 'พร'], ['thr', 'ทร'], ['shr', 'ชร'], ['str', 'สตร'],
    ['ch', 'ช'], ['sh', 'ช'], ['th', 'ท'], ['ph', 'ฟ'], ['kh', 'ค'], ['gh', 'ก'],
    ['ng', 'ง'], ['ny', 'ญ'], ['zh', 'ฌ'], ['ts', 'ซ'], ['dz', 'ซ'], ['dj', 'จ'],
    ['kw', 'กว'], ['qu', 'กว'], ['pr', 'ปร'], ['tr', 'ตร'], ['kr', 'กร'], ['br', 'บร'],
    ['dr', 'ดร'], ['fr', 'ฟร'], ['gr', 'กร'], ['pl', 'ปล'], ['bl', 'บล'], ['cl', 'คล'],
    ['fl', 'ฟล'], ['gl', 'กล'], ['sl', 'สล'], ['sp', 'สป'], ['st', 'สต'], ['sk', 'สก'],
    ['b', 'บ'], ['c', 'ค'], ['d', 'ด'], ['f', 'ฟ'], ['g', 'ก'], ['h', 'ฮ'],
    ['j', 'จ'], ['k', 'ค'], ['l', 'ล'], ['m', 'ม'], ['n', 'น'], ['p', 'ป'],
    ['q', 'ค'], ['r', 'ร'], ['s', 'ซ'], ['t', 'ท'], ['v', 'ว'], ['w', 'ว'],
    ['x', 'ซ'], ['y', 'ย'], ['z', 'ซ'],
  ];

  let rest = s;
  let onset = 'อ';
  for (const [pat, th] of onsets) {
    if (rest.startsWith(pat)) {
      onset = th;
      rest = rest.slice(pat.length);
      break;
    }
  }

  // Vowel nucleus
  const vowels: [string, string][] = [
    ['ai', 'ไ_'], ['ay', 'เ_ย์'], ['au', 'เ_า'], ['aw', 'อ'], ['ow', 'โ_'],
    ['oo', '_ู'], ['ee', '_ี'], ['ea', '_ี'], ['ie', '_ี'], ['ei', 'เ_'],
    ['oi', '_อย'], ['oy', '_อย'], ['ou', '_ู'], ['ue', '_ือ'], ['ui', '_ุย'],
    ['aa', '_า'], ['ya', '_ยา'], ['yo', 'โ_ย'], ['yu', '_ยู'],
    ['a', '_า'], ['e', 'เ_'], ['i', '_ิ'], ['o', 'โ_'], ['u', '_ุ'],
  ];

  let vowel = '_ะ';
  for (const [pat, th] of vowels) {
    if (rest.startsWith(pat)) {
      vowel = th;
      rest = rest.slice(pat.length);
      break;
    }
  }

  // Coda
  const codas: [string, string][] = [
    ['ng', 'ง'], ['nk', 'งก์'], ['nt', 'นต์'], ['nd', 'นด์'], ['st', 'สต์'],
    ['ch', 'ช'], ['sh', 'ช'], ['ck', 'ก'], ['ll', 'ล'], ['ss', 'ส'],
    ['n', 'น'], ['m', 'ม'], ['k', 'ก'], ['t', 'ต'], ['d', 'ด'], ['p', 'ป'],
    ['b', 'บ'], ['s', 'ส'], ['r', 'ร์'], ['l', 'ล'], ['f', 'ฟ'], ['v', 'ฟ'],
    ['g', 'ก'], ['h', ''], ['y', 'ย'], ['w', 'ว'], ['z', 'ซ'],
  ];

  let coda = '';
  for (const [pat, th] of codas) {
    if (rest.startsWith(pat)) {
      coda = th;
      break;
    }
  }

  if (vowel === 'อ') return onset + 'อ' + coda;
  if (vowel.includes('_')) {
    return vowel.replace('_', onset) + coda;
  }
  return onset + vowel + coda;
}

function romanizationToThai(rom: string): string {
  return rom
    .split(/\s+/)
    .map((word) =>
      word
        .split('-')
        .map((syl) => syllableToThai(syl))
        .filter(Boolean)
        .join('-')
    )
    .filter(Boolean)
    .join(' ');
}

/**
 * Simple syllable romanization -> Katakana for Japanese learners
 */
const KANA_MAP: Record<string, string> = {
  a: 'ア', i: 'イ', u: 'ウ', e: 'エ', o: 'オ',
  ka: 'カ', ki: 'キ', ku: 'ク', ke: 'ケ', ko: 'コ',
  sa: 'サ', shi: 'シ', si: 'シ', su: 'ス', se: 'セ', so: 'ソ',
  ta: 'タ', chi: 'チ', ti: 'ティ', tsu: 'ツ', tu: 'トゥ', te: 'テ', to: 'ト',
  na: 'ナ', ni: 'ニ', nu: 'ヌ', ne: 'ネ', no: 'ノ',
  ha: 'ハ', hi: 'ヒ', fu: 'フ', hu: 'フ', he: 'ヘ', ho: 'ホ',
  ma: 'マ', mi: 'ミ', mu: 'ム', me: 'メ', mo: 'モ',
  ya: 'ヤ', yu: 'ユ', yo: 'ヨ',
  ra: 'ラ', ri: 'リ', ru: 'ル', re: 'レ', ro: 'ロ',
  la: 'ラ', li: 'リ', lu: 'ル', le: 'レ', lo: 'ロ',
  wa: 'ワ', wi: 'ウィ', we: 'ウェ', wo: 'ウォ',
  ga: 'ガ', gi: 'ギ', gu: 'グ', ge: 'ゲ', go: 'ゴ',
  za: 'ザ', ji: 'ジ', zi: 'ジ', zu: 'ズ', ze: 'ゼ', zo: 'ゾ',
  da: 'ダ', di: 'ディ', du: 'ドゥ', de: 'デ', do: 'ド',
  ba: 'バ', bi: 'ビ', bu: 'ブ', be: 'ベ', bo: 'ボ',
  pa: 'パ', pi: 'ピ', pu: 'プ', pe: 'ペ', po: 'ポ',
  fa: 'ファ', fi: 'フィ', fe: 'フェ', fo: 'フォ',
  va: 'ヴァ', vi: 'ヴィ', ve: 'ヴェ', vo: 'ヴォ',
  cha: 'チャ', chu: 'チュ', cho: 'チョ',
  sha: 'シャ', shu: 'シュ', sho: 'ショ',
  ja: 'ジャ', ju: 'ジュ', jo: 'ジョ',
  n: 'ン', m: 'ム', s: 'ス', t: 'ト', k: 'ク', r: 'ル', l: 'ル',
};

function romanizationToKatakana(rom: string): string {
  const clean = rom
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return clean
    .split(/[\s-]+/)
    .map((syl) => {
      if (KANA_MAP[syl]) return KANA_MAP[syl];
      let out = '';
      let i = 0;
      while (i < syl.length) {
        const t3 = syl.slice(i, i + 3);
        const t2 = syl.slice(i, i + 2);
        const t1 = syl[i];
        if (KANA_MAP[t3]) {
          out += KANA_MAP[t3];
          i += 3;
        } else if (KANA_MAP[t2]) {
          out += KANA_MAP[t2];
          i += 2;
        } else if (KANA_MAP[t1]) {
          out += KANA_MAP[t1];
          i += 1;
        } else {
          i += 1;
        }
      }
      return out || syl;
    })
    .filter(Boolean)
    .join('・');
}

/**
 * Simple syllable romanization -> Hangul for Korean learners
 */
const HANGUL_MAP: Record<string, string> = {
  a: '아', i: '이', u: '우', e: '에', o: '오',
  ka: '카', ki: '키', ku: '쿠', ke: '케', ko: '코',
  ga: '가', gi: '기', gu: '구', ge: '게', go: '고',
  sa: '사', si: '시', shi: '시', su: '수', se: '세', so: '소',
  ta: '타', ti: '티', tu: '투', te: '테', to: '토',
  da: '다', di: '디', du: '두', de: '데', do: '도',
  na: '나', ni: '니', nu: '누', ne: '네', no: '노',
  ha: '하', hi: '히', hu: '후', he: '헤', ho: '호',
  ma: '마', mi: '미', mu: '무', me: '메', mo: '모',
  pa: '파', pi: '피', pu: '푸', pe: '페', po: '포',
  ba: '바', bi: '비', bu: '부', be: '베', bo: '보',
  ra: '라', ri: '리', ru: '루', re: '레', ro: '로',
  la: '라', li: '리', lu: '루', le: '레', lo: '로',
  wa: '와', wi: '위', we: '웨', wo: '워',
  ya: '야', yu: '유', yo: '요',
  ja: '자', ji: '지', ju: '주', je: '제', jo: '조',
  cha: '차', chi: '치', chu: '추', che: '체', cho: '초',
  fa: '파', fi: '피', fu: '푸', fe: '페', fo: '포',
  va: '바', vi: '비', ve: '베', vo: '보',
  n: '은', m: '음', s: '스', t: '트', k: '크', r: '르', l: '을',
};

function romanizationToHangul(rom: string): string {
  const clean = rom
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return clean
    .split(/[\s-]+/)
    .map((syl) => {
      if (HANGUL_MAP[syl]) return HANGUL_MAP[syl];
      let out = '';
      let i = 0;
      while (i < syl.length) {
        const t3 = syl.slice(i, i + 3);
        const t2 = syl.slice(i, i + 2);
        const t1 = syl[i];
        if (HANGUL_MAP[t3]) {
          out += HANGUL_MAP[t3];
          i += 3;
        } else if (HANGUL_MAP[t2]) {
          out += HANGUL_MAP[t2];
          i += 2;
        } else if (HANGUL_MAP[t1]) {
          out += HANGUL_MAP[t1];
          i += 1;
        } else {
          i += 1;
        }
      }
      return out || syl;
    })
    .filter(Boolean)
    .join(' ');
}

/**
 * Returns a localized pronunciation reading guide tailored to the learner's own language!
 * Example: Spanish "Hola" -> Thai learner sees "โอ-ล่า", Korean learner sees "올라", Japanese sees "オラ", English sees "o-la".
 */
export function getLocalizedReadingGuide(
  targetText: string,
  romanization: string | undefined,
  learnerLang: UILang,
  targetLangCode?: string
): { label: string; reading: string } | null {
  const key = targetText.trim().toLowerCase();
  const baseRom = (romanization || targetText).trim();

  // If learner is studying their own script & it's Thai/Korean/Japanese, still provide clear phonetic reading
  if (learnerLang === 'th') {
    if (targetLangCode === 'th') {
      return romanization ? { label: 'คำอ่าน', reading: romanization } : null;
    }
    const exact = THAI_EXACT_READINGS[key];
    if (exact) return { label: 'คำอ่านภาษาไทย', reading: exact };
    const converted = romanizationToThai(baseRom);
    if (converted) return { label: 'คำอ่านภาษาไทย', reading: converted };
  }

  if (learnerLang === 'ko') {
    if (targetLangCode === 'ko') {
      return romanization ? { label: '발음', reading: romanization } : null;
    }
    const exact = KOREAN_EXACT_READINGS[key];
    if (exact) return { label: '한국어 발음', reading: exact };
    const converted = romanizationToHangul(baseRom);
    if (converted) return { label: '한국어 발음', reading: converted };
  }

  if (learnerLang === 'ja') {
    if (targetLangCode === 'ja') {
      return romanization ? { label: '読み方', reading: romanization } : null;
    }
    const exact = JAPANESE_EXACT_READINGS[key];
    if (exact) return { label: 'カタカナ読み', reading: exact };
    const converted = romanizationToKatakana(baseRom);
    if (converted) return { label: 'カタカナ読み', reading: converted };
  }

  if (romanization) {
    const labelMap: Partial<Record<UILang, string>> = {
      en: 'Pronunciation',
      'zh-CN': '读音参考',
      fr: 'Prononciation',
      es: 'Pronunciación',
      de: 'Aussprache',
      vi: 'Cách đọc',
      id: 'Cara baca',
    };
    return { label: labelMap[learnerLang] || 'Pronunciation', reading: romanization };
  }

  return null;
}
