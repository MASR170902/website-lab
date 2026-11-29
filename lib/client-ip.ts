const IPV4_OR_IPV6_RE = /^[0-9a-fA-F:.]{3,45}$/;

function sanitizeIpToken(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || !IPV4_OR_IPV6_RE.test(trimmed)) return null;
  return trimmed;
}

/**
 * Resolve client IP preferring proxy-overwritten `x-real-ip` before rightmost
 * `x-forwarded-for` entry to limit trivial leftmost-header spoofing.
 */
export function getClientIpFromHeaders(headers: Headers): string {
  const realIp = sanitizeIpToken(headers.get('x-real-ip'));
  if (realIp) return realIp;

  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    const parts = forwarded.split(',').map((part) => sanitizeIpToken(part)).filter(Boolean) as string[];
    if (parts.length > 0) {
      return parts[parts.length - 1];
    }
  }

  return 'local-client';
}
