-- Reverses migration.sql. Prisma does not run this: apply it by hand, then
-- remove the row for this migration from "_prisma_migrations".
-- The stored extraction is lost; it can be rebuilt with the backfill.
DROP TABLE IF EXISTS "job_experience_requirements";
DROP TABLE IF EXISTS "job_experience";
