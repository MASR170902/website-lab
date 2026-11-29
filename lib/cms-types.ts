export type CmsLocale = 'en' | 'id';

export interface LocalizedTextPair {
  en: string;
  id: string;
}

export interface PracticumCardCms {
  title: LocalizedTextPair;
  description: LocalizedTextPair;
  areas: LocalizedTextPair;
}

export interface MethodologyStepCms {
  title: LocalizedTextPair;
  desc: LocalizedTextPair;
}

export interface SiteCmsContent {
  global: {
    labNameLine1: LocalizedTextPair;
    labNameLine2: LocalizedTextPair;
    campus: LocalizedTextPair;
    email: string;
    instagramHandle: string;
    instagramUrl: string;
    faculty: LocalizedTextPair;
    building: LocalizedTextPair;
    city: LocalizedTextPair;
    footerTagline: LocalizedTextPair;
  };
  hero: {
    eyebrow: LocalizedTextPair;
    title: LocalizedTextPair;
    description: LocalizedTextPair;
    primaryCta: LocalizedTextPair;
    secondaryCta: LocalizedTextPair;
    location: LocalizedTextPair;
  };
  about: {
    eyebrow: LocalizedTextPair;
    heading: LocalizedTextPair;
    profileSummary: LocalizedTextPair;
    vision: LocalizedTextPair;
    mission: LocalizedTextPair;
  };
  practicum: {
    eyebrow: LocalizedTextPair;
    heading: LocalizedTextPair;
    description: LocalizedTextPair;
    docsTitle: LocalizedTextPair;
    docsDesc: LocalizedTextPair;
    cards: [PracticumCardCms, PracticumCardCms, PracticumCardCms];
  };
  research: {
    eyebrow: LocalizedTextPair;
    title: LocalizedTextPair;
    description: LocalizedTextPair;
    methodologyTitle: LocalizedTextPair;
    methodologyTag: string;
    methodologyHeadline: LocalizedTextPair;
    methodologyDesc: LocalizedTextPair;
    methodologySteps: [MethodologyStepCms, MethodologyStepCms, MethodologyStepCms];
    publicationsTitle: LocalizedTextPair;
  };
  team: {
    eyebrow: LocalizedTextPair;
    title: LocalizedTextPair;
    description: LocalizedTextPair;
    opportunityText: LocalizedTextPair;
  };
  news: {
    eyebrow: LocalizedTextPair;
    title: LocalizedTextPair;
    description: LocalizedTextPair;
  };
  contact: {
    eyebrow: LocalizedTextPair;
    title: LocalizedTextPair;
    description: LocalizedTextPair;
    cta: LocalizedTextPair;
  };
}

export const emptyPair = (): LocalizedTextPair => ({ en: '', id: '' });

export function createDefaultSiteCms(): SiteCmsContent {
  return {
    global: {
      labNameLine1: emptyPair(),
      labNameLine2: emptyPair(),
      campus: emptyPair(),
      email: 'lab-psd@ittelkom-pwt.ac.id',
      instagramHandle: '@pnslaboratory',
      instagramUrl:
        'https://www.instagram.com/pnslaboratory?utm_source=ig_web_button_share_sheet&psln=ZDNlZDc0MzIxNw==',
      faculty: emptyPair(),
      building: emptyPair(),
      city: emptyPair(),
      footerTagline: emptyPair(),
    },
    hero: {
      eyebrow: emptyPair(),
      title: emptyPair(),
      description: emptyPair(),
      primaryCta: emptyPair(),
      secondaryCta: emptyPair(),
      location: emptyPair(),
    },
    about: {
      eyebrow: emptyPair(),
      heading: emptyPair(),
      profileSummary: emptyPair(),
      vision: emptyPair(),
      mission: emptyPair(),
    },
    practicum: {
      eyebrow: emptyPair(),
      heading: emptyPair(),
      description: emptyPair(),
      docsTitle: emptyPair(),
      docsDesc: emptyPair(),
      cards: [
        { title: emptyPair(), description: emptyPair(), areas: emptyPair() },
        { title: emptyPair(), description: emptyPair(), areas: emptyPair() },
        { title: emptyPair(), description: emptyPair(), areas: emptyPair() },
      ],
    },
    research: {
      eyebrow: emptyPair(),
      title: emptyPair(),
      description: emptyPair(),
      methodologyTitle: emptyPair(),
      methodologyTag: 'FTE · TT 303',
      methodologyHeadline: emptyPair(),
      methodologyDesc: emptyPair(),
      methodologySteps: [
        { title: emptyPair(), desc: emptyPair() },
        { title: emptyPair(), desc: emptyPair() },
        { title: emptyPair(), desc: emptyPair() },
      ],
      publicationsTitle: emptyPair(),
    },
    team: {
      eyebrow: emptyPair(),
      title: emptyPair(),
      description: emptyPair(),
      opportunityText: emptyPair(),
    },
    news: {
      eyebrow: emptyPair(),
      title: emptyPair(),
      description: emptyPair(),
    },
    contact: {
      eyebrow: emptyPair(),
      title: emptyPair(),
      description: emptyPair(),
      cta: emptyPair(),
    },
  };
}

function asStr(val: unknown, maxLen: number): string {
  return typeof val === 'string' ? val.trim().slice(0, maxLen) : '';
}

