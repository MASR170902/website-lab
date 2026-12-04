import { NextRequest } from 'next/server';
import { requireAdminApi } from '@/lib/require-admin';
import { validateAdminAspirationUpdate } from '@/lib/aspiration-validation';
import { getAspirationDetailForAdmin, updateAspirationByAdmin } from '@/lib/aspirations-db';
import { noStoreJson } from '@/lib/api-headers';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi(['admin']);
  if (!auth.authorized) {
    return noStoreJson({ error: 'Akses ditolak.' }, auth.status);
  }

  const { id } = await context.params;
  if (!id || id.length > 100) {
    return noStoreJson({ error: 'ID aspirasi tidak valid.' }, 400);
  }

  try {
    const detail = getAspirationDetailForAdmin(id);
    if (!detail) {
      return noStoreJson({ error: 'Aspirasi tidak ditemukan.' }, 404);
    }
    return noStoreJson(detail, 200);
  } catch {
    return noStoreJson({ error: 'Gagal memuat detail aspirasi.' }, 500);
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi(['admin']);
  if (!auth.authorized) {
    return noStoreJson({ error: 'Akses ditolak.' }, auth.status);
  }

  const { id } = await context.params;
  if (!id || id.length > 100) {
    return noStoreJson({ error: 'ID aspirasi tidak valid.' }, 400);
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return noStoreJson({ error: 'Payload permintaan tidak valid.' }, 400);
  }

  const validation = validateAdminAspirationUpdate(body);
  if (!validation.valid || !validation.data) {
    return noStoreJson(
      { error: validation.error || 'Data pembaruan tidak valid.' },
      400,
    );
  }

  try {
    const updated = updateAspirationByAdmin(id, validation.data, auth.role);
    if (!updated) {
      return noStoreJson({ error: 'Aspirasi tidak ditemukan.' }, 404);
    }
    return noStoreJson(updated, 200);
  } catch {
    return noStoreJson({ error: 'Gagal memperbarui aspirasi.' }, 500);
  }
}
