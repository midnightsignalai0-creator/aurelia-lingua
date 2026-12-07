import type {
  DialogueQAItem,
  DifficultyLevel,
  ExerciseItem,
  LessonDefinition,
  PhraseItem,
  SectionDefinition,
  UILang,
  UnitDefinition,
} from '../types';
import { getLanguageByCode } from './worldLanguages';
import { getTraceCharsForLanguage } from './scriptCharacters';
import {
  entriesToPhraseItems,
  entriesToTraceChars,
  getAlphabetPackForLanguage,
} from './alphabetFoundations';
import { TEN_SECTIONS_META, TWENTY_UNIT_THEMES } from './sectionBlueprint';
import { getDialogueQAForLanguage } from './dialogueQA';
import { translateBatchViaGoogle, translateViaGoogle } from '../utils/audio';
import { detectSentenceKind } from '../utils/visualEmoji';

type RawPhrase = [
  target: string,
  romanization: string,
  tokens: string[],
  distractors: string[],
  meaningEn: string,
  meaningTh: string,
];

interface CourseBank {
  /** Level 1: Ultra-friendly 1-word core basics (4 items) */
  basics1: RawPhrase[];
  /** Level 2: Gentle 2-word everyday expressions (4 items) */
  basics2: RawPhrase[];
  /** Level 3: Practical 2–3 word starter phrases (4 items) */
  phrases3: RawPhrase[];
  /** Section 2: Café & Food (3–4 words) */
  cafe: RawPhrase[];
  /** Section 2: Shopping & Daily Life (3–4 words) */
  shopping: RawPhrase[];
  /** Section 3: Travel & Hotel */
  travel: RawPhrase[];
  /** Section 3: Social & Conversation */
  social: RawPhrase[];
}

/**
 * Intermediate & Professional English Mastery Bank — automatically served
 * when an English-speaking learner selects the English course!
 */
const INTERMEDIATE_ENGLISH_BANK: CourseBank = {
  basics1: [
    ['Break the ice', 'brayk thuh ais', ['Break', 'the', 'ice'], ['cold', 'glass', 'run'], 'Start a relaxed conversation', 'ละลายพฤติกรรม / เริ่มบทสนทนา'],
    ['Touch base', 'tuch bays', ['Touch', 'base'], ['move', 'line', 'hand'], 'Briefly check in and reconnect', 'ติดต่ออัปเดตสั้นๆ'],
    ['Fair enough', 'fair i-nuf', ['Fair', 'enough'], ['very', 'much', 'true'], 'Reasonable and acceptable', 'ฟังดูมีเหตุผล / เข้าใจได้'],
    ['Make sense', 'mayk sens', ['Make', 'sense'], ['take', 'time', 'clear'], 'Be logical and understandable', 'สมเหตุสมผล / เข้าใจง่าย'],
  ],
  basics2: [
    ['On the same page', 'on thuh saym payj', ['On', 'the', 'same', 'page'], ['next', 'book', 'side'], 'Sharing the same understanding', 'เข้าใจตรงกัน'],
    ['Cut to the chase', 'kut too thuh chays', ['Cut', 'to', 'the', 'chase'], ['walk', 'fast', 'point'], 'Get straight to the main point', 'เข้าประเด็นหลักทันที'],
    ['Meet halfway', 'meet haf-way', ['Meet', 'halfway'], ['go', 'far', 'back'], 'Reach a fair compromise together', 'พบกันครึ่งทาง'],
    ['Keep in mind', 'keep in maind', ['Keep', 'in', 'mind'], ['hold', 'your', 'time'], 'Remember an important detail', 'จำไว้ให้ขึ้นใจ'],
  ],
  phrases3: [
    ['In the long run', 'in thuh long run', ['In', 'the', 'long', 'run'], ['short', 'day', 'fast'], 'Over an extended period of time', 'ในระยะยาว'],
    ['Strike a balance', 'straik uh ba-luns', ['Strike', 'a', 'balance'], ['find', 'line', 'hold'], 'Maintain harmony between two needs', 'สร้างสมดุลให้ลงตัว'],
    ['Read between the lines', 'reed bi-tween thuh lainz', ['Read', 'between', 'the', 'lines'], ['write', 'under', 'words'], 'Sense the unspoken meaning', 'ตีความนัยที่ซ่อนอยู่'],
    ['Go the extra mile', 'goh thuh ek-struh mail', ['Go', 'the', 'extra', 'mile'], ['take', 'long', 'step'], 'Put in exceptional effort', 'ทุ่มเทมากกว่าที่คาดหวัง'],
  ],
  cafe: [
    ['Could we get a table', 'kood wee get uh tay-bul', ['Could', 'we', 'get', 'a', 'table'], ['seat', 'bring', 'order'], 'Polite request for restaurant seating', 'ขอโต๊ะสำหรับนั่งทานอาหาร'],
    ['What is the house specialty', 'wot iz thuh hows spe-shul-tee', ['What', 'is', 'the', 'house', 'specialty'], ['menu', 'chef', 'dish'], 'Asking for the signature dish', 'เมนูซิกเนเจอร์ของร้านคืออะไร'],
    ['I have a slight preference', 'ai hav uh slait pre-fuh-runs', ['I', 'have', 'a', 'slight', 'preference'], ['strong', 'need', 'choice'], 'Politely expressing what you favor', 'ฉันมีตัวเลือกที่ชอบเป็นพิเศษเล็กน้อย'],
    ['Let us split the check', 'let us split thuh chek', ['Let', 'us', 'split', 'the', 'check'], ['pay', 'share', 'bill'], 'Divide the restaurant bill equally', 'หารค่าอาหารกันนะ'],
  ],
  shopping: [
    ['Worth every penny', 'wurth ev-ree pe-nee', ['Worth', 'every', 'penny'], ['cost', 'price', 'gold'], 'Excellent value for its price', 'คุ้มค่าทุกบาททุกสตางค์'],
    ['Built to last', 'bilt too last', ['Built', 'to', 'last'], ['made', 'fast', 'new'], 'Crafted with enduring quality', 'สร้างมาอย่างทนทานใช้ได้นาน'],
    ['Does this come with warranty', 'duz this kum with wo-run-tee', ['Does', 'this', 'come', 'with', 'warranty'], ['have', 'card', 'gift'], 'Asking about product protection', 'สินค้านี้มีการรับประกันไหม'],
    ['Sleep on it first', 'sleep on it furst', ['Sleep', 'on', 'it', 'first'], ['think', 'buy', 'wait'], 'Take a night to decide carefully', 'ขอเก็บไปคิดดูก่อนสักคืน'],
  ],
  travel: [
    ['Off the beaten path', 'of thuh bee-tun path', ['Off', 'the', 'beaten', 'path'], ['main', 'road', 'near'], 'A quiet place few tourists know', 'สถานที่ลับที่ไม่ค่อยมีนักท่องเที่ยว'],
    ['Ahead of schedule', 'uh-hed uv ske-jool', ['Ahead', 'of', 'schedule'], ['late', 'on', 'time'], 'Arriving earlier than planned', 'เร็วกว่ากำหนดการ'],
    ['Smooth sailing from here', 'smooth say-ling from heer', ['Smooth', 'sailing', 'from', 'here'], ['easy', 'trip', 'wind'], 'Easy progress with no obstacles', 'ราบรื่นไร้อุปสรรคต่อจากนี้'],
    ['Broaden your horizons', 'braw-dun yor huh-rai-zunz', ['Broaden', 'your', 'horizons'], ['open', 'world', 'mind'], 'Expand your experience and outlook', 'เปิดโลกทัศน์ให้กว้างขึ้น'],
  ],
  social: [
    ['Take it with a grain of salt', 'tayk it with uh grayn uv sawlt', ['Take', 'it', 'with', 'a', 'grain', 'of', 'salt'], ['piece', 'doubt', 'word'], 'View claims with healthy skepticism', 'ฟังหูไว้หูอย่าเพิ่งเชื่อทั้งหมด'],
    ['Think outside the box', 'thingk owt-said thuh boks', ['Think', 'outside', 'the', 'box'], ['inside', 'new', 'plan'], 'Approach problems creatively', 'คิดนอกกรอบอย่างสร้างสรรค์'],
    ['Keep an open mind', 'keep an oh-pun maind', ['Keep', 'an', 'open', 'mind'], ['clear', 'heart', 'view'], 'Stay receptive to new ideas', 'เปิดใจรับฟังมุมมองใหม่ๆ'],
    ['Actions speak louder', 'ak-shunz speek low-der', ['Actions', 'speak', 'louder'], ['words', 'show', 'better'], 'Deeds reveal more than promises', 'การกระทำสำคัญกว่าคำพูด'],
  ],
};

/**
 * Flagship Banks — Designed with a GENTLE PROGRESSIVE CURVE:
 * basics1 (1 word!) -> basics2 (2 short words) -> phrases3 (2-3 simple words) -> cafe/shopping/travel/social
 */
