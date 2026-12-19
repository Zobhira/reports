# Job data field coverage audit (Workday excluded)

Date: 20 December 2026. Read-only: no production code, database or company list was changed.

## Summary

1. **Three required fields do not exist at all:** first seen, last seen and job status. Nothing saves jobs yet, so no job has all 11 required fields.
2. **The other required fields are mostly present** (85.7% of eligible jobs have ID, company, title, apply URL, description and location). The gaps are descriptions (mainly Oracle) and apply URLs (Manatal).
3. **The India decision is wrong in both directions.** 846 jobs are accepted as "remote" although the source gives a country other than India, including ones marked "Remote U.S.". 17 jobs in Indian cities such as Patna and Surat are rejected.
4. **Years of experience, the key field for this audience, is filled for only 13.7% of eligible jobs.** A further 46.6% appear to state it in the description text.
5. **Several fields are sent by providers and dropped:** country/state/city, requisition ID, deadline, updated date, and some seniority and skill tags.

## Sample

* Source code: `9d3d73fc1b69981ea75f831773d8e2be67d7d11b` (main). The connectors and normalisation for these providers are unchanged on the unmerged Workday branch.
* Data: the full collection of 19 December 2026 (IST), plus its separate retry of 2 Lever companies. **No new requests were made for this audit**, so it describes the boards as they were then.
* 738 companies on 12 providers. 93,942 jobs listed, 46,128 inspected, 20,612 India eligible.
* SmartRecruiters and Oracle only fetch job details for jobs that pass the location check, so their other listed jobs were not inspected.
* Comeet, Workable and BambooHR have connectors but no active companies, so they could not be measured.
* "Eligible" is our own rule (India or remote). Percentages below are of eligible jobs unless stated.

## By provider

| Provider | Companies | Failed | Jobs listed | Inspected | India eligible | 6 required fields present (eligible) | All 11 required fields |
|---|---|---|---|---|---|---|---|
| ashby | 167 | 5 | 5,376 | 5,376 | 651 | 651 (100.0%) | 0% |
| greenhouse | 162 | 7 | 18,295 | 18,295 | 1,883 | 1,882 (99.9%) | 0% |
| lever | 113 | 1 | 4,156 | 4,156 | 1,537 | 1,499 (97.5%) | 0% |
| smartrecruiters | 97 | 0 | 38,604 | 4,797 | 4,797 | 4,704 (98.1%) | 0% |
| oracle | 29 | 1 | 21,975 | 7,968 | 7,968 | 5,313 (66.7%) | 0% |
| keka | 123 | 0 | 3,555 | 3,555 | 3,213 | 3,084 (96.0%) | 0% |
| recruitee | 21 | 0 | 1,663 | 1,663 | 381 | 381 (100.0%) | 0% |
| personio | 17 | 1 | 156 | 156 | 35 | 34 (97.1%) | 0% |
| rippling | 1 | 0 | 88 | 88 | 88 | 88 (100.0%) | 0% |
| manatal | 4 | 0 | 32 | 32 | 31 | 0 (0.0%) | 0% |
| teamtailor | 2 | 0 | 29 | 29 | 23 | 23 (100.0%) | 0% |
| breezyhr | 2 | 0 | 13 | 13 | 5 | 0 (0.0%) | 0% |
| **Total** | **738** | **15** | **93,942** | **46,128** | **20,612** | **17,659 (85.7%)** | **0%** |

"6 required fields" means source job ID, company, title, apply URL, description of 200+ characters and location.

## Required fields (P0)

