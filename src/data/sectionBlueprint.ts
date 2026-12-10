/**
 * 10-Section × 20-Unit Full-Scale CEFR Curriculum Blueprint (A1 → C2)
 * Every section contains 20 distinct thematic units, and every unit contains 5–6 lessons
 * with progressive 4 -> 6 -> 8 -> 10 vocabulary growth across the 4 mastery rounds!
 */

export interface SectionMeta {
  number: number;
  badgeEn: string;
  badgeTh: string;
  titleEn: string;
  titleTh: string;
  descriptionEn: string;
  descriptionTh: string;
  accentFrom: string;
  accentTo: string;
}

export interface UnitThemeTemplate {
  categoryEn: string;
  categoryTh: string;
  titleEn: string;
  titleTh: string;
  descriptionEn: string;
  descriptionTh: string;
  /** 10 progressive phrases (indices 0..3 easy 1-2 words, 4..5 +2 words, 6..7 +2 words, 8..9 full sentences) */
  seeds: [en: string, th: string][];
}

export const TEN_SECTIONS_META: SectionMeta[] = [
  {
    number: 1,
    badgeEn: 'BEGINNER A1',
    badgeTh: 'เริ่มต้น A1',
    titleEn: 'Section 1 — First Steps & Core Foundations',
    titleTh: 'เซกชันที่ 1 — ปูพื้นฐานและคำศัพท์แรกพบ',
    descriptionEn: 'Start with 4 easy words per round and gradually expand to 8–10 words across 20 everyday foundation units.',
    descriptionTh: 'เริ่มจากคำง่ายๆ รอบละ 4 คำ แล้วค่อยๆ เพิ่มทีละ 1–2 คำร่วมกับคำเดิม ครอบคลุม 20 ยูนิตพื้นฐาน',
    accentFrom: '#B1975C',
    accentTo: '#102B1E',
  },
  {
    number: 2,
    badgeEn: 'ELEMENTARY A1+',
    badgeTh: 'พื้นฐานต่อยอด A1+',
    titleEn: 'Section 2 — Everyday Routines & Home',
    titleTh: 'เซกชันที่ 2 — กิจวัตรประจำวันและชีวิตที่บ้าน',
    descriptionEn: 'Talk about daily habits, time, family, weather, and personal plans across 20 practical units.',
    descriptionTh: 'สื่อสารเรื่องกิจวัตร เวลา ครอบครัว สภาพอากาศ และแผนการประจำวันครบ 20 ยูนิต',
    accentFrom: '#375D4B',
    accentTo: '#102B1E',
  },
  {
    number: 3,
    badgeEn: 'PRE-INT A2',
    badgeTh: 'ระดับต้น-กลาง A2',
    titleEn: 'Section 3 — Dining, Cafés & Shopping',
    titleTh: 'เซกชันที่ 3 — อาหาร คาเฟ่ และการช้อปปิ้ง',
    descriptionEn: 'Order at cafés, explore local markets, compare styles, and handle prices with ease.',
    descriptionTh: 'สั่งอาหารในคาเฟ่ เดินตลาด ถามราคา เปรียบเทียบสินค้า และชำระเงินอย่างมั่นใจ',
    accentFrom: '#B1975C',
    accentTo: '#375D4B',
  },
  {
    number: 4,
    badgeEn: 'TRAVEL A2+',
    badgeTh: 'ท่องเที่ยว A2+',
    titleEn: 'Section 4 — Grand Voyage & Navigation',
    titleTh: 'เซกชันที่ 4 — การเดินทาง โรงแรม และถามทาง',
    descriptionEn: 'Navigate airports, trains, luxury hotels, sightseeing, and emergencies anywhere on Earth.',
    descriptionTh: 'เช็กอินสนามบิน จองโรงแรม ขึ้นรถไฟ ถามทาง และแก้ปัญหาเฉพาะหน้าระหว่างเดินทาง',
    accentFrom: '#102B1E',
    accentTo: '#375D4B',
  },
  {
    number: 5,
    badgeEn: 'INTERMEDIATE B1',
    badgeTh: 'ระดับกลาง B1',
    titleEn: 'Section 5 — Social Life & Storytelling',
    titleTh: 'เซกชันที่ 5 — มิตรภาพ สังคม และการเล่าเรื่อง',
    descriptionEn: 'Share memories, make friends, express feelings, and tell engaging stories naturally.',
    descriptionTh: 'ทำความรู้จักเพื่อนใหม่ แสดงความรู้สึก แลกเปลี่ยนประสบการณ์ และเล่าเรื่องราวได้ลื่นไหล',
    accentFrom: '#B1975C',
    accentTo: '#102B1E',
  },
  {
    number: 6,
    badgeEn: 'CAREER B1+',
    badgeTh: 'ทำงาน & ธุรกิจ B1+',
    titleEn: 'Section 6 — Work, Business & Finance',
    titleTh: 'เซกชันที่ 6 — การทำงาน ธุรกิจ และการเงิน',
    descriptionEn: 'Communicate clearly in meetings, emails, negotiations, interviews, and global offices.',
    descriptionTh: 'ประชุมงาน เขียนอีเมล เจรจาธุรกิจ สัมภาษณ์งาน และบริหารการเงินอย่างมืออาชีพ',
    accentFrom: '#375D4B',
    accentTo: '#102B1E',
  },
  {
    number: 7,
    badgeEn: 'UPPER-INT B2',
    badgeTh: 'ระดับกลางสูง B2',
    titleEn: 'Section 7 — Health, Wellness & Nature',
    titleTh: 'เซกชันที่ 7 — สุขภาพ ไลฟ์สไตล์ และธรรมชาติ',
    descriptionEn: 'Discuss fitness, nutrition, medical care, mindfulness, sustainability, and the outdoors.',
    descriptionTh: 'สนทนาเรื่องสุขภาพ การออกกำลังกาย การพบแพทย์ อาหารคลีน และสิ่งแวดล้อม',
    accentFrom: '#B1975C',
    accentTo: '#375D4B',
  },
  {
    number: 8,
    badgeEn: 'CULTURE B2+',
    badgeTh: 'วัฒนธรรม & ศิลปะ B2+',
    titleEn: 'Section 8 — Culture, Arts & Entertainment',
    titleTh: 'เซกชันที่ 8 — วัฒนธรรม ศิลปะ ภาพยนตร์ และดนตรี',
    descriptionEn: 'Explore cinema, literature, architecture, festivals, culinary traditions, and modern media.',
    descriptionTh: 'พูดคุยเรื่องภาพยนตร์ ดนตรี วรรณกรรม สถาปัตยกรรม เทศกาล และวัฒนธรรมท้องถิ่น',
    accentFrom: '#102B1E',
    accentTo: '#B1975C',
  },
  {
    number: 9,
    badgeEn: 'ADVANCED C1',
    badgeTh: 'ระดับสูง C1',
    titleEn: 'Section 9 — Innovation, Science & Global Affairs',
    titleTh: 'เซกชันที่ 9 — เทคโนโลยี วิทยาศาสตร์ และสังคมโลก',
    descriptionEn: 'Debate ideas, analyze technology, economics, education, and complex viewpoints with precision.',
    descriptionTh: 'ถกประเด็นเทคโนโลยี AI เศรษฐกิจ การศึกษา และวิเคราะห์มุมมองซับซ้อนได้อย่างเฉียบคม',
    accentFrom: '#375D4B',
    accentTo: '#102B1E',
  },
  {
    number: 10,
    badgeEn: 'SOVEREIGN C2',
    badgeTh: 'ระดับเชี่ยวชาญสูงสุด C2',
    titleEn: 'Section 10 — Sovereign Mastery & Rhetoric',
    titleTh: 'เซกชันที่ 10 — วาทศิลป์ สำนวน และความเชี่ยวชาญสูงสุด',
    descriptionEn: 'Command idioms, nuance, diplomacy, humor, public speaking, and native-level elegance.',
    descriptionTh: 'เชี่ยวชาญสำนวนชั้นสูง การทูต อารมณ์ขัน การพูดในที่สาธารณะ และการใช้ภาษาดุจเจ้าของภาษา',
    accentFrom: '#B1975C',
    accentTo: '#102B1E',
  },
];

/**
 * 20 Distinct Thematic Unit Categories inside EVERY Section (scaled cleanly by Section CEFR level!)
 */