const FLAGSHIP_BANKS: Record<string, CourseBank> = {
  en: {
    basics1: [
      ['Hello', 'he-loh', ['Hello'], ['Water', 'Yes', 'Coffee'], 'Hello', 'สวัสดี'],
      ['Thank you', 'thangk yoo', ['Thank', 'you'], ['Please', 'No', 'Good'], 'Thank you', 'ขอบคุณ'],
      ['Yes', 'yes', ['Yes'], ['No', 'Hello', 'Water'], 'Yes', 'ใช่'],
      ['Water', 'waw-ter', ['Water'], ['Coffee', 'Tea', 'Yes'], 'Water', 'น้ำ'],
    ],
    basics2: [
      ['Good morning', 'good mor-ning', ['Good', 'morning'], ['night', 'water', 'coffee'], 'Good morning', 'อรุณสวัสดิ์'],
      ['Excuse me', 'ik-skyooz mee', ['Excuse', 'me'], ['thank', 'you', 'yes'], 'Excuse me', 'ขอโทษครับ/ค่ะ'],
      ['Hot coffee', 'hot ko-fee', ['Hot', 'coffee'], ['cold', 'water', 'tea'], 'Hot coffee', 'กาแฟร้อน'],
      ['Very good', 've-ree good', ['Very', 'good'], ['small', 'hot', 'here'], 'Very good', 'ดีมาก'],
    ],
    phrases3: [
      ['How are you', 'how aar yoo', ['How', 'are', 'you'], ['where', 'good', 'coffee'], 'How are you?', 'คุณสบายดีไหม'],
      ['Nice to meet you', 'nais too meet yoo', ['Nice', 'to', 'meet', 'you'], ['see', 'hello', 'morning'], 'Nice to meet you', 'ยินดีที่ได้รู้จัก'],
      ['Water please', 'waw-ter pleez', ['Water', 'please'], ['coffee', 'thank', 'hot'], 'Water, please', 'ขอน้ำหน่อยครับ/ค่ะ'],
      ['I like this', 'ai laik this', ['I', 'like', 'this'], ['want', 'that', 'tea'], 'I like this', 'ฉันชอบอันนี้'],
    ],
    cafe: [
      ['One coffee please', 'wun ko-fee pleez', ['One', 'coffee', 'please'], ['two', 'water', 'bill'], 'One coffee, please', 'ขอกาแฟหนึ่งแก้วครับ/ค่ะ'],
      ['This is delicious', 'this iz di-li-shus', ['This', 'is', 'delicious'], ['hot', 'table', 'tea'], 'This is delicious', 'อันนี้อร่อยมาก'],
      ['The menu please', 'thuh men-yoo pleez', ['The', 'menu', 'please'], ['bill', 'water', 'coffee'], 'The menu, please', 'ขอเมนูหน่อยครับ/ค่ะ'],
      ['The bill please', 'thuh bil pleez', ['The', 'bill', 'please'], ['menu', 'hot', 'tea'], 'The bill, please', 'ขอเช็คบิลด้วยครับ/ค่ะ'],
    ],
    shopping: [
      ['How much is this', 'how much iz this', ['How', 'much', 'is', 'this'], ['where', 'size', 'bag'], 'How much is this?', 'อันนี้ราคาเท่าไหร่'],
      ['Very nice design', 've-ree nais di-zain', ['Very', 'nice', 'design'], ['small', 'price', 'card'], 'Very nice design', 'ดีไซน์สวยมาก'],
      ['Pay by card', 'pay bai kaard', ['Pay', 'by', 'card'], ['cash', 'here', 'blue'], 'Pay by card', 'จ่ายด้วยบัตร'],
      ['I take this one', 'ai tayk this wun', ['I', 'take', 'this', 'one'], ['two', 'see', 'bag'], 'I will take this one', 'ฉันขอรับชิ้นนี้'],
    ],
    travel: [
      ['Where is the hotel', 'wair iz thuh hoh-tel', ['Where', 'is', 'the', 'hotel'], ['train', 'near', 'coffee'], 'Where is the hotel?', 'โรงแรมอยู่ที่ไหน'],
      ['I have a booking', 'ai hav uh boo-king', ['I', 'have', 'a', 'booking'], ['ticket', 'room', 'pass'], 'I have a booking', 'ฉันจองไว้แล้ว'],
      ['Turn right here', 'turn rait heer', ['Turn', 'right', 'here'], ['left', 'walk', 'hotel'], 'Turn right here', 'เลี้ยวขวาตรงนี้'],
      ['This city is lovely', 'this si-tee iz luv-lee', ['This', 'city', 'is', 'lovely'], ['quiet', 'small', 'road'], 'This city is lovely', 'เมืองนี้น่ารักมาก'],
    ],
    social: [
      ['What do you recommend', 'wot doo yoo re-kuh-mend', ['What', 'do', 'you', 'recommend'], ['where', 'want', 'think'], 'What do you recommend?', 'คุณแนะนำอะไรดี'],
      ['See you tomorrow', 'see yoo tuh-mo-roh', ['See', 'you', 'tomorrow'], ['today', 'soon', 'night'], 'See you tomorrow', 'ไว้เจอกันพรุ่งนี้'],
      ['I agree with you', 'ai uh-gree with yoo', ['I', 'agree', 'with', 'you'], ['never', 'think', 'maybe'], 'I agree with you', 'ฉันเห็นด้วยกับคุณ'],
      ['Have a great trip', 'hav uh grayt trip', ['Have', 'a', 'great', 'trip'], ['nice', 'day', 'time'], 'Have a great trip', 'ขอให้เที่ยวให้สนุก'],
    ],
  },

  ja: {
    basics1: [
      ['こんにちは', 'kon-ni-chi-wa', ['こんにちは'], ['ありがとう', 'はい', 'みず'], 'Hello', 'สวัสดี'],
      ['ありがとう', 'a-ri-ga-tou', ['ありがとう'], ['こんにちは', 'いいえ', 'おちゃ'], 'Thank you', 'ขอบคุณ'],
      ['はい', 'ha-i', ['はい'], ['いいえ', 'みず', 'ここ'], 'Yes', 'ใช่ / ครับ / ค่ะ'],
      ['みず', 'mi-zu', ['みず'], ['コーヒー', 'はい', 'ありがとう'], 'Water', 'น้ำเปล่า'],
    ],
    basics2: [
      ['おはよう ございます', 'o-ha-you go-za-i-ma-su', ['おはよう', 'ございます'], ['こんばんは', 'ありがとう', 'はい'], 'Good morning', 'อรุณสวัสดิ์'],
      ['すみません', 'su-mi-ma-sen', ['すみません'], ['ありがとう', 'こんにちは', 'いいえ'], 'Excuse me / Sorry', 'ขอโทษครับ/ค่ะ'],
      ['おいしい です', 'o-i-shi-i de-su', ['おいしい', 'です'], ['あつい', 'みず', 'これ'], 'It is delicious', 'อร่อยครับ/ค่ะ'],
      ['また ね', 'ma-ta ne', ['また', 'ね'], ['はい', 'ここ', 'みず'], 'See you later', 'แล้วเจอกันนะ'],
    ],
    phrases3: [
      ['おげんき ですか', 'o-gen-ki de-su-ka', ['おげんき', 'ですか'], ['ありがとう', 'はい', 'みず'], 'How are you?', 'สบายดีไหมครับ/คะ'],
      ['みず を ください', 'mi-zu o ku-da-sa-i', ['みず', 'を', 'ください'], ['コーヒー', 'おいしい', 'はい'], 'Water, please', 'ขอน้ำหน่อยครับ/ค่ะ'],
      ['これ が すき', 'ko-re ga su-ki', ['これ', 'が', 'すき'], ['あれ', 'みず', 'いいえ'], 'I like this', 'ฉันชอบอันนี้'],
      ['はじめまして', 'ha-ji-me-ma-shi-te', ['はじめまして'], ['ありがとう', 'おはよう', 'さようなら'], 'Nice to meet you', 'ยินดีที่ได้รู้จัก'],
    ],
    cafe: [
      ['コーヒー を 一つ', 'koo-hii o hi-to-tsu', ['コーヒー', 'を', '一つ'], ['みず', 'ふたつ', 'おちゃ'], 'One coffee', 'กาแฟหนึ่งแก้ว'],
      ['これ は おいしい', 'ko-re wa o-i-shi-i', ['これ', 'は', 'おいしい'], ['あつい', 'あれ', 'みず'], 'This is delicious', 'อันนี้อร่อย'],
      ['メニュー を ください', 'me-nyuu o ku-da-sa-i', ['メニュー', 'を', 'ください'], ['みず', 'コーヒー', 'はい'], 'The menu, please', 'ขอเมนูหน่อยครับ/ค่ะ'],
      ['お会計 お願いします', 'o-ka-i-ke-i o-ne-ga-i-shi-ma-su', ['お会計', 'お願いします'], ['ありがとう', 'メニュー', '一つ'], 'The bill, please', 'ขอเช็คบิลด้วยครับ/ค่ะ'],
    ],
    shopping: [
      ['いくら ですか', 'i-ku-ra de-su-ka', ['いくら', 'ですか'], ['どこ', 'いつ', 'これ'], 'How much is it?', 'ราคาเท่าไหร่ครับ/คะ'],
      ['とても 素敵 です', 'to-te-mo su-te-ki de-su', ['とても', '素敵', 'です'], ['たかい', 'ちいさい', 'あれ'], 'It is very lovely', 'สวยมากเลยครับ/ค่ะ'],
      ['カード で 払えます か', 'kaa-do de ha-ra-e-ma-su ka', ['カード', 'で', '払えます', 'か'], ['げんきん', 'かいます', 'みず'], 'Can I pay by card?', 'จ่ายด้วยบัตรได้ไหม'],
      ['これ を ください', 'ko-re o ku-da-sa-i', ['これ', 'を', 'ください'], ['あれ', 'みせて', 'はい'], 'I will take this', 'ขอรับอันนี้ครับ/ค่ะ'],
    ],
    travel: [
      ['ホテル は どこ ですか', 'ho-te-ru wa do-ko de-su-ka', ['ホテル', 'は', 'どこ', 'ですか'], ['えき', 'いくら', 'いつ'], 'Where is the hotel?', 'โรงแรมอยู่ที่ไหน'],
      ['予約 を して います', 'yo-ya-ku o shi-te i-ma-su', ['予約', 'を', 'して', 'います'], ['ちゅうもん', 'かえります', 'まちます'], 'I have a reservation', 'ฉันจองไว้แล้ว'],
      ['右 に 曲がって ください', 'mi-gi ni ma-gat-te ku-da-sa-i', ['右', 'に', '曲がって', 'ください'], ['ひだり', 'まっすぐ', 'そこ'], 'Please turn right', 'กรุณาเลี้ยวขวา'],
      ['東京 は 美しい です', 'tou-kyou wa u-tsu-ku-shi-i de-su', ['東京', 'は', '美しい', 'です'], ['あさ', 'しずか', 'おいしい'], 'Tokyo is beautiful', 'โตเกียวสวยงามมาก'],
    ],
    social: [
      ['おすすめ は 何 ですか', 'o-su-su-me wa nan de-su-ka', ['おすすめ', 'は', '何', 'ですか'], ['どこ', 'だれ', 'いくら'], 'What do you recommend?', 'คุณแนะนำอะไรครับ/คะ'],
      ['また 明日 会いましょう', 'ma-ta a-shi-ta a-i-ma-shou', ['また', '明日', '会いましょう'], ['昨日', 'ここ', 'コーヒー'], 'See you tomorrow', 'พรุ่งนี้เจอกันนะ'],
      ['まったく 同感 です', 'mat-ta-ku dou-kan de-su', ['まったく', '同感', 'です'], ['ちがいます', 'たぶん', 'すごい'], 'I totally agree', 'เห็นด้วยอย่างยิ่ง'],
      ['乾杯 楽しい 旅 を', 'kan-pa-i ta-no-shi-i ta-bi o', ['乾杯', '楽しい', '旅', 'を'], ['ありがとう', 'あさ', 'みず'], 'Cheers to a great trip', 'ชนแก้วแด่ทริปสุดสนุก'],
    ],
  },

  ko: {
    basics1: [
      ['안녕하세요', 'an-nyeong-ha-se-yo', ['안녕하세요'], ['감사합니다', '네', '물'], 'Hello', 'สวัสดี'],
      ['감사합니다', 'gam-sa-ham-ni-da', ['감사합니다'], ['안녕하세요', '아니요', '커피'], 'Thank you', 'ขอบคุณ'],
      ['네', 'ne', ['네'], ['아니요', '물', '여기'], 'Yes', 'ใช่ / ครับ / ค่ะ'],
      ['물', 'mul', ['물'], ['커피', '네', '차'], 'Water', 'น้ำเปล่า'],
    ],
    basics2: [
      ['좋은 아침', 'jo-eun a-chim', ['좋은', '아침'], ['저녁', '물', '커피'], 'Good morning', 'อรุณสวัสดิ์'],
      ['실례합니다', 'sil-lye-ham-ni-da', ['실례합니다'], ['감사합니다', '네', '여기'], 'Excuse me', 'ขอโทษครับ/ค่ะ'],
      ['정말 맛있어요', 'jeong-mal ma-si-sseo-yo', ['정말', '맛있어요'], ['매워요', '물', '아니요'], 'Very delicious', 'อร่อยมาก'],
      ['또 만나요', 'tto man-na-yo', ['또', '만나요'], ['오늘', '네', '물'], 'See you again', 'แล้วพบกันใหม่'],
    ],
    phrases3: [
      ['물 주세요', 'mul ju-se-yo', ['물', '주세요'], ['커피', '네', '맛있어요'], 'Water, please', 'ขอน้ำหน่อยครับ/ค่ะ'],
      ['반갑습니다', 'ban-gap-seum-ni-da', ['반갑습니다'], ['감사합니다', '안녕', '물'], 'Nice to meet you', 'ยินดีที่ได้รู้จัก'],
      ['이거 좋아요', 'i-geo jo-a-yo', ['이거', '좋아요'], ['저거', '물', '아니요'], 'I like this', 'ฉันชอบอันนี้'],
      ['잘 지내요', 'jal ji-nae-yo', ['잘', '지내요'], ['오늘', '커피', '네'], 'I am doing well', 'ฉันสบายดี'],
    ],
    cafe: [
      ['커피 한 잔 주세요', 'keo-pi han jan ju-se-yo', ['커피', '한', '잔', '주세요'], ['물', '두', '차'], 'One coffee, please', 'ขอกาแฟหนึ่งแก้ว'],
      ['이 음식 맛있어요', 'i eum-sik ma-si-sseo-yo', ['이', '음식', '맛있어요'], ['매워요', '물', '저'], 'This food is delicious', 'อาหารนี้อร่อย'],
      ['메뉴판 보여 주세요', 'me-nyu-pan bo-yeo ju-se-yo', ['메뉴판', '보여', '주세요'], ['계산서', '물', '커피'], 'Show me the menu', 'ขอดูเมนูหน่อย'],
      ['계산해 주세요', 'gye-san-hae ju-se-yo', ['계산해', '주세요'], ['주문해', '물', '여기'], 'Check please', 'ขอคิดเงินด้วย'],
    ],
    shopping: [
      ['이거 얼마예요', 'i-geo eol-ma-ye-yo', ['이거', '얼마예요'], ['어디예요', '저거', '물'], 'How much is this?', 'อันนี้ราคาเท่าไหร่'],
      ['너무 예뻐요', 'neo-mu ye-ppeo-yo', ['너무', '예뻐요'], ['작아요', '싸요', '멀어요'], 'It is so pretty', 'สวยมากเลย'],
      ['카드로 결제할게요', 'ka-deu-ro gyeol-je-hal-ge-yo', ['카드로', '결제할게요'], ['현금', '선물', '커피'], 'I will pay by card', 'ขอจ่ายด้วยบัตร'],
      ['이걸로 할게요', 'i-geol-lo hal-ge-yo', ['이걸로', '할게요'], ['저걸로', '볼게요', '가요'], 'I will take this one', 'เอาอันนี้ครับ/ค่ะ'],
    ],
    travel: [
      ['호텔이 어디예요', 'ho-te-ri eo-di-ye-yo', ['호텔이', '어디예요'], ['공항', '언제', '물'], 'Where is the hotel?', 'โรงแรมอยู่ที่ไหน'],
      ['예약했어요', 'ye-ya-kae-sseo-yo', ['예약했어요'], ['취소했어요', '도착했어요', '가요'], 'I made a reservation', 'ฉันจองไว้แล้ว'],
      ['오른쪽으로 가세요', 'o-reun-jjo-geu-ro ga-se-yo', ['오른쪽으로', '가세요'], ['왼쪽으로', '직진', '서세요'], 'Go to the right', 'ไปทางขวาครับ/ค่ะ'],
      ['서울은 아름다워요', 'seo-u-reun a-reum-da-wo-yo', ['서울은', '아름다워요'], ['아침', '바다', '조용해요'], 'Seoul is beautiful', 'โซลงดงามมาก'],
    ],
    social: [
      ['추천 메뉴가 뭐예요', 'chu-cheon me-nyu-ga mwo-ye-yo', ['추천', '메뉴가', '뭐예요'], ['가격', '어디', '시간'], 'What do you recommend?', 'เมนูแนะนำคืออะไร'],
      ['내일 같이 만나요', 'nae-il ga-chi man-na-yo', ['내일', '같이', '만나요'], ['혼자', '어제', '가요'], 'Let us meet tomorrow', 'พรุ่งนี้เจอกันนะ'],
      ['완전 동의해요', 'wan-jeon dong-ui-hae-yo', ['완전', '동의해요'], ['몰라요', '글쎄요', '좋아해요'], 'I totally agree', 'เห็นด้วยสุดๆ'],
      ['즐거운 여행 되세요', 'jeul-geo-un yeo-haeng doe-se-yo', ['즐거운', '여행', '되세요'], ['오늘', '선물', '시작'], 'Have a joyful trip', 'ขอให้เที่ยวอย่างมีความสุข'],
    ],
  },

  th: {
    basics1: [
      ['สวัสดี', 'sa-wat-dee', ['สวัสดี'], ['ขอบคุณ', 'ใช่', 'น้ำ'], 'Hello', 'สวัสดี'],
      ['ขอบคุณ', 'khop-khun', ['ขอบคุณ'], ['สวัสดี', 'ไม่', 'กาแฟ'], 'Thank you', 'ขอบคุณ'],
      ['ใช่', 'chai', ['ใช่'], ['ไม่', 'น้ำ', 'ดี'], 'Yes', 'ใช่'],
      ['น้ำ', 'nam', ['น้ำ'], ['กาแฟ', 'ชา', 'ใช่'], 'Water', 'น้ำ'],
    ],
    basics2: [
      ['สวัสดี ครับ', 'sa-wat-dee khrap', ['สวัสดี', 'ครับ'], ['ขอบคุณ', 'น้ำ', 'ร้อน'], 'Hello (polite)', 'สวัสดีครับ'],
      ['ขอโทษ นะครับ', 'khor-thot na-khrap', ['ขอโทษ', 'นะครับ'], ['ขอบคุณ', 'ใช่', 'ดี'], 'Excuse me / Sorry', 'ขอโทษนะครับ'],
      ['อร่อย มาก', 'a-roi maak', ['อร่อย', 'มาก'], ['เผ็ด', 'น้ำ', 'ไม่'], 'Very delicious', 'อร่อยมาก'],
      ['ไม่ เป็นไร', 'mai pen-rai', ['ไม่', 'เป็นไร'], ['ขอบคุณ', 'ดี', 'ใช่'], 'No problem', 'ไม่เป็นไร'],
    ],
    phrases3: [
      ['คุณ สบายดี ไหม', 'khun sa-bai-dee mai', ['คุณ', 'สบายดี', 'ไหม'], ['หิว', 'น้ำ', 'ไป'], 'How are you?', 'คุณสบายดีไหม'],
      ['ขอ น้ำ เย็น', 'khor nam yen', ['ขอ', 'น้ำ', 'เย็น'], ['ร้อน', 'ชา', 'ใช่'], 'Cold water, please', 'ขอน้ำเย็น'],
      ['ยินดี ที่ได้ รู้จัก', 'yin-dee thee-dai roo-jak', ['ยินดี', 'ที่ได้', 'รู้จัก'], ['ขอบคุณ', 'กาแฟ', 'มาก'], 'Nice to meet you', 'ยินดีที่ได้รู้จัก'],
      ['ฉัน ชอบ อัน นี้', 'chan chop an nee', ['ฉัน', 'ชอบ', 'อัน', 'นี้'], ['ไม่', 'น้ำ', 'ใหญ่'], 'I like this one', 'ฉันชอบอันนี้'],
    ],
    cafe: [
      ['ขอ กาแฟ เย็น ครับ', 'khor kaa-fae yen khrap', ['ขอ', 'กาแฟ', 'เย็น', 'ครับ'], ['ร้อน', 'ชา', 'สอง'], 'Iced coffee, please', 'ขอกาแฟเย็นครับ'],
      ['อาหาร จาน นี้ อร่อย', 'aa-haan jaan nee a-roi', ['อาหาร', 'จาน', 'นี้', 'อร่อย'], ['เผ็ด', 'หวาน', 'เค็ม'], 'This dish is delicious', 'อาหารจานนี้อร่อย'],
      ['ไม่ เผ็ด นะครับ', 'mai phet na-khrap', ['ไม่', 'เผ็ด', 'นะครับ'], ['หวาน', 'มาก', 'ร้อน'], 'Not spicy, please', 'ไม่เผ็ดนะครับ'],
      ['เก็บ เงิน ด้วย ครับ', 'kep ngoen duay khrap', ['เก็บ', 'เงิน', 'ด้วย', 'ครับ'], ['เมนู', 'น้ำ', 'จาน'], 'Check please', 'เก็บเงินด้วยครับ'],
    ],
    shopping: [
      ['อัน นี้ ราคา เท่าไหร่', 'an nee raa-khaa thao-rai', ['อัน', 'นี้', 'ราคา', 'เท่าไหร่'], ['สี', 'ใหญ่', 'สวย'], 'How much is this?', 'อันนี้ราคาเท่าไหร่'],
      ['สวย มาก เลย', 'suay maak loei', ['สวย', 'มาก', 'เลย'], ['แพง', 'ดู', 'เล็ก'], 'So beautiful', 'สวยมากเลย'],
      ['จ่าย บัตร ได้ ไหม', 'jaai bat dai mai', ['จ่าย', 'บัตร', 'ได้', 'ไหม'], ['เงินสด', 'ลด', 'ฟรี'], 'Can I pay by card?', 'จ่ายบัตรได้ไหม'],
      ['ขอ ซื้อ อัน นี้', 'khor sue an nee', ['ขอ', 'ซื้อ', 'อัน', 'นี้'], ['ดู', 'แพง', 'ลด'], 'I will buy this one', 'ขอซื้ออันนี้'],
    ],
    travel: [
      ['โรงแรม อยู่ ที่ ไหน', 'rong-raem yoo thee nai', ['โรงแรม', 'อยู่', 'ที่', 'ไหน'], ['สนามบิน', 'ไกล', 'ใกล้'], 'Where is the hotel?', 'โรงแรมอยู่ที่ไหน'],
      ['ตรง ไป แล้ว เลี้ยว ขวา', 'trong pai laew liaw khwaa', ['ตรง', 'ไป', 'แล้ว', 'เลี้ยว', 'ขวา'], ['ซ้าย', 'หยุด', 'กลับ'], 'Go straight then turn right', 'ตรงไปแล้วเลี้ยวขวา'],
      ['ไป สนามบิน ครับ', 'pai sa-naam-bin khrap', ['ไป', 'สนามบิน', 'ครับ'], ['รถไฟ', 'ใกล้', 'วัน'], 'To the airport, please', 'ไปสนามบินครับ'],
      ['กรุงเทพ สวยงาม มาก', 'krung-thep suay-ngaam maak', ['กรุงเทพ', 'สวยงาม', 'มาก'], ['เช้า', 'เงียบ', 'ทะเล'], 'Bangkok is very beautiful', 'กรุงเทพสวยงามมาก'],
    ],
    social: [
      ['คุณ แนะนำ เมนู ไหน', 'khun nae-nam me-noo nai', ['คุณ', 'แนะนำ', 'เมนู', 'ไหน'], ['ร้าน', 'สี', 'วัน'], 'Which dish do you recommend?', 'คุณแนะนำเมนูไหน'],
      ['พรุ่งนี้ เจอ กัน นะ', 'phrung-nee joe kan na', ['พรุ่งนี้', 'เจอ', 'กัน', 'นะ'], ['วันนี้', 'นอน', 'เรียน'], 'See you tomorrow', 'พรุ่งนี้เจอกันนะ'],
      ['ฉัน เห็นด้วย อย่าง ยิ่ง', 'chan hen-duay yaang ying', ['ฉัน', 'เห็นด้วย', 'อย่าง', 'ยิ่ง'], ['ไม่', 'คิด', 'ลอง'], 'I completely agree', 'ฉันเห็นด้วยอย่างยิ่ง'],
      ['เดินทาง ปลอดภัย นะครับ', 'doen-thaang plot-phai na-khrap', ['เดินทาง', 'ปลอดภัย', 'นะครับ'], ['โชคดี', 'สนุก', 'เร็ว'], 'Have a safe journey', 'เดินทางปลอดภัยนะครับ'],
    ],
  },

  zh: {
    basics1: [
      ['你好', 'nǐ hǎo', ['你好'], ['谢谢', '水', '是'], 'Hello', 'สวัสดี'],
      ['谢谢', 'xiè xie', ['谢谢'], ['你好', '不', '茶'], 'Thank you', 'ขอบคุณ'],
      ['是', 'shì', ['是'], ['不', '水', '好'], 'Yes', 'ใช่'],
      ['水', 'shuǐ', ['水'], ['茶', '咖啡', '是'], 'Water', 'น้ำเปล่า'],
    ],
    basics2: [
      ['早上 好', 'zǎo shang hǎo', ['早上', '好'], ['晚上', '谢谢', '水'], 'Good morning', 'อรุณสวัสดิ์'],
      ['对不起', 'duì bu qǐ', ['对不起'], ['谢谢', '你好', '是'], 'Excuse me / Sorry', 'ขอโทษครับ/ค่ะ'],
      ['很 好吃', 'hěn hǎo chī', ['很', '好吃'], ['辣', '水', '不'], 'Very delicious', 'อร่อยมาก'],
      ['再见', 'zài jiàn', ['再见'], ['你好', '谢谢', '水'], 'Goodbye', 'ลาก่อน'],
    ],
    phrases3: [
      ['你 好 吗', 'nǐ hǎo ma', ['你', '好', '吗'], ['我', '水', '谢谢'], 'How are you?', 'คุณสบายดีไหม'],
      ['请 给 我 水', 'qǐng gěi wǒ shuǐ', ['请', '给', '我', '水'], ['茶', '谢谢', '好'], 'Water, please', 'ขอน้ำหน่อยครับ/ค่ะ'],
      ['我 喜欢 这个', 'wǒ xǐ huan zhè ge', ['我', '喜欢', '这个'], ['那个', '不', '水'], 'I like this', 'ฉันชอบอันนี้'],
      ['很高兴 认识 你', 'hěn gāo xìng rèn shi nǐ', ['很高兴', '认识', '你'], ['再见', '谢谢', '早上'], 'Nice to meet you', 'ยินดีที่ได้รู้จัก'],
    ],
    cafe: [
      ['一杯 热 咖啡', 'yī bēi rè kā fēi', ['一杯', '热', '咖啡'], ['冰', '茶', '水'], 'One hot coffee', 'กาแฟร้อนหนึ่งแก้ว'],
      ['这 道 菜 好吃', 'zhè dào cài hǎo chī', ['这', '道', '菜', '好吃'], ['辣', '甜', '水'], 'This dish is delicious', 'อาหารจานนี้อร่อย'],
      ['请 给 我 菜单', 'qǐng gěi wǒ cài dān', ['请', '给', '我', '菜单'], ['买单', '水', '咖啡'], 'The menu, please', 'ขอเมนูหน่อย'],
      ['服务员 买单', 'fú wù yuán mǎi dān', ['服务员', '买单'], ['菜单', '谢谢', '一杯'], 'Check please', 'เก็บเงินด้วย'],
    ],
    shopping: [
      ['这个 多少 钱', 'zhè ge duō shǎo qián', ['这个', '多少', '钱'], ['那个', '哪里', '什么'], 'How much is this?', 'อันนี้ราคาเท่าไหร่'],
      ['设计 很 优雅', 'shè jì hěn yōu yǎ', ['设计', '很', '优雅'], ['贵', '小', '颜色'], 'Very elegant design', 'ดีไซน์สง่างามมาก'],
      ['可以 刷卡 吗', 'kě yǐ shuā kǎ ma', ['可以', '刷卡', '吗'], ['现金', '买', '看'], 'Can I pay by card?', 'รูดบัตรได้ไหม'],
      ['我 要 这个', 'wǒ yào zhè ge', ['我', '要', '这个'], ['看', '不要', '那个'], 'I will take this', 'ฉันเอาอันนี้'],
    ],
    travel: [
      ['酒店 在 哪里', 'jiǔ diàn zài nǎ lǐ', ['酒店', '在', '哪里'], ['机场', '多少', '这里'], 'Where is the hotel?', 'โรงแรมอยู่ที่ไหน'],
      ['我 已经 预订 了', 'wǒ yǐ jīng yù dìng le', ['我', '已经', '预订', '了'], ['取消', '到达', '等待'], 'I have a reservation', 'ฉันจองไว้แล้ว'],
      ['前面 右转', 'qián miàn yòu zhuǎn', ['前面', '右转'], ['左转', '直走', '后面'], 'Turn right ahead', 'ข้างหน้าเลี้ยวขวา'],
      ['这 座 城市 很 美', 'zhè zuò chéng shì hěn měi', ['这', '座', '城市', '很', '美'], ['安静', '大', '晚上'], 'This city is lovely', 'เมืองนี้สวยมาก'],
    ],
    social: [
      ['你 推荐 什么', 'nǐ tuī jiàn shén me', ['你', '推荐', '什么'], ['喜欢', '哪里', '谁'], 'What do you recommend?', 'คุณแนะนำอะไรดี'],
      ['明天 见面 吧', 'míng tiān jiàn miàn ba', ['明天', '见面', '吧'], ['今天', '回家', '去'], 'Let us meet tomorrow', 'พรุ่งนี้เจอกันนะ'],
      ['我 完全 同意', 'wǒ wán quán tóng yì', ['我', '完全', '同意'], ['不同意', '觉得', '可能'], 'I completely agree', 'ฉันเห็นด้วยอย่างยิ่ง'],
      ['祝 你 旅途 愉快', 'zhù nǐ lǚ tú yú kuài', ['祝', '你', '旅途', '愉快'], ['明天', '朋友', '礼物'], 'Have a pleasant trip', 'ขอให้เดินทางอย่างมีความสุข'],
    ],
  },

  fr: {
    basics1: [
      ['Bonjour', 'bon-zhoor', ['Bonjour'], ['Merci', 'Oui', 'Eau'], 'Hello', 'สวัสดี'],
      ['Merci', 'mer-see', ['Merci'], ['Bonjour', 'Non', 'Café'], 'Thank you', 'ขอบคุณ'],
      ['Oui', 'wee', ['Oui'], ['Non', 'Eau', 'Très'], 'Yes', 'ใช่'],
      ['Eau', 'oh', ['Eau'], ['Café', 'Thé', 'Oui'], 'Water', 'น้ำเปล่า'],
    ],
    basics2: [
      ['Merci beaucoup', 'mer-see boh-koo', ['Merci', 'beaucoup'], ['bonjour', 'non', 'eau'], 'Thank you very much', 'ขอบคุณมาก'],
      ['Excusez moi', 'eks-koo-zay mwah', ['Excusez', 'moi'], ['merci', 'oui', 'café'], 'Excuse me', 'ขอโทษครับ/ค่ะ'],
      ['Très bon', 'treh bohn', ['Très', 'bon'], ['petit', 'eau', 'non'], 'Very good', 'ดีมาก / อร่อยมาก'],
      ['À bientôt', 'ah byahn-toh', ['À', 'bientôt'], ['merci', 'oui', 'ici'], 'See you soon', 'แล้วพบกันเร็วๆ นี้'],
    ],
    phrases3: [
      ['Comment allez vous', 'ko-mahn ta-lay voo', ['Comment', 'allez', 'vous'], ['merci', 'café', 'oui'], 'How are you?', 'คุณสบายดีไหม'],
      ['Un café sil vous plaît', 'uhn ka-fay seel voo pleh', ['Un', 'café', 'sil', 'vous', 'plaît'], ['eau', 'merci', 'deux'], 'One coffee, please', 'ขอกาแฟหนึ่งแก้ว'],
      ['Jaime beaucoup ça', 'zhem boh-koo sah', ['Jaime', 'beaucoup', 'ça'], ['non', 'eau', 'très'], 'I like this a lot', 'ฉันชอบสิ่งนี้มาก'],
      ['Enchanté de vous voir', 'ahn-shahn-tay duh voo vwar', ['Enchanté', 'de', 'vous', 'voir'], ['bonjour', 'merci', 'ici'], 'Delighted to meet you', 'ยินดีที่ได้พบคุณ'],
    ],
    cafe: [
      ['Ce plat est délicieux', 'suh plah eh day-lee-syuh', ['Ce', 'plat', 'est', 'délicieux'], ['chaud', 'vin', 'menu'], 'This dish is delicious', 'อาหารจานนี้อร่อยมาก'],
      ['La carte sil vous plaît', 'la kart seel voo pleh', ['La', 'carte', 'sil', 'vous', 'plaît'], ['addition', 'table', 'eau'], 'The menu, please', 'ขอเมนูด้วย'],
      ['De leau fraîche', 'duh loh fresh', ['De', 'leau', 'fraîche'], ['café', 'chaud', 'thé'], 'Fresh cold water', 'น้ำเย็นสดชื่น'],
      ['Laddition sil vous plaît', 'la-dee-syohn seel voo pleh', ['Laddition', 'sil', 'vous', 'plaît'], ['menu', 'café', 'merci'], 'The bill, please', 'ขอเช็คบิลด้วย'],
    ],
    shopping: [
      ['Combien coûte ceci', 'kohm-byahn koot suh-see', ['Combien', 'coûte', 'ceci'], ['où', 'très', 'non'], 'How much is this?', 'อันนี้ราคาเท่าไหร่'],
      ['Cest très élégant', 'seh treh zay-lay-gahn', ['Cest', 'très', 'élégant'], ['petit', 'prix', 'eau'], 'It is very elegant', 'สง่างามมาก'],
      ['Payer par carte', 'pay-yay par kart', ['Payer', 'par', 'carte'], ['espèces', 'voir', 'ici'], 'Pay by card', 'จ่ายด้วยบัตร'],
      ['Je prends celui ci', 'zhuh prahn suh-lwee see', ['Je', 'prends', 'celui', 'ci'], ['deux', 'là', 'non'], 'I will take this one', 'ฉันขอรับชิ้นนี้'],
    ],
    travel: [
      ['Où est lhôtel', 'oo eh lo-tel', ['Où', 'est', 'lhôtel'], ['gare', 'café', 'près'], 'Where is the hotel?', 'โรงแรมอยู่ที่ไหน'],
      ['Jai une réservation', 'zhay oon ray-zer-va-syohn', ['Jai', 'une', 'réservation'], ['chambre', 'billet', 'ici'], 'I have a reservation', 'ฉันจองไว้แล้ว'],
      ['Tournez à droite', 'toor-nay ah drwat', ['Tournez', 'à', 'droite'], ['gauche', 'tout', 'ici'], 'Turn right', 'เลี้ยวขวา'],
      ['Paris est magnifique', 'pa-ree eh ma-nyee-feek', ['Paris', 'est', 'magnifique'], ['jour', 'petit', 'ville'], 'Paris is magnificent', 'ปารีสงดงามมาก'],
    ],
    social: [
      ['Que recommandez vous', 'kuh ruh-ko-mahn-day voo', ['Que', 'recommandez', 'vous'], ['où', 'voulez', 'pensez'], 'What do you recommend?', 'คุณแนะนำอะไรดี'],
      ['À demain soir', 'ah duh-mahn swar', ['À', 'demain', 'soir'], ['matin', 'ici', 'vite'], 'See you tomorrow evening', 'เจอกันพรุ่งนี้เย็น'],
      ['Je suis daccord', 'zhuh swee da-kor', ['Je', 'suis', 'daccord'], ['non', 'peut', 'jamais'], 'I agree', 'ฉันเห็นด้วย'],
      ['Bon voyage mon ami', 'bohn vwa-yazh mohn na-mee', ['Bon', 'voyage', 'mon', 'ami'], ['soir', 'rêve', 'ici'], 'Have a great trip, friend', 'เดินทางปลอดภัยนะเพื่อน'],
    ],
  },

  es: {
    basics1: [
      ['Hola', 'o-la', ['Hola'], ['Gracias', 'Sí', 'Agua'], 'Hello', 'สวัสดี'],
      ['Gracias', 'gra-syas', ['Gracias'], ['Hola', 'No', 'Café'], 'Thank you', 'ขอบคุณ'],
      ['Sí', 'see', ['Sí'], ['No', 'Agua', 'Bien'], 'Yes', 'ใช่'],
      ['Agua', 'a-gwa', ['Agua'], ['Café', 'Té', 'Sí'], 'Water', 'น้ำเปล่า'],
    ],
    basics2: [
      ['Buenos días', 'bwe-nos dee-as', ['Buenos', 'días'], ['noches', 'agua', 'gracias'], 'Good morning', 'อรุณสวัสดิ์'],
      ['Por favor', 'por fa-vor', ['Por', 'favor'], ['gracias', 'hola', 'sí'], 'Please', 'กรุณา / ได้โปรด'],
      ['Muy rico', 'mwee ree-ko', ['Muy', 'rico'], ['agua', 'no', 'aquí'], 'Very delicious', 'อร่อยมาก'],
      ['Hasta pronto', 'as-ta pron-to', ['Hasta', 'pronto'], ['hola', 'sí', 'café'], 'See you soon', 'แล้วพบกันเร็วๆ นี้'],
    ],
    phrases3: [
      ['Cómo estás', 'ko-mo es-tas', ['Cómo', 'estás'], ['dónde', 'hola', 'bien'], 'How are you?', 'คุณสบายดีไหม'],
      ['Mucho gusto', 'moo-cho goos-to', ['Mucho', 'gusto'], ['gracias', 'agua', 'sí'], 'Nice to meet you', 'ยินดีที่ได้รู้จัก'],
      ['Agua por favor', 'a-gwa por fa-vor', ['Agua', 'por', 'favor'], ['café', 'gracias', 'no'], 'Water, please', 'ขอน้ำหน่อยครับ/ค่ะ'],
      ['Me gusta esto', 'me goos-ta es-to', ['Me', 'gusta', 'esto'], ['eso', 'no', 'agua'], 'I like this', 'ฉันชอบอันนี้'],
    ],
    cafe: [
      ['Un café por favor', 'oon ka-fe por fa-vor', ['Un', 'café', 'por', 'favor'], ['té', 'agua', 'dos'], 'One coffee, please', 'ขอกาแฟหนึ่งแก้ว'],
      ['Está muy delicioso', 'es-ta mwee de-lee-syo-so', ['Está', 'muy', 'delicioso'], ['caliente', 'mesa', 'vino'], 'It is very delicious', 'อร่อยมากเลย'],
      ['El menú por favor', 'el me-noo por fa-vor', ['El', 'menú', 'por', 'favor'], ['cuenta', 'agua', 'café'], 'The menu, please', 'ขอเมนูหน่อย'],
      ['La cuenta por favor', 'la kwen-ta por fa-vor', ['La', 'cuenta', 'por', 'favor'], ['menú', 'mesa', 'gracias'], 'The bill, please', 'ขอเช็คบิลด้วย'],
    ],
    shopping: [
      ['Cuánto cuesta esto', 'kwan-to kwes-ta es-to', ['Cuánto', 'cuesta', 'esto'], ['dónde', 'eso', 'quién'], 'How much is this?', 'อันนี้ราคาเท่าไหร่'],
      ['Es muy elegante', 'es mwee e-le-gan-te', ['Es', 'muy', 'elegante'], ['grande', 'rojo', 'caro'], 'It is very elegant', 'สง่างามมาก'],
      ['Pagar con tarjeta', 'pa-gar kon tar-he-ta', ['Pagar', 'con', 'tarjeta'], ['efectivo', 'ver', 'aquí'], 'Pay by card', 'จ่ายด้วยบัตร'],
      ['Me llevo este', 'me ye-vo es-te', ['Me', 'llevo', 'este'], ['ese', 'dos', 'aquí'], 'I will take this one', 'ฉันขอรับชิ้นนี้'],
    ],
    travel: [
      ['Dónde está el hotel', 'don-de es-ta el o-tel', ['Dónde', 'está', 'el', 'hotel'], ['tren', 'cerca', 'café'], 'Where is the hotel?', 'โรงแรมอยู่ที่ไหน'],
      ['Tengo una reserva', 'ten-go oo-na re-ser-va', ['Tengo', 'una', 'reserva'], ['mesa', 'boleto', 'llave'], 'I have a reservation', 'ฉันจองไว้แล้ว'],
      ['Gira a la derecha', 'hee-ra a la de-re-cha', ['Gira', 'a', 'la', 'derecha'], ['izquierda', 'recto', 'aquí'], 'Turn right', 'เลี้ยวขวา'],
      ['Esta ciudad es bella', 'es-ta syoo-dad es be-ya', ['Esta', 'ciudad', 'es', 'bella'], ['noche', 'calle', 'grande'], 'This city is lovely', 'เมืองนี้สวยมาก'],
    ],
    social: [
      ['Qué me recomiendas', 'ke me re-ko-myen-das', ['Qué', 'me', 'recomiendas'], ['dónde', 'quieres', 'tienes'], 'What do you recommend?', 'คุณแนะนำอะไรดี'],
      ['Nos vemos mañana', 'nos ve-mos ma-nya-na', ['Nos', 'vemos', 'mañana'], ['hoy', 'pronto', 'noche'], 'See you tomorrow', 'เจอกันพรุ่งนี้นะ'],
      ['Estoy de acuerdo', 'es-toy de a-kwer-do', ['Estoy', 'de', 'acuerdo'], ['nunca', 'quizás', 'bien'], 'I agree', 'ฉันเห็นด้วย'],
      ['Buen viaje amigo', 'bwen vya-he a-mee-go', ['Buen', 'viaje', 'amigo'], ['noche', 'aquí', 'pronto'], 'Have a good trip, friend', 'เดินทางปลอดภัยนะเพื่อน'],
    ],
  },

  de: {
    basics1: [
      ['Hallo', 'ha-lo', ['Hallo'], ['Danke', 'Ja', 'Wasser'], 'Hello', 'สวัสดี'],
      ['Danke', 'dan-ke', ['Danke'], ['Hallo', 'Nein', 'Kaffee'], 'Thank you', 'ขอบคุณ'],
      ['Ja', 'ya', ['Ja'], ['Nein', 'Wasser', 'Gut'], 'Yes', 'ใช่'],
      ['Wasser', 'va-ser', ['Wasser'], ['Kaffee', 'Tee', 'Ja'], 'Water', 'น้ำเปล่า'],
    ],
    basics2: [
      ['Guten Morgen', 'goo-ten mor-gen', ['Guten', 'Morgen'], ['Abend', 'Danke', 'Wasser'], 'Good morning', 'อรุณสวัสดิ์'],
      ['Bitte schön', 'bi-te shuhn', ['Bitte', 'schön'], ['Danke', 'Ja', 'Nein'], 'Please / You are welcome', 'กรุณา / ด้วยความยินดี'],
      ['Sehr lecker', 'zayr le-ker', ['Sehr', 'lecker'], ['kalt', 'Wasser', 'Nein'], 'Very delicious', 'อร่อยมาก'],
      ['Bis bald', 'bis balt', ['Bis', 'bald'], ['Hallo', 'Ja', 'hier'], 'See you soon', 'แล้วพบกันเร็วๆ นี้'],
    ],
    phrases3: [
      ['Wie geht es dir', 'vee gayt es deer', ['Wie', 'geht', 'es', 'dir'], ['wo', 'gut', 'Kaffee'], 'How are you?', 'คุณสบายดีไหม'],
      ['Freut mich sehr', 'froyt mikh zayr', ['Freut', 'mich', 'sehr'], ['Danke', 'Hallo', 'ja'], 'Nice to meet you', 'ยินดีที่ได้รู้จัก'],
      ['Wasser bitte', 'va-ser bi-te', ['Wasser', 'bitte'], ['Kaffee', 'Danke', 'nein'], 'Water, please', 'ขอน้ำหน่อยครับ/ค่ะ'],
      ['Das gefällt mir', 'das ge-felt meer', ['Das', 'gefällt', 'mir'], ['nicht', 'hier', 'Tee'], 'I like this', 'ฉันชอบอันนี้'],
    ],
    cafe: [
      ['Einen Kaffee bitte', 'ai-nen ka-fay bi-te', ['Einen', 'Kaffee', 'bitte'], ['Tee', 'Wasser', 'zwei'], 'One coffee, please', 'ขอกาแฟหนึ่งแก้ว'],
      ['Das Essen ist köstlich', 'das e-sen ist kuhst-likh', ['Das', 'Essen', 'ist', 'köstlich'], ['warm', 'Tisch', 'Wein'], 'The food is delicious', 'อาหารอร่อยมาก'],
      ['Die Speisekarte bitte', 'dee shpai-ze-kar-te bi-te', ['Die', 'Speisekarte', 'bitte'], ['Rechnung', 'Wasser', 'hier'], 'The menu, please', 'ขอเมนูด้วย'],
      ['Die Rechnung bitte', 'dee rekh-noong bi-te', ['Die', 'Rechnung', 'bitte'], ['Karte', 'Kaffee', 'Danke'], 'The bill, please', 'ขอเช็คบิลด้วย'],
    ],
    shopping: [
      ['Wie viel kostet das', 'vee feel kos-tet das', ['Wie', 'viel', 'kostet', 'das'], ['wo', 'wer', 'wann'], 'How much is that?', 'อันนี้ราคาเท่าไหร่'],
      ['Sehr stilvoll', 'zayr shteel-fol', ['Sehr', 'stilvoll'], ['groß', 'klein', 'blau'], 'Very stylish', 'มีสไตล์มาก'],
      ['Mit Karte zahlen', 'mit kar-te tsa-len', ['Mit', 'Karte', 'zahlen'], ['bar', 'hier', 'sehen'], 'Pay by card', 'จ่ายด้วยบัตร'],
      ['Ich nehme das', 'ikh nay-me das', ['Ich', 'nehme', 'das'], ['zwei', 'hier', 'nein'], 'I will take this', 'ฉันขอรับอันนี้'],
    ],
    travel: [
      ['Wo ist das Hotel', 'voh ist das ho-tel', ['Wo', 'ist', 'das', 'Hotel'], ['Bahnhof', 'nah', 'Kaffee'], 'Where is the hotel?', 'โรงแรมอยู่ที่ไหน'],
      ['Ich habe reserviert', 'ikh ha-be re-zer-veert', ['Ich', 'habe', 'reserviert'], ['Zimmer', 'Karte', 'hier'], 'I have a reservation', 'ฉันจองไว้แล้ว'],
      ['Rechts abbiegen', 'rekhts ap-bee-gen', ['Rechts', 'abbiegen'], ['links', 'hier', 'gerade'], 'Turn right', 'เลี้ยวขวา'],
      ['Schöne Stadt hier', 'shuh-ne shtat heer', ['Schöne', 'Stadt', 'hier'], ['Nacht', 'ruhig', 'groß'], 'Beautiful city here', 'เมืองนี้สวยมาก'],
    ],
    social: [
      ['Was empfehlen Sie', 'vas em-pfay-len zee', ['Was', 'empfehlen', 'Sie'], ['wo', 'möchten', 'denken'], 'What do you recommend?', 'คุณแนะนำอะไรดี'],
      ['Bis morgen Abend', 'bis mor-gen aa-bent', ['Bis', 'morgen', 'Abend'], ['heute', 'bald', 'hier'], 'See you tomorrow evening', 'เจอกันพรุ่งนี้เย็น'],
      ['Ich stimme zu', 'ikh shti-me tsoo', ['Ich', 'stimme', 'zu'], ['nein', 'vielleicht', 'nie'], 'I agree', 'ฉันเห็นด้วย'],
      ['Gute Reise mein Freund', 'goo-te rai-ze main froynt', ['Gute', 'Reise', 'mein', 'Freund'], ['Abend', 'hier', 'bald'], 'Have a good trip, friend', 'เดินทางปลอดภัยนะเพื่อน'],
    ],
  },

  it: {
    basics1: [
      ['Ciao', 'chow', ['Ciao'], ['Grazie', 'Sì', 'Acqua'], 'Hello', 'สวัสดี'],
      ['Grazie', 'gra-tsye', ['Grazie'], ['Ciao', 'No', 'Caffè'], 'Thank you', 'ขอบคุณ'],
      ['Sì', 'see', ['Sì'], ['No', 'Acqua', 'Bene'], 'Yes', 'ใช่'],
      ['Acqua', 'ak-wa', ['Acqua'], ['Caffè', 'Tè', 'Sì'], 'Water', 'น้ำเปล่า'],
    ],
    basics2: [
      ['Buongiorno', 'bwon-jor-no', ['Buongiorno'], ['grazie', 'sera', 'acqua'], 'Good morning', 'อรุณสวัสดิ์'],
      ['Per favore', 'per fa-vo-re', ['Per', 'favore'], ['grazie', 'ciao', 'sì'], 'Please', 'กรุณา'],
      ['Molto buono', 'mol-to bwo-no', ['Molto', 'buono'], ['caldo', 'acqua', 'no'], 'Very good / tasty', 'อร่อยมาก'],
      ['A presto', 'ah pres-to', ['A', 'presto'], ['ciao', 'sì', 'qui'], 'See you soon', 'แล้วพบกันเร็วๆ นี้'],
    ],
    phrases3: [
      ['Come stai', 'ko-me stai', ['Come', 'stai'], ['dove', 'ciao', 'bene'], 'How are you?', 'คุณสบายดีไหม'],
      ['Piacere di conoscerti', 'pya-che-re dee ko-no-sher-tee', ['Piacere', 'di', 'conoscerti'], ['grazie', 'acqua', 'sì'], 'Nice to meet you', 'ยินดีที่ได้รู้จัก'],
      ['Acqua per favore', 'ak-wa per fa-vo-re', ['Acqua', 'per', 'favore'], ['caffè', 'grazie', 'no'], 'Water, please', 'ขอน้ำหน่อย'],
      ['Mi piace questo', 'mee pya-che kwes-to', ['Mi', 'piace', 'questo'], ['quello', 'no', 'tè'], 'I like this', 'ฉันชอบอันนี้'],
    ],
    cafe: [
      ['Un espresso per favore', 'oon es-pres-so per fa-vo-re', ['Un', 'espresso', 'per', 'favore'], ['tè', 'acqua', 'due'], 'One espresso, please', 'ขอเอสเปรสโซ่หนึ่งแก้ว'],
      ['Questo piatto è squisito', 'kwes-to pya-to eh skwee-zee-to', ['Questo', 'piatto', 'è', 'squisito'], ['caldo', 'vino', 'tavolo'], 'This dish is exquisite', 'อาหารจานนี้อร่อยเลิศ'],
      ['Il menù per favore', 'eel me-noo per fa-vo-re', ['Il', 'menù', 'per', 'favore'], ['conto', 'acqua', 'caffè'], 'The menu, please', 'ขอเมนูด้วย'],
      ['Il conto per favore', 'eel kon-to per fa-vo-re', ['Il', 'conto', 'per', 'favore'], ['menù', 'tavolo', 'grazie'], 'The bill, please', 'ขอเช็คบิลด้วย'],
    ],
    shopping: [
      ['Quanto costa questo', 'kwan-to kos-ta kwes-to', ['Quanto', 'costa', 'questo'], ['dove', 'quello', 'chi'], 'How much is this?', 'อันนี้ราคาเท่าไหร่'],
      ['Davvero elegante', 'da-ve-ro e-le-gan-te', ['Davvero', 'elegante'], ['grande', 'rosso', 'caro'], 'Truly elegant', 'สง่างามมาก'],
      ['Pagare con carta', 'pa-ga-re kon kar-ta', ['Pagare', 'con', 'carta'], ['contanti', 'qui', 'vedere'], 'Pay by card', 'จ่ายด้วยบัตร'],
      ['Prendo questo', 'pren-do kwes-to', ['Prendo', 'questo'], ['quello', 'due', 'qui'], 'I will take this', 'ฉันขอรับอันนี้'],
    ],
    travel: [
      ['Dovè lalbergo', 'do-veh lal-ber-go', ['Dovè', 'lalbergo'], ['stazione', 'vicino', 'caffè'], 'Where is the hotel?', 'โรงแรมอยู่ที่ไหน'],
      ['Ho una prenotazione', 'oh oo-na pre-no-ta-tsyo-ne', ['Ho', 'una', 'prenotazione'], ['camera', 'biglietto', 'chiave'], 'I have a reservation', 'ฉันจองไว้แล้ว'],
      ['Giri a destra', 'jee-ree ah des-tra', ['Giri', 'a', 'destra'], ['sinistra', 'dritto', 'qui'], 'Turn right', 'เลี้ยวขวา'],
      ['Città bellissima', 'chee-ta be-lee-see-ma', ['Città', 'bellissima'], ['notte', 'strada', 'grande'], 'A very beautiful city', 'เมืองที่งดงามมาก'],
    ],
    social: [
      ['Cosa mi consiglia', 'ko-za mee kon-see-lya', ['Cosa', 'mi', 'consiglia'], ['dove', 'vuole', 'pensa'], 'What do you recommend?', 'คุณแนะนำอะไรดี'],
      ['Ci vediamo domani', 'chee ve-dya-mo do-ma-nee', ['Ci', 'vediamo', 'domani'], ['oggi', 'presto', 'sera'], 'See you tomorrow', 'เจอกันพรุ่งนี้'],
      ['Sono daccordo', 'so-no da-kor-do', ['Sono', 'daccordo'], ['mai', 'forse', 'bene'], 'I agree', 'ฉันเห็นด้วย'],
      ['Buon viaggio amico', 'bwon vya-jo a-mee-ko', ['Buon', 'viaggio', 'amico'], ['sera', 'qui', 'presto'], 'Have a good trip, friend', 'เดินทางปลอดภัยนะเพื่อน'],
    ],
  },

  ru: {
    basics1: [
      ['Привет', 'pree-vyet', ['Привет'], ['Спасибо', 'Да', 'Вода'], 'Hello', 'สวัสดี'],
      ['Спасибо', 'spa-see-bo', ['Спасибо'], ['Привет', 'Нет', 'Кофе'], 'Thank you', 'ขอบคุณ'],
      ['Да', 'da', ['Да'], ['Нет', 'Вода', 'Хорошо'], 'Yes', 'ใช่'],
      ['Вода', 'vo-da', ['Вода'], ['Кофе', 'Чай', 'Да'], 'Water', 'น้ำเปล่า'],
    ],
    basics2: [
      ['Доброе утро', 'do-bro-ye oo-tro', ['Доброе', 'утро'], ['вечер', 'спасибо', 'вода'], 'Good morning', 'อรุณสวัสดิ์'],
      ['Извините', 'eez-vee-nee-te', ['Извините'], ['спасибо', 'да', 'привет'], 'Excuse me', 'ขอโทษครับ/ค่ะ'],
      ['Очень вкусно', 'o-chen vkoos-no', ['Очень', 'вкусно'], ['вода', 'нет', 'кофе'], 'Very delicious', 'อร่อยมาก'],
      ['До встречи', 'do vstrye-chee', ['До', 'встречи'], ['привет', 'да', 'здесь'], 'See you soon', 'แล้วพบกันใหม่'],
    ],
    phrases3: [
      ['Как дела', 'kak de-la', ['Как', 'дела'], ['где', 'вода', 'да'], 'How are you?', 'สบายดีไหม'],
      ['Очень приятно', 'o-chen pree-yat-no', ['Очень', 'приятно'], ['спасибо', 'привет', 'нет'], 'Nice to meet you', 'ยินดีที่ได้รู้จัก'],
      ['Воды пожалуйста', 'vo-di po-zha-loo-sta', ['Воды', 'пожалуйста'], ['кофе', 'спасибо', 'да'], 'Water, please', 'ขอน้ำหน่อย'],
      ['Мне нравится это', 'mnye nra-veet-sya e-to', ['Мне', 'нравится', 'это'], ['то', 'нет', 'чай'], 'I like this', 'ฉันชอบอันนี้'],
    ],
    cafe: [
      ['Один кофе пожалуйста', 'o-deen ko-fe po-zha-loo-sta', ['Один', 'кофе', 'пожалуйста'], ['чай', 'вода', 'два'], 'One coffee, please', 'ขอกาแฟหนึ่งแก้ว'],
      ['Это очень вкусно', 'e-to o-chen vkoos-no', ['Это', 'очень', 'вкусно'], ['стол', 'вино', 'меню'], 'This is very delicious', 'อันนี้อร่อยมาก'],
      ['Можно меню пожалуйста', 'mozh-no me-nyoo po-zha-loo-sta', ['Можно', 'меню', 'пожалуйста'], ['счёт', 'вода', 'кофе'], 'May I have the menu?', 'ขอเมนูหน่อยได้ไหม'],
      ['Счёт пожалуйста', 'shyot po-zha-loo-sta', ['Счёт', 'пожалуйста'], ['меню', 'спасибо', 'чай'], 'The bill, please', 'ขอเช็คบิลด้วย'],
    ],
    shopping: [
      ['Сколько это стоит', 'skol-ko e-to sto-eet', ['Сколько', 'это', 'стоит'], ['где', 'кто', 'когда'], 'How much is this?', 'อันนี้ราคาเท่าไหร่'],
      ['Очень красиво', 'o-chen kra-see-vo', ['Очень', 'красиво'], ['большой', 'синий', 'маленький'], 'Very beautiful', 'สวยมาก'],
      ['Оплатить картой', 'o-pla-teet kar-toy', ['Оплатить', 'картой'], ['наличные', 'взять', 'здесь'], 'Pay by card', 'จ่ายด้วยบัตร'],
      ['Я возьму это', 'ya voz-moo e-to', ['Я', 'возьму', 'это'], ['то', 'два', 'вижу'], 'I will take this', 'ฉันขอรับอันนี้'],
    ],
    travel: [
      ['Где находится отель', 'gde na-kho-deet-sya o-tel', ['Где', 'находится', 'отель'], ['вокзал', 'близко', 'кофе'], 'Where is the hotel?', 'โรงแรมอยู่ที่ไหน'],
      ['У меня есть бронь', 'oo me-nya yest bron', ['У', 'меня', 'есть', 'бронь'], ['билет', 'ключ', 'комната'], 'I have a reservation', 'ฉันจองไว้แล้ว'],
      ['Поверните направо', 'po-ver-nee-te na-pra-vo', ['Поверните', 'направо'], ['налево', 'прямо', 'здесь'], 'Turn right', 'เลี้ยวขวา'],
      ['Этот город прекрасен', 'e-tot go-rod pre-kra-sen', ['Этот', 'город', 'прекрасен'], ['ночь', 'тихий', 'большой'], 'This city is wonderful', 'เมืองนี้งดงามมาก'],
    ],
    social: [
      ['Что вы посоветуете', 'shto vi po-so-ve-too-ye-te', ['Что', 'вы', 'посоветуете'], ['где', 'хотите', 'знаете'], 'What do you recommend?', 'คุณแนะนำอะไรดี'],
      ['Увидимся завтра', 'oo-vee-deem-sya zav-tra', ['Увидимся', 'завтра'], ['сегодня', 'утром', 'скоро'], 'See you tomorrow', 'เจอกันพรุ่งนี้'],
      ['Я полностью согласен', 'ya pol-nost-yoo so-gla-sen', ['Я', 'полностью', 'согласен'], ['нет', 'может', 'никогда'], 'I completely agree', 'ฉันเห็นด้วยอย่างยิ่ง'],
      ['Счастливого пути', 'schas-lee-vo-go poo-tee', ['Счастливого', 'пути'], ['вечер', 'друзья', 'здесь'], 'Have a happy journey', 'เดินทางโดยสวัสดิภาพ'],
    ],
  },

  ar: {
    basics1: [
      ['مرحبا', 'mar-ha-ban', ['مرحبا'], ['شكرا', 'نعم', 'ماء'], 'Hello', 'สวัสดี'],
      ['شكرا', 'shuk-ran', ['شكرا'], ['مرحبا', 'لا', 'قهوة'], 'Thank you', 'ขอบคุณ'],
      ['نعم', 'na-am', ['نعم'], ['لا', 'ماء', 'جيد'], 'Yes', 'ใช่'],
      ['ماء', 'maa', ['ماء'], ['قهوة', 'شاي', 'نعم'], 'Water', 'น้ำเปล่า'],
    ],
    basics2: [
      ['صباح الخير', 'sa-baah al-khayr', ['صباح', 'الخير'], ['مساء', 'شكرا', 'ماء'], 'Good morning', 'อรุณสวัสดิ์'],
      ['من فضلك', 'min fad-lik', ['من', 'فضلك'], ['شكرا', 'نعم', 'مرحبا'], 'Please', 'กรุณา'],
      ['لذيذ جدا', 'la-dheedh jid-dan', ['لذيذ', 'جدا'], ['ماء', 'لا', 'هنا'], 'Very delicious', 'อร่อยมาก'],
      ['مع السلامة', 'ma-a as-sa-laa-ma', ['مع', 'السلامة'], ['مرحبا', 'نعم', 'ماء'], 'Goodbye', 'ลาก่อน'],
    ],
    phrases3: [
      ['كيف حالك', 'kay-fa haa-luk', ['كيف', 'حالك'], ['أين', 'ماء', 'نعم'], 'How are you?', 'คุณสบายดีไหม'],
      ['تشرفت بلقائك', 'ta-shar-raf-tu bi-li-qaa-ik', ['تشرفت', 'بلقائك'], ['شكرا', 'مرحبا', 'لا'], 'Nice to meet you', 'ยินดีที่ได้รู้จัก'],
      ['ماء من فضلك', 'maa min fad-lik', ['ماء', 'من', 'فضلك'], ['قهوة', 'شكرا', 'لا'], 'Water, please', 'ขอน้ำหน่อย'],
      ['أحب هذا', 'u-hib-bu haa-dhaa', ['أحب', 'هذا'], ['ذلك', 'لا', 'شاي'], 'I like this', 'ฉันชอบอันนี้'],
    ],
    cafe: [
      ['قهوة من فضلك', 'qah-wa min fad-lik', ['قهوة', 'من', 'فضلك'], ['شاي', 'ماء', 'بارد'], 'Coffee, please', 'ขอกาแฟครับ/ค่ะ'],
      ['هذا الطعام لذيذ', 'haa-dhaa at-ta-aam la-dheedh', ['هذا', 'الطعام', 'لذيذ'], ['حار', 'طاولة', 'قائمة'], 'This food is delicious', 'อาหารนี้อร่อย'],
      ['القائمة من فضلك', 'al-qaa-i-ma min fad-lik', ['القائمة', 'من', 'فضلك'], ['الحساب', 'ماء', 'قهوة'], 'The menu, please', 'ขอเมนูด้วย'],
      ['الحساب من فضلك', 'al-hi-saab min fad-lik', ['الحساب', 'من', 'فضلك'], ['القائمة', 'شكرا', 'شاي'], 'The bill, please', 'ขอเช็คบิลด้วย'],
    ],
    shopping: [
      ['بكم هذا', 'bi-kam haa-dhaa', ['بكم', 'هذا'], ['أين', 'ذلك', 'من'], 'How much is this?', 'อันนี้ราคาเท่าไหร่'],
      ['هذا أنيق جدا', 'haa-dhaa a-neeq jid-dan', ['هذا', 'أنيق', 'جدا'], ['كبير', 'أزرق', 'صغير'], 'This is very elegant', 'สง่างามมาก'],
      ['الدفع بالبطاقة', 'ad-daf bil-bi-taa-qa', ['الدفع', 'بالبطاقة'], ['نقدا', 'هنا', 'أرى'], 'Pay by card', 'จ่ายด้วยบัตร'],
      ['سآخذ هذا', 'sa-aa-khudh haa-dhaa', ['سآخذ', 'هذا'], ['ذلك', 'اثنان', 'لا'], 'I will take this', 'ฉันขอรับอันนี้'],
    ],
    travel: [
      ['أين الفندق', 'ay-na al-fun-duq', ['أين', 'الفندق'], ['المطار', 'قريب', 'قهوة'], 'Where is the hotel?', 'โรงแรมอยู่ที่ไหน'],
      ['لدي حجز', 'la-day-ya hajz', ['لدي', 'حجز'], ['تذكرة', 'مفتاح', 'غرفة'], 'I have a reservation', 'ฉันจองไว้แล้ว'],
      ['اتجه يمينا', 'it-ta-jih ya-mee-nan', ['اتجه', 'يمينا'], ['يسارا', 'مباشرة', 'هنا'], 'Turn right', 'เลี้ยวขวา'],
      ['هذه المدينة جميلة', 'haa-dhi-hi al-ma-dee-na ja-mee-la', ['هذه', 'المدينة', 'جميلة'], ['الليل', 'هادئة', 'كبيرة'], 'This city is beautiful', 'เมืองนี้สวยงามมาก'],
    ],
    social: [
      ['بماذا تنصحني', 'bi-maa-dhaa tan-sa-hu-nee', ['بماذا', 'تنصحني'], ['أين', 'تريد', 'تعرف'], 'What do you recommend?', 'คุณแนะนำอะไรดี'],
      ['أراك غدا', 'a-raa-ka gha-dan', ['أراك', 'غدا'], ['اليوم', 'صباحا', 'قريبا'], 'See you tomorrow', 'เจอกันพรุ่งนี้'],
      ['أوافقك تماما', 'u-waa-fi-qu-ka ta-maa-man', ['أوافقك', 'تماما'], ['لا', 'ربما', 'أبدا'], 'I completely agree', 'ฉันเห็นด้วยอย่างยิ่ง'],
      ['رحلة سعيدة', 'rih-la sa-ee-da', ['رحلة', 'سعيدة'], ['مستقبل', 'صديق', 'مساء'], 'Have a happy journey', 'ขอให้เดินทางอย่างมีความสุข'],
    ],
  },

  vi: {
    basics1: [
      ['Xin chào', 'sin chow', ['Xin', 'chào'], ['Cảm', 'Vâng', 'Nước'], 'Hello', 'สวัสดี'],
      ['Cảm ơn', 'kam on', ['Cảm', 'ơn'], ['Xin', 'Không', 'Trà'], 'Thank you', 'ขอบคุณ'],
      ['Vâng', 'vung', ['Vâng'], ['Không', 'Nước', 'Tốt'], 'Yes', 'ใช่'],
      ['Nước', 'nwok', ['Nước'], ['Cà', 'Trà', 'Vâng'], 'Water', 'น้ำเปล่า'],
    ],
    basics2: [
      ['Chào buổi sáng', 'chow bwoy sang', ['Chào', 'buổi', 'sáng'], ['tối', 'nước', 'cảm'], 'Good morning', 'อรุณสวัสดิ์'],
      ['Xin lỗi', 'sin loy', ['Xin', 'lỗi'], ['cảm', 'ơn', 'vâng'], 'Excuse me / Sorry', 'ขอโทษครับ/ค่ะ'],
      ['Rất ngon', 'zut ngon', ['Rất', 'ngon'], ['cay', 'nước', 'không'], 'Very delicious', 'อร่อยมาก'],
      ['Tạm biệt', 'tam byet', ['Tạm', 'biệt'], ['xin', 'chào', 'vâng'], 'Goodbye', 'ลาก่อน'],
    ],
    phrases3: [
      ['Bạn khỏe không', 'ban kwe khong', ['Bạn', 'khỏe', 'không'], ['đâu', 'nước', 'vâng'], 'How are you?', 'คุณสบายดีไหม'],
      ['Rất vui gặp bạn', 'zut vwee gap ban', ['Rất', 'vui', 'gặp', 'bạn'], ['tạm', 'biệt', 'trà'], 'Nice to meet you', 'ยินดีที่ได้พบคุณ'],
      ['Cho tôi nước', 'cho toy nwok', ['Cho', 'tôi', 'nước'], ['trà', 'cảm', 'không'], 'Water, please', 'ขอน้ำหน่อย'],
      ['Tôi thích cái này', 'toy tik kai nay', ['Tôi', 'thích', 'cái', 'này'], ['kia', 'không', 'trà'], 'I like this', 'ฉันชอบอันนี้'],
    ],
    cafe: [
      ['Một cà phê đá', 'mot ka fe da', ['Một', 'cà', 'phê', 'đá'], ['trà', 'nóng', 'hai'], 'One iced coffee', 'กาแฟเย็นหนึ่งแก้ว'],
      ['Món này rất ngon', 'mon nay zut ngon', ['Món', 'này', 'rất', 'ngon'], ['cay', 'nóng', 'bàn'], 'This dish is delicious', 'อาหารจานนี้อร่อยมาก'],
      ['Cho xem thực đơn', 'cho sem thuk don', ['Cho', 'xem', 'thực', 'đơn'], ['tính', 'tiền', 'nước'], 'Show me the menu', 'ขอดูเมนูหน่อย'],
      ['Tính tiền nhé', 'tin tyen nye', ['Tính', 'tiền', 'nhé'], ['thực', 'đơn', 'trà'], 'Check please', 'ขอคิดเงินด้วย'],
    ],
    shopping: [
      ['Cái này bao nhiêu', 'kai nay bow nyew', ['Cái', 'này', 'bao', 'nhiêu'], ['ở', 'đâu', 'kia'], 'How much is this?', 'อันนี้ราคาเท่าไหร่'],
      ['Thật sang trọng', 'that sang chong', ['Thật', 'sang', 'trọng'], ['nhỏ', 'đỏ', 'rẻ'], 'Truly luxurious', 'หรูหรามาก'],
      ['Trả bằng thẻ', 'cha bang the', ['Trả', 'bằng', 'thẻ'], ['tiền', 'mặt', 'mua'], 'Pay by card', 'จ่ายด้วยบัตร'],
      ['Tôi lấy cái này', 'toy lay kai nay', ['Tôi', 'lấy', 'cái', 'này'], ['kia', 'hai', 'xem'], 'I will take this', 'ฉันขอรับอันนี้'],
    ],
    travel: [
      ['Khách sạn ở đâu', 'khak san o dow', ['Khách', 'sạn', 'ở', 'đâu'], ['sân', 'bay', 'gần'], 'Where is the hotel?', 'โรงแรมอยู่ที่ไหน'],
      ['Tôi đã đặt phòng', 'toy da dat fong', ['Tôi', 'đã', 'đặt', 'phòng'], ['vé', 'chìa', 'khóa'], 'I booked a room', 'ฉันจองห้องไว้แล้ว'],
      ['Rẽ phải ở đây', 'ze fai o day', ['Rẽ', 'phải', 'ở', 'đây'], ['trái', 'thẳng', 'kia'], 'Turn right here', 'เลี้ยวขวาตรงนี้'],
      ['Thành phố rất đẹp', 'tan fo zut dep', ['Thành', 'phố', 'rất', 'đẹp'], ['đêm', 'yên', 'lớn'], 'The city is very pretty', 'เมืองนี้สวยมาก'],
    ],
    social: [
      ['Bạn gợi ý món nào', 'ban goy ee mon now', ['Bạn', 'gợi', 'ý', 'món', 'nào'], ['ở', 'đâu', 'thích'], 'What do you recommend?', 'คุณแนะนำเมนูไหนดี'],
      ['Ngày mai gặp nhé', 'ngay mai gap nye', ['Ngày', 'mai', 'gặp', 'nhé'], ['hôm', 'nay', 'tối'], 'See you tomorrow', 'พรุ่งนี้เจอกันนะ'],
      ['Tôi đồng ý', 'toy dong ee', ['Tôi', 'đồng', 'ý'], ['không', 'nghĩ', 'có'], 'I agree', 'ฉันเห็นด้วย'],
      ['Chúc chuyến đi vui vẻ', 'chook chwyen dee vwee ve', ['Chúc', 'chuyến', 'đi', 'vui', 'vẻ'], ['bạn', 'ngày', 'đây'], 'Have a joyful trip', 'ขอให้เที่ยวอย่างมีความสุข'],
    ],
  },
};

