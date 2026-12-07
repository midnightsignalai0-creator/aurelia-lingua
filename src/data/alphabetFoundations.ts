import type { PhraseItem, TraceCharacterItem } from '../types';
import { getLanguageByCode } from './worldLanguages';

export interface AlphabetEntry {
  char: string;
  rom: string;
  /** Concise sound label shown in choices (e.g. 'a — "father"' / 'อะ (สระ a)') */
  soundEn: string;
  soundTh: string;
  /** True when the entry is a simple real word made from the learned letters (e.g. あい = love) */
  isWord?: boolean;
  exampleWord: string;
  exampleEn: string;
  exampleTh: string;
}

export interface LanguageAlphabetPack {
  unitTitleEn: string;
  unitTitleTh: string;
  unitCategoryEn: string;
  unitCategoryTh: string;
  unitDescEn: string;
  unitDescTh: string;
  hasTracing: boolean;
  set1TitleEn: string;
  set1TitleTh: string;
  set1SubEn: string;
  set1SubTh: string;
  set1: AlphabetEntry[];
  set2TitleEn: string;
  set2TitleTh: string;
  set2SubEn: string;
  set2SubTh: string;
  set2: AlphabetEntry[];
  set3TitleEn: string;
  set3TitleTh: string;
  set3SubEn: string;
  set3SubTh: string;
  set3: AlphabetEntry[];
  /** Optional bonus row introduced at the start of Unit 2 (e.g. Japanese た・ち・つ・て・と) */
  unit2RowTitleEn?: string;
  unit2RowTitleTh?: string;
  unit2Row?: AlphabetEntry[];
}

export function entriesToPhraseItems(
  langCode: string,
  prefix: string,
  entries: AlphabetEntry[]
): PhraseItem[] {
  return entries.map((e, i) => ({
    id: `${langCode}-alpha-${prefix}-${i}`,
    target: e.char,
    romanization: e.rom,
    tokens: [e.char],
    distractors: entries
      .filter((_, j) => j !== i)
      .slice(0, 3)
      .map((x) => x.char),
    meaningEn: e.soundEn,
    meaningTh: e.soundTh,
    tipEn: `${e.exampleWord} (${e.exampleEn})`,
    tipTh: `${e.exampleWord} (${e.exampleTh})`,
  }));
}

export function entriesToTraceChars(entries: AlphabetEntry[]): TraceCharacterItem[] {
  return entries
    .filter((e) => !e.isWord)
    .slice(0, 5)
    .map((e) => ({
      char: e.char,
      romanization: e.rom,
      soundHintEn: e.soundEn,
      soundHintTh: e.soundTh,
      exampleWord: e.exampleWord,
      exampleMeaningEn: e.exampleEn,
      exampleMeaningTh: e.exampleTh,
    }));
}

