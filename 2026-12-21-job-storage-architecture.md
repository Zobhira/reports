# Proposal: persistent job storage and collection (MVP)

2026-12-21. Read-only design. **Nothing was implemented, migrated, deployed or merged.** `feat/experience-step2b1` (`35108c9`) was pushed, not merged.

## Recommendation

One Node collector that runs on a schedule on the VPS, writing to the Postgres already planned there. No queue, cache, search engine or paid service.

```
company_registry → collector (existing connectors) → eligibility + extraction → Postgres → API
```

## Measured inputs

From the saved runs, Workday excluded.

| Fact | Value |
|---|---|
| Companies | 738 |
| Jobs fetched / open to India | 45,840 / 19,605 |
| Per stored job: description / raw provider data / other fields | 5.0 KB / 10.4 KB / 0.55 KB |
| Full collection run | about 20 minutes, 329 MB peak memory |
| Duplicate provider IDs within a company | 0 |
| Apply links shared by two jobs | 0 |
| Change over 25 hours (716 comparable companies) | 50 added, up to 467 gone, 8 with changed text |

The change figures cover one weekend day. Treat them as a low-side indication, not a daily average.

## 1. Tables

**`jobs`**

| Group | Columns |
|---|---|
| Identity | `id`, `company_id`, `provider`, `external_id` |
| Content | `title`, `description`, `location`, `locations`, `workplace_type`, `department`, `employment_type`, `salary` (JSON), `apply_url`, `posted_at` |
| Derived | `eligibility_reason`, `experience_level`, `skills` (JSON), `experience_conflicts` (JSON) |
| Change tracking | `content_hash`, `derived_hash`, `first_seen_at`, `last_seen_at`, `updated_at`, `missed_runs`, `closed_at`, `closed_reason` |

**`job_raw`**: `job_id`, `payload`. The provider's original data, kept apart so `jobs` stays small. It is needed to re-run extraction without refetching.

**`job_experience_requirements`**: from step 2B1, keyed by `job_id`.

**`collection_runs`**: start, end, counts, failures.

## 2. Identity

Unique on **(`company_id`, `provider`, `external_id`)**. The provider is in the key so that a company moving to another ATS does not collide with its old IDs: the old jobs close and new ones open. A posting that is deleted and reposted under a new ID is a new job.

## 3. Feeding it from the connectors

A new `collect` command reuses `PROVIDERS` unchanged, with the existing per-host limits and the audit script's concurrency (8 companies, 2 per provider).

- Each company is fetched, processed and saved on its own, so one failure does not stop the run.
- A database lock stops two runs overlapping.
- The `last_ok_at`, `last_error` and `fail_streak` columns already exist but nothing writes them. The collector would.

## 4. Eligibility, skills and experience

Per job: connector → India eligibility → **store only eligible jobs** → experience level, experience requirements, skills → save.

- `derived_hash` covers the content and the extractor versions. If unchanged, nothing is re-extracted.
- When rules improve, stored descriptions and raw data are re-processed without contacting any provider.
- A job that stops being eligible is closed. Unclear jobs stay out; the review route keeps fetching live.
- Workday stays excluded.

## 5. New, updated, removed, expired

| Case | Rule |
|---|---|
| New | Key not stored |
| Updated | `content_hash` differs |
| Removed | Missing from **2 complete runs in a row** → closed |
| Reappears | Reopened |
| Fetch failed or incomplete | Nothing is closed for that company |
| Company suddenly returns zero jobs | Do not close; flag it for a look |
| Detail request failed | Job counts as seen; the stored description is kept |
| Expired | Sources give no dependable expiry. Treat "gone" as expired; hide jobs not seen for 7 days |

**This is the main risk.** Only SmartRecruiters, Oracle and Workday report incomplete fetches. Every other connector must be checked for paging limits before closing is switched on, or live jobs could be closed.

## 6. Duplicates and unnecessary writes

