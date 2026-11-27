import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/require-admin';
import { listAspirationsForAdmin } from '@/lib/aspirations-db';
import {
  isAspirationCategory,
  isAspirationRole,
  isAspirationStatus,
} from '@/lib/aspiration-validation';

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi(['admin']);
  if (!auth.authorized) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: auth.status });
  }

  const sp = request.nextUrl.searchParams;
  const q = sp.get('q') ?? undefined;
  const rawCategory = sp.get('category') ?? 'ALL';
  const rawStatus = sp.get('status') ?? 'ALL';
  const rawRole = sp.get('submitterRole') ?? 'ALL';
  const dateFrom = sp.get('dateFrom') ?? undefined;
  const dateTo = sp.get('dateTo') ?? undefined;
  const rawSort = sp.get('sort') ?? 'newest';
  const page = Number.parseInt(sp.get('page') ?? '1', 10);
  const pageSize = Number.parseInt(sp.get('pageSize') ?? '10', 10);

  const category = rawCategory === 'ALL' || isAspirationCategory(rawCategory) ? rawCategory : 'ALL';
  const status = rawStatus === 'ALL' || isAspirationStatus(rawStatus) ? rawStatus : 'ALL';
  const submitterRole =
    rawRole === 'ALL' || rawRole === 'UNSPECIFIED' || isAspirationRole(rawRole)
      ? rawRole
      : 'ALL';
  const sort = rawSort === 'oldest' || rawSort === 'status' ? rawSort : 'newest';

  try {
    const data = listAspirationsForAdmin({
      q,
      category,
      status,
      submitterRole,
      dateFrom,
      dateTo,
      sort,
      page: Number.isNaN(page) ? 1 : page,
      pageSize: Number.isNaN(pageSize) ? 10 : pageSize,
    });
    return NextResponse.json(data, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'Gagal memuat data aspirasi.' },
      { status: 500 },
    );
  }
}
