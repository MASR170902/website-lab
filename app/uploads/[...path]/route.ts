import path from 'node:path';
import { NextRequest } from 'next/server';
import { serveSafeUploadedFile } from '@/lib/file-serving';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ path?: string[] }> },
) {
  const params = await context.params;
  return serveSafeUploadedFile({
    segments: params.path,
    baseDirs: [
      path.join(process.cwd(), 'public', 'uploads'),
      path.join(process.cwd(), 'data', 'uploads'),
    ],
    allowPdf: false,
  });
}
