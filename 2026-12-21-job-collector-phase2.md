# Phase 2: manual job collector

2026-12-21. Branch `feat/job-storage-phase1`, commit `71f1167`. **Not pushed, merged or deployed. No migration applied to the Neon database. No scheduling, no API change.**

## Result

The collector works against live job boards. A second run over the same 30 companies created and rewrote no jobs. Nothing closes or deletes a job.

## How to use it

```
npm run collect -w @zobhira/ats -- --company 12,34                # dry run: writes nothing
npm run collect -w @zobhira/ats -- --provider lever --limit 5 --write
npm run collect -w @zobhira/ats -- --all --write --report run.json
```

Companies must be chosen. `--write` needs the new migration applied to that database, which has not been done.

## Safety requirements

### 1. Tests no longer touch the development database

- `npm test` now starts a throwaway Postgres (PGlite, free, runs inside Node), migrates it and discards it.
- Ten test files used whatever `.env` pointed to, including older ones that write rows. All are covered.
- A test started another way gets an unreachable address.
- Another database is used only if `ZOBHIRA_TEST_DATABASE_URL` is set.
- Test files run one at a time, because PGlite has a single session. The ATS suite takes about a minute.

In Phase 1, the first test run created a temporary schema on Neon and removed it. That can no longer happen by default.

### 2. Jobs that stop being eligible

- They leave public reads in the same save. They are not closed.
- The previous verdict, reason and evidence go to `job_eligibility_history`.
- A stored job renamed to a placeholder ("General Application") is hidden too.
- **A problem found and fixed:** SmartRecruiters, Oracle and Rippling skip jobs that look foreign. A stored job that moved abroad would never have been updated and would have stayed public. Stored jobs now always get their detail request.

### 3. Failed detail requests

**A second problem:** when an Oracle detail request fails, the connector falls back to a one-line summary, which would have replaced the full description. Connectors now flag the failure.

| Case | What happens |
|---|---|
| Stored job, details failed | Only title, location, locations and workplace type are taken from the list. Description, apply link, raw data and the rest stay |
| Those fields show a change | Saved, and eligibility and experience are worked out again with the stored description |
| New job, details failed | Not stored; picked up by a later run |
| Stored description, none arrives (any provider) | Treated the same as a failed request |

The cost: if a provider really removes a description, that job's department, dates and pay stay at their old values.

## Real collection

30 companies, about three per provider, boards of up to 500 jobs, into a throwaway database on a laptop. The company list was copied from the registry (read only).

| | Dry run | First write | Second write |
|---|---|---|---|
| Time | 143 s | 146 s | 139 s |
| Jobs fetched | 3,212 | 3,212 | 3,212 |
| Created | 1,901 (would) | 1,901 | 0 |
| Updated | 0 | 0 | 0 |
| Unchanged | 0 | 0 | 1,901 |
| Skipped as ineligible or placeholder | 1,311 | 1,311 | 1,311 |
| Companies ok / incomplete / failed | 29 / 1 / 0 | 29 / 1 / 0 | 29 / 1 / 0 |
| Requests / rate limited | 1,180 / 0 | 1,180 / 0 | 1,180 / 0 |

- Stored: 1,597 eligible, 304 unclear; 22 without a description.
- The one incomplete company is an Oracle board that returned 3,405 of 3,407 listed.
- Fetching is almost all the time. Saving took a few seconds per provider. The slowest company was an Oracle board: 139 s, 504 requests.
- **24 of 30 companies came from connectors that cannot say whether they read the whole board.**

A full run was not made. The earlier audit fetched 738 companies in about 20 minutes, so expect roughly that plus saving.

## Storage

| Table, after the first write | Size |
|---|---|
| `jobs` | 9.6 MB |
| `job_raw` | 11.5 MB |
| `job_experience_requirements` | 0.46 MB |

About 11 KB per job, so roughly **220 MB for 19,600 eligible jobs**, plus about a sixth more if unclear jobs keep the same share. This is below the earlier estimate of 335 MB.

After the unchanged second run, `jobs` had grown to 12.2 MB. Each unchanged job still gets its "last seen" time updated, which leaves old row versions. A normal Postgres server reclaims these automatically; that was not measured here.

## Tests

| Check | Result |
|---|---|
| Typecheck | Passed |
| ATS | 408 of 408 |
| Database | 2 of 2 |
| API | 20 of 20 |

New tests cover dry runs, repeated collections, updates, failed details, failed companies, jobs moving abroad and back, missing jobs, timeouts and overlapping runs. The collector tests use the real SmartRecruiters and Lever connectors against an in-memory board.

## Limits

- Jobs that disappear from a board stay stored and public until Phase 3. **Do not serve the API from these tables before then.**
- Not tested against a real `postgres:18` server. Timings do not reflect Neon, which is much slower per write from a laptop.
- A company that exceeds 10 minutes is recorded as failed; its requests may continue until the command exits.
- A run silent for 10 minutes (for example a sleeping laptop) is treated as dead, so another could start.

## Next

Phase 3: check each connector's paging so it can report completeness, then design closing. Waiting for approval.

Run data: [`2026-12-21-job-collector-phase2-evidence/`](2026-12-21-job-collector-phase2-evidence/).