export const TWENTY_UNIT_THEMES: UnitThemeTemplate[] = [
  {
    categoryEn: 'Greetings', categoryTh: 'การทักทาย',
    titleEn: 'Warm Salutations', titleTh: 'คำทักทายแรกพบ',
    descriptionEn: 'Essential openings and warm welcomes', descriptionTh: 'คำทักทายพื้นฐานและการเปิดบทสนทนา',
    seeds: [
      ['Yes', 'ใช่'], ['No', 'ไม่'], ['Hello', 'สวัสดี'], ['Thank you', 'ขอบคุณ'],
      ['Good morning', 'อรุณสวัสดิ์'], ['Good evening', 'สวัสดีตอนเย็น'],
      ['How are you', 'คุณสบายดีไหม'], ['Nice to meet you', 'ยินดีที่ได้รู้จัก'],
      ['See you soon', 'แล้วพบกันใหม่เร็วๆ นี้'], ['Have a nice day', 'ขอให้มีวันที่ดี'],
    ],
  },
  {
    categoryEn: 'Politeness', categoryTh: 'มารยาทสังคม',
    titleEn: 'Grace & Courtesies', titleTh: 'คำสุภาพและการขอบคุณ',
    descriptionEn: 'Apologies, gratitude & kind requests', descriptionTh: 'คำขอบคุณ ขอโทษ และการขอความช่วยเหลือ',
    seeds: [
      ['Please', 'กรุณา'], ['Sorry', 'ขอโทษ'], ['Welcome', 'ยินดีต้อนรับ'], ['Help', 'ช่วยด้วย'],
      ['Excuse me', 'ขอโทษครับ/ค่ะ'], ['Thank you very much', 'ขอบคุณมาก'],
      ['No problem', 'ไม่เป็นไร'], ['With pleasure', 'ด้วยความยินดี'],
      ['Could you help me', 'ช่วยฉันหน่อยได้ไหม'], ['Please speak slowly', 'กรุณาพูดช้าๆ หน่อย'],
    ],
  },
  {
    categoryEn: 'Identity', categoryTh: 'แนะนำตัว',
    titleEn: 'Introducing Yourself', titleTh: 'การแนะนำตัวเอง',
    descriptionEn: 'Names, origins, and languages', descriptionTh: 'บอกชื่อ ประเทศบ้านเกิด และภาษาที่พูด',
    seeds: [
      ['Name', 'ชื่อ'], ['Friend', 'เพื่อน'], ['Country', 'ประเทศ'], ['Language', 'ภาษา'],
      ['My name is', 'ฉันชื่อ'], ['Nice to meet you', 'ยินดีที่ได้รู้จัก'],
      ['I am from Thailand', 'ฉันมาจากประเทศไทย'], ['I study languages', 'ฉันเรียนภาษา'],
      ['I speak a little', 'ฉันพูดได้นิดหน่อย'], ['Where are you from', 'คุณมาจากที่ไหน'],
    ],
  },
  {
    categoryEn: 'Numbers', categoryTh: 'ตัวเลข',
    titleEn: 'Numbers & Counting', titleTh: 'ตัวเลขและการนับจำนวน',
    descriptionEn: 'Count smoothly from one to one hundred', descriptionTh: 'นับเลขพื้นฐานและบอกจำนวนได้อย่างคล่องแคล่ว',
    seeds: [
      ['One', 'หนึ่ง'], ['Two', 'สอง'], ['Three', 'สาม'], ['Four', 'สี่'],
      ['Five', 'ห้า'], ['Ten', 'สิบ'],
      ['One two three', 'หนึ่ง สอง สาม'], ['Two cups please', 'ขอสองแก้วครับ/ค่ะ'],
      ['How many people', 'มากันกี่คนครับ'], ['Only one please', 'ขอแค่หนึ่งชิ้น'],
    ],
  },
  {
    categoryEn: 'Family', categoryTh: 'ครอบครัว',
    titleEn: 'Family & Loved Ones', titleTh: 'ครอบครัวและคนใกล้ชิด',
    descriptionEn: 'Parents, siblings, and warm bonds', descriptionTh: 'คำศัพท์สมาชิกในครอบครัวและความผูกพัน',
    seeds: [
      ['Mother', 'แม่'], ['Father', 'พ่อ'], ['Sister', 'พี่สาว/น้องสาว'], ['Brother', 'พี่ชาย/น้องชาย'],
      ['My family', 'ครอบครัวของฉัน'], ['Good friend', 'เพื่อนสนิท'],
      ['I love my family', 'ฉันรักครอบครัวของฉัน'], ['This is my sister', 'นี่คือน้องสาวของฉัน'],
      ['We live together', 'เราอยู่ด้วยกัน'], ['Family dinner tonight', 'มื้อค่ำกับครอบครัวคืนนี้'],
    ],
  },
  {
    categoryEn: 'Drinks', categoryTh: 'เครื่องดื่ม',
    titleEn: 'Café & Beverages', titleTh: 'กาแฟ ชา และเครื่องดื่ม',
    descriptionEn: 'Order coffee, tea, water & fresh juices', descriptionTh: 'สั่งกาแฟ ชา น้ำเย็น และเครื่องดื่มยอดนิยม',
    seeds: [
      ['Water', 'น้ำเปล่า'], ['Coffee', 'กาแฟ'], ['Tea', 'ชา'], ['Milk', 'นม'],
      ['Hot coffee', 'กาแฟร้อน'], ['Cold water', 'น้ำเย็น'],
      ['Green tea please', 'ขอชาเขียวครับ/ค่ะ'], ['Less sugar please', 'ขอหวานน้อยนะครับ'],
      ['One iced coffee please', 'ขอกาแฟเย็นหนึ่งแก้ว'], ['Fresh orange juice', 'น้ำส้มคั้นสด'],
    ],
  },
  {
    categoryEn: 'Food', categoryTh: 'อาหาร',
    titleEn: 'Culinary Flavors', titleTh: 'อาหารและรสชาติอร่อย',
    descriptionEn: 'Dishes, tastes, and compliments', descriptionTh: 'คำศัพท์อาหาร รสชาติ และการชมเชย',
    seeds: [
      ['Rice', 'ข้าว'], ['Bread', 'ขนมปัง'], ['Fruit', 'ผลไม้'], ['Sweet', 'หวาน'],
      ['Very delicious', 'อร่อยมาก'], ['Not spicy', 'ไม่เผ็ด'],
      ['This dish is great', 'อาหารจานนี้อร่อยมาก'], ['I am hungry now', 'ตอนนี้ฉันหิวแล้ว'],
      ['May I see the menu', 'ขอดูเมนูหน่อยได้ไหม'], ['The bill please', 'ขอเช็คบิลด้วยครับ/ค่ะ'],
    ],
  },
  {
    categoryEn: 'Time', categoryTh: 'เวลา',
    titleEn: 'Days, Hours & Schedules', titleTh: 'วัน เวลา และตารางนัด',
    descriptionEn: 'Today, tomorrow, mornings & appointments', descriptionTh: 'บอกเวลา วันนี้ พรุ่งนี้ และการนัดหมาย',
    seeds: [
      ['Today', 'วันนี้'], ['Tomorrow', 'พรุ่งนี้'], ['Morning', 'ตอนเช้า'], ['Night', 'กลางคืน'],
      ['Right now', 'ตอนนี้เลย'], ['Every day', 'ทุกวัน'],
      ['What time is it', 'ตอนนี้กี่โมงแล้ว'], ['See you tomorrow', 'เจอกันพรุ่งนี้นะ'],
      ['We are on time', 'เรามาตรงเวลา'], ['Let us meet at noon', 'ไว้เจอกันตอนเที่ยงนะ'],
    ],
  },
  {
    categoryEn: 'Weather', categoryTh: 'สภาพอากาศ',
    titleEn: 'Seasons & Climate', titleTh: 'อากาศและฤดูกาล',
    descriptionEn: 'Sun, rain, breeze & seasonal chats', descriptionTh: 'คุยเรื่องแดด ฝน ลมเย็น และฤดูกาลต่างๆ',
    seeds: [
      ['Sun', 'พระอาทิตย์'], ['Rain', 'ฝน'], ['Wind', 'ลม'], ['Cold', 'หนาว/เย็น'],
      ['Warm weather', 'อากาศอบอุ่น'], ['Blue sky', 'ท้องฟ้าสีคราม'],
      ['It is sunny today', 'วันนี้แดดออกสดใส'], ['It might rain soon', 'ฝนอาจจะตกเร็วๆ นี้'],
      ['The breeze feels nice', 'ลมพัดเย็นสบายมาก'], ['I love cool mornings', 'ฉันชอบอากาศเย็นตอนเช้า'],
    ],
  },
  {
    categoryEn: 'Colors & Style', categoryTh: 'สีและสไตล์',
    titleEn: 'Colors, Objects & Aesthetic', titleTh: 'สีสัน สิ่งของ และดีไซน์',
    descriptionEn: 'Describe colors, textures & favorites', descriptionTh: 'บรรยายสีสัน รูปทรง และสไตล์ที่ชอบ',
    seeds: [
      ['White', 'สีขาว'], ['Green', 'สีเขียว'], ['Gold', 'สีทอง'], ['Black', 'สีดำ'],
      ['Very elegant', 'สง่างามมาก'], ['Clean design', 'ดีไซน์สะอาดตา'],
      ['I like this color', 'ฉันชอบสีนี้'], ['Do you have white', 'มีสีขาวไหมครับ'],
      ['This looks beautiful', 'อันนี้ดูสวยงามมาก'], ['Simple and timeless', 'เรียบง่ายและเหนือกาลเวลา'],
    ],
  },
  {
    categoryEn: 'Home', categoryTh: 'บ้านและที่พัก',
    titleEn: 'Rooms & Living Space', titleTh: 'ห้องต่างๆ และการใช้ชีวิต',
    descriptionEn: 'Kitchen, desk, window & cozy spaces', descriptionTh: 'คำศัพท์ภายในบ้านและสิ่งอำนวยความสะดวก',
    seeds: [
      ['House', 'บ้าน'], ['Room', 'ห้อง'], ['Table', 'โต๊ะ'], ['Window', 'หน้าต่าง'],
      ['Quiet room', 'ห้องเงียบสงบ'], ['Bright light', 'แสงสว่างสดใส'],
      ['Welcome to my home', 'ยินดีต้อนรับสู่บ้านฉัน'], ['Open the window please', 'ช่วยเปิดหน้าต่างหน่อย'],
      ['This chair is comfortable', 'เก้าอี้ตัวนี้นั่งสบายมาก'], ['I relax at home', 'ฉันพักผ่อนอยู่ที่บ้าน'],
    ],
  },
  {
    categoryEn: 'Shopping', categoryTh: 'ช้อปปิ้ง',
    titleEn: 'Boutique & Prices', titleTh: 'การเลือกซื้อและถามราคา',
    descriptionEn: 'Ask prices, try items & pay smoothly', descriptionTh: 'สอบถามราคา ลองสินค้า และจ่ายเงิน',
    seeds: [
      ['Price', 'ราคา'], ['Card', 'บัตร'], ['Bag', 'กระเป๋า'], ['Gift', 'ของขวัญ'],
      ['How much', 'ราคาเท่าไหร่'], ['Too expensive', 'แพงไปหน่อย'],
      ['Can I pay by card', 'จ่ายด้วยบัตรได้ไหม'], ['I will take this one', 'ฉันขอรับชิ้นนี้'],
      ['Can I try this on', 'ขอลองสวมอันนี้ได้ไหม'], ['Please wrap it nicely', 'ช่วยห่อของขวัญให้สวยๆ หน่อย'],
    ],
  },
  {
    categoryEn: 'Directions', categoryTh: 'การบอกทาง',
    titleEn: 'City Streets & Maps', titleTh: 'แผนที่และการถามทาง',
    descriptionEn: 'Left, right, straight & nearby landmarks', descriptionTh: 'เลี้ยวซ้าย เลี้ยวขวา ตรงไป และสถานที่ใกล้เคียง',
    seeds: [
      ['Left', 'ซ้าย'], ['Right', 'ขวา'], ['Here', 'ที่นี่'], ['Near', 'ใกล้'],
      ['Go straight', 'ตรงไปเลย'], ['Turn right', 'เลี้ยวขวา'],
      ['Where is the station', 'สถานีรถไฟอยู่ที่ไหน'], ['Is it far from here', 'ไกลจากที่นี่ไหม'],
      ['Cross the street here', 'ข้ามถนนตรงนี้ได้เลย'], ['It is right next door', 'อยู่ติดกันนี่เอง'],
    ],
  },
  {
    categoryEn: 'Transport', categoryTh: 'การเดินทาง',
    titleEn: 'Trains, Flights & Rides', titleTh: 'รถไฟ เครื่องบิน และการเดินทาง',
    descriptionEn: 'Tickets, seats, airports & smooth transit', descriptionTh: 'จองตั๋ว เลือกที่นั่ง สนามบิน และแท็กซี่',
    seeds: [
      ['Train', 'รถไฟ'], ['Ticket', 'ตั๋ว'], ['Airport', 'สนามบิน'], ['Taxi', 'แท็กซี่'],
      ['One ticket', 'ตั๋วหนึ่งใบ'], ['Next stop', 'ป้ายถัดไป'],
      ['To the airport please', 'ไปสนามบินครับ/ค่ะ'], ['When does the train leave', 'รถไฟออกกี่โมง'],
      ['I need a window seat', 'ขอที่นั่งริมหน้าต่าง'], ['Have a safe flight', 'เดินทางโดยสวัสดิภาพนะ'],
    ],
  },
  {
    categoryEn: 'Hotel', categoryTh: 'โรงแรม',
    titleEn: 'Luxury Stays & Check-In', titleTh: 'การเช็กอินโรงแรมและที่พัก',
    descriptionEn: 'Reservations, keys, breakfast & views', descriptionTh: 'ยืนยันการจอง คีย์การ์ด อาหารเช้า และบริการห้องพัก',
    seeds: [
      ['Hotel', 'โรงแรม'], ['Key', 'กุญแจ'], ['Breakfast', 'อาหารเช้า'], ['View', 'วิวทิวทัศน์'],
      ['Room key', 'กุญแจห้อง'], ['Check in', 'เช็กอิน'],
      ['I have a reservation', 'ฉันจองห้องไว้แล้ว'], ['Is breakfast included', 'รวมอาหารเช้าด้วยไหม'],
      ['What is the Wi-Fi password', 'รหัสไวไฟคืออะไรครับ'], ['Thank you for your hospitality', 'ขอบคุณสำหรับการต้อนรับอันอบอุ่น'],
    ],
  },
  {
    categoryEn: 'Emotions', categoryTh: 'อารมณ์ความรู้สึก',
    titleEn: 'Moods & Expressions', titleTh: 'ความรู้สึกและการแสดงออก',
    descriptionEn: 'Joy, calm, excitement & empathy', descriptionTh: 'บอกความรู้สึก ดีใจ สบายใจ ตื่นเต้น และให้กำลังใจ',
    seeds: [
      ['Happy', 'มีความสุข'], ['Calm', 'สงบใจ'], ['Excited', 'ตื่นเต้น'], ['Tired', 'เหนื่อย'],
      ['Feel great', 'รู้สึกเยี่ยมมาก'], ['Very proud', 'ภูมิใจมาก'],
      ['I am so happy today', 'วันนี้ฉันมีความสุขมาก'], ['Do not worry at all', 'ไม่ต้องกังวลเลยนะ'],
      ['Everything will be fine', 'ทุกอย่างจะผ่านไปด้วยดี'], ['You did an amazing job', 'คุณทำได้ยอดเยี่ยมมาก'],
    ],
  },
  {
    categoryEn: 'Hobbies', categoryTh: 'งานอดิเรก',
    titleEn: 'Music, Books & Leisure', titleTh: 'ดนตรี หนังสือ และเวลาว่าง',
    descriptionEn: 'Talk about passions, cinema & weekend fun', descriptionTh: 'คุยเรื่องเพลง หนัง การอ่านหนังสือ และกิจกรรมยามว่าง',
    seeds: [
      ['Music', 'ดนตรี'], ['Book', 'หนังสือ'], ['Movie', 'ภาพยนตร์'], ['Travel', 'ท่องเที่ยว'],
      ['Listen to music', 'ฟังเพลง'], ['Read a book', 'อ่านหนังสือ'],
      ['I love taking photos', 'ฉันชอบถ่ายรูปมาก'], ['What music do you like', 'คุณชอบฟังเพลงแนวไหน'],
      ['Let us watch a film', 'ไปดูหนังกันไหม'], ['Weekend adventure', 'ทริปผจญภัยวันหยุด'],
    ],
  },
  {
    categoryEn: 'Work & Study', categoryTh: 'งานและการเรียน',
    titleEn: 'Focus, Goals & Projects', titleTh: 'เป้าหมาย การเรียน และการทำงาน',
    descriptionEn: 'Meetings, ideas, focus & growth', descriptionTh: 'การประชุม ไอเดีย การตั้งเป้าหมาย และความก้าวหน้า',
    seeds: [
      ['Work', 'งาน'], ['Study', 'เรียน'], ['Idea', 'ไอเดีย'], ['Goal', 'เป้าหมาย'],
      ['Great idea', 'ไอเดียยอดเยี่ยม'], ['Team meeting', 'ประชุมทีม'],
      ['I learn every day', 'ฉันเรียนรู้ทุกวัน'], ['Let us start the project', 'มาเริ่มโปรเจกต์กันเถอะ'],
      ['Practice brings mastery', 'การฝึกซ้ำนำมาซึ่งความเชี่ยวชาญ'], ['Congratulations on your success', 'ขอแสดงความยินดีกับความสำเร็จ'],
    ],
  },
  {
    categoryEn: 'Health', categoryTh: 'สุขภาพ',
    titleEn: 'Wellness & Care', titleTh: 'การดูแลสุขภาพและร่างกาย',
    descriptionEn: 'Rest, hydration, pharmacy & feeling well', descriptionTh: 'การพักผ่อน ดื่มน้ำ ร้านขายยา และการดูแลตัวเอง',
    seeds: [
      ['Health', 'สุขภาพ'], ['Sleep', 'นอนหลับ'], ['Doctor', 'แพทย์'], ['Rest', 'พักผ่อน'],
      ['Drink water', 'ดื่มน้ำเยอะๆ'], ['Take care', 'ดูแลตัวเองด้วยนะ'],
      ['I feel much better', 'ฉันรู้สึกดีขึ้นมากแล้ว'], ['Where is the pharmacy', 'ร้านขายยาอยู่ที่ไหน'],
      ['Get plenty of rest', 'พักผ่อนให้เพียงพอนะ'], ['Healthy mind and body', 'สุขภาพกายและใจแข็งแรง'],
    ],
  },
  {
    categoryEn: 'Mastery Capstone', categoryTh: 'บทสรุปเซกชัน',
    titleEn: 'Section Synthesis & Fluency', titleTh: 'ทบทวนรวมและสอบวัดระดับเซกชัน',
    descriptionEn: 'Weave everything from Units 1–19 into fluent conversation', descriptionTh: 'หลอมรวมคำศัพท์และประโยคทั้ง 19 ยูนิตเข้าด้วยกันอย่างมั่นใจ',
    seeds: [
      ['Journey', 'การเดินทาง'], ['Flame', 'เปลวไฟ'], ['Success', 'ความสำเร็จ'], ['World', 'โลกกว้าง'],
      ['Keep going', 'ก้าวต่อไปนะ'], ['Never give up', 'อย่ายอมแพ้'],
      ['Every language opens a world', 'ทุกภาษาเปิดประตูสู่โลกใบใหม่'], ['I feel confident now', 'ตอนนี้ฉันมั่นใจขึ้นมาก'],
      ['Thank you for learning with me', 'ขอบคุณที่เรียนรู้ไปด้วยกัน'], ['Ready for the next section', 'พร้อมลุยเซกชันถัดไปแล้ว'],
    ],
  },
];

