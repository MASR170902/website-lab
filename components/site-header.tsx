"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

interface SiteHeaderProps {
  showPublications?: boolean;
  showTeam?: boolean;
  showNews?: boolean;
}

const getSectionId = (href: string) => href.replace(/^\/?#/, "");

export function SiteHeader({
  showPublications = true,
  showTeam = true,
  showNews = true,
}: SiteHeaderProps = {}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const navigation = [
    { label: "About", href: "/#about" },
    { label: "Research", href: "/#research" },
    { label: "Practicum", href: "/#practicum" },
    ...(showPublications ? [{ label: "Publications", href: "/#publications" }] : []),
    ...(showTeam ? [{ label: "Team", href: "/#team" }] : []),
    ...(showNews ? [{ label: "News & Events", href: "/#news" }] : []),
    { label: "Aspiration", href: "/aspirasi" },
    { label: "Contact", href: "/#contact" },
  ];

  useEffect(() => {
    const sectionIds = ["about", "research", "practicum", "publications", "team", "news", "contact"];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      {
        rootMargin: "-80px 0px -50% 0px",
        threshold: 0,
      }
    );

    for (const id of sectionIds) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <div className="mx-auto flex w-full max-w-[1160px] items-center justify-between px-4 min-[360px]:px-5 sm:px-6 md:px-8 min-h-[64px] py-2 sm:min-h-[72px] sm:py-2.5 xl:h-[74px] xl:min-h-[74px] xl:px-0 xl:py-0">
        <a
          href="/"
          className="flex min-w-0 items-center gap-1 min-[360px]:gap-1.5 sm:gap-2.5 md:gap-3"
          aria-label="Programming Labs and Network Security Labs home"
        >
          <div className="flex items-center gap-2 rounded-lg dark:bg-white dark:px-2 dark:py-1">
            <Image
              src="/logo-programming.png"
              alt="Logo Programming Lab"
              width={120}
              height={61}
              sizes="(max-width: 768px) 64px, 104px"
              priority
              className="h-6 w-auto max-w-[48px] shrink-0 object-contain min-[360px]:h-7 min-[360px]:max-w-[56px] sm:h-9 sm:max-w-[76px] md:h-[46px] md:max-w-[88px] xl:h-[50px] xl:max-w-[96px]"
            />
            <span aria-hidden="true" className="h-5 w-px shrink-0 bg-slate-200 min-[360px]:h-6 sm:h-7 md:h-8" />
            <Image
              src="/logo-network-security.png"
              alt="Logo Network Security Lab"
              width={120}
              height={74}
              sizes="(max-width: 768px) 56px, 92px"
              priority
              className="h-6 w-auto max-w-[40px] shrink-0 object-contain min-[360px]:h-7 min-[360px]:max-w-[48px] sm:h-9 sm:max-w-[64px] md:h-[46px] md:max-w-[78px] xl:h-[50px] xl:max-w-[86px]"
            />
          </div>
          <span
            aria-hidden="true"
            className="h-5 w-px shrink-0 bg-slate-200 min-[360px]:h-6 sm:h-7 md:h-8 xl:h-9"
          />
          <span className="flex min-w-0 flex-col text-[9.5px] font-semibold leading-[1.2] tracking-[0.01em] text-ink min-[360px]:text-[10px] min-[360px]:leading-[1.25] sm:text-xs sm:leading-tight md:text-sm md:leading-snug xl:max-w-[155px] xl:text-[11px] xl:leading-[1.35]">
            <span className="block whitespace-nowrap">Programming &amp; Network{' '}</span>
            <span className="block whitespace-nowrap">Security Lab</span>
            <span className="block whitespace-nowrap text-[8.5px] font-medium text-slate-500 min-[360px]:text-[9px] sm:text-[10px] md:text-xs xl:text-[10px]">
              Telkom University Purwokerto
            </span>
          </span>
        </a>

        <div className="hidden items-center gap-2 xl:flex">
          <nav aria-label="Main navigation" className="flex items-center gap-1.5">
            {navigation.map((item) => {
              const sectionId = getSectionId(item.href);
              const isContact = sectionId === "contact";
              const isRouteMatch =
                item.href.startsWith("/") && !item.href.startsWith("/#") && pathname.startsWith(item.href);
              const isActive = isRouteMatch || (pathname === "/" && activeSection === sectionId);

              return (
                <a
                  key={item.label}
                  href={item.href}
                  aria-current={isActive ? (isRouteMatch ? "page" : "location") : undefined}
                  className={`px-2.5 py-2 text-[13.5px] transition-colors ${
                    isContact
                      ? `header-contact-button ml-1 rounded-lg px-3.5 font-semibold ${
                          isActive ? "ring-2 ring-ocean/40 ring-offset-2" : ""
                        }`
                      : isActive
                        ? "border-b-2 border-ocean font-semibold text-ocean"
                        : "font-medium text-slate-600 hover:text-ink"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-2 xl:hidden">
          <ThemeToggle />
          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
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
              const sectionId = getSectionId(item.href);
              const isContact = sectionId === "contact";
              const isActive = activeSection === sectionId;

              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={isActive ? "location" : undefined}
                  className={`rounded-lg px-3 py-3 text-sm transition-colors ${
                    isContact
                      ? `header-contact-button mt-2 text-center font-semibold !text-white ${
                          isActive ? "ring-2 ring-ocean/40 ring-offset-2" : ""
                        }`
                      : isActive
                        ? "bg-[#edf5f7] font-semibold text-ocean"
                        : "font-semibold text-slate-800 hover:bg-slate-50 hover:text-ocean"
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
