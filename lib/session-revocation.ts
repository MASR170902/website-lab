import { sqlite } from '@/lib/drizzle';

export function revokeSession(nonce: string, expiresAt: number): void {
  if (!nonce || !Number.isFinite(expiresAt)) return;
  const nowSec = Math.floor(Date.now() / 1000);
  sqlite.prepare('DELETE FROM revoked_sessions WHERE expires_at <= ?').run(nowSec);
  sqlite
    .prepare('INSERT OR REPLACE INTO revoked_sessions (nonce, expires_at) VALUES (?, ?)')
    .run(nonce, expiresAt);
}

export function isSessionRevoked(nonce: string | undefined): boolean {
  if (!nonce) return false;
  const row = sqlite
    .prepare('SELECT 1 as found FROM revoked_sessions WHERE nonce = ? LIMIT 1')
    .get(nonce) as { found: number } | undefined;
  return Boolean(row);
}
