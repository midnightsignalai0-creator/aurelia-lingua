import React from 'react';

interface IconProps {
  className?: string;
  size?: number;
  lit?: boolean;
}

/**
 * Aurelia Brand Crest — Forest Emerald (#102B1E) & Heritage Gold (#B1975C) Octagonal Medallion
 */
export const AureliaCrestIcon: React.FC<IconProps> = ({ className = '', size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
    <defs>
      <linearGradient id="auHeritageGold" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#EFE5C9" />
        <stop offset="50%" stopColor="#B1975C" />
        <stop offset="100%" stopColor="#7C6534" />
      </linearGradient>
      <linearGradient id="auForest" x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2A4D3C" />
        <stop offset="100%" stopColor="#102B1E" />
      </linearGradient>
    </defs>
    <polygon
      points="32,3 53,11 61,32 53,53 32,61 11,53 3,32 11,11"
      fill="url(#auForest)"
      stroke="url(#auHeritageGold)"
      strokeWidth="2.4"
    />
    <polygon
      points="32,9 48,16 55,32 48,48 32,55 16,48 9,32 16,16"
      fill="none"
      stroke="#D7C8A5"
      strokeOpacity="0.45"
      strokeWidth="1"
    />
    <path
      d="M32 15L42.5 44H37.2L34.7 36.8H29.3L26.8 44H21.5L32 15ZM33.5 32.5L32 27.6L30.5 32.5H33.5Z"
      fill="url(#auHeritageGold)"
    />
    <circle cx="32" cy="12" r="2" fill="#EFE5C9" />
  </svg>
);

/**
 * Luxury Flame — Daily Streak ("เติมไฟ")
 */
export const LuxuryFlameIcon: React.FC<IconProps> = ({ className = '', size = 28, lit = true }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <defs>
      <linearGradient id="flameOuter" x1="24" y1="4" x2="24" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor={lit ? '#F5C451' : '#CBD5E1'} />
        <stop offset="48%" stopColor={lit ? '#EA7A2A' : '#94A3B8'} />
        <stop offset="100%" stopColor={lit ? '#C2410C' : '#64748B'} />
      </linearGradient>
      <linearGradient id="flameCore" x1="24" y1="18" x2="24" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor={lit ? '#FFFBEB' : '#E2E8F0'} />
        <stop offset="100%" stopColor={lit ? '#FBBF24' : '#94A3B8'} />
      </linearGradient>
    </defs>
    <path
      d="M25.8 4.2C25.8 4.2 35.5 11.4 36.8 21.8C37.2 24.8 36.6 27.6 35.5 29.8C37.3 28.4 38.6 26.2 39 23.8C41.8 27.8 41.2 35.4 36.5 39.8C33.3 42.8 28.9 44.2 24.2 44.2C16.2 44.2 9.8 38.2 9.8 30.2C9.8 22.8 14.8 17.8 18.8 13.6C21.8 10.4 24.5 7.4 25.8 4.2Z"
      fill="url(#flameOuter)"
      stroke={lit ? '#B45309' : '#94A3B8'}
      strokeOpacity="0.4"
      strokeWidth="1.2"
    />
    <path
      d="M24.6 19.5C24.6 19.5 30.2 24.1 30.6 30.4C30.9 35.2 27.8 39.4 23.8 39.4C19.8 39.4 17 36.1 17 31.8C17 27.6 21.4 23.8 24.6 19.5Z"
      fill="url(#flameCore)"
    />
  </svg>
);

/**
 * Heritage Gold Crown — Mastery & Top Rank
 */
export const SovereignCrownIcon: React.FC<IconProps> = ({ className = '', size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <defs>
      <linearGradient id="crownHeritage" x1="6" y1="10" x2="42" y2="38" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#E6D8B4" />
        <stop offset="50%" stopColor="#B1975C" />
        <stop offset="100%" stopColor="#7C6432" />
      </linearGradient>
    </defs>
    <path
      d="M7 33L4.5 16L15.5 23.5L24 10L32.5 23.5L43.5 16L41 33H7Z"
      fill="url(#crownHeritage)"
      stroke="#7C6432"
      strokeOpacity="0.45"
      strokeWidth="1.1"
      strokeLinejoin="round"
    />
    <rect x="8" y="35.5" width="32" height="4.5" rx="2.2" fill="url(#crownHeritage)" />
    <circle cx="24" cy="9" r="2.2" fill="#B1975C" />
    <polygon points="24,20 27,25 24,29 21,25" fill="#102B1E" />
  </svg>
);

/**
 * Faceted Crystal Gem
 */
export const CrystalGemIcon: React.FC<IconProps> = ({ className = '', size = 24 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <defs>
      <linearGradient id="gemEmerald" x1="10" y1="6" x2="38" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6EE7B7" />
        <stop offset="48%" stopColor="#375D4B" />
        <stop offset="100%" stopColor="#102B1E" />
      </linearGradient>
    </defs>
    <polygon points="24,4 40,16 33,43 15,43 8,16" fill="url(#gemEmerald)" stroke="#102B1E" strokeOpacity="0.25" strokeWidth="1.2" />
    <polygon points="24,4 31,16 24,43 17,16" fill="#FFFFFF" fillOpacity="0.24" />
    <line x1="8" y1="16" x2="40" y2="16" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="1.1" />
  </svg>
);

/**
 * Ruby Heart — 10-Heart System
 */
export const RubyHeartIcon: React.FC<IconProps> = ({ className = '', size = 24, lit = true }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <defs>
      <linearGradient id="rubyHeart" x1="10" y1="8" x2="38" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor={lit ? '#FB7185' : '#CBD5E1'} />
        <stop offset="50%" stopColor={lit ? '#E11D48' : '#94A3B8'} />
        <stop offset="100%" stopColor={lit ? '#9F1239' : '#64748B'} />
      </linearGradient>
    </defs>
    <path
      d="M24 41.5C24 41.5 7 31 7 18.2C7 11.8 11.9 7.5 17.5 7.5C20.9 7.5 23.1 9.4 24 11.4C24.9 9.4 27.1 7.5 30.5 7.5C36.1 7.5 41 11.8 41 18.2C41 31 24 41.5 24 41.5Z"
      fill="url(#rubyHeart)"
    />
    {lit && (
      <path d="M14 14.5C15.5 12.2 18 11.5 19.8 12.2" stroke="#FFF1F2" strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.75" />
    )}
  </svg>
);

export const GildedMicIcon: React.FC<IconProps> = ({ className = '', size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <rect x="17" y="6" width="14" height="22" rx="7" fill="#102B1E" stroke="#B1975C" strokeWidth="1.6" />
    <line x1="20" y1="13" x2="28" y2="13" stroke="#D7C8A5" strokeWidth="1.6" strokeLinecap="round" />
    <line x1="20" y1="18" x2="28" y2="18" stroke="#D7C8A5" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M11 21V23C11 30.2 16.8 36 24 36C31.2 36 37 30.2 37 23V21" stroke="#B1975C" strokeWidth="2.6" strokeLinecap="round" />
    <line x1="24" y1="36" x2="24" y2="42" stroke="#B1975C" strokeWidth="2.6" strokeLinecap="round" />
    <line x1="17" y1="42" x2="31" y2="42" stroke="#B1975C" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

export const AcousticWaveIcon: React.FC<IconProps> = ({ className = '', size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <path d="M8 20H15L24 11V37L15 28H8V20Z" fill="#102B1E" stroke="#B1975C" strokeWidth="1.4" strokeLinejoin="round" />
    <path d="M30 17.5C32.6 19.6 34 21.8 34 24C34 26.2 32.6 28.4 30 30.5" stroke="#B1975C" strokeWidth="2.6" strokeLinecap="round" />
    <path d="M35.5 13C39.2 16.2 41 19.8 41 24C41 28.2 39.2 31.8 35.5 35" stroke="#375D4B" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

export const TrophyChaliceIcon: React.FC<IconProps> = ({ className = '', size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <defs>
      <linearGradient id="trophyHeritage" x1="10" y1="6" x2="38" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#EFE5C9" />
        <stop offset="50%" stopColor="#B1975C" />
        <stop offset="100%" stopColor="#7C6330" />
      </linearGradient>
    </defs>
    <path d="M14 8H34V18C34 24.6 29.5 29.5 24 29.5C18.5 29.5 14 24.6 14 18V8Z" fill="url(#trophyHeritage)" />
    <path d="M14 11H8C8 17.5 10.5 21 14.5 21.5" stroke="#B1975C" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M34 11H40C40 17.5 37.5 21 33.5 21.5" stroke="#B1975C" strokeWidth="2.4" strokeLinecap="round" />
    <rect x="21.5" y="29" width="5" height="8" fill="url(#trophyHeritage)" />
    <rect x="14" y="37" width="20" height="4.5" rx="2.2" fill="url(#trophyHeritage)" />
  </svg>
);

export const FreezeShieldIcon: React.FC<IconProps> = ({ className = '', size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className}>
    <path
      d="M24 5L40 11.5V23.5C40 33.5 33 40.5 24 44C15 40.5 8 33.5 8 23.5V11.5L24 5Z"
      fill="#375D4B"
      stroke="#B1975C"
      strokeWidth="1.6"
    />
    <path d="M24 14V34M16 20L32 28M32 20L16 28" stroke="#E8E5D8" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

export const GoogleBrandIcon: React.FC<{ size?: number; className?: string }> = ({
  size = 20,
  className = '',
}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className}>
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
    />
  </svg>
);
