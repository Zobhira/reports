# Provider quality and collection audit (20 December 2026)

Code: `main` at merge commit `e368612`. Workday is excluded everywhere. 738 active companies on 12 providers. Read-only: nothing was written to the database, and no code on `main` changed.

**Nobody has checked that these jobs are genuine or correctly classified.** "Eligible" means the rules accepted the job.

## Which numbers come from where

| Label | Source |
|---|---|
| **Fresh** | Live collection on 20 December with merged `main` |
| **Historical** | Saved full run of 19 December (older collection code), re-classified today with merged `main` |

Job counts, quality and duplicates are **fresh**. Speed is shown from both, because the fresh run was disturbed (below).

## The fresh run was slowed by timeouts

- First pass: 171 companies hit the 10-second request limit. The 19 December run had no network errors at all.
- An analysis script of mine was running on the same laptop during part of the first pass, which probably contributed. It was my mistake, and the fresh speed figures are not a fair measure of the providers.
- Retrying the 171 alone recovered 162. A further retry of six large boards recovered five.
- Fresh request counts include the failed attempts.
- 15 companies still failed: 14 return "not found" (the same number as on 19 December) and 1 (Anthropic, Greenhouse) timed out.

## Companies

| Provider | Attempted | Successful | Failed | Empty | Listed but none read | Incomplete | With a public job |
|---|---|---|---|---|---|---|---|
| Oracle | 29 | 29 | 0 | 0 | 0 | 5 | 29 |
| SmartRecruiters | 97 | 97 | 0 | 5 | 3 | 2 | 88 |
| Keka | 123 | 123 | 0 | 0 | 0 | 0 | 123 |
| Greenhouse | 162 | 154 | 8 | 4 | 0 | 0 | 82 |
| Lever | 113 | 112 | 1 | 6 | 0 | 0 | 87 |
| Recruitee | 21 | 21 | 0 | 0 | 0 | 0 | 20 |
| Ashby | 167 | 162 | 5 | 5 | 0 | 0 | 39 |
| Rippling | 1 | 1 | 0 | 0 | 0 | 0 | 1 |
| Personio | 17 | 16 | 1 | 0 | 0 | 0 | 8 |
| Manatal | 4 | 4 | 0 | 0 | 0 | 0 | 4 |
| Teamtailor | 2 | 2 | 0 | 0 | 0 | 0 | 1 |
| BreezyHR | 2 | 2 | 0 | 0 | 0 | 0 | 2 |
| **Total** | 738 | 723 | 15 | 20 | 3 | 7 | 484 |

## Jobs

"Public" is Eligible without placeholder postings. "Early career" is public jobs the classifier puts at internship to mid level.

| Provider | Fetched | Eligible | Ineligible | Unclear | Public | Early career | Posted in last 7 days | Likely repeats (public) |
|---|---|---|---|---|---|---|---|---|
| Oracle | 8,349 | 7,982 | 157 | 210 | 7,982 | 1,440 | 893 | 529 |
| SmartRecruiters | 4,828 | 4,552 | 111 | 165 | 4,552 | 2,012 | 578 | 236 |
| Keka | 3,558 | 3,336 | 47 | 175 | 3,336 | 2,641 | 250 | 73 |
| Greenhouse | 17,540 | 1,515 | 13,700 | 2,325 | 1,509 | 265 | 103 | 23 |
| Lever | 4,170 | 1,481 | 2,240 | 449 | 1,480 | 415 | 91 | 2 |
| Recruitee | 1,664 | 347 | 1,246 | 71 | 345 | 138 | 24 | 3 |
| Ashby | 5,365 | 227 | 4,475 | 663 | 224 | 73 | 21 | 0 |
| Rippling | 136 | 88 | 2 | 46 | 88 | 19 | 9 | 3 |
| Personio | 156 | 32 | 119 | 5 | 31 | 23 | 2 | 0 |
| Manatal | 32 | 31 | 0 | 1 | 31 | 16 | no dates | 0 |
| Teamtailor | 29 | 23 | 6 | 0 | 23 | 6 | 0 | 0 |
| BreezyHR | 13 | 4 | 8 | 1 | 4 | 0 | 2 | 0 |
| **Total** | 45,840 | 19,618 | 22,111 | 4,111 | 19,605 | 7,048 | 1,973 | 869 |

