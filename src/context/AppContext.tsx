import React, { createContext, useContext, useEffect, useState } from 'react';
import { WORLD_LANGUAGES } from '../data/worldLanguages';
import type {
  ActiveLessonSession,
  ActiveTab,
  PersistedState,
  StreakMilestone,
  UILang,
  UserProfile,
} from '../types';

const STORAGE_KEY = 'aurelia_lingua_state_v3';

export const STREAK_MILESTONES: StreakMilestone[] = [
  { days: 7, gemsReward: 120, freezesReward: 0, titleEn: '7-Day Ember', titleTh: 'เปลวไฟ 7 วัน' },
  { days: 14, gemsReward: 250, freezesReward: 1, titleEn: '14-Day Radiance', titleTh: 'ไฟรุ่งโรจน์ 14 วัน' },
  { days: 30, gemsReward: 600, freezesReward: 2, titleEn: '30-Day Golden Goal', titleTh: 'เป้าหมายทองคำ 30 วัน' },
  { days: 60, gemsReward: 1200, freezesReward: 2, titleEn: '60-Day Sovereign', titleTh: 'ตำนานไฟ 60 วัน' },
  { days: 100, gemsReward: 2500, freezesReward: 3, titleEn: '100-Day Immortal', titleTh: 'เปลวไฟนิรันดร์ 100 วัน' },
];

function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

function getTodayWeekdayIndex(): number {
  const d = new Date().getDay();
  return d === 0 ? 6 : d - 1;
}

function makeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

const DEFAULT_STATE: PersistedState = {
  user: null,
  uiLang: 'th',
  activeLanguageCode: 'ja',
  enrolledLanguages: ['ja', 'en', 'ko', 'fr'],
  progress: {},
  claimedChests: {},
  claimedStreakMilestones: {},
  learnedPhraseIds: {},
  unlockedSections: {},
  unlockedUnits: {},
  streakTargetDays: 30,
  totalXp: 0,
  weeklyXp: 0,
  dailyXp: 0,
  dailyGoal: 50,
  currentStreak: 0,
  longestStreak: 0,
  litToday: false,
  lastActiveDate: null,
  weekFlameHistory: [false, false, false, false, false, false, false],
  streakFreezes: 1,
  gems: 300,
  hearts: 10,
  maxHearts: 10,
  xpBoostUntil: null,
  soundEnabled: true,
};

function loadState(): PersistedState {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ||
      localStorage.getItem('aurelia_lingua_state_v2') ||
      localStorage.getItem('aurelia_lingua_state_v1');
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const merged: PersistedState = { ...DEFAULT_STATE, ...parsed };

    if (merged.maxHearts < 10) {
      merged.maxHearts = 10;
      merged.hearts = 10;
    }
    if (!merged.streakTargetDays || merged.streakTargetDays < 30) {
      merged.streakTargetDays = 30;
    }

    const validCodes = new Set(WORLD_LANGUAGES.map((w) => w.code));
    if (!validCodes.has(merged.activeLanguageCode)) {
      merged.activeLanguageCode = 'ja';
    }
    merged.enrolledLanguages = merged.enrolledLanguages.filter((c) => validCodes.has(c));
    if (merged.enrolledLanguages.length === 0) {
      merged.enrolledLanguages = ['ja', 'en'];
    }

    const today = getTodayKey();
    if (merged.lastActiveDate && merged.lastActiveDate !== today) {
      merged.litToday = false;
      merged.dailyXp = 0;
    }
    return merged;
  } catch {
    return DEFAULT_STATE;
  }
}

interface CompleteLessonPayload {
  languageCode: string;
  lessonId: string;
  roundNumber: number;
  accuracy: number;
  baseXp: number;
  /** Optional unit/section metadata so finishing the review lesson auto-unlocks Unit N+1 */
  sectionNumber?: number;
  unitNumber?: number;
  isUnitFinalLesson?: boolean;
}

interface CompleteLessonResult {
  xpGained: number;
  gemsGained: number;
  flameIgnitedNow: boolean;
  newStreak: number;
}

