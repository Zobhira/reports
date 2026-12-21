# Full manual collection: 738 companies into the development database

2026-12-21. Main at `1084784`. **No code changed.** Manual collection only: Workday excluded, no closing, deletion, scheduling, deployment or public API change. Per-company results: `2026-12-21-full-collection-companies.csv`.

## Result in one line

All 738 active companies were collected twice. The first pass stored 21,947 new jobs (24,341 in total), and the repeat created none, changed one job's text, and changed no eligibility. **No critical issue.** 14 companies fail permanently (a 404 each).

## Safety guard

The free-tier limit of the database is not known to me; I assumed 500 MB. The run was split into batches of 25 companies with a size check before each one, set to stop at 400 MB. It never came close: the database peaked at 275 MB (55% of 500 MB). Nothing was stopped.

## Runtime and growth

| | Pass 1 | Pass 2 (repeat) |
|---|---|---|
| Companies | 738 | 738 |
| Time | 31.8 min | 29.4 min |
| Requests | 14,763 | 14,757 |
| Rate-limited responses | 0 | 0 |
| Created | 21,947 | 0 |
| Updated | 14 | 1 |
| Unchanged | 2,380 | 24,337 |
| Failed companies | 14 | 14 |
| Hidden / deferred / partial | 0 / 1 / 0 | 0 / 1 / 0 |

| Database | Before | After pass 1 | After pass 2 |
|---|---|---|---|
| Size | 65.9 MB | 266.2 MB | 275.1 MB |
| Jobs | 2,394 | 24,341 | 24,341 |
| Companies with jobs | 33 | 623 | 623 |

- About 9 KB added per stored job in pass 1, and 11 KB per job overall. The raw source text is 136 MB and the jobs table 110 MB.
- Pass 2 added 9 MB with no new jobs (replaced row versions that the database has not yet cleaned up).
- About 225 MB remain under the assumed 500 MB. At the same rate that is room for roughly 20,000 more jobs.
- Slowest companies: Aster DM Healthcare 301 s (2,445 requests), EXL 286 s, Oracle 140 s, AECOM 131 s, JPMorganChase 110 s, Accor 95 s. Oracle-based boards need one request per job.

## Provider results (pass 1)

| Provider | Companies | OK | Failed | Incomplete | List complete | List unknown | Fetched | Stored | Not open to India |
|---|---|---|---|---|---|---|---|---|---|
| Oracle | 29 | 26 | 0 | 3 | 26 | 0 | 8,446 | 8,285 | 161 |
| SmartRecruiters | 97 | 96 | 0 | 1 | 96 | 0 | 4,844 | 4,732 | 111 |
| Greenhouse | 162 | 155 | 7 | 0 | 155 | 0 | 18,256 | 3,890 | 14,366 |
| Keka | 123 | 123 | 0 | 0 | 0 | 123 | 3,559 | 3,511 | 48 |
| Lever | 113 | 112 | 1 | 0 | 112 | 0 | 4,163 | 1,922 | 2,241 |
| Ashby | 167 | 162 | 5 | 0 | 0 | 162 | 5,369 | 883 | 4,486 |
| Manatal | 4 | 4 | 0 | 0 | 4 | 0 | 505 | 505 | 0 |
| Recruitee | 21 | 21 | 0 | 0 | 0 | 21 | 1,664 | 415 | 1,249 |
| Rippling | 1 | 1 | 0 | 0 | 0 | 1 | 136 | 134 | 2 |
| Personio | 17 | 16 | 1 | 0 | 0 | 16 | 156 | 36 | 120 |
| Teamtailor | 2 | 2 | 0 | 0 | 2 | 0 | 29 | 23 | 6 |
| Breezy | 2 | 2 | 0 | 0 | 0 | 2 | 13 | 5 | 8 |
| **Total** | **738** | **720** | **14** | **4** | **395** | **325** | **47,140** | **24,341** | **22,798** |