function toPhraseItems(langCode: string, prefix: string, raws: RawPhrase[]): PhraseItem[] {
  return raws.map((r, i) => ({
    id: `${langCode}-${prefix}-${i}`,
    target: r[0],
    romanization: r[1],
    tokens: r[2],
    distractors: r[3],
    meaningEn: r[4],
    meaningTh: r[5],
  }));
}

function tokenizeSmart(text: string): string[] {
  const parts = text.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return parts;
  return [text.trim()];
}

function buildUniversalBank(langCode: string): CourseBank {
  const lang = getLanguageByCode(langCode);
  const s = lang.starterPhrases!;

  const make = (pair: [string, string], distractors: string[], en: string, th: string): RawPhrase => [
    pair[0],
    pair[1],
    tokenizeSmart(pair[0]),
    distractors.filter((d) => d && d !== pair[0]),
    en,
    th,
  ];

  const dA = [tokenizeSmart(s.water[0])[0], tokenizeSmart(s.no[0])[0], tokenizeSmart(s.goodbye[0])[0]];
  const dB = [tokenizeSmart(s.coffee[0])[0], tokenizeSmart(s.yes[0])[0], tokenizeSmart(s.hello[0])[0]];

  return {
    basics1: [
      make(s.hello, dA, 'Hello', 'สวัสดี'),
      make(s.thankYou, dB, 'Thank you', 'ขอบคุณ'),
      make(s.yes, dA, 'Yes', 'ใช่'),
      make(s.water, dB, 'Water', 'น้ำเปล่า'),
    ],
    basics2: [
      make(s.goodMorning, dB, 'Good morning', 'อรุณสวัสดิ์'),
      make(s.please, dA, 'Please', 'กรุณา / ได้โปรด'),
      make(s.no, dB, 'No', 'ไม่'),
      make(s.goodbye, dA, 'Goodbye', 'ลาก่อน'),
    ],
    phrases3: [
      make(s.howAreYou, dA, 'How are you?', 'คุณสบายดีไหม'),
      make(s.excuseMe, dB, 'Excuse me', 'ขอโทษครับ/ค่ะ'),
      make(s.iLoveThis, dA, 'I like this', 'ฉันชอบอันนี้'),
      make(s.niceToMeetYou, dB, 'Nice to meet you', 'ยินดีที่ได้รู้จัก'),
    ],
    cafe: [
      make(s.coffee, dA, 'Hot coffee', 'กาแฟร้อน'),
      make(s.water, dB, 'Water', 'น้ำเปล่า'),
      make(s.delicious, dA, 'Very delicious', 'อร่อยมาก'),
      make(s.thankYou, dB, 'Thank you', 'ขอบคุณครับ/ค่ะ'),
    ],
    shopping: [
      make(s.oneTwoThree, dA, 'One, two, three', 'หนึ่ง สอง สาม'),
      make(s.iLoveThis, dB, 'I like this', 'ฉันชอบชิ้นนี้'),
      make(s.yes, dA, 'Yes', 'ใช่'),
      make(s.please, dB, 'Please', 'กรุณา'),
    ],
    travel: [
      make(s.whereIsHotel, dA, 'Where is the hotel?', 'โรงแรมอยู่ที่ไหน'),
      make(s.excuseMe, dB, 'Excuse me', 'ขอโทษครับ ขอถามทาง'),
      make(s.goodMorning, dA, 'Good morning', 'อรุณสวัสดิ์'),
      make(s.goodbye, dB, 'Goodbye', 'ลาก่อน'),
    ],
    social: [
      make(s.howAreYou, dB, 'How are you?', 'วันนี้เป็นอย่างไรบ้าง'),
      make(s.delicious, dA, 'Very delicious', 'อร่อยมาก'),
      make(s.niceToMeetYou, dB, 'Nice to meet you', 'ยินดีที่ได้รู้จัก'),
      make(s.thankYou, dA, 'Thank you very much', 'ขอบคุณมากครับ/ค่ะ'),
    ],
  };
}

