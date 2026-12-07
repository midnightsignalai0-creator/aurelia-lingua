import type { PhraseItem } from '../types';

interface EmojiRule {
  keywords: string[];
  emoji: string;
}

const EMOJI_RULES: EmojiRule[] = [
  // Drinks & Café
  { keywords: ['coffee', 'espresso', 'latte', 'café', 'กาแฟ'], emoji: '☕' },
  { keywords: ['water', 'น้ำเปล่า', 'น้ำเย็น', 'cold water'], emoji: '💧' },
  { keywords: ['tea', 'matcha', 'ชา'], emoji: '🍵' },
  { keywords: ['milk', 'นม'], emoji: '🥛' },
  { keywords: ['juice', 'น้ำผลไม้'], emoji: '🧃' },
  { keywords: ['wine', 'ไวน์'], emoji: '🍷' },
  { keywords: ['cheers', 'toast', 'ชนแก้ว'], emoji: '🥂' },

  // Food & Dining
  { keywords: ['breakfast', 'อาหารเช้า'], emoji: '🥐' },
  { keywords: ['bread', 'ขนมปัง'], emoji: '🥖' },
  { keywords: ['rice', 'ข้าว'], emoji: '🍚' },
  { keywords: ['noodle', 'ramen', 'ก๋วยเตี๋ยว'], emoji: '🍜' },
  { keywords: ['fruit', 'apple', 'ผลไม้'], emoji: '🍎' },
  { keywords: ['sweet', 'dessert', 'cake', 'หวาน', 'ขนม'], emoji: '🍰' },
  { keywords: ['spicy', 'เผ็ด'], emoji: '🌶️' },
  { keywords: ['delicious', 'tasty', 'dish', 'food', 'meal', 'specialty', 'อร่อย', 'อาหาร', 'จาน'], emoji: '🍽️' },
  { keywords: ['menu', 'เมนู'], emoji: '📋' },
  { keywords: ['bill', 'check', 'receipt', 'เช็คบิล', 'เก็บเงิน', 'คิดเงิน'], emoji: '🧾' },
  { keywords: ['table', 'seating', 'โต๊ะ'], emoji: '🪑' },

  // Hotel, Shopping & Payment
  { keywords: ['room key', 'key', 'กุญแจ', 'คีย์การ์ด'], emoji: '🔑' },
  { keywords: ['hotel', 'booking', 'reservation', 'check in', 'โรงแรม', 'จอง'], emoji: '🏨' },
  { keywords: ['card', 'pay', 'credit', 'บัตร', 'รูดบัตร'], emoji: '💳' },
  { keywords: ['cash', 'money', 'price', 'how much', 'expensive', 'penny', 'cost', 'ราคา', 'เงิน', 'เท่าไหร่', 'แพง'], emoji: '💰' },
  { keywords: ['bag', 'กระเป๋า'], emoji: '👜' },
  { keywords: ['gift', 'present', 'ของขวัญ'], emoji: '🎁' },
  { keywords: ['shop', 'buy', 'take this', 'warranty', 'ซื้อ'], emoji: '🛍️' },
  { keywords: ['design', 'elegant', 'lovely', 'pretty', 'beautiful', 'magnifique', 'สวย', 'สง่า', 'ดีไซน์'], emoji: '✨' },

  // Travel & Directions
  { keywords: ['airport', 'flight', 'plane', 'สนามบิน', 'เครื่องบิน'], emoji: '✈️' },
  { keywords: ['train', 'station', 'next stop', 'รถไฟ', 'สถานี'], emoji: '🚆' },
  { keywords: ['taxi', 'car', 'แท็กซี่', 'รถ'], emoji: '🚕' },
  { keywords: ['ticket', 'pass', 'ตั๋ว'], emoji: '🎫' },
  { keywords: ['turn right', 'right', 'ขวา'], emoji: '➡️' },
  { keywords: ['turn left', 'left', 'ซ้าย'], emoji: '⬅️' },
  { keywords: ['straight', 'ตรงไป'], emoji: '⬆️' },
  { keywords: ['where', 'near', 'here', 'map', 'path', 'ที่ไหน', 'ใกล้', 'ตรงนี้'], emoji: '📍' },
  { keywords: ['city', 'tokyo', 'seoul', 'paris', 'bangkok', 'เมือง', 'โตเกียว', 'โซล', 'ปารีส', 'กรุงเทพ'], emoji: '🏙️' },
  { keywords: ['trip', 'travel', 'journey', 'voyage', 'เที่ยว', 'เดินทาง'], emoji: '🧳' },

  // Greetings & Social
  { keywords: ['good morning', 'morning', 'อรุณสวัสดิ์', 'เช้า'], emoji: '🌅' },
  { keywords: ['good evening', 'evening', 'ตอนเย็น'], emoji: '🌆' },
  { keywords: ['good night', 'night', 'sleep', 'กลางคืน', 'นอน', 'หลับ'], emoji: '🌙' },
  { keywords: ['hello', 'hi ', 'greeting', 'สวัสดี'], emoji: '👋' },
  { keywords: ['goodbye', 'see you', 'bye', 'later', 'ลาก่อน', 'เจอกัน', 'พบกัน'], emoji: '👋' },
  { keywords: ['thank', 'ขอบคุณ'], emoji: '🙏' },
  { keywords: ['sorry', 'excuse me', 'pardon', 'ขอโทษ'], emoji: '🙇' },
  { keywords: ['please', 'welcome', 'pleasure', 'กรุณา', 'ยินดีต้อนรับ'], emoji: '🤝' },
  { keywords: ['nice to meet', 'delighted', 'friend', 'เพื่อน', 'รู้จัก'], emoji: '🤝' },
  { keywords: ['how are you', 'doing well', 'สบายดี'], emoji: '😊' },
  { keywords: ['love', 'like this', 'favorite', 'preference', 'ชอบ', 'รัก'], emoji: '💚' },
  { keywords: ['agree', 'yes', 'fair enough', 'same page', 'ok', 'ใช่', 'เห็นด้วย'], emoji: '✅' },
  { keywords: ['no problem', 'ไม่เป็นไร'], emoji: '👌' },
  { keywords: ['no', 'not ', 'ไม่ใช่'], emoji: '🚫' },

  // Emotions & Qualities
  { keywords: ['proud', 'success', 'win', 'ภูมิใจ', 'สำเร็จ'], emoji: '🏆' },
  { keywords: ['happy', 'great', 'joy', 'wonderful', 'ดีใจ', 'มีความสุข', 'ดีมาก'], emoji: '😄' },
  { keywords: ['excited', 'ตื่นเต้น'], emoji: '🎉' },
  { keywords: ['calm', 'balance', 'quiet', 'สงบ', 'สมดุล'], emoji: '🌿' },
  { keywords: ['tired', 'rest', 'เหนื่อย', 'พัก'], emoji: '🛋️' },

  // Weather & Nature
  { keywords: ['sun', 'hot', 'warm', 'แดด', 'อาทิตย์', 'ร้อน'], emoji: '☀️' },
  { keywords: ['rain', 'umbrella', 'ฝน'], emoji: '🌧️' },
  { keywords: ['wind', 'sailing', 'ลม'], emoji: '💨' },
  { keywords: ['cold', 'snow', 'ice', 'หนาว', 'เย็น'], emoji: '❄️' },
  { keywords: ['flower', 'garden', 'ดอกไม้'], emoji: '🌸' },
  { keywords: ['sea', 'ocean', 'beach', 'ทะเล'], emoji: '🌊' },
  { keywords: ['view', 'mountain', 'horizon', 'วิว', 'ภูเขา'], emoji: '🏔️' },

  // Home, Objects & Time
  { keywords: ['house', 'home', 'บ้าน'], emoji: '🏡' },
  { keywords: ['room', 'ห้อง'], emoji: '🛏️' },
  { keywords: ['window', 'หน้าต่าง'], emoji: '🪟' },
  { keywords: ['today', 'tomorrow', 'schedule', 'day', 'วันนี้', 'พรุ่งนี้'], emoji: '📅' },
  { keywords: ['time', 'hour', 'clock', 'เวลา', 'โมง'], emoji: '⏰' },

  // Hobbies, Study, Work & Health
  { keywords: ['music', 'song', 'เพลง', 'ดนตรี'], emoji: '🎵' },
  { keywords: ['book', 'read', 'study', 'หนังสือ', 'เรียน', 'อ่าน'], emoji: '📚' },
  { keywords: ['movie', 'film', 'หนัง', 'ภาพยนตร์'], emoji: '🎬' },
  { keywords: ['work', 'office', 'meeting', 'งาน', 'ประชุม'], emoji: '💼' },
  { keywords: ['idea', 'think', 'mind', 'sense', 'คิด', 'ไอเดีย'], emoji: '💡' },
  { keywords: ['goal', 'target', 'mile', 'เป้าหมาย'], emoji: '🎯' },
  { keywords: ['doctor', 'health', 'hospital', 'หมอ', 'สุขภาพ', 'โรงพยาบาล'], emoji: '🩺' },

  // People & Family
  { keywords: ['mother', 'mom', 'แม่'], emoji: '👩' },
  { keywords: ['father', 'dad', 'พ่อ'], emoji: '👨' },
  { keywords: ['sister', 'brother', 'family', 'ครอบครัว', 'พี่', 'น้อง'], emoji: '👨‍👩‍👧‍👦' },
  { keywords: ['name', 'ชื่อ'], emoji: '🪪' },
  { keywords: ['world', 'country', 'โลก', 'ประเทศ'], emoji: '🌍' },
  { keywords: ['language', 'speak', 'ภาษา', 'พูด'], emoji: '🗣️' },
  { keywords: ['recommend', 'suggest', 'แนะนำ'], emoji: '🌟' },

  // Colors & Numbers
  { keywords: ['one', 'two', 'three', 'four', 'five', 'ten', 'หนึ่ง', 'สอง', 'สาม'], emoji: '🔢' },
  { keywords: ['gold', 'ทอง'], emoji: '🪙' },
  { keywords: ['green', 'เขียว'], emoji: '💚' },
  { keywords: ['white', 'ขาว'], emoji: '🤍' },
  { keywords: ['black', 'ดำ'], emoji: '🖤' },
  { keywords: ['flame', 'fire', 'ไฟ'], emoji: '🔥' },
];

