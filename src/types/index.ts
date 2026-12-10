export type UILang =
  | 'th'
  | 'en'
  | 'ko'
  | 'ja'
  | 'zh-CN'
  | 'fr'
  | 'es'
  | 'de'
  | 'vi'
  | 'id';

export interface NativeLearnerOption {
  code: UILang;
  ttsCode: string;
  countryCode: string;
  labelNative: string;
  labelEn: string;
}

export type AuthProvider = 'google' | 'guest';

export interface UserProfile {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  initials: string;
  provider: AuthProvider;
  joinedAt: string;
}

export type LanguageRegion =
  | 'southeast_asia'
  | 'east_asia'
  | 'europe'
  | 'middle_east_africa'
  | 'south_asia';

export interface TraceCharacterItem {
  char: string;
  romanization: string;
  soundHintEn: string;
  soundHintTh: string;
  exampleWord: string;
  exampleMeaningEn: string;
  exampleMeaningTh: string;
}

export interface WorldLanguage {
  code: string;
  ttsCode: string;
  bcp47: string;
  countryCode: string;
  nameEn: string;
  nameTh: string;
  nativeName: string;
  region: LanguageRegion;
  speakers: string;
  script: string;
  flagship?: boolean;
  /** True when script is non-Latin and benefits from mouse dotted-line character tracing */
  complexScript?: boolean;
  /** Starter phrases ordered from very simple 1-word items up to everyday phrases */
  starterPhrases?: {
    hello: [string, string];
    thankYou: [string, string];
    yes: [string, string];
    water: [string, string];
    goodMorning: [string, string];
    please: [string, string];
    no: [string, string];
    coffee: [string, string];
    delicious: [string, string];
    goodbye: [string, string];
    howAreYou: [string, string];
    iLoveThis: [string, string];
    excuseMe: [string, string];
    whereIsHotel: [string, string];
    oneTwoThree: [string, string];
    niceToMeetYou: [string, string];
  };
}

export interface PhraseItem {
  id: string;
  target: string;
  romanization?: string;
  tokens: string[];
  distractors: string[];
  meaningEn: string;
  meaningTh: string;
  tipEn?: string;
  tipTh?: string;
}

export type DifficultyLevel = 'starter' | 'easy' | 'medium' | 'hard';

export interface LessonDefinition {
  id: string;
  sectionId: string;
  unitId?: string;
  order: number;
  titleEn: string;
  titleTh: string;
  subtitleEn: string;
  subtitleTh: string;
  icon: 'compass' | 'spark' | 'mic' | 'wave' | 'crown' | 'chalice' | 'gem' | 'quill';
  maxRounds: number;
  xpReward: number;
  /** 8–10 phrases/characters so Round 1 teaches 4, Round 2 adds +2 (6), Round 3 adds +2 (8), Round 4 reviews all 8–10! */
  phrases: PhraseItem[];
  /** If true, phrases are English/Thai semantic seeds hydrated into the target language via Google Translate when launched */
  needsTranslation?: boolean;
  traceChars?: TraceCharacterItem[];
  isScriptLesson?: boolean;
  /** True for Step-0 beginner alphabet / character / phonics recognition lessons (e.g., Hiragana あいうえお) */
  isAlphabetLesson?: boolean;
  /** Progressive difficulty curve: starter (letters/sounds) -> easy (1-2 words) -> medium (phrases + 1 Q&A) -> hard (sentences + 2 Q&A) */
  difficulty?: DifficultyLevel;
  isSectionReview?: boolean;
}

export interface UnitDefinition {
  id: string;
  sectionId: string;
  number: number; // 1..20
  categoryEn: string;
  categoryTh: string;
  titleEn: string;
  titleTh: string;
  descriptionEn: string;
  descriptionTh: string;
  lessons: LessonDefinition[]; // 5–6 lessons per unit!
}

export interface SectionDefinition {
  id: string;
  number: number; // 1..10
  titleEn: string;
  titleTh: string;
  descriptionEn: string;
  descriptionTh: string;
  accentFrom: string;
  accentTo: string;
  badgeEn: string;
  badgeTh: string;
  units: UnitDefinition[]; // 20 units per section!
  /** Convenience flat reference to unit 1 lessons for backwards compatibility */
  lessons: LessonDefinition[];
}

