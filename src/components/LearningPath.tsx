import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronRight,
  Compass,
  FastForward,
  Feather,
  FileText,
  Gem,
  Gift,
  Globe2,
  Layers,
  Lock,
  Mic,
  Repeat,
  Shield,
  ShieldCheck,
  Sparkles,
  Volume2,
  Wine,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  buildSkipExamLesson,
  buildSkipUnitExamLesson,
  getActiveWordCountForRound,
  getSectionsForLanguage,
} from '../data/curriculum';
import { t } from '../data/i18n';
import {
  getLanguageByCode,
  getNativeLearnerOption,
  NATIVE_LEARNER_OPTIONS,
} from '../data/worldLanguages';
import type { LessonDefinition } from '../types';
import {
  CrystalGemIcon,
  LuxuryFlameIcon,
  RubyHeartIcon,
  SovereignCrownIcon,
} from './icons/LuxuryIcons';
import { CountryFlag } from './icons/CountryFlag';
import { playCorrectChime, playTileClick } from '../utils/audio';

const NODE_OFFSETS_DESKTOP = [0, 48, 0, -48, 0, 44];
const NODE_OFFSETS_MOBILE = [0, 22, 0, -22, 0, 20];

function renderLessonGlyph(
  icon: LessonDefinition['icon'],
  unlocked: boolean,
  crowned: boolean,
  isCurrent: boolean
) {
  if (!unlocked) return <Lock size={21} className="text-[#9AA69E]" />;
  if (crowned) return <SovereignCrownIcon size={29} />;
  const cls = isCurrent ? 'text-white' : 'text-[#102B1E]';
  switch (icon) {
    case 'compass':
      return <Compass size={24} className={cls} />;
    case 'spark':
      return <Sparkles size={24} className={cls} />;
    case 'mic':
      return <Mic size={24} className={cls} />;
    case 'wave':
      return <Volume2 size={24} className={cls} />;
    case 'chalice':
      return <Wine size={24} className={cls} />;
    case 'gem':
      return <Gem size={24} className={cls} />;
    case 'quill':
      return <Feather size={24} className={cls} />;
    case 'crown':
      return <SovereignCrownIcon size={27} />;
  }
}

