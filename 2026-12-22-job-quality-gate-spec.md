# Job Quality Gate: implementation specification (v1 proposal)

Date: 2026-12-22
Based on: audit 2 of 24,621 stored jobs (`2026-12-22-job-quality-gate-audit-2.md`), main `bc3467a`
Status: **proposal, read-only.** No code, schema, data, visibility or closing was changed, and no collection was run. Everything below needs your approval before implementation. Section 12 lists the choices I need you to make.

Expected counts in this document come from running the proposed rules, as a read-only calculation, over the stored jobs. They are the numbers the first implementation must reproduce exactly.

## 0. The short version

A job gets exactly one **quality status**, worked out by a pure function from data we already store:

| Status | Meaning in one line | Expected jobs |
|---|---|---|
| **Public-ready** | Everything required is present and no one needs to look at it | **14,595 (59.3%)** |
| **Needs review** | The data exists, but something is unclear, conflicting or doubtful, and a person (or a later rule) must decide | **6,717 (27.3%)** |
| **Missing source data** | The employer's system did not give us something required, and nobody on our side can fix it | **3,270 (13.3%)** |
| Excluded: not India-eligible | Automatic eligibility says ineligible (a fourth state, see A1) | 39 (0.2%) |

Alongside the status, each job carries **reason codes** (why it is not ready) and **labels** (facts shown to people that never change the status, such as "no skills found"). The status is stored apart from, and never changes, automatic eligibility, human review decisions, or public visibility.

"Public-ready" means a candidate. Nothing becomes public because of this specification.

## 1. Principles

1. **Missing is not invalid.** "The source did not say" and "the source said something wrong" get different reason codes and different statuses.
2. **Never guess.** An unclear experience level, an unclear location or an absent skill stays marked as such. No value is filled in.
3. **Separate things stay separate.** Eligibility, human review and quality are three records. Quality only reads automatic eligibility.
4. **Cheap to explain.** Every status comes with the codes that caused it, and each code is one sentence a non-technical person understands.
5. **Repeatable.** The same stored data and the same rules version always give the same result. The rules carry a version number.
6. **Closing stays off.** The gate reports "closing candidates"; it never closes anything.

## 2. Status rules (exact)

For each job, evaluate every check in section 5. Each failed check yields a **reason code** of one of three severities: `MISSING`, `REVIEW` or `LABEL`. Labels never affect the status.

The status is the first line that matches:

1. **Excluded: not India-eligible** if automatic eligibility is `ineligible`.
2. **Missing source data** if any reason of severity `MISSING` is present.
3. **Needs review** if any reason of severity `REVIEW` is present.
4. **Public-ready** otherwise.

Why missing comes before review: a job with no apply link or no description cannot be rescued by a reviewer, so it should not take space in a review queue. The existing eligibility review queue is unaffected; it still lists every unclear job. If you prefer review first, 1,565 jobs move from Missing source data to Needs review (A2).

Closed jobs (a closed time is set) are outside the gate with the code `JOB_CLOSED`. There are none today.

## 3. Required and optional fields

| Field | Required to be Public-ready? | If absent |
|---|---|---|
| Title | **Required** | `TITLE_MISSING` (missing) |
| Company name, company enabled | **Required** | `COMPANY_INVALID` (review) |
| Automatic India eligibility = Eligible | **Required** | unclear gives `ELIGIBILITY_UNCLEAR` (review); ineligible is Excluded |
| Location: an Indian place, or remote explicitly open to India | **Required** | see location codes (review) |
| Apply link, valid and job-specific | **Required** | `APPLY_URL_MISSING` (missing), others (review) |
| Description with real text | **Required** | `DESCRIPTION_MISSING`, `DESCRIPTION_TEASER_ONLY` (missing), `DESCRIPTION_SHORT` (review) |
| Experience level known, with no conflict | **Required** | `EXPERIENCE_LEVEL_UNCLEAR`, `EXPERIENCE_CONFLICT` (review) |
| Application end date not passed | Required when an end date exists | `END_DATE_PASSED` (review) |
| Not missing from the latest complete collection | Required | `MISSING_FROM_LAST_COLLECTION`, `CLOSING_CANDIDATE` (review) |
| Skills (extracted or employer-listed) | **Optional** | label only |
| Posted date | **Optional** | label `POSTED_DATE_MISSING` |
| Application end date | **Optional** | label `END_DATE_UNKNOWN` |
| Workplace type, department, employment type, salary | Optional | none |
| Verified active status | **Optional** (label), except the missing-from-collection rule above | label `FRESHNESS_*` |

