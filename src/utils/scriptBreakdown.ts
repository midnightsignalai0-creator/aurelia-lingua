import type { UILang } from '../types';

export interface ScriptCharChip {
  char: string;
  reading: string;
  gloss?: string;
}

const HIRAGANA: Record<string, [rom: string, th: string]> = {
  あ: ['a', 'อะ'], い: ['i', 'อิ'], う: ['u', 'อุ'], え: ['e', 'เอะ'], お: ['o', 'โอะ'],
  か: ['ka', 'คะ'], き: ['ki', 'คิ'], く: ['ku', 'คุ'], け: ['ke', 'เคะ'], こ: ['ko', 'โคะ'],
  さ: ['sa', 'สะ'], し: ['shi', 'ชิ'], す: ['su', 'สุ'], せ: ['se', 'เสะ'], そ: ['so', 'โสะ'],
  た: ['ta', 'ทะ'], ち: ['chi', 'จิ'], つ: ['tsu', 'สึ'], て: ['te', 'เทะ'], と: ['to', 'โทะ'],
  な: ['na', 'นะ'], に: ['ni', 'นิ'], ぬ: ['nu', 'นุ'], ね: ['ne', 'เนะ'], の: ['no', 'โนะ'],
  は: ['ha', 'ฮะ'], ひ: ['hi', 'ฮิ'], ふ: ['fu', 'ฟุ'], へ: ['he', 'เฮะ'], ほ: ['ho', 'โฮะ'],
  ま: ['ma', 'มะ'], み: ['mi', 'มิ'], む: ['mu', 'มุ'], め: ['me', 'เมะ'], も: ['mo', 'โมะ'],
  や: ['ya', 'ยะ'], ゆ: ['yu', 'ยุ'], よ: ['yo', 'โยะ'],
  ら: ['ra', 'ระ'], り: ['ri', 'ริ'], る: ['ru', 'รุ'], れ: ['re', 'เระ'], ろ: ['ro', 'โระ'],
  わ: ['wa', 'วะ'], を: ['o', 'โอะ'], ん: ['n', 'อึน'],
  が: ['ga', 'กะ'], ぎ: ['gi', 'กิ'], ぐ: ['gu', 'กุ'], げ: ['ge', 'เกะ'], ご: ['go', 'โกะ'],
  ざ: ['za', 'ซะ'], じ: ['ji', 'จิ'], ず: ['zu', 'ซุ'], ぜ: ['ze', 'เซะ'], ぞ: ['zo', 'โซะ'],
  だ: ['da', 'ดะ'], ぢ: ['ji', 'จิ'], づ: ['zu', 'ซุ'], で: ['de', 'เดะ'], ど: ['do', 'โดะ'],
  ば: ['ba', 'บะ'], び: ['bi', 'บิ'], ぶ: ['bu', 'บุ'], べ: ['be', 'เบะ'], ぼ: ['bo', 'โบะ'],
  ぱ: ['pa', 'ปะ'], ぴ: ['pi', 'ปิ'], ぷ: ['pu', 'ปุ'], ぺ: ['pe', 'เปะ'], ぽ: ['po', 'โปะ'],
  っ: ['(pause)', 'หยุดเสียง'], ゃ: ['ya', 'ยะ'], ゅ: ['yu', 'ยุ'], ょ: ['yo', 'โยะ'],
  ー: ['—', 'ลากยาว'],
};

