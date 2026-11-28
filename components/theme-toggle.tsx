'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import { HEADER_COPY } from '@/lib/i18n-shared';

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { locale } = useLanguage();
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    setTheme(isDark ? 'dark' : 'light');
    setMounted(true);
  }, []);

  function toggleTheme() {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');
    try {
      localStorage.setItem('pns-theme', nextTheme);
    } catch {
      // ignore storage restrictions
    }
  }

  const label =
    mounted && theme === 'dark'
      ? HEADER_COPY[locale].switchToLight
      : HEADER_COPY[locale].switchToDark;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:border-ocean hover:text-ocean active:scale-[0.985] dark:border-slate-700 dark:bg-[#152432] dark:text-slate-200 dark:hover:border-sky-400 dark:hover:text-sky-300 ${className}`}
    >
      {mounted && theme === 'dark' ? (
        <Sun size={17} aria-hidden="true" />
      ) : (
        <Moon size={17} aria-hidden="true" />
      )}
    </button>
  );
}
