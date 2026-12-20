# Experience step 2B1: database persistence

2026-12-20. Branch `feat/experience-step2b1` from `main` (`523b6a0`), local commit `35108c9`. **Not pushed, not merged. The migration has not been applied to any database, and no write-mode backfill was run.**

## Read this first: jobs are not stored

The database has only providers, companies and discovery candidates. The API fetches jobs live from each ATS on every request. So:

- there is **no job create or update flow** to hook persistence into,
- there are **no stored jobs** to backfill. The "saved jobs" are snapshot files from the 20 December collection run.

I therefore built storage for experience only, with one save function ready to be called by a job collector. **Nothing calls it yet**, apart from the backfill and tests. I did not make the API write during reads, and did not create a jobs table, which is a larger design decision.

## Design

| Table | One row per | Holds |
|---|---|---|
| `job_experience` | job | company, provider's job ID, input fingerprint, extractor version, conflicts, time |
| `job_experience_requirements` | requirement | minimum, maximum, required / preferred / unspecified, source, field, evidence |

- A job is identified by **company and provider job ID**, so a future jobs table can link to it.
- The ATS field and the description are **separate rows**, each with its evidence. Conflicts are also recorded on the job. There is no "verified" flag, and nothing chooses between them.
- A job with no requirement still gets a row, so it is not processed again.

## Behaviour

| Situation | Result |
|---|---|
| Same text and field values | Not extracted, not written |
| Description or field changed | That job's rows are replaced in one transaction |
| Extractor changed (version raised) | Replaced on the next run |
| Description missing, but rows were read from it before | Old rows kept (usually a failed detail request) |
| Workday | Skipped |
| Reading | Plain query, no extraction |

A test fails if extraction output changes without the version being raised. It uses a small sample, so **raising the version is still a manual responsibility**.

## Backfill

`npm run backfill:experience -w @zobhira/ats -- --file <run.jsonl> [--limit N] [--write]`

A **dry run unless `--write`** is given. It prints progress every 25 companies. It is resumable: running again skips what is stored. It only takes a company whose ID, name and provider all match the target database.

Dry run over the saved run against the dev database: 723 companies, 19,605 jobs, **20,193 requirement rows** (the same count as the earlier evaluation), 15 companies skipped, 0 failed.

## Tests

ats 385/385 (12 new), database 2/2, api 20/20, typecheck passes. The persistence tests build the whole migration chain in a temporary schema and drop it afterwards. Checked afterwards: no test or benchmark rows in the real tables, and no temporary schema left.

## Performance

Measured on 2,235 jobs from 51 companies, written to a temporary schema on the **cloud dev database** from a laptop (round trip about 99 ms).

| Measure | Result |
|---|---|
| Extraction | 0.5 ms per job |
| Fingerprint only | 0.03 ms per job |
| First write, including extraction | 51 s, about 23 ms per job |
| Second run, nothing changed | 17 s, nothing extracted or written |
| Read 480 jobs of one company | 364 ms |
| Extract the same 480 jobs | 232 ms |

**Here, reading stored values was not faster than extracting them.** The time is network round trips. With Postgres on the same server as the API it should be much faster, but I have not measured that. The second run is also round trips: a few per company.

A full backfill from this laptop would take roughly 8–15 minutes.

## Storage

About **0.5 KB per job** including indexes, **about 10 MB** for 19,605 jobs.

## Migration risks

| Risk | Note |
|---|---|
| Existing data | Low: two new tables, no existing table altered. Adding the foreign key locks `company_registry` briefly |
| Order | Apply the migration (`npm run db:migrate -w @zobhira/database`) before any write. The API does not read the tables, so code first is harmless |
| Rollback | `down.sql` is applied by hand, and the migration row removed from `_prisma_migrations`. Stored values are lost but can be rebuilt |
| Stale jobs | Rows for jobs that close are never removed. Needs the job collector |
| Job identity | If a provider changes its job IDs, the old rows stay and new ones are added |
| Deleting a company | Removes its rows |
| Tests | They now need a database user allowed to create schemas, and add about 16 s |

## Local note

Regenerating the Prisma client reported a locked engine file, because a local server was running. The client code was generated and works, and the engine version is unchanged. Running `npm run db:generate -w @zobhira/database` with servers stopped will finish cleanly.

## Decision needed

Persisted values only become useful once jobs are collected and stored. The natural next step is designing a jobs table and collector, which I have not started.

## Evidence

In `2026-12-20-experience-step2b1-evidence/`: `migration.sql`, `down.sql`, `dry-run-totals.json`, `benchmark.json`, `persistence-tests.txt`.
