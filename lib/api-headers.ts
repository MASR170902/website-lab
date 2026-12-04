import { NextResponse } from 'next/server';

export const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate',
  Pragma: 'no-cache',
} as const;

export function noStoreJson<T>(data: T, status: number): NextResponse<T> {
  return NextResponse.json(data, {
    status,
    headers: NO_STORE_HEADERS,
  });
}
