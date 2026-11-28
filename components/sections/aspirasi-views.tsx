'use client';

import Link from 'next/link';
import { ArrowLeft, Lock, MessageSquarePlus, ShieldCheck } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { AspirationForm } from '@/components/aspiration-form';
import { AspirationStatusLookup } from '@/components/aspiration-status-lookup';
import { useLanguage } from '@/components/language-provider';
import { ASPIRASI_COPY } from '@/lib/i18n-aspirasi';

export function AspirasiPageView() {
  const { locale, cmsGlobal } = useLanguage();
  const copy = ASPIRASI_COPY[locale];
  const contactEmail = cmsGlobal.email || 'lab-psd@ittelkom-pwt.ac.id';

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7f6] text-ink">
      <SiteHeader />

      <main id="main-content" className="flex-1 py-10 sm:py-14">
        <div className="mx-auto w-full max-w-[1040px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-ocean"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              {copy.backHome}
            </Link>
            <Link
              href="/aspirasi/status"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-ocean hover:border-ocean"
            >
              {copy.trackButton}
            </Link>
          </div>

          <header className="mt-5 border-b border-slate-200 pb-8">
            <span className="eyebrow">{copy.eyebrow}</span>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              {copy.title}
            </h1>
            <p className="mt-3 max-w-[680px] text-sm leading-7 text-slate-600 sm:text-base">
              {copy.description}
            </p>
          </header>

          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px] lg:items-start">
            <AspirationForm />

            <aside className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-ink">
                  <MessageSquarePlus className="h-4 w-4 text-ocean" aria-hidden="true" />
                  <span>{copy.workflowTitle}</span>
                </div>
                <ol className="mt-3 space-y-2.5 text-xs leading-5 text-slate-600">
                  {copy.workflowSteps.map((step) => (
                    <li key={step.lead}>
                      <strong className="text-ink">{step.lead}</strong> {step.text}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-ink">
                  <Lock className="h-4 w-4 text-ocean" aria-hidden="true" />
                  <span>{copy.anonTitle}</span>
                </div>
                <p className="mt-2.5 text-xs leading-5 text-slate-600">{copy.anonPara1}</p>
                <p className="mt-2 text-xs leading-5 text-slate-600">{copy.anonPara2}</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2.5 text-sm font-semibold text-ink">
                  <ShieldCheck className="h-4 w-4 text-ocean" aria-hidden="true" />
                  <span>{copy.urgentTitle}</span>
                </div>
                <p className="mt-2 text-xs leading-5 text-slate-600">
                  {copy.urgentPrefix}{' '}
                  <a
                    href={`mailto:${contactEmail}`}
                    className="font-semibold text-ocean underline underline-offset-2"
                  >
                    {contactEmail}
                  </a>
                  .
                </p>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

export function AspirasiStatusPageView() {
  const { locale } = useLanguage();
  const copy = ASPIRASI_COPY[locale].statusPage;

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7f6] text-ink">
      <SiteHeader />

      <main id="main-content" className="flex-1 py-10 sm:py-14">
        <div className="mx-auto w-full max-w-[760px] px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/aspirasi"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-ocean"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              {copy.backForm}
            </Link>
          </div>

          <header className="mt-5 border-b border-slate-200 pb-6">
            <span className="eyebrow">{copy.eyebrow}</span>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              {copy.title}
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">{copy.description}</p>
          </header>

          <div className="mt-8">
            <AspirationStatusLookup />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
