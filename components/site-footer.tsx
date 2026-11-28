'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/components/language-provider';
import { FOOTER_COPY, HEADER_COPY } from '@/lib/i18n-shared';
import { resolveCmsText } from '@/lib/cms-types';

export function SiteFooter() {
  const { locale, cmsGlobal } = useLanguage();
  const copy = FOOTER_COPY[locale];

  const tagline = resolveCmsText(cmsGlobal.footerTagline, locale, copy.tagline);
  const faculty = resolveCmsText(cmsGlobal.faculty, locale, copy.faculty);
  const building = resolveCmsText(cmsGlobal.building, locale, copy.building);
  const city = resolveCmsText(cmsGlobal.city, locale, copy.city);
  const email = cmsGlobal.email || 'lab-psd@ittelkom-pwt.ac.id';
  const instagramHandle = cmsGlobal.instagramHandle || '@pnslaboratory';
  const instagramUrl =
    cmsGlobal.instagramUrl ||
    'https://www.instagram.com/pnslaboratory?utm_source=ig_web_button_share_sheet&psln=ZDNlZDc0MzIxNw==';

  return (
    <footer className="bg-[#102330] py-12 text-white">
      <div className="container-wide">
        <div className="grid gap-10 border-b border-white/10 pb-10 md:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr]">
          <div>
            <Link
              href="/"
              aria-label={HEADER_COPY[locale].homeAria}
              className="inline-flex items-center gap-2.5"
            >
              <Image
                src="/logo-programming-dark.png"
                alt="Logo Programming Lab"
                width={120}
                height={61}
                sizes="88px"
                loading="lazy"
                className="h-12 w-auto max-w-[88px] object-contain"
              />
              <span aria-hidden="true" className="h-8 w-px bg-white/15" />
              <Image
                src="/logo-network-security-dark.png"
                alt="Logo Network Security Lab"
                width={120}
                height={74}
                sizes="78px"
                loading="lazy"
                className="h-12 w-auto max-w-[78px] object-contain"
              />
            </Link>
            <p className="mt-5 max-w-[255px] text-xs leading-6 text-slate-400">
              {tagline}
            </p>
          </div>

          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-white">
              {copy.exploreHeading}
            </h3>
            <div className="mt-5 flex flex-col gap-3 text-xs text-slate-400">
              <Link href="/#about" className="hover:text-white">{copy.links.about}</Link>
              <Link href="/team" className="hover:text-white">{copy.links.team}</Link>
              <Link href="/#practicum" className="hover:text-white">{copy.links.practicum}</Link>
              <Link href="/research" className="hover:text-white">{copy.links.research}</Link>
              <Link href="/news" className="hover:text-white">{copy.links.news}</Link>
              <Link href="/aspirasi" className="hover:text-white">{copy.links.aspiration}</Link>
              <Link href="/aspirasi/status" className="hover:text-white">{copy.links.track}</Link>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-white">
              {copy.contactHeading}
            </h3>
            <div className="mt-5 flex flex-col gap-3 text-xs text-slate-400">
              <a href={`mailto:${email}`} className="break-all hover:text-white">
                {email}
              </a>
              <span>{faculty}</span>
              <span>{building}</span>
              <span>{city}</span>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-white">
              {copy.channelsHeading}
            </h3>
            <div className="mt-5 flex flex-col gap-3 text-xs text-slate-400">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 hover:text-white"
              >
                Instagram ({instagramHandle}) <ArrowUpRight size={12} aria-hidden="true" />
              </a>
              <Link href="/aspirasi" className="inline-flex items-center gap-2 hover:text-white">
                {copy.links.aspiration} <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 {copy.rights}</span>
          <span>{copy.builtFor}</span>
        </div>
      </div>
    </footer>
  );
}
