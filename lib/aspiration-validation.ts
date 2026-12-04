export const ASPIRATION_CATEGORIES = [
  'Akademik & Praktikum',
  'Fasilitas & Infrastruktur',
  'Keamanan & Sistem Lab',
  'Kegiatan & Riset',
  'Lainnya',
] as const;

export type AspirationCategory = (typeof ASPIRATION_CATEGORIES)[number];

export const ASPIRATION_CATEGORY_LABELS: Record<AspirationCategory, string> = {
  'Akademik & Praktikum': 'Academics & Practicum',
  'Fasilitas & Infrastruktur': 'Facilities & Infrastructure',
  'Keamanan & Sistem Lab': 'Lab Security & Systems',
  'Kegiatan & Riset': 'Activities & Research',
  Lainnya: 'Other',
};

export const ASPIRATION_ROLES = [
  'Mahasiswa',
  'Praktikan',
  'Asisten Laboratorium',
  'Dosen',
  'Laboran / Staf Laboratorium',
  'Koordinator / Kepala Lab',
  'Tenaga Kependidikan',
  'Lainnya',
] as const;

export type AspirationRole = (typeof ASPIRATION_ROLES)[number];

export const ASPIRATION_ROLE_LABELS: Record<AspirationRole, string> = {
  Mahasiswa: 'Student',
  Praktikan: 'Practicum Student',
  'Asisten Laboratorium': 'Lab Assistant',
  Dosen: 'Lecturer',
  'Laboran / Staf Laboratorium': 'Laboratory Staff',
  'Koordinator / Kepala Lab': 'Lab Coordinator / Head',
  'Tenaga Kependidikan': 'Administrative Staff',
  Lainnya: 'Other',
};

export const ASPIRATION_STATUSES = [
  'Baru',
  'Ditinjau',
  'Diproses',
  'Selesai',
] as const;

export type AspirationStatus = (typeof ASPIRATION_STATUSES)[number];

export const ASPIRATION_STATUS_LABELS: Record<AspirationStatus, string> = {
  Baru: 'New',
  Ditinjau: 'Under Review',
  Diproses: 'In Progress',
  Selesai: 'Resolved',
};

export const ASPIRATION_LIMITS = {
  titleMin: 5,
  titleMax: 150,
  detailsMin: 20,
  detailsMax: 2000,
  roleOtherMax: 60,
  nameMax: 100,
  contactMax: 120,
  notesMax: 2000,
  responseMax: 2000,
} as const;

export interface AspirationSubmissionInput {
  category: string;
  title: string;
  details: string;
  submitterRole?: string;
  submitterRoleOther?: string;
  isAnonymous: boolean;
  submitterName?: string;
  submitterContact?: string;
  honeypot?: string;
}

export interface ValidatedAspirationSubmission {
  category: AspirationCategory;
  title: string;
  details: string;
  submitterRole: AspirationRole | null;
  submitterRoleOther: string | null;
  isAnonymous: boolean;
  submitterName: string | null;
  submitterContact: string | null;
}

export interface AspirationValidationResult {
  valid: boolean;
  fieldErrors: Partial<
    Record<
      | 'category'
      | 'title'
      | 'details'
      | 'submitterRole'
      | 'submitterRoleOther'
      | 'submitterName'
      | 'submitterContact'
      | 'form',
      string
    >
  >;
  data?: ValidatedAspirationSubmission;
}

export function isAspirationCategory(value: string): value is AspirationCategory {
  return (ASPIRATION_CATEGORIES as readonly string[]).includes(value);
}

export function isAspirationRole(value: string): value is AspirationRole {
  return (ASPIRATION_ROLES as readonly string[]).includes(value);
}

export function isAspirationStatus(value: string): value is AspirationStatus {
  return (ASPIRATION_STATUSES as readonly string[]).includes(value);
}

function normalizeWhitespace(value: string): string {
  return value
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/\r\n/g, '\n')
    .trim();
}

