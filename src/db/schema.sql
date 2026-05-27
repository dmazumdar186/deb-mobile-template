-- TODO: define tables in Phase 3 (per-app schema).
--
-- Convention:
--   * One CREATE TABLE IF NOT EXISTS statement per table.
--   * Bump PRAGMA user_version in migrate.ts when schema changes.
--   * Each version migration is a numbered .sql file or inline string in
--     migrate.ts; do not edit historical migrations in place.

CREATE TABLE IF NOT EXISTS _meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