const KATAKANA: Record<string, [rom: string, th: string]> = {
  ア: ['a', 'อะ'], イ: ['i', 'อิ'], ウ: ['u', 'อุ'], エ: ['e', 'เอะ'], オ: ['o', 'โอะ'],
  カ: ['ka', 'คะ'], キ: ['ki', 'คิ'], ク: ['ku', 'คุ'], ケ: ['ke', 'เคะ'], コ: ['ko', 'โคะ'],
  サ: ['sa', 'สะ'], シ: ['shi', 'ชิ'], ス: ['su', 'สุ'], セ: ['se', 'เสะ'], ソ: ['so', 'โสะ'],
  タ: ['ta', 'ทะ'], チ: ['chi', 'จิ'], ツ: ['tsu', 'สึ'], テ: ['te', 'เทะ'], ト: ['to', 'โทะ'],
  ナ: ['na', 'นะ'], ニ: ['ni', 'นิ'], ヌ: ['nu', 'นุ'], ネ: ['ne', 'เนะ'], ノ: ['no', 'โนะ'],
  ハ: ['ha', 'ฮะ'], ヒ: ['hi', 'ฮิ'], フ: ['fu', 'ฟุ'], ヘ: ['he', 'เฮะ'], ホ: ['ho', 'โฮะ'],
  マ: ['ma', 'มะ'], ミ: ['mi', 'มิ'], ム: ['mu', 'มุ'], メ: ['me', 'เมะ'], モ: ['mo', 'โมะ'],
  ヤ: ['ya', 'ยะ'], ユ: ['yu', 'ยุ'], ヨ: ['yo', 'โยะ'],
  ラ: ['ra', 'ระ'], リ: ['ri', 'ริ'], ル: ['ru', 'รุ'], レ: ['re', 'เระ'], ロ: ['ro', 'โระ'],
  ワ: ['wa', 'วะ'], ヲ: ['o', 'โอะ'], ン: ['n', 'อึน'],
  ガ: ['ga', 'กะ'], ギ: ['gi', 'กิ'], グ: ['gu', 'กุ'], ゲ: ['ge', 'เกะ'], ゴ: ['go', 'โกะ'],
  ザ: ['za', 'ซะ'], ジ: ['ji', 'จิ'], ズ: ['zu', 'ซุ'], ゼ: ['ze', 'เซะ'], ゾ: ['zo', 'โซะ'],
  ダ: ['da', 'ดะ'], デ: ['de', 'เดะ'], ド: ['do', 'โดะ'],
  バ: ['ba', 'บะ'], ビ: ['bi', 'บิ'], ブ: ['bu', 'บุ'], ベ: ['be', 'เบะ'], ボ: ['bo', 'โบะ'],
  パ: ['pa', 'ปะ'], ピ: ['pi', 'ปิ'], プ: ['pu', 'ปุ'], ペ: ['pe', 'เปะ'], ポ: ['po', 'โปะ'],
  ュ: ['yu', 'ยุ'], ャ: ['ya', 'ยะ'], ョ: ['yo', 'โยะ'], ッ: ['(pause)', 'หยุดเสียง'],
};

const COMMON_JA_KANJI: Record<string, [rom: string, en: string, th: string]> = {
  一: ['hito', 'one', 'หนึ่ง'], 日: ['nichi', 'day', 'วัน'], 本: ['hon', 'origin', 'เล่ม/ต้น'],
  元: ['gen', 'origin', 'ต้น'], 気: ['ki', 'spirit', 'ใจ/พลัง'], 何: ['nan', 'what', 'อะไร'],
  右: ['migi', 'right', 'ขวา'], 左: ['hidari', 'left', 'ซ้าย'], 駅: ['eki', 'station', 'สถานี'],
  明: ['a', 'bright', 'สว่าง'], 予: ['yo', 'pre-', 'ล่วงหน้า'], 約: ['yaku', 'promise', 'นัด/จอง'],
  会: ['kai', 'meet', 'พบ'], 計: ['kei', 'count', 'คิดเงิน'], 願: ['nega', 'wish', 'ขอ'],
  美: ['utsuku', 'beauty', 'สวย'], 素: ['su', 'pure', 'ดี'], 敵: ['teki', 'lovely', 'วิเศษ'],
  払: ['hara', 'pay', 'จ่าย'], 曲: ['ma', 'turn', 'เลี้ยว'], 旅: ['tabi', 'trip', 'ทริป'],
  楽: ['tano', 'fun', 'สนุก'], 飲: ['no', 'drink', 'ดื่ม'], 物: ['mono', 'thing', 'ของ'],
  料: ['ryou', 'fee/cook', 'ทำ'], 理: ['ri', 'dish', 'อาหาร'], 東: ['tou', 'east', 'ตะวันออก'],
  京: ['kyou', 'capital', 'เมืองหลวง'], 行: ['i', 'go', 'ไป'], 乾: ['kan', 'dry', 'แห้ง'],
  杯: ['pai', 'cup', 'แก้ว'], 済: ['su', 'done', 'เสร็จ'],
};

