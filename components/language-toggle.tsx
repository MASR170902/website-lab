'use client';

import { useLanguage } from '@/components/language-provider';
import { HEADER_COPY } from '@/lib/i18n-shared';

export function LanguageToggle({ className = '' }: { className?: string }) {
  const { locale, setLocale } = useLanguage();
  const label = HEADER_COPY[locale].switchLangAria;

  return (
    <div
      role="group"
      aria-label={label}
      className={`inline-flex h-10 shrink-0 items-center rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold dark:border-slate-700 dark:bg-[#152432] ${className}`}
    >
      <button
        type="button"
        onClick={() => setLocale('en')}
        aria-pressed={locale === 'en'}
        className={`h-8 rounded-md px-2 text-[11px] font-bold tracking-wide transition-colors ${
          locale === 'en'
            ? 'bg-ocean text-white'
            : 'text-slate-600 hover:text-ink dark:text-slate-300 dark:hover:text-white'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale('id')}
        aria-pressed={locale === 'id'}
        className={`h-8 rounded-md px-2 text-[11px] font-bold tracking-wide transition-colors ${
          locale === 'id'
            ? 'bg-ocean text-white'
            : 'text-slate-600 hover:text-ink dark:text-slate-300 dark:hover:text-white'
        }`}
      >
        ID
      </button>
    </div>
  );
}
