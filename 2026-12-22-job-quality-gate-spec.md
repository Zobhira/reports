# Job Quality Gate: implementation specification (v2 proposal)

Date: 2026-12-22 (v1 earlier the same day; v2 revised with the owner's decisions)
Based on: audit 2 of 24,621 stored jobs (`2026-12-22-job-quality-gate-audit-2.md`), main `bc3467a`
Status: **proposal, read-only.** No code, schema, data, visibility or closing was changed, and no collection was run. Nothing here is implemented. Section 12 lists the decisions that are still open.

Expected counts come from running the proposed rules, as a read-only calculation, over the 24,621 stored jobs. They are the numbers the first implementation must reproduce exactly.

## 0. The short version

Three things are kept strictly apart. Each answers a different question and is stored and shown separately.

| Layer | Question it answers | Who sets it |
|---|---|---|
| **Eligibility** | Is this job open to people in India? | Automatic rules (and, separately, human review decisions that change nothing public) |
| **Quality status** | Is the job's data complete and sound? | The quality gate (new) |
| **Search readiness** | Where may this job appear? | A small rule on top of quality status (new) |

**Quality status** (one per job):

| Status | Meaning | Jobs |
|---|---|---|
| **Public-ready** | Required data is present and sound; nobody needs to look at it | **16,695 (67.8%)** |
| **Needs review** | Data exists but is unclear or doubtful; a person must decide | **4,617 (18.8%)** |
| **Missing source data** | The employer's system did not give us something required | **3,270 (13.3%)** |
| **Excluded: not India-eligible** | Automatic eligibility says ineligible | **39 (0.2%)** |

**Search readiness** (for Public-ready jobs):

| Search | Rule | Jobs |
|---|---|---|
| **General public search** | quality status is Public-ready | **16,695** |
| **Confirmed experience-level feeds** | general search, level is known, no conflicting evidence | **14,696**: entry-level (internship, fresher, junior, mid) **8,382**, senior 6,314 |
| **Skill search** | general search and at least one recognized non-soft skill | **13,287 (79.6%)** |

"Public-ready" and "general public search" describe candidates only. Nothing becomes public because of this specification, and public visibility is a separate decision.

## 1. Decision register

Decisions you have made, and how each is encoded:

| # | Decision | How it is encoded |
|---|---|---|
| A1 | Excluded state approved | Fourth quality status `EXCLUDED_NOT_ELIGIBLE` (39 jobs) |
| A2 | Missing source data takes precedence over Needs review | Status order: Excluded, then Missing, then Review, then Ready |
| A3 | Unclear experience does not block general search, but keeps a job out of confirmed experience-level feeds | `EXPERIENCE_LEVEL_UNCLEAR` is a label. It never changes the status. It only decides feed membership. |
| A6 | A passed end date does not block a job until its meaning is verified | `END_DATE_PASSED` is a label only. Verification is a separate task (section 11) |
| A7 | Once-missed jobs are not sent to review without reliable complete-collection evidence | Once-missed goes to review only when the company's latest collection meets the evidence test in section 11. **Read the note under A7 in section 12: with today's data the test passes for every such job, so the rule as I read it changes nothing yet.** |
| A9 | Skills optional for public eligibility; track missing, recognized and unrecognized separately | Skills never change the status. Each job has a skill state (section 4.2). |
| A12 | Unverified status is a label | `FRESHNESS_*` labels only. |

Decisions I did **not** assume (all still open, section 12): A4, A5, A8, A10, A11, A13, A14, A15; the second half of A7 (two missed collections); and a new question A16 (conflicting experience evidence), which A3 does not cover. Where counts depend on one of these I used my earlier recommendation and say so; section 6.6 shows what each alternative would change.

## 2. Principles

1. **Missing is not invalid.** "The source did not say" and "the source said something wrong" get different codes and different states.
2. **Never guess.** An unclear level, an unclear location or an absent skill stays marked as such.
3. **Separate things stay separate.** Eligibility, quality status and search readiness are three records. Quality reads only automatic eligibility. Readiness reads only quality plus the job.
4. **Explainable.** Every status and every "not in this feed" answer comes with the codes that caused it, in one plain sentence each.
5. **Repeatable.** The same stored data and rules version always give the same result.
6. **Closing stays off.** The gate reports closing candidates; it never closes anything.

## 3. Quality status rules (exact)

For each job, evaluate every check in section 5. A failed check yields a reason code of severity `MISSING` or `REVIEW`, or a `LABEL`. Labels never affect the status.

The status is the first line that matches:

1. **Excluded: not India-eligible** if automatic eligibility is `ineligible`.
2. **Missing source data** if any `MISSING` reason is present.
3. **Needs review** if any `REVIEW` reason is present.
4. **Public-ready** otherwise.

Closed jobs (a closed time is set) are outside the gate with `JOB_CLOSED`. There are none today.

### Required and optional fields

| Field | Required for Public-ready? | If absent or doubtful |
|---|---|---|
| Title | Required | `TITLE_MISSING` (missing), `TITLE_INVALID` (review) |
| Company named and enabled | Required | `COMPANY_INVALID` (review) |
| Automatic India eligibility = Eligible | Required | unclear gives `ELIGIBILITY_UNCLEAR` (review); ineligible is Excluded |
| Location Indian, or remote open to India | Required | `LOCATION_FROM_DESCRIPTION_ONLY`, `LOCATION_TEXT_MISSING` (review, pending A8) |
| Apply link, valid and job-specific | Required | `APPLY_URL_MISSING` (missing); `APPLY_URL_MALFORMED`, `APPLY_URL_NOT_SPECIFIC` (review) |
| Description with real text | Required | `DESCRIPTION_MISSING`, `DESCRIPTION_TEASER_ONLY` (missing, pending A5); `DESCRIPTION_SHORT` (review, pending A4) |
| Experience level | **Optional for status** | label; decides feed membership only (A3) |
| Skills | **Optional** | skill state and labels only (A9) |
| Application end date | **Optional** | label only (A6) |
| Posted date | Optional | label |
| Verified active status | **Optional** | label (A12), except the evidence-based once-missed review rule (A7) |
| Workplace type, department, employment type, salary | Optional | none |

## 4. How the three content checks are evaluated

### 4.1 Meaningful description

All stored descriptions are HTML, so lengths are measured **after removing tags**.

| Check | Rule | Code | Effect | Jobs |
|---|---|---|---|---|
| Missing | no text, or source flag `NO_DESCRIPTION_FROM_SOURCE` | `DESCRIPTION_MISSING` | Missing source data | 2,731 |
| Teaser only | source flag `TEASER_ONLY_DESCRIPTION` | `DESCRIPTION_TEASER_ONLY` | Missing source data (pending A5) | 34 |
| Short | under 300 characters of text | `DESCRIPTION_SHORT` | Needs review (pending A4) | 238 |
| Full | 300 characters or more | none | pass | rest |
| Repeated | the identical text on 5 or more jobs of the same company | `DESCRIPTION_REPEATED` | label | 1,321 |

### 4.2 Skills (A9): three separate states

A job's skills are the union of its **extracted** skills and the **recognized terms** of its **employer-listed** skills, joined by the normalized skill id, so a skill found both ways counts once.

| Skill state | Meaning | All jobs | Public-ready jobs |
|---|---|---|---|
| **Recognized** | at least one skill our vocabulary knows (from either source) | 20,420 | 15,569 |
| **Unrecognized only** | the employer listed names, but none is recognized and nothing was extracted | 19 | 16 |
| **Missing** | no skill from any source | 4,182 | 1,110 |

Two further facts are tracked on every job, not as states:
- **Soft skills only** (label `SKILLS_SOFT_ONLY`): recognized skills exist but all are soft. All jobs 2,498; Public-ready 1,927.
- **Has unrecognized listed names** (label `SKILLS_HAS_UNRECOGNIZED_LISTED`): the employer listed at least one name we do not recognize, even if other skills are recognized. All jobs 1,515; Public-ready 1,419 (1,403 of them also have recognized skills).

Unrecognized names are kept exactly as the employer wrote them, shown on the job, and collected in a report for vocabulary work (65% of listed entries, 7,711 of 11,811, are not recognized today). They are never counted in skill totals until mapped.

### 4.3 Experience (A3)

Level comes from stated years first, and from title wording only when no years are stated (the existing rule). The gate adds no guessing.

| Tier | Code | Effect on status | Effect on feeds | Jobs |
|---|---|---|---|---|
| Stated years or level hint | none | none | in its level feed | 16,326 |
| Level from title or wording only | label `LEVEL_FROM_TITLE_ONLY` | none | in its level feed | 3,741 |
| Conflict (ATS field and description disagree) | label `EXPERIENCE_CONFLICT` (pending A16) | none | **not in any confirmed feed** | 731 |
| Unclear | label `EXPERIENCE_LEVEL_UNCLEAR` | none | **not in any confirmed feed** | 3,823 |

## 5. Reason code catalogue

Counts are jobs carrying the code; a job can carry several. "Alone" is the number of Needs review jobs whose only review code is that one.

**Reasons (affect the status):**

| Code | Check | Severity | Rule | Jobs | Alone |
|---|---|---|---|---|---|
| `TITLE_MISSING` | Title | missing | empty | 0 | |
| `TITLE_INVALID` | Title | review | no letter in any script, or a placeholder word | 0 | |
| `COMPANY_INVALID` | Company | review | no name, or company disabled | 0 | |
| `ELIGIBILITY_UNCLEAR` | Eligibility | review | automatic status unclear; sub-reason is the existing code | 4,191 | 4,157 |
| (sub) `US_REMOTE_UNCONFIRMED` / `CONFLICT` / `REMOTE_NO_EVIDENCE` / `PLACE_UNKNOWN` / `WORK_AUTH_CONFLICT` | | | | 2,860 / 801 / 297 / 217 / 16 | |
| (excluded) | Eligibility | excluded | automatic status ineligible (`FOREIGN_ONSITE` 38, `FOREIGN_RESTRICTION` 1) | 39 | |
| `LOCATION_FROM_DESCRIPTION_ONLY` | Location | review | India established only from description text | 69 | 66 |
| `LOCATION_TEXT_MISSING` | Location | review | India from the country field but no location text | 39 | 34 |
| `APPLY_URL_MISSING` | Apply link | missing | no link (all Manatal, by decision) | 505 | |
| `APPLY_URL_MALFORMED` | Apply link | review | not a web link | 0 | |
| `APPLY_URL_NOT_SPECIFIC` | Apply link | review | site root, or the company careers page | 0 | |
| `DESCRIPTION_MISSING` | Description | missing | see 4.1 | 2,731 | |
| `DESCRIPTION_TEASER_ONLY` | Description | missing | see 4.1 | 34 | |
| `DESCRIPTION_SHORT` | Description | review | see 4.1 | 238 | 218 |
| `MISSING_FROM_LAST_COLLECTION` | Freshness | review, only with reliable evidence (section 11) | the company's latest collection did not list the job (1 miss) | 114 | 105 |
| `CLOSING_CANDIDATE` | Freshness | review, only with reliable evidence (pending A7b) | 2 or more misses at least 6 hours apart. **Nothing is closed.** | 18 | 14 |
| `JOB_CLOSED` | Freshness | outside the gate | closed time set | 0 | |

Needs review jobs with more than one review code: 23.

**Labels (never affect the status):**

| Code | Meaning | Jobs |
|---|---|---|
| `EXPERIENCE_LEVEL_UNCLEAR` | no level could be derived; keeps the job out of confirmed feeds | 3,823 |
| `EXPERIENCE_CONFLICT` | evidence disagrees; keeps the job out of confirmed feeds (pending A16) | 731 |
| `LEVEL_FROM_TITLE_ONLY` | level from title or wording | 3,741 |
| `END_DATE_PASSED` | structured end date is before today (India date); meaning not verified | 139 |
| `END_DATE_UNKNOWN` | no structured end date | 22,974 |
| `FRESHNESS_UNPROVABLE` | the provider's list cannot be proven complete | 5,022 |
| `FRESHNESS_COMPANY_INCOMPLETE` | the company's latest collection was incomplete | 929 |
| `SKILLS_SOFT_ONLY`, `SKILLS_HAS_UNRECOGNIZED_LISTED` | see 4.2 | 2,498 / 1,515 |
| `DESCRIPTION_REPEATED` | see 4.1 | 1,321 |
| `POSTED_DATE_MISSING` | no posted date (Manatal 505, Keka 6) | 511 |
| `APPLY_URL_NOT_HTTPS` | plain http | 110 |
| `TITLE_LONG` | over 150 characters | 4 |

## 6. Expected counts (revised rules)

### 6.1 Quality status

| Status | Jobs | Verified active | Unverified |
|---|---|---|---|
| Public-ready | 16,695 | 11,969 | 4,726 |
| Needs review | 4,617 | 3,359 | 1,258 |
| Missing source data | 3,270 | 3,174 | 96 |
| Excluded: not India-eligible | 39 | 36 | 3 |
| **Total** | **24,621** | 18,538 | 6,083 |

Needs review is now almost entirely unclear eligibility: 4,157 alone, then short description 218, once-missed 105, description-only location 66, no-location-text 34, two-missed 14, and 23 jobs with several codes.

### 6.2 Search readiness

| Search | Jobs | Notes |
|---|---|---|
| General public search | 16,695 | all Public-ready jobs |
| Confirmed experience-level feeds | 14,696 | |
| Entry-level (internship, fresher, junior, mid) | 8,382 | 5,614 verified active, 2,768 unverified |
| Internship / Fresher / Junior / Mid | 216 / 640 / 4,494 / 3,032 | |
| Senior | 6,314 | a separate senior feed is pending A13 |
| In general search but in **no** confirmed feed | 1,999 | 1,316 unclear level, 683 conflicting evidence |
| Skill search (recognized non-soft skill) | 13,287 | 79.6% of general search; 6,685 of the 8,382 entry-level jobs (79.8%) |

### 6.3 Skill-search coverage in detail (Public-ready jobs, 16,695)

| Measure | Jobs |
|---|---|
| Any recognized skill, soft ones included | 15,569 (93.3%) |
| At least one non-soft skill, languages counted | 13,642 |
| **At least one non-soft skill, languages not counted (the skill-search definition, pending A10)** | **13,287 (79.6%)** |
| Three or more such skills | 7,948 |
| Soft skills only | 1,927 |
| Unrecognized names only | 16 |
| Missing (no skill from any source) | 1,110 |
| Has at least one unrecognized listed name | 1,419 |
| Different skills present | 166 |

Most common skills in skill search, all Public-ready jobs: Python 2,773, SQL 2,611, Excel 2,506, Agile 1,962, CI/CD 1,945, AWS 1,870, Azure 1,826, Software Testing 1,521, Microsoft Office 1,391, DevOps 1,322, REST API 1,307, Machine Learning 1,299, CRM 1,182, Project Management 1,170, Java 1,158, GCP 1,126, Networking 1,114, Large Language Models 1,102, Kubernetes 1,058, Git 1,032.

Entry-level feed only: Excel 1,610, Python 1,351, SQL 1,320, Agile 1,052, Microsoft Office 868, CI/CD 785, AWS 784, Azure 764, Software Testing 722, REST API 604, CRM 596, Customer Service 581, Git 534, Accounting 522, DevOps 511, Machine Learning 510, Risk Management 497, Networking 492, Project Management 488, GCP 473.

### 6.4 By provider

| Provider | Jobs | Public-ready | Needs review | Missing | Excluded | Entry-level feed | Skill search |
|---|---|---|---|---|---|---|---|
| Oracle | 8,527 | 5,421 | 448 | 2,619 | 39 | 2,355 | 4,503 |
| SmartRecruiters | 4,732 | 4,485 | 194 | 53 | 0 | 2,348 | 3,224 |
| Greenhouse | 3,890 | 1,517 | 2,373 | 0 | 0 | 515 | 1,315 |
| Keka | 3,513 | 3,125 | 303 | 85 | 0 | 2,077 | 2,436 |
| Lever | 1,922 | 1,431 | 488 | 3 | 0 | 721 | 1,238 |
| Ashby | 919 | 229 | 690 | 0 | 0 | 113 | 180 |
| Manatal | 505 | 0 | 0 | 505 | 0 | 0 | 0 |
| Recruitee | 415 | 345 | 70 | 0 | 0 | 190 | 266 |
| Rippling | 134 | 88 | 46 | 0 | 0 | 37 | 74 |
| Personio | 36 | 31 | 5 | 0 | 0 | 13 | 28 |
| Teamtailor | 23 | 23 | 0 | 0 | 0 | 13 | 23 |
| Breezy | 5 | 0 | 0 | 5 | 0 | 0 | 0 |

### 6.5 By experience level

| Level | Jobs | Public-ready | Needs review | Missing | Excluded | In its confirmed feed | Skill search |
|---|---|---|---|---|---|---|---|
| Senior | 9,384 | 6,428 | 1,847 | 1,091 | 18 | 6,314 | 5,197 |
| Junior | 6,027 | 4,907 | 802 | 315 | 3 | 4,494 | 3,782 |
| Mid | 4,102 | 3,153 | 836 | 111 | 2 | 3,032 | 2,727 |
| Fresher | 932 | 672 | 128 | 131 | 1 | 640 | 480 |
| Internship | 353 | 219 | 46 | 88 | 0 | 216 | 150 |
| Unclear | 3,823 | 1,316 | 958 | 1,534 | 15 | 0 | 951 |

(Public-ready jobs that are not in their feed are the 683 with conflicting evidence: senior 114, junior 413, mid 121, fresher 32, internship 3.)

### 6.6 What changed from v1, and what each open decision would change

Change from the first version of this specification: Public-ready 14,595 to **16,695 (+2,100)**; Needs review 6,717 to **4,617 (-2,100)**; Missing 3,270 and Excluded 39 unchanged. The 2,100 are exactly the three released rules: unclear experience 1,295 alone, conflicting experience 683 alone, passed end date 101 alone, and 21 jobs that had only unclear experience plus a passed end date.

Sensitivity to the decisions still open (each row changes one rule from the revised defaults above):

| Open decision (alternative) | Public-ready | Needs review | Missing | Entry-level feed | Skill search |
|---|---|---|---|---|---|
| Revised defaults | 16,695 | 4,617 | 3,270 | 8,382 | 13,287 |
| A4: short threshold 200 characters | 16,779 | 4,533 | 3,270 | 8,427 | 13,317 |
| A4: short threshold 500 characters | 16,493 | 4,819 | 3,270 | 8,296 | 13,195 |
| A5: teaser-only goes to review instead of missing | 16,695 | 4,651 | 3,236 | 8,382 | 13,287 |
| A8: weak location as a label | 16,795 | 4,517 | 3,270 | 8,447 | 13,369 |
| A16: conflicting experience goes to review | 16,012 | 5,300 | 3,270 | 8,382 | 12,734 |
| A7: once-missed is a label only, even with evidence | 16,800 | 4,512 | 3,270 | 8,432 | 13,373 |
| A7b: two-missed is a label only | 16,709 | 4,603 | 3,270 | 8,389 | 13,301 |
| A7 literal reading (evidence needed) versus "always review" | identical | identical | identical | identical | identical |

### 6.7 The 18 two-miss jobs

All 18 carry `CLOSING_CANDIDATE`. Under the revised defaults **none is Public-ready and none is in any feed**: 14 Needs review, 2 Missing source data, 2 Excluded. None is closed.

## 7. Eligibility, quality and search readiness stay separate

| Record | Where | Written by | Reads |
|---|---|---|---|
| Automatic eligibility | `jobs.eligibility_*` | collection | |
| Human eligibility review | `job_review_decisions`, `job_review_history` | the Review page | |
| Quality status, reasons, skill state | new table `job_quality` | the quality function | automatic eligibility only |
| Search readiness | readiness columns (own function) | the readiness function | quality status and the job |

Rules:
- The quality function never writes to `jobs`, the review tables or the eligibility history. The Review page never writes quality.
- Recording a review decision does not change a quality row or readiness. The Admin Panel says so beside the decision: "Reviewed as Eligible by X. Not applied: quality still uses the automatic verdict."
- `ELIGIBILITY_UNCLEAR` links to the existing Review page. That is the only link.
- If an override policy is approved later, the quality function takes one new input, "effective eligibility", chosen by that policy, and the rules version rises. Nothing else changes (A11).
- Readiness is computed by a **second** pure function from the quality result and the job, so a change to feed rules never changes quality status.
- A separate human "quality review" is not part of v1. If wanted, it will be its own table.

## 8. Where it is stored and when it is computed

**Recommendation (pending A14): a new table `job_quality`**, one current row per job, filled by pure functions.

| Column group | Content |
|---|---|
| Identity | `job_id` (primary key, deleted with the job), `rules_version`, `computed_at` |
| Quality | `status`, `reasons` (list of code, severity, detail such as "212 characters of text"), `labels` |
| Skills | `skill_state` (recognized, unrecognized only, missing), counts of recognized and unrecognized names |
| Freshness | `freshness` (verified active, unverified, closed) |
| Search readiness (own group) | `general_search`, `level_feed` (the confirmed level or empty), `skill_search`, and for each false value the reason ("not in a level feed: experience unclear") |

It keeps `jobs` and its content fingerprint untouched, mirrors how the review tables were added, can be rebuilt completely, and carries its own version.

Computation, without scheduling: for a company's jobs after each collection of that company; on demand through a command with a dry-run default (`--write` to store), which also prints the counts in this document. The label `END_DATE_PASSED` and the freshness reasons are only as fresh as the last run, and the Admin Panel shows "computed at". A rules version change triggers a full recompute.

## 9. Admin Panel

All local-only behind the existing admin guard, built from the existing shared components (Badge, StatTile, Select, Table, disclosure panels, URL-synced filters).

**Jobs list:** a "Quality" badge column (Public-ready green, Needs review amber, Missing source data grey, Excluded red); a second, separate "Search" column (General, level feed name, Skill search); filters for quality status, reason code, level feed, skill state and freshness. Counts per reason in the filter.

**Job detail:** three clearly separate panels:
1. **Eligibility** (existing): automatic verdict, and the human review with history. Unchanged.
2. **Quality** (new): status, rules version, "computed at"; a checklist of every check with its plain sentence and the deciding value; labels (experience, end date, freshness, skills).
3. **Search readiness** (new): general search yes or no; level feed or "no confirmed level feed: experience not stated / evidence disagrees"; skill search yes or no. The skills block shows the three skill states side by side: recognized skills (extracted and employer-listed marked by source), unrecognized employer-listed names, and "none found".

**Dashboard:** tiles for the four statuses, general search, entry-level feed, skill search, and closing candidates, each linking to the filtered list.

**Later stages:** a per-company strip ("Aster DM Healthcare: 2,410 jobs missing description"); a Data quality page with counts by reason, provider and level; the unrecognized-names report for vocabulary work.

API (local-only, same guard): quality and readiness fields added to the stored-jobs list and detail; `GET /admin/quality/summary`; `GET /admin/quality/skills/unrecognized`.

## 10. Skill-based search and skill-wise counts, later

- Skill totals and skill search use **skill-search-ready jobs only** (general search plus a recognized non-soft skill). The entry-level view additionally requires the confirmed entry-level feed.
- A job counts once per normalized skill id, whichever source found it.
- Default totals include technical, professional and certification skills. Soft skills and languages are searchable but not in default totals (pending A10; "English" would be the 8th most common skill if counted).
- Unrecognized listed names are shown on the job and searchable as plain text, but are not in totals until mapped.
- Jobs with no skill, soft skills only, or only unrecognized names stay in general search (A9) and stay findable by title and company; they are simply not in skill totals. Today 3,408 Public-ready jobs are in that group (1,110 missing, 1,927 soft only, 16 unrecognized only, plus 355 with only language skills).
- Filters combine: skill, level feed, company, provider, location, freshness.
- At this size (13,287 skill-search jobs, 166 skills) counts can be computed from the stored lists directly. A derived `job_skills` table is a later optimisation.

## 11. Safe treatment of the hard cases

**Unclear experience (3,823 jobs, A3).** Never guessed, never defaulted. The job stays in general search with the text "Experience not stated" and is in no confirmed level feed. Of the 3,823, 1,316 are in general search; the rest are missing source data, need review for another reason, or are excluded. Conflicting evidence (731 jobs, pending A16) is treated the same way for feeds.

**Passed end dates (139 jobs, A6).** A label only, shown with the date: "Application end date passed. The meaning of this date is not verified." It never blocks, hides or closes. Date-only comparison in India time (the end date must be before today). Why caution is right: under the earlier timestamp rule 186 jobs counted as passed, and 105 of them were still listed by their employer in the latest complete collection, so the end date does not by itself end a posting. In the other direction, the 3 two-miss jobs that Oracle still serves were all past their end dates and no longer listed, and one job was removed before its end date. Proposed verification (read-only, to be approved separately): over the next collections, watch whether jobs with passed end dates drop out of the employer list, and check a small sample against the employer's page. Until verified, the label stays a label.

**Once-missed jobs (114) and two-missed jobs (18), A7.** A miss counts only when the company's **latest collection** gives reliable complete-collection evidence, all of: the collection finished OK; the list was verified complete (the stored evidence is the list count against the provider's own stated count, for example "read 269, the provider states 269"); no failed list pages; no failed detail requests; no truncation; and no closing blockers (which cover a mass disappearance). Without that evidence, a miss is only the label. With it, once-missed goes to Needs review (`MISSING_FROM_LAST_COLLECTION`). **Result today: all 114 once-missed and all 18 two-missed jobs have reliable evidence**, because the existing counter only moves on collections that already meet the test. So the rule as written changes nothing on today's data (see A7 in section 12).