export type ExerciseType =
  | 'listen-tap'
  | 'speak-repeat'
  | 'listen-choice'
  | 'match-pairs'
  | 'trace-script'
  | 'dialogue-qa';

export type SentenceKind = 'letter' | 'word' | 'statement' | 'question';

export interface DialogueQAItem {
  id: string;
  situationEn: string;
  situationTh: string;
  questionTarget: string;
  questionRom?: string;
  questionTokens: string[];
  questionEn: string;
  questionTh: string;
  /** Full natural recommended reply */
  replyTarget: string;
  replyRom?: string;
  replyMeaningEn: string;
  replyMeaningTh: string;
  /** Individual word/chunk tiles for the model reply */
  replyTokens: string[];
  /** Extra context-valid alternate words (e.g., tea/water when asked about drinks, fine/good for greeting) */
  bonusTokens: string[];
  /** Core semantic keywords — containing any of these without distractors passes as Contextually Correct! */
  coreKeywords: string[];
  /** Off-topic distractor word tiles */
  distractorTokens: string[];
  /** Shuffled word bank displayed for tile selection */
  wordBank?: string[];
  needsTranslation?: boolean;
}

export interface ExerciseItem {
  id: string;
  type: ExerciseType;
  /** Progressive phase within a lesson: 1=Recognize, 2=Match, 3=Listen&Build, 4=Speak&Q&A */
  phase?: 1 | 2 | 3 | 4;
  phrase: PhraseItem;
  sentenceKind?: SentenceKind;
  dialogue?: DialogueQAItem;
  traceChar?: TraceCharacterItem;
  wordBank?: string[];
  choices?: { id: string; text: string; isCorrect: boolean }[];
  pairs?: { id: string; target: string; romanization?: string; meaning: string }[];
  roundLevel: number;
  isRetry?: boolean;
}

export interface LessonProgress {
  completedRounds: number;
  bestAccuracy: number;
  timesPracticed: number;
  lastPracticedAt?: string;
}

export interface LeagueTier {
  id: string;
  index: number;
  nameEn: string;
  nameTh: string;
  minWeeklyXp: number;
  color: string;
  glow: string;
  badgeGradient: string;
}

export interface LeaderboardCompetitor {
  id: string;
  name: string;
  initials: string;
  countryCode: string;
  studyingCountryCode: string;
  weeklyXp: number;
  streak: number;
  isCurrentUser?: boolean;
}

export type ActiveTab = 'learn' | 'practice' | 'ranking' | 'boutique';

export interface ActiveLessonSession {
  languageCode: string;
  sectionId: string;
  unitId?: string;
  lesson: LessonDefinition;
  roundNumber: number;
  modeFilter?: 'all' | 'speak' | 'listen' | 'dialogue';
  /** Section or Unit Skip Placement Exam — max 3 mistakes allowed! */
  isSkipExam?: boolean;
  isUnitSkipExam?: boolean;
  targetSectionNumber?: number;
  targetUnitNumber?: number;
  maxExamMistakes?: number;
}

export interface StreakMilestone {
  days: number;
  gemsReward: number;
  freezesReward: number;
  titleEn: string;
  titleTh: string;
}

export interface PersistedState {
  user: UserProfile | null;
  uiLang: UILang;
  activeLanguageCode: string;
  enrolledLanguages: string[];
  progress: Record<string, Record<string, LessonProgress>>;
  claimedChests: Record<string, boolean>;
  claimedStreakMilestones: Record<number, boolean>;
  /** Tracks every phrase ID the learner has already practiced so truly NEW words get highlighted */
  learnedPhraseIds: Record<string, boolean>;
  /** Highest section number unlocked per language (starts at 1; passing Skip Exam unlocks higher sections!) */
  unlockedSections: Record<string, number>;
  /** Highest unit number unlocked per `${langCode}-s${sectionNum}` (starts at 1; complete Unit or pass Unit Skip Exam!) */
  unlockedUnits: Record<string, number>;
  streakTargetDays: number;
  totalXp: number;
  weeklyXp: number;
  dailyXp: number;
  dailyGoal: number;
  currentStreak: number;
  longestStreak: number;
  litToday: boolean;
  lastActiveDate: string | null;
  weekFlameHistory: boolean[];
  streakFreezes: number;
  gems: number;
  hearts: number;
  maxHearts: number;
  xpBoostUntil: number | null;
  soundEnabled: boolean;
}