export function validateAspirationSubmission(raw: unknown): AspirationValidationResult {
  if (typeof raw !== 'object' || raw === null) {
    return {
      valid: false,
      fieldErrors: { form: 'Format data pengajuan tidak valid.' },
    };
  }

  const input = raw as Record<string, unknown>;
  const fieldErrors: AspirationValidationResult['fieldErrors'] = {};

  const honeypotValue =
    (typeof input.honeypot === 'string' && input.honeypot.trim()) ||
    (typeof input.website === 'string' && input.website.trim()) ||
    '';
  if (honeypotValue.length > 0) {
    return {
      valid: false,
      fieldErrors: { form: 'Pengajuan tidak dapat diproses.' },
    };
  }

  const category = typeof input.category === 'string' ? input.category.trim() : '';
  if (!isAspirationCategory(category)) {
    fieldErrors.category = 'Pilih kategori aspirasi yang tersedia.';
  }

  const title = typeof input.title === 'string' ? normalizeWhitespace(input.title) : '';
  if (title.length < ASPIRATION_LIMITS.titleMin) {
    fieldErrors.title = `Judul minimal ${ASPIRATION_LIMITS.titleMin} karakter.`;
  } else if (title.length > ASPIRATION_LIMITS.titleMax) {
    fieldErrors.title = `Judul maksimal ${ASPIRATION_LIMITS.titleMax} karakter.`;
  }

  const details = typeof input.details === 'string' ? normalizeWhitespace(input.details) : '';
  if (details.length < ASPIRATION_LIMITS.detailsMin) {
    fieldErrors.details = `Detail aspirasi minimal ${ASPIRATION_LIMITS.detailsMin} karakter agar dapat ditindaklanjuti.`;
  } else if (details.length > ASPIRATION_LIMITS.detailsMax) {
    fieldErrors.details = `Detail aspirasi maksimal ${ASPIRATION_LIMITS.detailsMax} karakter.`;
  }

  const roleRaw = typeof input.submitterRole === 'string' ? input.submitterRole.trim() : '';
  let submitterRole: AspirationRole | null = null;
  let submitterRoleOther: string | null = null;

  if (roleRaw.length > 0) {
    if (!isAspirationRole(roleRaw)) {
      fieldErrors.submitterRole = 'Peran pengirim tidak valid.';
    } else {
      submitterRole = roleRaw;
      if (submitterRole === 'Lainnya') {
        const otherRaw =
          typeof input.submitterRoleOther === 'string'
            ? normalizeWhitespace(input.submitterRoleOther)
            : '';
        if (otherRaw.length > ASPIRATION_LIMITS.roleOtherMax) {
          fieldErrors.submitterRoleOther = `Keterangan peran lainnya maksimal ${ASPIRATION_LIMITS.roleOtherMax} karakter.`;
        } else if (otherRaw.length > 0) {
          submitterRoleOther = otherRaw;
        }
      }
    }
  }

  const isAnonymous = input.isAnonymous === true || input.isAnonymous === 'true' || input.isAnonymous === 'on';

  let submitterName: string | null = null;
  let submitterContact: string | null = null;

  // When anonymous is selected, strictly discard any personal name/contact
  if (!isAnonymous) {
    const nameRaw = typeof input.submitterName === 'string' ? normalizeWhitespace(input.submitterName) : '';
    const contactRaw = typeof input.submitterContact === 'string' ? normalizeWhitespace(input.submitterContact) : '';

    if (nameRaw.length > ASPIRATION_LIMITS.nameMax) {
      fieldErrors.submitterName = `Nama maksimal ${ASPIRATION_LIMITS.nameMax} karakter.`;
    } else if (nameRaw.length > 0) {
      submitterName = nameRaw;
    }

    if (contactRaw.length > ASPIRATION_LIMITS.contactMax) {
      fieldErrors.submitterContact = `Kontak maksimal ${ASPIRATION_LIMITS.contactMax} karakter.`;
    } else if (contactRaw.length > 0) {
      submitterContact = contactRaw;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    return { valid: false, fieldErrors };
  }

  return {
    valid: true,
    fieldErrors: {},
    data: {
      category: category as AspirationCategory,
      title,
      details,
      submitterRole,
      submitterRoleOther,
      isAnonymous,
      submitterName,
      submitterContact,
    },
  };
}

export interface AdminUpdateAspirationInput {
  status: string;
  internalNotes?: string;
  publicResponse?: string;
}

export interface ValidatedAdminUpdate {
  status: AspirationStatus;
  internalNotes: string | null;
  publicResponse: string | null;
}

export function validateAdminAspirationUpdate(raw: unknown): {
  valid: boolean;
  error?: string;
  data?: ValidatedAdminUpdate;
} {
  if (typeof raw !== 'object' || raw === null) {
    return { valid: false, error: 'Data pembaruan tidak valid.' };
  }

  const input = raw as Record<string, unknown>;
  const status = typeof input.status === 'string' ? input.status.trim() : '';
  if (!isAspirationStatus(status)) {
    return { valid: false, error: 'Status aspirasi tidak valid.' };
  }

  const notesRaw = typeof input.internalNotes === 'string' ? normalizeWhitespace(input.internalNotes) : '';
  if (notesRaw.length > ASPIRATION_LIMITS.notesMax) {
    return { valid: false, error: `Catatan internal maksimal ${ASPIRATION_LIMITS.notesMax} karakter.` };
  }

  const responseRaw = typeof input.publicResponse === 'string' ? normalizeWhitespace(input.publicResponse) : '';
  if (responseRaw.length > ASPIRATION_LIMITS.responseMax) {
    return { valid: false, error: `Tanggapan untuk pengirim maksimal ${ASPIRATION_LIMITS.responseMax} karakter.` };
  }

  return {
    valid: true,
    data: {
      status,
      internalNotes: notesRaw.length > 0 ? notesRaw : null,
      publicResponse: responseRaw.length > 0 ? responseRaw : null,
    },
  };
}
