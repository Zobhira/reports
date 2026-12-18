# Zobhira job pipeline: verification report, 19 December 2026

## Executive summary

* SmartRecruiters and Oracle pagination are fixed and verified on all their companies. Usable (India-eligible) jobs went from 12,684 → 20,367.
* **A rule added in this round hurts Workday.** After 5 refused requests it pauses *all* Workday companies. In the full run 86 of 92 were never contacted, and Workday returned 0 jobs (baseline 58). Salesforce, run alone, returned 199 jobs.
* **Lever job text is still incomplete.** in the main run, 1,080 of 1,229 usable Lever jobs lose their list sections; for 767 the only mention of years of experience is in the lost part. The earlier progress report missed this.
* Tests pass: ats 258/258, api 19/19, database 2/2, no type errors. They did not catch either problem above.
* **The code checked here is not on GitHub.** `Satya1612t/zobhira` holds the older Python application and shares no history with it.

No production code was changed for this report.

## Status

| Improvement | Status | Evidence |
|---|---|---|
| SmartRecruiters pagination and complete collection | COMPLETE AND VERIFIED | 97/97 companies; every listed posting read; 5 detail calls failed |
| Oracle pagination and limits | COMPLETE AND VERIFIED | 600-job ceiling gone; 3 companies short by 4 jobs in total, and flagged as such. A 250-page safety stop remains |
| Workday pagination, rate limits, retries, failures | PARTIALLY COMPLETE | Pagination and isolation work (Salesforce: 212 of 212 read, 2 detail failures). The shared pause blocks healthy companies. Refusing companies are BLOCKED: cause not confirmed |
| Complete job descriptions | PARTIALLY COMPLETE | SmartRecruiters and Recruitee fixed (0 missing sections). Lever not fixed |
| Salary, education, experience, skills, location fields | COMPLETE AND VERIFIED for the fields checked | Filled only where the source states them; see table below. A limited check for unread data (Rippling, Teamtailor, BreezyHR, Lever) found only 2 Lever jobs with salary as free text. Values were not spot-checked against live job pages |
| Raw ATS data preserved | COMPLETE AND VERIFIED | 43,790 of 43,790 jobs in the full run carry their raw payload |
| Regression tests | PARTIALLY COMPLETE | Pagination, rate limit and description tests exist. None for Lever sections, or for one Workday company's refusals affecting another; field extraction is tested for some providers only |

## Method

* **Before:** the audit's full run of 18 December (all 830 companies, old code).
* **After:** the same collection script on commit `38da1bc`, all 830 companies (711 s, against 380 s before). Its per-company time limit was raised from 180 s to 600 s.
* 15 companies that timed out or failed in the full run succeeded when retried alone; they are counted in the "after" figures. Without them: 19,515 usable jobs from 707 companies.
* All figures are measured, except where marked as an estimate. Job boards change between runs.
* "Usable" = passes the India / open-to-India filter and is not a placeholder. No human has checked the filter's accuracy.

## Before and after, by provider

| Provider | Registered | Companies read | Jobs returned | India-eligible (usable) | India-located |
|---|---|---|---|---|---|
| oracle | 29 | 28 → 28 | 3,589 → 7,962 | 3,589 → 7,962 | 3,519 → 7,887 |
| smartrecruiters | 97 | 97 → 97 | 1,260 → 4,797 | 1,260 → 4,797 | 1,192 → 4,549 |
| keka | 123 | 123 → 123 | 3,555 → 3,555 | 3,213 → 3,213 | 3,209 → 3,209 |
| greenhouse | 162 | 155 → 155 | 18,288 → 18,307 | 1,878 → 1,878 | 1,270 → 1,271 |
| lever | 113 | 112 → 111 | 4,146 → 3,970 | 1,506 → 1,337 | 1,402 → 1,233 |
| ashby | 167 | 162 → 162 | 5,366 → 5,379 | 644 → 645 | 192 → 193 |
| recruitee | 21 | 21 → 21 | 1,663 → 1,663 | 352 → 352 | 312 → 312 |
| rippling | 1 | 1 → 1 | 91 → 90 | 91 → 90 | 90 → 88 |
| personio | 17 | 16 → 16 | 156 → 156 | 34 → 34 | 17 → 17 |
| manatal | 4 | 4 → 4 | 32 → 32 | 31 → 31 | 31 → 31 |
| teamtailor | 2 | 2 → 2 | 29 → 29 | 23 → 23 | 23 → 23 |
| breezyhr | 2 | 2 → 2 | 13 → 13 | 5 → 5 | 1 → 1 |
| workday | 92 | 2 → 0 | 59 → 0 | 58 → 0 | 58 → 0 |
| **Total** | 830 | 725 → 722 | 38,247 → 45,953 | 12,684 → 20,367 | 11,316 → 18,814 |