Skills are optional because 2,683 jobs would be rejected on skills alone, 1,482 of them at internship to mid level, and many are valid roles where the vocabulary is thin (decision A9).

## 4. How the three content checks are evaluated

### 4.1 Meaningful description

All stored descriptions are HTML, so every length below is measured **after removing tags** (an important correction, see section 11).

| Check | Rule | Code | Status effect | Expected |
|---|---|---|---|---|
| Missing | no text, or the source flag `NO_DESCRIPTION_FROM_SOURCE` | `DESCRIPTION_MISSING` | Missing source data | 2,731 |
| Teaser only | source flag `TEASER_ONLY_DESCRIPTION` (the list teaser was the only text) | `DESCRIPTION_TEASER_ONLY` | Missing source data | 34 |
| Short | under 300 characters of text | `DESCRIPTION_SHORT` | Needs review | 238 |
| Full | 300 characters or more | none | pass | rest |
| Repeated (label) | the identical description appears on 5 or more jobs of the same company | `DESCRIPTION_REPEATED` | label only | 1,321 |

The threshold of 300 characters is a starting point (A4). For jobs with text, the distribution (eligible jobs) is: 100 to 199 characters, 87 jobs; 200 to 299, 77; 300 to 499, 247; 500 to 999, 904; 1,000 or more, 16,292. A repeated description is usually one role posted for several cities, so it is only labelled. No job is declared a "template" automatically.

### 4.2 Skills

Skills never decide the status. They decide a label and what is counted later in skill search.

How a job's skills are computed:
1. Take the job's **extracted skills** (from the description) and its **employer-listed skills**.
2. For listed skills, use only the **recognised terms** (entries our vocabulary can map to a normalised skill id). Their original names are kept for display.
3. Take the union of the normalised ids. A skill found both ways counts **once**.
4. Split by kind: **non-soft** (technical, professional, certification, language) and **soft**.

| Result | Label | Expected (all jobs) | Expected (Public-ready) |
|---|---|---|---|
| At least one non-soft skill | none | 17,922 | 11,985 |
| Only soft skills | `SKILLS_SOFT_ONLY` | 2,498 | 1,654 |
| Employer listed names, none recognised, nothing extracted | `SKILLS_LISTED_UNMAPPED_ONLY` | 19 | 5 |
| No skill from any source | `SKILLS_NONE` | 4,182 | 951 |

**Missing versus unrecognised** are kept apart: `SKILLS_NONE` means no source offered any skill; `SKILLS_LISTED_UNMAPPED_ONLY` means the employer did list something but our vocabulary does not know it. Unrecognised listed names (7,711 of 11,811 entries, 1,040 different names) are kept as the employer wrote them, shown on the job, and collected in a report so the vocabulary can be extended. They are not counted in skill totals until they are mapped.

### 4.3 Experience

Level comes from stated years first, and from title wording only when no years are stated (the existing rule). The gate adds no new guessing.

| Tier | Meaning | Code | Status effect | Expected |
|---|---|---|---|---|
| Stated years or level hint | strongest evidence | none | pass | 16,326 |
| Title or wording only | for example "Intern", "Senior" | label `LEVEL_FROM_TITLE_ONLY` | pass | 3,741 |
| Conflict | the ATS field and the description disagree | `EXPERIENCE_CONFLICT` | Needs review | 731 |
| Unclear | no level could be derived | `EXPERIENCE_LEVEL_UNCLEAR` | Needs review | 3,823 |

