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
      ['Hello', 'สวัสดี'], ['Thank you', 'ขอบคุณ'], ['Yes', 'ใช่'], ['No', 'ไม่'],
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