| Field | Filled, eligible jobs | Missing | Filled, all inspected | In raw payload | Only mentioned in text* | Extracted? |
|---|---|---|---|---|---|---|
| Provider / ATS source | 20,612 (100%) | 0 (0%) | 100% | - | - | set by us |
| Source job ID | 20,612 (100%) | 0 (0%) | 100% | 100% | - | direct |
| Company ID and name | 20,612 (100%) | 0 (0%) | 100% | 34.8% | - | from our company list, not on the job record |
| Job title | 20,612 (100%) | 0 (0%) | 100% | 100% | - | direct |
| Apply URL | 20,580 (99.8%) | 32 (0.2%) | 99.9% | 45.6% | - | direct, or built from a known URL pattern |
| Full description (200+ characters) | 17,712 (85.9%) | 2,900 (14.1%) | 93.5% | 86.6% | - | direct |
| Primary location | 20,586 (99.9%) | 26 (0.1%) | 99.4% | 99.9% | - | direct |
| India eligibility decision | 20,612 (100%) | 0 (0%) | 100% | - | - | our rule |
| First seen | 0 (0%) | 20,612 (100%) | 0% | - | - | not stored |
| Last seen | 0 (0%) | 20,612 (100%) | 0% | - | - | not stored |
| Job status | 0 (0%) | 20,612 (100%) | 0% | 25.3% | - | not stored |

Per provider, % of eligible jobs filled. A number in brackets is the % the raw payload holds, shown where some of it is not used:

| Field | ashby | greenh. | lever | smartrec. | oracle | keka | recruit. | personio | rippling | manatal | teamtail. | breezyhr |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Source job ID | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| Company ID and name | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| Job title | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| Apply URL | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 0 | 100 | 100 |
| Full description (200+ characters) | 100 | 100 | 98 (99) | 98 | 67 | 97 (99) | 100 | 97 | 100 | 100 | 100 | 0 |
| Primary location | 100 | 100 | 100 | 100 | 100 | 99 | 100 | 100 | 100 | 87 | 100 | 100 |
| Job status | 0 | 0 | 0 | 0 (100) | 0 | 0 | 0 (100) | 0 | 0 | 0 (100) | 0 | 0 |

* **Source job ID:** no duplicates within a company. Comparing with a collection a few hours earlier, the share of jobs still found under the same ID was: ashby 99.7%, greenhouse 99.7%, lever 99.9%, smartrecruiters 100.0%, personio 100.0%, teamtailor 100.0%, breezyhr 100.0%, manatal 100.0%, recruitee 99.9%, oracle 100.0%, rippling 96.7%, keka 100.0%. A missing ID can also mean the job closed, so these are lower limits. This does not show that IDs stay stable over weeks.
* **Company:** known from our company list, but the job record itself carries no company ID or name.
* **Apply URL:** built by us for Keka, Personio and Oracle (and BambooHR). Personio's payload has its own `applyUrl` that we ignore. Manatal's payload has none.
* **Status:** a job in the feed was open when fetched. Nothing records when it disappears. Manatal, Recruitee and SmartRecruiters send a status flag that we do not use.
* **First and last seen:** not available from the providers; we have to record them.

## Important fields (P1)

| Field | Filled, eligible jobs | Missing | Filled, all inspected | In raw payload | Only mentioned in text* | Extracted? |
|---|---|---|---|---|---|---|
| All locations | 20,586 (99.9%) | 26 (0.1%) | 99.4% | 99.7% | - | direct |
| Remote / hybrid / onsite | 6,432 (31.2%) | 14,180 (68.8%) | 30.9% | 33.8% | 12.8% | direct |
| Employment type | 11,894 (57.7%) | 8,718 (42.3%) | 43.3% | 78% | - | direct, tidied by rule |
| Minimum experience (years) | 2,828 (13.7%) | 17,784 (86.3%) | 6.9% | 13.7% | 46.6% | direct only |
| Maximum experience (years) | 2,110 (10.2%) | 18,502 (89.8%) | 5.2% | 10.2% | - | direct only |
| Experience level | 17,679 (85.8%) | 2,933 (14.2%) | 80.9% | 25.3% | - | inferred by rules |
| Required skills | 15,411 (74.8%) | 5,201 (25.2%) | 82.7% | - | - | inferred (word list) |
| Preferred skills | 4,522 (21.9%) | 16,090 (78.1%) | 21.2% | - | - | inferred (word list) |
| Salary minimum | 1,860 (9%) | 18,752 (91%) | 12.5% | 9.3% | 7.0% | direct |
| Salary maximum | 1,892 (9.2%) | 18,720 (90.8%) | 12.6% | 9.4% | - | direct |
| Salary currency | 1,895 (9.2%) | 18,717 (90.8%) | 12.6% | 8.9% | - | direct |
| Pay period | 530 (2.6%) | 20,082 (97.4%) | 9.4% | 9.3% | - | direct |
| Education | 1,428 (6.9%) | 19,184 (93.1%) | 5.9% | 6.9% | 36.9% | direct |
| Department | 18,296 (88.8%) | 2,316 (11.2%) | 94.7% | 91.2% | - | direct |
| Posting date | 20,576 (99.8%) | 36 (0.2%) | 99.9% | 99.8% | - | direct |
| Application deadline | 0 (0%) | 20,612 (100%) | 0% | 6.9% | 0.6% | no |

