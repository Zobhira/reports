# India eligibility: final refinement, verification (20 December 2026)

Code: branch `fix/india-filter`, commit 1287865. **Not merged.** Workday is excluded from every figure.

## Changes

1. A stated citizenship or work-permit requirement for another country overrides an India location (reason code `WORK_AUTHORIZATION`). Conditional wording ("For US based roles only …") and wording that names India do not count.
2. A hiring-country list that includes India ("Countries: …", "Approved countries: …") makes a remote job eligible. Lists introduced as sanctioned or restricted countries are ignored.
3. A remote job whose only US limit is the location field or title is now Unclear (`US_REMOTE_UNCONFIRMED`), not Ineligible.
4. Explicit statements still settle it: "US only", "US based applicants only", "open to hiring in the US", "remote within the United States", "select locations/states", work-permit requirements.
5. Conflicting worldwide and foreign-country listings stay Unclear.

## Before and after

Same 46,128 saved jobs (collected 19 December). Before is commit b160792.

| | Before | After |
|---|---|---|
| Eligible | 19,512 | 19,503 |
| Ineligible | 25,284 | 22,873 |
| Unclear | 1,332 | 3,752 |
| Public | 19,499 | 19,490 |

2,476 jobs changed status:

| Move | Jobs |
|---|---|
| Ineligible to Unclear (US-remote) | 2,437 |
| Eligible to Ineligible (citizenship or work permit) | 22 |
| Unclear to Eligible (Wikimedia country list) | 13 |
| Unclear to Ineligible | 4 |

Public: 22 removed, 13 added.

## The requested cases

- **Hudson Manpower** "Android Developer … USC and GC's": both such postings are now Ineligible on the title.
- **Wikimedia:** 13 remote jobs are now Eligible. One stays Unclear because the same posting also says "open to US-based candidates only".

## Please check: 16 India jobs are now hidden

Your rule says a work-permit restriction overrides an India location, and it was applied as written. It also catches jobs located only in India whose text carries a US requirement that looks copied from a template:

| Company | Jobs | Location | Wording |
|---|---|---|---|
| Vertiv | 14 | Pune, Ambernath, Hyderabad | "Vertiv will only employ those who are legally authorized to work in the United States." |
| Beghou Consulting | 1 | Bangalore | "Applicants must be authorized to work in the US …" |
| Emerson | 1 | Chandigarh | "Authorized to work in the United States without sponsorship …" |

These are very likely real India jobs. The alternative rule: when every listed location is in India, keep the job Eligible and flag it for review. **That is your decision.**

The other 6 of the 22: three Vertiv jobs listed in India and also the US or UK, two Hudson Manpower, and one Wise job located in Singapore.

## Still not caught

- 207 of the 2,437 US-remote Unclear jobs contain wording that looks like a restriction. Many are pay-range or legal boilerplate, which is ignored on purpose. Some are real, for example "candidates must currently reside in Colorado" and "Authorized to work lawfully in the United States". They are not public either way. See `us-remote-unclear-with-restriction-wording.csv`.
- "Remote UK", "Remote Spain" and other non-US countries are still Ineligible. Only US-remote was changed, as asked.
- A new wording of a citizenship rule would not be read, and an India-located job would stay Eligible.

## Checks

Typecheck passes. Tests: ats 302/302, database 2/2, api 20/20. One ats database test failed once when run at the same time as the other database suites on the shared development database, and passed when run alone.

New regression tests cover: the override, conditional and India wording, hiring-country lists, ambiguous US-remote, and explicit US-only statements. Old tests that expected US-remote to be Ineligible were updated.

## Limits

- Accuracy was not re-scored. The earlier AI-labelled samples used the previous US-remote rule. Nothing here is human-verified.
- Jobs that SmartRecruiters and Oracle skipped before fetching details were never saved, so they cannot be checked.

## Evidence (`2026-12-20-india-refinement-evidence/`)

- `changed-jobs.csv`: every changed job with before and after status, reason code and quoted evidence
- `public-changes.csv`: the 35 jobs added to or removed from public results
- `counts-by-provider.csv`, `reason-codes.csv`
- `us-remote-unclear-with-restriction-wording.csv`
