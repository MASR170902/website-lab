import { NextRequest } from 'next/server';
import { validateAspirationSubmission } from '@/lib/aspiration-validation';
import { createAspirationSubmission, generateReferenceCode } from '@/lib/aspirations-db';
import { getClientIpFromHeaders } from '@/lib/client-ip';
import { noStoreJson } from '@/lib/api-headers';

export async function GET() {
  return noStoreJson(
    { error: 'Akses publik terhadap daftar aspirasi tidak diizinkan.' },
    403,
  );
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return noStoreJson({ error: 'Payload permintaan tidak valid.' }, 400);
  }

  // Silently drop bot submissions when honeypot (`website` or `honeypot`) is populated
  if (typeof body === 'object' && body !== null) {
    const raw = body as Record<string, unknown>;
    const trap =
      (typeof raw.website === 'string' && raw.website.trim()) ||
      (typeof raw.honeypot === 'string' && raw.honeypot.trim()) ||
      '';
    if (trap.length > 0) {
      return noStoreJson(
        {
          referenceCode: generateReferenceCode(),
          createdAt: new Date().toISOString(),
        },
        201,
      );
    }
  }

  const validation = validateAspirationSubmission(body);
  if (!validation.valid || !validation.data) {
    return noStoreJson(
      {
        error: validation.fieldErrors.form || 'Periksa kembali kolom yang diisi.',
        fieldErrors: validation.fieldErrors,
      },
      400,
    );
  }

  try {
    const result = createAspirationSubmission(
      validation.data,
      getClientIpFromHeaders(request.headers),
    );
    if (!result.ok) {
      const status = result.code === 'RATE_LIMIT' ? 429 : 409;
      return noStoreJson({ error: result.message, code: result.code }, status);
    }

    return noStoreJson(
      {
        referenceCode: result.referenceCode,
        createdAt: result.createdAt,
      },
      201,
    );
  } catch {
    return noStoreJson(
      { error: 'Terjadi kendala saat menyimpan aspirasi. Silakan coba beberapa saat lagi.' },
      500,
    );
  }
}