**Uniqueness:** no job ID repeats within a company, no two jobs share an apply link, and no identical posting appears under two companies. 1,011 jobs (869 public) repeat another job's title, location and full text within the same company. These are *potential* duplicates: a company may really be hiring several people. Jobs with short or no text were not compared.

SmartRecruiters and Oracle list far more jobs than are fetched (38,560 and 28,102 listed). Jobs ruled out from title and location are never read in full.

## Completeness of public jobs (%)

| Provider | Full description | Valid apply link | Location | Skills (read from text) | Skills (from source) | Experience (from source) | Level known |
|---|---|---|---|---|---|---|---|
| Oracle | 66.0 | 100 | 100 | 57.1 | 0 | 0 | 74.1 |
| SmartRecruiters | 98.0 | 99.9 | 100 | 86.4 | 0 | 0 | 96.0 |
| Keka | 96.6 | 100 | 97.0 | 90.1 | 20.4 | 87.1 | 99.0 |
| Greenhouse | 100 | 100 | 100 | 98.5 | 0 | 0 | 80.8 |
| Lever | 96.7 | 100 | 100 | 91.6 | 0 | 0 | 91.6 |
| Recruitee | 100 | 100 | 100 | 93.0 | 0 | 0 | 79.7 |
| Ashby | 100 | 100 | 100 | 94.6 | 0 | 0 | 90.2 |
| Rippling | 100 | 100 | 100 | 100 | 0 | 0 | 97.7 |
| Personio | 100 | 100 | 100 | 96.8 | 87.1 | 100 | 100 |
| Manatal | 100 | **0** | 87.1 | 96.8 | 0 | 0 | 100 |
| Teamtailor | 100 | 100 | 100 | 100 | 0 | 0 | 100 |
| BreezyHR | **0** | 100 | 100 | 0 | 0 | 0 | 0 |

- Full description: at least 300 characters of text.
- Valid apply link: a well-formed https address. The links were not opened.
- Skills and level are estimates by our own code, not statements by the employer.
- **Manatal jobs have no apply link**, so users could not apply from Zobhira. **BreezyHR jobs have no description.**

## Errors, requests and time

No rate limits (429) and no server errors (5xx) in either run.

| Provider | Requests fresh / hist. | Public per request (hist.) | Early career per request (hist.) | Summed company seconds hist. / fresh | 95th percentile company, hist. (s) | Fresh network errors | Fresh failed detail calls |
|---|---|---|---|---|---|---|---|
| Oracle | 8,507 / 8,097 | 0.97 | 0.17 | 1,200 / 1,832 | 228 | 9 | 14 |
| SmartRecruiters | 5,280 / 5,248 | 0.87 | 0.38 | 767 / 1,900 | 49 | 1 | 4 |
| Keka | 125 / 123 | 27.1 | 21.4 | 60 / 289 | 1.1 | 0 | 0 |
| Greenhouse | 258 / 162 | 9.3 | 1.65 | 151 / 1,485 | 2.4 | 57 | 0 |
| Lever | 149 / 113 | 13.0 | 3.66 | 126 / 631 | 3.3 | 27 | 0 |
| Recruitee | 23 / 21 | 16.4 | 6.52 | 38 / 98 | 2.8 | 0 | 0 |
| Ashby | 203 / 167 | 1.35 | 0.44 | 58 / 800 | 0.5 | 22 | 0 |
| Rippling | 137 / 89 | 0.99 | 0.21 | 10 / 54 | 10.0 | 0 | 0 |
| Personio | 21 / 17 | 1.82 | 1.35 | 17 / 122 | 2.3 | 3 | 0 |
| Manatal | 4 / 4 | 7.75 | 4.00 | 3 / 17 | 1.3 | 0 | 0 |
| Teamtailor | 2 / 2 | 11.5 | 3.00 | 3 / 11 | 1.6 | 0 | 0 |
| BreezyHR | 2 / 2 | 2.00 | 0 | 1 / 7 | 0.5 | 0 | 0 |

