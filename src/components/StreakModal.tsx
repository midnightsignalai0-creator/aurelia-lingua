import React from 'react';
import { Award, CheckCircle2, Flame, Sparkles, Target, X } from 'lucide-react';
import { STREAK_MILESTONES, useApp } from '../context/AppContext';
import { t } from '../data/i18n';
import { CrystalGemIcon, FreezeShieldIcon, LuxuryFlameIcon } from './icons/LuxuryIcons';
import { playCorrectChime, playFlameIgniteSound } from '../utils/audio';

const DAYS_TH = ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'];
const DAYS_EN = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export const StreakModal: React.FC = () => {
  const {
    state,
    isStreakModalOpen,
    setStreakModalOpen,
    buyStreakFreeze,
    claimStreakMilestone,
    igniteDemoFlame,
  } = useApp();

  if (!isStreakModalOpen) return null;

  const ui = state.uiLang;
  const days = ui === 'th' ? DAYS_TH : DAYS_EN;
  const goalPct = Math.min(100, Math.round((state.dailyXp / state.dailyGoal) * 100));
  const targetDays = state.streakTargetDays || 30;
  const targetPct = Math.min(100, Math.round((state.currentStreak / targetDays) * 100));

  const handleQuickIgnite = () => {
    playFlameIgniteSound(state.soundEnabled);
    igniteDemoFlame();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#102B1E]/45 p-4 backdrop-blur-sm">
      <div className="luxury-card relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6 sm:p-7">
        <button
          onClick={() => setStreakModalOpen(false)}
          className="absolute right-5 top-5 rounded-full border border-[#E8E5D8] bg-[#FAF9F5] p-1.5 text-[#375D4B] transition hover:border-[#102B1E]"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        {/* Flame Centerpiece */}
        <div className="flex flex-col items-center text-center">
          <div
            className={`mb-3 flex h-22 w-22 items-center justify-center rounded-full border-2 ${
              state.litToday
                ? 'border-[#B1975C] bg-[#FAF5E8] shadow-[0_12px_30px_rgba(177,151,92,0.22)]'
                : 'border-[#E8E5D8] bg-[#FAF9F5]'
            }`}
          >
            <LuxuryFlameIcon
              size={52}
              lit={state.litToday}
              className={state.litToday ? 'animate-flame' : 'opacity-65'}
            />
          </div>

          <div className="font-luxury text-5xl font-bold text-[#102B1E]">
            {state.currentStreak}{' '}
            <span className="text-xl font-semibold text-[#B1975C]">/ {targetDays}</span>
          </div>
          <div className="text-xs font-bold uppercase tracking-[0.18em] text-[#375D4B]">
            {ui === 'th' ? `เป้าหมายเติมไฟ ${targetDays} วัน` : `${targetDays}-Day Flame Target`}
          </div>

          <div
            className={`mt-2.5 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-semibold ${
              state.litToday
                ? 'bg-[#102B1E] text-[#E8E5D8]'
                : 'border border-[#E8E5D8] bg-[#FAF9F5] text-[#375D4B]'
            }`}
          >
            <Flame size={13} className={state.litToday ? 'text-[#F5C451]' : 'text-[#94A3B8]'} />
            <span>{state.litToday ? t(ui, 'flameLit') : t(ui, 'flameUnlit')}</span>
          </div>
        </div>

        {/* 30-Day Target Progress + Claimable Milestone Rewards */}
        <div className="mt-5 rounded-2xl border border-[#D7C8A5] bg-[#FAF9F5] p-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-[#102B1E]">
              <Target size={14} className="text-[#B1975C]" />
              {ui === 'th' ? `ความคืบหน้าสู่เป้าหมาย ${targetDays} วัน` : `Progress to ${targetDays}-Day Reward`}
            </span>
            <span className="font-bold text-[#B1975C]">{targetPct}%</span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-[#E8E5D8]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#102B1E] via-[#375D4B] to-[#B1975C] transition-all duration-500"
              style={{ width: `${Math.max(4, targetPct)}%` }}
            />
          </div>

          {/* Milestone Reward Chests */}
          <div className="mt-4 space-y-2">
            {STREAK_MILESTONES.slice(0, 4).map((m) => {
              const reached = state.longestStreak >= m.days;
              const claimed = Boolean(state.claimedStreakMilestones[m.days]);
              const isPrimaryGoal = m.days === 30;
              return (
                <div
                  key={m.days}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2.5 ${
                    isPrimaryGoal
                      ? 'border-[#B1975C] bg-[#FFFDF7]'
                      : 'border-[#E8E5D8] bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold ${
                        reached
                          ? 'bg-[#102B1E] text-[#E8E5D8]'
                          : 'bg-[#FAF9F5] text-[#375D4B]'
                      }`}
                    >
                      {m.days}d
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-[#102B1E]">
                        <span>{ui === 'th' ? m.titleTh : m.titleEn}</span>
                        {isPrimaryGoal && (
                          <span className="rounded-full bg-[#B1975C] px-1.5 py-0.5 text-[9px] font-bold text-white">
                            TARGET
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-[#375D4B]">
                        <span className="inline-flex items-center gap-0.5 font-semibold">
                          <CrystalGemIcon size={12} /> +{m.gemsReward}
                        </span>
                        {m.freezesReward > 0 && (
                          <span>
                            + {m.freezesReward}{' '}
                            {ui === 'th' ? 'เกราะรักษาไฟ' : 'Freeze'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {claimed ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#375D4B]">
                      <CheckCircle2 size={14} /> {t(ui, 'chestClaimed')}
                    </span>
                  ) : reached ? (
                    <button
                      onClick={() => {
                        if (claimStreakMilestone(m.days)) {
                          playCorrectChime(state.soundEnabled);
                        }
                      }}
                      className="gold-button rounded-lg px-3 py-1.5 text-[11px] font-bold"
                    >
                      {ui === 'th' ? 'รับรางวัล' : 'Claim'}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8C9890]">
                      <Award size={13} />
                      {Math.max(0, m.days - state.currentStreak)}d
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 7-Day Flame Calendar */}
        <div className="mt-4 rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] p-4">
          <div className="mb-2.5 flex items-center justify-between text-xs">
            <span className="font-bold text-[#102B1E]">{t(ui, 'weeklyFlame')}</span>
            <span className="font-bold text-[#B1975C]">
              {state.dailyXp}/{state.dailyGoal} XP ({goalPct}%)
            </span>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {days.map((label, idx) => {
              const isLit = state.weekFlameHistory[idx];
              return (
                <div key={idx} className="flex flex-col items-center gap-1">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                      isLit ? 'border-[#B1975C] bg-[#FFF8E8]' : 'border-[#E8E5D8] bg-white'
                    }`}
                  >
                    <LuxuryFlameIcon size={19} lit={isLit} />
                  </div>
                  <span className="text-[10px] font-semibold text-[#375D4B]">{label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Streak Freeze & Quick Refill */}
        <div className="mt-4 space-y-2.5">
          <div className="flex items-center justify-between rounded-2xl border border-[#E8E5D8] bg-white p-3.5">
            <div className="flex items-center gap-3">
              <FreezeShieldIcon size={28} />
              <div>
                <div className="text-xs font-bold text-[#102B1E]">
                  {t(ui, 'streakFreeze')} ({state.streakFreezes}/5)
                </div>
                <div className="text-[11px] text-[#375D4B]">{t(ui, 'streakFreezeDesc')}</div>
              </div>
            </div>
            <button
              onClick={() => buyStreakFreeze()}
              disabled={state.gems < 120 || state.streakFreezes >= 5}
              className="emerald-button flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold disabled:opacity-40"
            >
              <CrystalGemIcon size={13} />
              <span>120</span>
            </button>
          </div>

          {!state.litToday && (
            <button
              onClick={handleQuickIgnite}
              disabled={state.gems < 100}
              className="porcelain-button flex w-full items-center justify-between rounded-2xl px-4 py-3 text-xs font-semibold disabled:opacity-45"
            >
              <span className="flex items-center gap-2 text-[#102B1E]">
                <Sparkles size={15} className="text-[#B1975C]" />
                {ui === 'th' ? 'เติมไฟด่วนด้วยอัญมณี (หรือเรียน 1 บทฟรี)' : 'Instant Flame Refill (or finish 1 lesson free)'}
              </span>
              <span className="flex items-center gap-1 font-bold text-[#375D4B]">
                <CrystalGemIcon size={14} /> 100
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
