# Data quality audit of stored jobs

2026-12-21. Main at `e48e2cc`. **Read only:** only select queries on the development database, and live reads of provider responses. No data, code, schedule or deployment was changed.

## What is stored

843 jobs from 7 companies, each with its raw source text (843 of 843). 697 are eligible (public) and 146 are unclear. None are closed.

| Company | Provider | Jobs | Eligible | Unclear |
|---|---|---|---|---|
| Cloud Counselage | Manatal | 493 | 489 | 4 |
| Databricks | Greenhouse | 169 | 47 | 122 |
| DTCC | Oracle | 69 | 69 | 0 |
| LinkedIn | SmartRecruiters | 33 | 33 | 0 |
| Drivetrain | Lever | 31 | 24 | 7 |
| Inc42 | Keka | 29 | 26 | 3 |
| Verisk | Oracle | 19 | 9 | 10 |

This is a small, uneven sample (Manatal is 58% of it), so rates below describe these companies, not the whole board.

## Summary by severity

| # | Severity | Provider | Issue |
|---|---|---|---|
| 1 | **High** | Manatal | 489 public jobs, 70% of everything public, have no apply link. Provider exposes none; decision already taken. |
| 2 | Medium | Keka, Manatal, Greenhouse | A leadership title is graded by years alone (5 jobs), and 10 "Senior" titles are graded junior. |
| 3 | Medium | Manatal | 51 jobs (10%) have no stated experience, so their level is "unclear". |
| 4 | Medium | Keka, Manatal | 11 jobs have no skills; 9 of them have a real description. Keka averages 3.3 skills a job against 6–10 elsewhere. |
| 5 | Medium | Manatal | Date, department, employment type and workplace type are empty for all 493. Provider sends none. |
| 6 | Low | Greenhouse, Keka | No workplace type for 198 jobs; the provider sends none. |
| 7 | Low | Greenhouse, Lever, Oracle, SmartRecruiters, Manatal | Several jobs share a title and look alike but are separate postings. No true duplicates. |
| 8 | Low | Lever, Greenhouse | 23 jobs have posted dates over 2 years old. |
| 9 | Low | Manatal, Keka | 7 jobs have no location text: 3 are eligible on the description alone, 4 are unclear. |
| 10 | Info | Oracle | DTCC list remains 1 short of its stated count (Oracle's own); stays incomplete. |

## 1. Missing fields

| Provider / company | Jobs | Title | Description | Location | Apply link | Posted date |
|---|---|---|---|---|---|---|
| Manatal / Cloud Counselage | 493 | 0 | 0 | 4 | **493** | 493 |
| Oracle / Verisk | 19 | 0 | 0 | 0 | 0 | 0 |
| Oracle / DTCC | 69 | 0 | 0 | 0 | 0 | 0 |
| Lever / Drivetrain | 31 | 0 | 1 | 0 | 0 | 0 |
| Greenhouse / Databricks | 169 | 0 | 0 | 0 | 0 | 0 |
| SmartRecruiters / LinkedIn | 33 | 0 | 0 | 0 | 0 | 0 |
| Keka / Inc42 | 29 | 0 | 0 | 3 | 0 | 0 |

- **Apply links:** every stored link is a valid web address on the employer's or provider's own host (Databricks' own site, Lever, SmartRecruiters, Keka, Oracle). None is a search page or aggregator. One link per job; none shared.
- **Descriptions:** none shorter than 200 characters. The one empty case (#49, Drivetrain, "Renewals and Commercials Manager") is empty at the source (`opening` and `lists` are empty in the raw data).
- **Locations (examples):** #223 and #498 (Cloud Counselage co-founder roles) have no location field; #1 and #6 (Inc42) have none either.
- **Fields the provider never sends:** posted date, department, employment type and workplace type for Manatal; employment type and workplace type for Greenhouse and Keka. DTCC sends an empty workplace type; Verisk sends "Remote" or "Hybrid" for all 19. These are not connector losses.

## 2. Duplicates and identity

**Identity is sound.** Every id is a well-formed provider id, unique per company, and none is "undefined" or empty. No two jobs share an apply link, and no description appears in two companies.

**Similar-looking jobs are separate postings.** None should be merged, but a job list will show repeats:

| Provider | Pattern | Example |
|---|---|---|
| Greenhouse / Databricks | One role with a posting per place and the same text: 7 groups, 22 jobs | "Senior Solutions Engineer", 3 postings (Bengaluru, Delhi, Mumbai): 8918882002, 8972004002, 8972003002 |
| Greenhouse / Databricks | Same title and place, different postings | "Senior Staff Software Engineer - Backend", Bengaluru: 8421894002 and 7651345002 |
| Lever / Drivetrain | India and US copies with the same text: 3 pairs | "Frontend Engineer" |
| Manatal / Cloud Counselage | Same title and place, different text: 13 groups, 28 jobs | "Marketing Manager", Mumbai, 4 postings with 4 different descriptions |
| Oracle / DTCC | Same title and place, different text: 4 groups, 9 jobs | "Software Engineering Senior Associate", 214902, 215010, 215075 |
| SmartRecruiters / LinkedIn | Same title and place, different text: 2 groups | "Account Executive, LinkedIn Sales Solutions" |

Each has its own apply link, so they are real separate openings. If the public list should show one card per role, that is a presentation decision for later.

## 3. India eligibility and experience

**Eligibility is consistent.**
- Re-running today's classifier on each stored job gives the stored result for all 843. Zero drift.
- No "unclear" job names an Indian place. No "eligible" job lacks evidence or lacks an Indian place.
- Databricks: 122 are "unclear" because they are US-listed remote roles with no stated restriction (the intended hold), e.g. "United States" 41, "Remote - Texas" 4.
- Weakest eligible evidence: #223 and #498 have no location field and are eligible only because the description says "Remote or Work from Office, Mumbai". #536 is eligible on "Karnataka" alone.

**Experience levels.** Re-running the classifier also gives zero drift.
- Every title with "intern" or "internship" is graded internship, and every internship has such a word.
- "Trainee" titles are graded fresher or junior (24 jobs), by design.

Issues:
- **Leadership titles graded by years alone (5 jobs):** #11 "AVP - BD & Govt. Partnership" (Keka, ATS says 5 years) is mid. #16 "Head – Founder & Speaker Relations" is mid. #680 "Marketing Head" and #736 "Business Development Head" (Manatal) are mid. #83 "Director, Sales Development" (Databricks) is junior because the description says a low number of years.
- **"Senior" in the title but graded junior (10 jobs):** #2 "Senior Motion Designer" (Keka, ATS 3 years), #12 "Senior Manager – Branded Content Sales" (Keka, ATS 3 years), #764 "Senior Insurance Product Development Analyst" (Verisk, description says 2 years), #249, #286 and #485 at Cloud Counselage (description says 3 years). The rule follows stated years over wording. Whether a "Senior" title should override it is a policy question for you.
- **Recorded conflicts:** 3 Keka jobs where the ATS range and the description differ (e.g. #11: ATS "5-8", description 4).
- **Unclear levels: 59 of 843.** Manatal 51 (10%), Greenhouse 3, Verisk 3, Lever 2. Example: #222 "ANGULAR EXECUTIVE". These state no years or level.

## 4. Skill coverage by job family

Family here is a title-keyword guess of mine, not a stored field. Only coverage is measured, not whether the skills are right.

| Family | Jobs | With skills | Median per job | Zero skills with a real description |
|---|---|---|---|---|
| Software | 315 | 100% | 10 | 0 |
| Other | 171 | 97.7% | 7 | 4 |
| Sales / marketing | 130 | 98.5% | 5 | 2 |
| Operations / support | 103 | 98.1% | 6 | 1 |
| Data / AI | 47 | 97.9% | 9 | 1 |
| Design / product | 39 | 97.4% | 4 | 1 |
| Finance / HR / legal | 38 | 97.4% | 5 | 1 |

Software is covered fully; other families are thinner (median 4–7). The 11 jobs with no skills: Keka 4 (#5 "Founder's Office- AI Community", #15 "Senior Video Editor, YouTube", #16, #17), Manatal 6 (#208 "Technical Recruiter", #365 "Content Creator", #719 "Visual Designer", #570 "Medical Representative", #360, #722), Lever 1 (#49, no description at source). Missing vocabulary for media, recruiting and healthcare roles looks likely, but I did not review these jobs' text for skills.

Average skills per job: Oracle 9.7, SmartRecruiters 9.7, Greenhouse 8.1, Manatal 7.8, Lever 6.4, **Keka 3.3**. Soft skills are 30% of all extracted terms and "Communication" is the most common skill (539 jobs).

## 5. Stored versus current provider responses

A dry-run collection (no writes) of all 7 companies against the live providers:

| Company | Fetched | Stored | Result |
|---|---|---|---|
| Cloud Counselage | 493 | 493 | all unchanged, list complete |
| Databricks | 744 | 169 | all unchanged, list complete |
| Drivetrain | 37 | 31 | all unchanged, list complete |
| LinkedIn | 34 | 33 | all unchanged, list complete |
| Verisk | 20 | 19 | all unchanged, list complete |
| DTCC | 69 | 69 | all unchanged, list **incomplete** (387 of 388 stated, Oracle's own) |
| Inc42 | 29 | 29 | all unchanged, completeness **unknown** (no total to check) |

- **843 of 843 stored jobs match today's responses**, field by field. Nothing new, changed, hidden or due to close.
- Fetched-versus-stored gaps are the India filter, not losses: Databricks 744 → 169, Drivetrain 37 → 31, LinkedIn 34 → 33, Verisk 20 → 19.
- The comparison shows the store agrees with the provider, not that the provider is right.

## Other observations

- 13 Lever jobs and 10 Greenhouse jobs have posted dates over two years old (oldest: Lever 2022-12-24, Greenhouse 2019-11-14). Closing is off, so nothing hides them; whether they are still open is unknown.
- Descriptions are stored as markup with normal entities. None is double-escaped.
- Oracle folds the workplace type into the location text ("Hybrid" appended), and also stores it separately.
- 42 eligible jobs list more than one place.

## Not checked

Accuracy of the extracted skills (coverage only), whether stored postings are really open, any company outside these seven, and the public API (it does not read this table yet).

## For your decision

Nothing was changed. Candidates for a later task, in my order of value:

1. Leadership and "Senior" titles overriding the years-only level rule (items 2).
2. Keka and non-software skill vocabulary (item 4).
3. Whether the public list should group same-text postings by place (item 7).

Item 1, Manatal links, stays as decided.