- The unique key plus upsert makes a repeated run harmless.
- Unchanged jobs get only `last_seen_at`, in one bulk update per company.
- The same employer registered twice under different tokens is not merged. No shared apply links were found; matching by title and text is not measured and is left out of the MVP.

## 7. Moving the API to stored jobs

1. A setting `JOBS_SOURCE=live|db`, default `live`.
2. A comparison script runs both per company and reports differences.
3. Switch to `db` once they match. Switching back is one setting.

The response keeps its shape. The admin app does not read `raw` or eligibility from a job, so `raw` can be dropped from stored responses. Cross-company search and public filtering become possible later, and are separate work.

## 8. Adapting step 2B1

Its migration has never been applied anywhere, so it can be changed freely before merging.

| 2B1 today | Proposed |
|---|---|
| `job_experience` table | Removed; hash, version and conflicts move to `jobs` |
| `job_experience_requirements` keyed by company + external ID | Keyed by `job_id` |
| Skip unchanged, replace stale, keep on missing description | Kept, inside the job upsert |
| Snapshot backfill | Dropped; the first collection fills the tables. A "re-process stored jobs" command replaces it |

**So do not merge the branch as it stands.** Rework it as part of phase 1.

## 9. Capacity and performance

Upper estimate for open jobs, before Postgres compression:

| Part | Size |
|---|---|
| Descriptions | about 97 MB |
| Raw provider data | about 203 MB |
| Other columns, requirements, indexes | about 35 MB |
| **Total** | **about 335 MB** |

Closed jobs add up. At up to about 470 removals a day, that could reach 200 MB a month with raw data. Retention: delete `job_raw` when a job closes, and delete closed jobs after 90 days.

**Neon free plan** (from [neon.com/pricing](https://neon.com/pricing), dated 2026-12-14), relevant to development:

| Limit | Value | If exceeded | Our use |
|---|---|---|---|
| Storage per project | 1 GB | Writes blocked | Fits with retention |
| Compute | 100 CU-hours a month | Suspended until next period | Should fit at one or two runs a day; measure it |
| Outbound transfer | 5 GB a month | Suspended until next period | Fits if change checks read hashes, not descriptions |

**Production** is your own Postgres, so those limits do not apply. I do not know the VPS's disk or memory: check that about 1 GB of disk and 600 MB of spare memory are available.

Writes from a laptop to Neon are slow because of round trips (about 23 ms per job in the step 2B1 test), so save in batches. Indexes for the MVP: the unique key, and `company_id` for open jobs.

## 10. Phases

| Phase | Work | Tests | Rollback |
|---|---|---|---|
| 1. Schema | New tables, reworked 2B1 | Migration and down script in a temporary schema | `down.sql`; nothing reads the tables |
| 2. Collector | Dry run first, then a few companies in dev | Repeat run writes nothing; update; failed detail | Empty the tables |
| 3. Closing | Completeness check per connector, then removal rules | Missed once, twice, partial, failed, zero results | Clear `closed_at`; closing is a flag, not a delete |
| 4. Trial | Daily dev runs for one week | Measure churn, size, time, memory, false closes | Stop the schedule |
| 5. Production | Back up, migrate, schedule on the VPS | First run compared with dev | Stop the timer; restore backup |
| 6. API | Read from the database behind the setting | Live against stored comparison | Set `JOBS_SOURCE=live` |

Phases 1–3 are code; 4 decides whether to continue.

## Decisions for you

| Question | Suggestion |
|---|---|
| Keep raw provider data? | Yes, for open jobs only |
| How often to collect? | Twice a day |
| How long to keep closed jobs? | 90 days |
| Store jobs with unclear eligibility? | No, not in the MVP |

## Limits of this proposal

Sizes are estimates from saved data, not from a filled database. Churn comes from a single 25-hour weekend window, and some "gone" jobs may be jobs the newer code no longer fetches. The connectors' paging behaviour was not audited.
