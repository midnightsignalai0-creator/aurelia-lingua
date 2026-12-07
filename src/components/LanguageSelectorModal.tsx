import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Crown,
  PenTool,
  Search,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../data/i18n';
import { WORLD_LANGUAGES } from '../data/worldLanguages';
import type { UILang, WorldLanguage } from '../types';
import { CountryFlag } from './icons/CountryFlag';
import { speakNativePhrase } from '../utils/audio';

interface SpeakerGroup {
  id: string;
  labelEn: string;
  labelTh: string;
  countryCode: string;
  uiLang: UILang;
  isFeatured?: boolean;
}

const SPEAKER_GROUPS: SpeakerGroup[] = [
  { id: 'new', labelEn: 'New & Popular Courses', labelTh: 'คอร์สมาใหม่และยอดนิยม', countryCode: 'th', uiLang: 'th', isFeatured: true },
  { id: 'th', labelEn: 'For Thai speakers', labelTh: 'สำหรับผู้เรียนภาษาไทย (For Thai speakers)', countryCode: 'th', uiLang: 'th' },
  { id: 'en', labelEn: 'For English speakers', labelTh: 'สำหรับผู้เรียนภาษาอังกฤษ (For English speakers)', countryCode: 'gb', uiLang: 'en' },
  { id: 'ko', labelEn: 'For Korean speakers', labelTh: 'สำหรับผู้เรียนภาษาเกาหลี (For Korean speakers)', countryCode: 'kr', uiLang: 'ko' },
  { id: 'ja', labelEn: 'For Japanese speakers', labelTh: 'สำหรับผู้เรียนภาษาญี่ปุ่น (For Japanese speakers)', countryCode: 'jp', uiLang: 'ja' },
  { id: 'zh-CN', labelEn: 'For Chinese speakers', labelTh: 'สำหรับผู้เรียนภาษาจีน (For Chinese speakers)', countryCode: 'cn', uiLang: 'zh-CN' },
  { id: 'ar', labelEn: 'For Arabic speakers', labelTh: 'สำหรับผู้เรียนภาษาอาหรับ (For Arabic speakers)', countryCode: 'sa', uiLang: 'en' },
  { id: 'bn', labelEn: 'For Bengali speakers', labelTh: 'สำหรับผู้เรียนภาษาเบงกาลี (For Bengali speakers)', countryCode: 'bd', uiLang: 'en' },
  { id: 'cs', labelEn: 'For Czech speakers', labelTh: 'สำหรับผู้เรียนภาษาเช็ก (For Czech speakers)', countryCode: 'cz', uiLang: 'en' },
  { id: 'nl', labelEn: 'For Dutch speakers', labelTh: 'สำหรับผู้เรียนภาษาดัตช์ (For Dutch speakers)', countryCode: 'nl', uiLang: 'en' },
  { id: 'fr', labelEn: 'For French speakers', labelTh: 'สำหรับผู้เรียนภาษาฝรั่งเศส (For French speakers)', countryCode: 'fr', uiLang: 'fr' },
  { id: 'de', labelEn: 'For German speakers', labelTh: 'สำหรับผู้เรียนภาษาเยอรมัน (For German speakers)', countryCode: 'de', uiLang: 'de' },
  { id: 'es', labelEn: 'For Spanish speakers', labelTh: 'สำหรับผู้เรียนภาษาสเปน (For Spanish speakers)', countryCode: 'es', uiLang: 'es' },
  { id: 'vi', labelEn: 'For Vietnamese speakers', labelTh: 'สำหรับผู้เรียนภาษาเวียดนาม (For Vietnamese speakers)', countryCode: 'vn', uiLang: 'vi' },
  { id: 'id', labelEn: 'For Indonesian speakers', labelTh: 'สำหรับผู้เรียนภาษาอินโดนีเซีย (For Indonesian speakers)', countryCode: 'id', uiLang: 'id' },
];

