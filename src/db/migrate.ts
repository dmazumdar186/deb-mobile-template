/**
 * SQLite migration runner.
 *
 * Phase 3 stub. The convention is PRAGMA user_version-based forward-only
 * migrations. Each migration is a function that takes a transaction. They run
 * in order; the runner bumps user_version after each one. Phase 3 directive
 * fills in real migrations.
 */
import type { SQLiteDatabase } from 'expo-sqlite';

type Migration = (db: SQLiteDatabase) => Promise<void>;

// Index = target version. migrations[1] takes db from v0 -> v1.
const migrations: Migration[] = [
  async () => {
    // v0 - placeholder, never runs.
  },
  async (db) => {
    // v1 - bootstrap _meta table. Phase 3 adds the real schema after this.
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS _meta (
        key   TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
  },
  // Phase 3: append new migrations here. Do NOT reorder or rewrite existing
  // entries — production users have those user_version values committed.
];

export async function runMigrations(db: SQLiteDatabase): Promise<void> {
  const result = await db.getFirstAsync<{ user_version: number }>(
    'PRAGMA user_version;',
  );
  const current = result?.user_version ?? 0;
  const target = migrations.length - 1;

  if (current > target) {
    throw new Error(
      `Database user_version (${current}) is newer than app supports (${target}). ` +
        'App downgrade or migration regression detected.',
    );
  }

  for (let version = current + 1; version <= target; version += 1) {
    const migration = migrations[version];
    if (!migration) continue;
    await db.withTransactionAsync(async () => {
      await migration(db);
      // PRAGMA user_version doesn't accept parameters; safe because `version`
      // is a number we control.
      await db.execAsync(`PRAGMA user_version = ${version};`);
    });
  }
}
