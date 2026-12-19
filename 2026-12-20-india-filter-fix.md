# India eligibility filter: before and after

Date: 20 December 2026. Follows `2026-12-20-field-coverage-audit.md`.

Code: branch `fix/india-filter`, commit `ffbdea1`, pushed to the code repository. **Not merged.**

## Summary

* The filter now uses the country the job board states, not only the location text.
* On the saved jobs, listed jobs went from **20,612 to 19,764**: 912 removed, 64 added.
* A narrow exception for postings that explicitly allow India or worldwide restores 4 jobs.
* Database tests could not run, so this is not ready to merge.

## What changed

1. A job the source places in India is listed, even if its city is unknown to us.
2. A remote job placed only in other countries is removed, unless the posting says it is open wider (worldwide, anywhere, global, APAC, Asia).
3. Remote locations naming "U.S.", a US state, or "West Coast" / "East Coast" are rejected.
4. More Indian cities and states are recognised.
5. SmartRecruiters and Oracle pass the country to the check that decides whether to fetch job details.
6. Exception (added later the same day): a remote job filed under another country stays listed if a sentence about the role or its candidates names India or says worldwide. Any stated country, region or timezone limit wins. Limits in the location or title are never overridden.

A title that names a foreign country still wins over "APAC". For example, "Compliance Officer, Japan" with location "APAC - Remote" stays removed.

## Before and after

Both runs use the same saved collection of 19 December (IST). No new requests were made.

| Provider | Removed | Added |
|---|---|---|
| ashby | 400 | 0 |
| smartrecruiters | 248 | 0 |
| greenhouse | 105 | 0 |
| lever | 75 | 16 |
| oracle | 70 | 0 |
| recruitee | 13 | 0 |
| breezyhr | 1 | 0 |
| keka | 0 | 48 |
| **Total** | **912** | **64** |

| | Jobs |
|---|---|
| Listed before | 20,612 |
| Listed after | 19,764 |

Of the Lever jobs that the source placed in India and that were rejected before, one is still rejected: a "Future Opportunities" posting, which is not a real job.

## Review of the removed "Remote" jobs

356 removed jobs had the location "Remote" only, with a country other than India from the source. Their descriptions were sorted by keyword search and passages were spot-read; not every posting was read in full.

| What the posting says | Jobs |
|---|---|
| Limited to a country | 170 |
| US pay, 401k or US working hours, no stated limit | 105 |
| Nothing either way | 53 |
| Some wording suggesting it may be open | 28 |

Most of the 28 rest on general wording, which does not count as permission. For example, ElevenLabs puts "We prioritize your talent, not your location" on postings that elsewhere limit the role to the US or Europe.

## Restored jobs

The exception restores exactly these 4 jobs and changes no other decision. Each was read for a conflicting limit.

| Company | Job | What the posting says |
|---|---|---|
| ElevenLabs | Developer Experience Engineer | "This role is remote and can be executed globally." |
| ElevenLabs | Full-Stack Engineer - Creative Agents | "This role is remote and can be executed globally." |
| ElevenLabs | Full-Stack Engineer - Ads Engine | "...from anywhere between the US East Coast and India, with the ability to operate in European timezones required." |
| ElevenLabs | Android Engineer - Creative App | "...from anywhere, with the ability to operate in GMT to GMT+4 timezones preferred." India is GMT+5:30, so this is a preference it does not meet. |

## Limitations

* These counts show how decisions changed, not that the new decisions are correct.
* Greenhouse, Personio and Rippling send no country, so only the text rules apply to them.
* SmartRecruiters and Oracle details were only saved for jobs listed by the old rule, so any jobs they gain cannot be measured here.
* Workday was not measured. The text rules apply to it too.

## Tests

| Suite | Result |
|---|---|
| Type check | passed |
| Filter, normalisation and connector tests | 130 of 130 passed |
| All `ats` tests | 249 passed, 32 could not run |
| `api` | 2 passed, 17 failed: database unreachable |
| `database` | 1 passed, 1 failed: database unreachable |

The tests that did not run need the development database. They include the company discovery tests, which use this filter.

## Before merging

1. Restore access to the development database and run the tests above.
2. A person should check a sample of the removed jobs, especially the 105 judged on pay or hours and the 53 that say nothing.

## Evidence

In `2026-12-20-india-filter-evidence/`: `changes.csv` (changes before the exception), `restored.csv` (the 4 restored jobs) and the two comparison scripts.

The exception reads the description, which SmartRecruiters and Oracle do not have when deciding whether to fetch a job. So it cannot restore their jobs.
