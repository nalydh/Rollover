-- Record when a person agreed to the Terms and Privacy policy at sign up.
-- Safe to re-run.
ALTER TABLE "user" ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMP;
