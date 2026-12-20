# Phase 4 plan: controlled daily collection trial

2026-12-21. **A plan only.** No collection was run, no migration applied, no code changed, nothing written to any database.

## Before the trial: what has to be built

The current command cannot run this safely or measure all of it. To be approved and tested first:

1. **Local-only guard.** The command reads `.env`, which points at Neon. A trial launcher sets the local database address and refuses any host but `127.0.0.1`.
2. **Settings:** `--concurrency`, `--per-provider`, `--request-timeout`.
3. **Report additions:** peak memory, timed-out requests.
4. **Daily summary script:** counts, eligibility changes, database size and the checks below.
5. **Backup and restore script.**

## 1. Schedule

Seven days, five at the minimum. One manual run a day at about the same time, so misses are more than 6 hours apart.

| Day | Run | Extra |
|---|---|---|
| 0 | Set up; dry run | Confirm the guard and the database address |
| 1 | First write | Baseline counts and size |
| 2 | Daily | First possible "waiting" jobs |
| 3 | Daily, then a second run an hour later | Repeat-run and "too soon" check; restore drill |
| 4 | Daily, **interrupted with Ctrl+C**, then resumed | Recovery drill |
| 5–7 | Daily | First "would close" possible from day 3 |

## 2. Sample

65 companies, chosen from saved data: [`sample.csv`](2026-12-21-phase4-trial-plan-evidence/sample.csv).

| Provider | Companies | Provider | Companies |
|---|---|---|---|
| Greenhouse | 10 | Keka | 6 |
| Lever | 8 | Recruitee | 6 |
| Ashby | 7 | Personio | 5 |
| Oracle | 7 | Manatal | 4 (all) |
| SmartRecruiters | 7 | Teamtailor, Breezy | 2 each (all) |
| | | Rippling | 1 (all) |

- About 30,200 postings listed, 3,500 stored (eligible or unclear), 2,500 requests per run.
- Includes the largest boards, those that timed out, incomplete Oracle boards, empty boards and two that return "not found".
- From Phase 3: 33 complete, 26 unknown, 4 incomplete, 2 failing.

## 3. Concurrency and timeouts

| Setting | Now | Trial |
|---|---|---|
| Companies at once | 8 | **4** |
| Per provider | 2 | 2 |
| Requests per host | 4 | 4 |
| Request timeout | 10 s | **30 s** |
| Company timeout | 10 min | 10 min |

Large boards timed out with eight running on this laptop and took 1–7 seconds alone. Keep the settings fixed for the whole trial. If timeouts continue, record it and decide about retries afterwards. A 429 is never worked around.

## 4. Daily measurements

| Measure | Source |
|---|---|
| New, updated, unchanged, partial, deferred | Run report |
| Eligible → ineligible and back | `job_eligibility_history` |
| Failed companies and reasons; timeouts; 429s | Run records |
| Complete / unknown / incomplete, per provider | Run records |
| Runtime total and slowest ten; peak memory | Run report |
| Database size, per table, and row counts | Summary script |
| Jobs without a description | Summary script |
| Would close, waiting, held back | Run report |

## 5. Closing: simulation only

- Rules unchanged: two verified complete collections in a row, at least 6 hours apart; failures, unknown results and suspicious boards restart the count.
- Nothing sets `closedAt`. Each daily summary checks that the count of closed jobs is zero.
- **Every "would close" job is opened by hand** (up to 50 a day, then a random 50). Record gone or still live. A still-live one is a false close.
- Manatal has no apply link, so check it on the company's careers page.
- For unknown providers, count the jobs that go missing, to see what never closing costs.

## 6. Recovery

| Problem | Action |
|---|---|
| Run interrupted | Saved companies stay. Wait 10 minutes (the run is then marked abandoned) and run again |
| Some companies failed | Rerun only those with `--company`. Their miss count has restarted, by design |
| "Another collection is running" | Wait 10 minutes; do not edit the database first |
| Database will not start or looks wrong | Restore the last dump into a new database |
| Same company fails three days | Note the cause; keep it in the sample |
| Rate limited | Stop, wait until the next day; do not raise limits |

## 7. Database

**Recommended: native PostgreSQL 18, not Docker.** The laptop has 5.9 GB of memory with about 1.2 GB free, and Docker Desktop alone could use more than that. PostgreSQL 17 is installed here but is missing server files, so install 18 (the production version).

- **Setup:** unpack the free Windows binaries; `initdb` a new data folder outside both repositories; listen on `127.0.0.1:55432` only; set a password and keep it in an ignored file.
- **Schema:** apply the migrations to this database only. **This needs your approval.**
- **Companies:** copy the providers and the 65 registry rows from Neon, reading only.
- **Backup:** `pg_dump -Fc` after each day's run, kept outside the repositories. Never commit a dump.
- **Restore drill (day 3):** restore into a second database and compare row counts.
- **Cleanup:** stop the server; after your approval delete the data folder; keep the last dump 30 days.

Alternative: a `postgres:18` container, if you close other programs first.

## 8. Pass or fail

All must hold to move toward production.

| Check | Pass |
|---|---|
| False "would close" among those checked | **0** |
| Jobs actually closed or deleted | **0** |
| Ineligible jobs in public reads | **0** |
| Descriptions lost after a failed detail request | **0** |
| Interrupted run recovers with no database editing | Yes |
| Restore matches row counts | Yes |
| Company failures per day, not counting "not found" | 3% or less (2 of 63) |
| Rate-limited requests | None, or under 0.5% with no company failing |
| Repeat run an hour later: rows created or rewritten | Under 1% |
| Verified complete among providers that can prove it | 90% or more |
| Run time / peak memory | 30 minutes or less / 700 MB or less |
| Database after day 7 | Under 500 MB |

A false close or a public ineligible job stops the trial. Other failures are fixed, then the affected days repeated. If no job ever reaches "would close", closing is not proven and the trial is extended.

Passing does not approve production: that also needs the VPS checked, a backup plan and a decision on unknown providers.

## 9. Resources and effort

These are estimates.

| Item | Estimate |
|---|---|
| Run time | 10–20 minutes, unattended |
| Memory | Collector 300–600 MB, PostgreSQL 100–300 MB. Close the browser and editor |
| Disk | Under 1 GB including dumps (120 GB free) |
| Network | A few hundred MB a day, not measured |
| First-day setup | About an hour |
| Each day | 20–30 minutes: start, check "would close", read the summary |

The laptop must stay awake during a run.

## 10. The Manatal fix

- All four Manatal companies are in the sample. The fix exists only on the branch, which is what the trial runs.
- Day 1: the largest board should read about 492 of 493, not 20. Check ten jobs from later pages on the careers page.
- Daily: listed against stored, and no sudden drop.
- Automated tests already cover several pages and a failed page.
- One posting short makes that board incomplete, so it may never count a miss.
- **Finding:** Manatal, Workable and Comeet jobs carry **no apply link**. That breaks the direct-apply requirement, so they should not be shown publicly until a link is confirmed.

## Needed from you

1. Approve building the five items above.
2. Approve installing PostgreSQL 18 and applying the migration to that local database only.
3. Say who does the daily "would close" checks.