## 5. Reason code catalogue

Counts are jobs that carry the code (a job can carry several), from the proposed rules on 24,621 jobs. "Alone" is the number of Needs review jobs that carry only that one review code.

| Code | Check | Severity | Rule | Jobs | Alone |
|---|---|---|---|---|---|
| `TITLE_MISSING` | Title | missing | empty title | 0 | |
| `TITLE_INVALID` | Title | review | no letter in any script, or a placeholder word | 0 | |
| `COMPANY_INVALID` | Company | review | no name, or company disabled | 0 | |
| `ELIGIBILITY_UNCLEAR` | India eligibility | review | automatic status unclear; the sub-reason is the existing code | 4,191 | 3,232 |
| (sub) `US_REMOTE_UNCONFIRMED` | | | | 2,860 | |
| (sub) `CONFLICT` | | | | 801 | |
| (sub) `REMOTE_NO_EVIDENCE` | | | | 297 | |
| (sub) `PLACE_UNKNOWN` | | | | 217 | |
| (sub) `WORK_AUTH_CONFLICT` | | | | 16 | |
| (excluded) | India eligibility | excluded | automatic status ineligible (`FOREIGN_ONSITE` 38, `FOREIGN_RESTRICTION` 1) | 39 | |
| `LOCATION_FROM_DESCRIPTION_ONLY` | Location | review | India established only from description text | 69 | 51 |
| `LOCATION_TEXT_MISSING` | Location | review | India from the country field but no location text | 39 | 30 |
| `APPLY_URL_MISSING` | Apply link | missing | no link (all Manatal, by decision) | 505 | |
| `APPLY_URL_MALFORMED` | Apply link | review | not a web link | 0 | |
| `APPLY_URL_NOT_SPECIFIC` | Apply link | review | site root, or the company careers page | 0 | |
| `APPLY_URL_NOT_HTTPS` | Apply link | label | plain http | 110 | |
| `DESCRIPTION_MISSING` | Description | missing | see 4.1 | 2,731 | |
| `DESCRIPTION_TEASER_ONLY` | Description | missing | see 4.1 | 34 | |
| `DESCRIPTION_SHORT` | Description | review | under 300 characters | 238 | 171 |
| `DESCRIPTION_REPEATED` | Description | label | see 4.1 | 1,321 | |
| `EXPERIENCE_LEVEL_UNCLEAR` | Experience | review | see 4.3 | 3,823 | 1,295 |
| `EXPERIENCE_CONFLICT` | Experience | review | see 4.3 | 731 | 683 |
| `END_DATE_PASSED` | End date | review | structured end date before today | 186 | 101 |
| `MISSING_FROM_LAST_COLLECTION` | Freshness | review | the company's latest collection was complete and did not list the job (1 miss) | 114 | 63 |
| `CLOSING_CANDIDATE` | Freshness | review | as above with 2 or more misses at least 6 hours apart. **Nothing is closed.** | 18 | 9 |
| `JOB_CLOSED` | Freshness | outside the gate | closed time set | 0 | |
| `SKILLS_NONE`, `SKILLS_SOFT_ONLY`, `SKILLS_LISTED_UNMAPPED_ONLY` | Skills | label | see 4.2 | 4,182 / 2,498 / 19 | |
| `LEVEL_FROM_TITLE_ONLY` | Experience | label | see 4.3 | 3,741 | |
| `POSTED_DATE_MISSING` | Posted date | label | no posted date (Manatal 505, Keka 6) | 511 | |
| `END_DATE_UNKNOWN` | End date | label | no structured end date | 22,974 | |
| `FRESHNESS_UNPROVABLE` | Freshness | label | the provider's list cannot be proven complete (Keka, Ashby, Recruitee, Rippling, Personio, Breezy) | 5,022 | |
| `FRESHNESS_COMPANY_INCOMPLETE` | Freshness | label | the company's latest collection was incomplete | 929 | |
| `TITLE_LONG` | Title | label | over 150 characters | 4 | |

