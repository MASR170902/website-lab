'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Menu, X } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { LanguageToggle } from '@/components/language-toggle';
import { useLanguage } from '@/components/language-provider';
import { HEADER_COPY } from '@/lib/i18n-shared';
import { resolveCmsText } from '@/lib/cms-types';

interface SiteHeaderProps {
  showPublications?: boolean;
  showTeam?: boolean;
  showNews?: boolean;
}

const getSectionId = (href: string) => href.replace(/^\/?#/, '');

export function SiteHeader({
  showPublications = true,
  showTeam = true,
  showNews = true,
}: SiteHeaderProps = {}) {
  const pathname = usePathname();
  const { locale, cmsGlobal } = useLanguage();
  const copy = HEADER_COPY[locale];
  const brandLine1 = resolveCmsText(cmsGlobal.labNameLine1, locale, copy.labNameLine1);
  const brandLine2 = resolveCmsText(cmsGlobal.labNameLine2, locale, copy.labNameLine2);
  const brandCampus = resolveCmsText(cmsGlobal.campus, locale, copy.campus);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const navigation = [
    { label: copy.nav.about, href: '/#about' },
    ...(showTeam ? [{ label: copy.nav.team, href: '/team' }] : []),
    { label: copy.nav.practicum, href: '/#practicum', altMatch: '/praktikum' },
    ...(showPublications ? [{ label: copy.nav.research, href: '/research' }] : []),
    ...(showNews ? [{ label: copy.nav.news, href: '/news' }] : []),
    { label: copy.nav.aspiration, href: '/aspirasi', isHighlight: true },
  ];

  useEffect(() => {
    const sectionIds = ['about', 'practicum'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      {
        rootMargin: '-80px 0px -50% 0px',
        threshold: 0,
      },
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => {
      observer.disconnect();
    };
  }, [pathname]);

  const isNavItemActive = (item: (typeof navigation)[number]) => {
    const sectionId = getSectionId(item.href);
    const isRouteLink = item.href.startsWith('/') && !item.href.startsWith('/#');
    if (isRouteLink && pathname.startsWith(item.href)) return { active: true, mode: 'page' as const };
    if (item.altMatch && pathname.startsWith(item.altMatch)) return { active: true, mode: 'page' as const };
    if (pathname === '/' && activeSection === sectionId) return { active: true, mode: 'location' as const };
    return { active: false, mode: undefined };
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <a href="#main-content" className="skip-link">
        {copy.skip}
      </a>
      <div className="mx-auto flex min-h-[64px] w-full max-w-[1160px] items-center justify-between gap-2 px-4 py-2 min-[360px]:px-5 sm:min-h-[72px] sm:px-6 sm:py-2.5 md:px-8 xl:h-[74px] xl:min-h-[74px] xl:px-0 xl:py-0">
        <Link
          href="/"
          className="flex min-w-0 items-center gap-1.5 sm:gap-2.5 md:gap-3"
          aria-label={`${brandLine1} ${brandLine2} ${brandCampus}`}
        >
          <div className="flex shrink-0 items-center gap-2">
            {/* Light mode logos */}
            <Image
              src="/logo-programming.png"
              alt="Logo Programming Lab"
              width={120}
              height={61}
              sizes="(max-width: 768px) 64px, 96px"
              priority
              className="h-6 w-auto max-w-[48px] shrink-0 object-contain dark:hidden min-[360px]:h-7 min-[360px]:max-w-[54px] sm:h-9 sm:max-w-[74px] md:h-[44px] md:max-w-[84px] xl:h-[48px] xl:max-w-[92px]"
            />
            <Image
              src="/logo-programming-dark.png"
              alt="Logo Programming Lab"
              width={120}
              height={61}
              sizes="(max-width: 768px) 64px, 96px"
              loading="lazy"
              className="hidden h-6 w-auto max-w-[48px] shrink-0 object-contain dark:block min-[360px]:h-7 min-[360px]:max-w-[54px] sm:h-9 sm:max-w-[74px] md:h-[44px] md:max-w-[84px] xl:h-[48px] xl:max-w-[92px]"
            />
            <span aria-hidden="true" className="h-5 w-px shrink-0 bg-slate-200 min-[360px]:h-6 sm:h-7 md:h-8" />
            <Image
              src="/logo-network-security.png"
              alt="Logo Network Security Lab"
              width={120}
              height={74}
              sizes="(max-width: 768px) 56px, 84px"
              priority
              className="h-6 w-auto max-w-[40px] shrink-0 object-contain dark:hidden min-[360px]:h-7 min-[360px]:max-w-[46px] sm:h-9 sm:max-w-[62px] md:h-[44px] md:max-w-[74px] xl:h-[48px] xl:max-w-[82px]"
            />
            <Image
              src="/logo-network-security-dark.png"
              alt="Logo Network Security Lab"
              width={120}
              height={74}
              sizes="(max-width: 768px) 56px, 84px"
              loading="lazy"
              className="hidden h-6 w-auto max-w-[40px] shrink-0 object-contain dark:block min-[360px]:h-7 min-[360px]:max-w-[46px] sm:h-9 sm:max-w-[62px] md:h-[44px] md:max-w-[74px] xl:h-[48px] xl:max-w-[82px]"
            />
          </div>

          <span
            aria-hidden="true"
            className="hidden h-6 w-px shrink-0 bg-slate-200 sm:block sm:h-7 md:h-8 xl:h-9"
          />
          <span className="hidden min-w-0 flex-col text-[10px] font-semibold leading-[1.25] tracking-[0.01em] text-ink sm:flex sm:text-xs sm:leading-tight md:text-sm md:leading-snug xl:max-w-[155px] xl:text-[11px] xl:leading-[1.35]">
            <span className="block whitespace-nowrap">{brandLine1}</span>
            <span className="block whitespace-nowrap">{brandLine2}</span>
            <span className="block whitespace-nowrap text-[9.5px] font-medium text-slate-500 md:text-xs xl:text-[10px]">
              {brandCampus}
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-2 xl:flex">
          <nav aria-label="Main navigation" className="flex items-center gap-1">
            {navigation.map((item) => {
              const { active, mode } = isNavItemActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? mode : undefined}
                  className={`whitespace-nowrap px-2.5 py-2 text-[13.5px] transition-colors ${
                    item.isHighlight
                      ? `header-contact-button ml-1 rounded-lg px-3.5 font-semibold ${
                          active ? 'ring-2 ring-ocean/40 ring-offset-2' : ''
                        }`
                      : active
                        ? 'border-b-2 border-ocean font-semibold text-ocean'
                        : 'font-medium text-slate-600 hover:text-ink'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <LanguageToggle className="ml-1" />
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 xl:hidden">
          <LanguageToggle />
          <ThemeToggle />
          <button
            type="button"
            aria-label={menuOpen ? copy.closeMenu : copy.openMenu}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-ink dark:border-slate-700 dark:text-slate-100"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="absolute left-0 right-0 top-full border-b border-t border-slate-200 bg-white px-5 py-4 shadow-md xl:hidden"
        >
          <div className="mx-auto flex max-w-[560px] flex-col gap-1">
            {navigation.map((item) => {
              const { active, mode } = isNavItemActive(item);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={active ? mode : undefined}
                  className={`rounded-lg px-3 py-3 text-sm transition-colors ${
                    item.isHighlight
                      ? `header-contact-button mt-2 text-center font-semibold !text-white ${
                          active ? 'ring-2 ring-ocean/40 ring-offset-2' : ''
                        }`
                      : active
                        ? 'bg-[#edf5f7] font-semibold text-ocean'
                        : 'font-semibold text-slate-800 hover:bg-slate-50 hover:text-ocean'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