| Field | ashby | greenh. | lever | smartrec. | oracle | keka | recruit. | personio | rippling | manatal | teamtail. | breezyhr |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| All locations | 100 | 100 | 100 | 100 | 100 | 99 | 100 | 100 | 100 | 87 | 100 | 100 |
| Remote / hybrid / onsite | 90 | 0 (3) | 96 | 30 | 32 (38) | 0 | 100 | 0 | 0 | 0 | 0 | 100 |
| Employment type | 100 | 0 (22) | 73 (94) | 100 | 60 (63) | 0 (100) | 100 | 94 (100) | 100 | 0 | 100 | 100 |
| Minimum experience (years) | 0 | 0 | 0 | 0 | 0 | 87 | 0 | 74 | 0 | 0 | 0 | 0 |
| Maximum experience (years) | 0 | 0 | 0 | 0 | 0 | 65 | 0 | 71 | 0 | 0 | 0 | 0 |
| Experience level | 84 | 83 | 92 | 96 (100) | 74 | 99 | 80 (100) | 94 (100) | 98 | 100 | 100 | 0 |
| Required skills | 93 | 96 | 90 | 83 | 56 | 84 | 89 | 94 | 100 | 97 | 100 | 0 |
| Preferred skills | 18 | 30 | 34 | 24 | 13 | 32 | 22 | 34 | 16 | 32 | 44 | 0 |
| Salary minimum | 44 | 0 | 8 | 2 | 0 | 42 | 9 | 3 | 0 | 10 | 0 | 0 |
| Salary maximum | 44 | 0 | 8 | 2 | 0 | 42 | 9 | 3 | 0 | 10 | 0 | 0 |
| Salary currency | 44 | 0 | 8 | 2 | 0 | 43 | 9 (14) | 3 | 0 | 10 | 0 | 0 |
| Pay period | 44 | 0 | 8 | 2 | 0 | 0 (42) | 9 (11) | 3 | 0 | 10 | 0 | 0 |
| Education | 0 | 0 | 0 | 0 | 13 | 0 | 100 | 0 | 0 | 0 | 0 | 0 |
| Department | 100 | 100 | 100 | 89 (100) | 79 | 98 | 89 | 89 | 100 | 0 | 0 | 100 |
| Posting date | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 0 | 100 | 100 |
| Application deadline | 0 | 0 | 0 | 0 (4) | 0 (16) | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

## Additional fields (P2)

| Field | Filled, eligible jobs | Missing | Filled, all inspected | In raw payload | Only mentioned in text* | Extracted? |
|---|---|---|---|---|---|---|
| Requisition ID | 0 (0%) | 20,612 (100%) | 0% | 76.7% | - | no |
| Updated date | 0 (0%) | 20,612 (100%) | 0% | 11% | - | no |
| Country / state / city | 0 (0%) | 20,612 (100%) | 0% | 89.9% | - | no |
| Visa / work authorisation | 0 (0%) | 20,612 (100%) | 0% | - | 2.5% | no |
| Language requirements | 0 (0%) | 20,612 (100%) | 0% | - | 4.5% | no |
| Certifications | 1,188 (5.8%) | 19,424 (94.2%) | 5.1% | - | 10.0% | inferred (word list) |
| Benefits | 0 (0%) | 20,612 (100%) | 0% | - | 21.1% | no |
| Bonus / equity / allowances | 0 (0%) | 20,612 (100%) | 0% | 0.8% | 12.4% | no (summary text only) |
| Seniority label | 5,213 (25.3%) | 15,399 (74.7%) | 14.3% | 21.9% | - | direct |
| Source skill tags | 701 (3.4%) | 19,911 (96.6%) | 1.8% | 4.2% | - | direct |
| Raw ATS payload | 20,612 (100%) | 0 (0%) | 100% | 100% | - | held in memory, not saved |