Needs review jobs with more than one review code: 1,082. The most frequent pairs: eligibility unclear with level unclear 895, short description with level unclear 43, eligibility unclear with experience conflict 30, end date passed with missing from last collection 29.

Missing source data jobs carry exactly one missing code each today (2,731, 505 and 34).

## 6. Expected counts

### 6.1 Overall

| Status | Jobs | Verified active | Unverified |
|---|---|---|---|
| Public-ready | 14,595 | 10,759 | 3,836 |
| Needs review | 6,717 | 4,569 | 2,148 |
| Missing source data | 3,270 | 3,174 | 96 |
| Excluded: not India-eligible | 39 | 36 | 3 |
| **Total** | **24,621** | 18,538 | 6,083 |

Public-ready by feed: **entry-level (internship, fresher, junior, mid) 8,312** (5,572 verified active, 2,740 unverified) and **senior 6,283** (5,187 verified active, 1,096 unverified).

### 6.2 By provider

| Provider | Public-ready | Needs review | Missing source data | Excluded | Total |
|---|---|---|---|---|---|
| Oracle | 4,720 | 1,149 | 2,619 | 39 | 8,527 |
| SmartRecruiters | 4,305 | 374 | 53 | 0 | 4,732 |
| Greenhouse | 1,205 | 2,685 | 0 | 0 | 3,890 |
| Keka | 2,454 | 974 | 85 | 0 | 3,513 |
| Lever | 1,307 | 612 | 3 | 0 | 1,922 |
| Ashby | 207 | 712 | 0 | 0 | 919 |
| Manatal | 0 | 0 | 505 | 0 | 505 |
| Recruitee | 270 | 145 | 0 | 0 | 415 |
| Rippling | 86 | 48 | 0 | 0 | 134 |
| Personio | 18 | 18 | 0 | 0 | 36 |
| Teamtailor | 23 | 0 | 0 | 0 | 23 |
| Breezy | 0 | 0 | 5 | 0 | 5 |

### 6.3 By experience level

| Level | Public-ready | Needs review | Missing source data | Excluded | Total |
|---|---|---|---|---|---|
| Senior | 6,283 | 1,992 | 1,091 | 18 | 9,384 |
| Junior | 4,460 | 1,249 | 315 | 3 | 6,027 |
| Mid | 2,998 | 991 | 111 | 2 | 4,102 |
| Fresher | 639 | 161 | 131 | 1 | 932 |
| Internship | 215 | 50 | 88 | 0 | 353 |
| Unclear | 0 | 2,274 | 1,534 | 15 | 3,823 |

### 6.4 Compared with the audit's buckets

| | Audit 2 buckets | This specification |
|---|---|---|
| Public-ready | 14,866 | 14,595 (-271) |
| Needs review | 6,493 | 6,717 (+224) |
| Missing source data (audit: "blocked" without the 39 ineligible) | 3,223 | 3,270 (+47) |
| Excluded | (inside "blocked") 39 | 39 |

The 271 fewer ready jobs: 171 have a short description (text measured without tags), 72 were missing from the latest complete collection (63 once, 9 twice); the rest, 28, are mostly the teaser-only jobs now treated as missing source data (not itemised separately). The status order also changes who counts as Missing: 1,565 jobs have both a missing code and a review code.

### 6.5 Skill counts for Public-ready jobs (preview of section 10)

11,985 of the 14,595 ready jobs (82.1%) have at least one non-soft skill; 7,467 have three or more; 167 different skills occur. Most common: Python 2,549, SQL 2,408, Excel 2,215, Agile 1,801, CI/CD 1,800, AWS 1,756, Azure 1,672, English 1,664, Software Testing 1,344, DevOps 1,219, Microsoft Office 1,211, Machine Learning 1,194, REST API 1,189, Java 1,072, GCP 1,055.