type SeedPair = [en: string, th: string];

/**
 * CEFR-scaled phrase packs for Sections 2..10 (A1+ -> C2) so higher sections genuinely
 * step up in grammar, naturalness, and sentence richness instead of recycling A1 single words!
 * Every 10-item pack is strictly ordered from shortest/easiest [0..3] -> mid [4..7] -> richest [8..9].
 */
const SECTION_CEFR_PACKS: Record<number, SeedPair[][]> = {
  // Section 2 — A1+ Everyday Routines & Home (2 words -> 6-word daily sentences)
  2: [
    [
      ['Wake up', 'ตื่นนอน'],
      ['At home', 'ที่บ้าน'],
      ['Every morning', 'ทุกเช้า'],
      ['Quick breakfast', 'มื้อเช้าแบบเร่งด่วน'],
      ['I wake up early', 'ฉันตื่นนอนแต่เช้า'],
      ['Make warm coffee', 'ชงกาแฟอุ่นๆ'],
      ['I brush my teeth now', 'ตอนนี้ฉันแปรงฟัน'],
      ['We eat breakfast together', 'เรากินมื้อเช้าด้วยกัน'],
      ['I leave home at eight', 'ฉันออกจากบ้านตอนแปดโมง'],
      ['My morning routine feels calm', 'กิจวัตรตอนเช้าของฉันสงบดีมาก'],
    ],
    [
      ['Clean room', 'ห้องสะอาด'],
      ['Quiet desk', 'โต๊ะทำงานเงียบสงบ'],
      ['Fresh air', 'อากาศบริสุทธิ์'],
      ['After work', 'หลังเลิกงาน'],
      ['Cook dinner tonight', 'ทำมื้อเย็นคืนนี้'],
      ['Wash the dishes', 'ล้างจานให้เรียบร้อย'],
      ['Please close the window', 'ช่วยปิดหน้าต่างหน่อยนะ'],
      ['I read before bedtime', 'ฉันอ่านหนังสือก่อนนอน'],
      ['Our home feels very cozy', 'บ้านของเรารู้สึกอบอุ่นมาก'],
      ['Let us tidy the kitchen together', 'มาช่วยกันเก็บครัวให้เรียบร้อยกันเถอะ'],
    ],
    [
      ['Free time', 'เวลาว่าง'],
      ['This weekend', 'สุดสัปดาห์นี้'],
      ['Short walk', 'เดินเล่นสั้นๆ'],
      ['Good habit', 'นิสัยที่ดี'],
      ['Call my mother', 'โทรหาคุณแม่'],
      ['Visit old friends', 'ไปเยี่ยมเพื่อนเก่า'],
      ['I study every evening', 'ฉันทบทวนบทเรียนทุกเย็น'],
      ['We walk in the park', 'เราเดินเล่นในสวนสาธารณะ'],
      ['Sunday morning is my favorite time', 'เช้าวันอาทิตย์คือช่วงเวลาโปรดของฉัน'],
      ['Small daily habits bring steady progress', 'นิสัยเล็กๆ ทุกวันสร้างความก้าวหน้าอย่างมั่นคง'],
    ],
    [
      ['Cloudy sky', 'ท้องฟ้ามีเมฆ'],
      ['Cool breeze', 'ลมเย็นสบาย'],
      ['Warm coat', 'เสื้อโค้ตอุ่นๆ'],
      ['Rainy afternoon', 'บ่ายที่ฝนตก'],
      ['Bring an umbrella', 'พกร่มไปด้วยนะ'],
      ['Check the forecast', 'เช็กพยากรณ์อากาศ'],
      ['Today feels cooler than yesterday', 'วันนี้อากาศเย็นกว่าเมื่อวาน'],
      ['The rain stopped ten minutes ago', 'ฝนเพิ่งหยุดตกไปสิบนาทีที่แล้ว'],
      ['Let us stay inside and drink tea', 'อยู่ข้างในบ้านแล้วจิบชากันดีกว่า'],
      ['Autumn evenings are peaceful and crisp', 'ยามเย็นฤดูใบไม้ร่วงเงียบสงบและสดชื่นมาก'],
    ],
  ],

  // Section 3 — A2 Dining, Cafés & Shopping (2-3 words -> polite service requests)
  3: [
    [
      ['Table for two', 'โต๊ะสำหรับสองท่าน'],
      ['Iced latte', 'ลาเต้เย็น'],
      ['Oat milk', 'นมข้าวโอ๊ต'],
      ['House special', 'เมนูพิเศษของร้าน'],
      ['Less sweet please', 'ขอหวานน้อยนะครับ'],
      ['With extra ice', 'ขอน้ำแข็งเพิ่มหน่อย'],
      ['Could we sit near the window', 'ขอเรานั่งริมหน้าต่างได้ไหม'],
      ['What pastry is fresh today', 'วันนี้ขนมอบชิ้นไหนเพิ่งอบใหม่ครับ'],
      ['I would like one iced matcha latte', 'ฉันขอชาเขียวมัทฉะลาเต้เย็นหนึ่งแก้ว'],
      ['Everything on this menu looks delicious', 'ทุกเมนูในเล่มนี้ดูน่าทานไปหมดเลย'],
    ],
    [
      ['Medium size', 'ไซซ์กลาง'],
      ['Soft cotton', 'ผ้าฝ้ายเนื้อนุ่ม'],
      ['Fitting room', 'ห้องลองเสื้อ'],
      ['Receipt please', 'ขอใบเสร็จด้วยครับ'],
      ['Is there a smaller size', 'มีไซซ์ที่เล็กกว่านี้ไหม'],
      ['Do you have another color', 'มีสีอื่นให้เลือกอีกไหมครับ'],
      ['Can I try this jacket on', 'ขอลองสวมแจ็กเก็ตตัวนี้ได้ไหม'],
      ['This fabric feels very light and soft', 'ผ้าผืนนี้สัมผัสบางเบาและนุ่มมาก'],
      ['Could you wrap this as a gift', 'ช่วยห่อชิ้นนี้เป็นของขวัญให้หน่อยได้ไหม'],
      ['I prefer simple designs that last long', 'ฉันชอบดีไซน์เรียบง่ายที่ใช้งานได้นาน'],
    ],
    [
      ['Local market', 'ตลาดท้องถิ่น'],
      ['Fresh fruit', 'ผลไม้สด'],
      ['Fair price', 'ราคายุติธรรม'],
      ['Paper bag', 'ถุงกระดาษ'],
      ['How fresh is this', 'อันนี้สดใหม่แค่ไหนครับ'],
      ['Are these seasonal mangoes', 'มะม่วงพวกนี้เป็นผลไม้ตามฤดูกาลไหม'],
      ['Can I pay by contactless card', 'ฉันแตะจ่ายด้วยบัตรได้ไหมครับ'],
      ['Two hundred grams of strawberries please', 'ขอสตรอว์เบอร์รีสองร้อยกรัมครับ'],
      ['Thank you for choosing the ripest ones', 'ขอบคุณที่ช่วยเลือกลูกที่สุกกำลังดีให้ครับ'],
      ['Shopping at morning markets is always lively', 'เดินซื้อของที่ตลาดเช้ามีชีวิตชีวาเสมอ'],
    ],
    [
      ['No peanuts', 'ไม่ใส่ถั่วลิสง'],
      ['Vegetarian dish', 'อาหารมังสวิรัติ'],
      ['Sparkling water', 'น้ำแร่มีฟอง'],
      ['Split the bill', 'หารค่าอาหาร'],
      ['Is this dish very spicy', 'อาหารจานนี้เผ็ดมากไหมครับ'],
      ['Could we order two more plates', 'ขอสั่งเพิ่มอีกสองจานได้ไหม'],
      ['Please bring the sauces on the side', 'กรุณาแยกน้ำจิ้มใส่ถ้วยมาให้ด้วยนะครับ'],
      ['This soup tastes rich and comforting', 'ซุปถ้วยนี้รสชาติกลมกล่อมและอุ่นท้องมาก'],
      ['Could we pay separately by card please', 'ขอพวกเราแยกจ่ายด้วยบัตรได้ไหมครับ'],
      ['Compliments to the chef for this wonderful meal', 'ฝากชมเชฟด้วยนะครับ มื้อนี้ยอดเยี่ยมมาก'],
    ],
  ],

  // Section 4 — A2+ Grand Voyage & Navigation
  4: [
    [
      ['Boarding pass', 'บัตรขึ้นเครื่อง'],
      ['Window seat', 'ที่นั่งริมหน้าต่าง'],
      ['Gate twelve', 'ประตูทางออกสิบสอง'],
      ['Carry-on bag', 'กระเป๋าถือขึ้นเครื่อง'],
      ['Check in online', 'เช็กอินออนไลน์'],
      ['Where is baggage claim', 'สายพานรับกระเป๋าอยู่ตรงไหนครับ'],
      ['Is this flight departing on time', 'เที่ยวบินนี้ออกตรงเวลาใช่ไหมครับ'],
      ['Could I change to an aisle seat', 'ขอเปลี่ยนเป็นที่นั่งริมทางเดินได้ไหม'],
      ['Please keep your passport ready at customs', 'กรุณาเตรียมหนังสือเดินทางให้พร้อมที่ด่านศุลกากร'],
      ['Our connecting flight leaves in two hours', 'เที่ยวบินต่อเครื่องของเราจะออกในอีกสองชั่วโมง'],
    ],
    [
      ['Express train', 'รถไฟด่วน'],
      ['Return ticket', 'ตั๋วไป-กลับ'],
      ['Platform four', 'ชานชาลาที่สี่'],
      ['Next transfer', 'จุดเปลี่ยนขบวนถัดไป'],
      ['Which line goes downtown', 'สายไหนวิ่งเข้าสู่ใจกลางเมืองครับ'],
      ['How long is the train ride', 'นั่งรถไฟใช้เวลานานแค่ไหนครับ'],
      ['Does this train stop at central station', 'รถไฟขบวนนี้จอดที่สถานีกลางไหม'],
      ['Excuse me is this seat taken', 'ขอโทษครับ ที่นั่งตรงนี้มีคนนั่งหรือยัง'],
      ['Get off at the third stop ahead', 'ลงที่ป้ายที่สามข้างหน้าได้เลยครับ'],
      ['Taking the morning express saves an hour', 'นั่งรถไฟด่วนตอนเช้าช่วยประหยัดเวลาได้หนึ่งชั่วโมง'],
    ],
    [
      ['Early check-in', 'เช็กอินก่อนเวลา'],
      ['Late checkout', 'เช็กเอาต์ล่าช้า'],
      ['City view', 'วิวเมือง'],
      ['Extra pillow', 'หมอนเสริม'],
      ['Can you hold our luggage', 'ฝากกระเป๋าเดินทางไว้ก่อนได้ไหมครับ'],
      ['What time does breakfast start', 'อาหารเช้าเริ่มเสิร์ฟกี่โมงครับ'],
      ['Could we request a quiet higher floor', 'ขอห้องชั้นสูงที่เงียบสงบได้ไหมครับ'],
      ['The air conditioner is not cooling properly', 'เครื่องปรับอากาศในห้องไม่ค่อยเย็นครับ'],
      ['Could the concierge call us a taxi', 'รบกวนพนักงานช่วยเรียกแท็กซี่ให้หน่อยได้ไหม'],
      ['We truly enjoyed our peaceful stay here', 'พวกเราประทับใจการเข้าพักอันแสนสงบที่นี่มาก'],
    ],
    [
      ['Old town', 'ย่านเมืองเก่า'],
      ['Walking map', 'แผนที่เดินเที่ยว'],
      ['Hidden alley', 'ตรอกลับน่าเดิน'],
      ['Sunset viewpoint', 'จุดชมพระอาทิตย์ตก'],
      ['How far is the museum', 'พิพิธภัณฑ์อยู่ไกลจากที่นี่ไหมครับ'],
      ['Turn left after the bridge', 'ข้ามสะพานแล้วเลี้ยวซ้ายได้เลย'],
      ['Is it safe to walk here tonight', 'เดินแถวนี้ตอนกลางคืนปลอดภัยไหมครับ'],
      ['Could you take a photo of us', 'รบกวนช่วยถ่ายรูปให้พวกเราหน่อยได้ไหม'],
      ['This neighborhood looks charming in golden light', 'ย่านนี้ดูมีเสน่ห์มากยามแสงแดดสีทองสาดส่อง'],
      ['Getting slightly lost helps you discover local gems', 'การหลงทางเล็กน้อยช่วยให้เราค้นพบร้านลับท้องถิ่น'],
    ],
  ],

  // Section 5 — B1 Social Life & Storytelling
  5: [
    [
      ['First impression', 'ความประทับใจแรก'],
      ['Warm welcome', 'การต้อนรับอันอบอุ่น'],
      ['Shared interest', 'ความสนใจร่วมกัน'],
      ['Long story', 'เรื่องราวอันยาวนาน'],
      ['How have you been lately', 'ช่วงนี้คุณเป็นอย่างไรบ้าง'],
      ['It has been ages since then', 'ไม่ได้เจอกันนานมากตั้งแต่ตอนนั้น'],
      ['I was pleasantly surprised by how kind they were', 'ฉันประทับใจมากที่พวกเขาใจดีขนาดนี้'],
      ['We stayed up talking until midnight', 'พวกเรานั่งคุยกันจนถึงเที่ยงคืนเลย'],
      ['Meeting people from different cultures broadens my view', 'การได้รู้จักคนต่างวัฒนธรรมช่วยเปิดมุมมองของฉัน'],
      ['That unexpected trip became my favorite memory of all', 'ทริปที่ไม่ได้วางแผนนั้นกลายเป็นความทรงจำที่ฉันรักที่สุด'],
    ],
    [
      ['Honest advice', 'คำแนะนำอย่างจริงใจ'],
      ['Kind gesture', 'น้ำใจอันงดงาม'],
      ['Close bond', 'ความผูกพันแน่นแฟ้น'],
      ['Mutual respect', 'ความเคารพซึ่งกันและกัน'],
      ['Thank you for listening to me', 'ขอบคุณที่รับฟังฉันนะ'],
      ['I completely understand how you feel', 'ฉันเข้าใจความรู้สึกของคุณอย่างถ่องแท้'],
      ['Whenever you need help just give me a call', 'เมื่อไหร่ที่ต้องการความช่วยเหลือ โทรหาฉันได้เสมอ'],
      ['We should catch up over coffee next week', 'สัปดาห์หน้าเรานัดจิบกาแฟอัปเดตชีวิตกันเถอะ'],
      ['True friends celebrate your wins without hesitation', 'เพื่อนแท้จะร่วมยินดีกับความสำเร็จของคุณอย่างเต็มใจ'],
      ['Even a short conversation can brighten an entire week', 'แม้บทสนทนาสั้นๆ ก็ช่วยทำให้ทั้งสัปดาห์สดใสขึ้นได้'],
    ],
    [
      ['Weekend plan', 'แผนวันหยุด'],
      ['Live concert', 'คอนเสิร์ตสด'],
      ['Board games', 'บอร์ดเกม'],
      ['Fun surprise', 'เซอร์ไพรส์สุดสนุก'],
      ['Are you free this Saturday evening', 'เย็นวันเสาร์นี้คุณว่างไหม'],
      ['Count me in for the dinner', 'นับฉันไปด้วยสำหรับมื้อค่ำนี้นะ'],
      ['Let me double check my calendar first', 'ขอฉันเช็กตารางนัดในปฏิทินก่อนนะ'],
      ['We decided to try a new neighborhood café', 'พวกเราตัดสินใจไปลองคาเฟ่เปิดใหม่แถวบ้าน'],
      ['If the weather stays clear we can picnic outside', 'ถ้าอากาศยังปลอดโปร่ง เราออกไปปิกนิกข้างนอกกันได้'],
      ['Spending unhurried time together matters more than fancy plans', 'การใช้เวลาอย่างไม่เร่งรีบด้วยกันสำคัญกว่าแผนหรูหรา'],
    ],
    [
      ['Turning point', 'จุดเปลี่ยนสำคัญ'],
      ['Valuable lesson', 'บทเรียนล้ำค่า'],
      ['Bold decision', 'การตัดสินใจครั้งกล้าหาญ'],
      ['Fresh start', 'การเริ่มต้นใหม่'],
      ['Looking back I am glad I tried', 'มองย้อนกลับไป ฉันดีใจที่ได้ลองทำ'],
      ['At first I felt nervous about moving abroad', 'ตอนแรกฉันรู้สึกกังวลกับการย้ายไปอยู่ต่างประเทศ'],
      ['Step by step everything began to feel familiar', 'ทีละก้าว ทุกอย่างก็เริ่มคุ้นเคยมากขึ้นเรื่อยๆ'],
      ['Every mistake taught me something genuinely useful', 'ทุกความผิดพลาดสอนบทเรียนที่มีประโยชน์จริงๆ ให้ฉัน'],
      ['I never imagined I would speak another language fluently', 'ฉันไม่เคยคิดเลยว่าจะพูดอีกภาษาหนึ่งได้คล่องขนาดนี้'],
      ['Sharing our stories reminds us how much we have in common', 'การเล่าเรื่องราวของกันและกันย้ำเตือนว่าเรามีอะไรคล้ายกันมาก'],
    ],
  ],

  // Section 6 — B1+ Work, Business & Finance
  6: [
    [
      ['Project scope', 'ขอบเขตโปรเจกต์'],
      ['Clear timeline', 'กรอบเวลาที่ชัดเจน'],
      ['Daily standup', 'ประชุมอัปเดตสั้นประจำวัน'],
      ['Key milestone', 'หมุดหมายสำคัญ'],
      ['Let us align on priorities', 'เรามาจัดลำดับความสำคัญให้ตรงกันเถอะ'],
      ['Could you share the latest deck', 'รบกวนส่งสไลด์เวอร์ชันล่าสุดให้หน่อยได้ไหม'],
      ['We are slightly ahead of our quarterly schedule', 'ตอนนี้เราคืบหน้าเร็วกว่าแผนไตรมาสเล็กน้อย'],
      ['Let us confirm the deadline before Friday afternoon', 'มายืนยันกำหนดส่งงานกันก่อนบ่ายวันศุกร์นะครับ'],
      ['Clear communication prevents most delays in cross-team projects', 'การสื่อสารที่ชัดเจนช่วยป้องกันความล่าช้าในงานข้ามทีมได้มาก'],
      ['Thank you everyone for preparing such thoughtful updates today', 'ขอบคุณทุกคนที่เตรียมข้อมูลอัปเดตมาอย่างรอบคอบในวันนี้'],
    ],
    [
      ['Client feedback', 'ข้อเสนอแนะจากลูกค้า'],
      ['Smart solution', 'ทางออกที่ชาญฉลาด'],
      ['Next steps', 'ขั้นตอนถัดไป'],
      ['Action items', 'รายการสิ่งที่ต้องดำเนินการ'],
      ['I appreciate your constructive feedback', 'ฉันขอบคุณสำหรับข้อเสนอแนะที่สร้างสรรค์ครับ'],
      ['Could we schedule a quick follow-up call', 'ขอนัดโทรติดตามงานสั้นๆ ได้ไหมครับ'],
      ['Let me summarize the three points we agreed upon', 'ขอฉันสรุปประเด็นหลักสามข้อที่เราเห็นพ้องกันนะครับ'],
      ['This approach keeps both quality and speed balanced', 'แนวทางนี้ช่วยรักษาสมดุลทั้งคุณภาพและความรวดเร็ว'],
      ['Please let me know if any section needs revision', 'หากส่วนใดต้องปรับแก้ แจ้งฉันได้ทันทีเลยครับ'],
      ['Building lasting client trust depends on delivering consistent value', 'การสร้างความไว้วางใจระยะยาวกับลูกค้าขึ้นอยู่กับการส่งมอบคุณค่าสม่ำเสมอ'],
    ],
    [
      ['Monthly budget', 'งบประมาณรายเดือน'],
      ['Long-term savings', 'เงินออมระยะยาว'],
      ['Smart investment', 'การลงทุนอย่างชาญฉลาด'],
      ['Exchange rate', 'อัตราแลกเปลี่ยน'],
      ['Track your expenses weekly', 'จดบันทึกรายจ่ายทุกสัปดาห์'],
      ['Compare total costs before signing', 'เปรียบเทียบต้นทุนรวมก่อนเซ็นสัญญา'],
      ['We reduced operating costs without lowering product quality', 'เราลดต้นทุนการดำเนินงานโดยไม่ลดคุณภาพสินค้า'],
      ['Setting an emergency fund brings real peace of mind', 'การมีเงินสำรองฉุกเฉินช่วยสร้างความสบายใจอย่างแท้จริง'],
      ['Could you send the itemized invoice by tomorrow morning', 'รบกวนส่งใบแจ้งหนี้แบบแจกแจงรายการภายในพรุ่งนี้เช้าได้ไหม'],
      ['Sustainable financial growth comes from patience and disciplined choices', 'การเติบโตทางการเงินอย่างยั่งยืนเกิดจากความอดทนและวินัยในการตัดสินใจ'],
    ],
    [
      ['Career growth', 'ความก้าวหน้าในสายอาชีพ'],
      ['Strong portfolio', 'แฟ้มผลงานที่โดดเด่น'],
      ['Team leadership', 'ภาวะผู้นำทีม'],
      ['Problem solving', 'การแก้ปัญหาอย่างเป็นระบบ'],
      ['What excites you about this role', 'อะไรในตำแหน่งนี้ที่ทำให้คุณรู้สึกตื่นเต้น'],
      ['I thrive in collaborative and fast-paced teams', 'ฉันทำงานได้ดีในทีมที่ร่วมมือกันและเคลื่อนไหวไว'],
      ['In my previous role I led a five-person launch', 'ในตำแหน่งก่อนหน้า ฉันนำทีมห้าคนเปิดตัวโปรเจกต์ใหม่'],
      ['I enjoy turning complex user problems into simple tools', 'ฉันชอบเปลี่ยนปัญหาซับซ้อนของผู้ใช้ให้กลายเป็นเครื่องมือที่ใช้ง่าย'],
      ['How does your team measure success during the first quarter', 'ทีมของคุณวัดผลความสำเร็จในช่วงไตรมาสแรกอย่างไรครับ'],
      ['Continuous learning keeps every career resilient and inspiring', 'การเรียนรู้อย่างต่อเนื่องทำให้อาชีพการงานมั่นคงและเต็มไปด้วยแรงบันดาลใจ'],
    ],
  ],

  // Section 7 — B2 Health, Wellness & Nature
  7: [
    [
      ['Mindful breathing', 'การหายใจอย่างมีสติ'],
      ['Deep sleep', 'การนอนหลับลึก'],
      ['Balanced nutrition', 'โภชนาการที่สมดุล'],
      ['Daily hydration', 'การดื่มน้ำให้เพียงพอทุกวัน'],
      ['Stretching relieves shoulder tension quickly', 'การยืดเหยียดช่วยคลายอาการตึงไหล่ได้อย่างรวดเร็ว'],
      ['Consistent rest improves both focus and mood', 'การพักผ่อนอย่างสม่ำเสมอช่วยพัฒนาทั้งสมาธิและอารมณ์'],
      ['Although work gets busy I protect my evening walk', 'แม้ว่างานจะยุ่งแค่ไหน ฉันก็ยังรักษาเวลาเดินเล่นตอนเย็นไว้'],
      ['Drinking enough water keeps energy steady throughout the afternoon', 'การดื่มน้ำให้เพียงพอช่วยให้พลังงานคงที่ตลอดช่วงบ่าย'],
      ['Listening to your body early prevents burnout before it starts', 'การฟังสัญญาณร่างกายตั้งแต่เนิ่นๆ ช่วยป้องกันภาวะหมดไฟได้'],
      ['Well-being is not perfection but a gentle rhythm you sustain daily', 'สุขภาวะที่ดีไม่ใช่ความสมบูรณ์แบบ แต่คือจังหวะชีวิตที่อ่อนโยนและทำได้ทุกวัน'],
    ],
    [
      ['Clinic appointment', 'นัดหมายคลินิก'],
      ['Mild symptoms', 'อาการไม่รุนแรง'],
      ['Herbal remedy', 'สมุนไพรบำบัด'],
      ['Health checkup', 'ตรวจสุขภาพประจำปี'],
      ['I have had a slight headache since morning', 'ฉันปวดศีรษะเล็กน้อยตั้งแต่เมื่อเช้าแล้วครับ'],
      ['How often should I take this medicine', 'ฉันควรรับประทานยานี้บ่อยแค่ไหนครับ'],
      ['Please let the doctor know about any allergies', 'กรุณาแจ้งแพทย์ให้ทราบหากมีประวัติแพ้ยาหรืออาหาร'],
      ['Preventive checkups help catch small issues far earlier', 'การตรวจสุขภาพเชิงป้องกันช่วยให้พบปัญหาเล็กๆ ได้เร็วขึ้นมาก'],
      ['After three days of proper rest I feel completely recovered', 'หลังจากพักผ่อนอย่างเต็มที่สามวัน ฉันรู้สึกหายดีเป็นปกติแล้ว'],
      ['Accessible healthcare empowers communities to live longer and healthier lives', 'การดูแลสุขภาพที่เข้าถึงได้ช่วยให้ชุมชนมีอายุยืนยาวและแข็งแรงยิ่งขึ้น'],
    ],
    [
      ['Clean energy', 'พลังงานสะอาด'],
      ['Forest trail', 'เส้นทางเดินป่า'],
      ['Zero waste', 'ลดขยะให้เป็นศูนย์'],
      ['Botanical garden', 'สวนพฤกษศาสตร์'],
      ['Bringing a reusable bottle cuts plastic waste effortlessly', 'การพกขวดน้ำใช้ซ้ำช่วยลดขยะพลาสติกได้อย่างง่ายดาย'],
      ['Sunlight filtering through tall pines calms a restless mind', 'แสงแดดที่ลอดผ่านยอดสนสูงช่วยทำให้จิตใจที่ว้าวุ่นสงบลง'],
      ['Local biodiversity depends on protecting wetlands and native trees', 'ความหลากหลายทางชีวภาพท้องถิ่นขึ้นอยู่กับการปกป้องพื้นที่ชุ่มน้ำและต้นไม้พื้นถิ่น'],
      ['More cities are redesigning streets around cyclists and shade trees', 'หลายเมืองกำลังออกแบบถนนใหม่โดยเน้นเลนจักรยานและต้นไม้ให้ร่มเงา'],
      ['Even small everyday choices add up across millions of households', 'แม้ทางเลือกเล็กๆ ในชีวิตประจำวันก็ส่งผลมหาศาลเมื่อรวมกันหลายล้านครัวเรือน'],
      ['Preserving nature today is the finest gift we leave future generations', 'การอนุรักษ์ธรรมชาติในวันนี้คือของขวัญล้ำค่าที่สุดที่เราส่งต่อให้คนรุ่นหลัง'],
    ],
    [
      ['Morning yoga', 'โยคะยามเช้า'],
      ['Steady pace', 'จังหวะที่สม่ำเสมอ'],
      ['Core strength', 'ความแข็งแรงแกนกลางลำตัว'],
      ['Active recovery', 'การฟื้นฟูร่างกายแบบเคลื่อนไหวเบาๆ'],
      ['Start slowly so your muscles warm up safely', 'เริ่มอย่างช้าๆ เพื่อให้กล้ามเนื้ออบอุ่นอย่างปลอดภัย'],
      ['Consistency matters far more than lifting the heaviest weight', 'ความสม่ำเสมอสำคัญกว่าการยกน้ำหนักที่มากที่สุดหลายเท่า'],
      ['Running beside the river clears my head after long meetings', 'การวิ่งริมแม่น้ำช่วยให้สมองปลอดโปร่งหลังจากประชุมยาวนาน'],
      ['Remember to breathe steadily whenever an exercise feels challenging', 'อย่าลืมหายใจอย่างสม่ำเสมอทุกครั้งที่ท่าออกกำลังกายเริ่มท้าทาย'],
      ['Celebrating small strength milestones keeps motivation alive all year', 'การฉลองความก้าวหน้าเล็กๆ ด้านความแข็งแรงช่วยรักษาแรงบันดาลใจตลอดทั้งปี'],
      ['Movement transforms stress into clarity, vitality, and quiet self-confidence', 'การเคลื่อนไหวร่างกายเปลี่ยนความเครียดให้เป็นความแจ่มใส พลังชีวิต และความมั่นใจ'],
    ],
  ],

  // Section 8 — B2+ Culture, Arts & Entertainment
  8: [
    [
      ['Modern gallery', 'หอศิลป์ร่วมสมัย'],
      ['Subtle lighting', 'การจัดแสงอันละเมียดละไม'],
      ['Timeless craft', 'งานหัตถศิลป์เหนือกาลเวลา'],
      ['Architectural lines', 'เส้นสายทางสถาปัตยกรรม'],
      ['This exhibition explores memory through natural textures', 'นิทรรศการนี้สำรวจความทรงจำผ่านพื้นผิวจากธรรมชาติ'],
      ['Notice how silence shapes the atmosphere inside this hall', 'สังเกตดูสิว่าความเงียบช่วยสร้างบรรยากาศภายในโถงนี้ได้อย่างไร'],
      ['Although the gallery was bustling, that single painting held everyone still', 'แม้หอศิลป์จะคึกคัก แต่ภาพวาดเพียงภาพนั้นกลับสะกดทุกคนให้นิ่งงัน'],
      ['Traditional craftsmanship gains fresh life when paired with modern design', 'งานฝีมือดั้งเดิมมีชีวิตชีวาขึ้นใหม่เมื่อผสานเข้ากับดีไซน์ร่วมสมัย'],
      ['Great architecture honors both human comfort and local climate', 'สถาปัตยกรรมที่ยอดเยี่ยมให้เกียรติทั้งความสบายของผู้คนและภูมิอากาศท้องถิ่น'],
      ['Art invites us to pause and see ordinary moments with renewed wonder', 'ศิลปะชวนให้เราหยุดพักและมองช่วงเวลาธรรมดาด้วยความอัศจรรย์ใจอีกครั้ง'],
    ],
    [
      ['Opening scene', 'ฉากเปิดเรื่อง'],
      ['Original soundtrack', 'ดนตรีประกอบต้นฉบับ'],
      ['Compelling plot', 'โครงเรื่องที่น่าติดตาม'],
      ['Visual storytelling', 'การเล่าเรื่องผ่านภาพ'],
      ['The cinematography captured Tokyo at dusk brilliantly', 'งานถ่ายภาพยนตร์เก็บภาพโตเกียวยามพลบค่ำได้อย่างงดงามเหลือเกิน'],
      ['Without spoiling the ending, the final twist is deeply moving', 'ขอไม่สปอยล์ตอนจบนะ แต่จุดหักมุมสุดท้ายซาบซึ้งกินใจมาก'],
      ['A subtle musical motif returns whenever the protagonist recalls home', 'ทำนองดนตรีแผ่วเบาจะย้อนกลับมาทุกครั้งที่ตัวเอกคิดถึงบ้าน'],
      ['Subtitled cinema lets audiences experience authentic vocal nuance directly', 'ภาพยนตร์ซับไตเติลทำให้ผู้ชมสัมผัสน้ำเสียงต้นฉบับที่แท้จริงได้โดยตรง'],
      ['We debated the film’s symbolism over late-night noodles for hours', 'พวกเราถกเถียงเรื่องสัญลักษณ์ในหนังกันระหว่างกินบะหมี่รอบดึกนานหลายชั่วโมง'],
      ['Unforgettable stories stay with us long after the closing credits fade', 'เรื่องราวที่ยากจะลืมเลือนยังคงอยู่กับเราไปอีกนานแม้เครดิตตอนจบจะจางหายไปแล้ว'],
    ],
    [
      ['Cultural festival', 'เทศกาลวัฒนธรรม'],
      ['Ancestral recipe', 'สูตรอาหารประจำตระกูล'],
      ['Seasonal lantern', 'โคมไฟตามฤดูกาล'],
      ['Living heritage', 'มรดกทางวัฒนธรรมที่มีชีวิต'],
      ['Every region adds its own signature spice to this dish', 'แต่ละภูมิภาคต่างเติมเครื่องเทศเอกลักษณ์ของตัวเองลงในอาหารจานนี้'],
      ['Lanterns illuminated the narrow canal throughout the autumn festival', 'โคมไฟส่องสว่างตลอดลำคลองแคบๆ ในช่วงเทศกาลฤดูใบไม้ร่วง'],
      ['Learning culinary traditions reveals centuries of trade and migration', 'การเรียนรู้ประเพณีอาหารเผยให้เห็นประวัติศาสตร์การค้าและการย้ายถิ่นนับศตวรรษ'],
      ['Local artisans proudly pass their weaving techniques to younger apprentices', 'ช่างฝีมือท้องถิ่นถ่ายทอดเทคนิคการทอผ้าให้คนรุ่นใหม่ด้วยความภาคภูมิใจ'],
      ['Hospitality looks different across borders yet always begins with warmth', 'การต้อนรับขับสู้อาจต่างรูปแบบกันในแต่ละพรมแดน แต่เริ่มต้นด้วยความอบอุ่นเสมอ'],
      ['Celebrating cultural diversity deepens mutual understanding without erasing uniqueness', 'การเฉลิมฉลองความหลากหลายทางวัฒนธรรมช่วยเพิ่มความเข้าใจซึ่งกันและกันโดยไม่ลบเลือนเอกลักษณ์'],
    ],
    [
      ['Acoustic melody', 'ท่วงทำนองอะคูสติก'],
      ['Poetic lyrics', 'เนื้อเพลงอันไพเราะราวบทกวี'],
      ['Literary classic', 'วรรณกรรมคลาสสิก'],
      ['Live orchestra', 'วงออร์เคสตราแสดงสด'],
      ['Reading translated novels opens intimate windows into distant eras', 'การอ่านนวนิยายแปลเปิดหน้าต่างอันใกล้ชิดสู่ยุคสมัยอันห่างไกล'],
      ['A single violin note echoed softly across the wooden theater', 'เสียงไวโอลินเพียงโน้ตเดียวก้องกังวานแผ่วเบาไปทั่วโรงละครไม้'],
      ['Listening to local radio helps learners absorb natural rhythm effortlessly', 'การฟังวิทยุท้องถิ่นช่วยให้ผู้เรียนซึมซับจังหวะภาษาอย่างเป็นธรรมชาติ'],
      ['This author writes with remarkable restraint and emotional clarity', 'นักเขียนท่านนี้บรรยายด้วยความเรียบง่ายแต่ถ่ายทอดอารมณ์ได้อย่างชัดเจน'],
      ['Music communicates feelings that sometimes slip past spoken words', 'ดนตรีสื่อสารความรู้สึกที่บางครั้งคำพูดไม่อาจอธิบายได้หมด'],
      ['Books and melodies link strangers across generations through shared empathy', 'หนังสือและเสียงเพลงเชื่อมโยงคนแปลกหน้าข้ามยุคสมัยด้วยความเข้าใจหัวใจกัน'],
    ],
  ],

  // Section 9 — C1 Innovation, Science & Global Affairs
  9: [
    [
      ['Ethical innovation', 'นวัตกรรมที่มีจริยธรรม'],
      ['Data privacy', 'ความเป็นส่วนตัวของข้อมูล'],
      ['Empirical evidence', 'หลักฐานเชิงประจักษ์'],
      ['Systemic impact', 'ผลกระทบเชิงระบบ'],
      ['Technology should amplify human judgment rather than replace empathy', 'เทคโนโลยีควรช่วยเสริมวิจารณญาณของมนุษย์มากกว่ามาแทนที่ความเห็นอกเห็นใจ'],
      ['Transparent algorithms build far stronger public confidence over time', 'อัลกอริทึมที่โปร่งใสช่วยสร้างความเชื่อมั่นจากสาธารณชนได้มั่นคงกว่าในระยะยาว'],
      ['Before adopting any new tool we should weigh unintended consequences carefully', 'ก่อนนำเครื่องมือใหม่มาใช้ เราควรชั่งน้ำหนักผลกระทบที่ไม่คาดคิดอย่างรอบคอบ'],
      ['Cross-disciplinary research often sparks breakthroughs that isolated labs overlook', 'งานวิจัยข้ามศาสตร์มักจุดประกายการค้นพบครั้งสำคัญที่ห้องแล็บเดี่ยวอาจมองข้าม'],
      ['Digital literacy is now as foundational to citizenship as reading itself', 'ความรู้เท่าทันดิจิทัลกลายเป็นพื้นฐานสำคัญของพลเมืองยุคใหม่ไม่ต่างจากการอ่านออกเขียนได้'],
      ['Responsible innovation balances bold experimentation with thoughtful safeguards for society', 'นวัตกรรมอย่างรับผิดชอบสร้างสมดุลระหว่างการทดลองที่กล้าหาญกับมาตรการคุ้มครองสังคมที่รอบคอบ'],
    ],
    [
      ['Global trade', 'การค้าระหว่างประเทศ'],
      ['Urban resilience', 'ความยืดหยุ่นของเมือง'],
      ['Public transit', 'ระบบขนส่งสาธารณะ'],
      ['Civic dialogue', 'บทสนทนาของภาคพลเมือง'],
      ['Long-term policy requires looking beyond short-term economic cycles', 'นโยบายระยะยาวจำเป็นต้องมองให้ไกลกว่าวัฏจักรเศรษฐกิจระยะสั้น'],
      ['Investing in public education yields the highest social return of all', 'การลงทุนด้านการศึกษาสาธารณะให้ผลตอบแทนทางสังคมสูงที่สุดในบรรดาทุกด้าน'],
      ['Walkable neighborhoods simultaneously strengthen local businesses and community health', 'ย่านที่เดินเท้าได้สะดวกช่วยเสริมทั้งธุรกิจท้องถิ่นและสุขภาพของชุมชนไปพร้อมกัน'],
      ['Although global challenges appear daunting, coordinated local action scales remarkably well', 'แม้ความท้าทายระดับโลกจะดูใหญ่หลวง แต่การลงมือทำร่วมกันในระดับท้องถิ่นขยายผลได้อย่างน่าทึ่ง'],
      ['Constructive debate thrives when participants critique ideas rather than individuals', 'การถกเถียงอย่างสร้างสรรค์งอกงามเมื่อผู้ร่วมสนทนาวิจารณ์ที่แนวคิดมากกว่าตัวบุคคล'],
      ['Shared prosperity depends on equitable access to opportunity, knowledge, and clean infrastructure', 'ความมั่งคั่งร่วมกันขึ้นอยู่กับการเข้าถึงโอกาส ความรู้ และโครงสร้างพื้นฐานสะอาดอย่างเท่าเทียม'],
    ],
    [
      ['Scientific method', 'กระบวนการทางวิทยาศาสตร์'],
      ['Renewable grid', 'โครงข่ายพลังงานหมุนเวียน'],
      ['Climate adaptation', 'การปรับตัวต่อสภาพภูมิอากาศ'],
      ['Peer review', 'การตรวจสอบโดยผู้ทรงคุณวุฒิ'],
      ['Curiosity drives science forward, while rigorous testing keeps it honest', 'ความสงสัยขับเคลื่อนวิทยาศาสตร์ไปข้างหน้า ส่วนการทดสอบที่เข้มงวดรักษาความเที่ยงตรงไว้'],
      ['Breakthroughs in battery storage are transforming how cities manage peak demand', 'ความก้าวหน้าด้านแบตเตอรี่กักเก็บพลังงานกำลังเปลี่ยนวิธีที่เมืองจัดการช่วงใช้ไฟสูงสุด'],
      ['Replicating earlier studies is essential to confirm whether findings hold universally', 'การทำซ้ำงานวิจัยก่อนหน้าเป็นสิ่งจำเป็นเพื่อยืนยันว่าผลลัพธ์เป็นจริงในวงกว้าง'],
      ['Open scientific collaboration accelerated vaccine research at an unprecedented pace', 'ความร่วมมือทางวิทยาศาสตร์แบบเปิดช่วยเร่งการวิจัยวัคซีนให้เร็วขึ้นอย่างไม่เคยมีมาก่อน'],
      ['Communicating complex research clearly helps citizens make informed everyday decisions', 'การสื่อสารงานวิจัยที่ซับซ้อนให้เข้าใจง่ายช่วยให้ประชาชนตัดสินใจในชีวิตประจำวันได้อย่างมีข้อมูล'],
      ['Every major discovery reminds us how much of the universe still awaits exploration', 'ทุกการค้นพบครั้งใหญ่ย้ำเตือนเราว่ายังมีอีกมากในจักรวาลที่รอการสำรวจ'],
    ],
    [
      ['Lifelong learning', 'การเรียนรู้ตลอดชีวิต'],
      ['Critical thinking', 'การคิดเชิงวิพากษ์'],
      ['Adaptive skill', 'ทักษะการปรับตัว'],
      ['Intellectual humility', 'ความอ่อนน้อมทางปัญญา'],
      ['Questioning our own assumptions is the cornerstone of mature reasoning', 'การตั้งคำถามกับสมมติฐานของตัวเองคือรากฐานสำคัญของการใช้เหตุผลอย่างมีวุฒิภาวะ'],
      ['Modern education shifts focus from memorizing facts to synthesizing ideas', 'การศึกษาสมัยใหม่เปลี่ยนจุดเน้นจากการท่องจำข้อเท็จจริงไปสู่การสังเคราะห์แนวคิด'],
      ['Learning a foreign language rewires how you frame nuances and perspective', 'การเรียนรู้ภาษาต่างประเทศช่วยปรับมุมมองและวิธีจับความละเอียดอ่อนของความคิด'],
      ['When experts disagree, examining the underlying criteria clarifies the conversation', 'เมื่อผู้เชี่ยวชาญเห็นต่าง การพิจารณาเกณฑ์พื้นฐานที่ใช้วัดจะช่วยให้บทสนทนาชัดเจนขึ้น'],
      ['Mentorship flourishes where curiosity is welcomed and honest questions are celebrated', 'การเป็นพี่เลี้ยงเติบโตได้ดีในพื้นที่ที่เปิดรับความสงสัยและชื่นชมคำถามที่ตรงไปตรงมา'],
      ['Wisdom grows not from having every answer, but from asking sharper questions', 'ปัญญาไม่ได้เติบโตจากการมีทุกคำตอบ แต่จากการรู้จักตั้งคำถามที่เฉียบคมยิ่งขึ้น'],
    ],
  ],

  // Section 10 — C2 Sovereign Mastery & Rhetoric
  10: [
    [
      ['Diplomatic tact', 'ชั้นเชิงทางการทูต'],
      ['Nuanced phrasing', 'การใช้ถ้อยคำอย่างประณีต'],
      ['Measured response', 'การตอบสนองอย่างสุขุม'],
      ['Eloquent clarity', 'ความกระจ่างแจ้งอันสละสลวย'],
      ['With the greatest respect, I see another angle worth weighing', 'ด้วยความเคารพอย่างยิ่ง ฉันมองเห็นอีกมุมหนึ่งที่ควรนำมาพิจารณา'],
      ['Precision in language often prevents misunderstandings before they take root', 'ความแม่นยำในการใช้ภาษามักช่วยป้องกันความเข้าใจผิดตั้งแต่ก่อนจะก่อตัว'],
      ['A well-timed pause can carry more persuasion than a dozen hurried arguments', 'การเว้นจังหวะอย่างพอเหมาะอาจมีพลังโน้มน้าวมากกว่าข้อโต้แย้งรีบร้อนนับสิบข้อ'],
      ['Diplomacy succeeds when both sides leave the table feeling genuinely heard', 'การทูตประสบความสำเร็จเมื่อทั้งสองฝ่ายลุกจากโต๊ะเจรจาด้วยความรู้สึกว่าได้รับการรับฟังอย่างแท้จริง'],
      ['Rather than dismissing opposing views outright, acknowledge their merit before reframing', 'แทนที่จะปฏิเสธความเห็นต่างทันที จงยอมรับจุดแข็งของมันก่อนแล้วจึงเสนออีกกรอบมุมมอง'],
      ['True eloquence lies in expressing intricate truths with effortless grace and warmth', 'วาทศิลป์ที่แท้จริงคือการถ่ายทอดความจริงอันซับซ้อนด้วยความสง่างามและอบอุ่นอย่างเป็นธรรมชาติ'],
    ],
    [
      ['Subtle irony', 'การประชดประชันอย่างแยบยล'],
      ['Silver lining', 'แง่ดีที่ซ่อนอยู่ในความยากลำบาก'],
      ['Unspoken cue', 'สัญญาณที่ไม่ได้เอ่ยออกมาเป็นคำพูด'],
      ['Dry wit', 'อารมณ์ขันแบบสุขุมคมคาย'],
      ['Reading between the lines reveals intentions left politely unsaid', 'การอ่านนัยที่ซ่อนอยู่ช่วยเผยเจตนาที่ถูกเก็บไว้อย่างสุภาพ'],
      ['Gentle self-deprecating humor puts even the most formal room at ease', 'อารมณ์ขันเบาๆ ที่แซวตัวเองช่วยทำให้แม้แต่ห้องประชุมที่เป็นทางการที่สุดผ่อนคลายลง'],
      ['Idioms capture centuries of collective wit inside three effortless words', 'สำนวนภาษาเก็บงำปฏิภาณไหวพริบนับศตวรรษไว้ในถ้อยคำเพียงไม่กี่คำ'],
      ['What sounds direct in one culture may feel unexpectedly abrupt in another', 'สิ่งที่ฟังดูตรงไปตรงมาในวัฒนธรรมหนึ่งอาจฟังดูห้วนเกินคาดในอีกวัฒนธรรมหนึ่ง'],
      ['Mastering register means shifting seamlessly from boardroom poise to fireside warmth', 'การเชี่ยวชาญระดับภาษาหมายถึงการสลับเปลี่ยนจากความสุขุมในห้องประชุมสู่ความอบอุ่นเป็นกันเองได้อย่างลื่นไหล'],
      ['Fluency peaks when humor, metaphor, and cadence flow without conscious translation', 'ความคล่องแคล่วถึงจุดสูงสุดเมื่ออารมณ์ขัน อุปมา และจังหวะภาษาไหลรินโดยไม่ต้องแปลในใจ'],
    ],
    [
      ['Keynote address', 'ปาฐกถาหลัก'],
      ['Rhetorical arc', 'โครงเรื่องทางวาทศิลป์'],
      ['Resonant metaphor', 'อุปมาที่ก้องกังวานในใจ'],
      ['Closing cadence', 'จังหวะปิดท้ายอันทรงพลัง'],
      ['Begin a speech with a vivid human moment rather than abstract statistics', 'เริ่มต้นสุนทรพจน์ด้วยช่วงเวลาที่มีชีวิตของมนุษย์มากกว่าตัวเลขสถิติอันแห้งแล้ง'],
      ['Strong speakers anchor ambitious visions in concrete, memorable examples', 'นักพูดที่ยอดเยี่ยมยึดโยงวิสัยทัศน์อันยิ่งใหญ่เข้ากับตัวอย่างที่เป็นรูปธรรมและจดจำง่าย'],
      ['Varying pace and vocal warmth keeps an auditorium engaged from start to finish', 'การปรับเปลี่ยนจังหวะและน้ำเสียงอันอบอุ่นช่วยตรึงความสนใจผู้ฟังทั้งหอประชุมตั้งแต่ต้นจนจบ'],
      ['Trimming unnecessary jargon turns a dense lecture into an illuminating conversation', 'การตัดศัพท์เทคนิคที่ไม่จำเป็นออกเปลี่ยนการบรรยายที่หนักอึ้งให้เป็นบทสนทนาที่กระจ่างตา'],
      ['When your closing sentence echoes your opening image, listeners remember the arc', 'เมื่อประโยคปิดท้ายสะท้อนภาพเปิดเรื่อง ผู้ฟังจะจดจำเส้นเรื่องทั้งหมดได้แม่นยำ'],
      ['Great oratory does not showcase the speaker; it elevates the imagination of the audience', 'วาทศิลป์ชั้นเลิศไม่ได้อวดความเก่งของผู้พูด แต่ช่วยยกระดับจินตนาการของผู้ฟังทั้งมวล'],
    ],
    [
      ['Quiet mastery', 'ความเชี่ยวชาญอันสงบนิ่ง'],
      ['Cultural fluency', 'ความคล่องแคล่วทางวัฒนธรรม'],
      ['Global citizen', 'พลเมืองโลก'],
      ['Boundless horizon', 'ขอบฟ้าอันไร้ขีดจำกัด'],
      ['Every language you learn grants you a distinct lens on human experience', 'ทุกภาษาที่คุณเรียนรู้มอบเลนส์มุมมองใหม่ต่อประสบการณ์ของความเป็นมนุษย์'],
      ['Patience and daily ritual transform seemingly distant goals into second nature', 'ความอดทนและวินัยประจำวันเปลี่ยนเป้าหมายที่ดูไกลให้กลายเป็นความคุ้นเคยโดยธรรมชาติ'],
      ['To converse effortlessly across borders is to build bridges where walls once stood', 'การสนทนาข้ามวัฒนธรรมได้อย่างลื่นไหลคือการสร้างสะพานเชื่อมในที่ที่เคยมีกำแพงขวางกั้น'],
      ['Refinement is rarely loud; it shows in attentiveness, restraint, and genuine curiosity', 'ความประณีตมักไม่ส่งเสียงดัง แต่มันปรากฏผ่านความใส่ใจ ความพอเหมาะ และความใฝ่รู้อย่างจริงใจ'],
      ['Having journeyed from first words to sovereign fluency, the entire world feels closer', 'เมื่อเดินทางจากคำแรกสู่ความเชี่ยวชาญสูงสุด โลกทั้งใบก็ดูใกล้ชิดและอบอุ่นยิ่งขึ้น'],
      ['May your voice carry clarity, empathy, and quiet elegance wherever your travels lead', 'ขอให้เสียงของคุณเปี่ยมด้วยความกระจ่างแจ้ง ความเข้าใจ และความสง่างามในทุกเส้นทางที่ก้าวไป'],
    ],
  ],
};

