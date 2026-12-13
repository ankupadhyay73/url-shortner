import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export interface LinkRecord {
  id: number;
  short_code: string;
  original_url: string;
  clicks: number;
  created_at: string;
}

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.resolve(currentDir, '..', 'links.db');

export const db = new Database(DB_PATH);

/**
 * Initializes SQLite pragmas and ensures the `links` table exists.
 */
export function initDb(): void {
  db.pragma('journal_mode = WAL');
  db.exec(`
    CREATE TABLE IF NOT EXISTS links (
      id INTEGER PRIMARY KEY,
      short_code TEXT UNIQUE NOT NULL,
      original_url TEXT NOT NULL,
      clicks INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    )
  `);
}

/**
 * Inserts a new shortened link and returns the created record.
 */
export function insertLink(shortCode: string, originalUrl: string): LinkRecord {
  const createdAt = new Date().toISOString();
  const stmt = db.prepare<[string, string, string], LinkRecord>(`
    INSERT INTO links (short_code, original_url, created_at)
    VALUES (?, ?, ?)
    RETURNING id, short_code, original_url, clicks, created_at
  `);
  const record = stmt.get(shortCode, originalUrl, createdAt);
  if (!record) {
    throw new Error('Failed to insert link record');
  }
  return record;
}

/**
 * Returns all links ordered from newest to oldest.
 */
export function getAllLinks(): LinkRecord[] {
  const stmt = db.prepare<[], LinkRecord>(`
    SELECT id, short_code, original_url, clicks, created_at
    FROM links
    ORDER BY id DESC
  `);
  return stmt.all();
}

/**
 * Increments `clicks` for a `short_code` and returns the updated record, or `undefined` if missing.
 */
export function incrementClicksAndGetLink(
  shortCode: string,
): LinkRecord | undefined {
  const stmt = db.prepare<[string], LinkRecord>(`
    UPDATE links
    SET clicks = clicks + 1
    WHERE short_code = ?
    RETURNING id, short_code, original_url, clicks, created_at
  `);
  return stmt.get(shortCode);
}

/**
 * Closes the SQLite database connection.
 */
export function closeDb(): void {
  if (db.open) {
    db.close();
  }
}
