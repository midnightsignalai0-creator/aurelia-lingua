import React from 'react';
import { Check, Globe2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../data/i18n';
import { NATIVE_LEARNER_OPTIONS } from '../data/worldLanguages';
import { CountryFlag } from './icons/CountryFlag';
import { playTileClick } from '../utils/audio';

interface NativeLanguageModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NativeLanguageModal: React.FC<NativeLanguageModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { state, setUiLang } = useApp();
  const ui = state.uiLang;

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#102B1E]/45 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="luxury-card animate-card-in relative w-full max-w-md overflow-hidden rounded-3xl p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#102B1E] text-[#D7C8A5]">
              <Globe2 size={20} />
            </div>
            <div>
              <h2 className="font-luxury text-xl font-bold text-[#102B1E]">
                {t(ui, 'selectNativeUi')}
              </h2>
              <p className="text-[11px] text-[#375D4B]">
                {t(ui, 'nativePopupSubtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#E8E5D8] bg-[#FAF9F5] p-1.5 text-[#375D4B] hover:border-[#102B1E]"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <div className="grid max-h-[60vh] grid-cols-2 gap-2.5 overflow-y-auto pr-0.5">
          {NATIVE_LEARNER_OPTIONS.map((opt) => {
            const active = ui === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => {
                  playTileClick(state.soundEnabled);
                  setUiLang(opt.code);
                  onClose();
                }}
                className={`flex items-center justify-between gap-2 rounded-2xl border p-3 text-left transition ${
                  active
                    ? 'border-[#102B1E] bg-[#102B1E] text-white shadow-md'
                    : 'border-[#E8E5D8] bg-[#FAF9F5] text-[#102B1E] hover:border-[#B1975C] hover:bg-white'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <CountryFlag countryCode={opt.countryCode} size="md" label={opt.labelEn} />
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold">{opt.labelNative}</div>
                    <div
                      className={`truncate text-[10px] ${
                        active ? 'text-[#D7C8A5]' : 'text-[#375D4B]'
                      }`}
                    >
                      {opt.labelEn}
                    </div>
                  </div>
                </div>
                {active && (
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#B1975C] text-white">
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