const ALPHABET_PACKS: Record<string, LanguageAlphabetPack> = {
  // === JAPANESE: STARTS RIGHT AT HIRAGANA あいうえお -> かきくけこ -> さしすせそ -> たちつてと! ===
  ja: {
    unitTitleEn: 'Hiragana — First Characters',
    unitTitleTh: 'อักษรฮิรางานะพื้นฐาน (Hiragana)',
    unitCategoryEn: 'Hiragana',
    unitCategoryTh: 'ฮิรางานะ',
    unitDescEn: 'Start gently with pure Hiragana sounds & tracing before sentences',
    unitDescTh: 'เริ่มจากศูนย์ด้วยตัวอักษรฮิรางานะ ทีละแถว พร้อมฝึกเขียนและผสมคำง่ายๆ',
    hasTracing: true,
    set1TitleEn: 'Hiragana 1: あ・い・う・え・お',
    set1TitleTh: 'ฮิรางานะ 1: あ・い・う・え・お',
    set1SubEn: '5 core vowels first, then read simple 2-letter words (あい, いえ)',
    set1SubTh: 'เริ่มจาก 5 สระพื้นฐาน แล้วลองอ่านคำง่าย 2 ตัวอักษร (รัก, บ้าน, บน)',
    set1: [
      { char: 'あ', rom: 'a', soundEn: 'a (as in father)', soundTh: 'เสียง "อะ" (a)', exampleWord: 'あめ', exampleEn: 'Rain', exampleTh: 'ฝน' },
      { char: 'い', rom: 'i', soundEn: 'i (as in machine)', soundTh: 'เสียง "อิ" (i)', exampleWord: 'いぬ', exampleEn: 'Dog', exampleTh: 'สุนัข' },
      { char: 'う', rom: 'u', soundEn: 'u (as in flute)', soundTh: 'เสียง "อุ" (u)', exampleWord: 'うみ', exampleEn: 'Sea', exampleTh: 'ทะเล' },
      { char: 'え', rom: 'e', soundEn: 'e (as in pet)', soundTh: 'เสียง "เอะ" (e)', exampleWord: 'えき', exampleEn: 'Station', exampleTh: 'สถานี' },
      { char: 'お', rom: 'o', soundEn: 'o (as in more)', soundTh: 'เสียง "โอะ" (o)', exampleWord: 'おちゃ', exampleEn: 'Tea', exampleTh: 'ชา' },
      { char: 'あい', rom: 'a-i', soundEn: 'Love (a + i)', soundTh: 'ความรัก (อะ-อิ)', isWord: true, exampleWord: 'あい', exampleEn: 'Love', exampleTh: 'ความรัก' },
      { char: 'いえ', rom: 'i-e', soundEn: 'House (i + e)', soundTh: 'บ้าน (อิ-เอะ)', isWord: true, exampleWord: 'いえ', exampleEn: 'House', exampleTh: 'บ้าน' },
      { char: 'うえ', rom: 'u-e', soundEn: 'Up / Above (u + e)', soundTh: 'ข้างบน (อุ-เอะ)', isWord: true, exampleWord: 'うえ', exampleEn: 'Up', exampleTh: 'ข้างบน' },
      { char: 'あお', rom: 'a-o', soundEn: 'Blue (a + o)', soundTh: 'สีฟ้า (อะ-โอะ)', isWord: true, exampleWord: 'あお', exampleEn: 'Blue', exampleTh: 'สีฟ้า' },
      { char: 'いい', rom: 'i-i', soundEn: 'Good (i + i)', soundTh: 'ดี (อิ-อิ)', isWord: true, exampleWord: 'いい', exampleEn: 'Good', exampleTh: 'ดี' },
    ],
    set2TitleEn: 'Hiragana 2: か・き・く・け・こ',
    set2TitleTh: 'ฮิรางานะ 2: か・き・く・け・こ',
    set2SubEn: 'K-row characters + easy real words (あか, えき, かお)',
    set2SubTh: 'วรรค K พร้อมอ่านคำจริงง่ายๆ (สีแดง, สถานี, ใบหน้า)',
    set2: [
      { char: 'か', rom: 'ka', soundEn: 'ka (k + a)', soundTh: 'เสียง "คะ / กะ" (ka)', exampleWord: 'かさ', exampleEn: 'Umbrella', exampleTh: 'ร่ม' },
      { char: 'き', rom: 'ki', soundEn: 'ki (k + i)', soundTh: 'เสียง "คิ / กิ" (ki)', exampleWord: 'き', exampleEn: 'Tree', exampleTh: 'ต้นไม้' },
      { char: 'く', rom: 'ku', soundEn: 'ku (k + u)', soundTh: 'เสียง "คุ / กุ" (ku)', exampleWord: 'くち', exampleEn: 'Mouth', exampleTh: 'ปาก' },
      { char: 'け', rom: 'ke', soundEn: 'ke (k + e)', soundTh: 'เสียง "เคะ / เกะ" (ke)', exampleWord: 'いけ', exampleEn: 'Pond', exampleTh: 'สระน้ำ' },
      { char: 'こ', rom: 'ko', soundEn: 'ko (k + o)', soundTh: 'เสียง "โคะ / โกะ" (ko)', exampleWord: 'ここ', exampleEn: 'Here', exampleTh: 'ที่นี่' },
      { char: 'あか', rom: 'a-ka', soundEn: 'Red (a + ka)', soundTh: 'สีแดง (อะ-คะ)', isWord: true, exampleWord: 'あか', exampleEn: 'Red', exampleTh: 'สีแดง' },
      { char: 'えき', rom: 'e-ki', soundEn: 'Station (e + ki)', soundTh: 'สถานี (เอะ-คิ)', isWord: true, exampleWord: 'えき', exampleEn: 'Station', exampleTh: 'สถานี' },
      { char: 'かお', rom: 'ka-o', soundEn: 'Face (ka + o)', soundTh: 'ใบหน้า (คะ-โอะ)', isWord: true, exampleWord: 'かお', exampleEn: 'Face', exampleTh: 'ใบหน้า' },
      { char: 'いけ', rom: 'i-ke', soundEn: 'Pond (i + ke)', soundTh: 'สระน้ำ (อิ-เคะ)', isWord: true, exampleWord: 'いけ', exampleEn: 'Pond', exampleTh: 'สระน้ำ' },
      { char: 'ここ', rom: 'ko-ko', soundEn: 'Here (ko + ko)', soundTh: 'ที่นี่ (โคะ-โคะ)', isWord: true, exampleWord: 'ここ', exampleEn: 'Here', exampleTh: 'ที่นี่' },
    ],
    set3TitleEn: 'Hiragana 3: さ・し・す・せ・そ',
    set3TitleTh: 'ฮิรางานะ 3: さ・し・す・せ・そ',
    set3SubEn: 'S-row characters + everyday words (すし, かさ, あさ, いす)',
    set3SubTh: 'วรรค S พร้อมคำศัพท์ที่ใช้ได้จริง (ซูชิ, ร่ม, ตอนเช้า, เก้าอี้)',
    set3: [
      { char: 'さ', rom: 'sa', soundEn: 'sa (s + a)', soundTh: 'เสียง "สะ / ซะ" (sa)', exampleWord: 'あさ', exampleEn: 'Morning', exampleTh: 'ตอนเช้า' },
      { char: 'し', rom: 'shi', soundEn: 'shi (as in sheep)', soundTh: 'เสียง "ชิ" (shi)', exampleWord: 'すし', exampleEn: 'Sushi', exampleTh: 'ซูชิ' },
      { char: 'す', rom: 'su', soundEn: 'su (s + u)', soundTh: 'เสียง "สุ / ซุ" (su)', exampleWord: 'いす', exampleEn: 'Chair', exampleTh: 'เก้าอี้' },
      { char: 'せ', rom: 'se', soundEn: 'se (s + e)', soundTh: 'เสียง "เสะ / เซะ" (se)', exampleWord: 'せかい', exampleEn: 'World', exampleTh: 'โลก' },
      { char: 'そ', rom: 'so', soundEn: 'so (s + o)', soundTh: 'เสียง "โสะ / โซะ" (so)', exampleWord: 'そこ', exampleEn: 'There', exampleTh: 'ตรงนั้น' },
      { char: 'すし', rom: 'su-shi', soundEn: 'Sushi (su + shi)', soundTh: 'ซูชิ (สุ-ชิ)', isWord: true, exampleWord: 'すし', exampleEn: 'Sushi', exampleTh: 'ซูชิ' },
      { char: 'かさ', rom: 'ka-sa', soundEn: 'Umbrella (ka + sa)', soundTh: 'ร่ม (คะ-สะ)', isWord: true, exampleWord: 'かさ', exampleEn: 'Umbrella', exampleTh: 'ร่ม' },
      { char: 'あさ', rom: 'a-sa', soundEn: 'Morning (a + sa)', soundTh: 'ตอนเช้า (อะ-สะ)', isWord: true, exampleWord: 'あさ', exampleEn: 'Morning', exampleTh: 'ตอนเช้า' },
      { char: 'いす', rom: 'i-su', soundEn: 'Chair (i + su)', soundTh: 'เก้าอี้ (อิ-สุ)', isWord: true, exampleWord: 'いす', exampleEn: 'Chair', exampleTh: 'เก้าอี้' },
      { char: 'そこ', rom: 'so-ko', soundEn: 'There (so + ko)', soundTh: 'ตรงนั้น (โสะ-โคะ)', isWord: true, exampleWord: 'そこ', exampleEn: 'There', exampleTh: 'ตรงนั้น' },
    ],
    unit2RowTitleEn: 'Hiragana 4: た・ち・つ・て・と',
    unit2RowTitleTh: 'ฮิรางานะ 4: た・ち・つ・て・と',
    unit2Row: [
      { char: 'た', rom: 'ta', soundEn: 'ta (t + a)', soundTh: 'เสียง "ทะ / ตะ" (ta)', exampleWord: 'うた', exampleEn: 'Song', exampleTh: 'เพลง' },
      { char: 'ち', rom: 'chi', soundEn: 'chi (as in cheese)', soundTh: 'เสียง "จิ / ชิ" (chi)', exampleWord: 'くち', exampleEn: 'Mouth', exampleTh: 'ปาก' },
      { char: 'つ', rom: 'tsu', soundEn: 'tsu (as in cats)', soundTh: 'เสียง "สึ" (tsu)', exampleWord: 'くつ', exampleEn: 'Shoes', exampleTh: 'รองเท้า' },
      { char: 'て', rom: 'te', soundEn: 'te (t + e)', soundTh: 'เสียง "เทะ / เตะ" (te)', exampleWord: 'て', exampleEn: 'Hand', exampleTh: 'มือ' },
      { char: 'と', rom: 'to', soundEn: 'to (t + o)', soundTh: 'เสียง "โทะ / โตะ" (to)', exampleWord: 'そと', exampleEn: 'Outside', exampleTh: 'ข้างนอก' },
      { char: 'うた', rom: 'u-ta', soundEn: 'Song (u + ta)', soundTh: 'เพลง (อุ-ทะ)', isWord: true, exampleWord: 'うた', exampleEn: 'Song', exampleTh: 'เพลง' },
      { char: 'くつ', rom: 'ku-tsu', soundEn: 'Shoes (ku + tsu)', soundTh: 'รองเท้า (คุ-สึ)', isWord: true, exampleWord: 'くつ', exampleEn: 'Shoes', exampleTh: 'รองเท้า' },
      { char: 'くち', rom: 'ku-chi', soundEn: 'Mouth (ku + chi)', soundTh: 'ปาก (คุ-จิ)', isWord: true, exampleWord: 'くち', exampleEn: 'Mouth', exampleTh: 'ปาก' },
    ],
  },

  // === KOREAN: STARTS WITH HANGUL VOWELS & CONSONANTS ===
  ko: {
    unitTitleEn: 'Hangul — First Characters',
    unitTitleTh: 'อักษรฮันกึลพื้นฐาน (Hangul)',
    unitCategoryEn: 'Hangul',
    unitCategoryTh: 'ฮันกึล',
    unitDescEn: 'Master core Hangul vowels & syllables step by step before phrases',
    unitDescTh: 'เริ่มจากสระและพยัญชนะฮันกึลพื้นฐาน พร้อมฝึกเขียนและอ่านคำง่ายๆ',
    hasTracing: true,
    set1TitleEn: 'Hangul 1: 아・어・오・우・이',
    set1TitleTh: 'ฮันกึล 1: สระพื้นฐาน (아・어・오・우・이)',
    set1SubEn: '5 essential vowel syllables + easy words (아이, 오이, 우유)',
    set1SubTh: '5 สระหลัก พร้อมอ่านคำจริง (เด็ก, แตงกวา, นม)',
    set1: [
      { char: '아', rom: 'a', soundEn: 'a (as in father)', soundTh: 'เสียง "อา" (a)', exampleWord: '아이', exampleEn: 'Child', exampleTh: 'เด็ก' },
      { char: '어', rom: 'eo', soundEn: 'eo (as in cup)', soundTh: 'เสียง "ออ" (eo)', exampleWord: '어디', exampleEn: 'Where', exampleTh: 'ที่ไหน' },
      { char: '오', rom: 'o', soundEn: 'o (as in more)', soundTh: 'เสียง "โอ" (o)', exampleWord: '오이', exampleEn: 'Cucumber', exampleTh: 'แตงกวา' },
      { char: '우', rom: 'u', soundEn: 'u (as in moon)', soundTh: 'เสียง "อู" (u)', exampleWord: '우유', exampleEn: 'Milk', exampleTh: 'นม' },
      { char: '이', rom: 'i', soundEn: 'i (as in tree)', soundTh: 'เสียง "อี" (i)', exampleWord: '이름', exampleEn: 'Name', exampleTh: 'ชื่อ' },
      { char: '으', rom: 'eu', soundEn: 'eu (unrounded u)', soundTh: 'เสียง "อือ" (eu)', exampleWord: '음악', exampleEn: 'Music', exampleTh: 'ดนตรี' },
      { char: '아이', rom: 'a-i', soundEn: 'Child (a + i)', soundTh: 'เด็ก (อา-อี)', isWord: true, exampleWord: '아이', exampleEn: 'Child', exampleTh: 'เด็ก' },
      { char: '오이', rom: 'o-i', soundEn: 'Cucumber (o + i)', soundTh: 'แตงกวา (โอ-อี)', isWord: true, exampleWord: '오이', exampleEn: 'Cucumber', exampleTh: 'แตงกวา' },
      { char: '우유', rom: 'u-yu', soundEn: 'Milk (u + yu)', soundTh: 'นม (อู-ยู)', isWord: true, exampleWord: '우유', exampleEn: 'Milk', exampleTh: 'นม' },
    ],
    set2TitleEn: 'Hangul 2: 가・나・다・라・마',
    set2TitleTh: 'ฮันกึล 2: พยัญชนะชุด 1 (가・나・다・라・마)',
    set2SubEn: 'Core consonants g, n, d, r, m + words (나라, 나무, 다리)',
    set2SubTh: 'เสียง ค/ก, น, ท/ด, ร, ม พร้อมคำง่าย (ประเทศ, ต้นไม้, สะพาน)',
    set2: [
      { char: '가', rom: 'ga', soundEn: 'ga (g/k + a)', soundTh: 'เสียง "คา / กา" (ga)', exampleWord: '가방', exampleEn: 'Bag', exampleTh: 'กระเป๋า' },
      { char: '나', rom: 'na', soundEn: 'na (n + a)', soundTh: 'เสียง "นา" (na)', exampleWord: '나라', exampleEn: 'Country', exampleTh: 'ประเทศ' },
      { char: '다', rom: 'da', soundEn: 'da (d/t + a)', soundTh: 'เสียง "ทา / ดา" (da)', exampleWord: '다리', exampleEn: 'Bridge', exampleTh: 'สะพาน' },
      { char: '라', rom: 'ra', soundEn: 'ra (r/l + a)', soundTh: 'เสียง "รา / ลา" (ra)', exampleWord: '라면', exampleEn: 'Ramen', exampleTh: 'รามยอน' },
      { char: '마', rom: 'ma', soundEn: 'ma (m + a)', soundTh: 'เสียง "มา" (ma)', exampleWord: '마음', exampleEn: 'Heart', exampleTh: 'หัวใจ' },
      { char: '나라', rom: 'na-ra', soundEn: 'Country', soundTh: 'ประเทศ (นา-รา)', isWord: true, exampleWord: '나라', exampleEn: 'Country', exampleTh: 'ประเทศ' },
      { char: '나무', rom: 'na-mu', soundEn: 'Tree', soundTh: 'ต้นไม้ (นา-มู)', isWord: true, exampleWord: '나무', exampleEn: 'Tree', exampleTh: 'ต้นไม้' },
      { char: '다리', rom: 'da-ri', soundEn: 'Bridge / Leg', soundTh: 'สะพาน / ขา (ทา-รี)', isWord: true, exampleWord: '다리', exampleEn: 'Bridge', exampleTh: 'สะพาน' },
    ],
    set3TitleEn: 'Hangul 3: 바・사・자・하',
    set3TitleTh: 'ฮันกึล 3: พยัญชนะชุด 2 (바・사・자・하)',
    set3SubEn: 'b, s, j, h syllables + words (바다, 사자, 하나, 모자)',
    set3SubTh: 'เสียง พ/บ, ซ/ส, ช/จ, ฮ พร้อมคำง่าย (ทะเล, สิงโต, หนึ่ง)',
    set3: [
      { char: '바', rom: 'ba', soundEn: 'ba (b/p + a)', soundTh: 'เสียง "พา / บา" (ba)', exampleWord: '바다', exampleEn: 'Sea', exampleTh: 'ทะเล' },
      { char: '사', rom: 'sa', soundEn: 'sa (s + a)', soundTh: 'เสียง "ซา / สา" (sa)', exampleWord: '사자', exampleEn: 'Lion', exampleTh: 'สิงโต' },
      { char: '자', rom: 'ja', soundEn: 'ja (j/ch + a)', soundTh: 'เสียง "ชา / จา" (ja)', exampleWord: '모자', exampleEn: 'Hat', exampleTh: 'หมวก' },
      { char: '하', rom: 'ha', soundEn: 'ha (h + a)', soundTh: 'เสียง "ฮา" (ha)', exampleWord: '하나', exampleEn: 'One', exampleTh: 'หนึ่ง' },
      { char: '바다', rom: 'ba-da', soundEn: 'Sea / Ocean', soundTh: 'ทะเล (พา-ดา)', isWord: true, exampleWord: '바다', exampleEn: 'Sea', exampleTh: 'ทะเล' },
      { char: '사자', rom: 'sa-ja', soundEn: 'Lion', soundTh: 'สิงโต (ซา-จา)', isWord: true, exampleWord: '사자', exampleEn: 'Lion', exampleTh: 'สิงโต' },
      { char: '하나', rom: 'ha-na', soundEn: 'One', soundTh: 'หนึ่ง (ฮา-นา)', isWord: true, exampleWord: '하나', exampleEn: 'One', exampleTh: 'หนึ่ง' },
      { char: '모자', rom: 'mo-ja', soundEn: 'Hat', soundTh: 'หมวก (โม-จา)', isWord: true, exampleWord: '모자', exampleEn: 'Hat', exampleTh: 'หมวก' },
    ],
  },

  // === MANDARIN CHINESE: STARTS WITH 1–4 STROKE PICTOGRAPH HANZI & PINYIN ===
  zh: {
    unitTitleEn: 'Hanzi — Simplest Characters (1–4 Strokes)',
    unitTitleTh: 'อักษรจีนพื้นฐาน 1–4 ขีด (Hanzi & Pinyin)',
    unitCategoryEn: 'Hanzi Basics',
    unitCategoryTh: 'อักษรจีนพื้นฐาน',
    unitDescEn: 'Start with the easiest 1–4 stroke characters before full words & sentences',
    unitDescTh: 'เริ่มจากตัวอักษรจีนที่ง่ายที่สุด 1–4 ขีด พร้อมพินอินและฝึกเขียนก่อนเรียนประโยค',
    hasTracing: true,
    set1TitleEn: 'Hanzi 1: 一・二・三・人・大',
    set1TitleTh: 'อักษรจีน 1: ตัวเลขและคน (一・二・三・人・大)',
    set1SubEn: 'Ultra-easy 1–3 stroke characters with Pinyin tones',
    set1SubTh: 'อักษรง่ายมาก 1–3 ขีด (หนึ่ง, สอง, สาม, คน, ใหญ่, เล็ก)',
    set1: [
      { char: '一', rom: 'yī', soundEn: 'yī — One (1 stroke)', soundTh: 'อี — หนึ่ง (1 ขีด)', exampleWord: '一人', exampleEn: 'One person', exampleTh: 'หนึ่งคน' },
      { char: '二', rom: 'èr', soundEn: 'èr — Two (2 strokes)', soundTh: 'เอ้อร์ — สอง (2 ขีด)', exampleWord: '二月', exampleEn: 'February', exampleTh: 'กุมภาพันธ์' },
      { char: '三', rom: 'sān', soundEn: 'sān — Three (3 strokes)', soundTh: 'ซาน — สาม (3 ขีด)', exampleWord: '三天', exampleEn: 'Three days', exampleTh: 'สามวัน' },
      { char: '人', rom: 'rén', soundEn: 'rén — Person', soundTh: 'เหริน — คน', exampleWord: '大人', exampleEn: 'Adult', exampleTh: 'ผู้ใหญ่' },
      { char: '大', rom: 'dà', soundEn: 'dà — Big', soundTh: 'ต้า — ใหญ่', exampleWord: '大山', exampleEn: 'Big mountain', exampleTh: 'ภูเขาใหญ่' },
      { char: '小', rom: 'xiǎo', soundEn: 'xiǎo — Small', soundTh: 'เสี่ยว — เล็ก', exampleWord: '小人', exampleEn: 'Small figure', exampleTh: 'ตัวเล็ก' },
      { char: '十', rom: 'shí', soundEn: 'shí — Ten', soundTh: 'สือ — สิบ', exampleWord: '十月', exampleEn: 'October', exampleTh: 'ตุลาคม' },
      { char: '八', rom: 'bā', soundEn: 'bā — Eight', soundTh: 'ปา — แปด', exampleWord: '八月', exampleEn: 'August', exampleTh: 'สิงหาคม' },
    ],
    set2TitleEn: 'Hanzi 2: 口・日・月・山・水',
    set2TitleTh: 'อักษรจีน 2: ภาพธรรมชาติ (口・日・月・山・水)',
    set2SubEn: 'Classic picture characters: mouth, sun, moon, mountain, water, fire',
    set2SubTh: 'อักษรภาพจำง่าย: ปาก, อาทิตย์, จันทร์, ภูเขา, น้ำ, ไฟ',
    set2: [
      { char: '口', rom: 'kǒu', soundEn: 'kǒu — Mouth', soundTh: 'โข่ว — ปาก', exampleWord: '人口', exampleEn: 'Population', exampleTh: 'ประชากร' },
      { char: '日', rom: 'rì', soundEn: 'rì — Sun / Day', soundTh: 'รื่อ — อาทิตย์ / วัน', exampleWord: '日月', exampleEn: 'Sun & moon', exampleTh: 'อาทิตย์และจันทร์' },
      { char: '月', rom: 'yuè', soundEn: 'yuè — Moon / Month', soundTh: 'เยว่ — ดวงจันทร์ / เดือน', exampleWord: '一月', exampleEn: 'January', exampleTh: 'มกราคม' },
      { char: '山', rom: 'shān', soundEn: 'shān — Mountain', soundTh: 'ซาน — ภูเขา', exampleWord: '火山', exampleEn: 'Volcano', exampleTh: 'ภูเขาไฟ' },
      { char: '水', rom: 'shuǐ', soundEn: 'shuǐ — Water', soundTh: 'สุ่ย — น้ำ', exampleWord: '热水', exampleEn: 'Hot water', exampleTh: 'น้ำร้อน' },
      { char: '火', rom: 'huǒ', soundEn: 'huǒ — Fire', soundTh: 'หั่ว — ไฟ', exampleWord: '火山', exampleEn: 'Volcano', exampleTh: 'ภูเขาไฟ' },
      { char: '木', rom: 'mù', soundEn: 'mù — Tree / Wood', soundTh: 'มู่ — ต้นไม้ / ไม้', exampleWord: '木头', exampleEn: 'Wood', exampleTh: 'ท่อนไม้' },
      { char: '中', rom: 'zhōng', soundEn: 'zhōng — Center / China', soundTh: 'จง — ตรงกลาง', exampleWord: '中文', exampleEn: 'Chinese', exampleTh: 'ภาษาจีน' },
    ],
    set3TitleEn: 'Hanzi 3: First Combined Words',
    set3TitleTh: 'อักษรจีน 3: ผสมคำง่าย 2 ตัว',
    set3SubEn: 'Combine characters you just learned (大人, 火山, 你, 好, 我)',
    set3SubTh: 'นำอักษรที่เพิ่งเรียนมาอ่านเป็นคำจริง (ผู้ใหญ่, ภูเขาไฟ, คุณ, ดี)',
    set3: [
      { char: '你', rom: 'nǐ', soundEn: 'nǐ — You', soundTh: 'หนี่ — คุณ', exampleWord: '你好', exampleEn: 'Hello', exampleTh: 'สวัสดี' },
      { char: '好', rom: 'hǎo', soundEn: 'hǎo — Good', soundTh: 'ห่าว — ดี', exampleWord: '好人', exampleEn: 'Good person', exampleTh: 'คนดี' },
      { char: '我', rom: 'wǒ', soundEn: 'wǒ — I / Me', soundTh: 'หว่อ — ฉัน', exampleWord: '我们', exampleEn: 'We', exampleTh: 'พวกเรา' },
      { char: '不', rom: 'bù', soundEn: 'bù — No / Not', soundTh: 'ปู้ — ไม่', exampleWord: '不好', exampleEn: 'Not good', exampleTh: 'ไม่ดี' },
      { char: '大人', rom: 'dà rén', soundEn: 'Adult (big + person)', soundTh: 'ผู้ใหญ่ (ใหญ่+คน)', isWord: true, exampleWord: '大人', exampleEn: 'Adult', exampleTh: 'ผู้ใหญ่' },
      { char: '火山', rom: 'huǒ shān', soundEn: 'Volcano (fire + mountain)', soundTh: 'ภูเขาไฟ (ไฟ+เขา)', isWord: true, exampleWord: '火山', exampleEn: 'Volcano', exampleTh: 'ภูเขาไฟ' },
      { char: '山水', rom: 'shān shuǐ', soundEn: 'Scenery (mountain + water)', soundTh: 'ทิวทัศน์ (เขา+น้ำ)', isWord: true, exampleWord: '山水', exampleEn: 'Scenery', exampleTh: 'ทิวทัศน์' },
      { char: '你好', rom: 'nǐ hǎo', soundEn: 'Hello (you + good)', soundTh: 'สวัสดี (หนี-ห่าว)', isWord: true, exampleWord: '你好', exampleEn: 'Hello', exampleTh: 'สวัสดี' },
    ],
  },

  // === THAI: CORE CONSONANTS & EASY SYLLABLES ===
  th: {
    unitTitleEn: 'Thai Script — Core Consonants',
    unitTitleTh: 'พยัญชนะและสระไทยพื้นฐาน',
    unitCategoryEn: 'Thai Script',
    unitCategoryTh: 'อักษรไทย',
    unitDescEn: 'Learn essential Thai consonants & simple 1-syllable words first',
    unitDescTh: 'เริ่มจากพยัญชนะหลักและประสมคำง่าย 1 พยางค์ก่อนเข้าสู่ประโยค',
    hasTracing: true,
    set1TitleEn: 'Thai 1: ก・จ・ด・ต・บ・ป・อ',
    set1TitleTh: 'อักษรไทย 1: อักษรกลาง (ก・จ・ด・ต・บ)',
    set1SubEn: 'Middle-class consonants — the easiest Thai building blocks',
    set1SubTh: 'อักษรกลางพื้นฐานที่อ่านผันเสียงง่ายที่สุด',
    set1: [
      { char: 'ก', rom: 'ko (g/k)', soundEn: 'k/g — ko kai', soundTh: 'ก ไก่ (เสียง กอ)', exampleWord: 'กา', exampleEn: 'Crow / Kettle', exampleTh: 'กา' },
      { char: 'จ', rom: 'cho (j)', soundEn: 'j — cho chan', soundTh: 'จ จาน (เสียง จอ)', exampleWord: 'จาน', exampleEn: 'Plate', exampleTh: 'จาน' },
      { char: 'ด', rom: 'do (d)', soundEn: 'd — do dek', soundTh: 'ด เด็ก (เสียง ดอ)', exampleWord: 'ดี', exampleEn: 'Good', exampleTh: 'ดี' },
      { char: 'ต', rom: 'to (t)', soundEn: 't — to tao', soundTh: 'ต เต่า (เสียง ตอ)', exampleWord: 'ตา', exampleEn: 'Eye', exampleTh: 'ตา' },
      { char: 'บ', rom: 'bo (b)', soundEn: 'b — bo baimai', soundTh: 'บ ใบไม้ (เสียง บอ)', exampleWord: 'บ้าน', exampleEn: 'House', exampleTh: 'บ้าน' },
      { char: 'ป', rom: 'po (p)', soundEn: 'p — po pla', soundTh: 'ป ปลา (เสียง ปอ)', exampleWord: 'ปี', exampleEn: 'Year', exampleTh: 'ปี' },
      { char: 'อ', rom: 'o (vowel)', soundEn: 'silent/o — o ang', soundTh: 'อ อ่าง (เสียง ออ)', exampleWord: 'อา', exampleEn: 'Uncle/Aunt', exampleTh: 'อา' },
      { char: 'ดี', rom: 'dee', soundEn: 'Good (d + ee)', soundTh: 'ดี (คำประสมง่าย)', isWord: true, exampleWord: 'ดี', exampleEn: 'Good', exampleTh: 'ดี' },
    ],
    set2TitleEn: 'Thai 2: ข・น・ม・ส・ง',
    set2TitleTh: 'อักษรไทย 2: พยัญชนะใช้บ่อย (ข・น・ม・ส・ง)',
    set2SubEn: 'High-frequency consonants used in hello, thank you & water',
    set2SubTh: 'พยัญชนะที่ใช้บ่อยในคำว่า สวัสดี ขอบคุณ น้ำ มา',
    set2: [
      { char: 'ข', rom: 'kho (kh)', soundEn: 'kh — kho khai', soundTh: 'ข ไข่ (เสียง ขอ)', exampleWord: 'ขา', exampleEn: 'Leg', exampleTh: 'ขา' },
      { char: 'น', rom: 'no (n)', soundEn: 'n — no nu', soundTh: 'น หนู (เสียง นอ)', exampleWord: 'น้ำ', exampleEn: 'Water', exampleTh: 'น้ำ' },
      { char: 'ม', rom: 'mo (m)', soundEn: 'm — mo ma', soundTh: 'ม ม้า (เสียง มอ)', exampleWord: 'มา', exampleEn: 'Come', exampleTh: 'มา' },
      { char: 'ส', rom: 'so (s)', soundEn: 's — so suea', soundTh: 'ส เสือ (เสียง สอ)', exampleWord: 'สี', exampleEn: 'Color', exampleTh: 'สี' },
      { char: 'ง', rom: 'ngo (ng)', soundEn: 'ng — ngo ngu', soundTh: 'ง งู (เสียง งอ)', exampleWord: 'งู', exampleEn: 'Snake', exampleTh: 'งู' },
      { char: 'ค', rom: 'kho (kh)', soundEn: 'kh — kho khwai', soundTh: 'ค ควาย (เสียง คอ)', exampleWord: 'คน', exampleEn: 'Person', exampleTh: 'คน' },
      { char: 'มา', rom: 'maa', soundEn: 'Come (m + aa)', soundTh: 'มา', isWord: true, exampleWord: 'มา', exampleEn: 'Come', exampleTh: 'มา' },
      { char: 'มี', rom: 'mee', soundEn: 'Have (m + ee)', soundTh: 'มี', isWord: true, exampleWord: 'มี', exampleEn: 'Have', exampleTh: 'มี' },
    ],
    set3TitleEn: 'Thai 3: First 1-Syllable Words',
    set3TitleTh: 'อักษรไทย 3: ประสมคำง่าย 1 พยางค์',
    set3SubEn: 'Read simple real words made from your new letters',
    set3SubTh: 'อ่านคำสั้นๆ ที่ใช้ได้จริง (ตา, กา, ดี, มา, มี, สี, น้ำ, ไป)',
    set3: [
      { char: 'ตา', rom: 'taa', soundEn: 'Eye', soundTh: 'ตา', isWord: true, exampleWord: 'ตา', exampleEn: 'Eye', exampleTh: 'ตา' },
      { char: 'กา', rom: 'kaa', soundEn: 'Kettle / Crow', soundTh: 'กา', isWord: true, exampleWord: 'กา', exampleEn: 'Kettle', exampleTh: 'กา' },
      { char: 'สี', rom: 'see', soundEn: 'Color', soundTh: 'สี', isWord: true, exampleWord: 'สี', exampleEn: 'Color', exampleTh: 'สี' },
      { char: 'ปี', rom: 'pee', soundEn: 'Year', soundTh: 'ปี', isWord: true, exampleWord: 'ปี', exampleEn: 'Year', exampleTh: 'ปี' },
      { char: 'น้ำ', rom: 'nam', soundEn: 'Water', soundTh: 'น้ำ', isWord: true, exampleWord: 'น้ำ', exampleEn: 'Water', exampleTh: 'น้ำ' },
      { char: 'ไป', rom: 'pai', soundEn: 'Go', soundTh: 'ไป', isWord: true, exampleWord: 'ไป', exampleEn: 'Go', exampleTh: 'ไป' },
      { char: 'ใช่', rom: 'chai', soundEn: 'Yes', soundTh: 'ใช่', isWord: true, exampleWord: 'ใช่', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'ไม่', rom: 'mai', soundEn: 'No / Not', soundTh: 'ไม่', isWord: true, exampleWord: 'ไม่', exampleEn: 'No', exampleTh: 'ไม่' },
    ],
  },

  // === RUSSIAN / CYRILLIC ===
  ru: {
    unitTitleEn: 'Cyrillic — First Letters',
    unitTitleTh: 'อักษรซีริลลิกพื้นฐาน (Cyrillic)',
    unitCategoryEn: 'Cyrillic',
    unitCategoryTh: 'ซีริลลิก',
    unitDescEn: 'Recognize Russian Cyrillic sounds & trace key letters first',
    unitDescTh: 'เริ่มจำเสียงและเขียนอักษรซีริลลิกพื้นฐานก่อนเรียนคำศัพท์',
    hasTracing: true,
    set1TitleEn: 'Cyrillic 1: А・О・Е・У・М・Т',
    set1TitleTh: 'ซีริลลิก 1: อักษรจำง่าย (А・О・Е・У・М)',
    set1SubEn: 'Vowels & friendly letters that sound familiar',
    set1SubTh: 'สระพื้นฐานและพยัญชนะที่จำง่ายที่สุด',
    set1: [
      { char: 'А', rom: 'a', soundEn: 'a (as in father)', soundTh: 'เสียง "อา" (a)', exampleWord: 'мама', exampleEn: 'Mom', exampleTh: 'แม่' },
      { char: 'О', rom: 'o', soundEn: 'o (as in more)', soundTh: 'เสียง "โอ" (o)', exampleWord: 'дом', exampleEn: 'House', exampleTh: 'บ้าน' },
      { char: 'Е', rom: 'ye', soundEn: 'ye (as in yes)', soundTh: 'เสียง "เย" (ye)', exampleWord: 'нет', exampleEn: 'No', exampleTh: 'ไม่' },
      { char: 'У', rom: 'u', soundEn: 'u (as in moon)', soundTh: 'เสียง "อู" (u)', exampleWord: 'утро', exampleEn: 'Morning', exampleTh: 'เช้า' },
      { char: 'М', rom: 'm', soundEn: 'm (as in mom)', soundTh: 'เสียง "ม" (m)', exampleWord: 'мир', exampleEn: 'Peace', exampleTh: 'สันติภาพ' },
      { char: 'Т', rom: 't', soundEn: 't (as in top)', soundTh: 'เสียง "ต / ท" (t)', exampleWord: 'кот', exampleEn: 'Cat', exampleTh: 'แมว' },
      { char: 'мама', rom: 'ma-ma', soundEn: 'Mom', soundTh: 'แม่ (มา-มา)', isWord: true, exampleWord: 'мама', exampleEn: 'Mom', exampleTh: 'แม่' },
      { char: 'кот', rom: 'kot', soundEn: 'Cat', soundTh: 'แมว (คอต)', isWord: true, exampleWord: 'кот', exampleEn: 'Cat', exampleTh: 'แมว' },
    ],
    set2TitleEn: 'Cyrillic 2: Д・П・С・Н・Р',
    set2TitleTh: 'ซีริลลิก 2: อักษรสำคัญ (Д・П・С・Н・Р)',
    set2SubEn: 'Distinctive Cyrillic letters (watch out for С = s, Р = r!)',
    set2SubTh: 'อักษรที่หน้าตาต่างจากภาษาอังกฤษ (С=ส, Р=ร, Н=น)',
    set2: [
      { char: 'Д', rom: 'd', soundEn: 'd (as in day)', soundTh: 'เสียง "ด" (d)', exampleWord: 'да', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'П', rom: 'p', soundEn: 'p (looks like Pi)', soundTh: 'เสียง "ป" (p)', exampleWord: 'папа', exampleEn: 'Dad', exampleTh: 'พ่อ' },
      { char: 'С', rom: 's', soundEn: 's (looks like C)', soundTh: 'เสียง "ส / ซ" (s)', exampleWord: 'сок', exampleEn: 'Juice', exampleTh: 'น้ำผลไม้' },
      { char: 'Н', rom: 'n', soundEn: 'n (looks like H)', soundTh: 'เสียง "น" (n)', exampleWord: 'нет', exampleEn: 'No', exampleTh: 'ไม่' },
      { char: 'Р', rom: 'r', soundEn: 'r (looks like P)', soundTh: 'เสียง "ร" (r)', exampleWord: 'река', exampleEn: 'River', exampleTh: 'แม่น้ำ' },
      { char: 'И', rom: 'i', soundEn: 'i (as in see)', soundTh: 'เสียง "อี" (i)', exampleWord: 'мир', exampleEn: 'World', exampleTh: 'โลก' },
    ],
    set3TitleEn: 'Cyrillic 3: First Easy Words',
    set3TitleTh: 'ซีริลลิก 3: อ่านคำสั้นง่ายๆ',
    set3SubEn: 'Read short real words (да, нет, дом, мир, вода)',
    set3SubTh: 'อ่านคำจริง 1–2 พยางค์ (ใช่, ไม่, บ้าน, น้ำ, น้ำผลไม้)',
    set3: [
      { char: 'да', rom: 'da', soundEn: 'Yes', soundTh: 'ใช่ (ดา)', isWord: true, exampleWord: 'да', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'нет', rom: 'nyet', soundEn: 'No', soundTh: 'ไม่ (เนียต)', isWord: true, exampleWord: 'нет', exampleEn: 'No', exampleTh: 'ไม่' },
      { char: 'дом', rom: 'dom', soundEn: 'House', soundTh: 'บ้าน (ดอม)', isWord: true, exampleWord: 'дом', exampleEn: 'House', exampleTh: 'บ้าน' },
      { char: 'сок', rom: 'sok', soundEn: 'Juice', soundTh: 'น้ำผลไม้ (ซอค)', isWord: true, exampleWord: 'сок', exampleEn: 'Juice', exampleTh: 'น้ำผลไม้' },
      { char: 'мир', rom: 'mir', soundEn: 'World / Peace', soundTh: 'โลก / สันติ (มีร์)', isWord: true, exampleWord: 'мир', exampleEn: 'World', exampleTh: 'โลก' },
      { char: 'вода', rom: 'vo-da', soundEn: 'Water', soundTh: 'น้ำ (โว-ดา)', isWord: true, exampleWord: 'вода', exampleEn: 'Water', exampleTh: 'น้ำ' },
    ],
  },

  // === ARABIC ===
  ar: {
    unitTitleEn: 'Arabic — First Letters',
    unitTitleTh: 'อักษรอาหรับพื้นฐาน (Arabic Script)',
    unitCategoryEn: 'Arabic Script',
    unitCategoryTh: 'อักษรอาหรับ',
    unitDescEn: 'Learn core Arabic letters & sounds (right-to-left) before sentences',
    unitDescTh: 'เริ่มรู้จักเสียงและฝึกเขียนตัวอักษรอาหรับพื้นฐานก่อนเรียนประโยค',
    hasTracing: true,
    set1TitleEn: 'Arabic 1: ا・ب・ت・د・ر',
    set1TitleTh: 'อาหรับ 1: อักษรชุดแรก (ا・ب・ت・د・ر)',
    set1SubEn: 'First 5 easy Arabic letters with dot patterns',
    set1SubTh: '5 ตัวอักษรแรกที่จำง่ายจากตำแหน่งจุด',
    set1: [
      { char: 'ا', rom: 'alif (a)', soundEn: 'alif — long "a"', soundTh: 'อลิฟ — เสียง "อา"', exampleWord: 'أب', exampleEn: 'Father', exampleTh: 'พ่อ' },
      { char: 'ب', rom: 'ba (b)', soundEn: 'ba — "b" (1 dot below)', soundTh: 'บา — เสียง "บ" (1 จุดล่าง)', exampleWord: 'باب', exampleEn: 'Door', exampleTh: 'ประตู' },
      { char: 'ت', rom: 'ta (t)', soundEn: 'ta — "t" (2 dots above)', soundTh: 'ตา — เสียง "ต" (2 จุดบน)', exampleWord: 'تمر', exampleEn: 'Dates', exampleTh: 'อินทผลัม' },
      { char: 'د', rom: 'dal (d)', soundEn: 'dal — "d"', soundTh: 'ดาล — เสียง "ด"', exampleWord: 'دار', exampleEn: 'Home', exampleTh: 'บ้าน' },
      { char: 'ر', rom: 'ra (r)', soundEn: 'ra — rolled "r"', soundTh: 'รอ — เสียง "ร"', exampleWord: 'راس', exampleEn: 'Head', exampleTh: 'ศีรษะ' },
      { char: 'باب', rom: 'baab', soundEn: 'Door', soundTh: 'ประตู (บาบ)', isWord: true, exampleWord: 'باب', exampleEn: 'Door', exampleTh: 'ประตู' },
    ],
    set2TitleEn: 'Arabic 2: م・ن・س・ش・و',
    set2TitleTh: 'อาหรับ 2: อักษรใช้บ่อย (م・ن・س・ش・و)',
    set2SubEn: 'm, n, s, sh, w letters used in everyday greetings',
    set2SubTh: 'เสียง ม, น, ส, ช, ว ที่เจอบ่อยในคำทักทาย',
    set2: [
      { char: 'م', rom: 'mim (m)', soundEn: 'mim — "m"', soundTh: 'มีม — เสียง "ม"', exampleWord: 'ماء', exampleEn: 'Water', exampleTh: 'น้ำ' },
      { char: 'ن', rom: 'nun (n)', soundEn: 'nun — "n" (1 dot above)', soundTh: 'นูน — เสียง "น" (1 จุดบน)', exampleWord: 'نعم', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'س', rom: 'sin (s)', soundEn: 'sin — "s"', soundTh: 'ซีน — เสียง "ส"', exampleWord: 'سلام', exampleEn: 'Peace', exampleTh: 'สันติ' },
      { char: 'ش', rom: 'shin (sh)', soundEn: 'shin — "sh" (3 dots)', soundTh: 'ชีน — เสียง "ช" (3 จุด)', exampleWord: 'شاي', exampleEn: 'Tea', exampleTh: 'ชา' },
      { char: 'و', rom: 'waw (w/u)', soundEn: 'waw — "w / oo"', soundTh: 'วาว — เสียง "ว / อู"', exampleWord: 'ورد', exampleEn: 'Rose', exampleTh: 'กุหลาบ' },
      { char: 'ي', rom: 'ya (y/i)', soundEn: 'ya — "y / ee"', soundTh: 'ยา — เสียง "ย / อี"', exampleWord: 'يد', exampleEn: 'Hand', exampleTh: 'มือ' },
    ],
    set3TitleEn: 'Arabic 3: First Short Words',
    set3TitleTh: 'อาหรับ 3: คำสั้นง่ายๆ 1 คำ',
    set3SubEn: 'Read simple real Arabic words (باب, ماء, شاي, نعم, لا)',
    set3SubTh: 'อ่านคำสั้นใช้จริง (ประตู, น้ำ, ชา, ใช่, ไม่, บ้าน)',
    set3: [
      { char: 'باب', rom: 'baab', soundEn: 'Door', soundTh: 'ประตู (บาบ)', isWord: true, exampleWord: 'باب', exampleEn: 'Door', exampleTh: 'ประตู' },
      { char: 'ماء', rom: 'maa', soundEn: 'Water', soundTh: 'น้ำ (มาอฺ)', isWord: true, exampleWord: 'ماء', exampleEn: 'Water', exampleTh: 'น้ำ' },
      { char: 'شاي', rom: 'shaay', soundEn: 'Tea', soundTh: 'ชา (ชาย)', isWord: true, exampleWord: 'شاي', exampleEn: 'Tea', exampleTh: 'ชา' },
      { char: 'نعم', rom: 'naam', soundEn: 'Yes', soundTh: 'ใช่ (นะอัม)', isWord: true, exampleWord: 'نعم', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'لا', rom: 'laa', soundEn: 'No', soundTh: 'ไม่ (ลา)', isWord: true, exampleWord: 'لا', exampleEn: 'No', exampleTh: 'ไม่' },
      { char: 'بيت', rom: 'bayt', soundEn: 'House', soundTh: 'บ้าน (บัยต์)', isWord: true, exampleWord: 'بيت', exampleEn: 'House', exampleTh: 'บ้าน' },
    ],
  },

  // === HINDI / DEVANAGARI ===
  hi: {
    unitTitleEn: 'Devanagari — First Letters',
    unitTitleTh: 'อักษรเทวนาครีพื้นฐาน (Devanagari)',
    unitCategoryEn: 'Devanagari',
    unitCategoryTh: 'เทวนาครี',
    unitDescEn: 'Start gently with Hindi vowels & essential consonants',
    unitDescTh: 'เริ่มจากสระและพยัญชนะเทวนาครีพื้นฐานก่อนเข้าสู่คำศัพท์',
    hasTracing: true,
    set1TitleEn: 'Devanagari 1: अ・आ・इ・उ・ए',
    set1TitleTh: 'เทวนาครี 1: สระพื้นฐาน (अ・आ・इ・उ・ए)',
    set1SubEn: '5 core Hindi vowels',
    set1SubTh: '5 สระหลักของภาษาฮินดี',
    set1: [
      { char: 'अ', rom: 'a', soundEn: 'a (short "uh")', soundTh: 'เสียง "อะ" (a)', exampleWord: 'अब', exampleEn: 'Now', exampleTh: 'ตอนนี้' },
      { char: 'आ', rom: 'aa', soundEn: 'aa (long "ah")', soundTh: 'เสียง "อา" (aa)', exampleWord: 'आम', exampleEn: 'Mango', exampleTh: 'มะม่วง' },
      { char: 'इ', rom: 'i', soundEn: 'i (short "ih")', soundTh: 'เสียง "อิ" (i)', exampleWord: 'इधर', exampleEn: 'Here', exampleTh: 'ทางนี้' },
      { char: 'उ', rom: 'u', soundEn: 'u (short "oo")', soundTh: 'เสียง "อุ" (u)', exampleWord: 'उधर', exampleEn: 'There', exampleTh: 'ทางนั้น' },
      { char: 'ए', rom: 'e', soundEn: 'e (as in "ay")', soundTh: 'เสียง "เอ" (e)', exampleWord: 'एक', exampleEn: 'One', exampleTh: 'หนึ่ง' },
      { char: 'ओ', rom: 'o', soundEn: 'o (as in "go")', soundTh: 'เสียง "โอ" (o)', exampleWord: 'ओम', exampleEn: 'Om', exampleTh: 'โอม' },
    ],
    set2TitleEn: 'Devanagari 2: क・न・म・प・स',
    set2TitleTh: 'เทวนาครี 2: พยัญชนะหลัก (क・न・म・प・स)',
    set2SubEn: 'Key consonants k, n, m, p, s',
    set2SubTh: 'เสียง กะ, นะ, มะ, ปะ, สะ',
    set2: [
      { char: 'क', rom: 'ka', soundEn: 'ka (k)', soundTh: 'เสียง "กะ" (ka)', exampleWord: 'कम', exampleEn: 'Less', exampleTh: 'น้อย' },
      { char: 'न', rom: 'na', soundEn: 'na (n)', soundTh: 'เสียง "นะ" (na)', exampleWord: 'नल', exampleEn: 'Tap', exampleTh: 'ก๊อกน้ำ' },
      { char: 'म', rom: 'ma', soundEn: 'ma (m)', soundTh: 'เสียง "มะ" (ma)', exampleWord: 'मन', exampleEn: 'Mind', exampleTh: 'จิตใจ' },
      { char: 'प', rom: 'pa', soundEn: 'pa (p)', soundTh: 'เสียง "ปะ" (pa)', exampleWord: 'पानी', exampleEn: 'Water', exampleTh: 'น้ำ' },
      { char: 'स', rom: 'sa', soundEn: 'sa (s)', soundTh: 'เสียง "สะ" (sa)', exampleWord: 'सब', exampleEn: 'All', exampleTh: 'ทั้งหมด' },
      { char: 'र', rom: 'ra', soundEn: 'ra (r)', soundTh: 'เสียง "ระ" (ra)', exampleWord: 'रस', exampleEn: 'Juice', exampleTh: 'น้ำผลไม้' },
    ],
    set3TitleEn: 'Devanagari 3: First Easy Words',
    set3TitleTh: 'เทวนาครี 3: คำง่าย 1 คำ',
    set3SubEn: 'Read simple 2-letter Hindi words (एक, आम, मन, रस, पानी)',
    set3SubTh: 'อ่านคำจริงง่ายๆ (หนึ่ง, มะม่วง, ใจ, น้ำ, ใช่)',
    set3: [
      { char: 'एक', rom: 'ek', soundEn: 'One', soundTh: 'หนึ่ง (เอก)', isWord: true, exampleWord: 'एक', exampleEn: 'One', exampleTh: 'หนึ่ง' },
      { char: 'आम', rom: 'aam', soundEn: 'Mango', soundTh: 'มะม่วง (อาม)', isWord: true, exampleWord: 'आम', exampleEn: 'Mango', exampleTh: 'มะม่วง' },
      { char: 'मन', rom: 'man', soundEn: 'Mind / Heart', soundTh: 'จิตใจ (มัน)', isWord: true, exampleWord: 'मन', exampleEn: 'Mind', exampleTh: 'จิตใจ' },
      { char: 'रस', rom: 'ras', soundEn: 'Juice', soundTh: 'น้ำผลไม้ (รัส)', isWord: true, exampleWord: 'रस', exampleEn: 'Juice', exampleTh: 'น้ำผลไม้' },
      { char: 'पानी', rom: 'paa-nee', soundEn: 'Water', soundTh: 'น้ำ (ปา-นี)', isWord: true, exampleWord: 'पानी', exampleEn: 'Water', exampleTh: 'น้ำ' },
      { char: 'हाँ', rom: 'haan', soundEn: 'Yes', soundTh: 'ใช่ (ฮาน)', isWord: true, exampleWord: 'हाँ', exampleEn: 'Yes', exampleTh: 'ใช่' },
    ],
  },

  // === ENGLISH (for non-English beginners: phonics A-E-I-O-U + ultra-simple words) ===
  en: {
    unitTitleEn: 'Alphabet & First Sounds (A–Z)',
    unitTitleTh: 'ตัวอักษรและเสียงพื้นฐาน (Phonics)',
    unitCategoryEn: 'Phonics',
    unitCategoryTh: 'ตัวอักษร & เสียง',
    unitDescEn: 'Start with core English vowels, sounds & the easiest 1-word basics',
    unitDescTh: 'เริ่มจาก 5 สระหลัก A E I O U การออกเสียง และคำสั้น 1 พยางค์ที่ง่ายที่สุด',
    hasTracing: false,
    set1TitleEn: 'Vowels: A・E・I・O・U',
    set1TitleTh: 'สระพื้นฐาน 5 ตัว: A・E・I・O・U',
    set1SubEn: 'Listen & pronounce the 5 core English vowel sounds',
    set1SubTh: 'ฟังและออกเสียงสระหลัก 5 ตัวก่อนผสมเป็นคำ',
    set1: [
      { char: 'A', rom: 'ay / a', soundEn: 'Letter A (apple)', soundTh: 'เอ / แอะ (เช่น apple)', exampleWord: 'Apple', exampleEn: 'Apple', exampleTh: 'แอปเปิล' },
      { char: 'E', rom: 'ee / e', soundEn: 'Letter E (egg)', soundTh: 'อี / เอะ (เช่น egg)', exampleWord: 'Egg', exampleEn: 'Egg', exampleTh: 'ไข่' },
      { char: 'I', rom: 'ai / i', soundEn: 'Letter I (ice)', soundTh: 'ไอ / อิ (เช่น ice)', exampleWord: 'Ice', exampleEn: 'Ice', exampleTh: 'น้ำแข็ง' },
      { char: 'O', rom: 'oh / o', soundEn: 'Letter O (open)', soundTh: 'โอ / เอาะ (เช่น open)', exampleWord: 'Open', exampleEn: 'Open', exampleTh: 'เปิด' },
      { char: 'U', rom: 'yoo / u', soundEn: 'Letter U (up)', soundTh: 'ยู / อะ (เช่น up)', exampleWord: 'Up', exampleEn: 'Up', exampleTh: 'ขึ้น' },
      { char: 'OK', rom: 'oh-kay', soundEn: 'Okay / Good', soundTh: 'โอเค / ตกลง', isWord: true, exampleWord: 'OK', exampleEn: 'Okay', exampleTh: 'โอเค' },
    ],
    set2TitleEn: 'Easy Sound Pairs: Hi・No・Yes・Tea',
    set2TitleTh: 'คำสั้น 1 พยางค์ (Hi・Yes・No・Tea)',
    set2SubEn: 'Ultra-short everyday words of just 2–3 letters',
    set2SubTh: 'คำพื้นฐานสั้นมากแค่ 2–3 ตัวอักษร',
    set2: [
      { char: 'Hi', rom: 'hai', soundEn: 'Hi / Hello', soundTh: 'หวัดดี (ไฮ)', isWord: true, exampleWord: 'Hi', exampleEn: 'Hi', exampleTh: 'หวัดดี' },
      { char: 'Yes', rom: 'yes', soundEn: 'Yes', soundTh: 'ใช่ (เยส)', isWord: true, exampleWord: 'Yes', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'No', rom: 'noh', soundEn: 'No', soundTh: 'ไม่ (โน)', isWord: true, exampleWord: 'No', exampleEn: 'No', exampleTh: 'ไม่' },
      { char: 'Tea', rom: 'tee', soundEn: 'Tea', soundTh: 'ชา (ที)', isWord: true, exampleWord: 'Tea', exampleEn: 'Tea', exampleTh: 'ชา' },
      { char: 'Sun', rom: 'sun', soundEn: 'Sun', soundTh: 'ดวงอาทิตย์ (ซัน)', isWord: true, exampleWord: 'Sun', exampleEn: 'Sun', exampleTh: 'ดวงอาทิตย์' },
      { char: 'Day', rom: 'day', soundEn: 'Day', soundTh: 'วัน (เดย์)', isWord: true, exampleWord: 'Day', exampleEn: 'Day', exampleTh: 'วัน' },
      { char: 'Cat', rom: 'kat', soundEn: 'Cat', soundTh: 'แมว (แคท)', isWord: true, exampleWord: 'Cat', exampleEn: 'Cat', exampleTh: 'แมว' },
      { char: 'Cup', rom: 'kup', soundEn: 'Cup', soundTh: 'ถ้วย / แก้ว (คัพ)', isWord: true, exampleWord: 'Cup', exampleEn: 'Cup', exampleTh: 'ถ้วย' },
    ],
    set3TitleEn: 'Everyday Key Sounds: TH・SH・CH',
    set3TitleTh: 'เสียงพิเศษที่ควรรู้: TH・SH・CH',
    set3SubEn: 'Practice tricky English sounds with simple words',
    set3SubTh: 'ฝึกเสียงภาษาอังกฤษที่ต่างจากภาษาไทยผ่านคำง่ายๆ',
    set3: [
      { char: 'This', rom: 'this', soundEn: 'This (soft th)', soundTh: 'อันนี้ (ดิส)', isWord: true, exampleWord: 'This', exampleEn: 'This', exampleTh: 'อันนี้' },
      { char: 'Thank', rom: 'thangk', soundEn: 'Thank (breath th)', soundTh: 'ขอบคุณ (แธงก์)', isWord: true, exampleWord: 'Thanks', exampleEn: 'Thanks', exampleTh: 'ขอบคุณ' },
      { char: 'Shop', rom: 'shop', soundEn: 'Shop (sh)', soundTh: 'ร้านค้า (ช็อป)', isWord: true, exampleWord: 'Shop', exampleEn: 'Shop', exampleTh: 'ร้านค้า' },
      { char: 'She', rom: 'shee', soundEn: 'She (sh)', soundTh: 'เธอ (ชี)', isWord: true, exampleWord: 'She', exampleEn: 'She', exampleTh: 'เธอ' },
      { char: 'Chair', rom: 'chair', soundEn: 'Chair (ch)', soundTh: 'เก้าอี้ (แชร์)', isWord: true, exampleWord: 'Chair', exampleEn: 'Chair', exampleTh: 'เก้าอี้' },
      { char: 'Check', rom: 'chek', soundEn: 'Check / Bill (ch)', soundTh: 'บิล / ตรวจ (เช็ก)', isWord: true, exampleWord: 'Check', exampleEn: 'Check', exampleTh: 'เช็กบิล' },
    ],
  },

  // === FRENCH: ACCENTS & CORE SOUNDS ===
  fr: {
    unitTitleEn: 'French Sounds & Special Letters',
    unitTitleTh: 'เสียงและตัวอักษรพิเศษฝรั่งเศส',
    unitCategoryEn: 'Sounds & Letters',
    unitCategoryTh: 'อักษร & เสียง',
    unitDescEn: 'Master core vowels, accents (é, è, ç) & short 1-word sounds first',
    unitDescTh: 'เริ่มจากสระพื้นฐาน เครื่องหมายพิเศษ (é, è, ç) และคำสั้น 1 คำก่อนเข้าประโยค',
    hasTracing: false,
    set1TitleEn: 'French 1: A・E・I・O・U',
    set1TitleTh: 'ฝรั่งเศส 1: 5 สระพื้นฐาน (A・E・I・O・U)',
    set1SubEn: 'Pure French vowel sounds',
    set1SubTh: 'ฝึกฟังและออกเสียงสระพื้นฐานภาษาฝรั่งเศส',
    set1: [
      { char: 'A', rom: 'ah', soundEn: 'a (as in father)', soundTh: 'เสียง "อา" (a)', exampleWord: 'ami', exampleEn: 'Friend', exampleTh: 'เพื่อน' },
      { char: 'E', rom: 'uh', soundEn: 'e (soft "uh")', soundTh: 'เสียง "เออ" (e)', exampleWord: 'merci', exampleEn: 'Thanks', exampleTh: 'ขอบคุณ' },
      { char: 'I', rom: 'ee', soundEn: 'i (as in see)', soundTh: 'เสียง "อี" (i)', exampleWord: 'ici', exampleEn: 'Here', exampleTh: 'ที่นี่' },
      { char: 'O', rom: 'oh', soundEn: 'o (rounded "oh")', soundTh: 'เสียง "โอ" (o)', exampleWord: 'mot', exampleEn: 'Word', exampleTh: 'คำ' },
      { char: 'U', rom: 'uu', soundEn: 'u (lips rounded)', soundTh: 'เสียง "อูว" (ปากจู๋)', exampleWord: 'rue', exampleEn: 'Street', exampleTh: 'ถนน' },
      { char: 'Eau', rom: 'oh', soundEn: 'Water (pronounced "oh"!)', soundTh: 'น้ำ (อ่านว่า "โอ"!)', isWord: true, exampleWord: 'Eau', exampleEn: 'Water', exampleTh: 'น้ำ' },
    ],
    set2TitleEn: 'French 2: Special Accents (É・È・Ç・OU)',
    set2TitleTh: 'ฝรั่งเศส 2: อักษรพิเศษ (É・È・Ç・OU)',
    set2SubEn: 'Accented letters & key vowel combos',
    set2SubTh: 'ตัวอักษรที่มีเครื่องหมายและเสียงผสมสำคัญ',
    set2: [
      { char: 'Café', rom: 'ka-fay', soundEn: 'é = "ay" (Coffee)', soundTh: 'é ออกเสียง "เอ" (กาแฟ)', isWord: true, exampleWord: 'Café', exampleEn: 'Coffee', exampleTh: 'กาแฟ' },
      { char: 'Très', rom: 'treh', soundEn: 'è = "eh" (Very)', soundTh: 'è ออกเสียง "แอ" (มาก)', isWord: true, exampleWord: 'Très', exampleEn: 'Very', exampleTh: 'มาก' },
      { char: 'Ça', rom: 'sah', soundEn: 'ç = soft "s" (That)', soundTh: 'ç ออกเสียง "ซ" (นั่น)', isWord: true, exampleWord: 'Ça', exampleEn: 'That', exampleTh: 'นั่น' },
      { char: 'Oui', rom: 'wee', soundEn: 'ou+i = "wee" (Yes)', soundTh: 'ใช่ (วี)', isWord: true, exampleWord: 'Oui', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'Non', rom: 'nohn', soundEn: 'on = nasal "ohn" (No)', soundTh: 'ไม่ (นง)', isWord: true, exampleWord: 'Non', exampleEn: 'No', exampleTh: 'ไม่' },
      { char: 'Thé', rom: 'tay', soundEn: 'Tea (silent h)', soundTh: 'ชา (เต)', isWord: true, exampleWord: 'Thé', exampleEn: 'Tea', exampleTh: 'ชา' },
    ],
    set3TitleEn: 'French 3: First Short Words',
    set3TitleTh: 'ฝรั่งเศส 3: คำสั้นแรกพบ (1 คำ)',
    set3SubEn: 'Simple everyday French words',
    set3SubTh: 'คำสั้นๆ ที่ใช้ได้ทันที (สวัสดี, ขอบคุณ, ดี, เพื่อน, ที่นี่)',
    set3: [
      { char: 'Salut', rom: 'sa-loo', soundEn: 'Hi (silent t)', soundTh: 'หวัดดี (ซา-ลู)', isWord: true, exampleWord: 'Salut', exampleEn: 'Hi', exampleTh: 'หวัดดี' },
      { char: 'Merci', rom: 'mer-see', soundEn: 'Thank you', soundTh: 'ขอบคุณ (แมร์-ซี)', isWord: true, exampleWord: 'Merci', exampleEn: 'Thanks', exampleTh: 'ขอบคุณ' },
      { char: 'Bon', rom: 'bohn', soundEn: 'Good', soundTh: 'ดี / อร่อย (บง)', isWord: true, exampleWord: 'Bon', exampleEn: 'Good', exampleTh: 'ดี' },
      { char: 'Ami', rom: 'a-mee', soundEn: 'Friend', soundTh: 'เพื่อน (อา-มี)', isWord: true, exampleWord: 'Ami', exampleEn: 'Friend', exampleTh: 'เพื่อน' },
      { char: 'Ici', rom: 'ee-see', soundEn: 'Here', soundTh: 'ที่นี่ (อี-ซี)', isWord: true, exampleWord: 'Ici', exampleEn: 'Here', exampleTh: 'ที่นี่' },
      { char: 'Rue', rom: 'roo', soundEn: 'Street', soundTh: 'ถนน (รูว)', isWord: true, exampleWord: 'Rue', exampleEn: 'Street', exampleTh: 'ถนน' },
    ],
  },

  // === SPANISH: PURE VOWELS & Ñ / H / J ===
  es: {
    unitTitleEn: 'Spanish Sounds & Alphabet',
    unitTitleTh: 'เสียงและตัวอักษรพื้นฐานสเปน',
    unitCategoryEn: 'Sounds & Letters',
    unitCategoryTh: 'อักษร & เสียง',
    unitDescEn: 'Master Spain/Latin America pure vowels & Ñ, silent H before phrases',
    unitDescTh: 'เริ่มจาก 5 สระเสียงตรงตัว และกฎพิเศษ (H ไม่ออกเสียง, Ñ, LL)',
    hasTracing: false,
    set1TitleEn: 'Spanish 1: A・E・I・O・U',
    set1TitleTh: 'สเปน 1: 5 สระเสียงตรงตัว (A・E・I・O・U)',
    set1SubEn: 'Every Spanish vowel always keeps one clean sound!',
    set1SubTh: 'สระสเปนออกเสียงตรงตัวเสมอ จำง่ายมาก',
    set1: [
      { char: 'A', rom: 'ah', soundEn: 'a (always "ah")', soundTh: 'เสียง "อา" เสมอ', exampleWord: 'agua', exampleEn: 'Water', exampleTh: 'น้ำ' },
      { char: 'E', rom: 'eh', soundEn: 'e (always "eh")', soundTh: 'เสียง "เอะ / เอ" เสมอ', exampleWord: 'té', exampleEn: 'Tea', exampleTh: 'ชา' },
      { char: 'I', rom: 'ee', soundEn: 'i (always "ee")', soundTh: 'เสียง "อี" เสมอ', exampleWord: 'sí', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'O', rom: 'oh', soundEn: 'o (always "oh")', soundTh: 'เสียง "โอ" เสมอ', exampleWord: 'sol', exampleEn: 'Sun', exampleTh: 'อาทิตย์' },
      { char: 'U', rom: 'oo', soundEn: 'u (always "oo")', soundTh: 'เสียง "อู" เสมอ', exampleWord: 'uno', exampleEn: 'One', exampleTh: 'หนึ่ง' },
      { char: 'Ñ', rom: 'en-ye', soundEn: 'ñ (as in canyon)', soundTh: 'เอญเญ (เสียง "ญ / นย")', exampleWord: 'niño', exampleEn: 'Child', exampleTh: 'เด็ก' },
    ],
    set2TitleEn: 'Spanish 2: Silent H & First Short Words',
    set2TitleTh: 'สเปน 2: H ไม่ออกเสียง & คำสั้นแรกพบ',
    set2SubEn: 'Easy 1–2 syllable words (Hola, Sí, No, Sol, Pan, Té)',
    set2SubTh: 'คำง่ายๆ 1–2 พยางค์ (โอ-ล่า, ใช่, ไม่, ดวงอาทิตย์, ขนมปัง)',
    set2: [
      { char: 'Hola', rom: 'o-la', soundEn: 'Hello (silent H!)', soundTh: 'สวัสดี (โอ-ล่า, H ไม่ออกเสียง)', isWord: true, exampleWord: 'Hola', exampleEn: 'Hello', exampleTh: 'สวัสดี' },
      { char: 'Sí', rom: 'see', soundEn: 'Yes', soundTh: 'ใช่ (ซี)', isWord: true, exampleWord: 'Sí', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'No', rom: 'no', soundEn: 'No', soundTh: 'ไม่ (โน)', isWord: true, exampleWord: 'No', exampleEn: 'No', exampleTh: 'ไม่' },
      { char: 'Sol', rom: 'sol', soundEn: 'Sun', soundTh: 'ดวงอาทิตย์ (ซอล)', isWord: true, exampleWord: 'Sol', exampleEn: 'Sun', exampleTh: 'ดวงอาทิตย์' },
      { char: 'Pan', rom: 'pan', soundEn: 'Bread', soundTh: 'ขนมปัง (ปัน)', isWord: true, exampleWord: 'Pan', exampleEn: 'Bread', exampleTh: 'ขนมปัง' },
      { char: 'Té', rom: 'te', soundEn: 'Tea', soundTh: 'ชา (เต)', isWord: true, exampleWord: 'Té', exampleEn: 'Tea', exampleTh: 'ชา' },
    ],
    set3TitleEn: 'Spanish 3: Everyday Starter Words',
    set3TitleTh: 'สเปน 3: คำศัพท์ง่ายรอบตัว',
    set3SubEn: 'Water, coffee, good, house, one, two',
    set3SubTh: 'น้ำ, กาแฟ, ดี, บ้าน, หนึ่ง, สอง',
    set3: [
      { char: 'Agua', rom: 'a-gwa', soundEn: 'Water', soundTh: 'น้ำ (อา-กวา)', isWord: true, exampleWord: 'Agua', exampleEn: 'Water', exampleTh: 'น้ำ' },
      { char: 'Café', rom: 'ka-fe', soundEn: 'Coffee', soundTh: 'กาแฟ (คา-เฟ)', isWord: true, exampleWord: 'Café', exampleEn: 'Coffee', exampleTh: 'กาแฟ' },
      { char: 'Bien', rom: 'byen', soundEn: 'Good / Well', soundTh: 'ดี (เบียน)', isWord: true, exampleWord: 'Bien', exampleEn: 'Good', exampleTh: 'ดี' },
      { char: 'Casa', rom: 'ka-sa', soundEn: 'House', soundTh: 'บ้าน (คา-ซา)', isWord: true, exampleWord: 'Casa', exampleEn: 'House', exampleTh: 'บ้าน' },
      { char: 'Uno', rom: 'oo-no', soundEn: 'One', soundTh: 'หนึ่ง (อู-โน)', isWord: true, exampleWord: 'Uno', exampleEn: 'One', exampleTh: 'หนึ่ง' },
      { char: 'Dos', rom: 'dos', soundEn: 'Two', soundTh: 'สอง (ดอส)', isWord: true, exampleWord: 'Dos', exampleEn: 'Two', exampleTh: 'สอง' },
    ],
  },

  // === GERMAN: UMLAUTS Ä Ö Ü ß ===
  de: {
    unitTitleEn: 'German Sounds & Umlauts',
    unitTitleTh: 'เสียงและอักษรพิเศษเยอรมัน',
    unitCategoryEn: 'Sounds & Letters',
    unitCategoryTh: 'อักษร & เสียง',
    unitDescEn: 'Start with vowels, special letters (Ä, Ö, Ü, ß) & short 1-word basics',
    unitDescTh: 'เริ่มจากสระ อักษรพิเศษ (Ä, Ö, Ü, ß) และคำสั้น 1 พยางค์',
    hasTracing: false,
    set1TitleEn: 'German 1: A・E・I・O・U・Ä・Ö・Ü',
    set1TitleTh: 'เยอรมัน 1: สระและอักษรพิเศษ (Ä・Ö・Ü・ß)',
    set1SubEn: 'Core vowels and German umlauts',
    set1SubTh: 'สระหลักและเสียงอุมเลาท์ของภาษาเยอรมัน',
    set1: [
      { char: 'A', rom: 'ah', soundEn: 'a ("ah")', soundTh: 'เสียง "อา"', exampleWord: 'Ja', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'E', rom: 'eh', soundEn: 'e ("eh")', soundTh: 'เสียง "เอ"', exampleWord: 'Tee', exampleEn: 'Tea', exampleTh: 'ชา' },
      { char: 'I', rom: 'ee', soundEn: 'i ("ee")', soundTh: 'เสียง "อี"', exampleWord: 'Ich', exampleEn: 'I', exampleTh: 'ฉัน' },
      { char: 'Ä', rom: 'ae', soundEn: 'ä (as in air)', soundTh: 'เสียง "แอ"', exampleWord: 'Käse', exampleEn: 'Cheese', exampleTh: 'ชีส' },
      { char: 'Ö', rom: 'oe', soundEn: 'ö (rounded eh)', soundTh: 'เสียง "เออ" (ปากจู๋)', exampleWord: 'Schön', exampleEn: 'Nice', exampleTh: 'สวยงาม' },
      { char: 'Ü', rom: 'ue', soundEn: 'ü (rounded ee)', soundTh: 'เสียง "อือ/อูว"', exampleWord: 'Tschüss', exampleEn: 'Bye', exampleTh: 'บ๊ายบาย' },
      { char: 'ß', rom: 'ss', soundEn: 'sharp "ss" (Eszett)', soundTh: 'เสียง "ซ / ส" ยาว', exampleWord: 'Straße', exampleEn: 'Street', exampleTh: 'ถนน' },
    ],
    set2TitleEn: 'German 2: Easy 1-Syllable Words',
    set2TitleTh: 'เยอรมัน 2: คำสั้น 1 พยางค์',
    set2SubEn: 'Ja, Nein, Gut, Tee, Brot, Haus',
    set2SubTh: 'ใช่, ไม่, ดี, ชา, ขนมปัง, บ้าน',
    set2: [
      { char: 'Ja', rom: 'yaa', soundEn: 'Yes (J sounds like Y!)', soundTh: 'ใช่ (ยา, J ออกเสียง ย)', isWord: true, exampleWord: 'Ja', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'Nein', rom: 'nain', soundEn: 'No (ei = "eye")', soundTh: 'ไม่ (ไนน์)', isWord: true, exampleWord: 'Nein', exampleEn: 'No', exampleTh: 'ไม่' },
      { char: 'Gut', rom: 'goot', soundEn: 'Good', soundTh: 'ดี (กูท)', isWord: true, exampleWord: 'Gut', exampleEn: 'Good', exampleTh: 'ดี' },
      { char: 'Tee', rom: 'tay', soundEn: 'Tea', soundTh: 'ชา (เท)', isWord: true, exampleWord: 'Tee', exampleEn: 'Tea', exampleTh: 'ชา' },
      { char: 'Brot', rom: 'broht', soundEn: 'Bread', soundTh: 'ขนมปัง (โบรท)', isWord: true, exampleWord: 'Brot', exampleEn: 'Bread', exampleTh: 'ขนมปัง' },
      { char: 'Haus', rom: 'hows', soundEn: 'House', soundTh: 'บ้าน (เฮาส์)', isWord: true, exampleWord: 'Haus', exampleEn: 'House', exampleTh: 'บ้าน' },
    ],
    set3TitleEn: 'German 3: First Greetings & Numbers',
    set3TitleTh: 'เยอรมัน 3: ทักทายและตัวเลขแรก',
    set3SubEn: 'Hallo, Danke, Bitte, Eins, Zwei, Drei',
    set3SubTh: 'สวัสดี, ขอบคุณ, ได้โปรด, หนึ่ง, สอง, สาม',
    set3: [
      { char: 'Hallo', rom: 'ha-lo', soundEn: 'Hello', soundTh: 'สวัสดี (ฮัล-โล)', isWord: true, exampleWord: 'Hallo', exampleEn: 'Hello', exampleTh: 'สวัสดี' },
      { char: 'Danke', rom: 'dan-ke', soundEn: 'Thank you', soundTh: 'ขอบคุณ (ดัง-เคอะ)', isWord: true, exampleWord: 'Danke', exampleEn: 'Thanks', exampleTh: 'ขอบคุณ' },
      { char: 'Bitte', rom: 'bi-te', soundEn: 'Please', soundTh: 'กรุณา / เชิญ (บิท-เทอะ)', isWord: true, exampleWord: 'Bitte', exampleEn: 'Please', exampleTh: 'กรุณา' },
      { char: 'Eins', rom: 'ains', soundEn: 'One', soundTh: 'หนึ่ง (ไอนส์)', isWord: true, exampleWord: 'Eins', exampleEn: 'One', exampleTh: 'หนึ่ง' },
      { char: 'Zwei', rom: 'tsvai', soundEn: 'Two', soundTh: 'สอง (ซไว)', isWord: true, exampleWord: 'Zwei', exampleEn: 'Two', exampleTh: 'สอง' },
      { char: 'Drei', rom: 'drai', soundEn: 'Three', soundTh: 'สาม (ไดร)', isWord: true, exampleWord: 'Drei', exampleEn: 'Three', exampleTh: 'สาม' },
    ],
  },

  // === ITALIAN ===
  it: {
    unitTitleEn: 'Italian Sounds & First Words',
    unitTitleTh: 'เสียงและตัวอักษรพื้นฐานอิตาลี',
    unitCategoryEn: 'Sounds & Letters',
    unitCategoryTh: 'อักษร & เสียง',
    unitDescEn: 'Pure Italian vowels, CI/CH sounds & easy 1-word basics first',
    unitDescTh: 'เริ่มจาก 5 สระตรงตัว เสียง C/CH และคำง่าย 1 คำก่อนเข้าประโยค',
    hasTracing: false,
    set1TitleEn: 'Italian 1: A・E・I・O・U',
    set1TitleTh: 'อิตาลี 1: 5 สระพื้นฐาน (A・E・I・O・U)',
    set1SubEn: 'Clean musical Italian vowel sounds',
    set1SubTh: '5 สระออกเสียงชัดตรงตัว',
    set1: [
      { char: 'A', rom: 'ah', soundEn: 'a ("ah")', soundTh: 'เสียง "อา"', exampleWord: 'acqua', exampleEn: 'Water', exampleTh: 'น้ำ' },
      { char: 'E', rom: 'eh', soundEn: 'e ("eh")', soundTh: 'เสียง "เอ"', exampleWord: 'bene', exampleEn: 'Well', exampleTh: 'ดี' },
      { char: 'I', rom: 'ee', soundEn: 'i ("ee")', soundTh: 'เสียง "อี"', exampleWord: 'sì', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'O', rom: 'oh', soundEn: 'o ("oh")', soundTh: 'เสียง "โอ"', exampleWord: 'sole', exampleEn: 'Sun', exampleTh: 'อาทิตย์' },
      { char: 'U', rom: 'oo', soundEn: 'u ("oo")', soundTh: 'เสียง "อู"', exampleWord: 'uno', exampleEn: 'One', exampleTh: 'หนึ่ง' },
      { char: 'Ciao', rom: 'chow', soundEn: 'Hi / Bye (ci = "ch")', soundTh: 'สวัสดี / บาย (เชา)', isWord: true, exampleWord: 'Ciao', exampleEn: 'Hi', exampleTh: 'สวัสดี' },
    ],
    set2TitleEn: 'Italian 2: First Short Words',
    set2TitleTh: 'อิตาลี 2: คำสั้น 1 คำ (Sì・No・Tè・Pane)',
    set2SubEn: 'Easy words to read aloud confidently',
    set2SubTh: 'คำสั้นๆ อ่านออกเสียงง่ายมาก',
    set2: [
      { char: 'Sì', rom: 'see', soundEn: 'Yes', soundTh: 'ใช่ (ซี)', isWord: true, exampleWord: 'Sì', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'No', rom: 'no', soundEn: 'No', soundTh: 'ไม่ (โน)', isWord: true, exampleWord: 'No', exampleEn: 'No', exampleTh: 'ไม่' },
      { char: 'Bene', rom: 'be-ne', soundEn: 'Good / Well', soundTh: 'ดี (เบ-เน)', isWord: true, exampleWord: 'Bene', exampleEn: 'Good', exampleTh: 'ดี' },
      { char: 'Tè', rom: 'te', soundEn: 'Tea', soundTh: 'ชา (เต)', isWord: true, exampleWord: 'Tè', exampleEn: 'Tea', exampleTh: 'ชา' },
      { char: 'Pane', rom: 'pa-ne', soundEn: 'Bread', soundTh: 'ขนมปัง (ปา-เน)', isWord: true, exampleWord: 'Pane', exampleEn: 'Bread', exampleTh: 'ขนมปัง' },
      { char: 'Casa', rom: 'ka-za', soundEn: 'House', soundTh: 'บ้าน (คา-ซา)', isWord: true, exampleWord: 'Casa', exampleEn: 'House', exampleTh: 'บ้าน' },
    ],
    set3TitleEn: 'Italian 3: Café & Polite Basics',
    set3TitleTh: 'อิตาลี 3: คำพื้นฐานใช้บ่อย',
    set3SubEn: 'Grazie, Acqua, Caffè, Uno, Due, Tre',
    set3SubTh: 'ขอบคุณ, น้ำ, กาแฟ, หนึ่ง, สอง, สาม',
    set3: [
      { char: 'Grazie', rom: 'grat-sye', soundEn: 'Thank you', soundTh: 'ขอบคุณ (กรัต-เซีย)', isWord: true, exampleWord: 'Grazie', exampleEn: 'Thanks', exampleTh: 'ขอบคุณ' },
      { char: 'Acqua', rom: 'ak-kwa', soundEn: 'Water', soundTh: 'น้ำ (อัค-ควา)', isWord: true, exampleWord: 'Acqua', exampleEn: 'Water', exampleTh: 'น้ำ' },
      { char: 'Caffè', rom: 'kaf-fe', soundEn: 'Coffee', soundTh: 'กาแฟ (คัฟ-เฟ)', isWord: true, exampleWord: 'Caffè', exampleEn: 'Coffee', exampleTh: 'กาแฟ' },
      { char: 'Uno', rom: 'oo-no', soundEn: 'One', soundTh: 'หนึ่ง (อู-โน)', isWord: true, exampleWord: 'Uno', exampleEn: 'One', exampleTh: 'หนึ่ง' },
      { char: 'Due', rom: 'doo-e', soundEn: 'Two', soundTh: 'สอง (ดู-เอ)', isWord: true, exampleWord: 'Due', exampleEn: 'Two', exampleTh: 'สอง' },
      { char: 'Tre', rom: 'tre', soundEn: 'Three', soundTh: 'สาม (เตร)', isWord: true, exampleWord: 'Tre', exampleEn: 'Three', exampleTh: 'สาม' },
    ],
  },

  // === VIETNAMESE: SPECIAL LETTERS ===
  vi: {
    unitTitleEn: 'Vietnamese Letters & Tones',
    unitTitleTh: 'อักษรพิเศษและเสียงเวียดนาม',
    unitCategoryEn: 'Letters & Tones',
    unitCategoryTh: 'อักษรเวียดนาม',
    unitDescEn: 'Start with distinctive Vietnamese letters (ă, â, đ, ê, ô, ơ, ư)',
    unitDescTh: 'เริ่มจากตัวอักษรพิเศษเวียดนาม (ă, â, đ, ê, ô, ơ, ư) และคำสั้น 1 คำ',
    hasTracing: false,
    set1TitleEn: 'Vietnamese 1: A・Ă・Â・Đ・Ê',
    set1TitleTh: 'เวียดนาม 1: อักษรพิเศษชุด 1 (Ă・Â・Đ・Ê)',
    set1SubEn: 'Core unique Vietnamese letters',
    set1SubTh: 'รู้จักเสียงตัวอักษรที่มีเครื่องหมายเฉพาะของเวียดนาม',
    set1: [
      { char: 'A', rom: 'aa', soundEn: 'a (long "ah")', soundTh: 'เสียง "อา"', exampleWord: 'Ba', exampleEn: 'Three / Dad', exampleTh: 'สาม / พ่อ' },
      { char: 'Ă', rom: 'a', soundEn: 'ă (short "a")', soundTh: 'เสียง "อะ" สั้น', exampleWord: 'Ăn', exampleEn: 'Eat', exampleTh: 'กิน' },
      { char: 'Â', rom: 'uh', soundEn: 'â (short "uh")', soundTh: 'เสียง "เออะ"', exampleWord: 'Rất', exampleEn: 'Very', exampleTh: 'มาก' },
      { char: 'Đ', rom: 'd', soundEn: 'đ (hard "d")', soundTh: 'เสียง "ด" (มีขีดกลาง)', exampleWord: 'Đi', exampleEn: 'Go', exampleTh: 'ไป' },
      { char: 'Ê', rom: 'ey', soundEn: 'ê (clean "ay")', soundTh: 'เสียง "เอ"', exampleWord: 'Tên', exampleEn: 'Name', exampleTh: 'ชื่อ' },
      { char: 'Ô', rom: 'oh', soundEn: 'ô (closed "oh")', soundTh: 'เสียง "โอ"', exampleWord: 'Một', exampleEn: 'One', exampleTh: 'หนึ่ง' },
    ],
    set2TitleEn: 'Vietnamese 2: Ơ・Ư & Easy 1-Syllable Words',
    set2TitleTh: 'เวียดนาม 2: Ơ・Ư & คำสั้น 1 พยางค์',
    set2SubEn: 'Short useful Vietnamese words (Đi, Ăn, Trà, Có, Không)',
    set2SubTh: 'คำสั้นใช้บ่อย (ไป, กิน, ชา, มี/ใช่, ไม่)',
    set2: [
      { char: 'Ơ', rom: 'uh', soundEn: 'ơ (open "er")', soundTh: 'เสียง "เออ"', exampleWord: 'Phở', exampleEn: 'Pho', exampleTh: 'เฝอ' },
      { char: 'Ư', rom: 'eu', soundEn: 'ư (as in Thai อือ)', soundTh: 'เสียง "อือ"', exampleWord: 'Nước', exampleEn: 'Water', exampleTh: 'น้ำ' },
      { char: 'Đi', rom: 'dee', soundEn: 'Go', soundTh: 'ไป (ดี)', isWord: true, exampleWord: 'Đi', exampleEn: 'Go', exampleTh: 'ไป' },
      { char: 'Ăn', rom: 'an', soundEn: 'Eat', soundTh: 'กิน (อัน)', isWord: true, exampleWord: 'Ăn', exampleEn: 'Eat', exampleTh: 'กิน' },
      { char: 'Có', rom: 'ko', soundEn: 'Yes / Have', soundTh: 'มี / ใช่ (ก๊อ)', isWord: true, exampleWord: 'Có', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'Không', rom: 'khom', soundEn: 'No / Not', soundTh: 'ไม่ (คง)', isWord: true, exampleWord: 'Không', exampleEn: 'No', exampleTh: 'ไม่' },
    ],
    set3TitleEn: 'Vietnamese 3: First Drinks & Numbers',
    set3TitleTh: 'เวียดนาม 3: เครื่องดื่มและตัวเลขง่ายๆ',
    set3SubEn: 'Trà, Phở, Nước, Một, Hai, Ba',
    set3SubTh: 'ชา, เฝอ, น้ำ, หนึ่ง, สอง, สาม',
    set3: [
      { char: 'Trà', rom: 'chaa', soundEn: 'Tea', soundTh: 'ชา (จ่า)', isWord: true, exampleWord: 'Trà', exampleEn: 'Tea', exampleTh: 'ชา' },
      { char: 'Phở', rom: 'fuh', soundEn: 'Pho noodle soup', soundTh: 'เฝอ', isWord: true, exampleWord: 'Phở', exampleEn: 'Pho', exampleTh: 'เฝอ' },
      { char: 'Nước', rom: 'nuok', soundEn: 'Water', soundTh: 'น้ำ (เนือก)', isWord: true, exampleWord: 'Nước', exampleEn: 'Water', exampleTh: 'น้ำ' },
      { char: 'Một', rom: 'mot', soundEn: 'One', soundTh: 'หนึ่ง (โหมด)', isWord: true, exampleWord: 'Một', exampleEn: 'One', exampleTh: 'หนึ่ง' },
      { char: 'Hai', rom: 'hai', soundEn: 'Two', soundTh: 'สอง (ไฮ)', isWord: true, exampleWord: 'Hai', exampleEn: 'Two', exampleTh: 'สอง' },
      { char: 'Ba', rom: 'baa', soundEn: 'Three', soundTh: 'สาม (บา)', isWord: true, exampleWord: 'Ba', exampleEn: 'Three', exampleTh: 'สาม' },
    ],
  },

  // === GREEK ===
  el: {
    unitTitleEn: 'Greek Alphabet — First Letters',
    unitTitleTh: 'อักษรกรีกพื้นฐาน (Greek Alphabet)',
    unitCategoryEn: 'Greek Script',
    unitCategoryTh: 'อักษรกรีก',
    unitDescEn: 'Start with Alpha, Epsilon, Omega & key Greek letters',
    unitDescTh: 'เริ่มจำเสียงและฝึกเขียนอักษรกรีกพื้นฐานก่อนเรียนคำศัพท์',
    hasTracing: true,
    set1TitleEn: 'Greek 1: Α・Ε・Ι・Ο・Ω',
    set1TitleTh: 'กรีก 1: สระพื้นฐาน (Α・Ε・Ι・Ο・Ω)',
    set1SubEn: 'Alpha, Epsilon, Iota, Omicron, Omega',
    set1SubTh: 'อัลฟา, เอปซิลอน, ไอโอตา, โอไมครอน, โอเมกา',
    set1: [
      { char: 'Α', rom: 'a', soundEn: 'Alpha — "a"', soundTh: 'อัลฟา — เสียง "อา"', exampleWord: 'Αγάπη', exampleEn: 'Love', exampleTh: 'ความรัก' },
      { char: 'Ε', rom: 'e', soundEn: 'Epsilon — "e"', soundTh: 'เอปซิลอน — เสียง "เอ"', exampleWord: 'Ένα', exampleEn: 'One', exampleTh: 'หนึ่ง' },
      { char: 'Ι', rom: 'i', soundEn: 'Iota — "i"', soundTh: 'ไอโอตา — เสียง "อี"', exampleWord: 'Ιδέα', exampleEn: 'Idea', exampleTh: 'ไอเดีย' },
      { char: 'Ο', rom: 'o', soundEn: 'Omicron — "o"', soundTh: 'โอไมครอน — เสียง "โอ"', exampleWord: 'Όχι', exampleEn: 'No', exampleTh: 'ไม่' },
      { char: 'Ω', rom: 'o', soundEn: 'Omega — long "o"', soundTh: 'โอเมกา — เสียง "โอ"', exampleWord: 'Ώρα', exampleEn: 'Time', exampleTh: 'เวลา' },
    ],
    set2TitleEn: 'Greek 2: Γ・Δ・Μ・Ν・Σ',
    set2TitleTh: 'กรีก 2: พยัญชนะหลัก (Γ・Δ・Μ・Ν・Σ)',
    set2SubEn: 'Gamma, Delta, Mu, Nu, Sigma',
    set2SubTh: 'แกมมา, เดลตา, มิว, นิว, ซิกมา',
    set2: [
      { char: 'Γ', rom: 'g/y', soundEn: 'Gamma — soft g/y', soundTh: 'แกมมา — เสียง ก/ย', exampleWord: 'Γεια', exampleEn: 'Hi', exampleTh: 'หวัดดี' },
      { char: 'Δ', rom: 'dh', soundEn: 'Delta — soft "th"', soundTh: 'เดลตา — เสียง ด/ธ', exampleWord: 'Δύο', exampleEn: 'Two', exampleTh: 'สอง' },
      { char: 'Μ', rom: 'm', soundEn: 'Mu — "m"', soundTh: 'มิว — เสียง "ม"', exampleWord: 'Μαμά', exampleEn: 'Mom', exampleTh: 'แม่' },
      { char: 'Ν', rom: 'n', soundEn: 'Nu — "n"', soundTh: 'นิว — เสียง "น"', exampleWord: 'Ναι', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'Σ', rom: 's', soundEn: 'Sigma — "s"', soundTh: 'ซิกมา — เสียง "ส"', exampleWord: 'Σπίτι', exampleEn: 'House', exampleTh: 'บ้าน' },
    ],
    set3TitleEn: 'Greek 3: First Short Words',
    set3TitleTh: 'กรีก 3: คำสั้นแรกพบ',
    set3SubEn: 'Γεια, Ναι, Όχι, Νερό, Ένα',
    set3SubTh: 'หวัดดี, ใช่, ไม่, น้ำ, หนึ่ง',
    set3: [
      { char: 'Γεια', rom: 'ya', soundEn: 'Hi / Bye', soundTh: 'หวัดดี (ยา)', isWord: true, exampleWord: 'Γεια', exampleEn: 'Hi', exampleTh: 'หวัดดี' },
      { char: 'Ναι', rom: 'ne', soundEn: 'Yes', soundTh: 'ใช่ (เน)', isWord: true, exampleWord: 'Ναι', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'Όχι', rom: 'o-khi', soundEn: 'No', soundTh: 'ไม่ (โอ-คี)', isWord: true, exampleWord: 'Όχι', exampleEn: 'No', exampleTh: 'ไม่' },
      { char: 'Νερό', rom: 'ne-ro', soundEn: 'Water', soundTh: 'น้ำ (เน-โร)', isWord: true, exampleWord: 'Νερό', exampleEn: 'Water', exampleTh: 'น้ำ' },
      { char: 'Ένα', rom: 'e-na', soundEn: 'One', soundTh: 'หนึ่ง (เอ-นา)', isWord: true, exampleWord: 'Ένα', exampleEn: 'One', exampleTh: 'หนึ่ง' },
    ],
  },

  // === FINNISH ===
  fi: {
    unitTitleEn: 'Finnish Sounds & Special Letters',
    unitTitleTh: 'เสียงและอักษรพื้นฐานฟินแลนด์',
    unitCategoryEn: 'Sounds & Letters',
    unitCategoryTh: 'อักษร & เสียง',
    unitDescEn: 'Pure Finnish vowels (Ä, Ö, Y) & friendly short words (Moi, Hei, Ei)',
    unitDescTh: 'เริ่มจากสระฟินแลนด์ตรงตัว (Ä, Ö, Y) และคำสั้น 1 คำก่อนเข้าประโยค',
    hasTracing: false,
    set1TitleEn: 'Finnish 1: A・E・I・O・U・Y・Ä・Ö',
    set1TitleTh: 'ฟินแลนด์ 1: สระและตัวอักษร Ä・Ö・Y',
    set1SubEn: 'Finnish is spelled exactly how it sounds!',
    set1SubTh: 'ภาษาฟินแลนด์ออกเสียงตรงตามตัวสะกดทุกตัว',
    set1: [
      { char: 'A', rom: 'ah', soundEn: 'a ("ah")', soundTh: 'เสียง "อา"', exampleWord: 'Aamu', exampleEn: 'Morning', exampleTh: 'เช้า' },
      { char: 'E', rom: 'eh', soundEn: 'e ("eh")', soundTh: 'เสียง "เอะ / เอ"', exampleWord: 'Ei', exampleEn: 'No', exampleTh: 'ไม่' },
      { char: 'I', rom: 'ee', soundEn: 'i ("ee")', soundTh: 'เสียง "อี"', exampleWord: 'Ilta', exampleEn: 'Evening', exampleTh: 'เย็น' },
      { char: 'Y', rom: 'uu', soundEn: 'y (rounded "ee")', soundTh: 'เสียง "อูว" (ปากจู๋)', exampleWord: 'Yksi', exampleEn: 'One', exampleTh: 'หนึ่ง' },
      { char: 'Ä', rom: 'ae', soundEn: 'ä (as in cat)', soundTh: 'เสียง "แอ"', exampleWord: 'Äiti', exampleEn: 'Mom', exampleTh: 'แม่' },
      { char: 'Ö', rom: 'oe', soundEn: 'ö (rounded "eh")', soundTh: 'เสียง "เออ"', exampleWord: 'Yö', exampleEn: 'Night', exampleTh: 'กลางคืน' },
    ],
    set2TitleEn: 'Finnish 2: Ultra-Easy 1-Word Basics',
    set2TitleTh: 'ฟินแลนด์ 2: คำสั้นง่ายมาก (Moi・Hei・Ei)',
    set2SubEn: 'Short friendly Finnish words',
    set2SubTh: 'คำสั้นๆ ที่คนฟินแลนด์ใช้ทุกวัน',
    set2: [
      { char: 'Moi', rom: 'moy', soundEn: 'Hi!', soundTh: 'หวัดดี (มอย)', isWord: true, exampleWord: 'Moi', exampleEn: 'Hi', exampleTh: 'หวัดดี' },
      { char: 'Hei', rom: 'hey', soundEn: 'Hello!', soundTh: 'สวัสดี (เฮย)', isWord: true, exampleWord: 'Hei', exampleEn: 'Hello', exampleTh: 'สวัสดี' },
      { char: 'Ei', rom: 'ey', soundEn: 'No', soundTh: 'ไม่ (เอย์)', isWord: true, exampleWord: 'Ei', exampleEn: 'No', exampleTh: 'ไม่' },
      { char: 'Joo', rom: 'yoh', soundEn: 'Yeah / Yes', soundTh: 'ใช่ / อืม (โย)', isWord: true, exampleWord: 'Joo', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'Vesi', rom: 've-si', soundEn: 'Water', soundTh: 'น้ำ (เว-สิ)', isWord: true, exampleWord: 'Vesi', exampleEn: 'Water', exampleTh: 'น้ำ' },
      { char: 'Tee', rom: 'teh', soundEn: 'Tea', soundTh: 'ชา (เต)', isWord: true, exampleWord: 'Tee', exampleEn: 'Tea', exampleTh: 'ชา' },
    ],
    set3TitleEn: 'Finnish 3: Everyday Starter Words',
    set3TitleTh: 'ฟินแลนด์ 3: คำศัพท์แรกพบ',
    set3SubEn: 'Kiitos, Kyllä, Kahvi, Yksi, Kaksi, Kolme',
    set3SubTh: 'ขอบคุณ, ใช่, กาแฟ, หนึ่ง, สอง, สาม',
    set3: [
      { char: 'Kiitos', rom: 'kee-tos', soundEn: 'Thank you', soundTh: 'ขอบคุณ (กี-ตอส)', isWord: true, exampleWord: 'Kiitos', exampleEn: 'Thanks', exampleTh: 'ขอบคุณ' },
      { char: 'Kyllä', rom: 'kyl-la', soundEn: 'Yes (polite)', soundTh: 'ใช่ (คึล-ลา)', isWord: true, exampleWord: 'Kyllä', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'Kahvi', rom: 'kah-vi', soundEn: 'Coffee', soundTh: 'กาแฟ (คะห์-วี)', isWord: true, exampleWord: 'Kahvi', exampleEn: 'Coffee', exampleTh: 'กาแฟ' },
      { char: 'Yksi', rom: 'yk-si', soundEn: 'One', soundTh: 'หนึ่ง (อึก-สิ)', isWord: true, exampleWord: 'Yksi', exampleEn: 'One', exampleTh: 'หนึ่ง' },
      { char: 'Kaksi', rom: 'kak-si', soundEn: 'Two', soundTh: 'สอง (คัก-สิ)', isWord: true, exampleWord: 'Kaksi', exampleEn: 'Two', exampleTh: 'สอง' },
      { char: 'Kolme', rom: 'kol-me', soundEn: 'Three', soundTh: 'สาม (คอล-เม)', isWord: true, exampleWord: 'Kolme', exampleEn: 'Three', exampleTh: 'สาม' },
    ],
  },
};

