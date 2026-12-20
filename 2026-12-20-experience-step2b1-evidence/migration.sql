-- CreateTable
CREATE TABLE "job_experience" (
    "company_id" BIGINT NOT NULL,
    "external_id" TEXT NOT NULL,
    "input_hash" TEXT NOT NULL,
    "extractor_version" INTEGER NOT NULL,
    "conflicts" JSONB NOT NULL DEFAULT '[]',
    "extracted_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "job_experience_pkey" PRIMARY KEY ("company_id","external_id")
);

-- CreateTable
CREATE TABLE "job_experience_requirements" (
    "company_id" BIGINT NOT NULL,
    "external_id" TEXT NOT NULL,
    "position" SMALLINT NOT NULL,
    "min_years" DOUBLE PRECISION,
    "max_years" DOUBLE PRECISION,
    "requirement" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "field" TEXT,
    "evidence" TEXT NOT NULL,

    CONSTRAINT "job_experience_requirements_pkey" PRIMARY KEY ("company_id","external_id","position")
);

-- AddForeignKey
ALTER TABLE "job_experience" ADD CONSTRAINT "job_experience_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "company_registry"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "job_experience_requirements" ADD CONSTRAINT "job_experience_requirements_company_id_external_id_fkey" FOREIGN KEY ("company_id", "external_id") REFERENCES "job_experience"("company_id", "external_id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Checks (not expressible in the Prisma schema)
ALTER TABLE "job_experience_requirements"
  ADD CONSTRAINT "job_experience_requirements_requirement_check" CHECK ("requirement" IN ('required', 'preferred', 'unspecified')),
  ADD CONSTRAINT "job_experience_requirements_source_check" CHECK ("source" IN ('ats_field', 'description')),
  ADD CONSTRAINT "job_experience_requirements_years_check" CHECK (("min_years" IS NULL OR "min_years" >= 0) AND ("max_years" IS NULL OR "max_years" >= 0));