const COMMON_HANZI: Record<string, [pinyin: string, en: string, th: string]> = {
  你: ['nǐ', 'you', 'คุณ'], 您: ['nín', 'you(pol)', 'ท่าน'], 好: ['hǎo', 'good', 'ดี'],
  谢: ['xiè', 'thank', 'ขอบคุณ'], 謝: ['xiè', 'thank', 'ขอบคุณ'], 是: ['shì', 'yes/is', 'ใช่'],
  水: ['shuǐ', 'water', 'น้ำ'], 早: ['zǎo', 'early', 'เช้า'], 上: ['shàng', 'up', 'บน'],
  对: ['duì', 'right', 'ถูก'], 對: ['duì', 'right', 'ถูก'], 不: ['bù', 'not', 'ไม่'],
  起: ['qǐ', 'rise', 'ขึ้น'], 很: ['hěn', 'very', 'มาก'], 吃: ['chī', 'eat', 'กิน'],
  喝: ['hē', 'drink', 'ดื่ม'], 再: ['zài', 'again', 'อีก'], 见: ['jiàn', 'see', 'เจอ'],
  見: ['jiàn', 'see', 'เจอ'], 吗: ['ma', '?', 'ไหม'], 嗎: ['ma', '?', 'ไหม'],
  请: ['qǐng', 'please', 'เชิญ/ขอ'], 請: ['qǐng', 'please', 'เชิญ/ขอ'],
  问: ['wèn', 'ask', 'ถาม'], 問: ['wèn', 'ask', 'ถาม'], 给: ['gěi', 'give', 'ให้'],
  我: ['wǒ', 'I/me', 'ฉัน'], 喜: ['xǐ', 'like', 'ชอบ'], 欢: ['huān', 'joy', 'ยินดี'],
  这: ['zhè', 'this', 'นี้'], 這: ['zhè', 'this', 'นี้'], 个: ['gè', 'unit', 'อัน'],
  高: ['gāo', 'high', 'สูง'], 兴: ['xìng', 'happy', 'ดีใจ'], 认: ['rèn', 'know', 'รู้จัก'],
  识: ['shi', 'know', 'จำ'], 一: ['yī', 'one', '1'], 二: ['èr', 'two', '2'],
  三: ['sān', 'three', '3'], 杯: ['bēi', 'cup', 'แก้ว'], 热: ['rè', 'hot', 'ร้อน'],
  熱: ['rè', 'hot', 'ร้อน'], 咖: ['kā', 'cof-', 'กา'], 啡: ['fēi', '-fee', 'แฟ'],
  茶: ['chá', 'tea', 'ชา'], 道: ['dào', 'dish', 'จาน'], 菜: ['cài', 'food', 'อาหาร'],
  单: ['dān', 'bill/list', 'ใบ'], 买: ['mǎi', 'buy', 'ซื้อ'], 可: ['kě', 'can', 'ได้'],
  以: ['yǐ', 'by', 'โดย'], 刷: ['shuā', 'swipe', 'รูด'], 卡: ['kǎ', 'card', 'บัตร'],
  没: ['méi', 'no', 'ไม่มี'], 题: ['tí', 'topic', 'ปัญหา'], 酒: ['jiǔ', 'wine', 'โรง'],
  店: ['diàn', 'shop', 'ร้าน'], 预: ['yù', 'pre', 'จอง'], 订: ['dìng', 'book', 'จอง'],
  了: ['le', 'done', 'แล้ว'], 在: ['zài', 'at', 'อยู่'], 哪: ['nǎ', 'where', 'ไหน'],
  里: ['lǐ', 'in', 'ใน'], 多: ['duō', 'much', 'มาก'], 少: ['shǎo', 'few', 'น้อย'],
  钱: ['qián', 'money', 'เงิน'], 要: ['yào', 'want', 'เอา'], 人: ['rén', 'person', 'คน'],
  大: ['dà', 'big', 'ใหญ่'], 小: ['xiǎo', 'small', 'เล็ก'], 山: ['shān', 'mtn', 'ภูเขา'],
  火: ['huǒ', 'fire', 'ไฟ'], 日: ['rì', 'sun', 'วัน'], 月: ['yuè', 'moon', 'เดือน'],
  口: ['kǒu', 'mouth', 'ปาก'], 今: ['jīn', 'now', 'นี้'], 天: ['tiān', 'day', 'วัน'],
  明: ['míng', 'next', 'พรุ่งนี้'], 右: ['yòu', 'right', 'ขวา'], 转: ['zhuǎn', 'turn', 'เลี้ยว'],
  前: ['qián', 'front', 'หน้า'], 面: ['miàn', 'face', 'ด้าน'], 美: ['měi', 'pretty', 'สวย'],
  有: ['yǒu', 'have', 'มี'], 什: ['shén', 'what', 'อะ'], 么: ['me', 'what', 'ไร'],
  想: ['xiǎng', 'want', 'อยาก'], 的: ['de', 'of', 'ของ'], 已: ['yǐ', 'already', 'แล้ว'],
  经: ['jīng', 'pass', 'ผ่าน'], 错: ['cuò', 'wrong', 'ผิด'], 开: ['kāi', 'open', 'เปิด'],
  心: ['xīn', 'heart', 'ใจ'], 现: ['xiàn', 'now', 'สด'], 金: ['jīn', 'gold', 'เงิน'],
  安: ['ān', 'peace', 'สงบ'],
};