/**
 * Returns a relevant crisp visual emoji for a phrase or word so every lesson card
 * feels tangible and easier to memorize (objects, food, travel, places, feelings).
 */
export function getEmojiForPhrase(
  meaningEn: string,
  meaningTh?: string,
  target?: string
): string {
  const hay = ` ${meaningEn} ${meaningTh ?? ''} ${target ?? ''} `.toLowerCase();

  for (const rule of EMOJI_RULES) {
    for (const kw of rule.keywords) {
      if (kw.length <= 2) {
        // Strict word boundary check for tiny words like "no" so "now" / "know" don't false-match
        const re = new RegExp(`(^|[\\s,.!?])${kw}([\\s,.!?]|$)`, 'i');
        if (re.test(hay)) return rule.emoji;
      } else if (hay.includes(kw)) {
        return rule.emoji;
      }
    }
  }

  if (meaningEn.includes('?') || (target && /[?？؟]/.test(target))) {
    return '💬';
  }
  return '✨';
}

export function getEmojiForWord(word: string, meaning?: string): string {
  return getEmojiForPhrase(meaning || word, meaning, word);
}

/**
 * Classifies a phrase into Vocabulary (word), Statement (บอกเล่า), or Question (คำถาม)
 */
export function detectSentenceKind(
  phrase: Pick<PhraseItem, 'meaningEn' | 'target' | 'tokens'>
): 'word' | 'statement' | 'question' {
  const en = phrase.meaningEn.trim();
  const enLow = en.toLowerCase();
  const tgt = phrase.target.trim();

  if (
    en.includes('?') ||
    /[?？؟]/.test(tgt) ||
    /^(how|where|what|which|who|when|why|can i|could|do you|does|is this|are you|may i)\b/.test(
      enLow
    )
  ) {
    return 'question';
  }

  const enWords = en.split(/\s+/).filter(Boolean).length;
  if (phrase.tokens.length >= 3 || enWords >= 3) {
    return 'statement';
  }

  return 'word';
}
