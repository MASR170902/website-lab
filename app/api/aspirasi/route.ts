import { NextRequest, NextResponse } from 'next/server';
import { validateAspirationSubmission } from '@/lib/aspiration-validation';
import { createAspirationSubmission } from '@/lib/aspirations-db';
import { getClientIpFromHeaders } from '@/lib/client-ip';

export async function GET() {
  return NextResponse.json(
    { error: 'Akses publik terhadap daftar aspirasi tidak diizinkan.' },
    { status: 403 },
  );
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Payload permintaan tidak valid.' },
      { status: 400 },
    );
  }

  const validation = validateAspirationSubmission(body);
  if (!validation.valid || !validation.data) {
    return NextResponse.json(
      {
        error: validation.fieldErrors.form || 'Periksa kembali kolom yang diisi.',
        fieldErrors: validation.fieldErrors,
      },
      { status: 400 },
    );
  }

  try {
    const result = createAspirationSubmission(
      validation.data,
      getClientIpFromHeaders(request.headers),
    );
    if (!result.ok) {
      const status = result.code === 'RATE_LIMIT' ? 429 : 409;
      return NextResponse.json({ error: result.message, code: result.code }, { status });
    }

    return NextResponse.json(
      {
        referenceCode: result.referenceCode,
        createdAt: result.createdAt,
      },
      { status: 201 },
    );
  } catch {
    return NextResponse.json(
      { error: 'Terjadi kendala saat menyimpan aspirasi. Silakan coba beberapa saat lagi.' },
      { status: 500 },
    );
  }
}
