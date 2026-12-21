# Collection runs and registry health API (read-only)

2026-12-21. Branch `feat/runs-registry-api` (`9a9390e`), built on main `729ea51`. **Approved, pushed and merged:** merge commit **`04805318cda08b0cd54228b4c97a1fdba3299e92`** is the remote main (local and remote verified equal). Tests run on the branch before merging: ATS 483, database 2, API 36 passed; typecheck passed. No change to collection logic, the database schema or any existing endpoint; no scheduling or deployment.

## Endpoints

All four sit under `/admin` behind the **same local-only guard** as the stored jobs API (`ENABLE_ADMIN_ROUTES=true`, not production, request from this machine, not forwarded; otherwise 404).

| Endpoint | Returns |
|---|---|
| `GET /admin/collection-runs` | Run history, newest first. Filter `status`; paging `limit` (1 to 100) and `cursor`. Each run: status, start, last heartbeat, finish, **duration in seconds** (empty until it finishes), companies, **failed companies**, jobs fetched, created, updated, unchanged and hidden, and the full stored totals |
| `GET /admin/collection-runs/:id` | One run with counts by company status and by list completeness, and its companies (name, provider, status, **error**, completeness and its evidence, duration, job counts, what closing would do). Filter `status=failed` to see only failures; paging by company |
| `GET /admin/registry-health` | Companies, a page at a time: provider, tier, active, **health**, **last successful collection**, **failure streak**, last error, **completeness** of the list in its latest run (complete, incomplete, unknown, or none if never collected), latest run, stored job count. Filters: `provider`, `health`, `completeness`, `tier`, `q` (name) |
| `GET /admin/registry-health/summary` | Companies **by provider** (counts by health and by completeness, stored jobs), the same for all companies, and the 20 longest-failing companies |

Health, worked out from the registry row: **disabled** (switched off; the reason is in the last error), **failing** (the last collection failed), **never collected** (active, no success yet), **healthy**.

## Verified against Neon

Run on a local copy of the API, queried, then stopped (my process). Nothing was written.

- **Runs:** 80 runs, all completed. Summing "jobs created" over all 80 gives **24,404, exactly the number of stored jobs**. 24 runs contained at least one failed company (mostly the permanent 404s found earlier). Run 71: 24 ok and 1 failed; the failure is Finvest, "Request failed with status 404", with duration 36 s. List 1.8 s, detail 0.4 s.
- **Registry:** 830 companies: 729 healthy, 92 never collected (all Workday, kept out), 9 disabled (the stale boards disabled earlier, with reasons), 0 failing. List completeness in the latest run: 395 complete, 13 incomplete, 330 unknown, 92 none. By provider: ashby 170, greenhouse 159, keka 123, lever 113, smartrecruiters 97, workday 92, oracle 29, recruitee 21, personio 17, manatal 4, breezyhr 2, teamtailor 2, rippling 1. Summary 0.6 s, list 0.4 s.
- Disabled filter returns the 9 with their reasons (e.g. Instabase, Postman). An Oracle filter on complete lists returned 26 companies, e.g. Verisk with 19 stored jobs.
- A forwarded request got 404; the live `/companies` endpoint still returns 200.

## Tests

5 new API tests (guard, run list and paging and filter, run detail with failures, registry health with filters and paging, summary adds up). **API 36, ATS 483, database 2; typecheck passes.**

## Notes

- Dry runs write no run record, so they do not appear in the history.
- "Failing" means the last collection failed; a company disabled on purpose shows as disabled, not failing. The 330 "unknown" companies are those whose list cannot prove it is complete (closing stays off for them, as reported before).
- The earlier full collection ran as many small runs, so there is no single run with all 738 companies; the summary and registry view give the whole picture.
- Still waiting for the admin app to use these endpoints (not started).

## Next (not started)

Waiting for your instructions.