/**
 * Generates structured Sections & Lessons tailored to:
 * - Target language (langCode)
 * - Learner's native language (uiLang): e.g., English speaker studying English gets INTERMEDIATE ENGLISH automatically!
 * - Complex-script languages automatically include a Dotted-Line Character Tracing Lesson in Section 1!
 */
export function getSectionsForLanguage(
  langCode: string,
  uiLang: UILang = 'th'
): SectionDefinition[] {
  const isIntermediateEnglish = langCode === 'en' && uiLang === 'en';
  const bank = isIntermediateEnglish
    ? INTERMEDIATE_ENGLISH_BANK
    : FLAGSHIP_BANKS[langCode] ?? buildUniversalBank(langCode);

  const traceChars = getTraceCharsForLanguage(langCode);
  const lang = getLanguageByCode(langCode);

  const b1 = toPhraseItems(langCode, 'b1', bank.basics1);
  const b2 = toPhraseItems(langCode, 'b2', bank.basics2);
  const p3 = toPhraseItems(langCode, 'p3', bank.phrases3);
  const c = toPhraseItems(langCode, 'cafe', bank.cafe);
  const sh = toPhraseItems(langCode, 'shop', bank.shopping);
  const tr = toPhraseItems(langCode, 'travel', bank.travel);
  const so = toPhraseItems(langCode, 'social', bank.social);

  // Full native pool for flagship/starter Section 1 Units 1–3 (10 progressive items per lesson: 4 -> 6 -> 8 -> 10!)
  const allNativePool: PhraseItem[] = [...b1, ...b2, ...p3, ...c, ...sh, ...tr, ...so];

  const buildProgressivePool = (primary: PhraseItem[], extras: PhraseItem[]): PhraseItem[] => {
    const seen = new Set<string>();
    const out: PhraseItem[] = [];
    for (const item of [...primary, ...extras]) {
      if (!seen.has(item.id)) {
        seen.add(item.id);
        out.push(item);
      }
      if (out.length >= 10) break;
    }
    return out;
  };

  const makeSeedPhrases = (
    secNum: number,
    unitNum: number,
    lessonIdx: number,
    seeds: [string, string][]
  ): PhraseItem[] => {
    // Rotate seeds slightly per lesson within the unit so each of the 5–6 lessons focuses on fresh combinations
    const rotated = seeds.map((_, i) => seeds[(i + lessonIdx) % seeds.length]);
    return rotated.map(([en, th], idx) => {
      const target = langCode === 'th' ? th : en;
      const tokens = tokenizeSmart(target);
      const distractors = [
        rotated[(idx + 2) % rotated.length][0].split(' ')[0],
        rotated[(idx + 4) % rotated.length][0].split(' ')[0],
        rotated[(idx + 6) % rotated.length][0].split(' ')[0],
      ];
      return {
        id: `${langCode}-s${secNum}-u${unitNum}-l${lessonIdx}-p${idx}`,
        target,
        romanization: langCode === 'en' ? en.toLowerCase() : undefined,
        tokens,
        distractors,
        meaningEn: en,
        meaningTh: th,
      };
    });
  };

  const sections: SectionDefinition[] = TEN_SECTIONS_META.map((secMeta) => {
    const secId = `sec-${secMeta.number}`;
    const isSec1 = secMeta.number === 1;

    // Build 20 distinct thematic units inside EVERY Section!
    const units: UnitDefinition[] = TWENTY_UNIT_THEMES.map((theme, uIdx) => {
      const unitNum = uIdx + 1;
      const unitId = `${secId}-u${unitNum}`;

      const alphaPack = !isIntermediateEnglish ? getAlphabetPackForLanguage(langCode) : null;
      const isAlphaUnit1 = isSec1 && unitNum === 1 && Boolean(alphaPack);

      // Section 1 Units 1–4 use curated native pools (zero translation latency!)
      // Unit 1: Alphabet/Script (Hiragana, Hangul, Hanzi, Phonics...)
      // Unit 2: Very Easy 1–2 word greetings & basics
      // Unit 3: Easy-Medium Café & Shopping phrases
      // Unit 4: Medium Travel & Social phrases
      const useCuratedNative = isSec1 && unitNum <= 3;
      const needsTranslation = !useCuratedNative && langCode !== 'en' && langCode !== 'th';

      interface LessonSpec {
        key: string;
        titleEn: string;
        titleTh: string;
        subtitleEn: string;
        subtitleTh: string;
        icon: LessonDefinition['icon'];
        xp: number;
        phrases: PhraseItem[];
        traceChars?: ReturnType<typeof entriesToTraceChars>;
        isScriptLesson?: boolean;
        isAlphabetLesson?: boolean;
        difficulty: DifficultyLevel;
        isReview?: boolean;
      }

      const lessonSpecs: LessonSpec[] = isAlphaUnit1 && alphaPack
        ? (() => {
            const s1Phrases = entriesToPhraseItems(langCode, 's1', alphaPack.set1);
            const s2Phrases = entriesToPhraseItems(langCode, 's2', alphaPack.set2);
            const s3Phrases = entriesToPhraseItems(langCode, 's3', alphaPack.set3);
            const reviewPool = buildProgressivePool(
              [...s1Phrases.slice(0, 3), ...s2Phrases.slice(0, 3)],
              [...s3Phrases, ...b1]
            );

            if (alphaPack.hasTracing) {
              const t1 = entriesToTraceChars(alphaPack.set1);
              const t2 = entriesToTraceChars(alphaPack.set2);
              return [
                {
                  key: 'l1',
                  titleEn: alphaPack.set1TitleEn,
                  titleTh: alphaPack.set1TitleTh,
                  subtitleEn: alphaPack.set1SubEn,
                  subtitleTh: alphaPack.set1SubTh,
                  icon: 'compass',
                  xp: 25,
                  phrases: s1Phrases,
                  isAlphabetLesson: true,
                  difficulty: 'starter',
                },
                {
                  key: 'script-1',
                  titleEn: `Trace 1: ${t1.map((x) => x.char).slice(0, 4).join('・')}`,
                  titleTh: `ฝึกเขียนชุดที่ 1: ${t1.map((x) => x.char).slice(0, 4).join('・')}`,
                  subtitleEn: '3 progressive reps: Full guide → Ghost guide → Freehand!',
                  subtitleTh: 'วาดตามรอยประ 3 รอบ: ชัด → จาง → เขียนเอง (ลบอัตโนมัติถ้าออกนอกเส้น)',
                  icon: 'quill',
                  xp: 30,
                  phrases: s1Phrases,
                  traceChars: t1,
                  isScriptLesson: true,
                  difficulty: 'starter',
                },
                {
                  key: 'l2',
                  titleEn: alphaPack.set2TitleEn,
                  titleTh: alphaPack.set2TitleTh,
                  subtitleEn: alphaPack.set2SubEn,
                  subtitleTh: alphaPack.set2SubTh,
                  icon: 'spark',
                  xp: 30,
                  phrases: s2Phrases,
                  isAlphabetLesson: true,
                  difficulty: 'starter',
                },
                {
                  key: 'script-2',
                  titleEn: `Trace 2: ${t2.map((x) => x.char).slice(0, 4).join('・')}`,
                  titleTh: `ฝึกเขียนชุดที่ 2: ${t2.map((x) => x.char).slice(0, 4).join('・')}`,
                  subtitleEn: 'Write the next character set from guide to memory',
                  subtitleTh: 'ฝึกเขียนอักษรชุดที่ 2 จากรอยประจนเขียนเองได้',
                  icon: 'quill',
                  xp: 35,
                  phrases: s2Phrases,
                  traceChars: t2,
                  isScriptLesson: true,
                  difficulty: 'starter',
                },
                {
                  key: 'l3',
                  titleEn: alphaPack.set3TitleEn,
                  titleTh: alphaPack.set3TitleTh,
                  subtitleEn: alphaPack.set3SubEn,
                  subtitleTh: alphaPack.set3SubTh,
                  icon: 'wave',
                  xp: 35,
                  phrases: s3Phrases,
                  isAlphabetLesson: true,
                  difficulty: 'starter',
                },
                {
                  key: 'l4',
                  titleEn: `Unit 1 Review — ${alphaPack.unitCategoryEn}`,
                  titleTh: `ทบทวนรวม ${alphaPack.unitCategoryTh} & คำอ่านแรก`,
                  subtitleEn: 'Combine all starter characters before moving to words!',
                  subtitleTh: 'ทบทวนตัวอักษรทั้งหมดที่เรียน เพื่อปลดล็อก Unit 2 (คำทักทายง่ายๆ)',
                  icon: 'crown',
                  xp: 45,
                  phrases: reviewPool,
                  isAlphabetLesson: true,
                  difficulty: 'easy',
                  isReview: true,
                },
              ];
            }

            // Gentle Latin-script Unit 1 (Vowels & Special Letters -> 1-word basics -> Polite short words)
            return [
              {
                key: 'l1',
                titleEn: alphaPack.set1TitleEn,
                titleTh: alphaPack.set1TitleTh,
                subtitleEn: alphaPack.set1SubEn,
                subtitleTh: alphaPack.set1SubTh,
                icon: 'compass',
                xp: 25,
                phrases: s1Phrases,
                isAlphabetLesson: true,
                difficulty: 'starter',
              },
              {
                key: 'l2',
                titleEn: alphaPack.set2TitleEn,
                titleTh: alphaPack.set2TitleTh,
                subtitleEn: alphaPack.set2SubEn,
                subtitleTh: alphaPack.set2SubTh,
                icon: 'wave',
                xp: 30,
                phrases: s2Phrases,
                isAlphabetLesson: true,
                difficulty: 'starter',
              },
              {
                key: 'l3',
                titleEn: alphaPack.set3TitleEn,
                titleTh: alphaPack.set3TitleTh,
                subtitleEn: alphaPack.set3SubEn,
                subtitleTh: alphaPack.set3SubTh,
                icon: 'mic',
                xp: 30,
                phrases: s3Phrases,
                isAlphabetLesson: true,
                difficulty: 'starter',
              },
              {
                key: 'l4',
                titleEn: 'First 4 Everyday Words',
                titleTh: '4 คำแรกพบ (1 คำง่ายๆ)',
                subtitleEn: 'Hello, thank you, yes, water — no long sentences yet',
                subtitleTh: 'สวัสดี ขอบคุณ ใช่ น้ำ — ฝึกทีละคำง่ายๆ ยังไม่มีประโยคยาว',
                icon: 'spark',
                xp: 35,
                phrases: buildProgressivePool(b1, s2Phrases),
                difficulty: 'easy',
              },
              {
                key: 'l5',
                titleEn: 'Unit 1 — Starter Sound Review',
                titleTh: 'ทบทวนเสียงพื้นฐาน & คำแรกพบ',
                subtitleEn: 'Lock in core sounds & simple words to unlock Unit 2!',
                subtitleTh: 'ทบทวนเสียงและคำสั้นทั้งหมด เพื่อปลดล็อก Unit 2',
                icon: 'crown',
                xp: 45,
                phrases: buildProgressivePool(b1, [...s2Phrases, ...s3Phrases]),
                difficulty: 'easy',
                isReview: true,
              },
            ];
          })()
        : useCuratedNative
          ? (() => {
              // Intermediate English B2 (English native taking English) stays intermediate!
              if (isIntermediateEnglish) {
                const uPrimary = unitNum === 1 ? b1 : unitNum === 2 ? c : tr;
                const uSecond = unitNum === 1 ? b2 : unitNum === 2 ? sh : so;
                const uThird = unitNum === 1 ? p3 : unitNum === 2 ? b2 : c;
                return [
                  {
                    key: 'l1',
                    titleEn: unitNum === 1 ? 'Natural Idioms I' : `${theme.titleEn}: Core Idioms`,
                    titleTh: `${theme.titleTh} — สำนวนหลัก`,
                    subtitleEn: 'Round 1: 4 idioms → expanding +2 each round',
                    subtitleTh: 'รอบ 1 เรียน 4 สำนวน → เพิ่มทีละ +2 ในรอบถัดไป',
                    icon: 'compass',
                    xp: 35,
                    phrases: buildProgressivePool(uPrimary, [...uSecond, ...uThird]),
                    difficulty: 'hard',
                  },
                  {
                    key: 'l2',
                    titleEn: `${theme.categoryEn}: Listening Flow`,
                    titleTh: `${theme.categoryTh} — ฟังและเรียงคำ`,
                    subtitleEn: 'Combine learned idioms with natural phrasing',
                    subtitleTh: 'นำสำนวนมาใช้ในประโยคอย่างเป็นธรรมชาติ',
                    icon: 'wave',
                    xp: 40,
                    phrases: buildProgressivePool(uSecond, [...uPrimary, ...uThird]),
                    difficulty: 'hard',
                  },
                  {
                    key: 'l3',
                    titleEn: `${theme.categoryEn}: Speak & Nuance`,
                    titleTh: `${theme.categoryTh} — ฝึกพูดสำเนียงแท้`,
                    subtitleEn: 'Speak aloud with clarity and cadence',
                    subtitleTh: 'ฝึกออกเสียงอย่างเป็นธรรมชาติ',
                    icon: 'mic',
                    xp: 40,
                    phrases: buildProgressivePool(uThird, [...uPrimary, ...uSecond]),
                    difficulty: 'hard',
                  },
                  {
                    key: 'l4',
                    titleEn: `${theme.categoryEn}: Workplace Dialogue`,
                    titleTh: `${theme.categoryTh} — บทสนทนาจริง`,
                    subtitleEn: 'Respond naturally with contextual word tiles',
                    subtitleTh: 'ฝึกตอบบทสนทนาจริงตามบริบท',
                    icon: 'spark',
                    xp: 45,
                    phrases: buildProgressivePool([...uPrimary.slice(0, 2), ...uSecond.slice(0, 2)], allNativePool),
                    difficulty: 'hard',
                  },
                  {
                    key: 'l5',
                    titleEn: `Unit ${unitNum} — Mastery Review`,
                    titleTh: `ทบทวนรวม ยูนิต ${unitNum}`,
                    subtitleEn: 'Synthesize all idioms to unlock the next unit',
                    subtitleTh: 'ทบทวนทั้งหมดเพื่อปลดล็อกยูนิตถัดไป',
                    icon: 'crown',
                    xp: 55,
                    phrases: buildProgressivePool([...uPrimary.slice(0, 2), ...uThird.slice(0, 2)], allNativePool),
                    difficulty: 'hard',
                    isReview: true,
                  },
                ];
              }

              // Unit 2 (Beginners): First 1–2 word greetings & polite basics! (Includes Hiragana Row 4 for Japanese!)
              if (unitNum === 2) {
                const u2List: LessonSpec[] = [];
                if (alphaPack?.unit2Row && alphaPack.unit2RowTitleEn && alphaPack.unit2RowTitleTh) {
                  const rowPhrases = entriesToPhraseItems(langCode, 'u2row', alphaPack.unit2Row);
                  u2List.push({
                    key: 'l0-alpha',
                    titleEn: alphaPack.unit2RowTitleEn,
                    titleTh: alphaPack.unit2RowTitleTh,
                    subtitleEn: 'One more character row before building polite greetings',
                    subtitleTh: 'ต่อยอดตัวอักษรอีก 1 แถว พร้อมคำสั้นที่ใช้บ่อย',
                    icon: 'quill',
                    xp: 30,
                    phrases: rowPhrases,
                    isAlphabetLesson: true,
                    difficulty: 'starter',
                  });
                }
                u2List.push(
                  {
                    key: 'l1',
                    titleEn: 'First Greetings (1 Word)',
                    titleTh: 'คำทักทายแรกพบ (1 คำง่ายๆ)',
                    subtitleEn: 'Hello, thank you, yes, water — gentle single words',
                    subtitleTh: 'สวัสดี ขอบคุณ ใช่ น้ำเปล่า — เรียนทีละคำสั้นๆ',
                    icon: 'compass',
                    xp: 30,
                    phrases: buildProgressivePool(b1, b2),
                    difficulty: 'easy',
                  },
                  {
                    key: 'l2',
                    titleEn: 'Polite Basics (1–2 Words)',
                    titleTh: 'คำสุภาพสั้นๆ (1–2 คำ)',
                    subtitleEn: 'Good morning, excuse me, delicious, see you',
                    subtitleTh: 'อรุณสวัสดิ์ ขอโทษ อร่อย แล้วเจอกัน',
                    icon: 'wave',
                    xp: 35,
                    phrases: buildProgressivePool(b2, [...b1, ...p3]),
                    difficulty: 'easy',
                  },
                  {
                    key: 'l3',
                    titleEn: 'Speak Your First Words',
                    titleTh: 'ฝึกพูดคำพื้นฐานช้าๆ',
                    subtitleEn: 'Build vocal confidence with native accent audio',
                    subtitleTh: 'ฝึกออกเสียงคำสั้นๆ ตามเจ้าของภาษา',
                    icon: 'mic',
                    xp: 35,
                    phrases: buildProgressivePool([...b1.slice(0, 2), ...b2.slice(0, 2)], p3),
                    difficulty: 'easy',
                  },
                  {
                    key: 'l4',
                    titleEn: 'First Short Phrases (2–3 Words)',
                    titleTh: 'เริ่มต่อวลีสั้น (2–3 คำ)',
                    subtitleEn: 'Water please, I like this, nice to meet you + 1 easy Q&A',
                    subtitleTh: 'ขอน้ำหน่อย ฉันชอบอันนี้ ยินดีที่ได้รู้จัก + เริ่มถาม-ตอบ 1 ข้อ',
                    icon: 'spark',
                    xp: 40,
                    phrases: buildProgressivePool(p3, [...b1, ...b2]),
                    difficulty: 'medium',
                  },
                  {
                    key: 'l5',
                    titleEn: 'Unit 2 — Greetings Review',
                    titleTh: 'ทบทวนรวม ยูนิต 2 (คำทักทาย)',
                    subtitleEn: 'Review all greetings & short phrases to unlock Unit 3!',
                    subtitleTh: 'ทบทวนคำทักทายและวลีสั้นทั้งหมด เพื่อปลดล็อก Unit 3',
                    icon: 'crown',
                    xp: 50,
                    phrases: buildProgressivePool([...b1.slice(0, 2), ...p3.slice(0, 2)], [...b2, ...c]),
                    difficulty: 'medium',
                    isReview: true,
                  }
                );
                return u2List;
              }

              // Unit 3 (Beginners stepping up): Café, Food & Shopping (medium — gentle real dialogues!)
              return [
                {
                  key: 'l1',
                  titleEn: 'Café & Drinks: Core Phrases',
                  titleTh: 'สั่งเครื่องดื่มและอาหาร (เริ่มต้น)',
                  subtitleEn: 'Coffee, menu, delicious, bill — step by step',
                  subtitleTh: 'กาแฟ เมนู อร่อย เช็คบิล — ค่อยๆ เพิ่มความยาวประโยค',
                  icon: 'compass',
                  xp: 35,
                  phrases: buildProgressivePool(c, [...b2, ...p3]),
                  difficulty: 'easy',
                },
                {
                  key: 'l2',
                  titleEn: 'Shopping & Prices',
                  titleTh: 'ซื้อของและถามราคา',
                  subtitleEn: 'How much, pay by card, I will take this',
                  subtitleTh: 'ราคาเท่าไหร่ จ่ายบัตร ขอรับชิ้นนี้',
                  icon: 'wave',
                  xp: 35,
                  phrases: buildProgressivePool(sh, [...c, ...p3]),
                  difficulty: 'medium',
                },
                {
                  key: 'l3',
                  titleEn: 'Speak at the Café',
                  titleTh: 'ฝึกพูดสั่งอาหารสำเนียงแท้',
                  subtitleEn: 'Practice ordering politely with native pronunciation',
                  subtitleTh: 'ฝึกพูดออกเสียงประโยคสั่งอาหารและซื้อของ',
                  icon: 'mic',
                  xp: 40,
                  phrases: buildProgressivePool([...c.slice(0, 2), ...sh.slice(0, 2)], [...b1, ...b2]),
                  difficulty: 'medium',
                },
                {
                  key: 'l4',
                  titleEn: 'Travel & Hotel Basics',
                  titleTh: 'การเดินทางและโรงแรมเบื้องต้น',
                  subtitleEn: 'Hotel location, booking, turn right + real Q&A',
                  subtitleTh: 'ถามทางโรงแรม การจอง เลี้ยวขวา + ฝึกถาม-ตอบจริง',
                  icon: 'spark',
                  xp: 45,
                  phrases: buildProgressivePool(tr, [...c, ...sh]),
                  difficulty: 'medium',
                },
                {
                  key: 'l5',
                  titleEn: 'Unit 3 — Everyday Mastery',
                  titleTh: 'ทบทวนรวม ยูนิต 3 (ใช้จริงในชีวิตประจำวัน)',
                  subtitleEn: 'Weave café, shopping & Q&A replies together',
                  subtitleTh: 'ทบทวนรวมทุกวลีพร้อมตอบคำถามตามบริบท',
                  icon: 'crown',
                  xp: 55,
                  phrases: buildProgressivePool([...c.slice(0, 2), ...tr.slice(0, 2)], [...sh, ...so]),
                  difficulty: 'hard',
                  isReview: true,
                },
              ];
            })()
          : [
              {
                key: 'l1',
                titleEn: `${theme.titleEn}: First 4 Words`,
                titleTh: `${theme.titleTh} — 4 คำเริ่มต้น`,
                subtitleEn: 'Round 1 starts with 4 words, expanding +2 each round',
                subtitleTh: 'เริ่มจาก 4 คำง่ายๆ แล้วเพิ่มทีละ 2 คำในรอบถัดไป',
                icon: 'compass',
                xp: 30 + secMeta.number * 2,
                phrases: makeSeedPhrases(secMeta.number, unitNum, 0, theme.seeds),
                difficulty: isSec1 && unitNum <= 6 ? 'easy' : 'medium',
              },
              {
                key: 'l2',
                titleEn: `${theme.categoryEn}: Building Pairs`,
                titleTh: `${theme.categoryTh} — ขยายคำศัพท์`,
                subtitleEn: 'Combine new words with prior vocabulary seamlessly',
                subtitleTh: 'ผสมผสานคำใหม่ร่วมกับคำที่เรียนแล้วอย่างลื่นไหล',
                icon: 'spark',
                xp: 35 + secMeta.number * 2,
                phrases: makeSeedPhrases(secMeta.number, unitNum, 2, theme.seeds),
                difficulty: isSec1 && unitNum <= 6 ? 'easy' : 'medium',
              },
              {
                key: 'l3',
                titleEn: `${theme.categoryEn}: Listen & Tap`,
                titleTh: `${theme.categoryTh} — ฝึกฟังและกดคำ`,
                subtitleEn: 'Train your ear with normal & ultra-slow native audio',
                subtitleTh: 'ฝึกแยกเสียงเจ้าของภาษาทั้งความเร็วปกติและช้าพิเศษ',
                icon: 'wave',
                xp: 35 + secMeta.number * 2,
                phrases: makeSeedPhrases(secMeta.number, unitNum, 4, theme.seeds),
                difficulty: 'medium',
              },
              {
                key: 'l4',
                titleEn: `${theme.categoryEn}: Speak Atelier`,
                titleTh: `${theme.categoryTh} — ฝึกพูดโต้ตอบ`,
                subtitleEn: 'Build vocal confidence with native pronunciation checks',
                subtitleTh: 'ฝึกพูดออกเสียงจริงพร้อมคะแนนความแม่นยำ',
                icon: 'mic',
                xp: 40 + secMeta.number * 2,
                phrases: makeSeedPhrases(secMeta.number, unitNum, 6, theme.seeds),
                difficulty: 'medium',
              },
              {
                key: 'l5',
                titleEn: `${theme.categoryEn}: Real Scenarios`,
                titleTh: `${theme.categoryTh} — ประยุกต์ใช้จริง`,
                subtitleEn: 'Apply full sentences in realistic daily contexts',
                subtitleTh: 'นำคำศัพท์ทั้งหมดมาใช้ในประโยคสถานการณ์จริง',
                icon: 'gem',
                xp: 45 + secMeta.number * 2,
                phrases: makeSeedPhrases(secMeta.number, unitNum, 8, theme.seeds),
                difficulty: 'hard',
              },
              {
                key: 'l6',
                titleEn: `Unit ${unitNum} — Crown Review`,
                titleTh: `ทบทวนพิชิตยูนิต ${unitNum}`,
                subtitleEn: 'Synthesize every word from this unit to earn the Crown',
                subtitleTh: 'ทบทวนคำศัพท์ครบทั้งยูนิตเพื่อคว้ามงกุฎทองคำ',
                icon: 'crown',
                xp: 55 + secMeta.number * 2,
                phrases: makeSeedPhrases(secMeta.number, unitNum, 1, theme.seeds),
                difficulty: 'hard',
                isReview: true,
              },
            ];

      const lessons: LessonDefinition[] = lessonSpecs.map((spec, idx) => ({
        id: `${unitId}-${spec.key}`,
        sectionId: secId,
        unitId,
        order: idx + 1,
        titleEn: spec.titleEn,
        titleTh: spec.titleTh,
        subtitleEn: spec.subtitleEn,
        subtitleTh: spec.subtitleTh,
        icon: spec.icon,
        maxRounds: 4,
        xpReward: spec.xp,
        phrases: spec.phrases,
        traceChars: spec.traceChars,
        isScriptLesson: spec.isScriptLesson,
        isAlphabetLesson: spec.isAlphabetLesson,
        difficulty: spec.difficulty,
        needsTranslation,
        isSectionReview: spec.isReview,
      }));

      // Additional Kanji / Advanced script tracing refresh inside Unit 5 for complex scripts
      if (traceChars && traceChars.length > 0 && isSec1 && unitNum === 5) {
        lessons.splice(1, 0, {
          id: `${unitId}-script`,
          sectionId: secId,
          unitId,
          order: 2,
          titleEn: `${lang.script} — Trace Practice`,
          titleTh: `ฝึกเขียนอักษร${lang.nameTh.replace('ภาษา', '')} เพิ่มเติม`,
          subtitleEn: '3 progressive reps: Full guide → Ghost guide → Freehand memory!',
          subtitleTh: 'ฝึกเขียน 3 รอบ: รอยประชัด → รอยประจาง → เขียนเองไม่มีรอยประ!',
          icon: 'quill',
          maxRounds: 4,
          xpReward: 40,
          phrases: b1,
          traceChars,
          isScriptLesson: true,
          difficulty: 'medium',
        });
        lessons.forEach((l, i) => {
          l.order = i + 1;
        });
      }

      const unitCategoryEn =
        isAlphaUnit1 && alphaPack
          ? alphaPack.unitCategoryEn
          : isSec1 && !isIntermediateEnglish && unitNum === 2
            ? 'Greetings'
            : isSec1 && !isIntermediateEnglish && unitNum === 3
              ? 'Café & Shop'
              : theme.categoryEn;

      const unitCategoryTh =
        isAlphaUnit1 && alphaPack
          ? alphaPack.unitCategoryTh
          : isSec1 && !isIntermediateEnglish && unitNum === 2
            ? 'คำทักทายง่ายๆ'
            : isSec1 && !isIntermediateEnglish && unitNum === 3
              ? 'คาเฟ่ & ซื้อของ'
              : theme.categoryTh;

      const unitTitleEn =
        isIntermediateEnglish && isSec1 && unitNum === 1
          ? 'Intermediate Idioms & Clarity'
          : isAlphaUnit1 && alphaPack
            ? alphaPack.unitTitleEn
            : isSec1 && !isIntermediateEnglish && unitNum === 2
              ? 'First Greetings & Simple Words'
              : isSec1 && !isIntermediateEnglish && unitNum === 3
                ? 'Café, Food & Everyday Phrases'
                : theme.titleEn;

      const unitTitleTh =
        isAlphaUnit1 && alphaPack
          ? alphaPack.unitTitleTh
          : isSec1 && !isIntermediateEnglish && unitNum === 2
            ? 'คำทักทายแรกพบ & คำง่าย 1–2 คำ'
            : isSec1 && !isIntermediateEnglish && unitNum === 3
              ? 'คาเฟ่ ซื้อของ & วลีสั้นใช้จริง'
              : theme.titleTh;

      const unitDescEn =
        isAlphaUnit1 && alphaPack
          ? alphaPack.unitDescEn
          : isSec1 && !isIntermediateEnglish && unitNum === 2
            ? 'Gentle 1–2 word greetings & polite expressions before full sentences'
            : isSec1 && !isIntermediateEnglish && unitNum === 3
              ? 'Step up smoothly to short everyday phrases & your first Q&A replies'
              : theme.descriptionEn;

      const unitDescTh =
        isAlphaUnit1 && alphaPack
          ? alphaPack.unitDescTh
          : isSec1 && !isIntermediateEnglish && unitNum === 2
            ? 'ค่อยๆ เริ่มจากคำสั้น 1–2 คำและวลีสุภาพก่อนเข้าสู่บทสนทนา'
            : isSec1 && !isIntermediateEnglish && unitNum === 3
              ? 'ขยับระดับสู่วลีสั้นในร้านกาแฟ ซื้อของ และเริ่มฝึกถาม-ตอบจริง'
              : theme.descriptionTh;

      return {
        id: unitId,
        sectionId: secId,
        number: unitNum,
        categoryEn: unitCategoryEn,
        categoryTh: unitCategoryTh,
        titleEn: unitTitleEn,
        titleTh: unitTitleTh,
        descriptionEn: unitDescEn,
        descriptionTh: unitDescTh,
        lessons,
      };
    });

    return {
      id: secId,
      number: secMeta.number,
      titleEn:
        isIntermediateEnglish && isSec1
          ? 'Section 1 — Intermediate English Mastery (B2)'
          : secMeta.titleEn,
      titleTh: secMeta.titleTh,
      descriptionEn: secMeta.descriptionEn,
      descriptionTh: secMeta.descriptionTh,
      accentFrom: secMeta.accentFrom,
      accentTo: secMeta.accentTo,
      badgeEn: isIntermediateEnglish && isSec1 ? 'INTERMEDIATE B2' : secMeta.badgeEn,
      badgeTh: secMeta.badgeTh,
      units,
      lessons: units[0].lessons,
    };
  });

  return sections;
}

