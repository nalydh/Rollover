-- Weekly check-in (Rollover Now phase).
-- The new checkin and accountbalance tables are created by create_all() at
-- startup; this adds the new columns on existing tables. Safe to re-run.

ALTER TABLE account ADD COLUMN IF NOT EXISTS tag VARCHAR(32);

ALTER TABLE "user" ADD COLUMN IF NOT EXISTS birthday DATE;
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS avatar VARCHAR(500);
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS celebration_emails_enabled BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE preference ADD COLUMN IF NOT EXISTS check_in_time VARCHAR NOT NULL DEFAULT '18:00';
