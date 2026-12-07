import React, { useState } from 'react';
import { Globe2, Sparkles, UserRound, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../data/i18n';
import { NATIVE_LEARNER_OPTIONS, WORLD_LANGUAGES } from '../data/worldLanguages';
import {
  AcousticWaveIcon,
  AureliaCrestIcon,
  GildedMicIcon,
  GoogleBrandIcon,
  LuxuryFlameIcon,
  TrophyChaliceIcon,
} from './icons/LuxuryIcons';
import { CountryFlag } from './icons/CountryFlag';
import { GoogleSignInModal } from './GoogleSignInModal';

const FEATURED_START_CODES = ['ja', 'en', 'ko', 'th', 'fr', 'zh', 'es', 'de'];

export const AuthScreen: React.FC = () => {
  const { state, setUiLang, loginAsGuest, loginWithGoogle } = useApp();
  const [selectedLang, setSelectedLang] = useState(state.activeLanguageCode || 'ja');
  const [googleOpen, setGoogleOpen] = useState(false);

  const ui = state.uiLang;
  const featured = FEATURED_START_CODES.map(
    (c) => WORLD_LANGUAGES.find((w) => w.code === c)!
  ).filter(Boolean);

  return (
    <div className="bg-atelier-canvas min-h-screen px-4 py-6 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        {/* Clean White Boutique Header */}
        <header className="mb-8 flex flex-col justify-between gap-4 border-b border-[#E8E5D8] pb-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <AureliaCrestIcon size={42} />
            <div>
              <div className="font-luxury text-2xl font-bold tracking-[0.22em] text-[#102B1E]">
                AURELIA
              </div>
              <div className="text-[11px] font-medium tracking-wider text-[#375D4B]">
                {t(ui, 'brandSubtitle')}
              </div>
            </div>
          </div>

          {/* Multi-Country Learner Native Language Selector */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-semibold text-[#375D4B]">
              {t(ui, 'selectNativeUi')}:
            </span>
            {NATIVE_LEARNER_OPTIONS.slice(0, 6).map((opt) => {
              const active = ui === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setUiLang(opt.code)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                    active
                      ? 'border-[#102B1E] bg-[#102B1E] text-white'
                      : 'border-[#E8E5D8] bg-white text-[#102B1E] hover:border-[#B1975C]'
                  }`}
                >
                  <CountryFlag countryCode={opt.countryCode} size="xs" />
                  <span>{opt.labelNative}</span>
                </button>
              );
            })}
          </div>
        </header>

        {/* Main Editorial Split Layout */}
        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Left Editorial Pitch */}
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D7C8A5] bg-[#FFFFFF] px-4 py-1.5 text-xs font-semibold text-[#102B1E] shadow-xs">
              <Volume2 size={14} className="text-[#B1975C]" />
              <span>
                {WORLD_LANGUAGES.length} {t(ui, 'allLanguages')} · Google Translate Native Audio
              </span>
            </div>

            <h1 className="font-luxury text-4xl font-bold leading-[1.12] text-[#102B1E] sm:text-5xl lg:text-[54px]">
              {t(ui, 'welcomeTagline')}
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-[#375D4B] sm:text-base">
              {t(ui, 'welcomeDesc')}
            </p>

            {/* 4 Clean White Feature Cards */}
            <div className="grid grid-cols-2 gap-3.5">
              {[
                {
                  icon: <LuxuryFlameIcon size={28} lit />,
                  title: ui === 'th' ? 'ระบบเติมไฟ + 10 หัวใจ' : 'Daily Flame & 10 Hearts',
                  sub: ui === 'th' ? 'ฝึกซ้ำต่อเนื่องไม่สะดุด' : 'Repetition built to last',
                },
                {
                  icon: <GildedMicIcon size={28} />,
                  title: ui === 'th' ? 'เสียงเจ้าของภาษาแท้' : 'Authentic Native Accents',
                  sub: ui === 'th' ? 'สำเนียงตรงทุกภาษา' : 'Real native pronunciation',
                },
                {
                  icon: <AcousticWaveIcon size={28} />,
                  title: ui === 'th' ? 'กดคำศัพท์ดูคำแปล' : 'Tap Any Word to Translate',
                  sub: ui === 'th' ? 'แปลเข้าภาษาแม่ทันที' : 'Tailored to your country',
                },
                {
                  icon: <TrophyChaliceIcon size={28} />,
                  title: ui === 'th' ? '8 ลีกจัดอันดับ' : '8 Luxury Leagues',
                  sub: ui === 'th' ? 'ไต่อันดับรายสัปดาห์' : 'Weekly global ranking',
                },
              ].map((feat) => (
                <div
                  key={feat.title}
                  className="luxury-card flex items-start gap-3 rounded-2xl p-4"
                >
                  <div className="shrink-0">{feat.icon}</div>
                  <div>
                    <div className="text-xs font-bold text-[#102B1E]">{feat.title}</div>
                    <div className="mt-0.5 text-[11px] text-[#375D4B]/80">{feat.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right White Luxury Onboarding & Auth Card */}
          <div className="lg:col-span-6">
            <div className="luxury-card rounded-[28px] p-6 sm:p-8">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#B1975C]">
                  {t(ui, 'chooseFirstLang')}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E8E5D8]/70 px-2.5 py-0.5 text-[11px] font-semibold text-[#102B1E]">
                  <Globe2 size={12} className="text-[#375D4B]" />
                  {WORLD_LANGUAGES.length}
                </span>
              </div>

              {/* Language Selection Grid with Real National Flags */}
              <div className="grid grid-cols-2 gap-2.5">
                {featured.map((lang) => {
                  const active = selectedLang === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setSelectedLang(lang.code)}
                      className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                        active
                          ? 'border-[#102B1E] bg-[#102B1E] text-white shadow-md'
                          : 'border-[#E8E5D8] bg-[#FAF9F5] text-[#102B1E] hover:border-[#B1975C] hover:bg-white'
                      }`}
                    >
                      <CountryFlag countryCode={lang.countryCode} size="md" label={lang.nameEn} />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold">
                          {ui === 'th' ? lang.nameTh : lang.nameEn}
                        </div>
                        <div
                          className={`truncate text-[10px] ${
                            active ? 'text-[#D7C8A5]' : 'text-[#375D4B]'
                          }`}
                        >
                          {lang.nativeName}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  onClick={() => setGoogleOpen(true)}
                  className="emerald-button flex w-full items-center justify-center gap-3 rounded-2xl px-5 py-3.5 text-sm font-semibold"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-xs">
                    <GoogleBrandIcon size={15} />
                  </span>
                  <span>{t(ui, 'continueGoogle')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => loginAsGuest(selectedLang)}
                  className="porcelain-button flex w-full items-center justify-center gap-2.5 rounded-2xl px-5 py-3.5 text-sm font-semibold"
                >
                  <UserRound size={17} className="text-[#375D4B]" />
                  <span>{t(ui, 'continueGuest')}</span>
                </button>
              </div>

              <div className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#375D4B]/80">
                <Sparkles size={12} className="text-[#B1975C]" />
                <span>{t(ui, 'guestNote')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <GoogleSignInModal
        isOpen={googleOpen}
        onClose={() => setGoogleOpen(false)}
        uiLang={ui}
        onSelectAccount={(profile) => loginWithGoogle(profile, selectedLang)}
      />
    </div>
  );
};