/**
 * Builds a 10-question Section Skip Placement Exam drawn from the previous section's lessons!
 * Learner must finish with at most 3 mistakes to unlock the target section immediately.
 */
export function buildSkipExamLesson(
  langCode: string,
  targetSectionNumber: number,
  uiLang: UILang
): LessonDefinition {
  const sections = getSectionsForLanguage(langCode, uiLang);
  const prevSection =
    sections.find((s) => s.number === Math.max(1, targetSectionNumber - 1)) ?? sections[0];

  // Sample 10 varied phrases across vocabulary units (skip Unit 1 pure letters for Section Skip Exam!)
  const examPhrases: PhraseItem[] = [];
  const sampleUnits = [1, 2, 4, 5, 6, 11, 13, 14, 15, 19];
  for (const uIdx of sampleUnits) {
    const unit = prevSection.units[uIdx % prevSection.units.length];
    const vocabLesson =
      unit?.lessons.find((l) => !l.isScriptLesson && !l.isAlphabetLesson) ?? unit?.lessons[0];
    const p = vocabLesson?.phrases[uIdx % (vocabLesson?.phrases.length || 1)];
    if (p && !examPhrases.some((e) => e.id === p.id)) {
      examPhrases.push(p);
    }
    if (examPhrases.length >= 10) break;
  }

  // Fallback fill from unit 1 if needed
  const fallbackPool = prevSection.units[0]?.lessons[0]?.phrases ?? [];
  for (const p of fallbackPool) {
    if (examPhrases.length >= 10) break;
    if (!examPhrases.some((e) => e.id === p.id)) examPhrases.push(p);
  }

  // Any sampled phrase from Units 4–20 needs hydration when target language is not English/Thai
  const needsTranslation = langCode !== 'en' && langCode !== 'th';

  return {
    id: `skip-exam-sec-${targetSectionNumber}`,
    sectionId: `sec-${targetSectionNumber}`,
    order: 0,
    titleEn: `Section ${targetSectionNumber} Exam`,
    titleTh: `สอบข้ามเซกชัน ${targetSectionNumber}`,
    subtitleEn: `Pass this 10-question review from Section ${prevSection.number} (max 3 mistakes)`,
    subtitleTh: `ทำข้อสอบทบทวนจากเซกชัน ${prevSection.number} ให้ผ่าน (ผิดได้ไม่เกิน 3 ครั้ง)`,
    icon: 'crown',
    maxRounds: 1,
    xpReward: 150,
    phrases: examPhrases,
    needsTranslation,
    isSectionReview: true,
  };
}