function wordWeight(en: string): number {
  const words = en.trim().split(/\s+/).filter(Boolean).length;
  return words * 100 + en.length;
}

/**
 * Returns 10 progressively ordered [en, th] seed phrases tailored to BOTH Section CEFR level (1..10)
 * AND Unit index (0..19), guaranteed sorted from easiest/shortest [0..3] -> mid [4..7] -> richest [8..9].
 */
export function getSeedsForSectionUnit(sectionNum: number, unitIdx: number): SeedPair[] {
  const theme = TWENTY_UNIT_THEMES[unitIdx % TWENTY_UNIT_THEMES.length];

  // Section 1 (A1): pure beginner foundation seeds sorted strictly shortest -> longest
  if (sectionNum <= 1) {
    return [...theme.seeds].sort((a, b) => wordWeight(a[0]) - wordWeight(b[0]));
  }

  const packs = SECTION_CEFR_PACKS[sectionNum] ?? SECTION_CEFR_PACKS[10];
  const primaryPack = packs[unitIdx % packs.length];
  const secondaryPack = packs[(unitIdx + 1) % packs.length];

  // Give each of the 20 units a distinct, non-duplicate mix while strictly preserving CEFR difficulty!
  const variant = Math.floor(unitIdx / packs.length); // 0..4
  let combined: SeedPair[];
  if (sectionNum <= 3 && variant > 0) {
    // Sections 2–3 (A1+/A2): blend the unit's thematic phrases [4..9] with CEFR pack sentences
    combined = [
      primaryPack[0],
      primaryPack[1],
      theme.seeds[4],
      theme.seeds[5],
      primaryPack[4],
      primaryPack[5],
      theme.seeds[7],
      primaryPack[7],
      primaryPack[8],
      primaryPack[9],
    ];
  } else if (variant === 0) {
    combined = [...primaryPack];
  } else {
    // Mix primary & secondary CEFR packs by tier so every unit in Sections 4..10 is unique & CEFR-authentic
    const swap = variant % 2 === 1;
    combined = [
      swap ? secondaryPack[0] : primaryPack[0],
      primaryPack[1],
      secondaryPack[2],
      primaryPack[3],
      swap ? secondaryPack[4] : primaryPack[4],
      primaryPack[5],
      secondaryPack[6],
      primaryPack[7],
      swap ? secondaryPack[8] : primaryPack[8],
      primaryPack[9],
    ];
  }

  // Deduplicate cleanly and sort strictly easiest/shortest -> richest/longest!
  const seen = new Set<string>();
  const unique: SeedPair[] = [];
  for (const pair of [...combined, ...primaryPack, ...secondaryPack]) {
    const key = pair[0].trim().toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(pair);
    }
    if (unique.length >= 10) break;
  }
  return unique.sort((a, b) => wordWeight(a[0]) - wordWeight(b[0]));
}
