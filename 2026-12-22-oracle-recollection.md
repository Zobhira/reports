# Controlled Oracle re-collection on Neon (development)

Date: 2026-12-22
Code: main `bc3467a`, no code or schema change.
Run: collection run **81**, 29 active Oracle companies, written to the Neon development database.

## The short answer

The run finished cleanly: **0 failures, 0 failed detail requests, 0 rate limiting.** Employer-listed skills went from **6 jobs to 1,590** of 8,527 Oracle jobs (18.6%). Only three Oracle employers publish listed skills at all: EXL, Oracle and Honeywell. I confirmed live that the other employers return an empty list, so the coverage ceiling is the source, not our collector. Nothing was closed or deleted, no review decision exists, and no job's eligibility status changed. 18 existing jobs show content changes that match employers editing their postings (details in section 5).

## 1. Checks before running

| Check | Result |
|---|---|
| Code | local main = remote main = `bc3467a`, working tree clean |
| Migrations on Neon | `20261222120000_job_listed_skills` and `20261222100000_job_review_decisions` applied and finished |
| Connector | the detail request contains `expand=skills` (`oracle.ts`) |
| Closing | switched off: nothing in the collector sets a closed time. Only counters (`missed_runs`) change. 0 jobs were closed before the run |
| Deletion | the collector never deletes jobs. It only rewrites the raw response and experience rows of jobs it writes |
| Review decisions | 0 decisions, 0 history rows before. Collection never reads or writes review tables |
| Baseline | read-only fingerprint of all 24,404 jobs (description, title and location fields, eligibility, experience, text skills, listed skills, quality markers, closed, missed counter), saved outside the repository |
| Rehearsal | a dry run on Honeywell only (nothing written): it showed the expected 24 new, 47 updated, 188 unchanged, 0 failed |

## 2. The run

| Measure | Value |
|---|---|
| Companies | 29 (26 ok, 3 incomplete, 0 failed) |
| Time | 817 seconds (13.6 minutes) |
| Jobs fetched (processed) | 8,482 |
| New | 217 |
| Updated | 1,552 |
| Unchanged | 6,560 |
| Skipped by existing rules | 153 |
| Failed (detail or list pages) | 0 |
| Requests | 8,638, none rate limited |
| Closed | 0 (closing is off) |

The 3 "incomplete" companies are JPMorganChase, DTCC and Oracle. Oracle itself states 1 or 2 more postings than it returns for each, so the list could not be proven complete. They were still collected; this only affects their "verified" status.

"Updated" is mostly the new listed skills, because they are part of the job's derived fingerprint: EXL 1,225, Oracle 272, Honeywell 47. Everything else updated is the small set in section 5.

Jobs now: 24,621 (+217 new Oracle jobs). Eligible 20,391, unclear 4,191, ineligible 39.

## 3. Employer-listed skill coverage

| Measure | Before | After |
|---|---|---|
| Oracle jobs with listed skills | 6 (0.07%) | **1,590 (18.6% of 8,527)** |
| All jobs with listed skills | 6 | 1,590 (all Oracle) |
| Oracle jobs with any skill (text or listed) | not recorded | 5,458 (64.0%) |
| of which only listed skills (no text skill) | at most 6 | **141** |
| Oracle jobs with no skill at all | not recorded | 3,069 |

By company, after: **EXL 1,252 of 1,957 (64%, average 8.1 skills)**, **Oracle 281 of 497 (57%, average 5.3)**, **Honeywell 57 of 276 (21%, average 3.7)**. Every other Oracle company has 0.

**Why 0 for the others.** A live check of 6 recent jobs each from KPMG India, Vertiv, Emerson, eClerx and Aster DM Healthcare: Oracle returned the skills field every time, and it was empty every time. EXL returned a non-empty list for all 6. The stored values matched the live values in all 36 checks. So the employers simply do not fill this field. (The stored raw response cannot prove this for unchanged jobs, because the collector does not rewrite it for them, so I used the live check.)

Listed skills carry only the employer's name for the skill, the source, the source id and the section. No requirement level was set: none is marked Required (0 entries have a requirement field). All 11,811 entries have the source `oracle`.

Note on quality: listed skills are recruiter-typed. Some are single words ("Python", "SQL"), some are a whole list in one entry ("React, JAVA,Hibernet, spring boot. .NET") and a few Honeywell hardware jobs hold full bullet sentences. They are stored as given and not cleaned.

## 4. Samples

