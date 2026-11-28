import type { Locale } from '@/components/language-provider';
import type { OrganizationGroup } from '@/lib/db';

export const RESEARCH_AREA_TRANSLATIONS: Record<
  string,
  { title: string; description: string; tags: Record<string, string> }
> = {
  'Network Security': {
    title: 'Keamanan Jaringan',
    description:
      'Mempelajari protokol jaringan, keamanan komunikasi, serta metode identifikasi kerentanan dan deteksi ancaman pada jaringan komputer.',
    tags: {
      'Network Protocols': 'Protokol Jaringan',
      'Threat Detection': 'Deteksi Ancaman',
      'Network Analysis': 'Analisis Jaringan',
    },
  },
  'Applied Cryptography & Blockchain': {
    title: 'Kriptografi Terapan & Blockchain',
    description:
      'Mengkaji teknik kriptografi dan teknologi blockchain untuk mendukung kerahasiaan data, integritas, autentikasi, serta transaksi digital yang aman.',
    tags: {
      Cryptography: 'Kriptografi',
      'Data Security': 'Keamanan Data',
      Blockchain: 'Blockchain',
    },
  },
  'Programming & Algorithm Design': {
    title: 'Pemrograman & Perancangan Algoritma',
    description:
      'Mengembangkan solusi perangkat lunak melalui perancangan algoritma, pemecahan masalah komputasional, serta evaluasi kebenaran dan efisiensi program.',
    tags: {
      'Software Development': 'Pengembangan Perangkat Lunak',
      'Algorithm Design': 'Perancangan Algoritma',
      'Computational Thinking': 'Berpikir Komputasional',
    },
  },
  'Secure Systems & Cloud Computing': {
    title: 'Sistem Aman & Komputasi Awan',
    description:
      'Menelaah keamanan sistem dan infrastruktur cloud dengan fokus pada konfigurasi aman, proteksi aplikasi, serta keandalan layanan digital.',
    tags: {
      'Cloud Security': 'Keamanan Cloud',
      'System Hardening': 'Penguatan Sistem',
      'Secure Applications': 'Aplikasi Aman',
    },
  },
};

export const DIVISION_TITLE_TRANSLATIONS: Record<OrganizationGroup, { en: string; id: string }> = {
  kaur: { en: 'Lab Head', id: 'Kepala Lab' },
  laboran: { en: 'Lab Technician', id: 'Laboran' },
  coordinator: { en: 'Lab Coordinator', id: 'Koordinator Lab' },
  secretary: { en: 'Secretariat', id: 'Sekretariat' },
  treasurer: { en: 'Treasury', id: 'Bendahara' },
  rnd: { en: 'R&D Division', id: 'Divisi R&D' },
  hrd: { en: 'Human Resources Division', id: 'Divisi SDM (HRD)' },
  media: { en: 'Media & Creative Division', id: 'Divisi Media & Kreatif' },
};

export function getLocalizedDivisionTitle(
  group: OrganizationGroup,
  customTitle: string | undefined,
  locale: Locale,
) {
  if (!customTitle) return DIVISION_TITLE_TRANSLATIONS[group][locale];
  const defaultEn = DIVISION_TITLE_TRANSLATIONS[group].en;
  if (customTitle.trim().toLowerCase() === defaultEn.toLowerCase()) {
    return DIVISION_TITLE_TRANSLATIONS[group][locale];
  }
  return customTitle;
}

export function getLocalizedRoleLabel(
  member: { role?: string; isLeader: boolean },
  group: OrganizationGroup,
  locale: Locale,
) {
  if (member.role) return member.role;
  if (member.isLeader) {
    if (group === 'secretary') return locale === 'id' ? 'Sekretaris Lab' : 'Lab Secretary';
    if (group === 'treasurer') return locale === 'id' ? 'Bendahara Lab' : 'Lab Treasurer';
    if (group === 'rnd' || group === 'hrd' || group === 'media') {
      return locale === 'id' ? 'Ketua Divisi' : 'Division Lead';
    }
    return DIVISION_TITLE_TRANSLATIONS[group][locale];
  }
  if (group === 'secretary') return locale === 'id' ? 'Anggota Sekretariat' : 'Secretariat Member';
  if (group === 'treasurer') return locale === 'id' ? 'Anggota Bendahara' : 'Treasury Member';
  return locale === 'id' ? 'Asisten Lab' : 'Lab Assistant';
}