/**
 * Builds an 8–10 question Unit Skip Placement Exam drawn from the previous unit (`targetUnitNumber - 1`)!
 * Learners must complete each unit sequentially OR pass this exam (max 3 mistakes) to jump ahead.
 */
export function buildSkipUnitExamLesson(
  langCode: string,
  sectionNumber: number,
  targetUnitNumber: number,
  uiLang: UILang
): LessonDefinition {
  const sections = getSectionsForLanguage(langCode, uiLang);
  const sec = sections.find((s) => s.number === sectionNumber) ?? sections[0];
  const prevUnit =
    sec.units.find((u) => u.number === Math.max(1, targetUnitNumber - 1)) ?? sec.units[0];

  const examPhrases: PhraseItem[] = [];
  for (const lesson of prevUnit.lessons) {
    if (lesson.isScriptLesson) continue;
    for (const p of lesson.phrases) {
      if (!examPhrases.some((e) => e.id === p.id || e.meaningEn === p.meaningEn)) {
        examPhrases.push(p);
      }
      if (examPhrases.length >= 10) break;
    }
    if (examPhrases.length >= 10) break;
  }

  // Fallback pull from unit 1 if needed
  if (examPhrases.length < 6) {
    for (const p of sec.units[0]?.lessons[0]?.phrases ?? []) {
      if (!examPhrases.some((e) => e.id === p.id)) examPhrases.push(p);
      if (examPhrases.length >= 8) break;
    }
  }

  const isAlphaSkip = sectionNumber === 1 && targetUnitNumber === 2 && !(langCode === 'en' && uiLang === 'en');
  const needsTranslation = !isAlphaSkip && langCode !== 'en' && langCode !== 'th';

  return {
    id: `skip-exam-s${sectionNumber}-u${targetUnitNumber}`,
    sectionId: `sec-${sectionNumber}`,
    unitId: `s${sectionNumber}-u${targetUnitNumber}`,
    order: 0,
    titleEn: `Unit ${targetUnitNumber} Exam`,
    titleTh: `สอบข้ามสู่ยูนิต ${targetUnitNumber}`,
    subtitleEn: `Pass this review from Unit ${prevUnit.number} (max 3 mistakes) to unlock Unit ${targetUnitNumber}`,
    subtitleTh: `ทำข้อสอบจากยูนิต ${prevUnit.number} ให้ผ่าน (ผิดได้ไม่เกิน 3 ครั้ง) เพื่อปลดล็อกยูนิต ${targetUnitNumber}`,
    icon: 'crown',
    maxRounds: 1,
    xpReward: 80,
    phrases: examPhrases,
    isAlphabetLesson: isAlphaSkip,
    difficulty: isAlphaSkip ? 'starter' : targetUnitNumber <= 3 ? 'easy' : 'hard',
    needsTranslation,
    isSectionReview: true,
  };
}