/** Extra script packs for all remaining non-Latin scripts in WORLD_LANGUAGES */
const EXTRA_SCRIPT_PACKS: Record<string, { scriptEn: string; scriptTh: string; set1: AlphabetEntry[]; set2: AlphabetEntry[] }> = {
  he: {
    scriptEn: 'Hebrew Script',
    scriptTh: 'อักษรฮีบรู',
    set1: [
      { char: 'א', rom: 'alef', soundEn: 'Alef (silent / a)', soundTh: 'อาเลฟ (เสียง อ)', exampleWord: 'אבא', exampleEn: 'Dad', exampleTh: 'พ่อ' },
      { char: 'ב', rom: 'bet (b)', soundEn: 'Bet — "b / v"', soundTh: 'เบต — เสียง บ/ว', exampleWord: 'בית', exampleEn: 'House', exampleTh: 'บ้าน' },
      { char: 'ש', rom: 'shin (sh)', soundEn: 'Shin — "sh"', soundTh: 'ชีน — เสียง ช', exampleWord: 'שלום', exampleEn: 'Hello', exampleTh: 'สวัสดี' },
      { char: 'מ', rom: 'mem (m)', soundEn: 'Mem — "m"', soundTh: 'เมม — เสียง ม', exampleWord: 'מים', exampleEn: 'Water', exampleTh: 'น้ำ' },
    ],
    set2: [
      { char: 'ת', rom: 'tav (t)', soundEn: 'Tav — "t"', soundTh: 'ตาฟ — เสียง ต/ท', exampleWord: 'תודה', exampleEn: 'Thanks', exampleTh: 'ขอบคุณ' },
      { char: 'כ', rom: 'kaf (k)', soundEn: 'Kaf — "k"', soundTh: 'คาฟ — เสียง ค', exampleWord: 'כן', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'ל', rom: 'lamed (l)', soundEn: 'Lamed — "l"', soundTh: 'ลาเมด — เสียง ล', exampleWord: 'לא', exampleEn: 'No', exampleTh: 'ไม่' },
      { char: 'ד', rom: 'dalet (d)', soundEn: 'Dalet — "d"', soundTh: 'ดาเลต — เสียง ด', exampleWord: 'דג', exampleEn: 'Fish', exampleTh: 'ปลา' },
    ],
  },
  km: {
    scriptEn: 'Khmer Script',
    scriptTh: 'อักษรเขมร',
    set1: [
      { char: 'ក', rom: 'ka', soundEn: 'ka — first consonant', soundTh: 'กอ (พยัญชนะตัวแรก)', exampleWord: 'កាហ្វេ', exampleEn: 'Coffee', exampleTh: 'กาแฟ' },
      { char: 'ខ', rom: 'kha', soundEn: 'kha — "kh"', soundTh: 'ขอ (เสียง ข)', exampleWord: 'ខ្ញុំ', exampleEn: 'I / Me', exampleTh: 'ฉัน' },
      { char: 'ស', rom: 'sa', soundEn: 'sa — "s"', soundTh: 'สอ (เสียง ส/ซ)', exampleWord: 'សួស្តី', exampleEn: 'Hello', exampleTh: 'สวัสดี' },
      { char: 'អ', rom: 'a', soundEn: 'a — vowel carrier', soundTh: 'ออ (เสียง อ)', exampleWord: 'អរគុណ', exampleEn: 'Thanks', exampleTh: 'ขอบคุณ' },
    ],
    set2: [
      { char: 'ទ', rom: 'to', soundEn: 'to — "t"', soundTh: 'ตอ / ทอ', exampleWord: 'ទឹក', exampleEn: 'Water', exampleTh: 'น้ำ' },
      { char: 'ប', rom: 'ba', soundEn: 'ba — "b"', soundTh: 'บอ (เสียง บ)', exampleWord: 'បាទ', exampleEn: 'Yes', exampleTh: 'ครับ' },
      { char: 'ម', rom: 'mo', soundEn: 'mo — "m"', soundTh: 'มอ (เสียง ม)', exampleWord: 'មួយ', exampleEn: 'One', exampleTh: 'หนึ่ง' },
      { char: 'ន', rom: 'no', soundEn: 'no — "n"', soundTh: 'นอ (เสียง น)', exampleWord: 'នេះ', exampleEn: 'This', exampleTh: 'นี้' },
    ],
  },
  my: {
    scriptEn: 'Myanmar Script',
    scriptTh: 'อักษรพม่า',
    set1: [
      { char: 'က', rom: 'ka', soundEn: 'ka — first letter', soundTh: 'กะ (อักษรตัวแรก)', exampleWord: 'ကော်ဖီ', exampleEn: 'Coffee', exampleTh: 'กาแฟ' },
      { char: 'ခ', rom: 'kha', soundEn: 'kha — "kh"', soundTh: 'ขะ / คะ', exampleWord: 'ခွက်', exampleEn: 'Cup', exampleTh: 'แก้ว' },
      { char: 'မ', rom: 'ma', soundEn: 'ma — "m"', soundTh: 'มะ (เสียง ม)', exampleWord: 'မင်္ဂလာပါ', exampleEn: 'Hello', exampleTh: 'สวัสดี' },
      { char: 'ရ', rom: 'ya', soundEn: 'ya — "y"', soundTh: 'ยะ (เสียง ย)', exampleWord: 'ရေ', exampleEn: 'Water', exampleTh: 'น้ำ' },
    ],
    set2: [
      { char: 'ဟ', rom: 'ha', soundEn: 'ha — "h"', soundTh: 'หะ (เสียง ฮ/ห)', exampleWord: 'ဟုတ်ကဲ့', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'န', rom: 'na', soundEn: 'na — "n"', soundTh: 'นะ (เสียง น)', exampleWord: 'နေ', exampleEn: 'Sun', exampleTh: 'อาทิตย์' },
      { char: 'ပ', rom: 'pa', soundEn: 'pa — "p"', soundTh: 'ปะ (เสียง ป)', exampleWord: 'ပန်း', exampleEn: 'Flower', exampleTh: 'ดอกไม้' },
      { char: 'လ', rom: 'la', soundEn: 'la — "l"', soundTh: 'ละ (เสียง ล)', exampleWord: 'လ', exampleEn: 'Moon', exampleTh: 'จันทร์' },
    ],
  },
  bn: {
    scriptEn: 'Bengali Script',
    scriptTh: 'อักษรเบงกาลี',
    set1: [
      { char: 'অ', rom: 'o', soundEn: 'o — first vowel', soundTh: 'สระ ออ (ตัวแรก)', exampleWord: 'অনেক', exampleEn: 'Many', exampleTh: 'มาก' },
      { char: 'আ', rom: 'aa', soundEn: 'aa — long "a"', soundTh: 'สระ อา', exampleWord: 'আমি', exampleEn: 'I', exampleTh: 'ฉัน' },
      { char: 'ন', rom: 'no', soundEn: 'no — "n"', soundTh: 'เสียง นะ', exampleWord: 'নমস্কার', exampleEn: 'Hello', exampleTh: 'สวัสดี' },
      { char: 'জ', rom: 'jo', soundEn: 'jo — "j"', soundTh: 'เสียง จะ', exampleWord: 'জল', exampleEn: 'Water', exampleTh: 'น้ำ' },
    ],
    set2: [
      { char: 'ক', rom: 'ko', soundEn: 'ko — "k"', soundTh: 'เสียง กะ', exampleWord: 'কফি', exampleEn: 'Coffee', exampleTh: 'กาแฟ' },
      { char: 'ম', rom: 'mo', soundEn: 'mo — "m"', soundTh: 'เสียง มะ', exampleWord: 'মা', exampleEn: 'Mom', exampleTh: 'แม่' },
      { char: 'ধ', rom: 'dho', soundEn: 'dho — "dh"', soundTh: 'เสียง ทะ', exampleWord: 'ধন্যবাদ', exampleEn: 'Thanks', exampleTh: 'ขอบคุณ' },
      { char: 'স', rom: 'sho', soundEn: 'sho — "s/sh"', soundTh: 'เสียง สะ/ชะ', exampleWord: 'সব', exampleEn: 'All', exampleTh: 'ทั้งหมด' },
    ],
  },
  ta: {
    scriptEn: 'Tamil Script',
    scriptTh: 'อักษรทมิฬ',
    set1: [
      { char: 'அ', rom: 'a', soundEn: 'a — first vowel', soundTh: 'สระ อะ', exampleWord: 'அம்மா', exampleEn: 'Mom', exampleTh: 'แม่' },
      { char: 'ஆ', rom: 'aa', soundEn: 'aa — long "a"', soundTh: 'สระ อา', exampleWord: 'ஆம்', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'இ', rom: 'i', soundEn: 'i — short "i"', soundTh: 'สระ อิ', exampleWord: 'இது', exampleEn: 'This', exampleTh: 'นี้' },
      { char: 'வ', rom: 'va', soundEn: 'va — "v"', soundTh: 'เสียง วะ', exampleWord: 'வணக்கம்', exampleEn: 'Hello', exampleTh: 'สวัสดี' },
    ],
    set2: [
      { char: 'ந', rom: 'na', soundEn: 'na — "n"', soundTh: 'เสียง นะ', exampleWord: 'நன்றி', exampleEn: 'Thanks', exampleTh: 'ขอบคุณ' },
      { char: 'த', rom: 'ta', soundEn: 'ta — "t"', soundTh: 'เสียง ตะ', exampleWord: 'தண்ணீர்', exampleEn: 'Water', exampleTh: 'น้ำ' },
      { char: 'க', rom: 'ka', soundEn: 'ka — "k"', soundTh: 'เสียง กะ', exampleWord: 'காலை', exampleEn: 'Morning', exampleTh: 'เช้า' },
      { char: 'ம', rom: 'ma', soundEn: 'ma — "m"', soundTh: 'เสียง มะ', exampleWord: 'மனம்', exampleEn: 'Heart', exampleTh: 'ใจ' },
    ],
  },
  te: {
    scriptEn: 'Telugu Script',
    scriptTh: 'อักษรเตลูกู',
    set1: [
      { char: 'అ', rom: 'a', soundEn: 'a — first vowel', soundTh: 'สระ อะ', exampleWord: 'అవును', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'ఆ', rom: 'aa', soundEn: 'aa — long "a"', soundTh: 'สระ อา', exampleWord: 'ఆనందం', exampleEn: 'Joy', exampleTh: 'ความสุข' },
      { char: 'న', rom: 'na', soundEn: 'na — "n"', soundTh: 'เสียง นะ', exampleWord: 'నమస్కారం', exampleEn: 'Hello', exampleTh: 'สวัสดี' },
      { char: 'నీ', rom: 'nee', soundEn: 'nee — "nee"', soundTh: 'เสียง นี', exampleWord: 'నీరు', exampleEn: 'Water', exampleTh: 'น้ำ' },
    ],
    set2: [
      { char: 'ధ', rom: 'dha', soundEn: 'dha — "dh"', soundTh: 'เสียง ทะ', exampleWord: 'ధన్యవాదాలు', exampleEn: 'Thanks', exampleTh: 'ขอบคุณ' },
      { char: 'క', rom: 'ka', soundEn: 'ka — "k"', soundTh: 'เสียง กะ', exampleWord: 'కాఫీ', exampleEn: 'Coffee', exampleTh: 'กาแฟ' },
      { char: 'మ', rom: 'ma', soundEn: 'ma — "m"', soundTh: 'เสียง มะ', exampleWord: 'మంచి', exampleEn: 'Good', exampleTh: 'ดี' },
      { char: 'ప', rom: 'pa', soundEn: 'pa — "p"', soundTh: 'เสียง ปะ', exampleWord: 'పండు', exampleEn: 'Fruit', exampleTh: 'ผลไม้' },
    ],
  },
  si: {
    scriptEn: 'Sinhala Script',
    scriptTh: 'อักษรสิงหล',
    set1: [
      { char: 'අ', rom: 'a', soundEn: 'a — first vowel', soundTh: 'สระ อะ', exampleWord: 'අම්මා', exampleEn: 'Mom', exampleTh: 'แม่' },
      { char: 'ඔ', rom: 'o', soundEn: 'o — vowel', soundTh: 'สระ โอะ', exampleWord: 'ඔව්', exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'ව', rom: 'wa', soundEn: 'wa — "w"', soundTh: 'เสียง วะ', exampleWord: 'වතුර', exampleEn: 'Water', exampleTh: 'น้ำ' },
      { char: 'ස', rom: 'sa', soundEn: 'sa — "s"', soundTh: 'เสียง สะ', exampleWord: 'සුභ', exampleEn: 'Good', exampleTh: 'ดี' },
    ],
    set2: [
      { char: 'ක', rom: 'ka', soundEn: 'ka — "k"', soundTh: 'เสียง กะ', exampleWord: 'කෝපි', exampleEn: 'Coffee', exampleTh: 'กาแฟ' },
      { char: 'න', rom: 'na', soundEn: 'na — "n"', soundTh: 'เสียง นะ', exampleWord: 'නැහැ', exampleEn: 'No', exampleTh: 'ไม่' },
      { char: 'ම', rom: 'ma', soundEn: 'ma — "m"', soundTh: 'เสียง มะ', exampleWord: 'මම', exampleEn: 'I', exampleTh: 'ฉัน' },
      { char: 'ත', rom: 'ta', soundEn: 'ta — "t"', soundTh: 'เสียง ตะ', exampleWord: 'තේ', exampleEn: 'Tea', exampleTh: 'ชา' },
    ],
  },
};

