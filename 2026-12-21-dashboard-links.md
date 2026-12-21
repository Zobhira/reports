# Dashboard counts open the Jobs page with filters

2026-12-21. Branch `feat/dashboard-links`, built on main `61d2e5a`. **Approved, pushed and merged:** merge commit **`1cd06590f3769cb9310578b3706f77ec984f8c86`** is the remote main (local and remote verified equal). Before merging, on the branch: ATS 483, database 2, API 36 tests, typecheck and the admin build all passed. Admin app only; no API, extraction, schema, collection, scheduling or deployment change.

## What changed

**Jobs page filters now live in the address.** `/jobs?eligibility=unclear&level=fresher&provider=keka&flag=NO_DESCRIPTION_FROM_SOURCE&q=analyst&company=646`. Supported: `eligibility`, `level`, `provider`, `flag` (has the marker), `withoutFlag` (does not), `q` (title) and `company` (registry id; the name is looked up and shown on the chip). Unknown values are ignored, so a wrong address just shows all jobs.
- Choosing a filter adds a browser history entry, so **Back and Forward step through filter changes**; typing in the title box replaces the current entry (after a short pause) so it does not fill the history.
- Reloading or bookmarking keeps the filters; existing filters are kept when another one is added; a filter change starts again from the first page, and "Load more" works as before. Opening a job and pressing Back returns to the same filtered list. (The pages loaded with "Load more" are not stored in the address: Back shows the first page again.)
- While a new filter loads, the old count is cleared, so the page never shows a stale total.

**Dashboard counts are links** (hover shows the link; keyboard accessible):
| On the Dashboard | Opens |
|---|---|
| Total jobs tile | all jobs |
| Eligible / Unclear / Ineligible tiles | that eligibility |
| Experience bars, "All stored jobs" | that level |
| Experience bars, "Eligible jobs only" | that level and eligible |
| Provider name and Jobs count | that provider |
| Provider Eligible / Unclear / Ineligible counts (when above 0) | that provider and eligibility |
| Missing description tile and the quality marker badge | jobs with `NO_DESCRIPTION_FROM_SOURCE` |
| Unclear eligibility tile | unclear |

Not linked, because the Jobs page has no matching filter: missed last collection, closed jobs, the reasons jobs are unclear, and the run and registry tables.

Reuse: `StatTile` and `BarRow` (the shared Dashboard components) take an optional destination, so any later page uses the same behaviour.

## Checks

**Real browser** (Edge, headless, local API on Neon). Neon was slow during this test (4 to 9 seconds per list call against about 0.5 s earlier; the company endpoint stayed fast), so waits were lengthened; this is a database response-time issue, not a page problem.
- Tiles and links: Unclear tile gives `/jobs?eligibility=unclear` with 4,185 jobs and the dropdown set to Unclear; Total gives 24,404; Fresher (all) 926; Fresher (eligible) 831; Missing description tile and the marker badge 2,731; provider keka 3,513; keka eligible 3,338. Back from each returns to the Dashboard.
- URL behaviour: adding level junior to keka + eligible gives 1,782 and updates the address; **Back** returns to 3,338 with the level cleared; **Forward** returns to 1,782; opening a job and pressing Back returns to the same filtered list; a direct address, a reload, and a company id in the address (Emerson chip, 39 ineligible) all show the right filters; clearing the company removes it from the address; wrong values are ignored; the title box and the marker filter ("without": 85 of the 175 unclear keka jobs) work and update the address.
- **One issue found and fixed:** right after Back or Forward the page briefly showed the previous count ("175 stored jobs · showing 0"); the count is now cleared when a filter changes.
- No page errors or console errors (apart from the favicon request). Verified "unclear + fresher + no description = 0" against the API: 94 unclear fresher jobs, none carry the marker.
- **Tests:** ATS 483, database 2, API 36 pass; **typecheck and admin build pass** (build output removed). The servers I started were stopped. Nothing was written to the database.

## Open issue: Neon list-query latency (observed, not yet investigated)

While testing this change, the stored jobs list endpoint was slow on the Neon development database, while it had been fast earlier the same day:

| When | Call | Time |
|---|---|---|
| Earlier (Jobs page and runs/registry tests) | `/admin/stored-jobs?limit=50` | about 0.5 s |
| Earlier | `/admin/stored-jobs/summary` | about 2.3 s |
| During this test | `/admin/stored-jobs?limit=50&eligibility=unclear` | 5.7 s |
| During this test | `/admin/stored-jobs?limit=50`, three repeats | 9.1, 7.2, 7.5 s (one earlier call 18 s) |
| After a 45 s pause | same, three repeats | 4.6, 8.9, 5.9 s |
| During this test | `/companies?limit=1` (same database, simple query) | 0.6 s |

What I checked: the only node processes running were the API and admin servers I had started, so nothing of mine was loading the database. The slow calls returned correct data (200), so this is time, not errors. Earlier in the day Neon also had intermittent "can't reach database server" episodes, cause undetermined.

Not established (hypotheses only, to test later): the list endpoint runs a count of all matching rows on every request next to the page query; the Neon free-tier compute may be starting up or throttled after idle periods; network distance; the table is larger than earlier in the day (it is not: 24,404 jobs both times). Suggested later steps, when you want them: time the page query and the count separately, check Neon's own query statistics, and compare a few times of day. No change was made.

## Next (not started)

Waiting for your instructions.