function buildUniqueWordBank(parts: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of parts) {
    const clean = raw.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(clean);
    }
  }
  return shuffle(out);
}

/**
 * Hydrates a dynamic universal Q&A Dialogue item into authentic target-language word tiles
 * in a single batched `/api/translate` call so all 47 languages support word-tile replies & context grading!
 */
export async function hydrateDialogueItem(
  item: DialogueQAItem,
  langCode: string
): Promise<DialogueQAItem> {
  if (!item.needsTranslation) {
    return {
      ...item,
      wordBank:
        item.wordBank && item.wordBank.length > 0
          ? item.wordBank
          : buildUniqueWordBank([
              ...item.replyTokens,
              ...item.bonusTokens,
              ...item.distractorTokens,
            ]),
    };
  }
  const lang = getLanguageByCode(langCode);
  if (lang.code === 'en' || lang.code === 'th') {
    return {
      ...item,
      needsTranslation: false,
      wordBank: buildUniqueWordBank([
        ...item.replyTokens,
        ...item.bonusTokens,
        ...item.distractorTokens,
      ]),
    };
  }

  const rLen = item.replyTokens.length;
  const bLen = item.bonusTokens.length;
  const sourceTexts = [
    item.questionEn,
    item.replyMeaningEn,
    ...item.replyTokens,
    ...item.bonusTokens,
    ...item.distractorTokens,
  ];
  const translated = await translateBatchViaGoogle(sourceTexts, 'en', lang.ttsCode);
  const qTarget = translated[0] || item.questionTarget;
  const replyTarget = translated[1] || item.replyTarget;
  const replyTokens = translated
    .slice(2, 2 + rLen)
    .map((x, i) => (x || item.replyTokens[i]).trim());
  const bonusTokens = translated
    .slice(2 + rLen, 2 + rLen + bLen)
    .map((x, i) => (x || item.bonusTokens[i]).trim());
  const distractorTokens = translated
    .slice(2 + rLen + bLen)
    .map((x, i) => (x || item.distractorTokens[i]).trim());

  // Map translated coreKeywords so semantic context grading stays accurate in the target language
  const coreSet = new Set<string>(bonusTokens);
  item.replyTokens.forEach((orig, i) => {
    const low = orig.toLowerCase().trim();
    if (item.coreKeywords.some((k) => low.includes(k.toLowerCase()))) {
      coreSet.add(replyTokens[i]);
    }
  });
  if (coreSet.size === 0) {
    replyTokens.forEach((t) => coreSet.add(t));
  }

  return {
    ...item,
    questionTarget: qTarget,
    questionTokens: tokenizeSmart(qTarget),
    questionRom: undefined,
    replyTarget,
    replyRom: undefined,
    replyTokens,
    bonusTokens,
    coreKeywords: Array.from(coreSet),
    distractorTokens,
    wordBank: buildUniqueWordBank([...replyTokens, ...bonusTokens, ...distractorTokens]),
    needsTranslation: false,
  };
}