// Korean Hangul mathematical syllable decomposer (covers ALL 11,172 Hangul syllables!)
const KO_CHO = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h'];
const KO_JUNG = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i'];
const KO_JONG = ['', 'k', 'k', 'k', 'n', 'n', 'n', 't', 'l', 'l', 'm', 'l', 'l', 'l', 'l', 'l', 'm', 'p', 'p', 't', 't', 'ng', 't', 't', 'k', 't', 'p', 't'];

function readHangulSyllable(ch: string): string | null {
  const code = ch.charCodeAt(0);
  if (code < 0xac00 || code > 0xd7a3) return null;
  const idx = code - 0xac00;
  const c = Math.floor(idx / 588);
  const v = Math.floor((idx % 588) / 28);
  const f = idx % 28;
  return `${KO_CHO[c]}${KO_JUNG[v]}${KO_JONG[f]}`;
}

const CYRILLIC: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'ye', ё: 'yo', ж: 'zh', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'kh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'shch',
  ы: 'y', э: 'e', ю: 'yu', я: 'ya', і: 'i', ї: 'yi', є: 'ye', љ: 'ly', њ: 'ny', ћ: 'ch', ђ: 'dj', ј: 'y',
};

const GREEK: Record<string, string> = {
  α: 'a', ά: 'a', β: 'v', γ: 'g/y', δ: 'dh', ε: 'e', έ: 'e', ζ: 'z', η: 'i', ή: 'i',
  θ: 'th', ι: 'i', ί: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n', ξ: 'ks', ο: 'o', ό: 'o',
  π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'i', ύ: 'i', φ: 'f', χ: 'kh', ψ: 'ps', ω: 'o', ώ: 'o',
};

const ARABIC: Record<string, string> = {
  ا: 'a', أ: 'a', إ: 'i', آ: 'aa', ب: 'b', ت: 't', ة: 'a/t', ث: 'th', ج: 'j',
  ح: 'h', خ: 'kh', د: 'd', ذ: 'dh', ر: 'r', ز: 'z', س: 's', ش: 'sh', ص: 's',
  ض: 'd', ط: 't', ظ: 'z', ع: 'a', غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ک: 'k',
  ل: 'l', م: 'm', ن: 'n', ه: 'h', ہ: 'h', و: 'w/u', ي: 'y/i', ی: 'y/i', ى: 'a',
};

const HEBREW: Record<string, string> = {
  א: 'a', ב: 'b/v', ג: 'g', ד: 'd', ה: 'h', ו: 'v/o', ז: 'z', ח: 'kh', ט: 't',
  י: 'y/i', כ: 'k/kh', ך: 'kh', ל: 'l', מ: 'm', ם: 'm', נ: 'n', ן: 'n', ס: 's',
  ע: 'a', פ: 'p/f', ף: 'f', צ: 'ts', ץ: 'ts', ק: 'k', ר: 'r', ש: 'sh', ת: 't',
};

const DEVANAGARI: Record<string, string> = {
  अ: 'a', आ: 'aa', इ: 'i', ई: 'ee', उ: 'u', ऊ: 'oo', ए: 'e', ऐ: 'ai', ओ: 'o', औ: 'au',
  क: 'k', ख: 'kh', ग: 'g', घ: 'gh', च: 'ch', छ: 'chh', ज: 'j', ट: 't', ड: 'd',
  त: 't', थ: 'th', द: 'd', ध: 'dh', न: 'n', प: 'p', फ: 'ph', ब: 'b', भ: 'bh',
  म: 'm', य: 'y', र: 'r', ल: 'l', व: 'v', श: 'sh', स: 's', ह: 'h',
};