export const TEAM_COPY = {
  en: {
    backHome: 'Back to Home',
    eyebrow: 'Organization Structure',
    title: 'Lab Leadership & Assistants',
    description:
      'Structure of lab leadership, administration, and research/practicum divisions at Programming & Network Security Lab. Maintained by the lab administrator.',
    coreLeadership: 'Core Leadership',
    positionSingular: 'Position',
    positionPlural: 'Positions',
    opportunityText: 'Interested in doing research or becoming a lab assistant?',
    opportunityCta: 'Explore opportunities',
  },
  id: {
    backHome: 'Kembali ke Beranda',
    eyebrow: 'Struktur Organisasi',
    title: 'Pimpinan & Asisten Lab',
    description:
      'Susunan pimpinan laboratorium, administrasi, dan divisi riset/praktikum di Programming & Network Security Lab. Dikelola oleh administrator laboratorium.',
    coreLeadership: 'Pimpinan Inti',
    positionSingular: 'Posisi',
    positionPlural: 'Posisi',
    opportunityText: 'Tertarik mengikuti riset atau bergabung sebagai asisten laboratorium?',
    opportunityCta: 'Hubungi kami untuk peluang',
  },
} as const;

export const RESEARCH_COPY = {
  en: {
    backHome: 'Back to Home',
    eyebrow: 'Research & Technical Focus',
    title: 'Research & Publications',
    description:
      'From algorithm design to network defense, we explore computing technologies, laboratory testbeds, and peer-reviewed outputs supporting reliable and secure digital systems.',
    methodologyTitle: 'Laboratory Methodology',
    methodologyTag: 'FTE · TT 303',
    methodologyHeadline: "Designing networks that can withstand tomorrow's threats.",
    methodologyDesc:
      'Our group investigates practical methods to detect threats earlier, limit systemic disruption, and validate resilient computing architectures in controlled laboratory testbeds.',
    methodologySteps: [
      {
        title: 'Protocol & Traffic Analysis',
        desc: 'Observing packet behavior, anomaly patterns, and protocol resilience on controlled testbeds.',
      },
      {
        title: 'Cryptographic & System Hardening',
        desc: 'Applying verifiable security controls, access boundaries, and secure configurations.',
      },
      {
        title: 'Reproducible Documentation',
        desc: 'Documenting laboratory findings, practicum modules, and technical evaluations systematically.',
      },
    ],
    publicationsEyebrow: 'Knowledge Shared',
    publicationsTitle: 'Latest Publications',
    requestEmail: 'Request via email',
    emptyPubsTitle: 'No verified publications are listed yet.',
    emptyPubsDesc:
      'Confirmed research papers and proceedings added by the lab administrator will appear here.',
    verificationPoints: [
      'Threat detection evaluated on live network traffic',
      'Systems designed for practical laboratory deployment',
      'Research outputs shared once verified and published',
    ],
  },
  id: {
    backHome: 'Kembali ke Beranda',
    eyebrow: 'Fokus Riset & Teknis',
    title: 'Riset & Publikasi',
    description:
      'Dari perancangan algoritma hingga pertahanan jaringan, kami mengeksplorasi teknologi komputasi, testbed laboratorium, dan luaran ilmiah terverifikasi untuk sistem digital yang andal dan aman.',
    methodologyTitle: 'Metodologi Laboratorium',
    methodologyTag: 'FTE · TT 303',
    methodologyHeadline: 'Merancang jaringan yang tangguh menghadapi ancaman masa depan.',
    methodologyDesc:
      'Tim kami mengkaji metode praktis untuk mendeteksi ancaman lebih awal, meminimalkan gangguan sistem, serta memvalidasi arsitektur komputasi yang tangguh pada testbed terkontrol.',
    methodologySteps: [
      {
        title: 'Analisis Protokol & Lalu Lintas',
        desc: 'Mengamati perilaku paket, pola anomali, dan ketahanan protokol pada testbed terkontrol.',
      },
      {
        title: 'Kriptografi & Penguatan Sistem',
        desc: 'Menerapkan kontrol keamanan terverifikasi, batasan akses, dan konfigurasi sistem yang aman.',
      },
      {
        title: 'Dokumentasi Reprodusibel',
        desc: 'Mendokumentasikan temuan laboratorium, modul praktikum, dan evaluasi teknis secara sistematis.',
      },
    ],
    publicationsEyebrow: 'Berbagi Pengetahuan',
    publicationsTitle: 'Publikasi Terbaru',
    requestEmail: 'Minta daftar via email',
    emptyPubsTitle: 'Belum ada publikasi terverifikasi yang ditampilkan.',
    emptyPubsDesc:
      'Karya ilmiah dan prosiding terkonfirmasi yang ditambahkan oleh administrator lab akan tampil di sini.',
    verificationPoints: [
      'Deteksi ancaman diuji pada lalu lintas jaringan nyata',
      'Sistem dirancang untuk penerapan praktis di laboratorium',
      'Luaran riset dibagikan setelah melalui proses verifikasi',
    ],
  },
} as const;

