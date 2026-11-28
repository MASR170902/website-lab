'use client';

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { createDefaultSiteCms, type SiteCmsContent } from '@/lib/cms-types';

export type Locale = 'en' | 'id';

interface LanguageContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  cmsGlobal: SiteCmsContent['global'];
}

const STORAGE_KEY = 'pns-lang';
const DEFAULT_GLOBAL = createDefaultSiteCms().global;

const LanguageContext = createContext<LanguageContextValue>({
  locale: 'en',
  setLocale: () => {},
  toggleLocale: () => {},
  cmsGlobal: DEFAULT_GLOBAL,
});

export function LanguageProvider({
  children,
  initialCmsGlobal = DEFAULT_GLOBAL,
}: {
  children: ReactNode;
  initialCmsGlobal?: SiteCmsContent['global'];
}) {
  const [locale, setLocaleState] = useState<Locale>('en');

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'id') {
        setLocaleState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // ignore storage errors
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && (event.newValue === 'en' || event.newValue === 'id')) {
        setLocaleState(event.newValue);
        document.documentElement.lang = event.newValue;
      }
    };

    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    document.documentElement.lang = next;
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  const toggleLocale = () => {
    setLocale(locale === 'en' ? 'id' : 'en');
  };

  return (
    <LanguageContext.Provider
      value={{ locale, setLocale, toggleLocale, cmsGlobal: initialCmsGlobal }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