/**
 * Returns a tailored Step-0 Alphabet / Character / Phonics Unit 1 pack for EVERY language in the app!
 */
export function getAlphabetPackForLanguage(langCode: string): LanguageAlphabetPack {
  if (ALPHABET_PACKS[langCode]) return ALPHABET_PACKS[langCode];
  if (langCode === 'zh-TW') return ALPHABET_PACKS.zh;
  if (['uk', 'bg', 'sr'].includes(langCode)) return ALPHABET_PACKS.ru;
  if (langCode === 'ne') return ALPHABET_PACKS.hi;
  if (langCode === 'ur') return ALPHABET_PACKS.ar;

  const lang = getLanguageByCode(langCode);
  const s = lang.starterPhrases;

  // Non-Latin script pack built from EXTRA_SCRIPT_PACKS + authentic starter single words
  const extra = EXTRA_SCRIPT_PACKS[langCode];
  if (extra) {
    const easyWords: AlphabetEntry[] = s
      ? [
          { char: s.hello[0], rom: s.hello[1], soundEn: 'Hello', soundTh: 'สวัสดี', isWord: true, exampleWord: s.hello[0], exampleEn: 'Hello', exampleTh: 'สวัสดี' },
          { char: s.yes[0], rom: s.yes[1], soundEn: 'Yes', soundTh: 'ใช่', isWord: true, exampleWord: s.yes[0], exampleEn: 'Yes', exampleTh: 'ใช่' },
          { char: s.no[0], rom: s.no[1], soundEn: 'No', soundTh: 'ไม่', isWord: true, exampleWord: s.no[0], exampleEn: 'No', exampleTh: 'ไม่' },
          { char: s.water[0], rom: s.water[1], soundEn: 'Water', soundTh: 'น้ำ', isWord: true, exampleWord: s.water[0], exampleEn: 'Water', exampleTh: 'น้ำ' },
          { char: s.thankYou[0], rom: s.thankYou[1], soundEn: 'Thank you', soundTh: 'ขอบคุณ', isWord: true, exampleWord: s.thankYou[0], exampleEn: 'Thank you', exampleTh: 'ขอบคุณ' },
        ]
      : extra.set1;

    return {
      unitTitleEn: `${extra.scriptEn} — First Letters`,
      unitTitleTh: `${extra.scriptTh}พื้นฐาน`,
      unitCategoryEn: extra.scriptEn.replace(' Script', ''),
      unitCategoryTh: extra.scriptTh,
      unitDescEn: `Start gently with ${lang.nameEn} letters & tracing before sentences`,
      unitDescTh: `เริ่มจากตัวอักษรและฝึกเขียน${lang.nameTh}ทีละตัวก่อนเรียนประโยค`,
      hasTracing: true,
      set1TitleEn: `${extra.scriptEn} 1: Core Letters`,
      set1TitleTh: `${extra.scriptTh} 1: ตัวอักษรชุดแรก`,
      set1SubEn: 'Listen & recognize the first essential sounds',
      set1SubTh: 'ฟังและจำเสียงตัวอักษรสำคัญชุดแรก',
      set1: extra.set1,
      set2TitleEn: `${extra.scriptEn} 2: More Key Letters`,
      set2TitleTh: `${extra.scriptTh} 2: ตัวอักษรชุดที่สอง`,
      set2SubEn: 'Expand with 4 more everyday letters',
      set2SubTh: 'เพิ่มตัวอักษรที่ใช้บ่อยอีก 4 ตัว',
      set2: extra.set2,
      set3TitleEn: `${lang.nameEn}: First 1-Word Basics`,
      set3TitleTh: `${lang.nameTh}: คำสั้นง่ายๆ ชุดแรก`,
      set3SubEn: 'Hello, yes, no, water, thank you',
      set3SubTh: 'สวัสดี, ใช่, ไม่, น้ำ, ขอบคุณ',
      set3: easyWords,
    };
  }

  // Universal gentle Latin-script starter pack (vowels + authentic 1-word basics of that language!)
  const wHello = s?.hello ?? ['Hello', 'he-lo'];
  const wYes = s?.yes ?? ['Yes', 'yes'];
  const wNo = s?.no ?? ['No', 'no'];
  const wWater = s?.water ?? ['Water', 'wa-ter'];
  const wThanks = s?.thankYou ?? ['Thank you', 'thank-you'];
  const wPlease = s?.please ?? ['Please', 'pleez'];
  const wBye = s?.goodbye ?? ['Goodbye', 'good-bye'];
  const wCoffee = s?.coffee ?? ['Coffee', 'ko-fee'];

  return {
    unitTitleEn: `${lang.nameEn} Sounds & First Words`,
    unitTitleTh: `เสียงพื้นฐานและคำแรกพบ (${lang.nameTh.replace('ภาษา', '')})`,
    unitCategoryEn: 'Sounds & ABC',
    unitCategoryTh: 'อักษร & เสียง',
    unitDescEn: `Start with ${lang.nameEn} native vowel sounds & ultra-short 1-word basics`,
    unitDescTh: `เริ่มจากเสียงสระต้นฉบับและคำสั้น 1 คำของ${lang.nameTh}ก่อนต่อเป็นประโยค`,
    hasTracing: false,
    set1TitleEn: `${lang.nameEn} 1: Vowels (A・E・I・O・U)`,
    set1TitleTh: `เสียงสระพื้นฐาน: A・E・I・O・U`,
    set1SubEn: `Hear how ${lang.nameEn} pronounces the 5 core vowels`,
    set1SubTh: `ฝึกฟังสำเนียงสระ 5 ตัวใน${lang.nameTh}`,
    set1: [
      { char: 'A', rom: 'a', soundEn: 'Vowel A ("ah")', soundTh: 'สระ A (เสียง อา)', exampleWord: wWater[0], exampleEn: 'Water', exampleTh: 'น้ำ' },
      { char: 'E', rom: 'e', soundEn: 'Vowel E ("eh")', soundTh: 'สระ E (เสียง เอ)', exampleWord: wHello[0], exampleEn: 'Hello', exampleTh: 'สวัสดี' },
      { char: 'I', rom: 'i', soundEn: 'Vowel I ("ee")', soundTh: 'สระ I (เสียง อี)', exampleWord: wYes[0], exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: 'O', rom: 'o', soundEn: 'Vowel O ("oh")', soundTh: 'สระ O (เสียง โอ)', exampleWord: wNo[0], exampleEn: 'No', exampleTh: 'ไม่' },
      { char: 'U', rom: 'u', soundEn: 'Vowel U ("oo")', soundTh: 'สระ U (เสียง อู)', exampleWord: wThanks[0], exampleEn: 'Thank you', exampleTh: 'ขอบคุณ' },
    ],
    set2TitleEn: 'First 4 Easy Words',
    set2TitleTh: '4 คำสั้นแรกพบ (ง่ายมาก)',
    set2SubEn: 'Hello, Yes, No, Water — just 1 word at a time',
    set2SubTh: 'สวัสดี, ใช่, ไม่, น้ำ — จำทีละคำสั้นๆ',
    set2: [
      { char: wHello[0], rom: wHello[1], soundEn: 'Hello', soundTh: 'สวัสดี', isWord: true, exampleWord: wHello[0], exampleEn: 'Hello', exampleTh: 'สวัสดี' },
      { char: wYes[0], rom: wYes[1], soundEn: 'Yes', soundTh: 'ใช่', isWord: true, exampleWord: wYes[0], exampleEn: 'Yes', exampleTh: 'ใช่' },
      { char: wNo[0], rom: wNo[1], soundEn: 'No', soundTh: 'ไม่', isWord: true, exampleWord: wNo[0], exampleEn: 'No', exampleTh: 'ไม่' },
      { char: wWater[0], rom: wWater[1], soundEn: 'Water', soundTh: 'น้ำเปล่า', isWord: true, exampleWord: wWater[0], exampleEn: 'Water', exampleTh: 'น้ำเปล่า' },
    ],
    set3TitleEn: 'Polite Starter Words',
    set3TitleTh: 'คำสุภาพสั้นๆ (ขอบคุณ・กรุณา・ลาก่อน)',
    set3SubEn: 'Thank you, Please, Goodbye, Coffee',
    set3SubTh: 'ขอบคุณ, กรุณา, ลาก่อน, กาแฟ',
    set3: [
      { char: wThanks[0], rom: wThanks[1], soundEn: 'Thank you', soundTh: 'ขอบคุณ', isWord: true, exampleWord: wThanks[0], exampleEn: 'Thank you', exampleTh: 'ขอบคุณ' },
      { char: wPlease[0], rom: wPlease[1], soundEn: 'Please', soundTh: 'กรุณา', isWord: true, exampleWord: wPlease[0], exampleEn: 'Please', exampleTh: 'กรุณา' },
      { char: wBye[0], rom: wBye[1], soundEn: 'Goodbye', soundTh: 'ลาก่อน', isWord: true, exampleWord: wBye[0], exampleEn: 'Goodbye', exampleTh: 'ลาก่อน' },
      { char: wCoffee[0], rom: wCoffee[1], soundEn: 'Hot coffee', soundTh: 'กาแฟร้อน', isWord: true, exampleWord: wCoffee[0], exampleEn: 'Hot coffee', exampleTh: 'กาแฟร้อน' },
    ],
  };
}
