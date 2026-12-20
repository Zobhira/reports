# Phase 3: collection completeness and job-closing simulation

2026-12-21. Branch `feat/job-storage-phase1`, commit `aef2c11`. **Closing is not switched on. Not pushed, merged or deployed. Nothing migrated or written on Neon. No scheduling, no API change.**

## Result

- Every connector now reports **complete**, **incomplete** or **unknown**, with its evidence.
- Of 738 active companies (Workday excluded), **395 boards were verified complete**, 325 are unknown, 4 incomplete and 14 returned "not found".
- A bug was found: **Manatal returns 20 jobs a page and only the first page was read.**
- Closing is planned and counted, never applied.

## 1. Connector audit

| Provider | Companies | How completeness is proven | Complete | Unknown | Incomplete | Failed |
|---|---|---|---|---|---|---|
| Ashby | 167 | No total: unknown | 0 | 162 | 0 | 5 |
| Greenhouse | 162 | Stated total | 155 | 0 | 0 | 7 |
| Keka | 123 | No total: unknown | 0 | 123 | 0 | 0 |
| Lever | 113 | A request past the last posting returns nothing | 112 | 0 | 0 | 1 |
| SmartRecruiters | 97 | Stated total | 97 | 0 | 0 | 0 |
| Oracle | 29 | Stated total | 26 | 0 | 3 | 0 |
| Recruitee | 21 | No total: unknown | 0 | 21 | 0 | 0 |
| Personio | 17 | No total: unknown | 0 | 16 | 0 | 1 |
| Manatal | 4 | Stated total | 3 | 0 | 1 | 0 |
| Teamtailor | 2 | Feed links no further page | 2 | 0 | 0 | 0 |
| Breezy | 2 | No total: unknown | 0 | 2 | 0 | 0 |
| Rippling | 1 | No total: unknown | 0 | 1 | 0 | 0 |
| BambooHR | 0 | Stated total | | | | |
| Workable, Comeet | 0 | No total: unknown | | | | |
| **All** | **738** | | **395** | **325** | **4** | **14** |

Measured with list requests only, so failed job details are not counted here. BambooHR, Workable and Comeet have no active companies; their behaviour comes from tests (BambooHR and Workable responses were also looked at on one public board each).

### Changes made to connectors

| Connector | Before | Now |
|---|---|---|
| Manatal | First page only: one company showed 20 of 493 jobs | All pages (492 of 493) |
| Teamtailor | Ignored the feed's `next_url` | Follows it |
| Lever | No check | One extra request per company checks the end |
| All | A response without a job list looked like an empty board | Marked incomplete |

**The Manatal bug is also in `main`**, so the live API shows only 20 of that company's jobs.

### Limitations

- **Unknown (325 companies, 44%):** these providers give nothing to check the list against. Their jobs can never be closed under these rules. They are probably full lists, but that is not proof.
- **Oracle:** three large boards returned one or two fewer jobs than stated (387 of 388, 6,222 of 6,223, 3,408 of 3,410). They stay incomplete.
- **Timeouts:** in the first pass, eight large or slow requests hit the 10-second limit while eight companies ran at once. Retried one at a time, each took 1–7 seconds. Real collection runs the same way, so some large boards may fail now and then. This was not changed.
- **Not found (14 companies):** their registry entries look outdated. Nothing was removed.

## 2. Closing rules

A job **would close** only when all of these hold:

1. It is stored and open.
2. It is missing from two collections of its company in a row.
3. Both succeeded and were verified complete.
4. No detail request failed.
5. The board was not empty, and no more than half the jobs (and more than five) vanished at once.
6. The second miss is at least 6 hours after the first.

Any collection that fails these starts the count again. Being listed again also resets it. Each company is judged separately.

Each job in a run's report has a decision (`would_close`, `waiting`, `keep`) and a reason. Nothing sets `closedAt`; a test checks that.

A dry run shows the same decisions using the stored counts, and writes nothing.

## 3. Sample run on real boards

The same 30 companies as Phase 2, into a throwaway database: one write run, then one dry run.

| | Write | Dry run |
|---|---|---|
| Stored jobs created / unchanged | 2,373 / 0 | 0 / 2,373 |
| Boards complete / unknown / incomplete | 14 / 14 / 2 | 14 / 14 / 2 |
| Companies failed, requests rate limited | 0, 0 | 0, 0 |
| Would close | 0 | 0 |
| Time | 147 s | 135 s |

Stored jobs rose from 1,901 in Phase 2 to 2,373, mostly the Manatal fix (492 jobs from one board).

**No job disappeared in the few minutes between runs, so "would close" has not been seen on real data.** Those paths are covered by tests only.

## 4. Tests

| Check | Result |
|---|---|
| Typecheck | Passed |
| ATS | 428 of 428 |
| Database | 2 of 2 |
| API | 20 of 20 |

All database tests use a throwaway database. New tests cover missing and reappearing jobs, pagination failures, empty boards, partial responses, unknown completeness, repeated runs, dry runs and each connector's completeness rule.

Phase 2 behaviour is unchanged: eligibility handling, partial details and repeat runs.

## Decisions before closing is switched on

| Question | Suggestion |
|---|---|
| Jobs from "unknown" providers | Keep them never closing for now. Later, hide jobs unseen for some days from public reads, without closing them |
| Accept a documented full list (for example Ashby) as complete? | Not without a way to check it |
| Six hours between misses | Keep |

## Other limits

- A company that moves to another provider leaves its old jobs open; no rule covers that yet.
- A real mass removal is held back and needs a person to look.
- Not tested on a real `postgres:18` server. The migration has been applied only to throwaway databases.

Evidence: [`2026-12-21-completeness-closing-phase3-evidence/`](2026-12-21-completeness-closing-phase3-evidence/). In the company file, `retry` holds the one-at-a-time result and the `summary` block is from before the retries.
