# NO_DESCRIPTION_FROM_SOURCE quality marker (Option B)

2026-12-21. Branch `feat/no-description-marker`, commit `b46557f`, **local only: not pushed, not merged, and the migration is not applied to Neon.** No Aster title parsing, scraping, scheduling or deployment.

## What it does

A job whose employer gave no usable job description now carries the marker `NO_DESCRIPTION_FROM_SOURCE`. Nothing else about a job changes: eligibility, skills and experience level are computed exactly as before, and the company "about us" text is never used as a description (it stays in raw storage only).

## The rule

A description is **not usable** when, after removing tags and decoding entities (repeated, since some sources escape twice), it has fewer than 25 letters or digits, or it only repeats the job title. That covers: nothing, a lone ".", "Qualifications .", "-", "NA", a bare heading, and the Aster pattern of a title repeated with dashes and doubled escapes. A short but real sentence (40 characters or more) is kept as a description. The rule is one small function (`normalize/quality.ts`), used by both collection and the backfill.

## Where it is stored

A new column `jobs.quality_flags` (a list of codes, default empty) with a GIN index, from migration `20261221180000_job_quality_flags` (with a `down.sql`). A list, not a single yes/no, so later markers (for example "very short description") need no new migration. It is **not** part of the content fingerprint (it comes from fields already in it), so no job looks changed because of it.

For Admin Dashboard quality reports, a count by provider or company is one query, and the index keeps it fast:

```sql
SELECT provider, count(*) FROM jobs WHERE quality_flags @> ARRAY['NO_DESCRIPTION_FROM_SOURCE'] GROUP BY provider;
```

## How it gets set

- **Collection:** new and changed jobs get the right marker. A stored job that is otherwise unchanged gets or loses the marker quietly on its next collection, without counting as an update and without touching its fingerprint, `updated_at` or any derived value.
- **Backfill:** `npm run quality:backfill -w @zobhira/ats` (dry run) and `-- --write`; it covers jobs of companies not collected again, only writes the marker column, and is safe to repeat.
- A job that gets a real description loses the marker; a description that turns into a placeholder gets it.

## Test against the existing Neon jobs (read-only)

Because the migration is not applied, I ran the exact rule over the stored title and description of all 24,377 jobs on Neon, without writing anything:

| | Jobs marked | Of |
|---|---|---|
| **All providers** | **2,730** | 24,377 (11.2%) |
| Oracle | 2,584 (2,526 empty + 58 placeholder) | 8,285 |
| of which Aster DM Healthcare | 2,410 | 2,430 |
| Keka | 85 (19 empty + 66 placeholder, mostly Turno "-"/"NA" and title-only bodies) | 3,511 |
| SmartRecruiters | 53 | 4,732 |
| Breezy | 5 | 5 |
| Lever | 3 | 1,922 |

- All 2,526 Oracle jobs found empty in the audit are marked, plus 58 placeholders (the audit counted 38 before the title-repeat and double-escape cases were handled).
- All 2,584 marked Oracle jobs are `eligible`; their status, reason, skills and level are untouched.
- Short real text is kept unmarked (for example "Hiring For REEF Qualifications Graduate", "Project Management Site Management SCADA").
- Company boilerplate is not used: the marker rule looks only at the description field.

## Tests

ATS 475 (new: the rule, 6 job-store cases, 2 backfill cases), database 2, API 20; typecheck passes. New cases cover: empty, placeholder and title-only bodies; boilerplate stays in raw only; collecting again changes nothing; gain and loss of the marker; quiet fix of a stored job (nothing else changes, not counted as an update); a dry run writes nothing; backfill dry run, write, and repeat.

## Before it can be used

1. **Approve push and merge** of `b46557f`.
2. **Apply the migration to Neon** (needs your approval; I have not). Until it is applied, anything on this branch that reads jobs from Neon (collection, audit tools) fails with "column quality_flags does not exist". Main is unaffected.
3. Then run the backfill once (dry run first), and later collections keep it current.
4. The production database needs the same migration and backfill before the new code runs there.
