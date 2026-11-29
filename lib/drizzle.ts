import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';
import * as schema from './schema';

const dbPath = path.join(process.cwd(), 'data', 'school.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const globalForDb = globalThis as unknown as {
  sqlite: Database.Database | undefined;
};

export const sqlite = globalForDb.sqlite ?? new Database(dbPath);
sqlite.pragma('journal_mode = WAL');

try {
  sqlite.exec('ALTER TABLE organization_members ADD COLUMN role TEXT');
} catch {}
try {
  sqlite.exec('ALTER TABLE organization_members ADD COLUMN group_title TEXT');
} catch {}
try {
  sqlite.exec('ALTER TABLE aspirations ADD COLUMN submitter_role_other TEXT');
} catch {}

// Remove unverified seed/sample placeholders if they were never replaced by real lab data
try {
  sqlite
    .prepare("DELETE FROM publications WHERE id IN ('pub-1', 'pub-2', 'pub-3') AND authors = 'PNS Lab Research Group'")
    .run();
  sqlite
    .prepare("DELETE FROM news_items WHERE href LIKE '%example.edu%'")
    .run();
} catch {}

sqlite.exec(`
  CREATE TABLE IF NOT EXISTS aspirations (
    id TEXT PRIMARY KEY,
    reference_code TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    details TEXT NOT NULL,
    submitter_role TEXT,
    submitter_role_other TEXT,
    is_anonymous INTEGER NOT NULL DEFAULT 1,
    submitter_name TEXT,
    submitter_contact TEXT,
    status TEXT NOT NULL DEFAULT 'Baru',
    internal_notes TEXT,
    public_response TEXT,
    submission_fingerprint TEXT NOT NULL,
    rate_limit_hash TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_aspirations_status ON aspirations(status);
  CREATE INDEX IF NOT EXISTS idx_aspirations_category ON aspirations(category);
  CREATE INDEX IF NOT EXISTS idx_aspirations_created_at ON aspirations(created_at);
  CREATE INDEX IF NOT EXISTS idx_aspirations_rate_limit ON aspirations(rate_limit_hash, created_at);
  CREATE INDEX IF NOT EXISTS idx_aspirations_fingerprint ON aspirations(submission_fingerprint, created_at);

  CREATE TABLE IF NOT EXISTS aspiration_history (
    id TEXT PRIMARY KEY,
    aspiration_id TEXT NOT NULL,
    previous_status TEXT,
    new_status TEXT NOT NULL,
    actor TEXT NOT NULL,
    note TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (aspiration_id) REFERENCES aspirations(id) ON DELETE CASCADE
  );
  CREATE INDEX IF NOT EXISTS idx_aspiration_history_aspiration_id ON aspiration_history(aspiration_id, created_at);

  CREATE TABLE IF NOT EXISTS security_rate_limits (
    id TEXT PRIMARY KEY,
    scope TEXT NOT NULL,
    client_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_security_rate_limits ON security_rate_limits(scope, client_hash, created_at);

  CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS revoked_sessions (
    nonce TEXT PRIMARY KEY,
    expires_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_revoked_sessions_exp ON revoked_sessions(expires_at);
`);

if (process.env.NODE_ENV !== 'production') {
  globalForDb.sqlite = sqlite;
}

export const db = drizzle(sqlite, { schema });