function normalizePair(raw: unknown, maxLen = 2000): LocalizedTextPair {
  if (typeof raw === 'string') {
    const trimmed = raw.trim().slice(0, maxLen);
    return { en: trimmed, id: trimmed };
  }
  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    return {
      en: asStr(obj.en, maxLen),
      id: asStr(obj.id, maxLen),
    };
  }
  return emptyPair();
}

export function mergeSiteCmsContent(raw: unknown): SiteCmsContent {
  const base = createDefaultSiteCms();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Record<string, Record<string, unknown>>;

  const g = r.global ?? {};
  const rawEmail = asStr(g.email, 160);
  const email = /^[^\s<>@"'`]+@[^\s<>@"'`]+\.[^\s<>@"'`]+$/.test(rawEmail) ? rawEmail : '';
  const igHandle = asStr(g.instagramHandle, 80).replace(/[<>]/g, '');
  const rawIgUrl = asStr(g.instagramUrl, 400);
  let igUrl = '';
  if (rawIgUrl && !/[<>"'`\s]/.test(rawIgUrl)) {
    try {
      const parsedUrl = new URL(rawIgUrl);
      if (parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:') {
        igUrl = parsedUrl.toString();
      }
    } catch {
      igUrl = '';
    }
  }

  base.global = {
    labNameLine1: normalizePair(g.labNameLine1, 80),
    labNameLine2: normalizePair(g.labNameLine2, 80),
    campus: normalizePair(g.campus, 120),
    email: email || base.global.email,
    instagramHandle: igHandle || base.global.instagramHandle,
    instagramUrl: igUrl || base.global.instagramUrl,
    faculty: normalizePair(g.faculty, 160),
    building: normalizePair(g.building, 160),
    city: normalizePair(g.city, 120),
    footerTagline: normalizePair(g.footerTagline, 240),
  };

  const h = r.hero ?? {};
  base.hero = {
    eyebrow: normalizePair(h.eyebrow, 160),
    title: normalizePair(h.title, 240),
    description: normalizePair(h.description, 1000),
    primaryCta: normalizePair(h.primaryCta, 80),
    secondaryCta: normalizePair(h.secondaryCta, 80),
    location: normalizePair(h.location, 240),
  };

  const a = r.about ?? {};
  base.about = {
    eyebrow: normalizePair(a.eyebrow, 120),
    heading: normalizePair(a.heading, 240),
    profileSummary: normalizePair(a.profileSummary, 2500),
    vision: normalizePair(a.vision, 2000),
    mission: normalizePair(a.mission, 3000),
  };

  const p = r.practicum ?? {};
  const rawCards = Array.isArray(p.cards) ? p.cards : [];
  base.practicum = {
    eyebrow: normalizePair(p.eyebrow, 120),
    heading: normalizePair(p.heading, 240),
    description: normalizePair(p.description, 1500),
    docsTitle: normalizePair(p.docsTitle, 200),
    docsDesc: normalizePair(p.docsDesc, 500),
    cards: [0, 1, 2].map((i) => {
      const c = (rawCards[i] as Record<string, unknown> | undefined) ?? {};
      return {
        title: normalizePair(c.title, 160),
        description: normalizePair(c.description, 1000),
        areas: normalizePair(c.areas, 300),
      };
    }) as [PracticumCardCms, PracticumCardCms, PracticumCardCms],
  };

  const res = r.research ?? {};
  const rawSteps = Array.isArray(res.methodologySteps) ? res.methodologySteps : [];
  base.research = {
    eyebrow: normalizePair(res.eyebrow, 120),
    title: normalizePair(res.title, 200),
    description: normalizePair(res.description, 1000),
    methodologyTitle: normalizePair(res.methodologyTitle, 160),
    methodologyTag: asStr(res.methodologyTag, 80) || base.research.methodologyTag,
    methodologyHeadline: normalizePair(res.methodologyHeadline, 240),
    methodologyDesc: normalizePair(res.methodologyDesc, 1000),
    methodologySteps: [0, 1, 2].map((i) => {
      const s = (rawSteps[i] as Record<string, unknown> | undefined) ?? {};
      return {
        title: normalizePair(s.title, 160),
        desc: normalizePair(s.desc, 600),
      };
    }) as [MethodologyStepCms, MethodologyStepCms, MethodologyStepCms],
    publicationsTitle: normalizePair(res.publicationsTitle, 160),
  };

  const t = r.team ?? {};
  base.team = {
    eyebrow: normalizePair(t.eyebrow, 120),
    title: normalizePair(t.title, 200),
    description: normalizePair(t.description, 1000),
    opportunityText: normalizePair(t.opportunityText, 300),
  };

  const n = r.news ?? {};
  base.news = {
    eyebrow: normalizePair(n.eyebrow, 120),
    title: normalizePair(n.title, 200),
    description: normalizePair(n.description, 1000),
  };

  const c = r.contact ?? {};
  base.contact = {
    eyebrow: normalizePair(c.eyebrow, 120),
    title: normalizePair(c.title, 240),
    description: normalizePair(c.description, 1000),
    cta: normalizePair(c.cta, 80),
  };

  return base;
}

export function resolveCmsText(
  pair: LocalizedTextPair | undefined,
  locale: CmsLocale,
  fallback: string,
): string {
  if (!pair) return fallback;
  const primary = pair[locale]?.trim();
  if (primary) return primary;
  const otherLocale: CmsLocale = locale === 'en' ? 'id' : 'en';
  const secondary = pair[otherLocale]?.trim();
  if (secondary) return secondary;
  return fallback;
}
