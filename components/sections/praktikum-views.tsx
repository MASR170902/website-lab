'use client';

import Link from 'next/link';
import { ArrowLeft, ArrowRight, Calendar, Camera, FileText, Images } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { useLanguage } from '@/components/language-provider';
import { PRAKTIKUM_COPY } from '@/lib/i18n-pages';
import type { Praktikum } from '@/lib/db';

export function PraktikumListView({ praktikumList }: { praktikumList: Praktikum[] }) {
  const { locale } = useLanguage();
  const copy = PRAKTIKUM_COPY[locale];
  const dateLocale = locale === 'id' ? 'id-ID' : 'en-US';

  return (
    <div className="flex min-h-screen flex-col bg-[#fafbfc]">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        <section className="border-b border-slate-200 bg-white py-14">
          <div className="container-wide">
            <Link
              href="/"
              className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-ocean transition-colors hover:text-ink"
            >
              <ArrowLeft size={14} /> {copy.backHome}
            </Link>
            <div className="max-w-[720px]">
              <span className="eyebrow">{copy.eyebrow}</span>
              <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-ink md:text-5xl">
                {copy.title}
              </h1>
              <p className="mt-4 text-sm leading-7 text-slate-600 text-pretty sm:text-justify md:text-base">
                {copy.description}
              </p>
            </div>
          </div>
        </section>

        <section className="py-14">
          <div className="container-wide">
            {praktikumList.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#edf5f0] text-ocean">
                  <Images size={24} />
                </div>
                <h2 className="text-base font-semibold text-ink">{copy.emptyTitle}</h2>
                <p className="mt-1 max-w-sm text-xs text-slate-500">{copy.emptyDesc}</p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {praktikumList.map((item) => {
                  const paragraphs = item.deskripsi
                    .split(/\n+/)
                    .map((p) => p.trim())
                    .filter(Boolean);

                  return (
                    <article
                      key={item.id}
                      className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:border-ocean/40 hover:shadow-md"
                    >
                      <div>
                        {item.gambar.length > 0 && (
                          <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                            <img
                              src={item.gambar[0]}
                              alt={item.judul}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              loading="lazy"
                            />
                            {item.gambar.length > 1 && (
                              <span className="absolute bottom-3 right-3 rounded-lg bg-black/60 px-2 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
                                +{item.gambar.length - 1} {copy.morePhotos}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="p-6 md:p-7">
                          <div className="flex items-center justify-between gap-3">
                            <span className="rounded-lg bg-[#e8f1f5] px-3 py-1 text-xs font-bold tracking-wide text-[#176b87]">
                              {item.modul}
                            </span>
                            <div className="flex items-center gap-2 text-xs text-slate-400">
                              <span className="inline-flex items-center gap-1">
                                <Camera size={13} /> {item.gambar.length} {copy.photosLabel}
                              </span>
                              {item.pdfPath && <span>• {copy.pdfModule}</span>}
                            </div>
                          </div>

                          <h2 className="mt-4 text-xl font-semibold tracking-tight text-ink transition-colors group-hover:text-ocean">
                            {item.judul}
                          </h2>

                          <p className="mt-3 line-clamp-3 text-xs leading-6 text-slate-600">
                            {paragraphs[0] || item.deskripsi}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4 md:px-7">
                        <span className="text-[11px] font-medium text-slate-400">
                          {new Date(item.createdAt).toLocaleDateString(dateLocale, {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                        <Link
                          href={`/praktikum/${item.id}`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-ocean px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#12586e]"
                        >
                          {copy.viewDoc} <ArrowRight size={14} />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

export function PraktikumDetailView({ item }: { item: Praktikum }) {
  const { locale } = useLanguage();
  const copy = PRAKTIKUM_COPY[locale];
  const dateLocale = locale === 'id' ? 'id-ID' : 'en-US';

  const paragraphs = item.deskripsi
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const formattedDate = new Date(item.createdAt).toLocaleDateString(dateLocale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="flex min-h-screen flex-col bg-[#fafbfc]">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        <article className="py-12 md:py-16">
          <div className="container-wide max-w-[960px]">
            <Link
              href="/praktikum"
              className="mb-8 inline-flex items-center gap-2 text-xs font-semibold text-ocean transition-colors hover:text-ink"
            >
              <ArrowLeft size={14} /> {copy.backList}
            </Link>

            <header className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-lg bg-[#e8f1f5] px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#176b87]">
                    {item.modul}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                    <Calendar size={13} /> {formattedDate}
                  </span>
                </div>
                {item.pdfPath && (
                  <a
                    href={item.pdfPath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-ocean px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#12586e]"
                  >
                    <FileText size={16} />
                    {copy.downloadPdf}
                  </a>
                )}
              </div>

              <h1 className="mt-5 text-2xl font-bold tracking-[-0.035em] text-ink md:text-4xl">
                {item.judul}
              </h1>

              <div className="mt-8 space-y-4 border-t border-slate-100 pt-8">
                <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                  {copy.descHeading}
                </h2>
                {paragraphs.map((paragraph, index) => (
                  <p
                    key={index}
                    className="text-pretty text-sm leading-7 text-slate-700 hyphens-auto sm:text-justify md:text-base md:leading-8"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              {item.gambar.length > 0 && (
                <div className="mt-10 border-t border-slate-100 pt-8">
                  <div className="mb-6 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-slate-400">
                      <Camera size={14} /> {copy.galleryHeading} ({item.gambar.length} {copy.photosUnit})
                    </h2>
                    <span className="text-[11px] text-slate-400">{copy.enlargeHint}</span>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {item.gambar.map((imgSrc, imgIdx) => (
                      <a
                        key={imgIdx}
                        href={imgSrc}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm transition-all hover:border-ocean hover:shadow-md"
                      >
                        <img
                          src={imgSrc}
                          alt={`Activity documentation for ${item.judul} - photo ${imgIdx + 1}`}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          loading="lazy"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </header>
          </div>
        </article>
      </main>

      <SiteFooter />
    </div>
  );
}
