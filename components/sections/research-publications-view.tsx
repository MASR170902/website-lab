'use client';

import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Cloud,
  Code,
  ExternalLink,
  Fingerprint,
  Lock,
  Network,
  Radio,
} from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { useLanguage } from '@/components/language-provider';
import { RESEARCH_AREA_TRANSLATIONS, RESEARCH_COPY } from '@/lib/i18n-pages';
import { resolveCmsText, type SiteCmsContent } from '@/lib/cms-types';
import type { Publication } from '@/lib/db';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const iconMap: Record<string, any> = { Network, Fingerprint, Radio, Lock, Code, Cloud };

export interface ResearchAreaData {
  id?: string;
  icon?: string;
  title: string;
  description: string;
  tags: string[];
}

export function ResearchPublicationsView({
  researchAreas,
  verifiedPublications,
  cmsResearch,
  contactEmail,
}: {
  researchAreas: ResearchAreaData[];
  verifiedPublications: Publication[];
  cmsResearch: SiteCmsContent['research'];
  contactEmail: string;
}) {
  const { locale } = useLanguage();
  const copy = RESEARCH_COPY[locale];
  const email = contactEmail || 'lab-psd@ittelkom-pwt.ac.id';

  const pageEyebrow = resolveCmsText(cmsResearch.eyebrow, locale, copy.eyebrow);
  const pageTitle = resolveCmsText(cmsResearch.title, locale, copy.title);
  const pageDesc = resolveCmsText(cmsResearch.description, locale, copy.description);
  const methodologyTitle = resolveCmsText(cmsResearch.methodologyTitle, locale, copy.methodologyTitle);
  const methodologyTag = cmsResearch.methodologyTag || copy.methodologyTag;
  const methodologyHeadline = resolveCmsText(cmsResearch.methodologyHeadline, locale, copy.methodologyHeadline);
  const methodologyDesc = resolveCmsText(cmsResearch.methodologyDesc, locale, copy.methodologyDesc);
  const publicationsTitle = resolveCmsText(cmsResearch.publicationsTitle, locale, copy.publicationsTitle);

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7f6] text-ink">
      <SiteHeader />

      <main id="main-content" className="flex-1 py-10 sm:py-14">
        <div className="container-wide">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-ocean"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              {copy.backHome}
            </Link>
          </div>

          <header className="mt-5 border-b border-slate-200 pb-8">
            <span className="eyebrow">{pageEyebrow}</span>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {pageTitle}
            </h1>
            <p className="mt-3 max-w-[680px] text-sm leading-7 text-slate-600 sm:text-base">
              {pageDesc}
            </p>
          </header>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {researchAreas.map((area) => {
              const Icon = iconMap[area.icon || 'Network'] || Network;
              const translated =
                locale === 'id' ? RESEARCH_AREA_TRANSLATIONS[area.title] : undefined;
              const displayTitle = translated?.title ?? area.title;
              const displayDescription = translated?.description ?? area.description;
              const tags = Array.isArray(area.tags) ? area.tags : [];

              return (
                <article
                  key={area.id || area.title}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-ocean/40"
                >
                  <div>
                    <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-[#f4f7f6] text-ocean">
                      <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
                    </span>
                    <h2 className="mt-5 text-lg font-semibold tracking-tight text-ink">
                      {displayTitle}
                    </h2>
                    <p className="mt-2.5 text-[13px] leading-relaxed text-slate-600">
                      {displayDescription}
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-1.5 pt-2">
                    {tags.map((tag) => {
                      const displayTag = translated?.tags[tag] ?? tag;
                      return (
                        <span
                          key={tag}
                          className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                        >
                          {displayTag}
                        </span>
                      );
                    })}
                  </div>
                </article>
              );
            })}
          </div>

          <div
            id="publications"
            className="mt-10 grid gap-6 scroll-mt-24 lg:grid-cols-[0.88fr_1.12fr] lg:items-start"
          >
            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ocean">
                  {methodologyTitle}
                </p>
                <span className="text-xs font-medium text-slate-500">{methodologyTag}</span>
              </div>
              <h2 className="mt-5 text-xl font-semibold tracking-tight text-ink">
                {methodologyHeadline}
              </h2>
              <p className="mt-2.5 text-[13px] leading-6 text-slate-600 text-pretty">
                {methodologyDesc}
              </p>
              <dl className="mt-6 divide-y divide-slate-200 border-t border-slate-200">
                {copy.methodologySteps.map((fallbackStep, idx) => {
                  const cmsStep = cmsResearch.methodologySteps[idx];
                  const stepTitle = resolveCmsText(cmsStep?.title, locale, fallbackStep.title);
                  const stepDesc = resolveCmsText(cmsStep?.desc, locale, fallbackStep.desc);

                  return (
                    <div
                      key={idx}
                      className={idx === copy.methodologySteps.length - 1 ? 'pt-4' : 'py-4'}
                    >
                      <dt className="text-sm font-semibold text-ink">{stepTitle}</dt>
                      <dd className="mt-1 text-xs leading-5 text-slate-600">{stepDesc}</dd>
                    </div>
                  );
                })}
              </dl>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ocean">
                    {copy.publicationsEyebrow}
                  </span>
                  <h2 className="mt-1.5 text-xl font-semibold tracking-tight text-ink">
                    {publicationsTitle}
                  </h2>
                </div>
                <a
                  href={`mailto:${email}?subject=Publication%20list`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-ocean hover:text-ink"
                >
                  {copy.requestEmail} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>

              {verifiedPublications.length === 0 ? (
                <div className="pt-5">
                  <p className="text-sm font-medium text-ink">{copy.emptyPubsTitle}</p>
                  <p className="mt-1 text-xs leading-6 text-slate-500">{copy.emptyPubsDesc}</p>
                  <div className="mt-6 space-y-3 border-t border-slate-200 pt-5">
                    {copy.verificationPoints.map((point) => (
                      <div key={point} className="flex items-center gap-3 text-xs font-medium text-slate-700">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-ocean/20 bg-[#e8f1f5] text-ocean">
                          <Check size={12} strokeWidth={2.5} aria-hidden="true" />
                        </span>
                        {point}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="pt-2">
                  {verifiedPublications.map((publication) => (
                    <article
                      key={publication.id || publication.title}
                      className="publication-row grid gap-3 py-5 sm:grid-cols-[120px_1fr_auto] sm:items-center sm:gap-5"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`rounded-md px-2.5 py-1 text-[10px] font-bold tracking-[0.08em] ${publication.accent}`}>
                          {publication.type}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h3 className="break-words text-sm font-semibold leading-6 text-ink">
                          {publication.title}
                        </h3>
                        <p className="mt-1 break-words text-xs leading-5 text-slate-500">
                          {publication.authors} <span className="mx-1.5 text-slate-300">·</span>{' '}
                          <em>{publication.journal}</em>
                        </p>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end sm:gap-3">
                        <span className="text-xs font-medium text-slate-500">{publication.year}</span>
                        <a
                          href={`mailto:${email}?subject=${encodeURIComponent(`Publication request: ${publication.title}`)}`}
                          aria-label={`Request ${publication.title}`}
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition-colors hover:border-ocean hover:text-ocean"
                        >
                          <ExternalLink size={15} aria-hidden="true" />
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