**Unverified active status (6,083 jobs, A12).** A label, never a requirement. `FRESHNESS_UNPROVABLE` (5,022) and `FRESHNESS_COMPANY_INCOMPLETE` (929) never change the status or any feed. Wording for people later: never "active"; use "Last seen in collection on <date>" for unverified jobs and "Confirmed in latest collection" for verified ones. Stored "open" means nothing: no job has ever been closed.

## 12. Decisions still open (A1 to A16)

Decided: A1, A2, A3, A6, A9, A12, and A7 in part. Everything below needs your approval; I have not assumed any of it. The "used" column says what the counts in this document assume.

| # | Question | Used in the counts | Effect of the alternative |
|---|---|---|---|
| **A4** | Short-description threshold | 300 characters of text, goes to review | 200: ready +84, review -84. 500: ready -202, review +202 |
| **A5** | Teaser-only description (34 jobs) | Missing source data | To review: missing 3,236, review 4,651. Ready unchanged |
| **A7** | Once-missed jobs. Your wording ("not without reliable evidence") reads as: review only with evidence. With today's data the evidence is always reliable (114 of 114), so the rule changes nothing. **Did you mean once-missed should be only a label, even with evidence?** | Review when evidence is reliable | Label only: ready 16,800 (+105), review 4,512, entry-level feed 8,432, skill search 13,373 |
| **A7b** | Two-missed jobs (`CLOSING_CANDIDATE`, 18) | Review when evidence is reliable | Label only: ready 16,709 (+14) |
| **A8** | Weak location (108: 69 from description only, 39 with no location text) | Review | Label: ready 16,795 (+100) |
| **A10** | Languages (for example English, 355 jobs have only language skills) and certifications in skill totals | Languages not counted, certifications counted; skill search 13,287 | Languages counted: skill search 13,642 |
| **A11** | Does a human "Eligible" review decision count toward Public-ready | No (override policy not approved) | Today 0 decisions, no count changes |
| **A13** | A separate senior feed | Senior shown as its own confirmed feed (6,314) | Senior excluded from feeds: confirmed feeds 8,382 |
| **A14** | Storage: new `job_quality` table, or columns on `jobs` | New table | Columns are simpler but touch the job fingerprint and hold a rules version less cleanly |
| **A15** | Repeated descriptions (1,321): label only, or de-duplicate one role posted for several cities | Label only | De-duplication is a separate feature, not scoped |
| **A16** (new) | Conflicting experience evidence (731 jobs, 683 of them Public-ready): your A3 covers unclear, not conflict. Label (stays in general search, out of feeds), or Needs review | Label | Review: ready 16,012 (-683), skill search 12,734; feeds unchanged |

