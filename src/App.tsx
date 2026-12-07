import React, { useState } from 'react';
import { ChevronDown, Compass, Globe2, Mic, Store, Trophy } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { t } from './data/i18n';
import {
  getLanguageByCode,
  getNativeLearnerOption,
} from './data/worldLanguages';
import { getLeagueForWeeklyXp } from './data/leagues';
import type { ActiveTab } from './types';
import { AuthScreen } from './components/AuthScreen';
import { LearningPath } from './components/LearningPath';
import { PracticeStudio } from './components/PracticeStudio';
import { RankingView } from './components/RankingView';
import { BoutiqueView } from './components/BoutiqueView';
import { LessonPlayer } from './components/LessonPlayer';
import { LanguageSelectorModal } from './components/LanguageSelectorModal';
import { NativeLanguageModal } from './components/NativeLanguageModal';
import { StreakModal } from './components/StreakModal';
import {
  AureliaCrestIcon,
  CrystalGemIcon,
  LuxuryFlameIcon,
  RubyHeartIcon,
} from './components/icons/LuxuryIcons';
import { CountryFlag } from './components/icons/CountryFlag';

const MainShell: React.FC = () => {
  const {
    state,
    activeTab,
    setActiveTab,
    setLanguageModalOpen,
    setStreakModalOpen,
  } = useApp();
  const [isNativeModalOpen, setNativeModalOpen] = useState(false);

  if (!state.user) {
    return <AuthScreen />;
  }

  const ui = state.uiLang;
  const nativeProfile = getNativeLearnerOption(ui);
  const activeLang = getLanguageByCode(state.activeLanguageCode);
  const currentLeague = getLeagueForWeeklyXp(state.weeklyXp);

  const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'learn', label: t(ui, 'navLearn'), icon: <Compass size={19} /> },
    { id: 'practice', label: t(ui, 'navPractice'), icon: <Mic size={19} /> },
    { id: 'ranking', label: t(ui, 'navRanking'), icon: <Trophy size={19} /> },
    { id: 'boutique', label: t(ui, 'navBoutique'), icon: <Store size={19} /> },
  ];

  return (
    <div className="bg-atelier-canvas flex min-h-screen w-full max-w-full flex-col overflow-x-hidden lg:flex-row">
      {/* Clean White Luxury Left Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[#E8E5D8] bg-white p-5 lg:flex">
        <div>
          <div className="mb-8 flex items-center gap-3 px-1">
            <AureliaCrestIcon size={38} />
            <div>
              <div className="font-luxury text-xl font-bold tracking-[0.22em] text-[#102B1E]">
                AURELIA
              </div>
              <div className="text-[10px] font-medium tracking-wider text-[#375D4B]">
                {t(ui, 'brandSubtitle')}
              </div>
            </div>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition ${
                    active
                      ? 'bg-[#102B1E] text-white shadow-md'
                      : 'text-[#375D4B] hover:bg-[#FAF9F5] hover:text-[#102B1E]'
                  }`}
                >
                  <span className={active ? 'text-[#D7C8A5]' : ''}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Mini Streak Card */}
          <button
            onClick={() => setStreakModalOpen(true)}
            className="mt-7 w-full rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-3.5 text-left transition hover:border-[#B1975C]"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <LuxuryFlameIcon
                  size={28}
                  lit={state.litToday}
                  className={state.litToday ? 'animate-flame' : 'opacity-65'}
                />
                <div>
                  <div className="text-xs font-bold text-[#102B1E]">
                    {state.currentStreak} {t(ui, 'streakDays')}
                  </div>
                  <div className="text-[10px] text-[#375D4B]">
                    {state.litToday ? t(ui, 'flameLit') : t(ui, 'flameUnlit')}
                  </div>
                </div>
              </div>
              <span className="text-[11px] font-bold text-[#B1975C]">
                {state.dailyXp}/{state.dailyGoal}
              </span>
            </div>
          </button>
        </div>

        {/* Bottom Member Card */}
        <div className="space-y-3 border-t border-[#E8E5D8] pt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#375D4B]">
              {ui === 'th' ? currentLeague.nameTh : currentLeague.nameEn}
            </span>
            <span className="font-bold text-[#B1975C]">{state.weeklyXp} XP</span>
          </div>

          <button
            onClick={() => setActiveTab('boutique')}
            className="flex w-full items-center gap-3 rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-2.5 text-left transition hover:border-[#B1975C]"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#102B1E] text-xs font-bold text-[#E8E5D8]">
              {state.user.initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-bold text-[#102B1E]">{state.user.name}</div>
              <div className="truncate text-[10px] text-[#375D4B]">
                {state.user.provider === 'google' ? 'Google Member' : 'Guest Mode'}
              </div>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Crisp White Top Bar */}
        <header className="sticky top-0 z-30 border-b border-[#E8E5D8] bg-white/95 px-3 py-2.5 backdrop-blur-md sm:px-6 sm:py-3">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-1.5 sm:gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <div className="shrink-0 lg:hidden">
                <AureliaCrestIcon size={28} />
              </div>
              <button
                onClick={() => setLanguageModalOpen(true)}
                className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#D7C8A5] bg-[#FAF9F5] px-2.5 py-1.5 text-xs font-bold text-[#102B1E] transition hover:border-[#102B1E] sm:gap-2 sm:px-3"
              >
                <CountryFlag countryCode={activeLang.countryCode} size="sm" label={activeLang.nameEn} />
                <span className="hidden sm:inline">
                  {ui === 'th' ? activeLang.nameTh : activeLang.nameEn}
                </span>
                <Globe2 size={13} className="text-[#375D4B]" />
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
              {/* Flame Streak */}
              <button
                onClick={() => setStreakModalOpen(true)}
                className={`flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] font-bold transition sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs ${
                  state.litToday
                    ? 'border-[#B1975C] bg-[#FAF5E8] text-[#102B1E]'
                    : 'border-[#E8E5D8] bg-[#FAF9F5] text-[#375D4B] hover:border-[#B1975C]'
                }`}
                title={t(ui, 'streakTitle')}
              >
                <LuxuryFlameIcon
                  size={15}
                  lit={state.litToday}
                  className={state.litToday ? 'animate-flame' : ''}
                />
                <span>{state.currentStreak}</span>
              </button>

              {/* Gems */}
              <button
                onClick={() => setActiveTab('boutique')}
                className="flex items-center gap-1 rounded-full border border-[#E8E5D8] bg-[#FAF9F5] px-2 py-1 text-[11px] font-bold text-[#102B1E] transition hover:border-[#375D4B] sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs"
              >
                <CrystalGemIcon size={14} />
                <span>{state.gems}</span>
              </button>

              {/* 10 Hearts Pill */}
              <button
                onClick={() => setActiveTab('boutique')}
                className="flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700 transition hover:border-rose-400 sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs"
              >
                <RubyHeartIcon size={14} lit={state.hearts > 0} />
                <span>
                  {state.hearts}/{state.maxHearts}
                </span>
              </button>

              {/* Native Learner Country Switcher (Popup Modal) */}
              <button
                type="button"
                onClick={() => setNativeModalOpen(true)}
                className="flex items-center gap-1 rounded-full border border-[#D7C8A5] bg-white px-2 py-1 text-[11px] font-bold text-[#102B1E] transition hover:border-[#102B1E] sm:gap-1.5 sm:px-2.5 sm:py-1.5"
                title={t(ui, 'selectNativeUi')}
                aria-label={t(ui, 'selectNativeUi')}
              >
                <CountryFlag countryCode={nativeProfile.countryCode} size="xs" />
                <span className="hidden md:inline">{nativeProfile.labelNative}</span>
                <ChevronDown size={11} className="text-[#375D4B]" />
              </button>
            </div>
          </div>
        </header>

        <main className="w-full min-w-0 flex-1 px-3.5 pt-4 sm:px-6 sm:pt-6 lg:px-8">
          {activeTab === 'learn' && <LearningPath />}
          {activeTab === 'practice' && <PracticeStudio />}
          {activeTab === 'ranking' && <RankingView />}
          {activeTab === 'boutique' && <BoutiqueView />}
        </main>
      </div>

      {/* Mobile White Bottom Navigation */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[#E8E5D8] bg-white/95 px-2 py-2 backdrop-blur-md lg:hidden">
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 rounded-xl px-3 py-1.5 text-[10px] font-bold transition ${
                active ? 'text-[#102B1E]' : 'text-[#8C9890]'
              }`}
            >
              <span className={active ? 'text-[#B1975C]' : ''}>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <LanguageSelectorModal />
      <NativeLanguageModal
        isOpen={isNativeModalOpen}
        onClose={() => setNativeModalOpen(false)}
      />
      <StreakModal />
      <LessonPlayer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
}

export default App;
