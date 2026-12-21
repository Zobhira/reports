# Admin Collection Runs pages

2026-12-21. Branch `feat/admin-runs-page` (commit `0c4cf68`), built on main `1cd0659`. **Real-data smoke test passed; pushed and merged:** merge commit **`5ecb1ad28586ac0ab6639e8bce7fe8442d367dea`** is the remote main (local and remote verified equal). Admin app only; no API, schema, extraction, collection, scheduling or deployment change.

## What was built

**Collection runs** (`/runs`, new "Collection runs" item in the sidebar): run history, newest first, with run number (link), start, status badge, **duration**, companies, **failed companies** (a red count that links to that run's failures), jobs **created**, **updated** and unchanged. Status filter (kept in the address, so Back and Forward work). **Pagination:** 25 per page with "Load more"; the line above the table shows the total and how many are loaded.

**Run detail** (`/runs/:id`): status, start, finish and duration; tiles for companies (ok / incomplete / failed), created (of fetched), updated, unchanged and hidden; the list completeness counts for the run; a filter for the company result (all, ok, incomplete, failed; in the address); a table with company, provider, result, completeness, time, fetched, created and updated. **Opening a company row** shows the error message, the list completeness with its recorded evidence, every job count that is above zero (fetched, created, updated, unchanged, hidden, skipped, partial, deferred, held back, detail and page failures, rate limited, requests, would close), what would block closing, and a link to that company's stored jobs (`/jobs?company=...`). Company results are paged by the API (50 at a time, "Load more"). Unknown or invalid run ids show "This collection run does not exist", and an invalid id makes no API request.

**Reuse:** existing Table, Select, Badge, Breadcrumbs, DisclosureToggle and DisclosurePanel, and the Dashboard's `StatTile`. The time and count formatting that was private to the Dashboard moved into a shared `lib/format.ts`, which the Dashboard now imports (its output is unchanged).

## Verification

**1. Real-data browser smoke test (after Neon and this machine's internet came back).** Edge (headless) drove the pages against the real Neon data through the local API; the figures shown were compared with the API's own answers.
- **Runs list:** 80 runs, 25 shown; the newest row (#80, completed, 1m 17s, 1 company, 362 unchanged) matches the API. **Pagination:** "Load more" three times reaches 80 rows with no repeats (#80 down to #1), the button disappears, and the "created" column adds up to **24,404, exactly the number of stored jobs**. The status filter changes the address (completed: 80).
- **Run detail (#71, the newest run with a failure; the API lists 24 runs with failures):** 25 companies, ok 24 and failed 1; completeness complete 14, incomplete 1, unknown 10; 36 s; 1,957 fetched, 0 created, 656 unchanged. All match the API.
- **Failed company:** the failed filter shows 1 company, **Finvest (ashby), "Request failed with status 404"**, matching the API. Its expanded row shows the error, completeness "incomplete: the collection failed: Request failed with status 404", 1 request, and "closing would be blocked by: collection failed".
- **An ok company** (Anthropic, greenhouse): completeness "complete: read 724, the provider states 724", fetched 724, unchanged 65, skipped 659.
- "Show this company's stored jobs" opens the Jobs page for that company (65 jobs).
- No page errors, no server errors. Screenshots were viewed; layout is clean.
- **Detail pagination:** the real runs are small (the largest, #13, has 30 companies, and the page loads 50 at a time), so the company paging in the run detail cannot appear with real data. It was checked earlier on a synthetic run with 60 companies (50 shown, then 60), and the API's paging was tested in the runs and registry API task.

**2. Earlier checks (kept):** a synthetic-data browser test while Neon was unreachable (list paging, filters, run detail paging, bad ids) found and fixed one issue (an invalid run id made a pointless API request).

**3. Final checks before merging:** ATS 483, database 2, API 36 tests pass; typecheck and the admin build pass (build output removed). All servers I started were stopped. Nothing was written to the database.

## Open issue update: Neon

During the earlier attempt, calls from this machine failed for over an hour with "can't reach database server". It turned out that this machine's general internet connection was not working at the time (web requests to other sites also timed out), so the cause was most likely this machine's network, not Neon. After the connection came back, the first call took 4.3 s and then 1.1 s and 0.5 s. The earlier slow list queries (4 to 9 seconds) are still unexplained; see the dashboard links report.

## Next (not started)

Waiting for your instructions.