"Summed company seconds" adds each company's own time. Companies run in parallel, so it is not elapsed time. The fresh run's first pass took 1,230 seconds of elapsed time, plus 114 seconds and a short final retry. The historical elapsed time included Workday, so it is not comparable.

**Incomplete lists (fresh):** Oracle's Emerson stopped after 800 of 1,299 jobs when a list page timed out. Its JPMorganChase, DTCC and Oracle boards each missed one or two listed jobs. NMIMS had 14 failed detail calls.

## Change between the two runs (about one day)

Public jobs new / gone, for companies that succeeded both times: Oracle 38 / 188, SmartRecruiters 21 / 17, Lever 9 / 2, Keka 6 / 2, Greenhouse 3 / 1, Recruitee 1 / 1, Ashby 0 / 1. Much of Oracle's "gone" is the Emerson timeout (public jobs fell from 299 to 192), not closed jobs. One day is too short to set a refresh rate from this.

## Yield per company

- 239 successful companies have no public job, and 307 have no early-career public job.
- 97 companies supply 80% of public jobs, 103 supply 80% of early-career jobs, and 58 supply 80% of jobs posted in the last week.
- Top early-career sources: Bosch 428, Accor 364, EXL 310, AECOM 302, NewSpace 173, Aster DM Healthcare 169.
- Every company is in `company-metrics-fresh.csv`.

## Recommended scheduling priority

A recommendation only. Nothing has been implemented. The rule used:

- **High:** at least 1,000 early-career public jobs and at least 0.2 per request (historical).
- **Medium:** at least 100 early-career public jobs.
- **Low:** fewer than 100.

| Provider | Priority | Why | Caution |
|---|---|---|---|
| Keka | **High** | Most early-career jobs (2,641), 21 per request, fast | 3% of public jobs lack a location |
| SmartRecruiters | **High** | 2,012 early-career, 578 posted this week | About 5,300 requests each time |
| Oracle | **Medium** | 1,440 early-career and the most new jobs (893), but only 0.17 per request | Slow, the most requests (58% of all), incomplete lists, 34% lack a full description. It would be High on volume alone |
| Lever | **Medium** | 415 early-career, one request per company | |
| Greenhouse | **Medium** | 265 early-career, cheap | Large boards time out at 10 seconds; 91% of fetched jobs are not public |
| Recruitee | **Medium** | 138 early-career at 6.5 per request | |
| Ashby | **Low** | 73 early-career from 167 companies | 128 of the 167 give no public job |
| Rippling, Personio, Teamtailor | **Low** | Under 25 early-career each | Cheap enough to run alongside Medium |
| Manatal | **Low** | 16 early-career | No apply links |
| BreezyHR | **Low** | None | No descriptions |

A later step could set priority per company instead of per provider, since so few companies supply most of the jobs.

## Limits

- One fresh run and one saved run, a day apart. Neither shows weekly patterns.
- Both ran from a laptop, not from the production server.
- "Early career", skills and eligibility are rule-based estimates with no human check.
- Potential duplicates were not reviewed by hand.

## Review API

The review route is off unless `ENABLE_REVIEW_ROUTES=true`. The example settings file has it `false`, and my local settings do not set it. **I did not inspect any production server**, so please confirm it is unset there.

## Files (`2026-12-20-provider-quality-evidence/`)

- `summary.json`, `run-metadata.json`
- `provider-metrics-fresh.csv`, `provider-metrics-historical.csv`: every measure per provider
- `company-metrics-fresh.csv`, `company-metrics-historical.csv`
- `failures.csv`, `duplicates-by-provider.csv`, `cross-company-duplicates.csv` (empty: none found)
- `scripts/`: the collection and measurement code