## 13. Corrections to my earlier audits (unchanged from v1)

1. Description length was measured on raw HTML in both audits. On text without tags "short" is 238 jobs and teaser-only 34; the audits' "weak description" figures (190 and 196) mixed the two.
2. The audits' "identical description on 5+ jobs" count (3,874 and 3,892) included jobs with empty descriptions. The real figure is **1,321**, so "mostly Oracle" is not reliable.
3. v1 of this specification used a timestamp for end dates, which counted 75 jobs whose end date is today as passed. Corrected here to a date-only comparison: 139 passed (v1 and the audits said 186).

## 14. Acceptance criteria for the first implementation

1. A dry run over the Neon development data reproduces, exactly: 16,695 / 4,617 / 3,270 / 39 for the four statuses; 16,695 general search; 14,696 in confirmed feeds (8,382 entry-level); 13,287 in skill search; and every code count in section 5, under whatever the open decisions become.
2. The functions are pure and tested for every code, every boundary (299 and 300 characters, a skill counted twice, an unrecognized-only job, an end date of today, one and two misses with and without reliable evidence) and the status order.
3. Running them writes nothing to `jobs`, the review tables or eligibility history. Changing a review decision changes no quality or readiness row.
4. All 18 two-miss jobs are not Public-ready and not closed.
5. The Admin Panel shows the three layers in three separate places, with every reason in plain words.

## 15. Suggested stages (each needs its own approval)

1. **Pure functions and tests, plus a read-only dry-run report.** No schema change. Proves the counts.
2. **Migration for `job_quality`, backfill command, recompute after collection.**
3. **Local-only API fields and summary endpoints.**
4. **Admin Panel: Jobs list, job detail panels, Dashboard tiles.**
5. **Skill counts and the unrecognized-names report.**
6. **Separate, later: verification of what end dates mean.**

## 16. What I did not do

No code, schema, database, eligibility, visibility, closing or collection change. No implementation. Scratch scripts for the read-only counts stay on my machine and are not committed.

## Next

Waiting for your decisions on A4, A5, A7 (what you meant), A7b, A8, A10, A11, A13, A14, A15 and A16, and approval of v2 as a whole, before any implementation.
