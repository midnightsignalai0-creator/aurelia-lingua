import type { TraceCharacterItem } from '../types';

export const SCRIPT_CHARACTERS: Record<string, TraceCharacterItem[]> = {
  ja: [
    { char: 'あ', romanization: 'a', soundHintEn: 'as in "father"', soundHintTh: 'เสียง "อะ" (สระพื้นฐานฮิรางานะ)', exampleWord: 'ありがとう', exampleMeaningEn: 'Thank you', exampleMeaningTh: 'ขอบคุณ' },
    { char: 'い', romanization: 'i', soundHintEn: 'as in "machine"', soundHintTh: 'เสียง "อิ"', exampleWord: 'いいえ', exampleMeaningEn: 'No', exampleMeaningTh: 'ไม่' },
    { char: 'う', romanization: 'u', soundHintEn: 'as in "flute"', soundHintTh: 'เสียง "อุ"', exampleWord: 'うみ', exampleMeaningEn: 'Sea', exampleMeaningTh: 'ทะเล' },
    { char: 'お', romanization: 'o', soundHintEn: 'as in "more"', soundHintTh: 'เสียง "โอะ"', exampleWord: 'おはよう', exampleMeaningEn: 'Good morning', exampleMeaningTh: 'อรุณสวัสดิ์' },
    { char: '日', romanization: 'nichi / hi', soundHintEn: 'Kanji for Sun / Day', soundHintTh: 'คันจิแปลว่า "ดวงอาทิตย์ / วัน"', exampleWord: '日本', exampleMeaningEn: 'Japan', exampleMeaningTh: 'ประเทศญี่ปุ่น' },
  ],
  ko: [
    { char: '가', romanization: 'ga', soundHintEn: 'g + a (Hangul syllable)', soundHintTh: 'เสียง "คา / กา" (ฮันกึลพื้นฐาน)', exampleWord: '감사합니다', exampleMeaningEn: 'Thank you', exampleMeaningTh: 'ขอบคุณ' },
    { char: '나', romanization: 'na', soundHintEn: 'n + a', soundHintTh: 'เสียง "นา" (แปลว่า ฉัน)', exampleWord: '나라', exampleMeaningEn: 'Country', exampleMeaningTh: 'ประเทศ' },
    { char: '다', romanization: 'da', soundHintEn: 'd + a', soundHintTh: 'เสียง "ทา / ดา"', exampleWord: '다시', exampleMeaningEn: 'Again', exampleMeaningTh: 'อีกครั้ง' },
    { char: '안', romanization: 'an', soundHintEn: 'a + n (Peace / Greeting)', soundHintTh: 'เสียง "อัน" (ขึ้นต้นคำทักทาย)', exampleWord: '안녕하세요', exampleMeaningEn: 'Hello', exampleMeaningTh: 'สวัสดี' },
    { char: '한', romanization: 'han', soundHintEn: 'h + a + n', soundHintTh: 'เสียง "ฮัน" (ภาษาเกาหลี)', exampleWord: '한국어', exampleMeaningEn: 'Korean', exampleMeaningTh: 'ภาษาเกาหลี' },
  ],
  zh: [
    { char: '一', romanization: 'yī', soundHintEn: 'One (single horizontal stroke)', soundHintTh: 'เลข "หนึ่ง" (ขีดแนวนอน 1 เส้น)', exampleWord: '一杯', exampleMeaningEn: 'One cup', exampleMeaningTh: 'หนึ่งแก้ว' },
    { char: '人', romanization: 'rén', soundHintEn: 'Person (two balanced strokes)', soundHintTh: 'แปลว่า "คน" (2 ขีดสมดุล)', exampleWord: '好人', exampleMeaningEn: 'Good person', exampleMeaningTh: 'คนดี' },
    { char: '大', romanization: 'dà', soundHintEn: 'Big / Great', soundHintTh: 'แปลว่า "ใหญ่"', exampleWord: '大家', exampleMeaningEn: 'Everyone', exampleMeaningTh: 'ทุกคน' },
    { char: '你', romanization: 'nǐ', soundHintEn: 'You', soundHintTh: 'แปลว่า "คุณ"', exampleWord: '你好', exampleMeaningEn: 'Hello', exampleMeaningTh: 'สวัสดี' },
    { char: '好', romanization: 'hǎo', soundHintEn: 'Good / Well', soundHintTh: 'แปลว่า "ดี"', exampleWord: '早上好', exampleMeaningEn: 'Good morning', exampleMeaningTh: 'อรุณสวัสดิ์' },
  ],
  'zh-TW': [
    { char: '一', romanization: 'yī', soundHintEn: 'One', soundHintTh: 'หนึ่ง', exampleWord: '一杯', exampleMeaningEn: 'One cup', exampleMeaningTh: 'หนึ่งแก้ว' },
    { char: '人', romanization: 'rén', soundHintEn: 'Person', soundHintTh: 'คน', exampleWord: '人們', exampleMeaningEn: 'People', exampleMeaningTh: 'ผู้คน' },
    { char: '你', romanization: 'nǐ', soundHintEn: 'You', soundHintTh: 'คุณ', exampleWord: '你好', exampleMeaningEn: 'Hello', exampleMeaningTh: 'สวัสดี' },
    { char: '好', romanization: 'hǎo', soundHintEn: 'Good', soundHintTh: 'ดี', exampleWord: '早安', exampleMeaningEn: 'Good morning', exampleMeaningTh: 'อรุณสวัสดิ์' },
  ],
  th: [
    { char: 'ก', romanization: 'ko kai', soundHintEn: 'Unaspirated k/g (first Thai consonant)', soundHintTh: 'ก ไก่ (พยัญชนะตัวแรก)', exampleWord: 'กาแฟ', exampleMeaningEn: 'Coffee', exampleMeaningTh: 'กาแฟ' },
    { char: 'ข', romanization: 'kho khai', soundHintEn: 'Aspirated kh (high class)', soundHintTh: 'ข ไข่', exampleWord: 'ขอบคุณ', exampleMeaningEn: 'Thank you', exampleMeaningTh: 'ขอบคุณ' },
    { char: 'ส', romanization: 'so suea', soundHintEn: 's sound (high class)', soundHintTh: 'ส เสือ', exampleWord: 'สวัสดี', exampleMeaningEn: 'Hello', exampleMeaningTh: 'สวัสดี' },
    { char: 'ม', romanization: 'mo ma', soundHintEn: 'm sound', soundHintTh: 'ม ม้า', exampleWord: 'มาก', exampleMeaningEn: 'Very / Much', exampleMeaningTh: 'มาก' },
    { char: 'น', romanization: 'no nu', soundHintEn: 'n sound', soundHintTh: 'น หนู', exampleWord: 'น้ำ', exampleMeaningEn: 'Water', exampleMeaningTh: 'น้ำ' },
  ],
  ar: [
    { char: 'ا', romanization: 'alif', soundHintEn: 'Long a (vertical stroke)', soundHintTh: 'อักษร "อลิฟ" (เส้นตรงลง)', exampleWord: 'أهلا', exampleMeaningEn: 'Welcome', exampleMeaningTh: 'ยินดีต้อนรับ' },
    { char: 'ب', romanization: 'ba', soundHintEn: 'b sound (one dot below)', soundHintTh: 'เสียง "บ" (มี 1 จุดด้านล่าง)', exampleWord: 'باب', exampleMeaningEn: 'Door', exampleMeaningTh: 'ประตู' },
    { char: 'م', romanization: 'mim', soundHintEn: 'm sound', soundHintTh: 'เสียง "ม"', exampleWord: 'مرحبا', exampleMeaningEn: 'Hello', exampleMeaningTh: 'สวัสดี' },
    { char: 'ش', romanization: 'shin', soundHintEn: 'sh sound (three dots)', soundHintTh: 'เสียง "ช" (มี 3 จุด)', exampleWord: 'شكرا', exampleMeaningEn: 'Thank you', exampleMeaningTh: 'ขอบคุณ' },
  ],
  ru: [
    { char: 'А', romanization: 'a', soundHintEn: 'as in "father"', soundHintTh: 'เสียง "อา"', exampleWord: 'Аптека', exampleMeaningEn: 'Pharmacy', exampleMeaningTh: 'ร้านขายยา' },
    { char: 'Д', romanization: 'd', soundHintEn: 'd sound (Cyrillic D)', soundHintTh: 'เสียง "ด" (อักษรซีริลลิก)', exampleWord: 'Да', exampleMeaningEn: 'Yes', exampleMeaningTh: 'ใช่' },
    { char: 'П', romanization: 'p', soundHintEn: 'p sound (looks like Pi)', soundHintTh: 'เสียง "ป"', exampleWord: 'Привет', exampleMeaningEn: 'Hi', exampleMeaningTh: 'สวัสดี' },
    { char: 'С', romanization: 's', soundHintEn: 's sound (looks like C)', soundHintTh: 'เสียง "ซ / ส"', exampleWord: 'Спасибо', exampleMeaningEn: 'Thank you', exampleMeaningTh: 'ขอบคุณ' },
  ],
  hi: [
    { char: 'अ', romanization: 'a', soundHintEn: 'Short vowel "a"', soundHintTh: 'สระ "อะ" (เทวนาครี)', exampleWord: 'अच्छा', exampleMeaningEn: 'Good', exampleMeaningTh: 'ดี' },
    { char: 'न', romanization: 'na', soundHintEn: 'n sound', soundHintTh: 'เสียง "นะ"', exampleWord: 'नमस्ते', exampleMeaningEn: 'Hello', exampleMeaningTh: 'สวัสดี' },
    { char: 'म', romanization: 'ma', soundHintEn: 'm sound', soundHintTh: 'เสียง "มะ"', exampleWord: 'मदद', exampleMeaningEn: 'Help', exampleMeaningTh: 'ช่วยเหลือ' },
    { char: 'प', romanization: 'pa', soundHintEn: 'p sound', soundHintTh: 'เสียง "ปะ"', exampleWord: 'पानी', exampleMeaningEn: 'Water', exampleMeaningTh: 'น้ำ' },
  ],
  el: [
    { char: 'Α', romanization: 'Alpha (a)', soundHintEn: 'First Greek letter', soundHintTh: 'อัลฟา (เสียง อา)', exampleWord: 'Αγάπη', exampleMeaningEn: 'Love', exampleMeaningTh: 'ความรัก' },
    { char: 'Γ', romanization: 'Gamma (g/y)', soundHintEn: 'Soft g/y sound', soundHintTh: 'แกมมา', exampleWord: 'Γεια', exampleMeaningEn: 'Hello', exampleMeaningTh: 'สวัสดี' },
    { char: 'Ε', romanization: 'Epsilon (e)', soundHintEn: 'Short e', soundHintTh: 'เอปซิลอน (เสียง เอ)', exampleWord: 'Ευχαριστώ', exampleMeaningEn: 'Thank you', exampleMeaningTh: 'ขอบคุณ' },
    { char: 'Ω', romanization: 'Omega (o)', soundHintEn: 'Final Greek letter', soundHintTh: 'โอเมกา (เสียง โอ)', exampleWord: 'Ώρα', exampleMeaningEn: 'Hour / Time', exampleMeaningTh: 'เวลา' },
  ],
  he: [
    { char: 'ש', romanization: 'shin (sh)', soundHintEn: 'sh sound', soundHintTh: 'เสียง "ช"', exampleWord: 'שלום', exampleMeaningEn: 'Hello / Peace', exampleMeaningTh: 'สวัสดี / สันติ' },
    { char: 'ת', romanization: 'tav (t)', soundHintEn: 't sound', soundHintTh: 'เสียง "ท / ต"', exampleWord: 'תודה', exampleMeaningEn: 'Thank you', exampleMeaningTh: 'ขอบคุณ' },
    { char: 'מ', romanization: 'mem (m)', soundHintEn: 'm sound', soundHintTh: 'เสียง "ม"', exampleWord: 'מים', exampleMeaningEn: 'Water', exampleMeaningTh: 'น้ำ' },
    { char: 'כ', romanization: 'kaf (k)', soundHintEn: 'k sound', soundHintTh: 'เสียง "ค"', exampleWord: 'כן', exampleMeaningEn: 'Yes', exampleMeaningTh: 'ใช่' },
  ],
  km: [
    { char: 'ក', romanization: 'ka', soundHintEn: 'First Khmer consonant', soundHintTh: 'พยัญชนะเขมรตัวแรก "กอ"', exampleWord: 'កាហ្វេ', exampleMeaningEn: 'Coffee', exampleMeaningTh: 'กาแฟ' },
    { char: 'ស', romanization: 'sa', soundHintEn: 's sound', soundHintTh: 'เสียง "ซอ / สอ"', exampleWord: 'សួស្តី', exampleMeaningEn: 'Hello', exampleMeaningTh: 'สวัสดี' },
    { char: 'អ', romanization: 'a', soundHintEn: 'Glottal vowel carrier', soundHintTh: 'เสียง "ออ"', exampleWord: 'អរគុណ', exampleMeaningEn: 'Thank you', exampleMeaningTh: 'ขอบคุณ' },
    { char: 'ទ', romanization: 'to', soundHintEn: 't sound', soundHintTh: 'เสียง "ตอ"', exampleWord: 'ទឹក', exampleMeaningEn: 'Water', exampleMeaningTh: 'น้ำ' },
  ],
  my: [
    { char: 'က', romanization: 'ka', soundHintEn: 'First Burmese letter', soundHintTh: 'อักษรพม่าตัวแรก "กะ"', exampleWord: 'ကော်ဖီ', exampleMeaningEn: 'Coffee', exampleMeaningTh: 'กาแฟ' },
    { char: 'မ', romanization: 'ma', soundHintEn: 'm sound', soundHintTh: 'เสียง "มะ"', exampleWord: 'မင်္ဂလာပါ', exampleMeaningEn: 'Hello', exampleMeaningTh: 'สวัสดี' },
    { char: 'ရ', romanization: 'ya / ra', soundHintEn: 'y sound', soundHintTh: 'เสียง "ยะ"', exampleWord: 'ရေ', exampleMeaningEn: 'Water', exampleMeaningTh: 'น้ำ' },
    { char: 'ဟ', romanization: 'ha', soundHintEn: 'h sound', soundHintTh: 'เสียง "หะ"', exampleWord: 'ဟုတ်ကဲ့', exampleMeaningEn: 'Yes', exampleMeaningTh: 'ใช่' },
  ],
};