const THAI_CONS: Record<string, string> = {
  ก: 'k', ข: 'kh', ค: 'kh', ง: 'ng', จ: 'ch', ช: 'ch', ซ: 's', ด: 'd', ต: 't',
  ถ: 'th', ท: 'th', ธ: 'th', น: 'n', บ: 'b', ป: 'p', ผ: 'ph', ฝ: 'f', พ: 'ph',
  ฟ: 'f', ม: 'm', ย: 'y', ร: 'r', ล: 'l', ว: 'w', ศ: 's', ส: 's', ห: 'h', อ: 'o', ฮ: 'h',
  า: 'aa', เ: 'e', แ: 'ae', โ: 'o', ไ: 'ai', ใ: 'ai',
};

/**
 * Breaks a real vocabulary word into compact, tappable per-character reading chips
 * ONLY for hard-to-read non-Latin scripts — so learners absorb how to read the script
 * naturally while learning real vocabulary (instead of boring single-letter drills!).
 */
export function getScriptBreakdown(
  text: string,
  langCode: string,
  uiLang: UILang,
  maxChips = 7
): ScriptCharChip[] {
  const clean = text.replace(/[\s.,!?;:'"’‘()\-—_؟،。！？、¿¡]+/g, '');
  if (!clean) return [];

  const chips: ScriptCharChip[] = [];
  const chars = Array.from(clean);

  for (let i = 0; i < chars.length && chips.length < maxChips; i++) {
    const ch = chars[i];
    if (langCode === 'ja') {
      // Combine digraph yoon like きゃ, しゅ, りょ
      const next = chars[i + 1];
      if (next && ['ゃ', 'ゅ', 'ょ', 'ャ', 'ュ', 'ョ'].includes(next)) {
        const base = HIRAGANA[ch] || KATAKANA[ch];
        const glide = HIRAGANA[next] || KATAKANA[next];
        if (base && glide) {
          const comboRom = base[0].replace(/i$/, '') + glide[0];
          chips.push({ char: ch + next, reading: comboRom });
          i++;
          continue;
        }
      }
      // Topic particle は pronounced "wa" inside こんにちは / は
      if (ch === 'は' && (clean === 'こんにちは' || text.includes(' は '))) {
        chips.push({ char: ch, reading: uiLang === 'th' ? 'วะ (wa)' : 'wa' });
        continue;
      }
      const h = HIRAGANA[ch] || KATAKANA[ch];
      if (h) {
        chips.push({ char: ch, reading: uiLang === 'th' ? `${h[1]}·${h[0]}` : h[0] });
        continue;
      }
      const k = COMMON_JA_KANJI[ch];
      if (k) {
        chips.push({ char: ch, reading: k[0], gloss: uiLang === 'th' ? k[2] : k[1] });
      }
    } else if (langCode === 'ko') {
      const r = readHangulSyllable(ch);
      if (r) chips.push({ char: ch, reading: r });
    } else if (langCode === 'zh' || langCode === 'zh-TW') {
      const hz = COMMON_HANZI[ch];
      if (hz) {
        chips.push({ char: ch, reading: hz[0], gloss: uiLang === 'th' ? hz[2] : hz[1] });
      }
    } else if (['ru', 'uk', 'bg', 'sr'].includes(langCode)) {
      const r = CYRILLIC[ch.toLowerCase()];
      if (r) chips.push({ char: ch, reading: r });
    } else if (langCode === 'el') {
      const r = GREEK[ch.toLowerCase()];
      if (r) chips.push({ char: ch, reading: r });
    } else if (langCode === 'ar' || langCode === 'ur') {
      const r = ARABIC[ch];
      if (r) chips.push({ char: ch, reading: r });
    } else if (langCode === 'he') {
      const r = HEBREW[ch];
      if (r) chips.push({ char: ch, reading: r });
    } else if (langCode === 'hi' || langCode === 'ne') {
      const r = DEVANAGARI[ch];
      if (r) chips.push({ char: ch, reading: r });
    } else if (langCode === 'th' && uiLang !== 'th') {
      const r = THAI_CONS[ch];
      if (r) chips.push({ char: ch, reading: r });
    }
  }

  return chips;
}
