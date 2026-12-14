-- Weekly check-in (Rollover Now phase).
-- The new checkin and accountbalance tables are created by create_all() at
-- startup; this adds the new columns on existing tables. Safe to re-run.

ALTER TABLE account ADD COLUMN IF NOT EXISTS tag VARCHAR(32);

ALTER TABLE "user" ADD COLUMN IF NOT EXISTS birthday DATE;
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS avatar VARCHAR(500);
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS celebration_emails_enabled BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE preference ADD COLUMN IF NOT EXISTS check_in_time VARCHAR NOT NULL DEFAULT '18:00';

-- Collectibles (PRD: Collectibles). The assetvaluation table is created by create_all().
ALTER TABLE asset ADD COLUMN IF NOT EXISTS quantity INTEGER NOT NULL DEFAULT 1;
ALTER TABLE asset ADD COLUMN IF NOT EXISTS condition VARCHAR(16);
ALTER TABLE asset ADD COLUMN IF NOT EXISTS grade VARCHAR(16);
ALTER TABLE asset ADD COLUMN IF NOT EXISTS grader VARCHAR(32);
ALTER TABLE asset ADD COLUMN IF NOT EXISTS collection VARCHAR(80);
ALTER TABLE asset ADD COLUMN IF NOT EXISTS item_code VARCHAR(64);
ALTER TABLE asset ADD COLUMN IF NOT EXISTS storage VARCHAR(80);
ALTER TABLE asset ADD COLUMN IF NOT EXISTS sale_fees_pct DOUBLE PRECISION;
ALTER TABLE asset ADD COLUMN IF NOT EXISTS sale_fees DOUBLE PRECISION;
ALTER TABLE asset ADD COLUMN IF NOT EXISTS price_source VARCHAR(300);
ALTER TABLE asset ADD COLUMN IF NOT EXISTS valued_at TIMESTAMP WITHOUT TIME ZONE;
