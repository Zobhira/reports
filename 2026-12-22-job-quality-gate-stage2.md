# Job Quality Gate, stage 2: stored quality status and search readiness

Date: 2026-12-22
Code: branch `feat/quality-gate-stage2`, commit `1b95018`, on top of main `d3ce9b4`. **Committed locally only. Not pushed, not merged.**
Database: the migration is applied to the Neon **development** database and the table is filled (24,621 rows). Nothing else in the database changed.
Not touched: public API and visibility, job closing, deletion, human eligibility overrides, the Admin Panel UI, scheduling, deployment.

## 1. What was built

| Piece | Where (packages/) | Purpose |
|---|---|---|
| `job_quality` table | `database/prisma/migrations/20261222140000_job_quality` (`migration.sql`, `down.sql`) | One row per job: status, freshness, skill state, reason codes, label codes, details, search readiness, two skill-id lists, `rules_version`, `stale`, `computed_at`. Deleted with its job. |
| Shared loader | `ats/src/quality/loader.ts` | The one place that reads a job and what the gate needs (SELECT only). Scoped by company, job or provider. |
| Store | `ats/src/quality/store.ts` | Row mapping, the "Not Computed" rule, mark-stale, idempotent write, comparison with stored rows, stored summary. The only code that writes `job_quality`. |
| Command | `ats/src/cli/qualityCompute.ts` (`npm run quality:compute -w @zobhira/ats`) | Dry run by default; `--write` stores; `--company`, `--provider`. After a write it reads the table back and exits with code 2 if it differs from what was computed. |
| Collection step | `ats/src/db/collector.ts` | After saving a company's jobs and tracking misses, recompute that company's rows (not on a dry run). |
| Other writers | `rejudge`, `quality:backfill`, `registry:correct` commands | Recompute the affected rows after `--write`. |
| Tests | `quality/store.test.ts` (14), `db/collector.test.ts` (+2) | See section 5. |

The stage 1 dry run now uses the same loader, so the command, the dry run and collection cannot disagree. Its output is unchanged (checked job by job).

Schema choices: the status, freshness, skill state and feed are database-checked values. A database check also forbids search readiness that contradicts the status (a job cannot be in general search, a level feed or skill search unless it is Public-ready). Skill search reads `skill_ids` (technical, professional, certification) and keeps soft and language skills in `other_skill_ids`. Indexes: status; GIN on skill ids and on reason codes; a partial index on the level feed. Entry-level is derived from the feed, with no extra column.

## 2. Your four safeguards

| Safeguard | How it works | Tested |
|---|---|---|
| 1. A failed recomputation is recorded and exposed, never treated as current | Before recomputing, the company's rows are marked `stale`. If anything fails, the rows stay stale and the failure goes into that run's counts (`qualityFailed`, `qualityError`) and the run totals. The collection itself is not affected. The collect command prints which companies were not updated, names the fix, and exits with code 3. `quality:compute` reports stale companies and companies whose latest collection failed quality. A later successful run repairs it. | yes: a forced write failure leaves 4 of 4 rows stale and in no search, the collection still succeeds, the failure is stored in the run row, and the next run repairs it |
| 2. Missing row or old `rules_version` is Not Computed, never Public-ready | `qualityStateOf` and `currentQualitySql` give Not Computed for no row, an old version or a stale row. The stored summary reports it split by reason and counts only current rows in any search. | yes: no row, old version and stale each tested; a stale row that still says PUBLIC_READY is in no search |
| 3. Public API unchanged | No API code was changed (`apps/api` has no diff). Nothing reads `job_quality` publicly. API tests still pass (46). | API suite |
| 4. Closing, deletion and human overrides stay off | The code never writes `closed_at`, never deletes a job, and never reads review decisions. A test saves a review decision and shows the quality rows do not change, and that a later recomputation still uses the automatic verdict. A test confirms a twice-missed job becomes only a review reason and stays open. | yes |

## 3. Real run on the Neon development database

1. Fingerprints of `jobs`, the review tables, the eligibility history, the experience requirements and the company registry were taken before the migration.
2. The migration was applied (one new table).
3. **Dry run first:** the counts matched the Stage 1 baseline exactly and nothing was stored (all 24,621 jobs were Not Computed).
4. **Backfill:** 24,621 rows inserted, 0 updated, in 86 seconds. The table was read back and matched what was computed for every job.
5. **Repeat write:** 0 inserted, 0 updated, 24,621 unchanged.
6. Fingerprints after: **identical to before** for every protected table. The only difference in the database is the new table.
7. The stale-first path used by collection was run on one small company on real PostgreSQL: refreshed, content identical, no stale rows left.

## 4. Counts against the Stage 1 baseline

