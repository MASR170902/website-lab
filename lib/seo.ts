const FALLBACK_SITE_URL = 'https://testing.networkevolution.my.id';

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.SITE_URL?.trim() ||
    FALLBACK_SITE_URL;
  try {
    const parsed = new URL(raw.startsWith('http') ? raw : `https://${raw}`);
    return parsed.origin;
  } catch {
    return FALLBACK_SITE_URL;
  }
}

export const SITE_KEYWORDS = [
  'PNS Laboratory',
  'PNS Lab',
  'Programming and Network Security Laboratory',
  'Programming & Network Security Lab',
  'Laboratorium PNS',
  'Laboratorium Pemrograman dan Keamanan Jaringan',
  'Telkom University Purwokerto',
  'ITTelkom Purwokerto',
  'Network Security Lab Purwokerto',
  'PNS Lab TT 303',
];
