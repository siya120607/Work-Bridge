import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const rawDbPath = process.env.DATABASE_PATH || './data/workbridge.db';
const dbPath = path.resolve(rawDbPath);
const dbDir = path.dirname(dbPath);

if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

export const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      real_name TEXT NOT NULL,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      mobile TEXT NOT NULL,
      city TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('worker', 'employer')),
      password_hash TEXT NOT NULL,
      preferred_language TEXT NOT NULL DEFAULT 'en' CHECK(preferred_language IN ('en', 'hi', 'kn')),
      is_verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS otp_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      mobile TEXT NOT NULL,
      code TEXT NOT NULL,
      attempts INTEGER NOT NULL DEFAULT 0,
      max_attempts INTEGER NOT NULL DEFAULT 3,
      expires_at TEXT NOT NULL,
      verified_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      location TEXT NOT NULL,
      worker_count INTEGER NOT NULL CHECK(worker_count > 0),
      confirmed_count INTEGER NOT NULL DEFAULT 0 CHECK(confirmed_count >= 0),
      wage INTEGER NOT NULL CHECK(wage > 0),
      work_date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'filled', 'closed')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_id INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
      worker_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'rejected')),
      applied_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(job_id, worker_id)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('application_received', 'application_accepted', 'application_rejected', 'job_posted', 'system')),
      is_read INTEGER NOT NULL DEFAULT 0,
      related_job_id INTEGER REFERENCES jobs(id) ON DELETE CASCADE,
      related_application_id INTEGER REFERENCES applications(id) ON DELETE CASCADE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_jobs_status_date ON jobs(status, work_date);
    CREATE INDEX IF NOT EXISTS idx_jobs_employer ON jobs(employer_id);
    CREATE INDEX IF NOT EXISTS idx_apps_job ON applications(job_id);
    CREATE INDEX IF NOT EXISTS idx_apps_worker ON applications(worker_id);
    CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_sessions_token ON sessions(token_hash);
  `);

  const notifCols = db.prepare('PRAGMA table_info(notifications)').all() as Array<{ name: string }>;
  const hasRelatedAppCol = notifCols.some((c) => c.name === 'related_application_id');
  if (!hasRelatedAppCol) {
    db.exec('ALTER TABLE notifications ADD COLUMN related_application_id INTEGER REFERENCES applications(id) ON DELETE CASCADE');
  }
}

export type UserRole = 'worker' | 'employer';
export type SupportedLanguage = 'en' | 'hi' | 'kn';
export type ApplicationStatus = 'pending' | 'accepted' | 'rejected';

export interface UserRow {
  id: number;
  real_name: string;
  username: string;
  mobile: string;
  city: string;
  role: UserRole;
  password_hash: string;
  preferred_language: SupportedLanguage;
  is_verified: number;
  created_at: string;
}

export interface SafeUser {
  id: number;
  realName: string;
  username: string;
  mobile: string;
  city: string;
  role: UserRole;
  preferredLanguage: SupportedLanguage;
  isVerified: boolean;
  createdAt: string;
}

export function toSafeUser(row: UserRow): SafeUser {
  return {
    id: row.id,
    realName: row.real_name,
    username: row.username,
    mobile: row.mobile,
    city: row.city,
    role: row.role,
    preferredLanguage: row.preferred_language,
    isVerified: Boolean(row.is_verified),
    createdAt: row.created_at,
  };
}
