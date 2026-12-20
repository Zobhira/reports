# Manual collection test on Neon (5 companies)

2026-12-21. Branch `feat/job-storage-phase1`, commit `aef2c11`, no code changes. **Not pushed or merged.**

## What was done

- Applied the migration `20261221000000_jobs` to the Neon **development** database. It only adds six tables; `down.sql` removes them.
- Dry run, write run, then the same write run again.
- PostgreSQL was not installed. A partial download from the earlier task was deleted; nothing had been unpacked.

## Companies

Cloud Counselage (Manatal), Databricks (Greenhouse), Drivetrain (Lever), LinkedIn (SmartRecruiters), Inc42 (Keka).

## Results

| | First write | Second write |
|---|---|---|
| Jobs fetched | 1,336 | 1,336 |
| Created / updated / unchanged | 754 / 0 / 0 | 0 / 0 / 754 |
| Not stored (ineligible or placeholder) | 582 | 582 |
| Companies ok / incomplete / failed | 4 / 1 / 0 | 4 / 1 / 0 |
| Time | 19 s | 9 s |
| Requests / rate limited | 45 / 0 | 45 / 0 |

- Stored: 618 eligible, 136 unclear. Every job has its raw data; no duplicates; nothing closed.
- Database size: 9.4 MB to 17 MB.
- Incomplete: Cloud Counselage returned 492 of 493.

## Checks

| Check | Result |
|---|---|
| Public reads contain only eligible, open jobs | Yes (618) |
| Public jobs rejected when judged again from stored text | 0 |
| Skipped postings that name India | 1, a US list containing "Indiana": correct |
| Existing API function for the same companies | Works; same eligible counts |
| Storage and collector tests on Neon (PostgreSQL 18.7) | 43 of 43 |
| All tests (throwaway database) | ATS 428, database 2, API 20; typecheck passed |

The re-judging check shows consistency, not that each decision is right.

## Apply links

From the saved full collection of 20 December (eligible and unclear jobs):

| Provider | With a link |
|---|---|
| Greenhouse, Lever, Ashby, Oracle, Keka, Recruitee, Personio, Rippling, Teamtailor, Breezy | 100% |
| SmartRecruiters | 4,713 of 4,717 |
| Manatal | **0%** (492 of 492 in today's test) |
| Workable, Comeet | No active companies |

- Manatal's response has no link field and no posting date.
- Workable's public response **does** carry `application_url`, but the connector discards it. Easy to fix; no active company uses it today.
- Opened one stored link each: Greenhouse, Keka and Lever loaded; SmartRecruiters refused the automated request (403), so it was not confirmed.
- No job was excluded for lacking a link.

## Critical issues

None found in this test. The one serious bug known is already fixed on the branch but still in `main`: Manatal reads only 20 jobs.

## Not tested

- A large run: five companies only.
- A real job disappearing, so "would close" is shown only by tests.