Pass 2 gave the same counts per provider, with 0 created and 0 updated everywhere except one Greenhouse job (Smartsheet #21905, "Technical Support Specialist II", whose description changed; its verdict and reason code are the same).

## Completeness

| State | Companies |
|---|---|
| Complete | 395 (54%) |
| Unknown (the provider gives no total or next-page check) | 325 (44%): every Keka, Ashby, Recruitee, Personio, Rippling and Breezy company |
| Incomplete | 4: Oracle (2 postings counted but never returned), DTCC (1), JPMorganChase (1), all Oracle's own; and WNS Global (1 detail request failed) |
| Failed | 14 |

Closing stayed off. The closing simulation reported "would close 0" for every company.

## Failures

All 14 are `404` and repeat identically in both passes (registry fail streak 2):
- Greenhouse (7): Cribl, Amplitude, Apollo.io, Postman, Instabase, Udemy, Dispatch.
- Ashby (5): Solva, Lago, Tempo, Finvest, Verge Genomics.
- Personio: Valve. Lever: 3Pillar Global.

These companies no longer have a board at the stored address, so their entries probably need updating or removing. I did not touch the registry. No page failures, no rate limits, no timeouts needing a retry. One new SmartRecruiters job (WNS Global) was deferred in both passes because its detail request failed.

## Eligibility

| Status | Jobs | Reason codes |
|---|---|---|
| Eligible | 20,188 (83%) | In an Indian place 19,743; open remote 263; description location 69; alternate location 64; country list 49 |
| Unclear | 4,153 (17%) | US remote unconfirmed 2,825; statements disagree 801; remote with no evidence 294; place unknown 217; work-authorisation conflict 16 |

- Re-working every verdict from the stored fields reproduces it for all 24,341 jobs.
- No eligibility transition: the 2,394 jobs stored before kept their status, code, reason and evidence, and the repeat changed none of the 24,341. 0 history rows, nothing hidden.
- Greenhouse is the most uncertain provider: 2,373 of 3,890 jobs (61%) are unclear because the postings are US-remote with no India statement.

## Duplicates and identity

- 24,341 jobs have 24,341 distinct ids per company and provider. No empty, "undefined" or "null" ids.
- 23,836 jobs have an apply link, all `http(s)`, none shared. No description repeats across companies.
- **Similar postings, not merged (as instructed):** 1,541 groups of the same company, title and place (5,809 jobs), and 712 groups with the same text (2,380 jobs). They are separate postings with their own ids and links (large Oracle, SmartRecruiters and Keka boards such as Aster DM Healthcare, EXL and Accor).

## Data quality

| Severity | Provider | Observation |
|---|---|---|
| Medium | Oracle | 2,526 of 8,285 jobs have no description, 2,373 of them at Aster DM Healthcare. The source sends only a title (the description, responsibilities and qualifications fields are empty), so this is not a connector loss. These jobs get no skills (Oracle: 3,193 jobs without skills) and an unclear level (Oracle: 2,131). |
| Medium | All | 3,796 jobs (16%) have an unclear experience level: they state no years or level. |
| Medium | Manatal | 505 jobs have no apply link (provider exposes none; by decision). 500 of them are eligible. |
| Medium | 14 companies | Stale boards (404), see above. |
| Low | Keka | 264 jobs have no location (mostly Finnable), so 175 Keka jobs are unclear. |
| Low | Rippling | 14 jobs changed location between the 30-company runs hours earlier and this pass (e.g. "RI" to "VT"; all unclear US roles). They are stable in pass 2, and Rippling lists each posting once, so this looks like the employer changing the place, not a collection fault. |
| Low | Various | Posted dates reach back to 2014 (SmartRecruiters) and 2018–2020 (Lever, Greenhouse); closing is off, so nothing hides them. |

Top boards by stored jobs: Aster DM Healthcare 2,430, EXL 1,926, Agency 817, Accor 806, Bosch 659, Cloud Counselage 493, Oracle 482, KPMG India 470.

## Not done

No code, registry or schema change; no closing or deletion; no merge of similar postings; the public API is untouched.

## For your decision

Nothing was fixed. Possible later work, in my order of value:
1. Remove or correct the 14 stale companies.
2. Decide how to treat jobs whose source has no description (Aster DM Healthcare).
3. Free-tier headroom: about 225 MB (assuming 500 MB) before the next large addition; a retention or storage plan would be needed beyond that.
