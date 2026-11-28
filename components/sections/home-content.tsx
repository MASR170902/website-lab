'use client';

import Link from 'next/link';
import Image from 'next/image';
import heroImage from '@/public/background.jpg';
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { useLanguage } from '@/components/language-provider';
import { HOME_COPY } from '@/lib/i18n-home';
import { resolveCmsText, type SiteCmsContent } from '@/lib/cms-types';

export function HomeContent({
  cms,
}: {
  cms: Pick<SiteCmsContent, 'hero' | 'about' | 'practicum' | 'contact' | 'global'>;
}) {
  const { locale } = useLanguage();
  const copy = HOME_COPY[locale];

  const heroEyebrow = resolveCmsText(cms.hero.eyebrow, locale, copy.hero.eyebrow);
  const heroTitle = resolveCmsText(cms.hero.title, locale, copy.hero.title);
  const heroDescription = resolveCmsText(cms.hero.description, locale, copy.hero.description);
  const heroPrimaryCta = resolveCmsText(cms.hero.primaryCta, locale, copy.hero.primaryCta);
  const heroSecondaryCta = resolveCmsText(cms.hero.secondaryCta, locale, copy.hero.secondaryCta);
  const heroLocation = resolveCmsText(cms.hero.location, locale, copy.hero.location);

  const aboutEyebrow = resolveCmsText(cms.about.eyebrow, locale, copy.about.eyebrow);
  const aboutHeading = resolveCmsText(cms.about.heading, locale, copy.about.heading);
  const aboutSummary = resolveCmsText(cms.about.profileSummary, locale, '');
  const visionText = resolveCmsText(cms.about.vision, locale, '');
  const missionText = resolveCmsText(cms.about.mission, locale, '');

  const practicumEyebrow = resolveCmsText(cms.practicum.eyebrow, locale, copy.practicum.eyebrow);
  const practicumHeading = resolveCmsText(cms.practicum.heading, locale, copy.practicum.heading);
  const practicumDescription = resolveCmsText(cms.practicum.description, locale, copy.practicum.description);
  const docsTitle = resolveCmsText(cms.practicum.docsTitle, locale, copy.practicum.docsTitle);
  const docsDesc = resolveCmsText(cms.practicum.docsDesc, locale, copy.practicum.docsDesc);

  const contactEyebrow = resolveCmsText(cms.contact.eyebrow, locale, copy.contact.eyebrow);
  const contactTitle = resolveCmsText(cms.contact.title, locale, copy.contact.title);
  const contactDesc = resolveCmsText(cms.contact.description, locale, copy.contact.description);
  const contactCta = resolveCmsText(cms.contact.cta, locale, copy.contact.cta);
  const contactEmail = cms.global.email || 'lab-psd@ittelkom-pwt.ac.id';

  return (
    <main id="main-content">
      <SiteHeader />

      <section className="hero-photo relative isolate min-h-[620px] overflow-hidden text-white md:min-h-[680px]">
        <Image
          src={heroImage}
          alt="Programming and Network Security Laboratory campus environment"
          fill
          priority
          fetchPriority="high"
          quality={55}
          sizes="(max-width: 768px) 100vw, 1440px"
          className="absolute inset-0 z-0 object-cover"
        />
        <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#0d2535]/80 via-[#103643]/60 to-[#123d45]/25" />
        <div className="container-wide relative z-20 flex min-h-[620px] items-center py-16 md:min-h-[680px]">
          <div className="max-w-[680px]">
            <p className="hero-enter mb-5 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-200">
              <span aria-hidden="true" className="h-[2px] w-6 bg-white/70" />
              {heroEyebrow}
            </p>
            <h1 className="hero-enter max-w-[660px] text-[clamp(34px,6vw,68px)] font-semibold leading-[1.06] tracking-[-0.04em]">
              {heroTitle}
            </h1>
            <p className="hero-enter-delay-1 mt-6 max-w-[540px] text-base leading-7 text-slate-200 md:text-[17px] md:leading-8">
              {heroDescription}
            </p>
            <div className="hero-enter-delay-2 mt-8 flex flex-wrap items-center gap-3">
              <Button
                asChild
                size="lg"
                variant="light"
                className="hero-research-button"
              >
                <Link href="/research">
                  {heroPrimaryCta} <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </Button>
              <a
                href="#about"
                className="inline-flex h-12 items-center gap-2 rounded-lg border border-white/30 bg-[#102b3a]/60 px-5 text-sm font-semibold text-white transition-colors hover:bg-[#102b3a]/85"
              >
                {heroSecondaryCta} <ArrowDown size={15} aria-hidden="true" />
              </a>
            </div>
            <p className="hero-enter-delay-2 mt-14 border-t border-white/20 pt-5 text-xs font-medium tracking-[0.02em] text-slate-200">
              {heroLocation}
            </p>
          </div>
        </div>
      </section>

      <section id="about" className="section-space border-b border-slate-100 bg-white">
        <div className="container-wide">
          <div className="grid gap-6 sm:gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-start">
            <div>
              <span className="eyebrow">{aboutEyebrow}</span>
              <h2 className="mt-4 w-full max-w-[440px] text-2xl font-semibold leading-tight tracking-[-0.04em] text-ink sm:mt-5 sm:text-3xl md:text-[40px]">
                {aboutHeading}
              </h2>
            </div>
            <div className="md:border-l md:border-slate-200 md:pl-10">
              {aboutSummary ? (
                <p className="whitespace-pre-line text-base leading-7 text-slate-600 text-pretty">
                  {aboutSummary}
                </p>
              ) : (
                <>
                  <p className="text-base leading-7 text-slate-600 text-pretty">
                    {copy.about.defaultPara1}
                  </p>
                  <p className="mt-4 text-base leading-7 text-slate-600 text-pretty">
                    {copy.about.defaultPara2}
                  </p>
                </>
              )}
            </div>
          </div>

          <div id="visi-misi" className="mt-10 grid gap-6 border-t border-slate-200 pt-9 md:grid-cols-2">
            <article className="rounded-xl border border-slate-200 bg-[#f8faf9] p-6">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ocean">
                {copy.about.visionTitle}
              </span>
              {visionText ? (
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-700">
                  {visionText}
                </p>
              ) : (
                <p className="mt-3 text-xs leading-6 text-slate-600">
                  {copy.about.visionEmpty}
                </p>
              )}
            </article>
            <article className="rounded-xl border border-slate-200 bg-[#f8faf9] p-6">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ocean">
                {copy.about.missionTitle}
              </span>
              {missionText ? (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
                  {missionText
                    .split('\n')
                    .map((line) => line.trim())
                    .filter(Boolean)
                    .map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs leading-6 text-slate-600">
                  {copy.about.missionEmpty}
                </p>
              )}
            </article>
          </div>

          <div className="mt-8">
            <Link
              href="/team"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-ocean hover:text-ink"
            >
              {copy.about.cta}{' '}
              <ArrowRight size={15} className="transition-transform duration-150 group-hover:translate-x-[3px]" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section id="practicum" className="section-space bg-mist">
        <div className="container-wide">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
            <div>
              <span className="eyebrow">{practicumEyebrow}</span>
              <h2 className="mt-5 max-w-[500px] text-3xl font-semibold leading-tight tracking-[-0.045em] text-ink md:text-[42px]">
                {practicumHeading}
              </h2>
            </div>
            <p className="max-w-[620px] text-sm leading-7 text-slate-600 text-pretty">
              {practicumDescription}
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {copy.practicum.cards.map((fallbackCard, idx) => {
              const cmsCard = cms.practicum.cards[idx];
              const cardTitle = resolveCmsText(cmsCard?.title, locale, fallbackCard.title);
              const cardDescription = resolveCmsText(
                cmsCard?.description,
                locale,
                fallbackCard.description,
              );
              const cardAreas = resolveCmsText(cmsCard?.areas, locale, fallbackCard.areas);

              return (
                <article
                  key={idx}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-ocean/40"
                >
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight text-ink">
                      {cardTitle}
                    </h3>
                    <p className="mt-3 text-[13px] leading-relaxed text-slate-600">
                      {cardDescription}
                    </p>
                  </div>
                  <div className="mt-6 border-t border-slate-200/80 pt-4">
                    <p className="text-xs leading-relaxed text-slate-600">
                      <span className="font-semibold text-ocean">{copy.practicum.areasLabel}</span>{' '}
                      <span>{cardAreas}</span>
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 sm:p-7">
            <div className="max-w-[550px]">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ocean">
                {copy.practicum.docsEyebrow}
              </span>
              <h3 className="mt-1 text-lg font-semibold text-ink">
                {docsTitle}
              </h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                {docsDesc}
              </p>
            </div>
            <Link
              href="/praktikum"
              className="inline-flex items-center gap-2 rounded-lg bg-ocean px-5 py-3 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#12586e] active:scale-[0.985]"
            >
              <BookOpen size={17} aria-hidden="true" />
              {copy.practicum.docsButton} <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <a
            href="#contact"
            className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-ocean"
          >
            {copy.practicum.askCta}{' '}
            <ArrowRight size={15} className="transition-transform duration-150 group-hover:translate-x-[3px]" aria-hidden="true" />
          </a>
        </div>
      </section>

      <section className="section-space border-t border-slate-200/70 bg-white">
        <div className="container-wide">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <span className="eyebrow">{copy.exploreHub.eyebrow}</span>
              <h2 className="mt-5 text-3xl font-semibold tracking-[-0.04em] text-ink md:text-[38px]">
                {copy.exploreHub.heading}
              </h2>
            </div>
            <p className="max-w-[500px] text-sm leading-6 text-slate-600 text-pretty">
              {copy.exploreHub.description}
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {copy.exploreHub.items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-[#f8faf9] p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-ocean/40"
              >
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ocean">
                    {item.label}
                  </span>
                  <h3 className="mt-2.5 text-lg font-semibold tracking-tight text-ink group-hover:text-ocean">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
                <span className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-ocean">
                  {item.cta}{' '}
                  <ArrowRight size={14} className="transition-transform duration-150 group-hover:translate-x-[3px]" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="bg-ink py-16 text-white md:py-[76px]">
        <div className="container-wide flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-300">
              <span aria-hidden="true" className="h-[2px] w-5 bg-white/50" /> {contactEyebrow}
            </span>
            <h2 className="mt-4 max-w-[610px] text-3xl font-semibold leading-tight tracking-[-0.04em] md:text-[40px]">
              {contactTitle}
            </h2>
            <p className="mt-3 max-w-[680px] text-sm leading-7 text-slate-300 text-pretty">
              {contactDesc}
            </p>
          </div>
          <Button
            asChild
            size="lg"
            variant="light"
            className="contact-cta-button shrink-0"
          >
            <a href={`mailto:${contactEmail}`}>
              {contactCta} <ArrowUpRight size={16} />
            </a>
          </Button>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