### 6.6 The 18 two-miss jobs

All 18 carry `CLOSING_CANDIDATE`. Under this specification **none of them is Public-ready**: 14 are Needs review, 2 Missing source data, 2 Excluded. (In audit 2, 10 of them were inside "ready".) None is closed.

## 7. Eligibility review and quality stay separate

Three records, three owners:

| Record | Where | Written by | Read by the gate |
|---|---|---|---|
| Automatic eligibility | `jobs.eligibility_*` | collection | **Yes** |
| Human eligibility review | `job_review_decisions`, `job_review_history` | the Review page | **No** (until the override policy is approved, A11) |
| Quality status and reasons | new table `job_quality` | the gate function | n/a |

Rules:
- The gate never writes to jobs, review tables or eligibility history. The review page never writes to `job_quality`.
- Recording a review decision does **not** change a job's quality status. The Admin Panel says so next to the decision: for example "Reviewed as Eligible by X on a date. Not applied: quality status still uses the automatic verdict."
- `ELIGIBILITY_UNCLEAR` links to the existing Review page for that job. It is the only link between them.
- If an override policy is approved later, the gate takes one new input, "effective eligibility", chosen by that policy, and the rules version is raised. Nothing else changes.
- A separate human "quality review" (for example "this short description is fine") is **not** part of v1. If wanted, it will be its own table, never a flag in the review tables.

## 8. Where the status is stored and when it is computed

**Recommendation: a new table `job_quality`**, one current row per job, filled by a pure function.

| Column | Content |
|---|---|
| `job_id` | primary key, deleted with the job |
| `rules_version` | whole number, starts at 1 |
| `status` | `PUBLIC_READY`, `NEEDS_REVIEW`, `MISSING_SOURCE_DATA`, `EXCLUDED_NOT_ELIGIBLE`, `CLOSED` |
| `reasons` | list of `{code, severity, detail}` where detail is the value that decided it (for example "212 characters of text") |
| `labels` | list of label codes |
| `freshness` | `verified_active`, `unverified`, `closed` |
| `computed_at` | when |

Why a separate table and not columns on `jobs`: it keeps `jobs` and its content fingerprint untouched, matches how the review tables were added, can be rebuilt completely at any time, and carries its own version. The pure function would live beside the existing quality markers in the ATS package.

Computation, without scheduling:
- **After each company is collected**, the gate is re-run for that company's jobs, because freshness and missed counts change.
- **On demand** by a command with a dry-run default (`--write` to store), which also prints the counts in this document.
- **Time-dependent codes** (`END_DATE_PASSED`) are therefore only as fresh as the last run of the command. That is stated in the Admin Panel (the "computed at" time). No scheduler is added.
- **Rules version** changes trigger a full recompute.

Alternative (compute on read, no table): simpler to start, but it makes list filtering slow and cannot show "as of". I do not recommend it.

## 9. Admin Panel

All local-only, behind the existing admin guard, built from the existing shared components (Badge, StatTile, Select, Table, disclosure panels, URL-synced filters).

**Jobs list**
- A "Quality" column with a coloured badge: Public-ready (green), Needs review (amber), Missing source data (grey), Excluded (red).
- Filters: quality status, reason code, and "freshness". Counts per reason are shown in the filter list.
- Hover or expand shows the reason codes in plain words.

**Job detail**, a new "Quality" panel, separate from the existing "Eligibility" and "Human review" panels:
- The status badge, rules version and "computed at".
- A checklist, one row per check: the check name, pass or the reason, the plain sentence, and the deciding value ("Description: 212 characters of text, under the 300 needed").
- Labels listed below (skills, posted date, freshness).
- For `ELIGIBILITY_UNCLEAR`: a link "Open in Eligibility review".
- For `CLOSING_CANDIDATE`: "Missed in 2 complete collections. Not closed. Closing is off."

**Dashboard**: four tiles (Public-ready, Needs review, Missing source data, Excluded) linking to the filtered jobs list, plus a "Closing candidates" tile.

