import Link from "next/link";
import Image from "next/image";
import heroImage from "../public/background.jpg";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Cloud,
  Code,
  ExternalLink,
  Fingerprint,
  Lock,
  Network,
  Radio,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { RevealItem } from "@/components/reveal-item";

import { getDb, getLabProfileSettings, ORGANIZATION_GROUPS } from "@/lib/db";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const iconMap: Record<string, any> = { Network, Fingerprint, Radio, Lock, Code, Cloud };

export default async function Home() {
  const db = getDb();
  const labProfile = getLabProfileSettings();
  const researchAreas = db.researchAreas;
  const verifiedPublications = db.publications.filter(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (pub: any) =>
      pub.title &&
      pub.authors &&
      pub.journal &&
      !(pub.authors === "PNS Lab Research Group" && ["pub-1", "pub-2", "pub-3"].includes(pub.id)),
  );
  const verifiedNews = db.newsItems.filter(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (item: any) => item.title && !(typeof item.href === "string" && item.href.includes("example.edu")),
  );

  const organizationMembers = db.organizationMembers;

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
          quality={72}
          sizes="(max-width: 768px) 100vw, 1440px"
          className="absolute inset-0 z-0 object-cover"
        />
        <div className="absolute inset-0 z-10 bg-gradient-to-r from-[#0d2535]/80 via-[#103643]/60 to-[#123d45]/25" />
        <div className="container-wide relative z-20 flex min-h-[620px] items-center py-16 md:min-h-[680px]">
          <div className="max-w-[680px]">
            <p className="hero-enter mb-5 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-slate-200">
              <span aria-hidden="true" className="h-[2px] w-6 bg-white/70" />
              Researching a safer digital world
            </p>
            <h1 className="hero-enter max-w-[660px] text-[clamp(38px,6vw,68px)] font-semibold leading-[1.06] tracking-[-0.04em]">
              Securing the networks that connect us.
            </h1>
            <p className="hero-enter-delay-1 mt-6 max-w-[540px] text-base leading-7 text-slate-200 md:text-[17px] md:leading-8">
              PNS Lab is where real network and security problems get solved.
              Not simulations. Not textbook exercises. Actual systems, actual
              vulnerabilities, actual fixes — by students who mean it.
            </p>
            <div className="hero-enter-delay-2 mt-8 flex flex-wrap items-center gap-3">
              <Button
                asChild
                size="lg"
                variant="light"
                className="hero-research-button"
              >
                <a href="#research">
                  Explore Research <ArrowRight size={16} aria-hidden="true" />
                </a>
              </Button>
              <a
                href="#about"
                className="inline-flex h-12 items-center gap-2 rounded-lg border border-white/30 bg-[#102b3a]/60 px-5 text-sm font-semibold text-white transition-colors hover:bg-[#102b3a]/85"
              >
                Discover our lab <ArrowDown size={15} aria-hidden="true" />
              </a>
            </div>
            <p className="hero-enter-delay-2 mt-14 border-t border-white/20 pt-5 text-xs font-medium tracking-[0.02em] text-slate-200">
              Faculty of Electrical Engineering · Telkom University Purwokerto · Building TT 303
            </p>
          </div>
        </div>
      </section>

      <section id="about" className="section-space border-b border-slate-100 bg-white">
        <div className="container-wide">
          <div className="grid gap-6 sm:gap-8 md:grid-cols-[0.8fr_1.2fr] md:items-start">
            <div>
              <span className="eyebrow">Laboratory Profile</span>
              <h2 className="mt-4 sm:mt-5 w-full max-w-[440px] text-2xl font-semibold leading-tight tracking-[-0.04em] text-ink sm:text-3xl md:text-[40px]">
                Programming and network security. One lab.
              </h2>
            </div>
            <div className="md:border-l md:border-slate-200 md:pl-10">
              {labProfile.profileSummary ? (
                <p className="whitespace-pre-line text-base leading-7 text-slate-600 text-pretty">
                  {labProfile.profileSummary}
                </p>
              ) : (
                <>
                  <p className="text-base leading-7 text-slate-600 text-pretty">
                    PNS Lab is an academic research and practicum laboratory under the Faculty of
                    Electrical Engineering (FTE) at Telkom University Purwokerto (Building TT 303),
                    focused on programming and network security.
                  </p>
                  <p className="mt-4 text-base leading-7 text-slate-600 text-pretty">
                    The lab bridges foundational computing knowledge and hands-on security
                    practice so students build systems and understand how to defend them.
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="mt-10 grid gap-8 border-t border-slate-200 pt-9 md:grid-cols-2 md:gap-12">
            <article>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ocean">
                What we do
              </span>
              <p className="mt-3 text-sm leading-7 text-slate-600 text-pretty">
                Research here starts from concrete problems. Infrastructure
                that hasn&apos;t been hardened. Protocols that need testing.
                Tools that don&apos;t exist yet but should.
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600 text-pretty">
                From there, findings get documented, published, and turned
                into hands-on learning material. The cycle repeats. That&apos;s
                how the lab runs.
              </p>
            </article>
            <article>
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ocean">
                Our approach
              </span>
              <p className="mt-3 text-sm leading-7 text-slate-600 text-pretty">
                Members are trained to think like attackers. Not because the
                lab teaches anything reckless — but because understanding how
                something breaks is the only honest way to understand how to
                protect it.
              </p>
              <p className="mt-3 text-sm leading-7 text-slate-600 text-pretty">
                It&apos;s harder than sitting in a lecture. That&apos;s exactly
                why people join.
              </p>
            </article>
          </div>

          <div id="visi-misi" className="mt-10 grid gap-6 border-t border-slate-200 pt-9 md:grid-cols-2">
            <article className="rounded-xl border border-slate-200 bg-[#f8faf9] p-6">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ocean">
                Vision
              </span>
              {labProfile.vision ? (
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-700">
                  {labProfile.vision}
                </p>
              ) : (
                <p className="mt-3 text-xs leading-6 text-slate-600">
                  The official laboratory Vision statement will appear here once confirmed and saved by the lab administrator in the dashboard.
                </p>
              )}
            </article>
            <article className="rounded-xl border border-slate-200 bg-[#f8faf9] p-6">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ocean">
                Mission
              </span>
              {labProfile.mission ? (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
                  {labProfile.mission
                    .split('\n')
                    .map((line) => line.trim())
                    .filter(Boolean)
                    .map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs leading-6 text-slate-600">
                  The official laboratory Mission points will appear here once confirmed and saved by the lab administrator in the dashboard.
                </p>
              )}
            </article>
          </div>

          <div className="mt-8">
            <a
              href="#team"
              className="group inline-flex items-center gap-2 text-sm font-semibold text-ocean hover:text-ink"
            >
              Meet our community <ArrowRight size={15} className="transition-transform duration-150 group-hover:translate-x-[3px]" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section id="research" className="section-space bg-mist">
        <div className="container-wide">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <span className="eyebrow">RESEARCH &amp; PUBLICATIONS</span>
              <h2 className="mt-5 text-3xl font-semibold tracking-[-0.04em] text-ink md:text-[42px]">
                Research &amp; Publications
              </h2>
            </div>
            <p className="max-w-[520px] text-sm leading-6 text-slate-600 text-pretty">
              From algorithm design to network defense, we explore computing
              technologies, laboratory testbeds, and peer-reviewed outputs
              supporting reliable and secure digital systems.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {researchAreas.map(({ icon, title, description, tags }: any) => {
              const Icon = iconMap[icon] || Network;
              return (
                <article
                  key={title}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 transition-colors hover:border-ocean/40"
                >
                  <div>
                    <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-[#f4f7f6] text-ocean">
                      <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-lg font-semibold tracking-tight text-ink">
                      {title}
                    </h3>
                    <p className="mt-2.5 text-[13px] leading-relaxed text-slate-600">
                      {description}
                    </p>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-1.5 pt-2">
                    {tags.map((tag: string) => (
                      <span
                        key={tag}
                        className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                      >
                        {tag}
                      </span>
                    ))}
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
                  Laboratory Methodology
                </p>
                <span className="text-xs font-medium text-slate-500">FTE · TT 303</span>
              </div>
              <h3 className="mt-5 text-xl font-semibold tracking-tight text-ink">
                Designing networks that can withstand tomorrow&apos;s threats.
              </h3>
              <p className="mt-2.5 text-[13px] leading-6 text-slate-600 text-pretty">
                Our group investigates practical methods to detect threats earlier,
                limit systemic disruption, and validate resilient computing
                architectures in controlled laboratory testbeds.
              </p>
              <dl className="mt-6 divide-y divide-slate-200 border-t border-slate-200">
                <div className="py-4">
                  <dt className="text-sm font-semibold text-ink">Protocol &amp; Traffic Analysis</dt>
                  <dd className="mt-1 text-xs leading-5 text-slate-600">
                    Observing packet behavior, anomaly patterns, and protocol resilience on controlled testbeds.
                  </dd>
                </div>
                <div className="py-4">
                  <dt className="text-sm font-semibold text-ink">Cryptographic &amp; System Hardening</dt>
                  <dd className="mt-1 text-xs leading-5 text-slate-600">
                    Applying verifiable security controls, access boundaries, and secure configurations.
                  </dd>
                </div>
                <div className="pt-4">
                  <dt className="text-sm font-semibold text-ink">Reproducible Documentation</dt>
                  <dd className="mt-1 text-xs leading-5 text-slate-600">
                    Documenting laboratory findings, practicum modules, and technical evaluations systematically.
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ocean">
                    Knowledge Shared
                  </span>
                  <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-ink">
                    Latest Publications
                  </h3>
                </div>
                <a
                  href="mailto:lab-psd@ittelkom-pwt.ac.id?subject=Publication%20list"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-ocean hover:text-ink"
                >
                  Request via email <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>

              {verifiedPublications.length === 0 ? (
                <div className="pt-5">
                  <p className="text-sm font-medium text-ink">
                    No verified publications are listed yet.
                  </p>
                  <p className="mt-1 text-xs leading-6 text-slate-500">
                    Confirmed research papers and proceedings added by the lab administrator will appear here.
                  </p>
                  <div className="mt-6 space-y-3 border-t border-slate-200 pt-5">
                    {[
                      "Threat detection evaluated on live network traffic",
                      "Systems designed for practical laboratory deployment",
                      "Research outputs shared once verified and published",
                    ].map((point: string) => (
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
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {verifiedPublications.map((publication: any) => (
                    <article key={publication.id || publication.title} className="publication-row grid gap-3 py-5 sm:grid-cols-[120px_1fr_auto] sm:items-center sm:gap-5">
                      <div className="flex items-center gap-2">
                        <span className={`rounded-md px-2.5 py-1 text-[10px] font-bold tracking-[0.08em] ${publication.accent}`}>
                          {publication.type}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h4 className="break-words text-sm font-semibold leading-6 text-ink">
                          {publication.title}
                        </h4>
                        <p className="mt-1 break-words text-xs leading-5 text-slate-500">
                          {publication.authors} <span className="mx-1.5 text-slate-300">·</span> <em>{publication.journal}</em>
                        </p>
                      </div>
                      <div className="flex items-center justify-between sm:justify-end sm:gap-3">
                        <span className="text-xs font-medium text-slate-500">{publication.year}</span>
                        <a
                          href={`mailto:lab-psd@ittelkom-pwt.ac.id?subject=${encodeURIComponent(`Publication request: ${publication.title}`)}`}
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
      </section>

      <section id="practicum" className="section-space bg-white">
        <div className="container-wide">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
            <div>
              <span className="eyebrow">Learn by doing</span>
              <h2 className="mt-5 max-w-[500px] text-3xl font-semibold leading-tight tracking-[-0.045em] text-ink md:text-[42px]">
                Explore Technology at PNS Lab
              </h2>
            </div>
            <p className="max-w-[620px] text-sm leading-7 text-slate-600 text-pretty">
              PNS Lab bridges academic knowledge and practical experience across
              computing, networking, and applied technology. Through hands-on
              laboratory activities, students develop technical skills,
              strengthen analytical thinking, and explore how technology can be
              applied to real-world challenges.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Software & Computing",
                description:
                  "Build a strong foundation in programming, algorithms, and cloud computing. Develop problem-solving skills through practical exercises that turn computational concepts into working solutions.",
                areas: "Programming · Algorithms · Cloud Computing",
              },
              {
                title: "Networks, Signals & IoT",
                description:
                  "Explore computer networks, telecommunications, radio frequency systems, and digital signal processing. Gain practical experience in understanding connected systems, analyzing signals, and exploring IoT and automation technologies.",
                areas:
                  "Computer Networks · Telecommunications · Signal Processing · IoT & Automation",
              },
              {
                title: "Security & Applied Technologies",
                description:
                  "Discover data security, blockchain, and applied engineering through guided laboratory work. Develop a responsible approach to technology by emphasizing critical thinking, careful experimentation, and technical documentation.",
                areas:
                  "Data Security · Blockchain · Biomedical Engineering",
              },
            ].map((item) => (
              <article
                key={item.title}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-mist p-6 transition-colors hover:border-ocean/40"
              >
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-[13px] leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>
                <div className="mt-6 border-t border-slate-200/80 pt-4">
                  <p className="text-xs leading-relaxed text-slate-600">
                    <span className="font-semibold text-ocean">Areas of practice:</span>{" "}
                    <span>{item.areas}</span>
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-[#f4f7f6] p-6 sm:p-7">
            <div className="max-w-[550px]">
              <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-ocean">
                Documentation &amp; Modules
              </span>
              <h3 className="mt-1 text-lg font-semibold text-ink">
                PNS Lab Practicum Documentation
              </h3>
              <p className="mt-1 text-sm leading-6 text-slate-600">
                Access photo galleries of laboratory sessions, curriculum summaries, and official module guidebooks.
              </p>
            </div>
            <Link
              href="/praktikum"
              className="inline-flex items-center gap-2 rounded-lg bg-ocean px-5 py-3 text-sm font-semibold text-white transition-all duration-150 hover:bg-[#12586e] active:scale-[0.985]"
            >
              <BookOpen size={17} aria-hidden="true" />
              View Practicum Documentation <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>

          <a
            href="#contact"
            className="group mt-6 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-ocean"
          >
            Ask about the practicum <ArrowRight size={15} className="transition-transform duration-150 group-hover:translate-x-[3px]" aria-hidden="true" />
          </a>
        </div>
      </section>

      <section id="team" className="section-space border-t border-slate-100 bg-white">
        <div className="container-wide">
          <div className="mx-auto max-w-[640px] text-center">
            <span className="eyebrow">Organization Structure</span>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-ink md:text-[42px]">
              Lab Leadership &amp; Assistants
            </h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              Structure of lab leadership, administration, and research/practicum divisions
              at Programming &amp; Network Security Lab. Maintained by the lab administrator.
            </p>
          </div>

          {(() => {
            const groups = {
              kaur: organizationMembers.filter((member) => member.group === "kaur"),
              laboran: organizationMembers.filter((member) => member.group === "laboran"),
              coordinator: organizationMembers.filter((member) => member.group === "coordinator"),
              secretary: organizationMembers.filter((member) => member.group === "secretary"),
              treasurer: organizationMembers.filter((member) => member.group === "treasurer"),
              rnd: organizationMembers.filter((member) => member.group === "rnd"),
              hrd: organizationMembers.filter((member) => member.group === "hrd"),
              media: organizationMembers.filter((member) => member.group === "media"),
            };
            const ordered = (members: typeof organizationMembers) =>
              [...members].sort((first, second) => Number(second.isLeader) - Number(first.isLeader));

            const getRoleLabel = (
              member: (typeof organizationMembers)[number],
              group: keyof typeof groups,
            ) => {
              if (member.role) return member.role;
              if (member.isLeader) {
                if (group === "secretary") return "Lab Secretary";
                if (group === "treasurer") return "Lab Treasurer";
                if (["rnd", "hrd", "media"].includes(group)) return "Division Lead";
                return ORGANIZATION_GROUPS[group];
              }
              if (group === "secretary") return "Secretariat Member";
              if (group === "treasurer") return "Treasury Member";
              return "Lab Assistant";
            };

            const renderAssistantCard = (
              member: (typeof organizationMembers)[number],
              group: keyof typeof groups,
              index: number,
              featured = false,
            ) => {
              const displayRole = getRoleLabel(member, group);
              const hasName = member.name.trim().length > 0;

              return (
                <RevealItem
                  key={member.id}
                  delayMs={index * 75}
                  className={featured ? "w-full sm:w-[220px]" : "w-full sm:w-[200px]"}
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
                          <UserRound size={36} strokeWidth={1.3} className="text-slate-300 transition-colors group-hover:text-ocean/50" aria-hidden="true" />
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
              group: keyof typeof groups,
              members: typeof organizationMembers,
            ) => {
              const sortedMembers = ordered(members);
              const leader = sortedMembers.find((member) => member.isLeader);
              const groupTitle =
                leader?.groupTitle ||
                members.find((m) => m.groupTitle)?.groupTitle ||
                ORGANIZATION_GROUPS[group];

              return (
                <div key={group} className="rounded-xl border border-slate-200 bg-[#f8faf9] p-5 sm:p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                      {groupTitle}
                    </h3>
                    <span className="text-[11px] font-medium text-slate-500">
                      {sortedMembers.length} {sortedMembers.length === 1 ? "Position" : "Positions"}
                    </span>
                  </div>
                  <div className="flex flex-wrap justify-center gap-4">
                    {sortedMembers.map((member, index) => renderAssistantCard(member, group, index))}
                  </div>
                </div>
              );
            };

            const leadershipMembers = [
              ...groups.kaur.map((m) => ({ member: m, group: "kaur" as const })),
              ...groups.laboran.map((m) => ({ member: m, group: "laboran" as const })),
              ...groups.coordinator.map((m) => ({ member: m, group: "coordinator" as const })),
            ];

            return (
              <div className="mt-10 space-y-8">
                {/* Tier 1: Core Leadership & Coordinator */}
                {leadershipMembers.length > 0 && (
                  <div>
                    <p className="mb-4 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                      Core Leadership
                    </p>
                    <div className="flex flex-wrap justify-center gap-5">
                      {leadershipMembers.map(({ member, group }, index) =>
                        renderAssistantCard(member, group, index, true),
                      )}
                    </div>
                  </div>
                )}

                {/* Tier 2: Secretariat & Treasury */}
                <div className="grid gap-5 md:grid-cols-2">
                  {renderDivisionSection("secretary", groups.secretary)}
                  {renderDivisionSection("treasurer", groups.treasurer)}
                </div>

                {/* Tier 3: Functional Divisions */}
                <div className="space-y-5">
                  {renderDivisionSection("rnd", groups.rnd)}
                  {renderDivisionSection("hrd", groups.hrd)}
                  {renderDivisionSection("media", groups.media)}
                </div>
              </div>
            );
          })()}

          <div className="mt-10 rounded-xl border border-slate-200 bg-[#f4f7f6] px-6 py-5 md:flex md:items-center md:justify-between">
            <p className="text-sm font-medium text-ink">Interested in doing research or becoming a lab assistant?</p>
            <a href="#contact" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-ocean hover:text-ink md:mt-0">
              Explore opportunities <ArrowRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      <section id="news" className="section-space border-t border-slate-200/70 bg-[#f7f9f8]">
        <div className="container-wide">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <span className="eyebrow">From the lab</span>
              <h2 className="mt-5 text-3xl font-semibold tracking-[-0.04em] text-ink md:text-[42px]">
                News &amp; Events
              </h2>
            </div>
            <p className="max-w-[480px] text-sm leading-6 text-slate-600 text-pretty">
              Lab announcements, technical seminars, workshops, and assistant recruitment schedules consolidated in one stream.
            </p>
          </div>
          {verifiedNews.length === 0 ? (
            <div className="mt-8 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="rounded-xl border border-slate-200 bg-white px-6 py-7">
                <p className="text-sm font-semibold text-ink">
                  No confirmed announcements or events at this time.
                </p>
                <p className="mt-2 text-xs leading-6 text-slate-500">
                  Upcoming lab seminars, practicum announcements, workshops, and assistant recruitment updates added by the lab administrator will appear here.
                </p>
              </div>
              <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white px-6 py-7">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ocean">
                    Stay Informed
                  </p>
                  <p className="mt-2 text-sm font-medium text-ink">
                    Need lab schedule or event information?
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-4">
                  <a href="mailto:lab-psd@ittelkom-pwt.ac.id?subject=Lab%20updates" className="inline-flex items-center gap-1.5 text-xs font-semibold text-ocean hover:text-ink">
                    Request updates via email <ArrowRight size={14} aria-hidden="true" />
                  </a>
                  <Link href="/aspirasi" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-ocean">
                    Aspiration Space <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            (() => {
              const currentYear = new Date().getUTCFullYear();

              return (
                <div className="mt-8 grid gap-4 md:grid-cols-3">
                  {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                  {verifiedNews.map((item: any) => {
                    const parsedYear = Number.parseInt(String(item.year ?? ""), 10);
                    const isPastEvent = !Number.isNaN(parsedYear) && parsedYear < currentYear;
                    const hasValidHref =
                      typeof item.href === "string" && item.href.trim().length > 0 && item.href !== "#";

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
                              Archive
                            </span>
                          ) : (
                            hasValidHref && <ArrowUpRight className="team-arrow text-slate-400" size={17} aria-hidden="true" />
                          )}
                        </div>
                        <span className="mt-6 inline-block text-[11px] font-bold tracking-[0.14em] text-ocean">
                          {item.category}
                        </span>
                        <h3 className="mt-2 break-words text-[15px] font-semibold leading-6 text-ink group-hover:text-ocean">
                          {item.title}
                        </h3>
                        {hasValidHref && (
                          <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-ocean">
                            Learn more <ArrowRight size={13} aria-hidden="true" />
                          </span>
                        )}
                      </>
                    );

                    return hasValidHref ? (
                      <a
                        key={item.id || item.title}
                        href={item.href}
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
              );
            })()
          )}
        </div>
      </section>

      <section id="contact" className="bg-ink py-16 text-white md:py-[76px]">
        <div className="container-wide flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div>
            <span className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-300">
              <span aria-hidden="true" className="h-[2px] w-5 bg-white/50" /> Let&apos;s work together
            </span>
            <h2 className="mt-4 max-w-[610px] text-3xl font-semibold leading-tight tracking-[-0.04em] md:text-[40px]">
              Have a question or an idea to explore?
            </h2>
            <p className="mt-3 max-w-[680px] text-sm leading-7 text-slate-300 text-pretty">
              PNS Lab is open to research collaboration, industry partnerships,
              and students who are serious about learning network security
              from the inside out.
            </p>
          </div>
          <Button
            asChild
            size="lg"
            variant="light"
            className="contact-cta-button shrink-0"
          >
            <a href="mailto:lab-psd@ittelkom-pwt.ac.id">
              Get in touch <ArrowUpRight size={16} />
            </a>
          </Button>
        </div>
      </section>

      <footer className="bg-[#102330] py-12 text-white">
        <div className="container-wide">
          <div className="grid gap-10 border-b border-white/10 pb-10 md:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr]">
            <div>
              <Link
                href="/"
                aria-label="Programming Labs and Network Security Labs home"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-3 py-2"
              >
                <Image
                  src="/logo-programming.png"
                  alt="Logo Programming Lab"
                  width={120}
                  height={61}
                  sizes="88px"
                  loading="lazy"
                  className="h-12 w-auto max-w-[88px] object-contain"
                />
                <span aria-hidden="true" className="h-8 w-px bg-slate-200" />
                <Image
                  src="/logo-network-security.png"
                  alt="Logo Network Security Lab"
                  width={120}
                  height={74}
                  sizes="78px"
                  loading="lazy"
                  className="h-12 w-auto max-w-[78px] object-contain"
                />
              </Link>
              <p className="mt-5 max-w-[255px] text-xs leading-6 text-slate-400">
                Research that works in the real world.
              </p>
            </div>
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-white">Explore</h3>
              <div className="mt-5 flex flex-col gap-3 text-xs text-slate-400">
                <a href="#about" className="hover:text-white">About the lab</a>
                <a href="#research" className="hover:text-white">Research &amp; publications</a>
                <a href="#practicum" className="hover:text-white">Practicum</a>
                <a href="#team" className="hover:text-white">Our team</a>
                <a href="#news" className="hover:text-white">News &amp; events</a>
                <a href="/aspirasi" className="hover:text-white">Aspiration Space</a>
                <a href="/aspirasi/status" className="hover:text-white">Track Aspiration</a>
                <a href="#contact" className="hover:text-white">Contact</a>
              </div>
            </div>
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-white">Get in touch</h3>
              <div className="mt-5 flex flex-col gap-3 text-xs text-slate-400">
                <a href="mailto:lab-psd@ittelkom-pwt.ac.id" className="hover:text-white">lab-psd@ittelkom-pwt.ac.id</a>
                <span>Faculty of Electrical Engineering (FTE)</span>
                <span>Building TT 303, Telkom University Purwokerto</span>
                <span>Purwokerto, Indonesia</span>
              </div>
            </div>
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-[0.15em] text-white">Channels</h3>
              <div className="mt-5 flex flex-col gap-3 text-xs text-slate-400">
                <a href="https://www.instagram.com/pnslaboratory?utm_source=ig_web_button_share_sheet&psln=ZDNlZDc0MzIxNw==" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-white">Instagram (@pnslaboratory) <ArrowUpRight size={12} aria-hidden="true" /></a>
                <a href="/aspirasi" className="inline-flex items-center gap-2 hover:text-white">Aspiration Space <ArrowRight size={12} aria-hidden="true" /></a>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-3 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} Programming &amp; Network Security Lab. All rights reserved.</span>
            <span>Built for research, learning &amp; a safer internet.</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