Honeywell test jobs:

| Job | Title and place | Text skills | Listed skills |
|---|---|---|---|
| 160453 | Software Engr I, Pune | 0 | 4: HTML, Java Programming Language, Javascript Development, Object Oriented Software Development. Still marked teaser-only (Oracle gives no full text) |
| 163549 | Software Engr I, Pune | 11 | 5: Git and Gradle/Kotlin, JUnit, Java, ReactJS, Web Development |
| 161543 | Software Engr I, Bengaluru | 7 | 3: Core Java Programming, Design and Architecture, Java Script Programming |
| 162850 | Software Engr I, Bengaluru | 6 | 1: one entry with a typed list (React, JAVA, Hibernet, spring boot, .NET) |

Other examples: an EXL "Senior Manager" job lists 12 skills (Agile Methodologies, Microsoft Office, Statistical Analysis System Software and others); an Oracle "Senior Systems Engineer" lists 14 (Linux, Python, VMware, Oracle Cloud Infrastructure (OCI) and others); an Oracle "Service Delivery Management Consultant 1" has 0 text skills and 5 listed ones.

## 5. Unexpected changes

Compared every job before and after.

- **Non-Oracle jobs: 0 changed** (all 16,094).
- **Oracle jobs that existed before: 8,310.** Only these changed:
  - **1,541** gained listed skills (expected).
  - **132** had their missed counter go up. These are jobs that Oracle did not list this time. See section 6.
  - **18** show a content change. They are 11 EXL, 2 Honeywell, and one each at NMIMS, Akamai, American Express, Dell Technologies and JPMorganChase.
    - Description changed on 7, location or title fields on 13, eligibility wording on 8, experience on 6, text skills on 6.
    - **No eligibility status or code changed.** All 18 are still Eligible with `IN_LOCATION`, and no eligibility-history row was added (still 39 rows in total).
    - The eligibility wording changes occurred only together with a change to the job's own fields. The experience and text-skill changes occurred only together with a description, title or location change.
    - I believe these are employers editing postings between collections (the changes cluster, for example 11 consecutive EXL jobs), not an effect of my change: 6,560 other jobs and all other companies were byte-identical. I cannot prove this, because I stored only fingerprints of the earlier values, not the values themselves. For the 6 experience changes I therefore cannot say whether the level itself changed.
- **Existing descriptions:** 7 existing jobs changed description (of 8,310). The 2,585 Oracle jobs with no description are all unchanged (Aster DM Healthcare still 2,410): Oracle still returns nothing for them.
- **New jobs (217):** 211 eligible (senior 88, mid 47, junior 41, level unclear 25, fresher 6, internship 4) and 6 unclear. The teaser-only marker went from 28 to 34 for new or updated jobs.
- **Review and history:** 0 review decisions and 0 review history rows, as before.

## 6. Closing counters (not closing)

The collector counts how many qualifying collections in a row a job has been missing from. This run raised the counter on 132 existing jobs:

- **114 are at 1 miss** ("waiting").
- **18 are at 2 misses**, the number at which closing would act: Emerson 7, Vertiv 4, eClerx 3, Dell Technologies 2, DP World 1, Coherent 1.
- **Nothing was closed.** All 24,621 jobs still have no closed time. Closing was not enabled and I did not enable it. The 18 will be closed only if automatic closing is later switched on, so they are worth a look first. The rule only requires the two misses to be at least 6 hours apart, so a posting that was briefly absent could be counted.

## 7. What I did not do

No code, schema or setting change. No automatic closing or deletion. No collection of other providers. No change to review decisions or public visibility. Nothing was pushed to the code repository. The per-company run report and the before and after fingerprints stay on my machine, outside both repositories.

## 8. Findings to decide on

1. **Listed skills help only 3 of 29 Oracle employers.** They rescue 141 jobs that had no skill. Most of the remaining 3,069 Oracle jobs without a skill are Aster DM Healthcare (no description from Oracle).
2. **The 18 jobs at two misses** should be reviewed before closing is ever enabled.
3. **Listed skill text is uneven** (sentences, whole lists in one entry). If they are shown or searched, a light clean-up will be needed.
4. I did not save the earlier values for the 18 changed jobs. A future run could keep readable before-values for the fields I compare.

## Next

Waiting for approval before any further implementation. Not started: showing listed skills in the Admin job page, cleaning listed skills, reviewing the 18 two-miss jobs, the Quality Gate decisions.