interface AppContextValue {
  state: PersistedState;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  activeSession: ActiveLessonSession | null;
  startLessonSession: (session: ActiveLessonSession) => void;
  closeLessonSession: () => void;
  isLanguageModalOpen: boolean;
  setLanguageModalOpen: (open: boolean) => void;
  isStreakModalOpen: boolean;
  setStreakModalOpen: (open: boolean) => void;
  loginAsGuest: (initialLang?: string) => void;
  loginWithGoogle: (
    profile: { name: string; email: string; avatarUrl?: string },
    initialLang?: string
  ) => void;
  upgradeGuestToGoogle: (profile: { name: string; email: string; avatarUrl?: string }) => void;
  logout: () => void;
  setUiLang: (lang: UILang) => void;
  selectLanguage: (code: string) => void;
  selectCoursePair: (nativeLang: UILang, targetCode: string) => void;
  setDailyGoal: (xp: number) => void;
  setStreakTargetDays: (days: number) => void;
  claimStreakMilestone: (days: number) => boolean;
  toggleSound: () => void;
  loseHeart: () => void;
  completeLesson: (payload: CompleteLessonPayload) => CompleteLessonResult;
  unlockSectionViaExam: (languageCode: string, targetSectionNumber: number) => { xpGained: number; gemsGained: number };
  unlockUnitViaExam: (languageCode: string, sectionNumber: number, targetUnitNumber: number) => { xpGained: number; gemsGained: number };
  markPhraseLearned: (phraseId: string) => void;
  claimChest: (chestKey: string, gemReward: number) => void;
  buyStreakFreeze: () => boolean;
  refillHearts: () => boolean;
  activateDoubleXp: () => boolean;
  igniteDemoFlame: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadState);
  const [activeTab, setActiveTab] = useState<ActiveTab>('learn');
  const [activeSession, setActiveSession] = useState<ActiveLessonSession | null>(null);
  const [isLanguageModalOpen, setLanguageModalOpen] = useState(false);
  const [isStreakModalOpen, setStreakModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const guestNameFor = (lang: UILang) => {
    if (lang === 'th') return 'ผู้เรียน Guest';
    if (lang === 'ko') return '게스트 학습자';
    if (lang === 'ja') return 'ゲスト学習者';
    if (lang === 'zh-CN') return '访客学员';
    return 'Guest Explorer';
  };

  const loginAsGuest = (initialLang?: string) => {
    const guestUser: UserProfile = {
      id: `guest-${Date.now()}`,
      name: guestNameFor(state.uiLang),
      initials: 'GE',
      provider: 'guest',
      joinedAt: new Date().toISOString(),
    };
    setState((prev) => {
      const targetLang = initialLang || prev.activeLanguageCode;
      const enrolled = prev.enrolledLanguages.includes(targetLang)
        ? prev.enrolledLanguages
        : [targetLang, ...prev.enrolledLanguages];
      return {
        ...prev,
        user: guestUser,
        activeLanguageCode: targetLang,
        enrolledLanguages: enrolled,
      };
    });
  };

  const loginWithGoogle = (
    profile: { name: string; email: string; avatarUrl?: string },
    initialLang?: string
  ) => {
    const googleUser: UserProfile = {
      id: `google-${profile.email.toLowerCase()}`,
      name: profile.name,
      email: profile.email,
      avatarUrl: profile.avatarUrl,
      initials: makeInitials(profile.name),
      provider: 'google',
      joinedAt: new Date().toISOString(),
    };
    setState((prev) => {
      const targetLang = initialLang || prev.activeLanguageCode;
      const enrolled = prev.enrolledLanguages.includes(targetLang)
        ? prev.enrolledLanguages
        : [targetLang, ...prev.enrolledLanguages];
      return {
        ...prev,
        user: googleUser,
        activeLanguageCode: targetLang,
        enrolledLanguages: enrolled,
        gems: prev.totalXp === 0 ? Math.max(prev.gems, 350) : prev.gems,
      };
    });
  };

  const upgradeGuestToGoogle = (profile: { name: string; email: string; avatarUrl?: string }) => {
    setState((prev) => ({
      ...prev,
      user: {
        id: `google-${profile.email.toLowerCase()}`,
        name: profile.name,
        email: profile.email,
        avatarUrl: profile.avatarUrl,
        initials: makeInitials(profile.name),
        provider: 'google',
        joinedAt: prev.user?.joinedAt || new Date().toISOString(),
      },
      gems: prev.gems + 100,
    }));
  };

  const logout = () => {
    setActiveSession(null);
    setActiveTab('learn');
    setState((prev) => ({
      ...prev,
      user: null,
    }));
  };

  const setUiLang = (uiLang: UILang) => {
    setState((prev) => ({
      ...prev,
      uiLang,
      user:
        prev.user && prev.user.provider === 'guest'
          ? {
              ...prev.user,
              name: guestNameFor(uiLang),
            }
          : prev.user,
    }));
  };

  const selectLanguage = (code: string) => {
    setState((prev) => ({
      ...prev,
      activeLanguageCode: code,
      enrolledLanguages: prev.enrolledLanguages.includes(code)
        ? prev.enrolledLanguages
        : [code, ...prev.enrolledLanguages],
    }));
  };

  const selectCoursePair = (nativeLang: UILang, targetCode: string) => {
    setState((prev) => ({
      ...prev,
      uiLang: nativeLang,
      activeLanguageCode: targetCode,
      enrolledLanguages: prev.enrolledLanguages.includes(targetCode)
        ? prev.enrolledLanguages
        : [targetCode, ...prev.enrolledLanguages],
      user:
        prev.user && prev.user.provider === 'guest'
          ? {
              ...prev.user,
              name: guestNameFor(nativeLang),
            }
          : prev.user,
    }));
  };

  const setDailyGoal = (dailyGoal: number) => {
    setState((prev) => ({ ...prev, dailyGoal }));
  };

  const setStreakTargetDays = (streakTargetDays: number) => {
    setState((prev) => ({ ...prev, streakTargetDays }));
  };

  const claimStreakMilestone = (days: number): boolean => {
    const milestone = STREAK_MILESTONES.find((m) => m.days === days);
    if (!milestone) return false;
    if (state.longestStreak < days || state.claimedStreakMilestones[days]) return false;
    setState((prev) => ({
      ...prev,
      claimedStreakMilestones: { ...prev.claimedStreakMilestones, [days]: true },
      gems: prev.gems + milestone.gemsReward,
      streakFreezes: Math.min(5, prev.streakFreezes + milestone.freezesReward),
      streakTargetDays: days >= prev.streakTargetDays ? (days === 30 ? 60 : days === 60 ? 100 : prev.streakTargetDays) : prev.streakTargetDays,
    }));
    return true;
  };

  const toggleSound = () => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const loseHeart = () => {
    setState((prev) => ({
      ...prev,
      hearts: Math.max(0, prev.hearts - 1),
    }));
  };

  const completeLesson = (payload: CompleteLessonPayload): CompleteLessonResult => {
    const isBoosted = state.xpBoostUntil !== null && Date.now() < state.xpBoostUntil;
    const roundBonus = payload.roundNumber >= 4 ? 2 : 1;
    const xpGained = Math.round(payload.baseXp * roundBonus * (isBoosted ? 2 : 1));
    const gemsGained = 15 + (payload.accuracy >= 90 ? 10 : 0) + (payload.roundNumber >= 4 ? 15 : 0);
    const flameIgnitedNow = !state.litToday;
    const newStreak = flameIgnitedNow ? state.currentStreak + 1 : state.currentStreak;

    setState((prev) => {
      const langProg = prev.progress[payload.languageCode] ?? {};
      const existing = langProg[payload.lessonId] ?? {
        completedRounds: 0,
        bestAccuracy: 0,
        timesPracticed: 0,
      };
      const updatedLesson = {
        completedRounds: Math.min(4, Math.max(existing.completedRounds, payload.roundNumber)),
        bestAccuracy: Math.max(existing.bestAccuracy, payload.accuracy),
        timesPracticed: existing.timesPracticed + 1,
        lastPracticedAt: new Date().toISOString(),
      };

      const todayIdx = getTodayWeekdayIndex();
      const nextHistory = [...prev.weekFlameHistory];
      nextHistory[todayIdx] = true;

      // Auto-unlock Unit N+1 (and Section S+1 after Unit 20!) when completing a Unit's final review lesson
      let nextUnlockedUnits = prev.unlockedUnits ?? {};
      let nextUnlockedSections = prev.unlockedSections ?? {};
      if (payload.isUnitFinalLesson && payload.sectionNumber && payload.unitNumber) {
        if (payload.unitNumber < 20) {
          const uKey = `${payload.languageCode}-s${payload.sectionNumber}`;
          const currMaxU = nextUnlockedUnits[uKey] ?? 1;
          if (payload.unitNumber + 1 > currMaxU) {
            nextUnlockedUnits = { ...nextUnlockedUnits, [uKey]: payload.unitNumber + 1 };
          }
        } else if (payload.sectionNumber < 10) {
          const currMaxS = nextUnlockedSections[payload.languageCode] ?? 1;
          if (payload.sectionNumber + 1 > currMaxS) {
            nextUnlockedSections = {
              ...nextUnlockedSections,
              [payload.languageCode]: payload.sectionNumber + 1,
            };
          }
        }
      }

      return {
        ...prev,
        progress: {
          ...prev.progress,
          [payload.languageCode]: {
            ...langProg,
            [payload.lessonId]: updatedLesson,
          },
        },
        unlockedUnits: nextUnlockedUnits,
        unlockedSections: nextUnlockedSections,
        totalXp: prev.totalXp + xpGained,
        weeklyXp: prev.weeklyXp + xpGained,
        dailyXp: prev.dailyXp + xpGained,
        gems: prev.gems + gemsGained,
        litToday: true,
        lastActiveDate: getTodayKey(),
        currentStreak: flameIgnitedNow ? prev.currentStreak + 1 : prev.currentStreak,
        longestStreak: Math.max(
          prev.longestStreak,
          flameIgnitedNow ? prev.currentStreak + 1 : prev.currentStreak
        ),
        weekFlameHistory: nextHistory,
      };
    });

    return { xpGained, gemsGained, flameIgnitedNow, newStreak };
  };

  const unlockSectionViaExam = (languageCode: string, targetSectionNumber: number) => {
    const xpGained = 150;
    const gemsGained = 80;
    const todayIdx = getTodayWeekdayIndex();
    setState((prev) => {
      const currentMax = prev.unlockedSections[languageCode] ?? 1;
      const nextMax = Math.max(currentMax, targetSectionNumber);
      const nextHistory = [...prev.weekFlameHistory];
      nextHistory[todayIdx] = true;
      const flameIgnited = !prev.litToday;
      const nextStreak = flameIgnited ? prev.currentStreak + 1 : prev.currentStreak;
      return {
        ...prev,
        unlockedSections: {
          ...prev.unlockedSections,
          [languageCode]: nextMax,
        },
        totalXp: prev.totalXp + xpGained,
        weeklyXp: prev.weeklyXp + xpGained,
        dailyXp: prev.dailyXp + xpGained,
        gems: prev.gems + gemsGained,
        litToday: true,
        lastActiveDate: getTodayKey(),
        currentStreak: nextStreak,
        longestStreak: Math.max(prev.longestStreak, nextStreak),
        weekFlameHistory: nextHistory,
      };
    });
    return { xpGained, gemsGained };
  };

  const unlockUnitViaExam = (
    languageCode: string,
    sectionNumber: number,
    targetUnitNumber: number
  ) => {
    const xpGained = 80;
    const gemsGained = 40;
    const todayIdx = getTodayWeekdayIndex();
    const uKey = `${languageCode}-s${sectionNumber}`;
    setState((prev) => {
      const prevMap = prev.unlockedUnits ?? {};
      const currentMax = prevMap[uKey] ?? 1;
      const nextMax = Math.max(currentMax, targetUnitNumber);
      const nextHistory = [...prev.weekFlameHistory];
      nextHistory[todayIdx] = true;
      const flameIgnited = !prev.litToday;
      const nextStreak = flameIgnited ? prev.currentStreak + 1 : prev.currentStreak;
      return {
        ...prev,
        unlockedUnits: {
          ...prevMap,
          [uKey]: nextMax,
        },
        totalXp: prev.totalXp + xpGained,
        weeklyXp: prev.weeklyXp + xpGained,
        dailyXp: prev.dailyXp + xpGained,
        gems: prev.gems + gemsGained,
        litToday: true,
        lastActiveDate: getTodayKey(),
        currentStreak: nextStreak,
        longestStreak: Math.max(prev.longestStreak, nextStreak),
        weekFlameHistory: nextHistory,
      };
    });
    return { xpGained, gemsGained };
  };

  const markPhraseLearned = (phraseId: string) => {
    setState((prev) => {
      if (prev.learnedPhraseIds[phraseId]) return prev;
      return {
        ...prev,
        learnedPhraseIds: { ...prev.learnedPhraseIds, [phraseId]: true },
      };
    });
  };

  const claimChest = (chestKey: string, gemReward: number) => {
    setState((prev) => {
      if (prev.claimedChests[chestKey]) return prev;
      return {
        ...prev,
        claimedChests: { ...prev.claimedChests, [chestKey]: true },
        gems: prev.gems + gemReward,
      };
    });
  };

  const buyStreakFreeze = () => {
    if (state.gems < 120 || state.streakFreezes >= 5) return false;
    setState((prev) => ({
      ...prev,
      gems: prev.gems - 120,
      streakFreezes: prev.streakFreezes + 1,
    }));
    return true;
  };

  const refillHearts = () => {
    if (state.gems < 80 || state.hearts >= state.maxHearts) return false;
    setState((prev) => ({
      ...prev,
      gems: prev.gems - 80,
      hearts: prev.maxHearts,
    }));
    return true;
  };

  const activateDoubleXp = () => {
    if (state.gems < 150) return false;
    setState((prev) => ({
      ...prev,
      gems: prev.gems - 150,
      xpBoostUntil: Date.now() + 15 * 60 * 1000,
    }));
    return true;
  };

  const igniteDemoFlame = () => {
    if (state.litToday || state.gems < 100) return;
    const todayIdx = getTodayWeekdayIndex();
    setState((prev) => {
      const nextHistory = [...prev.weekFlameHistory];
      nextHistory[todayIdx] = true;
      const nextStreak = prev.currentStreak + 1;
      return {
        ...prev,
        gems: prev.gems - 100,
        litToday: true,
        lastActiveDate: getTodayKey(),
        currentStreak: nextStreak,
        longestStreak: Math.max(prev.longestStreak, nextStreak),
        weekFlameHistory: nextHistory,
      };
    });
  };

  return (
    <AppContext.Provider
      value={{
        state,
        activeTab,
        setActiveTab,
        activeSession,
        startLessonSession: (s) => setActiveSession(s),
        closeLessonSession: () => setActiveSession(null),
        isLanguageModalOpen,
        setLanguageModalOpen,
        isStreakModalOpen,
        setStreakModalOpen,
        loginAsGuest,
        loginWithGoogle,
        upgradeGuestToGoogle,
        logout,
        setUiLang,
        selectLanguage,
        selectCoursePair,
        setDailyGoal,
        setStreakTargetDays,
        claimStreakMilestone,
        toggleSound,
        loseHeart,
        completeLesson,
        unlockSectionViaExam,
        unlockUnitViaExam,
        markPhraseLearned,
        claimChest,
        buyStreakFreeze,
        refillHearts,
        activateDoubleXp,
        igniteDemoFlame,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
