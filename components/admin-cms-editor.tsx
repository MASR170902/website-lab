'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { CheckCircle2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HEADER_COPY, FOOTER_COPY } from '@/lib/i18n-shared';
import { HOME_COPY } from '@/lib/i18n-home';
import { TEAM_COPY, RESEARCH_COPY, NEWS_COPY } from '@/lib/i18n-pages';
import type { CmsLocale, LocalizedTextPair, SiteCmsContent } from '@/lib/cms-types';

type CmsTab = 'global' | 'hero' | 'about' | 'practicum' | 'research' | 'teamNews';

const TABS: { id: CmsTab; label: string; previewHref: string }[] = [
  { id: 'hero', label: 'Hero Beranda', previewHref: '/' },
  { id: 'about', label: 'Profil & Visi/Misi', previewHref: '/#about' },
  { id: 'practicum', label: 'Praktikum Beranda', previewHref: '/#practicum' },
  { id: 'research', label: 'Riset & Metodologi', previewHref: '/research' },
  { id: 'teamNews', label: 'Halaman Team & News', previewHref: '/team' },
  { id: 'global', label: 'Global, Kontak & Footer', previewHref: '/#contact' },
];

function LocalizedInput({
  label,
  value,
  editLocale,
  placeholder,
  multiline = false,
  rows = 3,
  hint,
  onChange,
}: {
  label: string;
  value: LocalizedTextPair;
  editLocale: CmsLocale;
  placeholder: string;
  multiline?: boolean;
  rows?: number;
  hint?: string;
  onChange: (next: LocalizedTextPair) => void;
}) {
  const current = value[editLocale];
  const update = (text: string) => onChange({ ...value, [editLocale]: text });

  return (
    <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
      <span className="flex items-center justify-between gap-2">
        <span>{label}</span>
        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-slate-500">
          {editLocale}
        </span>
      </span>
      {multiline ? (
        <textarea
          rows={rows}
          value={current}
          onChange={(e) => update(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-ink focus:border-ocean focus:outline-none"
        />
      ) : (
        <input
          type="text"
          value={current}
          onChange={(e) => update(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-ink focus:border-ocean focus:outline-none"
        />
      )}
      {hint && <span className="text-[11px] font-normal text-slate-500">{hint}</span>}
    </label>
  );
}

export function AdminCmsEditor({
  initialCms,
  action,
}: {
  initialCms: SiteCmsContent;
  action: (formData: FormData) => Promise<void>;
}) {
  const [cms, setCms] = useState<SiteCmsContent>(initialCms);
  const [activeTab, setActiveTab] = useState<CmsTab>('hero');
  const [editLocale, setEditLocale] = useState<CmsLocale>('en');
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const defaults = {
    header: HEADER_COPY[editLocale],
    footer: FOOTER_COPY[editLocale],
    ...HOME_COPY[editLocale],
    teamPage: TEAM_COPY[editLocale],
    researchPage: RESEARCH_COPY[editLocale],
    newsPage: NEWS_COPY[editLocale],
  };

  function handleSave(formData: FormData) {
    setSavedNotice(false);
    setErrorMsg(null);
    startTransition(async () => {
      try {
        await action(formData);
        setSavedNotice(true);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Gagal menyimpan perubahan konten.');
      }
    });
  }

  const activePreviewHref = TABS.find((t) => t.id === activeTab)?.previewHref || '/';

  return (
    <section className="mb-10 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-6">
      <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-semibold text-ink">Editor Konten Website (CMS)</h2>
          <p className="mt-1 text-sm text-slate-600">
            Ubah teks halaman utama, halaman khusus, kontak, dan info footer langsung dari sini. Kolom yang dikosongkan otomatis menggunakan teks bawaan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setEditLocale('en')}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                editLocale === 'en' ? 'bg-ocean text-white' : 'text-slate-600 hover:text-ink'
              }`}
            >
              Bahasa Inggris (EN)
            </button>
            <button
              type="button"
              onClick={() => setEditLocale('id')}
              className={`rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                editLocale === 'id' ? 'bg-ocean text-white' : 'text-slate-600 hover:text-ink'
              }`}
            >
              Bahasa Indonesia (ID)
            </button>
          </div>
          <Link
            href={activePreviewHref}
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-ocean hover:border-ocean"
          >
            Pratinjau <ExternalLink size={13} aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id);
              setSavedNotice(false);
            }}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-ocean text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-ocean/50 hover:text-ocean'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form action={handleSave} className="space-y-5 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <input type="hidden" name="cmsJson" value={JSON.stringify(cms)} />

        {activeTab === 'hero' && (
          <div className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              <LocalizedInput
                label="Hero Eyebrow"
                value={cms.hero.eyebrow}
                editLocale={editLocale}
                placeholder={defaults.hero.eyebrow}
                onChange={(eyebrow) => setCms({ ...cms, hero: { ...cms.hero, eyebrow } })}
              />
              <LocalizedInput
                label="Bar Lokasi Bawah Hero"
                value={cms.hero.location}
                editLocale={editLocale}
                placeholder={defaults.hero.location}
                onChange={(location) => setCms({ ...cms, hero: { ...cms.hero, location } })}
              />
            </div>
            <LocalizedInput
              label="Judul Utama Hero (H1)"
              value={cms.hero.title}
              editLocale={editLocale}
              placeholder={defaults.hero.title}
              onChange={(title) => setCms({ ...cms, hero: { ...cms.hero, title } })}
            />
            <LocalizedInput
              label="Deskripsi Hero"
              value={cms.hero.description}
              editLocale={editLocale}
              multiline
              rows={3}
              placeholder={defaults.hero.description}
              onChange={(description) => setCms({ ...cms, hero: { ...cms.hero, description } })}
            />
            <div className="grid gap-4 md:grid-cols-2">
              <LocalizedInput
                label="Teks Tombol Utama Hero"
                value={cms.hero.primaryCta}
                editLocale={editLocale}
                placeholder={defaults.hero.primaryCta}
                onChange={(primaryCta) => setCms({ ...cms, hero: { ...cms.hero, primaryCta } })}
              />
              <LocalizedInput
                label="Teks Tombol Sekunder Hero"
                value={cms.hero.secondaryCta}
                editLocale={editLocale}
                placeholder={defaults.hero.secondaryCta}
                onChange={(secondaryCta) => setCms({ ...cms, hero: { ...cms.hero, secondaryCta } })}
              />
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              <LocalizedInput
                label="Eyebrow Profil"
                value={cms.about.eyebrow}
                editLocale={editLocale}
                placeholder={defaults.about.eyebrow}
                onChange={(eyebrow) => setCms({ ...cms, about: { ...cms.about, eyebrow } })}
              />
              <LocalizedInput
                label="Judul Bagian About"
                value={cms.about.heading}
                editLocale={editLocale}
                placeholder={defaults.about.heading}
                onChange={(heading) => setCms({ ...cms, about: { ...cms.about, heading } })}
              />
            </div>
            <LocalizedInput
              label="Ringkasan Profil Laboratorium"
              value={cms.about.profileSummary}
              editLocale={editLocale}
              multiline
              rows={4}
              placeholder={`${defaults.about.defaultPara1}\n\n${defaults.about.defaultPara2}`}
              onChange={(profileSummary) =>
                setCms({ ...cms, about: { ...cms.about, profileSummary } })
              }
            />
            <div className="grid gap-4 md:grid-cols-2">
              <LocalizedInput
                label="Visi Laboratorium"
                value={cms.about.vision}
                editLocale={editLocale}
                multiline
                rows={4}
                placeholder={defaults.about.visionEmpty}
                onChange={(vision) => setCms({ ...cms, about: { ...cms.about, vision } })}
              />
              <LocalizedInput
                label="Misi Laboratorium (Satu poin per baris)"
                value={cms.about.mission}
                editLocale={editLocale}
                multiline
                rows={4}
                placeholder={defaults.about.missionEmpty}
                onChange={(mission) => setCms({ ...cms, about: { ...cms.about, mission } })}
              />
            </div>
          </div>
        )}

        {activeTab === 'practicum' && (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <LocalizedInput
                label="Eyebrow Praktikum"
                value={cms.practicum.eyebrow}
                editLocale={editLocale}
                placeholder={defaults.practicum.eyebrow}
                onChange={(eyebrow) => setCms({ ...cms, practicum: { ...cms.practicum, eyebrow } })}
              />
              <LocalizedInput
                label="Judul Bagian Praktikum"
                value={cms.practicum.heading}
                editLocale={editLocale}
                placeholder={defaults.practicum.heading}
                onChange={(heading) => setCms({ ...cms, practicum: { ...cms.practicum, heading } })}
              />
            </div>
            <LocalizedInput
              label="Deskripsi Utama Praktikum"
              value={cms.practicum.description}
              editLocale={editLocale}
              multiline
              rows={3}
              placeholder={defaults.practicum.description}
              onChange={(description) =>
                setCms({ ...cms, practicum: { ...cms.practicum, description } })
              }
            />

            <div className="grid gap-4 md:grid-cols-2">
              <LocalizedInput
                label="Judul Banner Dokumentasi"
                value={cms.practicum.docsTitle}
                editLocale={editLocale}
                placeholder={defaults.practicum.docsTitle}
                onChange={(docsTitle) =>
                  setCms({ ...cms, practicum: { ...cms.practicum, docsTitle } })
                }
              />
              <LocalizedInput
                label="Deskripsi Banner Dokumentasi"
                value={cms.practicum.docsDesc}
                editLocale={editLocale}
                placeholder={defaults.practicum.docsDesc}
                onChange={(docsDesc) =>
                  setCms({ ...cms, practicum: { ...cms.practicum, docsDesc } })
                }
              />
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              {[0, 1, 2].map((idx) => {
                const card = cms.practicum.cards[idx];
                const defCard = defaults.practicum.cards[idx];
                const updateCard = (patch: Partial<typeof card>) => {
                  const nextCards = [...cms.practicum.cards] as typeof cms.practicum.cards;
                  nextCards[idx] = { ...nextCards[idx], ...patch };
                  setCms({ ...cms, practicum: { ...cms.practicum, cards: nextCards } });
                };

                return (
                  <div key={idx} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-bold uppercase tracking-wider text-ocean">
                      Kartu Praktikum #{idx + 1}
                    </p>
                    <LocalizedInput
                      label="Judul Kartu"
                      value={card.title}
                      editLocale={editLocale}
                      placeholder={defCard.title}
                      onChange={(title) => updateCard({ title })}
                    />
                    <LocalizedInput
                      label="Deskripsi"
                      value={card.description}
                      editLocale={editLocale}
                      multiline
                      rows={3}
                      placeholder={defCard.description}
                      onChange={(description) => updateCard({ description })}
                    />
                    <LocalizedInput
                      label="Bidang Praktik"
                      value={card.areas}
                      editLocale={editLocale}
                      placeholder={defCard.areas}
                      onChange={(areas) => updateCard({ areas })}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'research' && (
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2">
              <LocalizedInput
                label="Eyebrow Halaman Research"
                value={cms.research.eyebrow}
                editLocale={editLocale}
                placeholder={defaults.researchPage.eyebrow}
                onChange={(eyebrow) => setCms({ ...cms, research: { ...cms.research, eyebrow } })}
              />
              <LocalizedInput
                label="Judul Halaman Research (H1)"
                value={cms.research.title}
                editLocale={editLocale}
                placeholder={defaults.researchPage.title}
                onChange={(title) => setCms({ ...cms, research: { ...cms.research, title } })}
              />
            </div>
            <LocalizedInput
              label="Deskripsi Halaman Research"
              value={cms.research.description}
              editLocale={editLocale}
              multiline
              rows={2}
              placeholder={defaults.researchPage.description}
              onChange={(description) =>
                setCms({ ...cms, research: { ...cms.research, description } })
              }
            />

            <div className="border-t border-slate-200 pt-4">
              <div className="grid gap-4 md:grid-cols-3">
                <LocalizedInput
                  label="Label Kartu Metodologi"
                  value={cms.research.methodologyTitle}
                  editLocale={editLocale}
                  placeholder={defaults.researchPage.methodologyTitle}
                  onChange={(methodologyTitle) =>
                    setCms({ ...cms, research: { ...cms.research, methodologyTitle } })
                  }
                />
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
                  <span>Tag Lokasi / Ruangan</span>
                  <input
                    type="text"
                    value={cms.research.methodologyTag}
                    onChange={(e) =>
                      setCms({
                        ...cms,
                        research: { ...cms.research, methodologyTag: e.target.value },
                      })
                    }
                    placeholder="FTE · TT 303"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-ink focus:border-ocean focus:outline-none"
                  />
                </label>
                <LocalizedInput
                  label="Judul Bagian Publikasi"
                  value={cms.research.publicationsTitle}
                  editLocale={editLocale}
                  placeholder={defaults.researchPage.publicationsTitle}
                  onChange={(publicationsTitle) =>
                    setCms({ ...cms, research: { ...cms.research, publicationsTitle } })
                  }
                />
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <LocalizedInput
                  label="Headline Metodologi"
                  value={cms.research.methodologyHeadline}
                  editLocale={editLocale}
                  placeholder={defaults.researchPage.methodologyHeadline}
                  onChange={(methodologyHeadline) =>
                    setCms({ ...cms, research: { ...cms.research, methodologyHeadline } })
                  }
                />
                <LocalizedInput
                  label="Deskripsi Metodologi"
                  value={cms.research.methodologyDesc}
                  editLocale={editLocale}
                  multiline
                  rows={2}
                  placeholder={defaults.researchPage.methodologyDesc}
                  onChange={(methodologyDesc) =>
                    setCms({ ...cms, research: { ...cms.research, methodologyDesc } })
                  }
                />
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-3">
                {[0, 1, 2].map((idx) => {
                  const step = cms.research.methodologySteps[idx];
                  const defStep = defaults.researchPage.methodologySteps[idx];
                  const updateStep = (patch: Partial<typeof step>) => {
                    const nextSteps = [
                      ...cms.research.methodologySteps,
                    ] as typeof cms.research.methodologySteps;
                    nextSteps[idx] = { ...nextSteps[idx], ...patch };
                    setCms({
                      ...cms,
                      research: { ...cms.research, methodologySteps: nextSteps },
                    });
                  };

                  return (
                    <div key={idx} className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs font-bold uppercase tracking-wider text-ocean">
                        Pilar Metodologi #{idx + 1}
                      </p>
                      <LocalizedInput
                        label="Judul Pilar"
                        value={step.title}
                        editLocale={editLocale}
                        placeholder={defStep.title}
                        onChange={(title) => updateStep({ title })}
                      />
                      <LocalizedInput
                        label="Penjelasan Singkat"
                        value={step.desc}
                        editLocale={editLocale}
                        multiline
                        rows={2}
                        placeholder={defStep.desc}
                        onChange={(desc) => updateStep({ desc })}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'teamNews' && (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-ocean">
                Halaman Team (/team)
              </p>
              <LocalizedInput
                label="Eyebrow Halaman Team"
                value={cms.team.eyebrow}
                editLocale={editLocale}
                placeholder={defaults.teamPage.eyebrow}
                onChange={(eyebrow) => setCms({ ...cms, team: { ...cms.team, eyebrow } })}
              />
              <LocalizedInput
                label="Judul Halaman Team (H1)"
                value={cms.team.title}
                editLocale={editLocale}
                placeholder={defaults.teamPage.title}
                onChange={(title) => setCms({ ...cms, team: { ...cms.team, title } })}
              />
              <LocalizedInput
                label="Deskripsi Halaman Team"
                value={cms.team.description}
                editLocale={editLocale}
                multiline
                rows={3}
                placeholder={defaults.teamPage.description}
                onChange={(description) => setCms({ ...cms, team: { ...cms.team, description } })}
              />
              <LocalizedInput
                label="Teks Banner Peluang Asisten"
                value={cms.team.opportunityText}
                editLocale={editLocale}
                placeholder={defaults.teamPage.opportunityText}
                onChange={(opportunityText) =>
                  setCms({ ...cms, team: { ...cms.team, opportunityText } })
                }
              />
            </div>

            <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-ocean">
                Halaman News &amp; Events (/news)
              </p>
              <LocalizedInput
                label="Eyebrow Halaman News"
                value={cms.news.eyebrow}
                editLocale={editLocale}
                placeholder={defaults.newsPage.eyebrow}
                onChange={(eyebrow) => setCms({ ...cms, news: { ...cms.news, eyebrow } })}
              />
              <LocalizedInput
                label="Judul Halaman News (H1)"
                value={cms.news.title}
                editLocale={editLocale}
                placeholder={defaults.newsPage.title}
                onChange={(title) => setCms({ ...cms, news: { ...cms.news, title } })}
              />
              <LocalizedInput
                label="Deskripsi Halaman News"
                value={cms.news.description}
                editLocale={editLocale}
                multiline
                rows={3}
                placeholder={defaults.newsPage.description}
                onChange={(description) => setCms({ ...cms, news: { ...cms.news, description } })}
              />
            </div>
          </div>
        )}

        {activeTab === 'global' && (
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-3">
              <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
                <span>Email Resmi Lab</span>
                <input
                  type="email"
                  value={cms.global.email}
                  onChange={(e) =>
                    setCms({ ...cms, global: { ...cms.global, email: e.target.value } })
                  }
                  placeholder="lab-psd@ittelkom-pwt.ac.id"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-ink focus:border-ocean focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
                <span>Handle Instagram</span>
                <input
                  type="text"
                  value={cms.global.instagramHandle}
                  onChange={(e) =>
                    setCms({ ...cms, global: { ...cms.global, instagramHandle: e.target.value } })
                  }
                  placeholder="@pnslaboratory"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-ink focus:border-ocean focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1.5 text-xs font-semibold text-slate-700">
                <span>URL Instagram</span>
                <input
                  type="url"
                  value={cms.global.instagramUrl}
                  onChange={(e) =>
                    setCms({ ...cms, global: { ...cms.global, instagramUrl: e.target.value } })
                  }
                  placeholder="https://www.instagram.com/pnslaboratory"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-normal text-ink focus:border-ocean focus:outline-none"
                />
              </label>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <LocalizedInput
                label="Nama Lab Header (Baris 1)"
                value={cms.global.labNameLine1}
                editLocale={editLocale}
                placeholder={defaults.header.labNameLine1}
                onChange={(labNameLine1) =>
                  setCms({ ...cms, global: { ...cms.global, labNameLine1 } })
                }
              />
              <LocalizedInput
                label="Nama Lab Header (Baris 2)"
                value={cms.global.labNameLine2}
                editLocale={editLocale}
                placeholder={defaults.header.labNameLine2}
                onChange={(labNameLine2) =>
                  setCms({ ...cms, global: { ...cms.global, labNameLine2 } })
                }
              />
              <LocalizedInput
                label="Subtitle Kampus (Header)"
                value={cms.global.campus}
                editLocale={editLocale}
                placeholder={defaults.header.campus}
                onChange={(campus) => setCms({ ...cms, global: { ...cms.global, campus } })}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-4">
              <LocalizedInput
                label="Fakultas (Footer)"
                value={cms.global.faculty}
                editLocale={editLocale}
                placeholder={defaults.footer.faculty}
                onChange={(faculty) => setCms({ ...cms, global: { ...cms.global, faculty } })}
              />
              <LocalizedInput
                label="Gedung / Kampus (Footer)"
                value={cms.global.building}
                editLocale={editLocale}
                placeholder={defaults.footer.building}
                onChange={(building) => setCms({ ...cms, global: { ...cms.global, building } })}
              />
              <LocalizedInput
                label="Kota (Footer)"
                value={cms.global.city}
                editLocale={editLocale}
                placeholder={defaults.footer.city}
                onChange={(city) => setCms({ ...cms, global: { ...cms.global, city } })}
              />
              <LocalizedInput
                label="Tagline Footer"
                value={cms.global.footerTagline}
                editLocale={editLocale}
                placeholder={defaults.footer.tagline}
                onChange={(footerTagline) =>
                  setCms({ ...cms, global: { ...cms.global, footerTagline } })
                }
              />
            </div>

            <div className="grid gap-4 border-t border-slate-200 pt-4 md:grid-cols-2">
              <LocalizedInput
                label="Eyebrow CTA Kontak"
                value={cms.contact.eyebrow}
                editLocale={editLocale}
                placeholder={defaults.contact.eyebrow}
                onChange={(eyebrow) => setCms({ ...cms, contact: { ...cms.contact, eyebrow } })}
              />
              <LocalizedInput
                label="Teks Tombol CTA Kontak"
                value={cms.contact.cta}
                editLocale={editLocale}
                placeholder={defaults.contact.cta}
                onChange={(cta) => setCms({ ...cms, contact: { ...cms.contact, cta } })}
              />
              <LocalizedInput
                label="Judul CTA Kontak"
                value={cms.contact.title}
                editLocale={editLocale}
                placeholder={defaults.contact.title}
                onChange={(title) => setCms({ ...cms, contact: { ...cms.contact, title } })}
              />
              <LocalizedInput
                label="Deskripsi CTA Kontak"
                value={cms.contact.description}
                editLocale={editLocale}
                multiline
                rows={2}
                placeholder={defaults.contact.description}
                onChange={(description) =>
                  setCms({ ...cms, contact: { ...cms.contact, description } })
                }
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
          <div className="flex items-center gap-2 text-xs">
            {savedNotice && (
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                <CheckCircle2 size={15} aria-hidden="true" />
                Konten tersimpan dan langsung disinkronkan ke website.
              </span>
            )}
            {errorMsg && <span className="font-semibold text-red-600">{errorMsg}</span>}
          </div>
          <Button type="submit" disabled={isPending}>
            {isPending ? 'Menyimpan...' : 'Simpan & Sinkronkan Konten'}
          </Button>
        </div>
      </form>
    </section>
  );
}
