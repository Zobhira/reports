# India eligibility: work-permit conflict, verification (20 December 2026)

Code: branch `fix/india-filter`, commit d55173e. **Not merged.** Workday is excluded from every figure.

## Change

A job located only in India whose text requires another country's citizenship or work permit is now **Unclear** with reason code `WORK_AUTH_CONFLICT`. Before, it was Ineligible.

- **India only** means every listed location and every source country is Indian.
- Jobs that also list a foreign place, or are located abroad, stay **Ineligible** (`WORK_AUTHORIZATION`).
- Unclear jobs are hidden from public results. The review route returns them with both pieces of evidence.

## Before and after

Same 46,128 saved jobs (collected 19 December). Before is commit 1287865.

| | Before | After |
|---|---|---|
| Eligible | 19,503 | 19,503 |
| Ineligible | 22,873 | 22,857 |
| Unclear | 3,752 | 3,768 |
| Public | 19,490 | 19,490 |

Exactly 16 jobs changed, all from Ineligible to Unclear. No other job changed status or reason code.

| Company | Jobs | Location |
|---|---|---|
| Vertiv | 9 | Pune |
| Vertiv | 4 | Ambernath |
| Vertiv | 1 | Hyderabad and Pune |
| Beghou Consulting | 1 | Bangalore |
| Emerson | 1 | Chandigarh |

## Work-permit jobs that stay Ineligible (43)

These include the two Hudson Manpower "USC and GC's" postings, three Vertiv postings that also list the United States or United Kingdom, and one Wise job located in Singapore. All are listed with evidence in `work-authorization-jobs.csv`.

## Checks

Typecheck passes. Tests: ats 304/304, database 2/2, api 20/20.

New regression tests use the real location, country and wording shapes of the 16 India-only jobs (they are fixtures, not 16 separate copies of the postings) and both Hudson titles. The 16 job-level results were checked separately against the saved data.

## Limits

- Accuracy was not re-scored, and nothing here is human-verified.
- Jobs that SmartRecruiters and Oracle skipped before fetching details were never saved, so they cannot be checked.

## Evidence (`2026-12-20-india-work-auth-evidence/`)

- `changed-jobs.csv`: the 16 changed jobs
- `work-authorization-jobs.csv`: all 59 work-permit jobs, both statuses
- `counts-by-provider.csv`, `reason-codes.csv`