**Company view** (later stage): a per-company strip, for example "Aster DM Healthcare: 2,410 jobs missing description".

**Data quality page** (later stage): counts by reason code, provider and level, with click-through, and the list of unrecognised listed skill names for vocabulary work.

API (local-only, same guard): quality fields added to the stored-jobs list and detail; `GET /admin/quality/summary` (counts by status, reason, provider, level); `GET /admin/quality/skills/unmapped`.

## 10. Skill search and skill-wise counts, later

Rule: **skill totals and search use Public-ready jobs only** (and, for the entry-level view, the entry-level feed).
- A job counts once per normalised skill id, whichever source found it.
- Default counts include technical, professional and certification skills. Soft skills and languages (for example "English", 1,664 ready jobs) are excluded from default counts but stay searchable (A10).
- Recognised employer-listed skills are included. **Unrecognised listed names** are shown on the job and searchable as plain text, but are not in the totals until mapped; a vocabulary update (65% of listed entries are unrecognised today) would raise counts without any other change.
- Jobs labelled `SKILLS_NONE` or `SKILLS_SOFT_ONLY` stay public-ready and stay findable by title or company; they simply do not appear in skill totals.
- Combinable filters: skill, level, company, provider, location, freshness (for example verified only).
- At this size (14,595 ready jobs, 167 skills) the counts can be computed from the stored skill lists directly. A derived `job_skills` table is a later optimisation, not part of v1.

## 11. Safe treatment of the three hard cases

**Unclear experience (3,823 jobs).** Never guessed and never defaulted to "junior" or "senior". A job with an unclear level is Needs review and is outside every level feed. Its detail page shows "Experience not stated". Of the 3,823, 1,295 are in review for this reason alone; the rest are also missing a description, unclear on eligibility, or similar. If you prefer, such jobs can be Public-ready but shown in neither feed (A3): that would add 1,295 ready jobs.

**Expired end dates (186 jobs).** Only structured end dates count (Oracle and SmartRecruiters today). A passed end date makes the job Needs review; it is never hidden by itself, never closed, and the date is shown to the reviewer. The meaning of Oracle's end date is not fully confirmed, but the 3 two-miss jobs that Oracle still serves were all past their end date and no longer listed, which supports it. The comparison is date-only in India time: the job is expired only when the end date is before today. The audit used a time stamp, which wrongly counted 75 jobs whose end date is today; 37 of them would be Public-ready under the correct rule, so the first implementation should produce 14,632 ready rather than 14,595 (all other counts shift accordingly). I will confirm the exact figure when I implement.

**Unverified active status (6,083 jobs).** "Unverified" is a label, not a failure, unless the company's latest complete collection no longer listed the job.
- `FRESHNESS_UNPROVABLE` (5,022) and `FRESHNESS_COMPANY_INCOMPLETE` (929): the provider cannot prove its list is complete, or the last run was incomplete. The job stays eligible for Public-ready, shown as "not verified".
- `MISSING_FROM_LAST_COLLECTION` (114) and `CLOSING_CANDIDATE` (18): the list was complete and the job was not in it. These are Needs review, so a person is not sent to a posting that has probably gone.
- Wording for people later: never "active". Use "Last seen in collection on <date>" for unverified jobs, and "Confirmed in latest collection" for verified ones.
- Stored "open" means nothing: no job has ever been closed.

## 12. Ambiguities that need your approval