| Field | ashby | greenh. | lever | smartrec. | oracle | keka | recruit. | personio | rippling | manatal | teamtail. | breezyhr |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Requisition ID | 0 | 0 (94) | 0 | 0 (100) | 0 (100) | 0 (39) | 0 | 0 | 0 | 0 | 0 (100) | 0 |
| Updated date | 0 | 0 (100) | 0 | 0 | 0 | 0 | 0 (100) | 0 | 0 | 0 | 0 | 0 |
| Country / state / city | 0 (94) | 0 | 0 (100) | 0 (100) | 0 (100) | 0 (99) | 0 (100) | 0 | 0 | 0 (87) | 0 (100) | 0 (100) |
| Certifications | 4 | 7 | 9 | 7 | 5 | 3 | 6 | 9 | 7 | 0 | 9 | 0 |
| Bonus / equity / allowances | 0 (14) | 0 | 0 (5) | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| Seniority label | 0 | 0 (8) | 0 | 100 | 0 | 0 | 100 | 100 | 0 | 0 | 0 | 0 |
| Source skill tags | 0 | 0 | 0 | 0 | 0 | 21 | 0 (42) | 83 | 0 | 0 | 0 | 0 |

\* "Only mentioned in text" is a keyword search of the description for jobs where the field is empty. It shows where extraction might find something. It is **not** verified and will include false matches.

## India eligibility

No evidence is saved with the decision. Rebuilding it for eligible jobs:

| Provider | India in main location | India in title | India in another location | Remote, India not named | of those, source country is not India |
|---|---|---|---|---|---|
| ashby | 191 | 2 | 8 | 450 | 384 |
| greenhouse | 1,261 | 10 | 24 | 588 | no country sent |
| lever | 1,401 | 2 | 30 | 104 | 96 |
| smartrecruiters | 4,542 | 7 | 0 | 248 | 248 |
| oracle | 7,893 | 0 | 0 | 75 | 75 |
| keka | 3,191 | 18 | 0 | 4 | 0 |
| recruitee | 312 | 0 | 29 | 40 | 39 |
| personio | 17 | 0 | 1 | 17 | no country sent |
| rippling | 88 | 0 | 0 | 0 | no country sent |
| manatal | 27 | 4 | 0 | 0 | 0 |
| teamtailor | 23 | 0 | 0 | 0 | 0 |
| breezyhr | 1 | 0 | 0 | 4 | 4 |

* **Likely wrongly accepted:** examples include Zip "Remote - West Coast", LiveKit "California (Remote)", UiPath "Remote-Texas", all with source country United States. The rule looks for "US" but not "U.S.", US state names or "West Coast". Not all 846 are necessarily wrong: some remote jobs may be open worldwide. They need human labels.
* **Likely wrongly rejected:** 18 jobs whose source country is India. 17 are Lever jobs (Paytm) in cities missing from our list, such as Patna, Guntur, Surat, Ludhiana, Vellore, Patiala and Sonipat. The 18th is a general "Open Application".
* The source country is not proof either way. Every such case is listed in `eligibility-review.csv` for checking.

### Update: fix built, not merged

The findings above describe the released code. A fix is on branch `fix/india-filter` (commit `ffbdea1`). On the same saved jobs it takes listed jobs from 20,612 to 19,764 (912 removed, 64 added), including 4 restored by a narrow exception for postings that explicitly allow India or worldwide. 50 database tests have not run, and the removals have not been checked by a person. Details: `2026-12-20-india-filter-fix.md`.

## Parsing and normalisation problems

