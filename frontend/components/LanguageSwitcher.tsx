"use client";

import { Globe } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '@/lib/contexts/LanguageContext';

const languageNames = {
  vi: 'Tiếng Việt',
  en: 'English'
};

const languageFlags = {
  vi: '🇻🇳',
  en: '🇬🇧'
};

export function LanguageSwitcher() {
  const [isOpen, setIsOpen] = useState(false);
  const { locale, setLocale, t } = useLanguage();

  const switchLanguage = (newLocale: 'en' | 'vi') => {
    setLocale(newLocale);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-700"
        title={t('language.title')}
      >
        <Globe size={20} />
        <span className="text-sm font-medium hidden sm:inline">
          {languageFlags[locale]} {languageNames[locale]}
        </span>
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          
          {/* Dropdown */}
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden z-50">
            {(['en', 'vi'] as const).map((lang) => (
              <button
                key={lang}
                onClick={() => switchLanguage(lang)}
                className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left ${
                  locale === lang ? 'bg-primary-50 text-primary-700' : 'text-gray-700'
                }`}
              >
                <span className="text-xl">{languageFlags[lang]}</span>
                <span className="text-sm font-medium">{languageNames[lang]}</span>
                {locale === lang && (
                  <span className="ml-auto text-primary-600">✓</span>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
