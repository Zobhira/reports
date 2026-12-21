# NO_DESCRIPTION_FROM_SOURCE quality marker (Option B): merged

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

## Applied on Neon (approved) and verified

1. **Migration `20261221180000_job_quality_flags` applied** to the development database.
2. **Backfill:** dry run said 24,377 jobs, 2,730 would be marked (identical to the earlier read-only run); `--write` marked 2,730; a second `--write` changed 0. Oracle 2,584 (Aster 2,410), Keka 85, SmartRecruiters 53, Breezy 5, Lever 3. Of the 2,730, 2,722 are eligible and 8 unclear. No job has more than one marker.
3. **Nothing else changed:** I fingerprinted every job (eligibility, skills, experience level, content and fingerprints, timestamps, and all 24,529 experience-requirement rows) before and after the backfill. All five fingerprints and the requirements fingerprint are **identical**; only the marker column differs. `updated_at` was not touched.
4. **Collection keeps it stable:** collecting five companies with marked jobs (eClerx, DP World, Vertiv, Turno, Dr. B. Lal) gave 0 updated and 780 unchanged, and left the existing markers as they were. It also created 14 new jobs those employers had posted since the last run (one new job carries the marker, so 2,731 of 24,391 jobs are marked now). That collection was an extra check I ran; the new jobs are ordinary new postings.
5. **Tests on the branch before merging:** ATS 475, database 2, API 20; typecheck passes.
6. **Neon size:** 263 MB.

A Neon connection problem (“Can’t reach database server”) interrupted the run for a while: the first dry run and a read-only snapshot hung. I stopped those two read-only processes and retried; once the connection was back, everything ran in about a minute each. Cause not determined (a pause or limit on the free tier, or a network issue).

## Still to do

- **Production database:** needs the same migration, then `npm run quality:backfill -w @zobhira/ats -- --write`, before the new code runs there. Not done; no deployment.
- Admin Dashboard reports can now count and filter on the marker (query above).
