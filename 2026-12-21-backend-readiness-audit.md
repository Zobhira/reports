# Backend pipeline readiness audit

2026-12-21. Main at `4432043`. **Read-only: no code and no data changed.** Figures are from the Neon development database (24,391 jobs, 263 MB, 729 active non-Workday companies) and the code on main. Workday excluded.

## Verdict

**The collection pipeline and the stored data are ready. The API and the admin app are not.** Jobs are collected, judged, stored and idempotent. But the only job endpoint in the API calls the employers' sites live and ignores the database, so an Admin Dashboard cannot be built on it. Building a read API over the stored data is the one essential step. Four smaller decisions and one confirmed bug (below) should be settled with it.

## What is complete

| Area | State | Evidence |
|---|---|---|
| Collection | Complete for 12 providers (Workday excluded) | 738 companies in 30 min, repeat creates 0 and updates 0; timeouts retried; stale boards corrected; 1 failing company left (none among active ones) |
| Persistence | Complete | jobs, raw payloads, experience requirements, eligibility history, run history; all fields reproducible from stored data |
| India eligibility | Works, one bug found | 20,206 eligible, 4,185 unclear, 0 ineligible stored; every verdict reproduces from stored fields |
| Skills | Works | average 6 skills on jobs with a description; 93% of them get at least one |
| Experience | Works, with policy points | level and stated years stored; ATS-versus-description conflicts recorded |
| Quality flags | Complete | `NO_DESCRIPTION_FROM_SOURCE` on 2,731 jobs; list column with an index for reports |
| Lifecycle | Simulation only, by decision | counts missed collections and says what would close; nothing closes; 0 jobs closed |
| Tests | 475 ATS, 2 database, 20 API; typecheck clean | the API tests cover only the companies routes |

## Confirmed bug

**B1. "Hajdú-Bihar" (a Hungarian county) is read as the Indian state Bihar.** 44 Emerson jobs located in Hungary and Romania are stored as `eligible` with the reason "located in India". It is a place-name match inside foreign text. I looked at the other groups that are eligible although the source's country list lacks India (about 126 jobs) and found them legitimate (India is one of several listed offices, or a "hire regardless of location" remote role). Fixing B1 changes an eligibility rule, so it needs your approval; it is small and testable.

## Gaps that matter before the Admin Dashboard

**Essential**

1. **The job API reads live, not stored.** `/companies/:id/jobs` fetches from the employer on every call: for Aster DM Healthcare that is about 2,400 requests and 5 minutes. The admin Companies and Job Detail pages use it, and the Jobs, Dashboard and Settings pages are empty stubs. The stored-job reader `getPublicJobs` exists but nothing calls it.
2. **No endpoints for the data the dashboard needs:** a stored-jobs list with filters and paging (provider, company, eligibility, level, quality marker, posted date), a job detail (eligibility evidence, requirements, raw source, flags), overview counts, collection runs with per-company results and closing simulation, and registry health (failing, disabled and why).
3. **No sign-in.** The API is open; the sensitive "review" route is only switched off by a setting. The dashboard needs at least a simple guard, or to stay local-only until sign-in exists.

**Decisions I need from you (each blocks a screen or a rule)**

4. **Manatal jobs have no apply link and no posted date** (505 jobs, 500 eligible and visible). Your rule is that users apply on the employer's page, so these cannot satisfy it. Hide them from public views, or show them with a "no link" marker?
5. **Unclear eligibility has no review path.** 4,185 jobs (17%) wait in "unclear" (571 at Agency alone) and there is nowhere to store a human decision. Should the first dashboard be view-only, or include an override with history?
6. **Closing cannot reach most jobs, and stale jobs pile up.** Only companies whose list is verified complete can close jobs, and today 271 companies hold 5,022 jobs whose list completeness is "unknown" (every Keka, Ashby, Recruitee, Personio, Rippling and Breezy company), plus 877 on incomplete lists. Meanwhile 3,626 eligible jobs are over a year old and 1,940 over two (oldest 2014). If you switch closing on later, those groups need a rule (for example "a single full response with no paging counts as complete").
7. **Experience policy points** (no bug): 3 stated years counts as junior (490 jobs), and 871 jobs with "Senior" in the title are entry-level because their stated years are low ("Senior Executive" is an entry grade in many Indian companies); 697 Keka jobs (20% of Keka) have ATS years that disagree with the description (the ATS value wins); 2,898 eligible jobs (14%) have an unclear level. Fine for the dashboard if shown as is; say if the 3-year boundary should move.

**Can wait**

- Similar postings are not merged: 1,541 groups (5,817 jobs) share company, title and place, mostly different facilities or openings.
- 1,579 jobs with a description yield no skills (7%).
- Company enable and disable only exist as a command; the dashboard can read first.
- No users, organisations or applications tables yet (the empty API modules); not needed for an admin read view.
- Indexes beyond company, status and marker will be wanted for filtered lists, but 24,000 rows are fine for now.

## Recommended order

1. Approve and fix **B1** (small).
2. Settle decisions **4 to 6** (4 and 5 shape the screens; 6 can be answered later).
3. Build the **read API over stored data** (items 1 and 2) with tests; a basic guard (item 3).
4. Then the Admin Dashboard screens: overview and quality, jobs list and detail, collection runs, registry health.

Not needed first: scheduling, deployment, production tuning, de-duplication, skill expansion.

## Operational notes

- Per the handoff, the production database has not had the jobs, countries and quality-flag migrations, the registry corrections or the quality backfill applied; each is needed before the new code runs there.
- Neon dropped connections for a while during the last cycle; collection runs should tolerate that (retries exist for the employer calls, not for the database).
- Database size 263 MB; about 237 MB of an assumed 500 MB remain.
