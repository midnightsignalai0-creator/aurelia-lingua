import React, { useState } from 'react';
import {
  CheckCircle2,
  LogOut,
  Sparkles,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../data/i18n';
import { NATIVE_LEARNER_OPTIONS } from '../data/worldLanguages';
import {
  CrystalGemIcon,
  FreezeShieldIcon,
  GoogleBrandIcon,
  LuxuryFlameIcon,
  RubyHeartIcon,
  SovereignCrownIcon,
} from './icons/LuxuryIcons';
import { CountryFlag } from './icons/CountryFlag';
import { GoogleSignInModal } from './GoogleSignInModal';
import { playCorrectChime } from '../utils/audio';

export const BoutiqueView: React.FC = () => {
  const {
    state,
    upgradeGuestToGoogle,
    logout,
    setUiLang,
    setDailyGoal,
    toggleSound,
    buyStreakFreeze,
    refillHearts,
    activateDoubleXp,
  } = useApp();

  const [googleOpen, setGoogleOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const ui = state.uiLang;
  const user = state.user;

  const totalRoundsCompleted = Object.values(state.progress).reduce(
    (sumLang, langMap) =>
      sumLang + Object.values(langMap).reduce((sumL, p) => sumL + p.completedRounds, 0),
    0
  );

  const isBoostActive = state.xpBoostUntil !== null && Date.now() < state.xpBoostUntil;

  const notify = (msg: string) => {
    playCorrectChime(state.soundEnabled);
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  return (
    <div className="mx-auto max-w-4xl pb-24">
      {toast && (
        <div className="fixed right-5 top-20 z-40 inline-flex items-center gap-1.5 rounded-2xl bg-[#102B1E] px-4 py-3 text-xs font-semibold text-[#E8E5D8] shadow-xl">
          <Sparkles size={14} className="text-[#D7C8A5]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Profile Header */}
      <div className="luxury-card mb-6 rounded-3xl p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#102B1E] text-xl font-bold text-[#E8E5D8] shadow-md">
              {user?.initials || 'AU'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-luxury text-2xl font-bold text-[#102B1E] sm:text-3xl">
                  {user?.name}
                </h1>
                {user?.provider === 'google' && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF5F1] px-2.5 py-0.5 text-[10px] font-bold text-[#102B1E]">
                    <CheckCircle2 size={11} className="text-[#375D4B]" />
                    Google
                  </span>
                )}
              </div>
              <div className="text-xs text-[#375D4B]">
                {user?.email ||
                  (ui === 'th' ? 'บัญชี Guest (บันทึกในเบราว์เซอร์นี้)' : 'Guest Session (Saved locally)')}
              </div>
            </div>
          </div>

          <button
            onClick={logout}
            className="porcelain-button inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-rose-700 hover:border-rose-300"
          >
            <LogOut size={15} />
            <span>{t(ui, 'signOut')}</span>
          </button>
        </div>

        {/* Upgrade Guest to Google Banner */}
        {user?.provider === 'guest' && (
          <div className="mt-5 flex flex-col justify-between gap-3 rounded-2xl border border-[#D7C8A5] bg-[#FAF9F5] p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E8E5D8] bg-white">
                <GoogleBrandIcon size={20} />
              </div>
              <div>
                <div className="text-sm font-bold text-[#102B1E]">
                  {t(ui, 'guestUpgradeTitle')}
                </div>
                <div className="text-xs text-[#375D4B]">{t(ui, 'guestUpgradeDesc')}</div>
              </div>
            </div>
            <button
              onClick={() => setGoogleOpen(true)}
              className="emerald-button inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold"
            >
              <span>{t(ui, 'linkGoogleNow')} (+100</span>
              <CrystalGemIcon size={13} />
              <span>)</span>
            </button>
          </div>
        )}

        {/* Stats */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-4">
            <div className="text-[11px] font-medium text-[#375D4B]">{t(ui, 'totalXpLabel')}</div>
            <div className="font-luxury mt-1 text-2xl font-bold text-[#102B1E]">{state.totalXp}</div>
          </div>
          <div className="rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-4">
            <div className="text-[11px] font-medium text-[#375D4B]">{t(ui, 'longestStreakLabel')}</div>
            <div className="font-luxury mt-1 flex items-center gap-1.5 text-2xl font-bold text-[#B1975C]">
              <LuxuryFlameIcon size={20} lit />
              {state.longestStreak}
            </div>
          </div>
          <div className="rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-4">
            <div className="text-[11px] font-medium text-[#375D4B]">{t(ui, 'lessonsMasteredLabel')}</div>
            <div className="font-luxury mt-1 flex items-center gap-1.5 text-2xl font-bold text-[#375D4B]">
              <SovereignCrownIcon size={20} />
              {totalRoundsCompleted}
            </div>
          </div>
          <div className="rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-4">
            <div className="text-[11px] font-medium text-[#375D4B]">{t(ui, 'languagesEnrolledLabel')}</div>
            <div className="font-luxury mt-1 text-2xl font-bold text-[#102B1E]">
              {state.enrolledLanguages.length}
            </div>
          </div>
        </div>
      </div>

      {/* Luxury Boutique */}
      <div className="mb-7">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-luxury text-2xl font-bold text-[#102B1E]">
            {ui === 'th' ? 'บูทีคอัญมณี & ไอเทมเติมไฟ' : 'Atelier Boutique'}
          </h2>
          <div className="flex items-center gap-1.5 rounded-full border border-[#D7C8A5] bg-white px-3.5 py-1.5 text-xs font-bold text-[#102B1E]">
            <CrystalGemIcon size={16} />
            <span>{state.gems}</span>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="luxury-card flex flex-col justify-between rounded-3xl p-5">
            <div>
              <FreezeShieldIcon size={36} className="mb-3" />
              <div className="text-sm font-bold text-[#102B1E]">
                {t(ui, 'streakFreeze')} ({state.streakFreezes}/3)
              </div>
              <p className="mt-1 text-xs text-[#375D4B]">{t(ui, 'streakFreezeDesc')}</p>
            </div>
            <button
              disabled={state.gems < 120 || state.streakFreezes >= 3}
              onClick={() => {
                if (buyStreakFreeze())
                  notify(ui === 'th' ? 'ได้รับเกราะรักษาไฟเพิ่มแล้ว!' : 'Streak Freeze acquired!');
              }}
              className="emerald-button mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold disabled:opacity-40"
            >
              <CrystalGemIcon size={14} />
              <span>{state.streakFreezes >= 3 ? t(ui, 'owned') : `120 · ${t(ui, 'buyItem')}`}</span>
            </button>
          </div>

          <div className="luxury-card flex flex-col justify-between rounded-3xl p-5">
            <div>
              <RubyHeartIcon size={36} lit className="mb-3" />
              <div className="text-sm font-bold text-[#102B1E]">{t(ui, 'heartsRefill')}</div>
              <p className="mt-1 text-xs text-[#375D4B]">{t(ui, 'heartsRefillDesc')}</p>
            </div>
            <button
              disabled={state.gems < 80 || state.hearts >= state.maxHearts}
              onClick={() => {
                if (refillHearts())
                  notify(ui === 'th' ? 'เติมหัวใจเต็ม 10 ดวงแล้ว!' : 'All 10 Hearts restored!');
              }}
              className="emerald-button mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold disabled:opacity-40"
            >
              <CrystalGemIcon size={14} />
              <span>
                {state.hearts >= state.maxHearts ? t(ui, 'heartsFull') : `80 · ${t(ui, 'buyItem')}`}
              </span>
            </button>
          </div>

          <div className="luxury-card flex flex-col justify-between rounded-3xl p-5">
            <div>
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#FAF5E8] text-[#B1975C]">
                <Zap size={22} />
              </div>
              <div className="text-sm font-bold text-[#102B1E]">{t(ui, 'doubleXpTitle')}</div>
              <p className="mt-1 text-xs text-[#375D4B]">{t(ui, 'doubleXpDesc')}</p>
            </div>
            <button
              disabled={state.gems < 150 || isBoostActive}
              onClick={() => {
                if (activateDoubleXp())
                  notify(ui === 'th' ? 'เปิดใช้น้ำอมฤต XP x2 แล้ว!' : '2x XP Elixir active!');
              }}
              className="gold-button mt-5 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold disabled:opacity-40"
            >
              <Sparkles size={14} />
              <span>{isBoostActive ? t(ui, 'activeNow') : `150 · ${t(ui, 'buyItem')}`}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Multi-Country Learner Preferences */}
      <div className="luxury-card rounded-3xl p-6">
        <h3 className="font-luxury mb-4 text-xl font-bold text-[#102B1E]">
          {ui === 'th' ? 'ตั้งค่าภาษาผู้เรียนและเป้าหมายรายวัน' : 'Learner Country & Preferences'}
        </h3>

        <div className="space-y-6">
          <div>
            <div className="mb-2.5 text-xs font-bold text-[#375D4B]">{t(ui, 'selectNativeUi')}</div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {NATIVE_LEARNER_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  onClick={() => setUiLang(opt.code)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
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

          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <span className="text-xs font-bold text-[#375D4B]">{t(ui, 'dailyGoalSetting')}</span>
            <div className="flex gap-2">
              {[
                { xp: 30, label: t(ui, 'casual') },
                { xp: 50, label: t(ui, 'regular') },
                { xp: 100, label: t(ui, 'intensive') },
              ].map((opt) => (
                <button
                  key={opt.xp}
                  onClick={() => setDailyGoal(opt.xp)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    state.dailyGoal === opt.xp ? 'emerald-button' : 'porcelain-button'
                  }`}
                >
                  {opt.label} ({opt.xp} XP)
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#375D4B]">{t(ui, 'soundEffects')}</span>
            <button
              onClick={toggleSound}
              className="porcelain-button inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold"
            >
              {state.soundEnabled ? (
                <>
                  <Volume2 size={15} className="text-[#375D4B]" />
                  <span>{ui === 'th' ? 'เปิดเสียง' : 'On'}</span>
                </>
              ) : (
                <>
                  <VolumeX size={15} className="text-slate-400" />
                  <span>{ui === 'th' ? 'ปิดเสียง' : 'Muted'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <GoogleSignInModal
        isOpen={googleOpen}
        onClose={() => setGoogleOpen(false)}
        uiLang={ui}
        onSelectAccount={(profile) => {
          upgradeGuestToGoogle(profile);
          notify(
            ui === 'th'
              ? 'เชื่อมต่อบัญชี Google สำเร็จ! รับโบนัส +100 อัญมณี'
              : 'Google Account linked! +100 Bonus Gems awarded'
          );
        }}
      />
    </div>
  );
};
