import React, { useMemo } from 'react';
import { MessageCircle, Play } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getSectionsForLanguage } from '../data/curriculum';
import { t } from '../data/i18n';
import { getLanguageByCode } from '../data/worldLanguages';
import { AcousticWaveIcon, GildedMicIcon, SovereignCrownIcon } from './icons/LuxuryIcons';
import { CountryFlag } from './icons/CountryFlag';

export const PracticeStudio: React.FC = () => {
  const { state, startLessonSession } = useApp();
  const ui = state.uiLang;
  const activeLang = getLanguageByCode(state.activeLanguageCode);
  const sections = useMemo(
    () => getSectionsForLanguage(activeLang.code, ui),
    [activeLang.code, ui]
  );
  const langProg = state.progress[activeLang.code] ?? {};

  const allLessons = useMemo(
    () => sections[0].units.slice(0, 4).flatMap((u) => u.lessons.filter((l) => !l.isScriptLesson)),
    [sections]
  );

  const focusLesson = useMemo(() => {
    const needRep = allLessons.find((l) => (langProg[l.id]?.completedRounds ?? 0) < l.maxRounds);
    return needRep ?? allLessons[0];
  }, [allLessons, langProg]);

  const launchMode = (mode: 'speak' | 'listen' | 'dialogue' | 'all', lesson = focusLesson) => {
    const done = langProg[lesson.id]?.completedRounds ?? 0;
    startLessonSession({
      languageCode: activeLang.code,
      sectionId: lesson.sectionId,
      lesson,
      roundNumber: Math.min(lesson.maxRounds, done + 1),
      modeFilter: mode,
    });
  };

  return (
    <div className="mx-auto max-w-5xl pb-24">
      <div className="mb-7">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#E8E5D8] bg-white px-3 py-1 text-xs font-bold text-[#102B1E]">
          <CountryFlag countryCode={activeLang.countryCode} size="xs" />
          <span>{ui === 'th' ? activeLang.nameTh : activeLang.nameEn}</span>
          <span className="text-[#B1975C]">· {t(ui, 'nativeVoiceBadge')}</span>
        </div>
        <h1 className="font-luxury mt-2 text-3xl font-bold text-[#102B1E] sm:text-4xl">
          {t(ui, 'practiceHubTitle')}
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-[#375D4B]">{t(ui, 'practiceHubDesc')}</p>
      </div>

      {/* 3 Clean White Luxury Studio Cards */}
      <div className="grid gap-5 md:grid-cols-3">
        <div className="luxury-card flex flex-col justify-between rounded-3xl p-6">
          <div>
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5]">
              <GildedMicIcon size={32} />
            </div>
            <h2 className="font-luxury text-2xl font-bold text-[#102B1E]">
              {t(ui, 'speakStudioTitle')}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#375D4B]">
              {t(ui, 'speakStudioDesc')}
            </p>
          </div>

          <button
            onClick={() => launchMode('speak')}
            className="emerald-button mt-6 flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-xs font-bold"
          >
            <Play size={14} fill="currentColor" />
            <span>{t(ui, 'enterStudio')}</span>
          </button>
        </div>

        <div className="luxury-card flex flex-col justify-between rounded-3xl p-6">
          <div>
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5]">
              <AcousticWaveIcon size={32} />
            </div>
            <h2 className="font-luxury text-2xl font-bold text-[#102B1E]">
              {t(ui, 'listenStudioTitle')}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#375D4B]">
              {t(ui, 'listenStudioDesc')}
            </p>
          </div>

          <button
            onClick={() => launchMode('listen')}
            className="gold-button mt-6 flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-xs font-bold"
          >
            <Play size={14} fill="currentColor" />
            <span>{t(ui, 'enterStudio')}</span>
          </button>
        </div>

        <div className="luxury-card flex flex-col justify-between rounded-3xl p-6">
          <div>
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5]">
              <SovereignCrownIcon size={32} />
            </div>
            <h2 className="font-luxury text-2xl font-bold text-[#102B1E]">
              {t(ui, 'repetitionStudioTitle')}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#375D4B]">
              {t(ui, 'repetitionStudioDesc')}
            </p>
          </div>

          <button
            onClick={() => launchMode('dialogue')}
            className="porcelain-button mt-6 flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-xs font-bold"
          >
            <MessageCircle size={14} className="text-[#375D4B]" />
            <span>{t(ui, 'enterStudio')}</span>
          </button>
        </div>
      </div>

      {/* Targeted Lesson Picker */}
      <div className="mt-9 space-y-4">
        <h3 className="font-luxury text-2xl font-bold text-[#102B1E]">
          {ui === 'th' ? 'เลือกบทเรียนเจาะจงเพื่อฝึกพูดหรือฝึกฟังซ้ำ' : 'Select Any Lesson for Targeted Native Drills'}
        </h3>

        <div className="grid gap-3 sm:grid-cols-2">
          {allLessons.map((lesson) => {
            const done = langProg[lesson.id]?.completedRounds ?? 0;
            return (
              <div
                key={lesson.id}
                className="luxury-card flex items-center justify-between gap-3 rounded-2xl p-4"
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-widest text-[#B1975C]">
                    {done}/{lesson.maxRounds} ★
                  </div>
                  <div className="truncate text-sm font-bold text-[#102B1E]">
                    {ui === 'th' ? lesson.titleTh : lesson.titleEn}
                  </div>
                  <div className="truncate text-xs text-[#375D4B]">
                    {ui === 'th' ? lesson.subtitleTh : lesson.subtitleEn}
                  </div>
                </div>

                <div className="flex shrink-0 gap-1.5">
                  <button
                    onClick={() => launchMode('speak', lesson)}
                    className="emerald-button rounded-xl px-3 py-2 text-[11px] font-bold"
                  >
                    {ui === 'th' ? 'พูดตาม' : 'Speak'}
                  </button>
                  <button
                    onClick={() => launchMode('listen', lesson)}
                    className="porcelain-button rounded-xl px-3 py-2 text-[11px] font-bold"
                  >
                    {ui === 'th' ? 'ฟังกดคำ' : 'Listen'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
