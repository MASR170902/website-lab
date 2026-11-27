import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/require-admin';
import { validateAdminAspirationUpdate } from '@/lib/aspiration-validation';
import { getAspirationDetailForAdmin, updateAspirationByAdmin } from '@/lib/aspirations-db';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi(['admin']);
  if (!auth.authorized) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: auth.status });
  }

  const { id } = await context.params;
  if (!id || id.length > 100) {
    return NextResponse.json({ error: 'ID aspirasi tidak valid.' }, { status: 400 });
  }

  try {
    const detail = getAspirationDetailForAdmin(id);
    if (!detail) {
      return NextResponse.json({ error: 'Aspirasi tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json(detail, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Gagal memuat detail aspirasi.' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireAdminApi(['admin']);
  if (!auth.authorized) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: auth.status });
  }

  const { id } = await context.params;
  if (!id || id.length > 100) {
    return NextResponse.json({ error: 'ID aspirasi tidak valid.' }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Payload permintaan tidak valid.' }, { status: 400 });
  }

  const validation = validateAdminAspirationUpdate(body);
  if (!validation.valid || !validation.data) {
    return NextResponse.json(
      { error: validation.error || 'Data pembaruan tidak valid.' },
      { status: 400 },
    );
  }

  try {
    const updated = updateAspirationByAdmin(id, validation.data, auth.role);
    if (!updated) {
      return NextResponse.json({ error: 'Aspirasi tidak ditemukan.' }, { status: 404 });
    }
    return NextResponse.json(updated, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Gagal memperbarui aspirasi.' }, { status: 500 });
  }
}
