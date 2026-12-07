import React, { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { GoogleBrandIcon } from './icons/LuxuryIcons';
import { CountryFlag } from './icons/CountryFlag';
import type { UILang } from '../types';
import { t } from '../data/i18n';

interface GoogleSignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  uiLang: UILang;
  onSelectAccount: (profile: { name: string; email: string }) => void;
}

const QUICK_ACCOUNTS = [
  { name: 'Arthit Charoen', email: 'arthit.c@gmail.com', cc: 'th' },
  { name: 'Min-Seo Kim', email: 'minseo.kim@gmail.com', cc: 'kr' },
  { name: 'Clara Beaumont', email: 'clara.beaumont@gmail.com', cc: 'fr' },
];

export const GoogleSignInModal: React.FC<GoogleSignInModalProps> = ({
  isOpen,
  onClose,
  uiLang,
  onSelectAccount,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim() || 'member@gmail.com';
    const cleanName = name.trim() || cleanEmail.split('@')[0];
    onSelectAccount({ name: cleanName, email: cleanEmail });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#102B1E]/45 p-4 backdrop-blur-sm">
      <div className="luxury-card relative w-full max-w-md rounded-3xl p-7 text-[#102B1E]">
        <button
          onClick={onClose}
          className="absolute right-5 top-5 rounded-full border border-[#E8E5D8] bg-[#FAF9F5] p-1.5 text-[#375D4B] transition hover:border-[#102B1E] hover:text-[#102B1E]"
          aria-label="Close"
        >
          <X size={18} />
        </button>

        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5]">
            <GoogleBrandIcon size={24} />
          </div>
          <div>
            <h3 className="font-luxury text-2xl font-bold text-[#102B1E]">
              {t(uiLang, 'googlePickerTitle')}
            </h3>
            <p className="text-xs text-[#375D4B]">{t(uiLang, 'googlePickerSubtitle')}</p>
          </div>
        </div>

        <div className="space-y-2.5">
          {QUICK_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => {
                onSelectAccount({ name: acc.name, email: acc.email });
                onClose();
              }}
              className="flex w-full items-center justify-between rounded-2xl border border-[#E8E5D8] bg-[#FAF9F5] px-4 py-3 text-left transition hover:border-[#B1975C] hover:bg-white"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#102B1E] text-xs font-bold text-[#E8E5D8]">
                  {acc.name
                    .split(' ')
                    .map((p) => p[0])
                    .join('')}
                </div>
                <div>
                  <div className="text-sm font-semibold text-[#102B1E]">{acc.name}</div>
                  <div className="text-xs text-[#375D4B]/80">{acc.email}</div>
                </div>
              </div>
              <CountryFlag countryCode={acc.cc} size="sm" />
            </button>
          ))}
        </div>

        <div className="my-5 flex items-center gap-3 text-xs text-[#B1975C]">
          <div className="h-px flex-1 bg-[#E8E5D8]" />
          <span>{t(uiLang, 'orDivider')}</span>
          <div className="h-px flex-1 bg-[#E8E5D8]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <p className="text-xs font-medium text-[#375D4B]">{t(uiLang, 'googleCustomEmail')}</p>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={uiLang === 'th' ? 'ชื่อที่แสดง' : 'Display name'}
            className="w-full rounded-xl border border-[#D7C8A5] bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#102B1E] placeholder-[#375D4B]/50 focus:border-[#102B1E] focus:bg-white focus:outline-none"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@gmail.com"
            className="w-full rounded-xl border border-[#D7C8A5] bg-[#FAF9F5] px-3.5 py-2.5 text-sm text-[#102B1E] placeholder-[#375D4B]/50 focus:border-[#102B1E] focus:bg-white focus:outline-none"
          />
          <button
            type="submit"
            className="emerald-button mt-2 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white">
              <GoogleBrandIcon size={13} />
            </span>
            <span>{t(uiLang, 'googleSignInBtn')}</span>
          </button>
        </form>

        <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-[#375D4B]/80">
          <ShieldCheck size={14} className="text-[#375D4B]" />
          <span>Google OAuth 2.0 Ready (VITE_GOOGLE_CLIENT_ID)</span>
        </div>
      </div>
    </div>
  );
};