| # | Question | Recommended | Effect of the alternative |
|---|---|---|---|
| A1 | Add a fourth state "Excluded: not India-eligible" for the 39 ineligible jobs? | Yes. They are not "missing source data". | Otherwise they would have to be forced into one of the three states |
| A2 | Order of Missing source data and Needs review | Missing first (no review time on jobs a reviewer cannot fix) | Review first: 1,565 jobs move from Missing to Review (Review 8,282, Missing 1,705) |
| A3 | Unclear experience: Needs review, or Public-ready but in no level feed | Needs review | Public-ready adds 1,295 jobs, which then appear in no feed |
| A4 | Description "short" threshold (300 characters of text) | 300 | At 200: about 77 fewer in review; at 500: about 247 more (counts for eligible jobs, approximate) |
| A5 | Teaser-only description: Missing source data or Needs review | Missing (the source gave only a teaser) | 34 jobs move to Review |
| A6 | Passed end date: Needs review or hidden outright; and is Oracle's end date a hard deadline | Needs review | Hidden outright: the 186 jobs leave every list and every queue; confirm the meaning of Oracle's field first |
| A7 | Missed one complete collection (114): Needs review or label only | Needs review; two misses are `CLOSING_CANDIDATE` | One miss as a label only: 63 more ready (the rest already need review for another reason); two misses stay in review |
| A8 | Weak location (108: description only 69, no text 39): Needs review or label | Needs review | Label: 81 more ready |
| A9 | Skills as a requirement | Optional label | Requiring a non-soft skill removes 2,610 jobs from ready (951 none, 1,654 soft only, 5 unmapped) |
| A10 | Do languages (English) and certifications count as skills in totals | Languages excluded from default counts; certifications included | Languages included raises "English" to the 8th most common skill |
| A11 | Does a human "Eligible" review count toward Public-ready | No, not until the override policy is approved | Today 0 decisions, so no counts change |
| A12 | Public-ready requires verified active | No: label only, 3,836 ready jobs are unverified | Requiring it leaves 10,759 ready |
| A13 | Senior jobs: Public-ready but outside the entry-level feed | Yes: 6,283 ready, shown in a separate feed | Excluding them leaves 8,312 |
| A14 | Where to store: a new `job_quality` table, or columns on `jobs` | New table | Columns are simpler but touch the job fingerprint and cannot hold a rules version cleanly |
| A15 | Repeated descriptions: label only, or de-duplicate postings that repeat one role across cities | Label only | De-duplication is a separate feature and was not scoped |

## 13. Corrections to my earlier audits

1. **Description length was measured on raw HTML** in both audits. Counts based on text without tags differ: "short" is 238 jobs here, and teaser-only is 34. The audits' "weak description" figures (190 and 196) used raw length and mixed short and teaser-only jobs together.
2. **"Identical description on 5+ jobs" was inflated.** The first audit's 3,874 (and audit 2's 3,892) included jobs with empty descriptions, which all look identical. The real figure is **1,321** jobs. The conclusion that "most are Oracle" was therefore not reliable.
3. Neither correction changes the Core gate, the status buckets' overall shape, or any recommendation, but the repeated-description label count and the short-description count should now be read as in this document.

## 14. Acceptance criteria for the first implementation

1. A dry run over the Neon development data reproduces, exactly: 14,595 / 6,717 / 3,270 / 39 (or the 14,632 variant if the date-only end rule is approved) and every reason count in section 5.
2. The function is pure and has tests for every code, every boundary (299 and 300 characters, a skill counted twice, an end date of today, one and two misses) and the status order.
3. Running it writes nothing to `jobs`, review tables or eligibility history, and changing a review decision changes no quality row.
4. All 18 two-miss jobs are not Public-ready and not closed.
5. The Admin Panel shows the status, every reason in plain words, and links only where described.

## 15. Suggested stages (each needs its own approval)

1. **Pure function and tests, plus a read-only dry-run report.** No schema change. Proves the counts.
2. **Migration for `job_quality`, a backfill command, and the post-collection recompute.**
3. **Local-only API fields and summary endpoints.**
4. **Admin Panel: Jobs list, job detail panel, Dashboard tiles.**
5. **Skill counts and the unmapped-skills report.**

## 16. What I did not do

No code, schema, database, eligibility, visibility, closing or collection change. No implementation started. Scratch scripts for the read-only counts stay on my machine and are not committed.

## Next

Waiting for your decisions on section 12 (at least A1 to A3, A5 to A9 and A12) before any implementation.