export const LearningPath: React.FC = () => {
  const {
    state,
    startLessonSession,
    setLanguageModalOpen,
    setStreakModalOpen,
    setUiLang,
    claimChest,
  } = useApp();

  const ui = state.uiLang;
  const nativeProfile = getNativeLearnerOption(ui);
  const activeLang = getLanguageByCode(state.activeLanguageCode);
  const sections = useMemo(
    () => getSectionsForLanguage(activeLang.code, ui),
    [activeLang.code, ui]
  );
  const langProgress = state.progress[activeLang.code] ?? {};

  const highestUnlockedSection = state.unlockedSections[activeLang.code] ?? 1;

  const [selectedSectionNum, setSelectedSectionNum] = useState<number>(1);
  const [selectedUnitNum, setSelectedUnitNum] = useState<number>(1);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [showAllUnitsGrid, setShowAllUnitsGrid] = useState<boolean>(false);

  // Reset selected unit cleanly when switching language
  useEffect(() => {
    setSelectedSectionNum(1);
    setSelectedUnitNum(1);
    setSelectedLessonId(null);
  }, [activeLang.code]);

  const activeSection =
    sections.find((s) => s.number === selectedSectionNum) ?? sections[0];
  const isSectionUnlocked = activeSection.number <= highestUnlockedSection;

  // Enforce sequential Unit unlocking (Unit 1 starts unlocked; finish a unit's final review OR pass the Skip Unit Exam!)
  const unitLockKey = `${activeLang.code}-s${activeSection.number}`;
  const storedUnitMax = state.unlockedUnits?.[unitLockKey] ?? 1;
  const highestUnlockedUnit = useMemo(() => {
    let earned = storedUnitMax;
    for (const u of activeSection.units) {
      const reviewLesson = u.lessons.find((l) => l.isSectionReview) ?? u.lessons[u.lessons.length - 1];
      if (reviewLesson && (langProgress[reviewLesson.id]?.completedRounds ?? 0) >= 1) {
        earned = Math.max(earned, Math.min(20, u.number + 1));
      }
    }
    return earned;
  }, [activeSection.units, langProgress, storedUnitMax]);

  const activeUnit =
    activeSection.units.find((u) => u.number === selectedUnitNum) ?? activeSection.units[0];
  const isUnitUnlocked = isSectionUnlocked && activeUnit.number <= highestUnlockedUnit;

  const unitLessons = activeUnit.lessons;

  const isLessonUnlockedInUnit = (lesson: LessonDefinition): boolean => {
    if (!isUnitUnlocked) return false;
    // Lesson 1 is always open; Lesson 2 tracing is also immediately open for eager beginners!
    if (lesson.order === 1 || (lesson.order === 2 && lesson.isScriptLesson)) return true;
    const idx = unitLessons.findIndex((l) => l.id === lesson.id);
    if (idx <= 0) return true;
    const prev = unitLessons[idx - 1];
    const gate = prev?.isScriptLesson && idx >= 2 ? unitLessons[idx - 2] : prev;
    return (langProgress[gate.id]?.completedRounds ?? 0) >= 1;
  };

  const difficultyBadgeFor = (diff?: LessonDefinition['difficulty']) => {
    if (diff === 'starter') {
      return { text: t(ui, 'diffStarter'), level: 1, cls: 'border-[#375D4B]/30 bg-[#EEF5F1] text-[#102B1E]' };
    }
    if (diff === 'easy') {
      return { text: t(ui, 'diffEasy'), level: 2, cls: 'border-[#D7C8A5] bg-[#FFFDF7] text-[#375D4B]' };
    }
    if (diff === 'medium') {
      return { text: t(ui, 'diffMedium'), level: 3, cls: 'border-[#B1975C]/50 bg-[#FAF5E8] text-[#102B1E]' };
    }
    return { text: t(ui, 'diffHard'), level: 4, cls: 'border-[#102B1E]/25 bg-[#102B1E] text-[#F5D996]' };
  };

  const renderDifficultyBars = (level: number, dark = false) => (
    <span className="inline-flex items-end gap-[2px]" aria-hidden="true">
      {[1, 2, 3, 4].map((step) => (
        <span
          key={step}
          className={`w-[2.5px] rounded-xs ${
            step <= level
              ? dark
                ? 'bg-[#F5D996]'
                : level === 4
                  ? 'bg-[#B1975C]'
                  : 'bg-[#102B1E]'
              : dark
                ? 'bg-white/25'
                : 'bg-[#D7C8A5]/50'
          }`}
          style={{ height: `${4 + step * 2}px` }}
        />
      ))}
    </span>
  );

  const nextActiveLessonId = useMemo(() => {
    for (const l of unitLessons) {
      const rounds = langProgress[l.id]?.completedRounds ?? 0;
      if (rounds === 0 && isLessonUnlockedInUnit(l)) return l.id;
    }
    for (const l of unitLessons) {
      const rounds = langProgress[l.id]?.completedRounds ?? 0;
      if (rounds < l.maxRounds) return l.id;
    }
    return unitLessons[0]?.id;
  }, [unitLessons, langProgress, isSectionUnlocked]);

  // Stats for active Section (all 20 units)
  const sectionLessonsFlat = useMemo(
    () => activeSection.units.flatMap((u) => u.lessons),
    [activeSection]
  );
  const secTotalRounds = sectionLessonsFlat.reduce((a, l) => a + l.maxRounds, 0);
  const secDoneRounds = sectionLessonsFlat.reduce(
    (a, l) => a + Math.min(l.maxRounds, langProgress[l.id]?.completedRounds ?? 0),
    0
  );
  const secPct = Math.round((secDoneRounds / Math.max(1, secTotalRounds)) * 100);

  // Stats for active Unit (5–6 lessons)
  const unitTotalRounds = unitLessons.reduce((a, l) => a + l.maxRounds, 0);
  const unitDoneRounds = unitLessons.reduce(
    (a, l) => a + Math.min(l.maxRounds, langProgress[l.id]?.completedRounds ?? 0),
    0
  );
  const unitPct = Math.round((unitDoneRounds / Math.max(1, unitTotalRounds)) * 100);

  const goalPct = Math.min(100, Math.round((state.dailyXp / state.dailyGoal) * 100));

  const launchLesson = (
    lesson: LessonDefinition,
    modeFilter: 'all' | 'speak' | 'listen' | 'dialogue' = 'all'
  ) => {
    playTileClick(state.soundEnabled);
    const doneRounds = langProgress[lesson.id]?.completedRounds ?? 0;
    const nextRound = Math.min(lesson.maxRounds, doneRounds + 1);
    startLessonSession({
      languageCode: activeLang.code,
      sectionId: lesson.sectionId,
      unitId: lesson.unitId,
      lesson,
      roundNumber: nextRound,
      modeFilter,
    });
  };

  const launchSkipSectionExam = (targetSecNum: number) => {
    playTileClick(state.soundEnabled);
    const examLesson = buildSkipExamLesson(activeLang.code, targetSecNum, ui);
    startLessonSession({
      languageCode: activeLang.code,
      sectionId: `sec-${targetSecNum}`,
      lesson: examLesson,
      roundNumber: 1,
      modeFilter: 'all',
      isSkipExam: true,
      targetSectionNumber: targetSecNum,
      maxExamMistakes: 3,
    });
  };

  const launchSkipUnitExam = (secNum: number, targetUnitNum: number) => {
    playTileClick(state.soundEnabled);
    const examLesson = buildSkipUnitExamLesson(activeLang.code, secNum, targetUnitNum, ui);
    startLessonSession({
      languageCode: activeLang.code,
      sectionId: `sec-${secNum}`,
      unitId: `s${secNum}-u${targetUnitNum}`,
      lesson: examLesson,
      roundNumber: 1,
      modeFilter: 'all',
      isSkipExam: true,
      isUnitSkipExam: true,
      targetSectionNumber: secNum,
      targetUnitNumber: targetUnitNum,
      maxExamMistakes: 3,
    });
  };

  const quickFocusLesson =
    unitLessons.find((l) => l.id === nextActiveLessonId) ?? unitLessons[0];

  const chestKey = `${activeLang.code}-${activeUnit.id}-chest`;
  const chestUnlocked =
    isSectionUnlocked && (langProgress[unitLessons[1]?.id]?.completedRounds ?? 0) >= 1;
  const chestClaimed = Boolean(state.claimedChests[chestKey]);

  return (
    <div className="mx-auto w-full max-w-6xl overflow-x-hidden pb-24">
      <div className="grid w-full items-start gap-6 xl:grid-cols-12 xl:gap-8">
        {/* === CENTER LEARNING PATH (8 cols — min-w-0 prevents horizontal flex/grid blow-out on mobile!) === */}
        <div className="min-w-0 w-full xl:col-span-8">
          {/* Active Course Editorial Bento Header */}
          <div className="luxury-card animate-card-in mb-4 rounded-3xl p-4 sm:mb-5 sm:p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center sm:gap-4">
              <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] shadow-xs sm:h-16 sm:w-16">
                  <CountryFlag countryCode={activeLang.countryCode} size="lg" label={activeLang.nameEn} />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                    <span className="rounded-full bg-[#102B1E] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#E8E5D8]">
                      10 {ui === 'th' ? 'เซกชัน' : 'Sec'} · 200 {ui === 'th' ? 'ยูนิต' : 'Units'}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#D7C8A5] bg-[#FAF9F5] px-2 py-0.5 text-[10px] font-semibold text-[#375D4B]">
                      <Volume2 size={10} className="text-[#B1975C]" />
                      {t(ui, 'nativeVoiceBadge')}
                    </span>
                  </div>
                  <h1 className="font-luxury mt-0.5 truncate text-xl font-bold text-[#102B1E] sm:mt-1 sm:text-3xl">
                    {ui === 'th' ? activeLang.nameTh : activeLang.nameEn}{' '}
                    <span className="text-sm font-normal text-[#375D4B] sm:text-lg">· {activeLang.nativeName}</span>
                  </h1>
                </div>
              </div>

              <button
                onClick={() => {
                  playTileClick(state.soundEnabled);
                  setLanguageModalOpen(true);
                }}
                className="porcelain-button inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold sm:py-2.5"
              >
                <Globe2 size={15} className="text-[#375D4B]" />
                <span>{ui === 'th' ? 'เปลี่ยนภาษา' : 'Languages'}</span>
                <ChevronRight size={14} />
              </button>
            </div>

            {/* Clean Luxury SaaS Bento KPI Strip */}
            <div className="mt-4 grid grid-cols-3 gap-2 sm:mt-5 sm:gap-2.5">
              <div className="min-w-0 rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] px-2.5 py-2 sm:px-3.5 sm:py-2.5">
                <div className="truncate text-[9px] font-bold uppercase tracking-wider text-[#375D4B] sm:text-[10px]">
                  {ui === 'th' ? 'เซกชัน' : 'Sections'}
                </div>
                <div className="mt-0.5 text-sm font-bold text-[#102B1E] sm:text-base">
                  {highestUnlockedSection}
                  <span className="text-[11px] font-medium text-[#B1975C] sm:text-xs">/10</span>
                </div>
              </div>
              <div className="min-w-0 rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] px-2.5 py-2 sm:px-3.5 sm:py-2.5">
                <div className="truncate text-[9px] font-bold uppercase tracking-wider text-[#375D4B] sm:text-[10px]">
                  {ui === 'th' ? 'เป้าไฟ 30 วัน' : '30d Flame'}
                </div>
                <div className="mt-0.5 text-sm font-bold text-[#102B1E] sm:text-base">
                  {state.currentStreak}
                  <span className="text-[11px] font-medium text-[#B1975C] sm:text-xs">/{state.streakTargetDays}d</span>
                </div>
              </div>
              <div className="min-w-0 rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] px-2.5 py-2 sm:px-3.5 sm:py-2.5">
                <div className="truncate text-[9px] font-bold uppercase tracking-wider text-[#375D4B] sm:text-[10px]">
                  {ui === 'th' ? 'หัวใจ' : 'Hearts'}
                </div>
                <div className="mt-0.5 text-sm font-bold text-rose-700 sm:text-base">
                  {state.hearts}
                  <span className="text-[11px] font-medium text-[#375D4B] sm:text-xs">/{state.maxHearts}</span>
                </div>
              </div>
            </div>
          </div>

          {/* === 10-SECTION SELECTOR STRIP (Section 1 .. Section 10) === */}
          <div className="luxury-card mb-4 w-full min-w-0 rounded-3xl p-3.5 sm:mb-5 sm:p-4">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#102B1E]">
                <Layers size={15} className="text-[#B1975C]" />
                <span>{ui === 'th' ? 'เลือกเซกชัน (10 เซกชัน · A1 → C2)' : 'Select Section (10 Sections · A1 → C2)'}</span>
              </div>
              {highestUnlockedSection < 10 && (
                <button
                  onClick={() => launchSkipSectionExam(highestUnlockedSection + 1)}
                  className="inline-flex items-center gap-1 rounded-full border border-[#B1975C] bg-[#FFF4D2] px-3 py-1 text-[11px] font-bold text-[#102B1E] hover:bg-[#FCEBB8]"
                >
                  <FastForward size={12} className="text-[#B1975C]" />
                  <span className="truncate">
                    {t(ui, 'skipExamTag')} · S{highestUnlockedSection + 1}
                  </span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
              {sections.map((sec) => {
                const unlocked = sec.number <= highestUnlockedSection;
                const active = sec.number === selectedSectionNum;
                return (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      playTileClick(state.soundEnabled);
                      setSelectedSectionNum(sec.number);
                      setSelectedUnitNum(1);
                      setSelectedLessonId(null);
                    }}
                    className={`flex flex-col items-center justify-center rounded-xl border py-2 text-center transition ${
                      active
                        ? 'border-[#102B1E] bg-[#102B1E] text-white shadow-md'
                        : unlocked
                          ? 'border-[#D7C8A5] bg-[#FAF9F5] text-[#102B1E] hover:border-[#B1975C] hover:bg-white'
                          : 'border-[#E8E5D8] bg-[#F5F4EE] text-[#8C9890] hover:border-[#D7C8A5]'
                    }`}
                  >
                    <span className="text-[10px] font-bold">S{sec.number}</span>
                    {!unlocked ? (
                      <Lock size={11} className="mt-0.5 opacity-75" />
                    ) : (
                      <span
                        className={`mt-0.5 text-[9px] font-semibold ${
                          active ? 'text-[#D7C8A5]' : 'text-[#375D4B]'
                        }`}
                      >
                        20U
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* === ACTIVE SECTION BANNER === */}
          <div
            key={activeSection.id}
            className="luxury-card-emerald animate-card-in mb-5 rounded-3xl p-5 sm:p-6"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#B1975C] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.16em] text-white">
                    {ui === 'th' ? activeSection.badgeTh : activeSection.badgeEn}
                  </span>
                  <span className="text-xs font-medium text-[#D7C8A5]">
                    {activeSection.units.length} {ui === 'th' ? 'ยูนิต' : 'Units'} ·{' '}
                    {sectionLessonsFlat.length} {ui === 'th' ? 'บทเรียน' : 'Lessons'} · {secPct}%
                  </span>
                </div>
                <h2 className="font-luxury text-2xl font-bold text-white">
                  {ui === 'th' ? activeSection.titleTh : activeSection.titleEn}
                </h2>
                <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#E8E5D8]/85">
                  {ui === 'th' ? activeSection.descriptionTh : activeSection.descriptionEn}
                </p>
              </div>

              {isSectionUnlocked ? (
                <button
                  onClick={() => launchLesson(quickFocusLesson, 'all')}
                  className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-xs font-bold text-[#102B1E] shadow-sm hover:bg-[#E8E5D8]"
                >
                  <Repeat size={14} />
                  <span>{t(ui, 'reinforceSection')}</span>
                </button>
              ) : (
                <button
                  onClick={() => launchSkipSectionExam(activeSection.number)}
                  className="gold-button inline-flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold"
                >
                  <FastForward size={15} />
                  <span>
                    {t(ui, 'startSectionSkipExam')}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* === LOCKED SECTION SKIP EXAM GATEWAY CARD === */}
          {!isSectionUnlocked ? (
            <div className="luxury-card-ivory animate-card-in rounded-3xl p-7 text-center sm:p-9">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#B1975C] bg-white shadow-md">
                <ShieldCheck size={38} className="text-[#102B1E]" />
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#102B1E] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#F5D996]">
                {ui === 'th' ? 'สอบเลื่อนขั้นข้ามเซกชัน' : 'SECTION SKIP PLACEMENT EXAM'}
              </div>

              <h3 className="font-luxury mt-3 text-3xl font-bold text-[#102B1E]">
                {ui === 'th'
                  ? `ปลดล็อกเซกชันที่ ${activeSection.number} ทันทีด้วยการสอบ`
                  : `Unlock Section ${activeSection.number} Now via Exam`}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#375D4B]">
                {ui === 'th'
                  ? `ระบบจะนำคำศัพท์และประโยคจากเซกชันที่ ${activeSection.number - 1} มาทดสอบ 10 ข้อ — ตอบให้ผ่านโดยผิดได้ไม่เกิน 3 ครั้ง เพื่อข้ามสู่เซกชันที่ ${activeSection.number} พร้อมรับ +150 XP และ +80 เพชร!`
                  : `Take a 10-question exam from Section ${activeSection.number - 1}. Pass with at most 3 mistakes to unlock Section ${activeSection.number} immediately and earn +150 XP & +80 Gems!`}
              </p>

              <div className="mx-auto mt-5 flex max-w-sm flex-wrap justify-center gap-2.5 text-xs font-bold text-[#102B1E]">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#D7C8A5] bg-white px-3 py-2">
                  <FileText size={13} className="text-[#375D4B]" />
                  <span>10 {ui === 'th' ? 'ข้อสอบ' : 'Questions'}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#D7C8A5] bg-white px-3 py-2">
                  <Shield size={13} className="text-[#B1975C]" />
                  <span>{ui === 'th' ? 'ผิดได้ไม่เกิน 3 ครั้ง' : 'Max 3 Mistakes'}</span>
                </span>
                <span className="inline-flex items-center gap-1 rounded-xl border border-[#D7C8A5] bg-white px-3 py-2">
                  <CrystalGemIcon size={13} />
                  <span>+80</span>
                </span>
              </div>

              <button
                onClick={() => launchSkipSectionExam(activeSection.number)}
                className="emerald-button mt-6 inline-flex items-center gap-2 rounded-2xl px-8 py-3.5 text-sm font-bold"
              >
                <FastForward size={17} />
                <span>
                  {t(ui, 'startSectionSkipExam')} (S{activeSection.number})
                </span>
              </button>
            </div>
          ) : (
            <>
              {/* === 20-UNIT THEMATIC NAVIGATOR INSIDE ACTIVE SECTION === */}
              <div className="luxury-card mb-5 w-full min-w-0 overflow-hidden rounded-3xl p-4 sm:mb-6 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-[10px] font-bold uppercase tracking-widest text-[#B1975C]">
                      {ui === 'th'
                        ? `เซกชัน ${activeSection.number} · 20 ยูนิตตามหมวดหมู่`
                        : `Section ${activeSection.number} · 20 Thematic Units`}
                    </div>
                    <div className="truncate text-sm font-bold text-[#102B1E]">
                      Unit {activeUnit.number}: {ui === 'th' ? activeUnit.titleTh : activeUnit.titleEn}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      playTileClick(state.soundEnabled);
                      setShowAllUnitsGrid((v) => !v);
                    }}
                    className="porcelain-button shrink-0 rounded-xl px-3 py-1.5 text-[11px] font-bold"
                  >
                    {showAllUnitsGrid
                      ? ui === 'th'
                        ? 'ย่อยูนิต'
                        : 'Compact'
                      : ui === 'th'
                        ? 'ดูทั้ง 20 ยูนิต'
                        : 'All 20 Units'}
                  </button>
                </div>

                {/* Compact Scrollable or Full 20-Unit Category Grid (strictly contained within parent width!) */}
                <div
                  className={
                    showAllUnitsGrid
                      ? 'grid grid-cols-2 gap-2 sm:grid-cols-4'
                      : 'flex w-full max-w-full gap-2 overflow-x-auto pb-1.5 [-webkit-overflow-scrolling:touch]'
                  }
                >
                  {activeSection.units.map((u) => {
                    const isActive = u.number === selectedUnitNum;
                    const uUnlocked = u.number <= highestUnlockedUnit;
                    const uDone = u.lessons.reduce(
                      (acc, l) => acc + Math.min(l.maxRounds, langProgress[l.id]?.completedRounds ?? 0),
                      0
                    );
                    const uTotal = u.lessons.reduce((acc, l) => acc + l.maxRounds, 0);
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => {
                          playTileClick(state.soundEnabled);
                          setSelectedUnitNum(u.number);
                          setSelectedLessonId(null);
                        }}
                        className={`flex shrink-0 flex-col items-start rounded-2xl border px-3 py-2 text-left transition ${
                          isActive
                            ? 'border-[#102B1E] bg-[#102B1E] text-white shadow-sm'
                            : uUnlocked
                              ? 'border-[#D7C8A5] bg-[#FAF9F5] text-[#102B1E] hover:border-[#B1975C] hover:bg-white'
                              : 'border-[#E8E5D8] bg-[#F4F2EA] text-[#8C9890] hover:border-[#D7C8A5]'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-extrabold ${
                              isActive
                                ? 'text-[#F5D996]'
                                : uUnlocked
                                  ? 'text-[#B1975C]'
                                  : 'text-[#8C9890]'
                            }`}
                          >
                            {!uUnlocked && <Lock size={10} />}
                            U{u.number}
                          </span>
                          <span
                            className={`text-[9px] font-semibold ${
                              isActive
                                ? 'text-[#D7C8A5]'
                                : uUnlocked
                                  ? 'text-[#375D4B]'
                                  : 'text-[#9AA69E]'
                            }`}
                          >
                            {uUnlocked
                              ? `${u.lessons.length}${ui === 'th' ? 'บท' : 'L'} · ${uDone}/${uTotal}★`
                              : t(ui, 'skipExamTag')}
                          </span>
                        </div>
                        <div className="mt-0.5 max-w-[130px] truncate text-xs font-bold">
                          {ui === 'th' ? u.categoryTh : u.categoryEn}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* === ACTIVE UNIT HEADER + 5–6 LESSON WINDING S-CURVE PATH === */}
              <div key={activeUnit.id} className="animate-card-in">
                <div className="luxury-card-ivory mb-6 rounded-3xl p-5">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[#102B1E] px-2.5 py-0.5 text-[10px] font-bold text-[#E8E5D8]">
                          UNIT {activeUnit.number} / 20 · {ui === 'th' ? activeUnit.categoryTh : activeUnit.categoryEn}
                        </span>
                        {(() => {
                          const b = difficultyBadgeFor(unitLessons[0]?.difficulty);
                          return (
                            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-bold ${b.cls}`}>
                              {renderDifficultyBars(b.level, b.level === 4)}
                              <span>{b.text}</span>
                            </span>
                          );
                        })()}
                      </div>
                      <h3 className="font-luxury mt-1 text-2xl font-bold text-[#102B1E]">
                        {ui === 'th' ? activeUnit.titleTh : activeUnit.titleEn}
                      </h3>
                      <p className="text-xs text-[#375D4B]">
                        {ui === 'th' ? activeUnit.descriptionTh : activeUnit.descriptionEn} ·{' '}
                        <strong>
                          {unitLessons.length} {ui === 'th' ? 'บทเรียนในยูนิตนี้' : 'Lessons in this Unit'}
                        </strong>
                      </p>
                      <p className="mt-1 text-[11px] font-medium text-[#B1975C]">
                        {t(ui, 'unitStaircaseHint')}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-bold text-[#102B1E]">{unitPct}%</div>
                      <div className="text-[10px] text-[#375D4B]">
                        {unitDoneRounds}/{unitTotalRounds} ★
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#E8E5D8]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#102B1E] to-[#B1975C] transition-all duration-500"
                      style={{ width: `${Math.max(4, unitPct)}%` }}
                    />
                  </div>
                </div>

                {/* Locked Unit Skip Exam Gateway OR Winding S-Curve Lesson Medallions */}
                {!isUnitUnlocked ? (
                  <div className="luxury-card-ivory animate-card-in rounded-3xl p-6 text-center sm:p-8">
                    <div className="mx-auto mb-3.5 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#B1975C] bg-white shadow-md">
                      <Lock size={28} className="text-[#102B1E]" />
                    </div>

                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#102B1E] px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#F5D996]">
                      {t(ui, 'skipExamTag')} · UNIT {activeUnit.number}
                    </div>

                    <h4 className="font-luxury mt-3 text-2xl font-bold text-[#102B1E] sm:text-3xl">
                      {ui === 'th'
                        ? `ปลดล็อกยูนิตที่ ${activeUnit.number}: ${activeUnit.categoryTh}`
                        : `Unit ${activeUnit.number}: ${activeUnit.categoryEn}`}
                    </h4>

                    <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#375D4B]">
                      {ui === 'th'
                        ? `ต้องเรียนจบยูนิตที่ ${activeUnit.number - 1} ก่อนจึงจะเข้าได้ หรือทำแบบทดสอบข้ามยูนิต (ผิดได้ไม่เกิน 3 ครั้ง) เพื่อปลดล็อกทันที!`
                        : t(ui, 'unitLockedExamTitle')}
                    </p>

                    <div className="mx-auto mt-4 flex flex-wrap justify-center gap-2 text-xs font-bold text-[#102B1E]">
                      <span className="inline-flex items-center gap-1 rounded-xl border border-[#D7C8A5] bg-white px-3 py-1.5">
                        <Shield size={13} className="text-[#B1975C]" />
                        <span>Max 3 {t(ui, 'mistakesLeft')}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-xl border border-[#D7C8A5] bg-white px-3 py-1.5">
                        <Zap size={13} className="text-[#B1975C]" />
                        <span>+80 XP</span>
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-xl border border-[#D7C8A5] bg-white px-3 py-1.5">
                        <CrystalGemIcon size={13} />
                        <span>+40</span>
                      </span>
                    </div>

                    <div className="mt-5 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => launchSkipUnitExam(activeSection.number, activeUnit.number)}
                        className="emerald-button inline-flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3 text-xs font-bold sm:w-auto sm:text-sm"
                      >
                        <FastForward size={16} />
                        <span>
                          {t(ui, 'startUnitSkipExam')} (U{activeUnit.number})
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          playTileClick(state.soundEnabled);
                          setSelectedUnitNum(highestUnlockedUnit);
                        }}
                        className="porcelain-button w-full rounded-2xl px-5 py-3 text-xs font-bold sm:w-auto"
                      >
                        {ui === 'th'
                          ? `กลับไปเรียน Unit ${highestUnlockedUnit}`
                          : `Back to Unit ${highestUnlockedUnit}`}
                      </button>
                    </div>
                  </div>
                ) : (
                <div className="relative flex flex-col items-center gap-6">
                  <div className="pointer-events-none absolute bottom-10 top-4 w-[2px] bg-gradient-to-b from-[#D7C8A5] via-[#E8E5D8] to-transparent" />

                  {unitLessons.map((lesson, idx) => {
                    const unlocked = isLessonUnlockedInUnit(lesson);
                    const prog = langProgress[lesson.id];
                    const completedRounds = prog?.completedRounds ?? 0;
                    const crowned = completedRounds >= lesson.maxRounds;
                    const isCurrent = lesson.id === nextActiveLessonId;
                    const isSelected = selectedLessonId === lesson.id;
                    const isMobileWidth =
                      typeof window !== 'undefined' && window.innerWidth < 640;
                    const offset = (isMobileWidth ? NODE_OFFSETS_MOBILE : NODE_OFFSETS_DESKTOP)[
                      idx % NODE_OFFSETS_DESKTOP.length
                    ];

                    const nextRoundNum = Math.min(lesson.maxRounds, completedRounds + 1);
                    const nextRoundWords = getActiveWordCountForRound(
                      nextRoundNum,
                      lesson.phrases.length
                    );

                    const radius = 43;
                    const circumference = 2 * Math.PI * radius;
                    const progressArc = (completedRounds / lesson.maxRounds) * circumference;

                    return (
                      <React.Fragment key={lesson.id}>
                        <div
                          className="relative z-10 flex flex-col items-center"
                          style={{ transform: `translateX(${offset}px)` }}
                        >
                          {isCurrent && (
                            <div className="animate-float-slow mb-2 rounded-full bg-[#102B1E] px-3.5 py-1 text-[10px] font-bold uppercase tracking-widest text-[#E8E5D8] shadow-md">
                              {completedRounds === 0
                                ? ui === 'th'
                                  ? 'เริ่มเรียนที่นี่'
                                  : 'START HERE'
                                : ui === 'th'
                                  ? `รอบ ${nextRoundNum} (${nextRoundWords} คำ)`
                                  : `ROUND ${nextRoundNum} (${nextRoundWords} WORDS)`}
                            </div>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              playTileClick(state.soundEnabled);
                              setSelectedLessonId(isSelected ? null : lesson.id);
                            }}
                            className="group relative flex h-24 w-24 items-center justify-center focus:outline-none"
                          >
                            <svg className="absolute inset-0 -rotate-90" width="96" height="96" viewBox="0 0 96 96">
                              <circle
                                cx="48"
                                cy="48"
                                r={radius}
                                fill="none"
                                stroke="#E8E5D8"
                                strokeWidth="5"
                              />
                              {completedRounds > 0 && (
                                <circle
                                  cx="48"
                                  cy="48"
                                  r={radius}
                                  fill="none"
                                  stroke={crowned ? '#375D4B' : '#B1975C'}
                                  strokeWidth="5.5"
                                  strokeLinecap="round"
                                  strokeDasharray={`${progressArc} ${circumference}`}
                                />
                              )}
                            </svg>

                            <div
                              className={`flex h-[74px] w-[74px] items-center justify-center rounded-full border-2 transition-all duration-300 group-hover:scale-105 ${
                                !unlocked
                                  ? 'border-[#E8E5D8] bg-[#F4F2EA]'
                                  : crowned
                                    ? 'border-[#B1975C] bg-[#FFFDF7] shadow-[0_10px_24px_rgba(177,151,92,0.22)]'
                                    : isCurrent
                                      ? 'animate-gold-halo border-[#B1975C] bg-[#102B1E]'
                                      : 'border-[#D7C8A5] bg-white shadow-sm'
                              }`}
                            >
                              {renderLessonGlyph(lesson.icon, unlocked, crowned, isCurrent)}
                            </div>

                            <span
                              className={`absolute -bottom-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold shadow-xs ${
                                crowned
                                  ? 'border-[#B1975C] bg-[#B1975C] text-white'
                                  : unlocked
                                    ? 'border-[#D7C8A5] bg-white text-[#102B1E]'
                                    : 'border-[#E8E5D8] bg-[#FAF9F5] text-[#9AA69E]'
                              }`}
                            >
                              {completedRounds}/{lesson.maxRounds} ★
                            </span>
                          </button>

                          <div className="mt-2.5 flex max-w-[190px] flex-col items-center text-center">
                            <div
                              className={`text-xs font-bold ${
                                unlocked ? 'text-[#102B1E]' : 'text-[#8C9890]'
                              }`}
                            >
                              {lesson.order}. {ui === 'th' ? lesson.titleTh : lesson.titleEn}
                            </div>
                            {(() => {
                              const db = difficultyBadgeFor(lesson.difficulty);
                              return (
                                <span
                                  className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9px] font-bold ${
                                    unlocked
                                      ? db.cls
                                      : 'border-[#E8E5D8] bg-[#F5F4EE] text-[#9AA69E]'
                                  }`}
                                >
                                  {renderDifficultyBars(db.level, unlocked && db.level === 4)}
                                  <span>{db.text}</span>
                                </span>
                              );
                            })()}
                          </div>

                          {/* Expandable Lesson Launch Card showing Progressive Vocabulary Growth */}
                          {isSelected && (
                            <div
                              className="luxury-card animate-card-in mt-3 w-[min(90vw,320px)] rounded-2xl p-4 text-left sm:w-84"
                              style={{ transform: `translateX(${-offset}px)` }}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#B1975C]">
                                    <span>
                                      {t(ui, 'roundLabel')} {nextRoundNum}/{lesson.maxRounds} ·{' '}
                                      {lesson.isScriptLesson
                                        ? ui === 'th'
                                          ? '3 รอบวาดอักษร'
                                          : '3 Writing Reps'
                                        : lesson.isAlphabetLesson
                                          ? ui === 'th'
                                            ? `${nextRoundWords} ตัวอักษร`
                                            : `${nextRoundWords} Chars`
                                          : ui === 'th'
                                            ? `${nextRoundWords} คำศัพท์`
                                            : `${nextRoundWords} Words`}
                                    </span>
                                    {(() => {
                                      const db = difficultyBadgeFor(lesson.difficulty);
                                      return (
                                        <span className={`inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[9px] font-bold normal-case tracking-normal ${db.cls}`}>
                                          {renderDifficultyBars(db.level, db.level === 4)}
                                          <span>{db.text}</span>
                                        </span>
                                      );
                                    })()}
                                  </div>
                                  <h4 className="font-luxury text-xl font-bold text-[#102B1E]">
                                    {ui === 'th' ? lesson.titleTh : lesson.titleEn}
                                  </h4>
                                  <p className="mt-0.5 text-xs text-[#375D4B]">
                                    {ui === 'th' ? lesson.subtitleTh : lesson.subtitleEn}
                                  </p>
                                </div>
                                <span className="shrink-0 rounded-lg bg-[#E8E5D8] px-2 py-1 text-[11px] font-bold text-[#102B1E]">
                                  +{lesson.xpReward} XP
                                </span>
                              </div>

                              {/* 4-Round Vocabulary Ladder Indicator */}
                              {!lesson.isScriptLesson && (
                                <div className="my-3 grid grid-cols-4 gap-1.5 text-center">
                                  {[1, 2, 3, 4].map((r) => {
                                    const wCount = getActiveWordCountForRound(r, lesson.phrases.length);
                                    const done = completedRounds >= r;
                                    const activeR = nextRoundNum === r;
                                    return (
                                      <div
                                        key={r}
                                        className={`rounded-lg border px-1 py-1 text-[10px] font-bold ${
                                          done
                                            ? 'border-[#375D4B] bg-[#EEF5F1] text-[#102B1E]'
                                            : activeR
                                              ? 'border-[#B1975C] bg-[#FFF4D2] text-[#102B1E]'
                                              : 'border-[#E8E5D8] bg-[#FAF9F5] text-[#8C9890]'
                                        }`}
                                      >
                                        R{r} · {wCount}
                                        {ui === 'th' ? 'คำ' : 'w'}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}

                              {unlocked ? (
                                <div className="space-y-2">
                                  <button
                                    onClick={() => launchLesson(lesson, 'all')}
                                    className="emerald-button w-full rounded-xl py-2.5 text-xs font-bold tracking-wide"
                                  >
                                    {crowned
                                      ? t(ui, 'masteredCrown')
                                      : `${t(ui, 'startRound')} ${nextRoundNum}`}
                                  </button>

                                  {!lesson.isScriptLesson && (
                                    <div className="grid grid-cols-2 gap-2">
                                      <button
                                        onClick={() => launchLesson(lesson, 'speak')}
                                        className="porcelain-button flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-bold"
                                      >
                                        <Mic size={13} className="text-[#375D4B]" />
                                        <span>{ui === 'th' ? 'ฝึกพูดตาม' : 'Speak Only'}</span>
                                      </button>
                                      <button
                                        onClick={() => launchLesson(lesson, 'listen')}
                                        className="porcelain-button flex items-center justify-center gap-1.5 rounded-xl py-2 text-[11px] font-bold"
                                      >
                                        <Volume2 size={13} className="text-[#B1975C]" />
                                        <span>{ui === 'th' ? 'ฟังกดคำ' : 'Listen-Tap'}</span>
                                      </button>
                                    </div>
                                  )}
                                </div>
                              ) : (
                                <div className="rounded-xl bg-[#FAF9F5] px-3 py-2 text-center text-xs text-[#375D4B]">
                                  {t(ui, 'lockedLesson')}
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Milestone Jewel Chest mid-unit */}
                        {idx === 2 && (
                          <div className="relative z-10 flex items-center">
                            <button
                              type="button"
                              disabled={!chestUnlocked || chestClaimed}
                              onClick={() => {
                                playCorrectChime(state.soundEnabled);
                                claimChest(chestKey, 40);
                              }}
                              className={`flex items-center gap-3 rounded-2xl border px-4 py-2.5 transition ${
                                chestClaimed
                                  ? 'border-[#E8E5D8] bg-[#FAF9F5] text-[#8C9890]'
                                  : chestUnlocked
                                    ? 'animate-gold-halo border-[#B1975C] bg-white text-[#102B1E] hover:scale-105'
                                    : 'border-[#E8E5D8] bg-[#FAF9F5] text-[#8C9890]'
                              }`}
                            >
                              <Gift size={19} className={chestUnlocked && !chestClaimed ? 'text-[#B1975C]' : ''} />
                              <div className="text-left">
                                <div className="text-xs font-bold">{t(ui, 'treasureChest')}</div>
                                <div className="flex items-center gap-1 text-[10px]">
                                  <CrystalGemIcon size={12} />
                                  <span>
                                    {chestClaimed
                                      ? t(ui, 'chestClaimed')
                                      : chestUnlocked
                                        ? `${t(ui, 'claimChest')} +40`
                                        : '+40 Gems'}
                                  </span>
                                </div>
                              </div>
                            </button>
                          </div>
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* === RIGHT PRACTICAL ATELIER SIDE PANEL (Desktop 4 cols) === */}
        <aside className="hidden space-y-5 xl:sticky xl:top-24 xl:col-span-4 xl:block">
          {/* Daily Flame + 30-Day Target Card */}
          <div className="luxury-card rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5]">
                  <LuxuryFlameIcon
                    size={28}
                    lit={state.litToday}
                    className={state.litToday ? 'animate-flame' : 'opacity-60'}
                  />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#102B1E]">
                    {state.currentStreak} {t(ui, 'streakDays')}
                  </div>
                  <div className="text-[11px] text-[#375D4B]">
                    {state.litToday ? t(ui, 'flameLit') : t(ui, 'flameUnlit')}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setStreakModalOpen(true)}
                className="text-xs font-bold text-[#B1975C] hover:underline"
              >
                {ui === 'th' ? 'เติมไฟ' : 'Details'}
              </button>
            </div>

            <div className="mt-4">
              <div className="mb-1 flex justify-between text-[11px]">
                <span className="inline-flex items-center gap-1 font-semibold text-[#375D4B]">
                  {ui === 'th'
                    ? `เป้าหมายเติมไฟ ${state.streakTargetDays} วัน (+600 Gems)`
                    : `${state.streakTargetDays}-Day Flame Goal (+600 Gems)`}
                </span>
                <span className="font-bold text-[#B1975C]">
                  {state.currentStreak}/{state.streakTargetDays}d
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#E8E5D8]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#102B1E] to-[#B1975C] transition-all"
                  style={{
                    width: `${Math.max(
                      4,
                      Math.min(100, Math.round((state.currentStreak / state.streakTargetDays) * 100))
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="mt-3">
              <div className="mb-1 flex justify-between text-[11px]">
                <span className="text-[#375D4B]">{t(ui, 'dailyGoal')}</span>
                <span className="font-bold text-[#102B1E]">
                  {state.dailyXp}/{state.dailyGoal} XP
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-[#E8E5D8]">
                <div
                  className="h-full rounded-full bg-[#375D4B] transition-all"
                  style={{ width: `${goalPct}%` }}
                />
              </div>
            </div>

            {/* 10 Hearts Dots */}
            <div className="mt-4 flex items-center justify-between rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <RubyHeartIcon size={18} lit={state.hearts > 0} />
                <span className="text-xs font-bold text-[#102B1E]">
                  {state.hearts} / {state.maxHearts}
                </span>
              </div>
              <div className="flex gap-1">
                {Array.from({ length: state.maxHearts }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-2 w-2 rounded-full ${
                      idx < state.hearts ? 'bg-rose-500' : 'bg-[#D7C8A5]/50'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Native Learner Profile Switcher */}
          <div className="luxury-card rounded-3xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#B1975C]">
                {t(ui, 'selectNativeUi')}
              </span>
              <CountryFlag countryCode={nativeProfile.countryCode} size="sm" />
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {NATIVE_LEARNER_OPTIONS.slice(0, 8).map((opt) => (
                <button
                  key={opt.code}
                  onClick={() => {
                    playTileClick(state.soundEnabled);
                    setUiLang(opt.code);
                  }}
                  className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-[11px] font-semibold transition ${
                    ui === opt.code
                      ? 'border-[#102B1E] bg-[#102B1E] text-white'
                      : 'border-[#E8E5D8] bg-[#FAF9F5] text-[#102B1E] hover:border-[#B1975C]'
                  }`}
                >
                  <CountryFlag countryCode={opt.countryCode} size="xs" />
                  <span className="truncate">{opt.labelNative}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Practice Shortcuts */}
          {quickFocusLesson && isSectionUnlocked && (
            <div className="luxury-card-ivory rounded-3xl p-5">
              <div className="text-xs font-bold uppercase tracking-wider text-[#375D4B]">
                {ui === 'th' ? 'ฝึกด่วนตอนนี้' : 'Quick Native Practice'}
              </div>
              <p className="mt-1 text-xs text-[#375D4B]/80">
                Unit {activeUnit.number} · {ui === 'th' ? quickFocusLesson.titleTh : quickFocusLesson.titleEn}
              </p>
              <div className="mt-4 space-y-2">
                <button
                  onClick={() => launchLesson(quickFocusLesson, 'listen')}
                  className="emerald-button flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold"
                >
                  <Volume2 size={15} />
                  <span>{ui === 'th' ? 'โหมดฟังแล้วกดคำศัพท์' : 'Listen & Tap Words'}</span>
                </button>
                <button
                  onClick={() => launchLesson(quickFocusLesson, 'speak')}
                  className="gold-button flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold"
                >
                  <Mic size={15} />
                  <span>{ui === 'th' ? 'โหมดฝึกพูดตาม' : 'Speak After Me'}</span>
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
