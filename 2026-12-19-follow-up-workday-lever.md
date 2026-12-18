# Follow-up: Workday pause and Lever job text (19 December 2026)

Fixes two problems found in `2026-12-19-pipeline-verification.md`. Commit `0052891` (local branch, not on GitHub).

## Changes
* Workday: the pause after repeated refusals now applies to one company, not all. Request spacing and the wait after a 429 are still shared.
* Lever: the description now includes the opening text, the titled lists and the closing section.

Tests: ats 260/260 (first attempt had 3 database test failures; all passed on rerun), no type errors.

## Lever, all 113 companies, live
* 109 read. 3 timed out (KlearNow.ai, Saviynt, Welo Global), 1 returned 404 (3Pillar Global).
* 1,433 usable jobs; none of the 1,077 with extra sections is missing text (before: 1,080 of 1,229 were).

## Workday, 7 companies run together, live
| Company | Result |
|---|---|
| Salesforce | 199 jobs, complete |
| Intel | 85 jobs, all listed postings read; 28 detail calls refused |
| BD India | 20 jobs, incomplete (page 2 refused; 15 detail calls refused) |
| AVEVA | 20 jobs, incomplete (page 2 refused; 12 detail calls refused) |
| JLL, NVIDIA, Applied Materials | refused from the first request |

Refusals by some companies no longer stop the others.

## Still open
* Most Workday companies refuse. A separate run of Lever and Workday got 1 Workday company before the measuring script stopped after 12 refusals in a row (13 of 92 tried). The cause is not confirmed.
* Workday is slow: Intel took 498 s and AVEVA 417 s, longer than the 300 s health-check limit.
* The full 830-company run was not repeated, so the totals in the main report are unchanged.
* The India filter still reads only the first location.