| Problem | Jobs affected |
|---|---|
| Description empty | lever 16, personio 44, breezyhr 13, smartrecruiters 52, oracle 2,528, keka 19 |
| Description under 200 characters | ashby 2, lever 38, greenhouse 9, smartrecruiters 41, recruitee 1, oracle 127, keka 98 |
| HTML codes still visible in the description (for example "&amp;amp;") | ashby 4, lever 24, personio 3, greenhouse 12, smartrecruiters 23, oracle 310, keka 5 |
| Location says only "Remote" | ashby 365, lever 59, personio 11, greenhouse 81 |
| Employment type mapped to "other" | lever 268, personio 4, recruitee 1, oracle 230 |

* **Oracle descriptions:** 2,528 of 7,968 are empty although the detail call succeeded. 2,373 of them are one company, Aster DM Healthcare. About 600 of these jobs have only general company text. Whether their public pages show a job description was not checked.
* **Keka:** employment type (`jobType`) and pay period (`salaryPeriod`) are number codes with no published meaning, so they are left empty on purpose.
* **Greenhouse:** employment type, job level and work mode sit in company-specific custom fields (`metadata`) that we do not read. Names and meanings differ between companies.
* **Required and preferred skills:** the word list covers mainly technical and general terms, and counts a skill as "required" when no heading says otherwise. Do not rely on the split.
* **Experience level** (eligible jobs, by our rules): internship 376, fresher 1,689, junior 3,660, mid 1,440, senior 10,514, unclear 2,933. About 35% fall in the 0-5 year target. The accuracy of these labels has not been measured.

## Recommended order of work (not started)

| Order | Work | Why |
|---|---|---|
| 1 | Use the source country and city in the India decision; fix "U.S." and add missing cities | Decides which jobs users see; data already received |
| 2 | Save jobs with provider + company + source ID, first seen, last seen, status | The three missing required fields |
| 3 | Extract experience years from description text, with a human-labelled test set first | Main filter for interns to mid level |
| 4 | Fix descriptions: visible HTML codes, Oracle gaps; find an apply URL for Manatal | Required fields |
| 5 | Keep fields already received: country/state/city, requisition ID, deadline, updated date, Recruitee tags | Low effort, no extra requests |
| 6 | Education from text; Greenhouse custom fields per company | Medium value, more judgement needed |
| 7 | Salary from text, benefits, visa, language | Lowest priority; easy to get wrong |

## Proposed job record (proposal only)

Every extracted value would carry how it was obtained (`source`, `rule` or `inferred`). A missing value stays empty.

```
job
  id                    our id
  provider, company_id, source_job_id          unique together
  requisition_id?
  title, apply_url, description_html, description_text
  locations[]           { raw, city?, state?, country_code?, primary }
  india { decision: yes|no|unsure, evidence: primary|secondary|title|remote|country_code, rule_version }
  work_mode?            remote|hybrid|onsite
  employment_type?, department?, seniority_label?
  experience { min_years?, max_years?, level?, method }
  skills[]              { name, kind: required|preferred|unknown, method }
  salary?               { min?, max?, currency?, period?, text?, method }
  education?, deadline?, posted_at?, source_updated_at?
  status                active|closed|unknown
  first_seen_at, last_seen_at, closed_at?
  raw_payload, raw_fetched_at
```

A job would be marked closed only after it is missing from a **complete** fetch of its company, never after a failed or partial one.

## Limitations

* No values were checked by a person, so this report measures whether fields are **filled**, not whether they are **right**.
* "In raw payload" covers only the responses we request today. Other endpoints or options might return more; that was not checked.
* "Not in the payload" means the provider did not send it to us, not that the employer's page lacks it.
* Snapshot of one day. 15 companies failed to fetch and are not included, and 2 Oracle companies were read only partly.
* Rippling, Manatal, Teamtailor and BreezyHR have very few companies or jobs; their percentages say little about the provider in general.

## Evidence

In `2026-12-20-field-coverage-evidence/`:

* `coverage.csv`: every field, provider and scope (all / eligible) with counts.
* `examples.json`: filled and missing examples per field and provider.
* `raw-fields.json`: every raw field each provider sent, with the % of jobs filled.
* `summary.json`: provider totals, problems with examples, distributions, ID comparison.
* `eligibility-review.csv`: India decisions that disagree with the source country.
* `scripts/`: the audit scripts (they need the saved collection, which is too large to publish).