export const NEWS_COPY = {
  en: {
    backHome: 'Back to Home',
    eyebrow: 'From the Lab',
    title: 'News & Events',
    description:
      'Lab announcements, technical seminars, workshops, and assistant recruitment schedules consolidated in one stream.',
    emptyTitle: 'No confirmed announcements or events at this time.',
    emptyDesc:
      'Upcoming lab seminars, practicum announcements, workshops, and assistant recruitment updates added by the lab administrator will appear here.',
    stayInformed: 'Stay Informed',
    needSchedule: 'Need lab schedule or event information?',
    requestUpdates: 'Request updates via email',
    aspirationLink: 'Aspiration Space',
    archiveBadge: 'Archive',
    learnMore: 'Learn more',
  },
  id: {
    backHome: 'Kembali ke Beranda',
    eyebrow: 'Dari Laboratorium',
    title: 'Berita & Acara',
    description:
      'Pengumuman laboratorium, seminar teknis, workshop, serta informasi rekrutmen asisten dalam satu halaman terpadu.',
    emptyTitle: 'Belum ada pengumuman atau acara terkonfirmasi saat ini.',
    emptyDesc:
      'Jadwal seminar, pengumuman praktikum, workshop, dan rekrutmen asisten yang ditambahkan oleh administrator lab akan muncul di sini.',
    stayInformed: 'Tetap Terhubung',
    needSchedule: 'Butuh informasi jadwal kegiatan atau acara lab?',
    requestUpdates: 'Minta informasi via email',
    aspirationLink: 'Ruang Aspirasi',
    archiveBadge: 'Arsip',
    learnMore: 'Selengkapnya',
  },
} as const;

export const PRAKTIKUM_COPY = {
  en: {
    backHome: 'Back to Home',
    eyebrow: 'Activity Documentation',
    title: 'Practicum Documentation',
    description:
      'Documentation of laboratory practicum activities, hands-on explorations, and student guide materials at the Programming & Network Security Lab, Telkom University Purwokerto.',
    emptyTitle: 'No Practicum Documentation Yet',
    emptyDesc:
      'Practicum activity documentation will be published by lab administrators after sessions are completed.',
    morePhotos: 'more photos',
    photosLabel: 'photos',
    pdfModule: 'PDF Module',
    viewDoc: 'View Documentation',
    backList: 'Back to Practicum Documentation',
    downloadPdf: 'Download Module (PDF)',
    descHeading: 'Description & Activity Materials',
    galleryHeading: 'Photo Documentation',
    photosUnit: 'Photos',
    enlargeHint: 'Click photo to enlarge',
  },
  id: {
    backHome: 'Kembali ke Beranda',
    eyebrow: 'Dokumentasi Kegiatan',
    title: 'Dokumentasi Praktikum',
    description:
      'Dokumentasi kegiatan praktikum laboratorium, eksplorasi praktik langsung, dan materi panduan mahasiswa di Programming & Network Security Lab, Telkom University Purwokerto.',
    emptyTitle: 'Belum Ada Dokumentasi Praktikum',
    emptyDesc:
      'Dokumentasi kegiatan praktikum akan dipublikasikan oleh administrator lab setelah sesi praktikum selesai.',
    morePhotos: 'foto lainnya',
    photosLabel: 'foto',
    pdfModule: 'Modul PDF',
    viewDoc: 'Lihat Dokumentasi',
    backList: 'Kembali ke Dokumentasi Praktikum',
    downloadPdf: 'Unduh Modul (PDF)',
    descHeading: 'Deskripsi & Materi Kegiatan',
    galleryHeading: 'Dokumentasi Foto',
    photosUnit: 'Foto',
    enlargeHint: 'Klik foto untuk memperbesar',
  },
} as const;
