import { NextRequest } from 'next/server';
import {
  checkAndRecordRateLimit,
  lookupAspirationStatusByReferenceCode,
} from '@/lib/aspirations-db';
import { getClientIpFromHeaders } from '@/lib/client-ip';
import { noStoreJson } from '@/lib/api-headers';

export async function POST(request: NextRequest) {
  const allowed = checkAndRecordRateLimit(
    'aspiration_status_lookup',
    getClientIpFromHeaders(request.headers),
    15,
    15 * 60 * 1000,
  );
  if (!allowed) {
    return noStoreJson(
      { error: 'Terlalu banyak percobaan pengecekan. Silakan tunggu beberapa menit.' },
      429,
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return noStoreJson({ error: 'Format permintaan tidak valid.' }, 400);
  }

  const code =
    typeof body === 'object' &&
    body !== null &&
    'referenceCode' in body &&
    typeof (body as { referenceCode: unknown }).referenceCode === 'string'
      ? (body as { referenceCode: string }).referenceCode.trim().toUpperCase()
      : '';

  if (!/^PNS-ASP-\d{8}-[A-F0-9]{6}$/.test(code)) {
    return noStoreJson(
      { error: 'Format kode referensi tidak valid (contoh: PNS-ASP-20261127-A1B2C3).' },
      400,
    );
  }

  const result = lookupAspirationStatusByReferenceCode(code);
  if (!result) {
    return noStoreJson({ error: 'Kode referensi tidak ditemukan.' }, 404);
  }

  return noStoreJson(result, 200);
}
