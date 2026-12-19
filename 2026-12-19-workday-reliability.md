# Workday reliability: work done, results and open issues

Runs made on 19 December 2026, report written on 20 December. Scope: **Workday only** (92 companies). No other provider was changed.

## Short version

* **Workday is not more reliable yet.** The last run read 18 companies; the morning run before the changes read 20.
* The job total went up (642 to 1,891 eligible), but **1,545 of the 1,891 come from one company, Genpact**, which the morning run cut off at its 10-minute limit. Without Genpact the figure fell from 642 to 346.
* What we had been calling "rate limiting" is mostly a **Cloudflare bot check** (the reply carries `cf-mitigated: challenge` and is a web page, not data). Earlier reports that describe these as rate limits should be read with this correction. Slowing down does not clearly remove it.
* We did not try to get around the check. The crawler still identifies itself, and there is no browser imitation, IP switching or challenge solving.
* The collection was **stopped after 2 of 3 planned rounds**, on request, to publish with the issues listed below.

## What changed in the code

Branch `fix/workday-reliability`. It is local only: not pushed and not merged.

* A bot challenge is recognised separately from an ordinary rate limit, and retried a limited number of times.
* Requests to Workday are spaced out, and spaced further apart when a site starts refusing (between 0.5 and 4 seconds).
* A job-detail request that was refused gets a second, one-at-a-time pass.
* A new collection command goes back to failed or incomplete companies after a pause, keeps the best result for each, does not ask again for data already received, and can resume after being stopped.

## Before and after

"Eligible" means India or remote, using the same filter in both runs.

| Measure | Before (morning, 1 pass) | After, round 1 | After, rounds 1+2 |
|---|---|---|---|
| Companies that returned jobs | 20 | 10 | 18 |
| of which complete | 7 | 3 | 5 |
| Companies with no result | 72 | 82 | 74 |
| Jobs returned | 826 | not recorded per round | 2,044 |
| Eligible jobs | 642 | 295 | 1,891 |
| Eligible jobs without Genpact | 642 | not recorded per round | 346 |
| Time taken | 78 min (all providers) | 51 min | 137 min, plus a 5 min pause |

The India-only figure (636 in the morning) was not recorded by the new command.

## Requests and refusals

| Run | Requests sent | Succeeded | Bot challenge | Plain 429 | Other failures |
|---|---|---|---|---|---|
| Before | 2,192 | not recorded | 1,447 replies were 429; challenges were not told apart | | 0 server or network errors |
| Round 1 | 936 | 361 | 449 | 0 | 126 |
| Round 2 | 2,516 | 1,673 | 812 | 0 | 31 |

Final state of the 74 companies with no result: 65 "Blocked by bot protection", 9 "This operation was aborted" (request timed out).

## Which companies

* **Read before and after (6):** Expedia Group, FactSet, Fluence, Guidewire Software, Salesforce, Takeda.
* **Newly read (12):** Aptiv, Cushman & Wakefield, GE Appliances, Genpact, Hillenbrand, LSEG, Maersk, Nordson, TopBloc, Trend Micro, Zebra Technologies, Airbus.
* **Read before, not after (14):** AVEVA, Clarivate, Credit Acceptance, Elanco, Gartner, Guidehouse, HP, Netsmart, Northern Trust, PwC, Saxo Bank, Shell, Trafigura, dentsu.

Counting every run made that day, **39 different companies** were read at least once. So a company refused in one run is often readable in another.

## Issues hit while completing the checks

1. **My mistake:** the first attempt stopped retrying bot challenges. In the morning run 11 of the 20 successful companies only got in after a retry. Retries were restored. (Attempt 1 read 16 companies.)
2. **Network dropped** during the second attempt; its last two rounds had no successful request. That run is invalid.
3. **Database unreachable** for several minutes, which stopped one start before any request. The command now retries and can read the company list from a file.
4. **The computer ran low on memory** and one run was killed at company 70 of 92 with nothing saved. The command now saves after every company and can resume.
5. **Stopped after round 2**, on request. Round 3 was not run.
6. **Not a controlled comparison.** Many runs were made the same day from one internet address, which may have made Cloudflare challenge more. The connection may also have been unsteady. Neither is proven. The before and after runs also differ in time limit (the morning run had 10 minutes per company, the new command has none).

## Tests

* Run before publishing: 278 `ats` tests, **246 passed and 32 could not run** because the development database could not be reached (all 32 report that error). The type check passed.
* Earlier the same day, before the last two code changes, all 277 `ats` tests passed, as did `api` 19/19 and `database` 2/2 after the first Workday change.

## Not finished, and next steps

1. Repeat one run after at least a day's break to get a fair comparison.
2. Re-run the 32 database tests once the database is reachable.
3. Collect on a schedule, spread over the day, saving what each pass gets. Since different companies get through at different times, results could add up (not yet measured over several days).
4. Genpact was read only partly (1,873 of 1,877 listed).
5. For dependable access, ask affected employers or Workday for permission or an official feed. Retrying alone is unlikely to fix the bot check.

## Evidence

In `2026-12-19-workday-reliability-evidence/` (counts and error messages per company):

* `final-run-2-rounds.json`: the run reported above.
* `attempt-1-no-retry.json`: first attempt, without challenge retries.
* `attempt-2-network-failed.json`: invalid run caused by the network drop.

Morning figures per company: `2026-12-19-full-run-evidence/rate-limits.json`.
