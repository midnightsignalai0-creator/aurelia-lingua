import React, { useMemo } from 'react';
import { ArrowDownRight, ArrowUpRight, Clock, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../data/i18n';
import {
  buildLeaderboard,
  getLeagueForWeeklyXp,
  LUXURY_LEAGUES,
} from '../data/leagues';
import { getLanguageByCode, getNativeLearnerOption } from '../data/worldLanguages';
import {
  LuxuryFlameIcon,
  SovereignCrownIcon,
  TrophyChaliceIcon,
} from './icons/LuxuryIcons';
import { CountryFlag } from './icons/CountryFlag';

export const RankingView: React.FC = () => {
  const { state } = useApp();
  const ui = state.uiLang;
  const nativeProfile = getNativeLearnerOption(ui);
  const activeLang = getLanguageByCode(state.activeLanguageCode);

  const currentLeague = useMemo(
    () => getLeagueForWeeklyXp(state.weeklyXp),
    [state.weeklyXp]
  );

  const standings = useMemo(
    () =>
      buildLeaderboard(
        {
          name: state.user?.name || (ui === 'th' ? 'คุณ' : 'You'),
          initials: state.user?.initials || 'AU',
          weeklyXp: state.weeklyXp,
          streak: state.currentStreak,
          countryCode: nativeProfile.countryCode,
          studyingCountryCode: activeLang.countryCode,
        },
        currentLeague
      ),
    [
      state.user,
      state.weeklyXp,
      state.currentStreak,
      nativeProfile.countryCode,
      activeLang.countryCode,
      currentLeague,
      ui,
    ]
  );

  const userRank = standings.findIndex((s) => s.isCurrentUser) + 1;
  const topThree = standings.slice(0, 3);

  return (
    <div className="mx-auto max-w-4xl pb-24">
      {/* League Header */}
      <div className="luxury-card-emerald mb-7 overflow-hidden rounded-3xl p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#B1975C]/50 bg-white/10">
              <TrophyChaliceIcon size={36} />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#D7C8A5]">
                <Clock size={13} />
                <span>{ui === 'th' ? 'ซีซันสัปดาห์นี้ · เหลือ 3 วัน' : 'Weekly Season · 3 Days Left'}</span>
              </div>
              <h1 className="font-luxury mt-1 text-3xl font-bold text-white">
                {ui === 'th' ? currentLeague.nameTh : currentLeague.nameEn}
              </h1>
              <p className="text-xs text-[#E8E5D8]/80">{t(ui, 'rankingSubtitle')}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-center">
              <div className="text-[10px] uppercase tracking-wider text-[#D7C8A5]">
                {t(ui, 'yourRank')}
              </div>
              <div className="font-luxury text-2xl font-bold text-white">#{userRank}</div>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-center">
              <div className="text-[10px] uppercase tracking-wider text-[#D7C8A5]">
                {t(ui, 'weeklyXp')}
              </div>
              <div className="font-luxury text-2xl font-bold text-[#F5D996]">
                {state.weeklyXp} XP
              </div>
            </div>
          </div>
        </div>

        {/* 8 Luxury League Tiers Wrapping Cleanly */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          {LUXURY_LEAGUES.map((tier) => {
            const isCurrent = tier.id === currentLeague.id;
            const unlocked = tier.index <= currentLeague.index;
            return (
              <div
                key={tier.id}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs transition ${
                  isCurrent
                    ? 'border-[#B1975C] bg-white text-[#102B1E] font-bold'
                    : unlocked
                      ? 'border-white/25 bg-white/10 text-[#E8E5D8]'
                      : 'border-white/10 bg-black/15 text-white/50'
                }`}
              >
                <Shield size={13} style={{ color: isCurrent ? '#B1975C' : unlocked ? '#D7C8A5' : '#94A3B8' }} />
                <span>
                  {ui === 'th' ? tier.nameTh.replace('ลีก', '') : tier.nameEn.split(' ')[0]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top 3 Editorial Podium */}
      <div className="mb-7 grid grid-cols-3 items-end gap-3 sm:gap-5">
        {[topThree[1], topThree[0], topThree[2]].map((entry, idx) => {
          if (!entry) return null;
          const rank = idx === 1 ? 1 : idx === 0 ? 2 : 3;
          const isFirst = rank === 1;
          return (
            <div
              key={entry.id}
              className={`flex flex-col items-center rounded-3xl p-4 text-center sm:p-5 ${
                isFirst
                  ? 'luxury-card-ivory border-2 border-[#B1975C] pb-7'
                  : 'luxury-card pb-5'
              }`}
            >
              {isFirst && <SovereignCrownIcon size={30} className="mb-1" />}
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-full text-sm font-bold sm:h-14 sm:w-14 ${
                  isFirst
                    ? 'bg-[#102B1E] text-[#E8E5D8]'
                    : rank === 2
                      ? 'bg-[#375D4B] text-white'
                      : 'bg-[#D7C8A5] text-[#102B1E]'
                }`}
              >
                {entry.initials}
              </div>
              <div className="mt-2.5 max-w-full truncate text-xs font-bold text-[#102B1E] sm:text-sm">
                {entry.name}
              </div>
              <div className="mt-1 flex items-center justify-center gap-1.5 text-[11px] text-[#375D4B]">
                <CountryFlag countryCode={entry.countryCode} size="xs" />
                <span>→</span>
                <CountryFlag countryCode={entry.studyingCountryCode} size="xs" />
              </div>
              <div className="font-luxury mt-2 text-lg font-bold text-[#B1975C] sm:text-xl">
                {entry.weeklyXp} XP
              </div>
              <div className="mt-1 rounded-full bg-[#E8E5D8] px-2.5 py-0.5 text-[10px] font-bold text-[#102B1E]">
                #{rank}
              </div>
            </div>
          );
        })}
      </div>

      {/* Standings List */}
      <div className="luxury-card overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b border-[#E8E5D8] bg-[#EEF5F1] px-5 py-2.5 text-[11px] font-bold text-[#102B1E]">
          <span className="flex items-center gap-1.5">
            <ArrowUpRight size={14} className="text-[#375D4B]" />
            {t(ui, 'promotionZone')}
          </span>
          <span>XP</span>
        </div>

        <div className="divide-y divide-[#E8E5D8]">
          {standings.map((row, idx) => {
            const rank = idx + 1;
            const isPromotion = rank <= 5;
            const isDemotion = rank >= standings.length - 2;

            return (
              <React.Fragment key={row.id}>
                {rank === standings.length - 2 && (
                  <div className="flex items-center gap-1.5 bg-rose-50 px-5 py-2 text-[11px] font-bold text-rose-700">
                    <ArrowDownRight size={14} />
                    <span>{t(ui, 'demotionZone')}</span>
                  </div>
                )}

                <div
                  className={`flex items-center justify-between px-5 py-3.5 transition ${
                    row.isCurrentUser ? 'bg-[#FAF5E8]' : 'hover:bg-[#FAF9F5]'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-7 text-center text-sm font-bold ${
                        rank <= 3
                          ? 'text-[#B1975C]'
                          : isPromotion
                            ? 'text-[#375D4B]'
                            : isDemotion
                              ? 'text-rose-600'
                              : 'text-[#8C9890]'
                      }`}
                    >
                      {rank}
                    </div>

                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold ${
                        row.isCurrentUser
                          ? 'bg-[#102B1E] text-[#E8E5D8]'
                          : 'border border-[#E8E5D8] bg-[#FAF9F5] text-[#102B1E]'
                      }`}
                    >
                      {row.initials}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#102B1E]">{row.name}</span>
                        {row.isCurrentUser && (
                          <span className="rounded-full bg-[#102B1E] px-2 py-0.5 text-[10px] font-bold text-white">
                            {t(ui, 'youLabel')}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[#375D4B]">
                        <CountryFlag countryCode={row.countryCode} size="xs" />
                        <span>→</span>
                        <CountryFlag countryCode={row.studyingCountryCode} size="xs" />
                        <span className="ml-1 inline-flex items-center gap-0.5 font-semibold text-amber-600">
                          <LuxuryFlameIcon size={12} lit />
                          {row.streak}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="font-luxury text-lg font-bold text-[#102B1E]">
                    {row.weeklyXp} <span className="text-xs font-normal text-[#375D4B]">XP</span>
                  </div>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
};