| Quality status | Baseline | Stored | Match |
|---|---|---|---|
| Public-ready | 16,790 | 16,790 | yes |
| Needs review | 4,522 | 4,522 | yes |
| Missing source data | 3,270 | 3,270 | yes |
| Excluded | 39 | 39 | yes |

| Search readiness and skills | Baseline | Stored |
|---|---|---|
| General search | 16,790 | 16,790 |
| Confirmed level feeds | 14,779 | 14,779 (senior 6,350; junior 4,512; mid 3,049; fresher 642; internship 226) |
| Entry-level | 8,429 | 8,429 |
| In general search, no feed | 2,011 | 2,011 |
| Skill search (languages not counted) | 13,368 | 13,368 |
| Skill search with languages | 13,723 | 13,723 |
| Different skills in skill search | 166 | 166 |

Job by job, all 24,621 stored rows are identical to the Stage 1 dry run in status, reason codes, label codes, general search, level feed and skill search. Reason code totals are unchanged (for example `ELIGIBILITY_UNCLEAR` 4,191, `DESCRIPTION_MISSING` 2,731, `CLOSING_CANDIDATE` 18, `DESCRIPTION_NOT_MEANINGFUL` 2).

Independent SQL checks on the stored table (written separately from the TypeScript): every job has exactly one current row (0 missing, 0 stale, 0 old version); no row is in a search without being Public-ready; no feed row without general search; no skill search without skills; no Public-ready row with a reason; every Excluded row has `NOT_INDIA_ELIGIBLE`; every ineligible or unclear job is outside general search; no job is closed; each feed equals the job's own experience level.

Skill search from the stored table: Python 2,792 jobs (1,360 of them entry-level); next SQL 2,628, Excel 2,527, Agile 1,978. The two Python queries together ran in 385 ms. At this size no extra index work is needed.

## 5. Verification

| Check | Result |
|---|---|
| ATS tests | 561 pass (545 before, 16 new) |
| API tests | 46 pass |
| Database tests | 2 pass |
| Typecheck, all workspaces | pass |
| Read-only consistency checks after backfill | all clean (section 4) |

The 16 new tests cover: the row mapping and skill split; the evidence read from a collection result; Not Computed for no row, old version and stale; dry comparison writes nothing; write, then a repeat that writes nothing and keeps `computed_at`; the database refusing a bad status, a bad feed and contradictory readiness; jobs and eligibility history untouched by a write; a review decision not changing quality; an eligibility change picked up in both directions; incomplete company evidence versus reliable twice-missed evidence (nothing closed); a failed write leaving rows stale; an old rules version; `markStale` limited to one company; the loader counting repeated descriptions across the whole company; cascade delete; collection storing rows and recording counts; a dry run storing none; and a failed recomputation not failing the collection.

An existing test, "the down script removes only the new tables", was updated for the new migration. Writing my own `down.sql` passed it, which also proves the rollback script works.

## 6. Rollback

Revert the merge, then apply `down.sql` (`DROP TABLE job_quality`) and remove its row from `_prisma_migrations`. Only the stored results are lost; `quality:compute --write` rebuilds them in about 90 seconds. Nothing else depends on the table.

## 7. Limits and things to know

- **No real collection was run** (you did not ask for one). The collection step is tested end to end on the test database, and its stale-first refresh ran on real PostgreSQL for one company, but it has not yet run inside a real multi-company collection. I did not measure how much it adds to a collection; the whole 24,621-job backfill takes 86 seconds, so per-company cost should be small.
- **`rejudge`, `quality:backfill` and `registry:correct` hooks** compile and follow the same code path, but have no automated test of their own.
- **If marking rows stale itself fails** (for example the database is unreachable), the rows cannot be marked, but then the run record usually cannot be written either. In that case the failure is only on screen and `quality:compute` is the check. A dry comparison (`quality:compute` without `--write`) always shows any stored row that differs from what the rules now give.
- **The end-date label can age.** `END_DATE_PASSED` depends on today's date, so a row can be a day out of date until its company is next recomputed or `quality:compute --write` is run. `computed_at` records when a row was last written. `quality:compute` does not rewrite unchanged rows; a collection does rewrite all of its company's rows (see `2026-12-22-job-quality-gate-stage2-integration-checks.md`), so after a collection it is the time of that recompute.
- **Exposure is not in the Admin Panel yet.** Failures are in the run counts and totals, the command output and exit codes, and the stored summary. Showing them in the UI belongs to a later stage; no UI was built.
- **Raw payload read:** the loader now reads job raw payloads only for Oracle and SmartRecruiters, the only providers with a structured end date. The result is identical job by job.
- **A new job with no row yet** reads as Not Computed, never as ready.

## 8. Not done

No push, no merge, no Admin or public API change, no UI, no scheduling, no deployment, no collection, no closing, no deletion, no override.

## Next

Waiting for your review. Pushing and merging need your approval.
