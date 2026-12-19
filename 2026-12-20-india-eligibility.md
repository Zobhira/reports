# India eligibility: Eligible, Ineligible, Unclear (20 December 2026)

Code: branch `fix/india-filter`, commit f26629f. **Not merged.** Workday is excluded from every figure.

## The rule

| Status | Meaning | Public? |
|---|---|---|
| Eligible | India is named by the job, or the posting or location explicitly allows India, APAC, Asia or anywhere | Yes |
| Ineligible | A stated geographic restriction leaves India out: a foreign on-site or remote location, "within the USA", "authorized to work in the UK" | No |
| Unclear | Nothing says either way, or the statements disagree | No |

- US salary, benefits and working hours are not restrictions.
- The country a hiring system files a remote job under is not a restriction on its own.
- "We hire regardless of location" is explicit permission.
- Every job returned by a connector carries the status, the reason and the quoted evidence. Nothing is stored yet, because there is no jobs table.

## Before and after

Same saved jobs (collected 19 December), three versions of the rule. "Now" is the number that would be public.

| Provider | Jobs inspected | main | earlier branch | Now | Eligible | Ineligible | Unclear |
|---|---|---|---|---|---|---|---|
| greenhouse | 18,295 | 1,883 | 1,778 | 1,310 | 1,316 | 13,409 | 3,570 |
| oracle | 7,968 | 7,968 | 7,898 | 7,894 | 7,894 | 73 | 1 |
| ashby | 5,376 | 651 | 251 | 225 | 228 | 4,919 | 229 |
| smartrecruiters | 4,797 | 4,797 | 4,549 | 4,549 | 4,549 | 248 | 0 |
| lever | 4,156 | 1,537 | 1,478 | 1,478 | 1,479 | 2,413 | 264 |
| keka | 3,555 | 3,213 | 3,261 | 3,257 | 3,257 | 48 | 250 |
| recruitee | 1,663 | 381 | 368 | 347 | 349 | 1,282 | 32 |
| personio | 156 | 35 | 35 | 20 | 21 | 57 | 78 |
| rippling | 88 | 88 | 88 | 88 | 88 | 0 | 0 |
| manatal | 32 | 31 | 31 | 31 | 31 | 1 | 0 |
| teamtailor | 29 | 23 | 23 | 23 | 23 | 6 | 0 |
| breezyhr | 13 | 5 | 4 | 4 | 4 | 8 | 1 |
| **Total** | **46,128** | **20,612** | **19,764** | **19,226** | **19,239** | **22,464** | **4,425** |

"Eligible" is 13 higher than "Now" because placeholder postings such as "General Application" are never listed.

## What changes compared with main

- **1,461 jobs stop being public:** 861 ineligible and 600 unclear.
- **75 jobs become public:** 51 name an Indian place that was not recognised before, 13 are placed in India by the source, 11 are explicitly open.
- Of the 600 unclear: 370 say nothing about India and 230 have statements that disagree.
- **ClassDojo:** the 11 remote jobs saying "we hire regardless of location" are eligible. The earlier branch had removed them. Two more, listed in San Francisco, are unclear because location and text disagree.

## Check against the 30-job manual review

| Manual verdict | Jobs | Classifier agrees | Differences |
|---|---|---|---|
| Eligible | 2 | 2 | none |
| Ineligible | 12 | 10 | Bree and Kalshi are unclear (the restriction is only implied) |
| Unclear | 16 | 16 | none |

These 30 jobs were used to shape the rules, so this shows consistency. It is **not** an independent accuracy figure.

## Decisions for you

1. **"Agency": 200 jobs are now unclear.** They list a country such as "United States of America" and also "Worldwide - Remote". I treated that as disagreement. Counting them as eligible is the other reasonable choice.
2. **Agoda, Bangkok: 5 jobs are eligible.** The posting says it is "open to candidates worldwide" and offers relocation. Candidates in India can apply, but the job is not in India or remote.
3. **Bare "Remote" jobs (242 of the 600) are no longer public.** They need review or better evidence.

## Tests

Type check passes. Tests pass: job collection 287/287, database 2/2, API 20/20. New regression tests cover the ClassDojo wording, US pay and hours, explicit restrictions, conflicting statements, multiple locations, and the public list against the review list.

## Limits

- Saved data was collected with main's rule. SmartRecruiters and Oracle never fetched text for jobs main skipped, so a permission written only in such a description is not counted. These are not fresh live totals.
- Those two connectors still leave out jobs that are ineligible from their title and location, so those are not available for review.
- The rules read common English wording and a list of places. Other wording or an unlisted city ends up unclear, or could be judged wrongly. Many unclear jobs are foreign on-site jobs whose city is not on the list.
- I checked the evidence text in groups while developing. The 19,226 public and 22,464 rejected jobs have **not** been verified one by one.
- The review list is at `/companies/:id/jobs/review`. It is off unless `ENABLE_REVIEW_ROUTES=true`, because the API has no sign-in. The admin app has no screen for it yet.

## Evidence

Folder `2026-12-20-india-eligibility-evidence/`: `counts-by-provider.csv`, `public-changes.csv` (every job whose visibility changes against main, with status, reason and quoted text), and the two scripts that produced them.
