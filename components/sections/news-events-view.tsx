'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { useLanguage } from '@/components/language-provider';
import { NEWS_COPY } from '@/lib/i18n-pages';
import { resolveCmsText, type SiteCmsContent } from '@/lib/cms-types';
import type { NewsItem } from '@/lib/db';

export function NewsEventsView({
  verifiedNews,
  cmsNews,
  contactEmail,
}: {
  verifiedNews: NewsItem[];
  cmsNews: SiteCmsContent['news'];
  contactEmail: string;
}) {
  const { locale } = useLanguage();
  const copy = NEWS_COPY[locale];
  const email = contactEmail || 'lab-psd@ittelkom-pwt.ac.id';
  const currentYear = new Date().getUTCFullYear();

  const pageEyebrow = resolveCmsText(cmsNews.eyebrow, locale, copy.eyebrow);
  const pageTitle = resolveCmsText(cmsNews.title, locale, copy.title);
  const pageDesc = resolveCmsText(cmsNews.description, locale, copy.description);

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

          {verifiedNews.length === 0 ? (
            <div className="mt-8 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="rounded-xl border border-slate-200 bg-white px-6 py-7">
                <p className="text-sm font-semibold text-ink">{copy.emptyTitle}</p>
                <p className="mt-2 text-xs leading-6 text-slate-500">{copy.emptyDesc}</p>
              </div>
              <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white px-6 py-7">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ocean">
                    {copy.stayInformed}
                  </p>
                  <p className="mt-2 text-sm font-medium text-ink">{copy.needSchedule}</p>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-4">
                  <a
                    href={`mailto:${email}?subject=Lab%20updates`}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-ocean hover:text-ink"
                  >
                    {copy.requestUpdates} <ArrowRight size={14} aria-hidden="true" />
                  </a>
                  <Link
                    href="/aspirasi"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-ocean"
                  >
                    {copy.aspirationLink} <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {verifiedNews.map((item) => {
                const parsedYear = Number.parseInt(String(item.year ?? ''), 10);
                const isPastEvent = !Number.isNaN(parsedYear) && parsedYear < currentYear;
                const rawHref = typeof item.href === 'string' ? item.href.trim() : '';
                const hasValidHref =
                  rawHref.length > 0 &&
                  rawHref !== '#' &&
                  /^(?:\/(?!\/)|https?:\/\/)/i.test(rawHref);

                const cardContent = (
                  <>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="flex h-[54px] w-[54px] shrink-0 flex-col items-center justify-center rounded-xl bg-mist">
                          <span className="text-lg font-semibold leading-5 text-ink">{item.date}</span>
                          <span className="mt-1 text-[11px] font-bold tracking-[0.12em] text-ocean">{item.month}</span>
                        </span>
                        <span className="text-[11px] font-medium text-slate-500">{item.year}</span>
                      </div>
                      {isPastEvent ? (
                        <span className="rounded border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-600">
                          {copy.archiveBadge}
                        </span>
                      ) : (
                        hasValidHref && <ArrowUpRight className="team-arrow text-slate-400" size={17} aria-hidden="true" />
                      )}
                    </div>
                    <span className="mt-6 inline-block text-[11px] font-bold tracking-[0.14em] text-ocean">
                      {item.category}
                    </span>
                    <h2 className="mt-2 break-words text-[15px] font-semibold leading-6 text-ink group-hover:text-ocean">
                      {item.title}
                    </h2>
                    {hasValidHref && (
                      <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-ocean">
                        {copy.learnMore} <ArrowRight size={13} aria-hidden="true" />
                      </span>
                    )}
                  </>
                );

                return hasValidHref ? (
                  <a
                    key={item.id || item.title}
                    href={rawHref}
                    className="group rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-ocean/40"
                  >
                    {cardContent}
                  </a>
                ) : (
                  <article
                    key={item.id || item.title}
                    className="rounded-xl border border-slate-200 bg-white p-6"
                  >
                    {cardContent}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
