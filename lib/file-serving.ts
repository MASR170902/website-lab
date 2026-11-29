import fs from 'node:fs';
import path from 'node:path';

const RASTER_MIME_TYPES: Record<string, string> = {
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
};

export interface ServeUploadOptions {
  segments: string[] | undefined;
  baseDirs: string[];
  allowPdf?: boolean;
}

export function serveSafeUploadedFile({
  segments,
  baseDirs,
  allowPdf = false,
}: ServeUploadOptions): Response {
  if (!segments || !Array.isArray(segments) || segments.length === 0) {
    return new Response('File path is required', { status: 400 });
  }

  if (segments.some((seg) => !seg || seg === '.' || seg === '..' || seg.includes('\0'))) {
    return new Response('Forbidden', { status: 403 });
  }

  const relativePath = path.normalize(segments.join('/'));
  if (relativePath.includes('..') || path.isAbsolute(relativePath)) {
    return new Response('Forbidden', { status: 403 });
  }

  let resolvedFile: string | null = null;
  for (const dir of baseDirs) {
    const resolvedBase = path.resolve(dir);
    if (!fs.existsSync(resolvedBase)) continue;
    const realBase = fs.realpathSync(resolvedBase);
    const candidate = path.resolve(realBase, relativePath);
    if (!candidate.startsWith(realBase + path.sep) || !fs.existsSync(candidate)) continue;
    const realCandidate = fs.realpathSync(candidate);
    if (!realCandidate.startsWith(realBase + path.sep)) {
      return new Response('Forbidden', { status: 403 });
    }
    resolvedFile = realCandidate;
    break;
  }

  if (!resolvedFile) {
    return new Response('File not found', { status: 404 });
  }

  const stat = fs.statSync(resolvedFile);
  if (!stat.isFile()) {
    return new Response('Not a file', { status: 404 });
  }

  const ext = path.extname(resolvedFile).toLowerCase();
  const isPdf = allowPdf && ext === '.pdf';
  const contentType = isPdf ? 'application/pdf' : RASTER_MIME_TYPES[ext];

  // Block SVG and other active/unknown file types from same-origin execution
  if (!contentType) {
    return new Response('Unsupported file type', { status: 403 });
  }

  const fileBuffer = fs.readFileSync(resolvedFile);
  const headers: Record<string, string> = {
    'Content-Type': contentType,
    'Content-Length': stat.size.toString(),
    'Cache-Control': 'public, max-age=31536000, immutable',
    'X-Content-Type-Options': 'nosniff',
  };

  if (isPdf) {
    headers['Content-Security-Policy'] = "default-src 'none'; object-src 'self'";
    headers['Content-Disposition'] = 'inline';
  } else {
    headers['Content-Security-Policy'] = "default-src 'none'";
  }

  return new Response(fileBuffer, { status: 200, headers });
}