export const LanguageSelectorModal: React.FC = () => {
  const {
    state,
    isLanguageModalOpen,
    setLanguageModalOpen,
    selectCoursePair,
  } = useApp();

  const [query, setQuery] = useState('');
  const [expandedGroup, setExpandedGroup] = useState<string>(() =>
    state.uiLang === 'en' ? 'en' : state.uiLang === 'ko' ? 'ko' : 'th'
  );
  const [previewingCode, setPreviewingCode] = useState<string | null>(null);

  const ui = state.uiLang;

  const searchMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    return WORLD_LANGUAGES.filter(
      (lang) =>
        lang.nameEn.toLowerCase().includes(q) ||
        lang.nameTh.toLowerCase().includes(q) ||
        lang.nativeName.toLowerCase().includes(q) ||
        lang.code.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isLanguageModalOpen) return null;

  const handlePreviewVoice = (
    e: React.MouseEvent,
    ttsCode: string,
    sampleText: string,
    code: string
  ) => {
    e.stopPropagation();
    speakNativePhrase(
      sampleText,
      ttsCode,
      false,
      () => setPreviewingCode(code),
      () => setPreviewingCode(null)
    );
  };

  const getCoursesForGroup = (group: SpeakerGroup): WorldLanguage[] => {
    if (group.isFeatured) {
      return WORLD_LANGUAGES.filter((l) =>
        ['ja', 'en', 'ko', 'fr', 'zh', 'fi', 'es', 'de', 'th', 'it', 'vi', 'ar'].includes(l.code)
      );
    }
    return WORLD_LANGUAGES;
  };

  const renderCourseCard = (lang: WorldLanguage, groupUiLang: UILang) => {
    const isActive =
      state.activeLanguageCode === lang.code && state.uiLang === groupUiLang;
    const isIntermediateEn = groupUiLang === 'en' && lang.code === 'en';
    const samplePhrase = lang.starterPhrases?.hello[0] || lang.nativeName;

    return (
      <div
        key={`${groupUiLang}-${lang.code}`}
        onClick={() => {
          selectCoursePair(groupUiLang, lang.code);
          setLanguageModalOpen(false);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            selectCoursePair(groupUiLang, lang.code);
            setLanguageModalOpen(false);
          }
        }}
        className={`group flex cursor-pointer items-center justify-between gap-2 rounded-2xl border p-3.5 text-left transition ${
          isActive
            ? 'border-[#102B1E] bg-[#102B1E] text-white shadow-md'
            : 'border-[#E8E5D8] bg-white text-[#102B1E] hover:border-[#B1975C] hover:bg-[#FAF9F5]'
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <CountryFlag countryCode={lang.countryCode} size="md" label={lang.nameEn} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="truncate text-xs font-bold">
                {isIntermediateEn
                  ? 'English (Intermediate B2–C1)'
                  : ui === 'th'
                    ? lang.nameTh
                    : lang.nameEn}
              </span>
              {lang.complexScript && (
                <span
                  title={ui === 'th' ? 'มีโหมดวาดตัวอักษรตามรอยประ' : 'Includes Character Tracing'}
                  className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                    isActive
                      ? 'bg-[#B1975C]/30 text-[#F5E6C4]'
                      : 'bg-[#FAF5E8] text-[#B1975C]'
                  }`}
                >
                  <PenTool size={9} />
                  {ui === 'th' ? 'วาดอักษร' : 'Trace'}
                </span>
              )}
            </div>
            <div className={`truncate text-[11px] ${isActive ? 'text-[#D7C8A5]' : 'text-[#375D4B]'}`}>
              {lang.nativeName} · {lang.speakers}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {lang.flagship && !isActive && <Crown size={13} className="text-[#B1975C]" />}
          <button
            type="button"
            onClick={(e) => handlePreviewVoice(e, lang.ttsCode, samplePhrase, lang.code)}
            title={t(ui, 'nativeVoiceBadge')}
            className={`rounded-full p-1.5 transition ${
              previewingCode === lang.code
                ? 'bg-[#B1975C] text-white'
                : isActive
                  ? 'bg-white/15 text-[#E8E5D8] hover:bg-white/25'
                  : 'border border-[#E8E5D8] bg-[#FAF9F5] text-[#375D4B] hover:border-[#102B1E]'
            }`}
          >
            <Volume2 size={13} />
          </button>
          {isActive && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#B1975C] text-white">
              <Check size={12} strokeWidth={3} />
            </span>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#102B1E]/45 p-3 backdrop-blur-sm sm:p-6">
      <div className="luxury-card flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl">
        {/* Clean Editorial Header */}
        <div className="flex items-center justify-between border-b border-[#E8E5D8] bg-white px-6 py-4">
          <div>
            <h2 className="font-luxury text-2xl font-bold text-[#102B1E]">
              {ui === 'th' ? `คอร์สภาษาตามกลุ่มผู้เรียน (${WORLD_LANGUAGES.length} ภาษา)` : `Courses (${WORLD_LANGUAGES.length} Verified Languages)`}
            </h2>
            <p className="text-xs text-[#375D4B]">
              {ui === 'th'
                ? 'เลือกหมวดภาษาแม่ของคุณ แล้วเลือกคอร์สที่ต้องการเรียน — มีเสียงต้นฉบับแท้ทุกภาษา'
                : 'Choose your speaker group below, then pick any course with authentic native pronunciation.'}
            </p>
          </div>

          <button
            onClick={() => setLanguageModalOpen(false)}
            className="rounded-full border border-[#E8E5D8] bg-[#FAF9F5] p-2 text-[#375D4B] transition hover:border-[#102B1E]"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="border-b border-[#E8E5D8] bg-[#FAF9F5] px-6 py-3.5">
          <div className="relative">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#375D4B]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t(ui, 'searchLanguages')}
              className="w-full rounded-2xl border border-[#D7C8A5] bg-white py-2.5 pl-11 pr-4 text-sm text-[#102B1E] placeholder-[#375D4B]/50 focus:border-[#102B1E] focus:outline-none"
            />
          </div>
        </div>

        {/* Content: Either Search Results OR Duolingo-style Expandable Speaker Groups */}
        <div className="flex-1 overflow-y-auto bg-[#FAF9F5] p-5">
          {searchMatches ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {searchMatches.map((lang) => renderCourseCard(lang, ui))}
              {searchMatches.length === 0 && (
                <div className="col-span-full py-12 text-center text-sm text-[#375D4B]">
                  {ui === 'th' ? 'ไม่พบภาษาที่ค้นหา' : 'No matching languages found'}
                </div>
              )}
            </div>
          ) : (
            <div className="divide-y divide-[#E8E5D8] overflow-hidden rounded-2xl border border-[#E8E5D8] bg-white">
              {SPEAKER_GROUPS.map((group) => {
                const isOpen = expandedGroup === group.id;
                const courses = getCoursesForGroup(group);

                return (
                  <div key={group.id}>
                    <button
                      type="button"
                      onClick={() => setExpandedGroup(isOpen ? '' : group.id)}
                      className={`flex w-full items-center justify-between px-5 py-4 text-left transition ${
                        isOpen ? 'bg-[#FAF9F5]' : 'hover:bg-[#FAF9F5]/60'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {group.isFeatured ? (
                          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#102B1E] text-[#D7C8A5]">
                            <Sparkles size={13} />
                          </span>
                        ) : (
                          <CountryFlag countryCode={group.countryCode} size="sm" />
                        )}
                        <span className="text-sm font-bold text-[#102B1E]">
                          {ui === 'th' ? group.labelTh : group.labelEn}
                        </span>
                        <span className="rounded-full bg-[#E8E5D8]/80 px-2 py-0.5 text-[10px] font-bold text-[#375D4B]">
                          {courses.length}
                        </span>
                      </div>

                      {isOpen ? (
                        <ChevronUp size={18} className="text-[#102B1E]" />
                      ) : (
                        <ChevronDown size={18} className="text-[#375D4B]" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="border-t border-[#E8E5D8] bg-[#FAF9F5] p-4">
                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                          {courses.map((lang) => renderCourseCard(lang, group.uiLang))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
