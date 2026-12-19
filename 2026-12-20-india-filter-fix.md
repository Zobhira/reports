# India eligibility filter: before and after

Date: 20 December 2026. Follows `2026-12-20-field-coverage-audit.md`.

Code: branch `fix/india-filter`, commit `32d0570`, pushed to the code repository. **Not merged.**

## Summary

* The filter now uses the country the job board states, not only the location text.
* On the saved jobs, listed jobs went from **20,612 to 19,760**: 916 removed, 64 added.
* **356 of the removed jobs need a human check** (see below).
* Database tests could not run, so this is not ready to merge.

## What changed

1. A job the source places in India is listed, even if its city is unknown to us.
2. A remote job placed only in other countries is removed, unless the posting says it is open wider (worldwide, anywhere, global, APAC, Asia).
3. Remote locations naming "U.S.", a US state, or "West Coast" / "East Coast" are rejected.
4. More Indian cities and states are recognised.
5. SmartRecruiters and Oracle pass the country to the check that decides whether to fetch job details.

A title that names a foreign country still wins over "APAC". For example, "Compliance Officer, Japan" with location "APAC - Remote" stays removed.

## Before and after

Both runs use the same saved collection of 19 December (IST). No new requests were made.

| Provider | Removed | Added |
|---|---|---|
| ashby | 404 | 0 |
| smartrecruiters | 248 | 0 |
| greenhouse | 105 | 0 |
| lever | 75 | 16 |
| oracle | 70 | 0 |
| recruitee | 13 | 0 |
| breezyhr | 1 | 0 |
| keka | 0 | 48 |
| **Total** | **916** | **64** |

| | Jobs |
|---|---|
| Listed before | 20,612 |
| Listed after | 19,760 |

Of the Lever jobs that the source placed in India and that were rejected before, one is still rejected: a "Future Opportunities" posting, which is not a real job.

## Needs a decision

356 removed jobs have the location "Remote" only, with a country other than India from the source. The new rule treats them as limited to that country. Some companies may only be naming their head office, so some of these may be open to people in India. No person has checked them. To review: in `changes.csv`, take rows marked "now removed" whose location is "Remote".

## Limitations

* These counts show how decisions changed, not that the new decisions are correct.
* Greenhouse, Personio and Rippling send no country, so only the text rules apply to them.
* SmartRecruiters and Oracle details were only saved for jobs listed by the old rule, so any jobs they gain cannot be measured here.
* Workday was not measured. The text rules apply to it too.

## Tests

| Suite | Result |
|---|---|
| Type check | passed |
| Filter, normalisation and connector tests | 125 of 125 passed |
| All `ats` tests | 244 passed, 32 could not run |
| `api` | 2 passed, 17 failed: database unreachable |
| `database` | 1 passed, 1 failed: database unreachable |

The tests that did not run need the development database. They include the company discovery tests, which use this filter.

## Before merging

1. Restore access to the development database and run the tests above.
2. Check a sample of the 356 jobs.

## Evidence

In `2026-12-20-india-filter-evidence/`: `changes.csv` (every added and removed job) and the two comparison scripts.
