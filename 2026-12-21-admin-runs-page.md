# Admin Collection Runs pages

2026-12-21. Branch `feat/admin-runs-page` (commit `0c4cf68`), built on main `1cd0659`. **Local only: not pushed or merged.** Admin app only; no API, schema, extraction, collection, scheduling or deployment change.

## What was built

**Collection runs** (`/runs`, new "Collection runs" item in the sidebar): run history, newest first, with run number (link), start, status badge, **duration**, companies, **failed companies** (a red count that links to that run's failures), jobs **created**, **updated** and unchanged. Status filter (kept in the address, so Back and Forward work). **Pagination:** 25 per page with "Load more"; the line above the table shows the total and how many are loaded.

**Run detail** (`/runs/:id`): status, start, finish and duration; tiles for companies (ok / incomplete / failed), created (of fetched), updated, unchanged and hidden; the list completeness counts for the run; a filter for the company result (all, ok, incomplete, failed; in the address); a table with company, provider, result, completeness, time, fetched, created and updated. **Opening a company row** shows the error message, the list completeness with its recorded evidence, every job count that is above zero (fetched, created, updated, unchanged, hidden, skipped, partial, deferred, held back, detail and page failures, rate limited, requests, would close), what would block closing, and a link to that company's stored jobs (`/jobs?company=...`). Company results are paged by the API (50 at a time, "Load more"). Unknown or invalid run ids show "This collection run does not exist", and an invalid id makes no API request.

**Reuse:** existing Table, Select, Badge, Breadcrumbs, DisclosureToggle and DisclosurePanel, and the Dashboard's `StatTile`. The time and count formatting that was private to the Dashboard moved into a shared `lib/format.ts`, which the Dashboard now imports (its output is unchanged).

## Verification, and an important limit

**Neon was unreachable during this task, so I could not check these pages against the real Neon data.** Every API call that needed the database failed with "can't reach database server" after 5 seconds, for roughly 40 minutes, over many retries, including after restarting my API process. The database host name resolved and its port answered a TCP test, but queries failed and a general web request from this machine also timed out, so it looks like a network or Neon-side problem rather than anything in the code. It is the same kind of episode seen earlier in the day.

What I did instead, clearly **not real data**: I ran the same API in front of a throwaway in-memory database (the one the tests use; nothing installed, nothing touching Neon) filled with synthetic runs (42 runs; one with 60 companies including failures, incomplete and unknown lists; one running; one abandoned), and drove the pages in a real Edge browser:
- **List:** the sidebar link opens `/runs`; 42 runs, 25 shown, "Load more" gives 42 and the button disappears; the status filter changes the address and the count (completed: 40); Back restores the filter; a running run shows "running" as its duration; the red failed count opens that run's failures only.
- **Detail:** tiles and counts add up; the failed filter shows the company with its error message; an expanded row shows the error, completeness evidence, counts and closing blockers; the stored-jobs link opens the Jobs page for that company; run 1 shows "60 companies, showing 50" and "Load more" gives all 60; the incomplete filter gives the 4 incomplete companies with the evidence "1 page of 4 could not be read".
- **Bad ids:** an unknown run and an invalid id show the "does not exist" message.
- Two screenshots were viewed; the layout is clean.
- **One issue found and fixed:** an invalid run id made a pointless API request.

**Tests and checks:** ATS 483, database 2, API 36 pass; typecheck and the admin build pass (build output removed). All servers I started were stopped.

**Not yet done:** a browser check against the real Neon data (the 80 real runs, including Finvest's 404 in run 71). It needs Neon to be reachable again. The API behind these pages was already verified against Neon in the earlier runs and registry API task.

## Open issue update: Neon

Besides the earlier slow list queries (4 to 9 seconds), this task hit a sustained outage from this machine (about 40 minutes of "can't reach database server"). Cause not determined. Suggested later checks: whether it happens at the same hours, whether the Neon console shows the compute as suspended or unhealthy, whether another network behaves the same, and whether a direct (not pooled) connection address behaves differently.

## For your decision

The branch is ready locally. Do you want me to repeat the real-data browser check once Neon answers again before you decide, or merge on the synthetic-data check plus the earlier API verification?