/**
 * Returns tracing characters for any complex-script language (falls back cleanly to native glyphs if needed)
 */
export function getTraceCharsForLanguage(langCode: string): TraceCharacterItem[] | null {
  if (SCRIPT_CHARACTERS[langCode]) return SCRIPT_CHARACTERS[langCode];
  if (['uk', 'bg', 'sr'].includes(langCode)) return SCRIPT_CHARACTERS.ru;
  if (['ne'].includes(langCode)) return SCRIPT_CHARACTERS.hi;
  if (['ur'].includes(langCode)) return SCRIPT_CHARACTERS.ar;
  if (langCode === 'bn') {
    return [
      { char: 'অ', romanization: 'o', soundHintEn: 'First Bengali vowel', soundHintTh: 'สระเบงกาลีตัวแรก', exampleWord: 'অনেক', exampleMeaningEn: 'Many', exampleMeaningTh: 'มากมาย' },
      { char: 'ন', romanization: 'no', soundHintEn: 'n sound', soundHintTh: 'เสียง "นะ"', exampleWord: 'নমস্কার', exampleMeaningEn: 'Hello', exampleMeaningTh: 'สวัสดี' },
      { char: 'ধ', romanization: 'dho', soundHintEn: 'dh sound', soundHintTh: 'เสียง "ทะ"', exampleWord: 'ধন্যবাদ', exampleMeaningEn: 'Thank you', exampleMeaningTh: 'ขอบคุณ' },
      { char: 'জ', romanization: 'jo', soundHintEn: 'j sound', soundHintTh: 'เสียง "จะ"', exampleWord: 'জল', exampleMeaningEn: 'Water', exampleMeaningTh: 'น้ำ' },
    ];
  }
  if (langCode === 'ta') {
    return [
      { char: 'அ', romanization: 'a', soundHintEn: 'First Tamil vowel', soundHintTh: 'สระทมิฬตัวแรก', exampleWord: 'அம்மா', exampleMeaningEn: 'Mother', exampleMeaningTh: 'แม่' },
      { char: 'வ', romanization: 'va', soundHintEn: 'v sound', soundHintTh: 'เสียง "วะ"', exampleWord: 'வணக்கம்', exampleMeaningEn: 'Hello', exampleMeaningTh: 'สวัสดี' },
      { char: 'ந', romanization: 'na', soundHintEn: 'n sound', soundHintTh: 'เสียง "นะ"', exampleWord: 'நன்றி', exampleMeaningEn: 'Thank you', exampleMeaningTh: 'ขอบคุณ' },
      { char: 'த', romanization: 'ta', soundHintEn: 't sound', soundHintTh: 'เสียง "ตะ"', exampleWord: 'தண்ணீர்', exampleMeaningEn: 'Water', exampleMeaningTh: 'น้ำ' },
    ];
  }
  if (langCode === 'te') {
    return [
      { char: 'అ', romanization: 'a', soundHintEn: 'First Telugu vowel', soundHintTh: 'สระเตลูกูตัวแรก', exampleWord: 'అవును', exampleMeaningEn: 'Yes', exampleMeaningTh: 'ใช่' },
      { char: 'న', romanization: 'na', soundHintEn: 'n sound', soundHintTh: 'เสียง "นะ"', exampleWord: 'నమస్కారం', exampleMeaningEn: 'Hello', exampleMeaningTh: 'สวัสดี' },
      { char: 'ధ', romanization: 'dha', soundHintEn: 'dh sound', soundHintTh: 'เสียง "ทะ"', exampleWord: 'ధన్యవాదాలు', exampleMeaningEn: 'Thank you', exampleMeaningTh: 'ขอบคุณ' },
      { char: 'నీ', romanization: 'nee', soundHintEn: 'nee sound', soundHintTh: 'เสียง "นี"', exampleWord: 'నీరు', exampleMeaningEn: 'Water', exampleMeaningTh: 'น้ำ' },
    ];
  }
  if (langCode === 'si') {
    return [
      { char: 'අ', romanization: 'a', soundHintEn: 'First Sinhala vowel', soundHintTh: 'สระสิงหลตัวแรก', exampleWord: 'ආයුබෝවන්', exampleMeaningEn: 'Hello', exampleMeaningTh: 'สวัสดี' },
      { char: 'ඔ', romanization: 'o', soundHintEn: 'o sound', soundHintTh: 'เสียง "โอะ"', exampleWord: 'ඔව්', exampleMeaningEn: 'Yes', exampleMeaningTh: 'ใช่' },
      { char: 'ව', romanization: 'wa', soundHintEn: 'w sound', soundHintTh: 'เสียง "วะ"', exampleWord: 'වතුර', exampleMeaningEn: 'Water', exampleMeaningTh: 'น้ำ' },
      { char: 'ස්', romanization: 's', soundHintEn: 's sound', soundHintTh: 'เสียง "ส"', exampleWord: 'ස්තූතියි', exampleMeaningEn: 'Thank you', exampleMeaningTh: 'ขอบคุณ' },
    ];
  }
  return null;
}