| Other measures | Before → After |
|---|---|
| Intern to mid-level (classifier's estimate) | 4,610 → 6,875 |
| Experience level unclear | 1,722 → 3,127 |
| Remote-only usable jobs | 1,368 → 1,553 |
| HTTP requests (main run) | 6,019 → 13,449 |
| 429 rate-limit replies | 289 → 24 (fewer mostly because Workday was paused) |
| 404 replies (dead tokens or missing jobs) | 14 → 15 |
| Network errors and timeouts (main run) | 1 → 15 |

**Missing or truncated jobs.** The audit counted 33,402 SmartRecruiters and 10,993 Oracle postings that were never read. In this run SmartRecruiters is short by 0 and Oracle by 4.

## Field completeness (usable jobs: 12,684 before, 20,367 after)

| Field | Before | After |
|---|---|---|
| Description | 12,119 (95.5%) | 17,746 (87.1%) |
| Apply link | 12,653 (99.8%) | 20,331 (99.8%) |
| Posted date | 12,617 (99.5%) | 20,331 (99.8%) |
| Employment type | 5,735 (45.2%) | 11,965 (58.7%) |
| Department | 10,873 (85.7%) | 18,050 (88.6%) |
| All locations | not extracted | 20,341 (99.9%) |
| Workplace type | not extracted | 6,197 (30.4%) |
| Salary | not extracted | 1,887 (9.3%) |
| Education | not extracted | 1,399 (6.9%) |
| Minimum experience | 2,802 (22.1%) | 2,827 (13.9%) |
| Maximum experience | not extracted | 2,109 (10.4%) |
| Source skills | not extracted | 700 (3.4%) |

The description share fell because of newly collected Oracle jobs that have none: 2,524 Oracle jobs have no description, 2,373 of them from one company (Aster DM Healthcare). The text fields the connector reads were empty; this was not checked against the live pages. A blank field means the source did not give it.

## Errors in the full run

| Error | Companies | Note |
|---|---|---|
| Workday paused after repeated refusals | 86 | Never contacted |
| Workday rate limited | 6 | 4 tries each |
| Request timed out (10 s) | 17 | Retried alone: 15 succeeded, Paytm (Lever) timed out again, JPMorganChase returned the 302 below |
| 404 not found | 14 | Greenhouse 7, Ashby 5, Lever 1, Personio 1 |
| Oracle redirect (302) | 1 | JPMorganChase, seen on retry |

Also on retry, two Workday companies that worked in the baseline (AVEVA, Applied Materials) were refused.

## Remaining work, by impact

1. **Workday pause affects every company** (introduced by this work). Make it apply per company, or do not fail untried companies.
2. **Lever: include `lists` and `additional`** in the description.
3. **India filter reads only the first location.** Up to 1,257 rejected jobs have another listed location that would pass. This is an upper-bound estimate: a listed office does not always mean the job is open there.
4. **Put the code on GitHub.** It exists on one laptop.
5. **Retry timeouts**, or allow more than 10 s.
6. **Check the empty Oracle descriptions** against live pages.
7. **Workday refusals:** find out why most companies refuse. Workday also searches only for "India".
8. **BreezyHR:** all 5 usable jobs have no description.
9. **Human labels:** the three sample files are still blank, so no accuracy figure exists.

## Recommended next steps

Do items 1 and 2 first (small changes, each with a regression test), push the code, rerun the full collection, then take item 3.

## Commits and changed files

Local branch `feat/ats-ingestion-hardening` (not pushed):

| Commit | Change |
|---|---|
| 682c0a0 | Starting point: earlier uncommitted work |
| 25d7a73 | Controlled provider run script |
| 0e2ad9a | SmartRecruiters pagination and description |
| ae80c14 | Oracle pagination |
| 0098d05 | Workday pacing, cooldown, pause |
| a6bbe65 | Workday pagination and failure isolation |
| 8a7d1bf | Structured field extraction |
| 780f004 | Sample scoring script |
| e3e4700 | Recruitee requirements section |
| 38da1bc | Earlier progress report |

Changed after 682c0a0 (26 files, under `packages/ats/` unless shown):
`.gitignore`, `docs/ingestion-hardening-report.md`, `package.json`,
`src/cli/{evaluate,healthCheck,providerRun}.ts`, `src/eval/{score,score.test}.ts`,
`src/http/{client,client.test,client.family.test}.ts`, `src/normalize/{structured,structured.test}.ts`,
`src/providers/{coverage,index}.ts`, `src/types.ts`,
`src/providers/groupB-oneCallVaried/{recruitee,recruitee.description.test}.ts`,
`src/providers/groupC-twoCallDetail/{smartrecruiters,smartrecruiters.test,smartrecruiters.pagination.test}.ts`,
`src/providers/groupD-postMultiPart/{oracle,oracle.pagination.test,workday,workday.test,workday.pagination.test}.ts`

## Evidence

In `2026-12-19-evidence/`: per-company results before, after and on retry (`full-*.json`), missing-text measurement (`description-gaps.json`) and test summaries.
