import type { LeaderboardCompetitor, LeagueTier } from '../types';

export const LUXURY_LEAGUES: LeagueTier[] = [
  {
    id: 'obsidian',
    index: 0,
    nameEn: 'Emerald Novice',
    nameTh: 'ลีกมรกตเริ่มต้น',
    minWeeklyXp: 0,
    color: '#375D4B',
    glow: 'rgba(55, 93, 75, 0.25)',
    badgeGradient: 'from-[#375D4B] to-[#102B1E]',
  },
  {
    id: 'bronze',
    index: 1,
    nameEn: 'Bronze Atelier',
    nameTh: 'ลีกบรอนซ์อาเตอลิเยร์',
    minWeeklyXp: 120,
    color: '#A97142',
    glow: 'rgba(169, 113, 66, 0.28)',
    badgeGradient: 'from-[#B88356] to-[#6E4423]',
  },
  {
    id: 'silver',
    index: 2,
    nameEn: 'Sterling Silver',
    nameTh: 'ลีกสเตอร์ลิงซิลเวอร์',
    minWeeklyXp: 280,
    color: '#64748B',
    glow: 'rgba(100, 116, 139, 0.25)',
    badgeGradient: 'from-[#94A3B8] to-[#475569]',
  },
  {
    id: 'gold',
    index: 3,
    nameEn: 'Heritage Gold',
    nameTh: 'ลีกเฮอริเทจโกลด์',
    minWeeklyXp: 480,
    color: '#B1975C',
    glow: 'rgba(177, 151, 92, 0.35)',
    badgeGradient: 'from-[#D7C8A5] via-[#B1975C] to-[#7B6433]',
  },
  {
    id: 'sapphire',
    index: 4,
    nameEn: 'Royal Sapphire',
    nameTh: 'ลีกรอยัลแซฟไฟร์',
    minWeeklyXp: 750,
    color: '#2563EB',
    glow: 'rgba(37, 99, 235, 0.28)',
    badgeGradient: 'from-[#3B82F6] to-[#1E3A8A]',
  },
  {
    id: 'emerald',
    index: 5,
    nameEn: 'Imperial Emerald',
    nameTh: 'ลีกอิมพีเรียลเอเมอรัลด์',
    minWeeklyXp: 1100,
    color: '#102B1E',
    glow: 'rgba(16, 43, 30, 0.35)',
    badgeGradient: 'from-[#375D4B] to-[#102B1E]',
  },
  {
    id: 'amethyst',
    index: 6,
    nameEn: 'Velvet Amethyst',
    nameTh: 'ลีกเวลเวตแอเมทิสต์',
    minWeeklyXp: 1600,
    color: '#7C3AED',
    glow: 'rgba(124, 58, 237, 0.3)',
    badgeGradient: 'from-[#8B5CF6] to-[#4C1D95]',
  },
  {
    id: 'diamond',
    index: 7,
    nameEn: 'Sovereign Diamond',
    nameTh: 'ลีกซอฟเวอรีนไดมอนด์',
    minWeeklyXp: 2300,
    color: '#0284C7',
    glow: 'rgba(2, 132, 199, 0.35)',
    badgeGradient: 'from-[#38BDF8] via-[#0284C7] to-[#102B1E]',
  },
];

export function getLeagueForWeeklyXp(weeklyXp: number): LeagueTier {
  let active = LUXURY_LEAGUES[0];
  for (const league of LUXURY_LEAGUES) {
    if (weeklyXp >= league.minWeeklyXp) {
      active = league;
    }
  }
  return active;
}

const BASE_COMPETITORS: Omit<LeaderboardCompetitor, 'weeklyXp'>[] = [
  { id: 'c1', name: 'Nalinrat K.', initials: 'NK', countryCode: 'th', studyingCountryCode: 'jp', streak: 42 },
  { id: 'c2', name: 'Min-Jun Park', initials: 'MP', countryCode: 'kr', studyingCountryCode: 'th', streak: 31 },
  { id: 'c3', name: 'Haruka Sato', initials: 'HS', countryCode: 'jp', studyingCountryCode: 'fr', streak: 28 },
  { id: 'c4', name: 'Pimchanok P.', initials: 'PP', countryCode: 'th', studyingCountryCode: 'gb', streak: 19 },
  { id: 'c5', name: 'Elena Rossi', initials: 'ER', countryCode: 'it', studyingCountryCode: 'kr', streak: 24 },
  { id: 'c6', name: 'Sebastien V.', initials: 'SV', countryCode: 'fr', studyingCountryCode: 'jp', streak: 15 },
  { id: 'c7', name: 'Chanon T.', initials: 'CT', countryCode: 'th', studyingCountryCode: 'de', streak: 12 },
  { id: 'c8', name: 'Sophia Laurent', initials: 'SL', countryCode: 'ch', studyingCountryCode: 'cn', streak: 17 },
  { id: 'c9', name: 'Mateo Morales', initials: 'MM', countryCode: 'es', studyingCountryCode: 'jp', streak: 9 },
  { id: 'c10', name: 'Arisa Wong', initials: 'AW', countryCode: 'sg', studyingCountryCode: 'it', streak: 11 },
  { id: 'c11', name: 'Liam Mercer', initials: 'LM', countryCode: 'gb', studyingCountryCode: 'th', streak: 6 },
  { id: 'c12', name: 'Ji-Yoon Seo', initials: 'JS', countryCode: 'kr', studyingCountryCode: 'fr', streak: 5 },
];

export function buildLeaderboard(
  currentUser: {
    name: string;
    initials: string;
    weeklyXp: number;
    streak: number;
    countryCode: string;
    studyingCountryCode: string;
  },
  league: LeagueTier
): LeaderboardCompetitor[] {
  const base = Math.max(40, league.minWeeklyXp);
  const offsets = [260, 215, 180, 145, 120, 95, 72, 55, 38, 22, 12, 5];

  const competitors: LeaderboardCompetitor[] = BASE_COMPETITORS.map((c, idx) => ({
    ...c,
    weeklyXp: base + offsets[idx],
  }));

  competitors.push({
    id: 'current-user',
    name: currentUser.name,
    initials: currentUser.initials,
    countryCode: currentUser.countryCode,
    studyingCountryCode: currentUser.studyingCountryCode,
    weeklyXp: currentUser.weeklyXp,
    streak: currentUser.streak,
    isCurrentUser: true,
  });

  return competitors.sort((a, b) => b.weeklyXp - a.weeklyXp);
}
