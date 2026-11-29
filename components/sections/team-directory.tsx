'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ArrowRight, UserRound } from 'lucide-react';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { RevealItem } from '@/components/reveal-item';
import { useLanguage } from '@/components/language-provider';
import {
  getLocalizedDivisionTitle,
  getLocalizedRoleLabel,
  TEAM_COPY,
} from '@/lib/i18n-pages';
import { resolveCmsText, type SiteCmsContent } from '@/lib/cms-types';
import type { OrganizationGroup, OrganizationMember } from '@/lib/db';

export function TeamDirectoryView({
  organizationMembers,
  cmsTeam,
  contactEmail,
}: {
  organizationMembers: OrganizationMember[];
  cmsTeam: SiteCmsContent['team'];
  contactEmail: string;
}) {
  const { locale } = useLanguage();
  const copy = TEAM_COPY[locale];

  const pageEyebrow = resolveCmsText(cmsTeam.eyebrow, locale, copy.eyebrow);
  const pageTitle = resolveCmsText(cmsTeam.title, locale, copy.title);
  const pageDesc = resolveCmsText(cmsTeam.description, locale, copy.description);
  const opportunityText = resolveCmsText(cmsTeam.opportunityText, locale, copy.opportunityText);

  const groups: Record<OrganizationGroup, OrganizationMember[]> = {
    kaur: organizationMembers.filter((member) => member.group === 'kaur'),
    laboran: organizationMembers.filter((member) => member.group === 'laboran'),
    coordinator: organizationMembers.filter((member) => member.group === 'coordinator'),
    secretary: organizationMembers.filter((member) => member.group === 'secretary'),
    treasurer: organizationMembers.filter((member) => member.group === 'treasurer'),
    rnd: organizationMembers.filter((member) => member.group === 'rnd'),
    hrd: organizationMembers.filter((member) => member.group === 'hrd'),
    media: organizationMembers.filter((member) => member.group === 'media'),
  };

  const ordered = (members: OrganizationMember[]) =>
    [...members].sort((first, second) => Number(second.isLeader) - Number(first.isLeader));

  const renderAssistantCard = (
    member: OrganizationMember,
    group: OrganizationGroup,
    index: number,
    featured = false,
  ) => {
    const displayRole = getLocalizedRoleLabel(member, group, locale);
    const hasName = member.name.trim().length > 0;

    return (
      <RevealItem
        key={member.id}
        delayMs={index * 75}
        className={featured ? 'w-full sm:w-[220px]' : 'w-full sm:w-[200px]'}
      >
        <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-ocean/50 hover:shadow-sm motion-reduce:transition-none motion-reduce:hover:translate-y-0">
          <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-slate-100 bg-[#f4f7f6]">
            {member.photo ? (
              <Image
                src={member.photo}
                alt={hasName ? `${member.name} portrait` : displayRole}
                fill
                sizes="(max-width: 640px) 100vw, 220px"
                className="object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.04] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                unoptimized
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <UserRound
                  size={36}
                  strokeWidth={1.3}
                  className="text-slate-300 transition-colors group-hover:text-ocean/50"
                  aria-hidden="true"
                />
              </div>
            )}
          </div>
          <div className="px-4 py-3.5 text-center">
            {hasName ? (
              <>
                <h3 className="break-words text-sm font-semibold leading-snug text-ink transition-colors group-hover:text-ocean">
                  {member.name}
                </h3>
                <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-ocean">
                  {displayRole}
                </p>
              </>
            ) : (
              <p className="py-1 text-xs font-semibold uppercase tracking-[0.08em] text-ocean">
                {displayRole}
              </p>
            )}
          </div>
        </article>
      </RevealItem>
    );
  };

  const renderDivisionSection = (
    group: OrganizationGroup,
    members: OrganizationMember[],
  ) => {
    const sortedMembers = ordered(members);
    const leader = sortedMembers.find((member) => member.isLeader);
    const customTitle = leader?.groupTitle || members.find((m) => m.groupTitle)?.groupTitle;
    const groupTitle = getLocalizedDivisionTitle(group, customTitle, locale);

    return (
      <div key={group} className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
            {groupTitle}
          </h2>
          <span className="text-[11px] font-medium text-slate-500">
            {sortedMembers.length}{' '}
            {sortedMembers.length === 1 ? copy.positionSingular : copy.positionPlural}
          </span>
        </div>
        <div className="flex flex-wrap justify-center gap-4">
          {sortedMembers.map((member, index) => renderAssistantCard(member, group, index))}
        </div>
      </div>
    );
  };

  const leadershipMembers = [
    ...groups.kaur.map((m) => ({ member: m, group: 'kaur' as const })),
    ...groups.laboran.map((m) => ({ member: m, group: 'laboran' as const })),
    ...groups.coordinator.map((m) => ({ member: m, group: 'coordinator' as const })),
  ];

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

          <div className="mt-10 space-y-8">
            {leadershipMembers.length > 0 && (
              <div>
                <h2 className="mb-4 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  {copy.coreLeadership}
                </h2>
                <div className="flex flex-wrap justify-center gap-5">
                  {leadershipMembers.map(({ member, group }, index) =>
                    renderAssistantCard(member, group, index, true),
                  )}
                </div>
              </div>
            )}

            <div className="grid gap-5 md:grid-cols-2">
              {renderDivisionSection('secretary', groups.secretary)}
              {renderDivisionSection('treasurer', groups.treasurer)}
            </div>

            <div className="space-y-5">
              {renderDivisionSection('rnd', groups.rnd)}
              {renderDivisionSection('hrd', groups.hrd)}
              {renderDivisionSection('media', groups.media)}
            </div>
          </div>

          <div className="mt-10 rounded-xl border border-slate-200 bg-white px-6 py-5 md:flex md:items-center md:justify-between">
            <p className="text-sm font-medium text-ink">{opportunityText}</p>
            <a
              href={`mailto:${contactEmail || 'lab-psd@ittelkom-pwt.ac.id'}?subject=Lab%20Opportunities`}
              className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-ocean hover:text-ink md:mt-0"
            >
              {copy.opportunityCta} <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