/**
 * Hydrates dynamic unit seed phrases into authentic target-language script + romanization via Google Translate proxy!
 */
export async function hydrateLessonPhrases(
  lesson: LessonDefinition,
  langCode: string
): Promise<LessonDefinition> {
  if (!lesson.needsTranslation) return lesson;
  const lang = getLanguageByCode(langCode);
  if (lang.code === 'en' || lang.code === 'th') return lesson;

  // Identify only the phrases that still hold English seed text
  const toTranslateIdx: number[] = [];
  lesson.phrases.forEach((p, idx) => {
    if (p.target.trim().toLowerCase() === p.meaningEn.trim().toLowerCase()) {
      toTranslateIdx.push(idx);
    }
  });

  const translatedList = [...lesson.phrases];
  if (toTranslateIdx.length > 0) {
    const batchTargets = await translateBatchViaGoogle(
      toTranslateIdx.map((i) => lesson.phrases[i].meaningEn),
      'en',
      lang.ttsCode
    );

    toTranslateIdx.forEach((origIdx, k) => {
      const p = lesson.phrases[origIdx];
      const target = (batchTargets[k] || p.target).trim();
      translatedList[origIdx] = {
        ...p,
        target,
        tokens: tokenizeSmart(target),
      };
    });

    // For complex non-Latin scripts, also try filling romanization gently for the first 4 items
    if (lang.complexScript) {
      await Promise.all(
        toTranslateIdx.slice(0, 4).map(async (origIdx) => {
          const p = translatedList[origIdx];
          if (!p.romanization) {
            const single = await translateViaGoogle(p.meaningEn, 'en', lang.ttsCode);
            if (single.romanization) {
              translatedList[origIdx] = { ...p, romanization: single.romanization };
            }
          }
        })
      );
    }
  }

  // Build authentic target-language distractors from sibling phrases in the same lesson!
  const allTokens = translatedList.flatMap((p) => p.tokens).filter((t) => t.length > 0);
  const enriched = translatedList.map((p) => {
    const tokenSet = new Set(p.tokens.map((x) => x.toLowerCase()));
    const distractors = Array.from(
      new Set(allTokens.filter((t) => !tokenSet.has(t.toLowerCase())))
    ).slice(0, 3);
    return {
      ...p,
      distractors: distractors.length > 0 ? distractors : p.distractors,
    };
  });

  return {
    ...lesson,
    phrases: enriched,
    needsTranslation: false,
  };
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Returns how many progressive words are active for a given mastery round:
 * Round 1 = 4 words | Round 2 = 6 words (+2 new!) | Round 3 = 8 words (+2 new!) | Round 4 = 10 words (all + review!)
 */
export function getActiveWordCountForRound(roundNumber: number, totalAvailable: number): number {
  const target = roundNumber === 1 ? 4 : roundNumber === 2 ? 6 : roundNumber === 3 ? 8 : 10;
  return Math.min(totalAvailable, target);
}

export function buildExercisesForLesson(
  lesson: LessonDefinition,
  roundNumber: number,
  uiLang: UILang,
  modeFilter: 'all' | 'speak' | 'listen' | 'dialogue' = 'all',
  langCode = 'en'
): ExerciseItem[] {
  const fullPhrases = lesson.phrases;
  const meaningOf = (p: PhraseItem) => (uiLang === 'th' ? p.meaningTh : p.meaningEn);

  // Dedicated Script Character Tracing Lesson (each character has 3 internal reps: dotted -> faint -> freehand!)
  if (lesson.isScriptLesson && lesson.traceChars && modeFilter === 'all') {
    return lesson.traceChars.slice(0, 4).map((tc, idx) => ({
      id: `${lesson.id}-trace-${roundNumber}-${idx}-${tc.char}`,
      type: 'trace-script' as const,
      phrase: fullPhrases[idx % fullPhrases.length],
      traceChar: tc,
      roundLevel: roundNumber,
    }));
  }

  // Real-life Q&A dialogue bank for this language
  const dialoguePool = getDialogueQAForLanguage(langCode, uiLang);
  const hashSeed = lesson.id
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  const makeDialogueQA = (slotIdx: number, poolOffset: number): ExerciseItem => {
    const raw = dialoguePool[(hashSeed + roundNumber + poolOffset) % dialoguePool.length];
    const wordBank = buildUniqueWordBank([
      ...raw.replyTokens,
      ...raw.bonusTokens,
      ...raw.distractorTokens,
    ]);
    const syntheticPhrase: PhraseItem = {
      id: `${raw.id}-ans`,
      target: raw.replyTarget,
      romanization: raw.replyRom,
      tokens: raw.replyTokens,
      distractors: raw.distractorTokens,
      meaningEn: raw.replyMeaningEn,
      meaningTh: raw.replyMeaningTh,
    };
    return {
      id: `${lesson.id}-qa-${roundNumber}-${slotIdx}-${raw.id}`,
      type: 'dialogue-qa',
      sentenceKind: 'question',
      phrase: syntheticPhrase,
      dialogue: {
        ...raw,
        wordBank,
      },
      roundLevel: roundNumber,
    };
  };

  if (modeFilter === 'dialogue') {
    const count = Math.min(8, Math.max(4, dialoguePool.length));
    return Array.from({ length: count }, (_, idx) => makeDialogueQA(idx, idx));
  }

  // Progressive Vocabulary Expansion per Round:
  // Round 1 -> first 4 words | Round 2 -> 6 words (+2 new mixed with old!) | Round 3 -> 8 words | Round 4 -> all 10 words!
  const activeCount = getActiveWordCountForRound(roundNumber, fullPhrases.length);
  const phrases = fullPhrases.slice(0, Math.max(4, activeCount));

  const isLetterLesson = Boolean(lesson.isAlphabetLesson);
  const diff: DifficultyLevel = lesson.difficulty ?? (isLetterLesson ? 'starter' : 'hard');

  const makeListenTap = (phrase: PhraseItem, idx: number): ExerciseItem => ({
    id: `${lesson.id}-lt-${roundNumber}-${idx}-${phrase.id}`,
    type: 'listen-tap',
    sentenceKind: isLetterLesson ? 'letter' : detectSentenceKind(phrase),
    phrase,
    wordBank: shuffle([...phrase.tokens, ...phrase.distractors.slice(0, 3)]),
    roundLevel: roundNumber,
  });

  const makeSpeakRepeat = (phrase: PhraseItem, idx: number): ExerciseItem => ({
    id: `${lesson.id}-sp-${roundNumber}-${idx}-${phrase.id}`,
    type: 'speak-repeat',
    sentenceKind: isLetterLesson ? 'letter' : detectSentenceKind(phrase),
    phrase,
    roundLevel: roundNumber,
  });

  const makeListenChoice = (phrase: PhraseItem, idx: number): ExerciseItem => {
    const others = fullPhrases.filter((p) => p.id !== phrase.id);
    const wrongChoices = shuffle(others)
      .slice(0, 3)
      .map((p) => ({
        id: p.id,
        text: meaningOf(p),
        isCorrect: false,
      }));
    return {
      id: `${lesson.id}-lc-${roundNumber}-${idx}-${phrase.id}`,
      type: 'listen-choice',
      sentenceKind: isLetterLesson ? 'letter' : detectSentenceKind(phrase),
      phrase,
      choices: shuffle([
        { id: phrase.id, text: meaningOf(phrase), isCorrect: true },
        ...wrongChoices,
      ]),
      roundLevel: roundNumber,
    };
  };

  const makeMatchPairs = (idx: number, subset: PhraseItem[]): ExerciseItem => {
    const unique: PhraseItem[] = [];
    for (const item of [...subset, ...fullPhrases]) {
      if (!unique.some((u) => u.id === item.id)) unique.push(item);
      if (unique.length >= 4) break;
    }
    return {
      id: `${lesson.id}-mp-${roundNumber}-${idx}`,
      type: 'match-pairs',
      sentenceKind: isLetterLesson ? 'letter' : 'word',
      phrase: unique[0],
      pairs: unique.map((p) => ({
        id: p.id,
        target: p.target,
        romanization: isLetterLesson ? undefined : p.romanization,
        meaning: meaningOf(p),
      })),
      roundLevel: roundNumber,
    };
  };

  if (modeFilter === 'speak') {
    return Array.from({ length: 8 }, (_, idx) =>
      makeSpeakRepeat(phrases[idx % phrases.length], idx)
    );
  }

  if (modeFilter === 'listen') {
    return Array.from({ length: 8 }, (_, idx) =>
      isLetterLesson
        ? makeListenChoice(phrases[idx % phrases.length], idx)
        : makeListenTap(phrases[idx % phrases.length], idx)
    );
  }

  const p = (i: number) => phrases[i % phrases.length];

  // === LEVEL 1: STARTER (ALPHABET / HIRAGANA / HANGUL / HANZI / PHONICS) ===
  // Ultra-gentle 8 exercises: pure hear-and-pick, speak-the-sound, and match-pairs.
  // ZERO scary sentences, ZERO multi-word scrambling, ZERO complex Q&A!
  if (diff === 'starter' || isLetterLesson) {
    if (roundNumber === 1) {
      return [
        makeListenChoice(p(0), 0),
        makeSpeakRepeat(p(0), 1),
        makeListenChoice(p(1), 2),
        makeSpeakRepeat(p(1), 3),
        makeListenChoice(p(2), 4),
        makeListenChoice(p(3), 5),
        makeMatchPairs(6, [p(0), p(1), p(2), p(3)]),
        makeSpeakRepeat(p(2), 7),
      ];
    }
    const leadA = Math.min(phrases.length - 1, roundNumber === 2 ? 4 : roundNumber === 3 ? 6 : 8);
    const leadB = Math.min(phrases.length - 1, leadA + 1);
    return [
      makeListenChoice(p(leadA), 0),
      makeSpeakRepeat(p(leadA), 1),
      makeListenChoice(p(leadB), 2),
      makeSpeakRepeat(p(leadB), 3),
      makeListenChoice(p(0), 4),
      makeMatchPairs(5, [p(leadA), p(leadB), p(1), p(2)]),
      makeListenChoice(p(3), 6),
      makeMatchPairs(7, [p(0), p(3), p(leadA), p(leadB)]),
    ];
  }

  // === LEVEL 2: VERY EASY (FIRST 1–2 WORD GREETINGS & BASICS) ===
  // Gentle 8 exercises: single-word / 2-word listen-choice, listen-tap, speak & match. NO Q&A yet!
  if (diff === 'easy') {
    const startIdx = roundNumber === 1 ? 0 : roundNumber === 2 ? 4 : roundNumber === 3 ? 6 : 8;
    const a = p(startIdx);
    const b = p(startIdx + 1);
    const c = p(startIdx + 2);
    const d = p(startIdx + 3);
    return [
      makeListenChoice(a, 0),
      makeSpeakRepeat(a, 1),
      makeListenTap(a, 2),
      makeListenChoice(b, 3),
      makeListenTap(b, 4),
      makeListenChoice(c, 5),
      makeMatchPairs(6, [a, b, c, d]),
      makeSpeakRepeat(d, 7),
    ];
  }

  // === LEVEL 3: MEDIUM (SHORT EVERYDAY PHRASES + 1 GENTLE Q&A) ===
  if (diff === 'medium') {
    const startIdx = roundNumber === 1 ? 0 : roundNumber === 2 ? 4 : roundNumber === 3 ? 6 : 8;
    const a = p(startIdx);
    const b = p(startIdx + 1);
    const c = p(startIdx + 2);
    const d = p(startIdx + 3);
    return [
      makeListenChoice(a, 0),
      makeListenTap(a, 1),
      makeSpeakRepeat(a, 2),
      makeListenChoice(b, 3),
      makeListenTap(b, 4),
      makeMatchPairs(5, [a, b, c, d]),
      makeListenChoice(c, 6),
      makeDialogueQA(7, roundNumber - 1),
      makeSpeakRepeat(b, 8),
      makeListenTap(d, 9),
    ];
  }

  // === LEVEL 4: HARD / REAL TALK (FULL SENTENCES + 2 REAL WORD-TILE Q&A DIALOGUES!) ===
  if (roundNumber === 1) {
    return [
      makeListenChoice(p(0), 0),
      makeListenTap(p(0), 1),
      makeDialogueQA(2, 0),
      makeSpeakRepeat(p(0), 3),
      makeListenChoice(p(1), 4),
      makeListenTap(p(1), 5),
      makeListenChoice(p(2), 6),
      makeMatchPairs(7, [p(0), p(1), p(2), p(3)]),
      makeDialogueQA(8, 1),
      makeSpeakRepeat(p(3), 9),
    ];
  }

  if (roundNumber === 2) {
    return [
      makeListenChoice(p(4), 0),
      makeListenTap(p(4), 1),
      makeSpeakRepeat(p(0), 2),
      makeDialogueQA(3, 1),
      makeListenChoice(p(5), 4),
      makeListenTap(p(5), 5),
      makeMatchPairs(6, [p(4), p(5), p(1), p(2)]),
      makeSpeakRepeat(p(4), 7),
      makeDialogueQA(8, 2),
      makeListenTap(p(1), 9),
    ];
  }

  if (roundNumber === 3) {
    return [
      makeListenChoice(p(6), 0),
      makeListenTap(p(6), 1),
      makeDialogueQA(2, 2),
      makeListenChoice(p(7), 3),
      makeListenTap(p(7), 4),
      makeMatchPairs(5, [p(6), p(7), p(0), p(5)]),
      makeSpeakRepeat(p(6), 6),
      makeListenTap(p(2), 7),
      makeDialogueQA(8, 3),
      makeListenTap(p(5), 9),
    ];
  }

  // Round 4+ / Skip Exam: All 8–10 words + 2 real Q&A dialogues!
  return [
    makeListenChoice(p(8), 0),
    makeListenTap(p(8), 1),
    makeDialogueQA(2, 0),
    makeListenChoice(p(9), 3),
    makeListenTap(p(9), 4),
    makeMatchPairs(5, [p(8), p(9), p(4), p(7)]),
    makeSpeakRepeat(p(8), 6),
    makeListenTap(p(3), 7),
    makeDialogueQA(8, 2),
    makeListenTap(p(0), 9),
  ];
}
