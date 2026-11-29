import { createHash, createHmac, randomBytes, randomUUID } from 'node:crypto';
import { sqlite } from './drizzle';
import {
  ASPIRATION_ROLES,
  ASPIRATION_STATUSES,
  type AspirationCategory,
  type AspirationRole,
  type AspirationStatus,
  type ValidatedAdminUpdate,
  type ValidatedAspirationSubmission,
} from './aspiration-validation';

export interface MaskedAspirationRecord {
  id: string;
  referenceCode: string;
  category: AspirationCategory;
  title: string;
  details: string;
  submitterRole: AspirationRole | null;
  submitterRoleOther: string | null;
  isAnonymous: boolean;
  submitterDisplay: string;
  submitterContact: string | null;
  status: AspirationStatus;
  internalNotes: string | null;
  publicResponse: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AspirationHistoryRecord {
  id: string;
  aspirationId: string;
  previousStatus: string | null;
  newStatus: string;
  actor: string;
  note: string | null;
  createdAt: string;
}

export interface AspirationSummaryCounts {
  total: number;
  Baru: number;
  Ditinjau: number;
  Diproses: number;
  Selesai: number;
}

export type RoleSummaryCounts = Record<AspirationRole | 'Tidak disebutkan', number>;

export interface AdminAspirationListParams {
  q?: string;
  category?: string;
  status?: string;
  submitterRole?: string;
  dateFrom?: string;
  dateTo?: string;
  sort?: 'newest' | 'oldest' | 'status';
  page?: number;
  pageSize?: number;
}

export interface AdminAspirationListResult {
  items: MaskedAspirationRecord[];
  counts: AspirationSummaryCounts;
  roleCounts: RoleSummaryCounts;
  pagination: {
    page: number;
    pageSize: number;
    totalFiltered: number;
    totalPages: number;
  };
}

interface AspirationRow {
  id: string;
  reference_code: string;
  category: string;
  title: string;
  details: string;
  submitter_role: string | null;
  submitter_role_other: string | null;
  is_anonymous: number;
  submitter_name: string | null;
  submitter_contact: string | null;
  status: string;
  internal_notes: string | null;
  public_response: string | null;
  created_at: string;
  updated_at: string;
}

interface HistoryRow {
  id: string;
  aspiration_id: string;
  previous_status: string | null;
  new_status: string;
  actor: string;
  note: string | null;
  created_at: string;
}

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_SUBMISSIONS = 5;
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

const globalForSalt = globalThis as unknown as {
  __pnsHashSalt?: string;
};

function getHashSalt(): string {
  const configured = process.env.ADMIN_SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (!globalForSalt.__pnsHashSalt) {
    globalForSalt.__pnsHashSalt = randomBytes(32).toString('hex');
  }
  return globalForSalt.__pnsHashSalt;
}

export function hashClientIdentifier(clientIp: string): string {
  return createHmac('sha256', getHashSalt())
    .update(clientIp.trim() || 'unknown')
    .digest('hex');
}

export function buildSubmissionFingerprint(
  data: ValidatedAspirationSubmission,
  rateLimitHash: string,
): string {
  const normalized = [
    data.category,
    data.title.toLowerCase(),
    data.details.toLowerCase(),
    rateLimitHash,
  ].join('|');
  return createHash('sha256').update(normalized).digest('hex');
}

export function generateReferenceCode(): string {
  const now = new Date();
  const y = now.getUTCFullYear().toString();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const suffix = randomBytes(3).toString('hex').toUpperCase();
  return `PNS-ASP-${y}${m}${d}-${suffix}`;
}

export function maskAspirationRow(row: AspirationRow): MaskedAspirationRecord {
  const isAnonymous = Boolean(row.is_anonymous);
  return {
    id: row.id,
    referenceCode: row.reference_code,
    category: row.category as AspirationCategory,
    title: row.title,
    details: row.details,
    submitterRole: (row.submitter_role as AspirationRole) || null,
    submitterRoleOther: row.submitter_role === 'Lainnya' ? row.submitter_role_other : null,
    isAnonymous,
    submitterDisplay: isAnonymous ? 'Anonim' : row.submitter_name || 'Tidak disebutkan',
    submitterContact: isAnonymous ? null : row.submitter_contact,
    status: row.status as AspirationStatus,
    internalNotes: row.internal_notes,
    publicResponse: row.public_response,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function createAspirationSubmission(
  data: ValidatedAspirationSubmission,
  clientIp: string,
): { ok: true; referenceCode: string; createdAt: string } | { ok: false; code: 'RATE_LIMIT' | 'DUPLICATE'; message: string } {
  const rateLimitHash = hashClientIdentifier(clientIp);
  const fingerprint = buildSubmissionFingerprint(data, rateLimitHash);
  const nowMs = Date.now();
  const nowIso = new Date(nowMs).toISOString();

  const rateWindowStart = new Date(nowMs - RATE_LIMIT_WINDOW_MS).toISOString();
  const recentCountRow = sqlite
    .prepare(
      'SELECT COUNT(*) as count FROM aspirations WHERE rate_limit_hash = ? AND created_at >= ?',
    )
    .get(rateLimitHash, rateWindowStart) as { count: number };

  if (recentCountRow.count >= RATE_LIMIT_MAX_SUBMISSIONS) {
    return {
      ok: false,
      code: 'RATE_LIMIT',
      message: 'Batas pengajuan sementara tercapai. Silakan tunggu beberapa menit sebelum mengirim lagi.',
    };
  }

  const duplicateWindowStart = new Date(nowMs - DUPLICATE_WINDOW_MS).toISOString();
  const duplicateRow = sqlite
    .prepare(
      'SELECT id FROM aspirations WHERE submission_fingerprint = ? AND created_at >= ? LIMIT 1',
    )
    .get(fingerprint, duplicateWindowStart) as { id: string } | undefined;

  if (duplicateRow) {
    return {
      ok: false,
      code: 'DUPLICATE',
      message: 'Aspirasi yang sama baru saja dikirim. Gunakan kode referensi sebelumnya atau ubah isi pengajuan.',
    };
  }

  const id = `asp-${randomUUID()}`;
  const referenceCode = generateReferenceCode();
  const historyId = `hist-${randomUUID()}`;

  // Enforce anonymity at persistence boundary as defense-in-depth
  const persistedName = data.isAnonymous ? null : data.submitterName;
  const persistedContact = data.isAnonymous ? null : data.submitterContact;
  const persistedRoleOther = data.submitterRole === 'Lainnya' ? data.submitterRoleOther : null;

  const insertTransaction = sqlite.transaction(() => {
    sqlite
      .prepare(
        `INSERT INTO aspirations (
          id, reference_code, category, title, details, submitter_role, submitter_role_other,
          is_anonymous, submitter_name, submitter_contact, status,
          internal_notes, public_response, submission_fingerprint, rate_limit_hash,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Baru', NULL, NULL, ?, ?, ?, ?)`,
      )
      .run(
        id,
        referenceCode,
        data.category,
        data.title,
        data.details,
        data.submitterRole,
        persistedRoleOther,
        data.isAnonymous ? 1 : 0,
        persistedName,
        persistedContact,
        fingerprint,
        rateLimitHash,
        nowIso,
        nowIso,
      );

    sqlite
      .prepare(
        `INSERT INTO aspiration_history (
          id, aspiration_id, previous_status, new_status, actor, note, created_at
        ) VALUES (?, ?, NULL, 'Baru', 'system:submission', 'Aspirasi diterima oleh sistem.', ?)`,
      )
      .run(historyId, id, nowIso);
  });

  insertTransaction();

  return { ok: true, referenceCode, createdAt: nowIso };
}

export function getAspirationSummaryCounts(): AspirationSummaryCounts {
  const rows = sqlite
    .prepare('SELECT status, COUNT(*) as count FROM aspirations GROUP BY status')
    .all() as { status: string; count: number }[];

  const counts: AspirationSummaryCounts = {
    total: 0,
    Baru: 0,
    Ditinjau: 0,
    Diproses: 0,
    Selesai: 0,
  };

  for (const row of rows) {
    counts.total += row.count;
    if ((ASPIRATION_STATUSES as readonly string[]).includes(row.status)) {
      counts[row.status as AspirationStatus] = row.count;
    }
  }

  return counts;
}

export function getAspirationRoleCounts(): RoleSummaryCounts {
  const rows = sqlite
    .prepare('SELECT submitter_role, COUNT(*) as count FROM aspirations GROUP BY submitter_role')
    .all() as { submitter_role: string | null; count: number }[];

  const roleCounts: RoleSummaryCounts = {
    Mahasiswa: 0,
    Praktikan: 0,
    'Asisten Laboratorium': 0,
    Dosen: 0,
    'Laboran / Staf Laboratorium': 0,
    'Koordinator / Kepala Lab': 0,
    'Tenaga Kependidikan': 0,
    Lainnya: 0,
    'Tidak disebutkan': 0,
  };

  for (const row of rows) {
    if (!row.submitter_role) {
      roleCounts['Tidak disebutkan'] += row.count;
    } else if ((ASPIRATION_ROLES as readonly string[]).includes(row.submitter_role)) {
      roleCounts[row.submitter_role as AspirationRole] += row.count;
    } else {
      roleCounts['Tidak disebutkan'] += row.count;
    }
  }

  return roleCounts;
}

export function listAspirationsForAdmin(
  params: AdminAspirationListParams,
): AdminAspirationListResult {
  const whereClauses: string[] = [];
  const sqlParams: (string | number)[] = [];

  if (params.q && params.q.trim().length > 0) {
    const pattern = `%${params.q.trim()}%`;
    whereClauses.push(
      '(reference_code LIKE ? OR title LIKE ? OR details LIKE ? OR submitter_role_other LIKE ?)',
    );
    sqlParams.push(pattern, pattern, pattern, pattern);
  }

  if (params.category && params.category !== 'ALL') {
    whereClauses.push('category = ?');
    sqlParams.push(params.category);
  }

  if (params.status && params.status !== 'ALL') {
    whereClauses.push('status = ?');
    sqlParams.push(params.status);
  }

  if (params.submitterRole && params.submitterRole !== 'ALL') {
    if (params.submitterRole === 'UNSPECIFIED') {
      whereClauses.push('(submitter_role IS NULL OR submitter_role = \'\')');
    } else {
      whereClauses.push('submitter_role = ?');
      sqlParams.push(params.submitterRole);
    }
  }

  if (params.dateFrom && /^\d{4}-\d{2}-\d{2}$/.test(params.dateFrom)) {
    whereClauses.push('created_at >= ?');
    sqlParams.push(`${params.dateFrom}T00:00:00.000Z`);
  }

  if (params.dateTo && /^\d{4}-\d{2}-\d{2}$/.test(params.dateTo)) {
    whereClauses.push('created_at <= ?');
    sqlParams.push(`${params.dateTo}T23:59:59.999Z`);
  }

  const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

  let orderBySql = 'ORDER BY created_at DESC';
  if (params.sort === 'oldest') {
    orderBySql = 'ORDER BY created_at ASC';
  } else if (params.sort === 'status') {
    orderBySql = `ORDER BY CASE status
      WHEN 'Baru' THEN 1
      WHEN 'Ditinjau' THEN 2
      WHEN 'Diproses' THEN 3
      WHEN 'Selesai' THEN 4
      ELSE 5 END, created_at DESC`;
  }

  const pageSize = Math.min(Math.max(params.pageSize ?? 10, 1), 50);
  const requestedPage = Math.max(params.page ?? 1, 1);

  const countRow = sqlite
    .prepare(`SELECT COUNT(*) as total FROM aspirations ${whereSql}`)
    .get(...sqlParams) as { total: number };

  const totalFiltered = countRow.total;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const page = Math.min(requestedPage, totalPages);
  const offset = (page - 1) * pageSize;

  const rows = sqlite
    .prepare(
      `SELECT id, reference_code, category, title, details, submitter_role, submitter_role_other,
              is_anonymous, submitter_name, submitter_contact, status,
              internal_notes, public_response, created_at, updated_at
       FROM aspirations
       ${whereSql}
       ${orderBySql}
       LIMIT ? OFFSET ?`,
    )
    .all(...sqlParams, pageSize, offset) as AspirationRow[];

  return {
    items: rows.map(maskAspirationRow),
    counts: getAspirationSummaryCounts(),
    roleCounts: getAspirationRoleCounts(),
    pagination: {
      page,
      pageSize,
      totalFiltered,
      totalPages,
    },
  };
}

export function getAspirationDetailForAdmin(id: string): {
  item: MaskedAspirationRecord;
  history: AspirationHistoryRecord[];
} | null {
  const row = sqlite
    .prepare(
      `SELECT id, reference_code, category, title, details, submitter_role, submitter_role_other,
              is_anonymous, submitter_name, submitter_contact, status,
              internal_notes, public_response, created_at, updated_at
       FROM aspirations WHERE id = ?`,
    )
    .get(id) as AspirationRow | undefined;

  if (!row) return null;

  const historyRows = sqlite
    .prepare(
      `SELECT id, aspiration_id, previous_status, new_status, actor, note, created_at
       FROM aspiration_history
       WHERE aspiration_id = ?
       ORDER BY created_at DESC`,
    )
    .all(id) as HistoryRow[];

  return {
    item: maskAspirationRow(row),
    history: historyRows.map((h) => ({
      id: h.id,
      aspirationId: h.aspiration_id,
      previousStatus: h.previous_status,
      newStatus: h.new_status,
      actor: h.actor,
      note: h.note,
      createdAt: h.created_at,
    })),
  };
}

export function updateAspirationByAdmin(
  id: string,
  update: ValidatedAdminUpdate,
  actor: string,
): { item: MaskedAspirationRecord; history: AspirationHistoryRecord[] } | null {
  const existing = sqlite
    .prepare('SELECT status, internal_notes, public_response FROM aspirations WHERE id = ?')
    .get(id) as
    | { status: string; internal_notes: string | null; public_response: string | null }
    | undefined;

  if (!existing) return null;

  const nowIso = new Date().toISOString();
  const statusChanged = existing.status !== update.status;
  const notesChanged = existing.internal_notes !== update.internalNotes;
  const responseChanged = existing.public_response !== update.publicResponse;

  const updateTransaction = sqlite.transaction(() => {
    sqlite
      .prepare(
        `UPDATE aspirations
         SET status = ?, internal_notes = ?, public_response = ?, updated_at = ?
         WHERE id = ?`,
      )
      .run(update.status, update.internalNotes, update.publicResponse, nowIso, id);

    if (statusChanged || notesChanged || responseChanged) {
      const changeNotes: string[] = [];
      if (statusChanged) {
        changeNotes.push(`Status diubah dari ${existing.status} menjadi ${update.status}.`);
      }
      if (notesChanged) {
        changeNotes.push('Catatan internal diperbarui.');
      }
      if (responseChanged) {
        changeNotes.push('Tanggapan pengirim diperbarui.');
      }

      sqlite
        .prepare(
          `INSERT INTO aspiration_history (
            id, aspiration_id, previous_status, new_status, actor, note, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          `hist-${randomUUID()}`,
          id,
          existing.status,
          update.status,
          actor,
          changeNotes.join(' '),
          nowIso,
        );
    }
  });

  updateTransaction();
  return getAspirationDetailForAdmin(id);
}

export function checkAndRecordRateLimit(
  scope: string,
  clientIp: string,
  maxAttempts: number,
  windowMs: number,
): boolean {
  const clientHash = hashClientIdentifier(clientIp);
  const nowMs = Date.now();
  const windowStart = new Date(nowMs - windowMs).toISOString();

  const row = sqlite
    .prepare(
      'SELECT COUNT(*) as count FROM security_rate_limits WHERE scope = ? AND client_hash = ? AND created_at >= ?',
    )
    .get(scope, clientHash, windowStart) as { count: number };

  if (row.count >= maxAttempts) {
    return false;
  }

  sqlite
    .prepare(
      'DELETE FROM security_rate_limits WHERE created_at < ?',
    )
    .run(new Date(nowMs - 24 * 60 * 60 * 1000).toISOString());

  sqlite
    .prepare(
      'INSERT INTO security_rate_limits (id, scope, client_hash, created_at) VALUES (?, ?, ?, ?)',
    )
    .run(`rl-${randomUUID()}`, scope, clientHash, new Date(nowMs).toISOString());

  return true;
}

export interface PublicAspirationStatusResult {
  referenceCode: string;
  status: AspirationStatus;
  createdAt: string;
  updatedAt: string;
  publicResponse: string | null;
}

export function lookupAspirationStatusByReferenceCode(
  referenceCode: string,
): PublicAspirationStatusResult | null {
  const normalized = referenceCode.trim().toUpperCase();
  if (!/^PNS-ASP-\d{8}-[A-F0-9]{6}$/.test(normalized)) {
    return null;
  }

  const row = sqlite
    .prepare(
      `SELECT reference_code, status, created_at, updated_at, public_response
       FROM aspirations
       WHERE reference_code = ?
       LIMIT 1`,
    )
    .get(normalized) as
    | {
        reference_code: string;
        status: string;
        created_at: string;
        updated_at: string;
        public_response: string | null;
      }
    | undefined;

  if (!row) return null;

  return {
    referenceCode: row.reference_code,
    status: row.status as AspirationStatus,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    publicResponse: row.public_response,
  };
}
