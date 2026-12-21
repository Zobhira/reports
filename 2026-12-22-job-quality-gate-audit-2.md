# Job Quality Gate audit 2 (read-only, after Oracle run 81)

Date: 2026-12-22
Main: `bc3467a` (no code change since the first audit)
Data: all **24,621** stored jobs in the Neon development database, compared with the first audit of 24,404 (`2026-12-22-job-quality-gate-audit.md`).

Nothing was changed: no code, schema, job rows, eligibility, visibility, closing or collection. The only outside contact was 18 read-only lookups of single job ids at Oracle for the two-miss review (section 7). Nothing from them was stored.

## The short answer

- **Core gate (title, company, India-eligible, usable location, job-specific apply link, description present): 17,164 jobs (69.7%)**, up from 16,953 (+211, the new Oracle jobs).
- **Public-ready candidates: 14,866 (60.4%).** 8,476 are entry-level (internship, fresher, junior, mid) and 6,390 are senior. **Needing review: 6,493. Blocked by missing source data: 3,262.**
- **Skills are much better.** With both sources combined and counted once, **17,922 jobs (72.8%)** have at least one non-soft skill. Only **4,182 (17.0%)** have no skill at all, down from 4,306.
- **Two-miss jobs: all 18 look gone.** 15 are no longer served by Oracle and 3 are still served but are past their stated end date. None was closed.

## 1. Core quality

| Requirement | Pass | Missing | Invalid | Weak | Previous pass |
|---|---|---|---|---|---|
| Title | 24,616 | 0 | 0 | 5 | 24,399 |
| Company | 24,621 | 0 | 0 | 0 | 24,404 |
| India eligibility | 20,391 | 4,191 (unclear) | 39 (foreign) | 0 | 20,180 |
| Location | 20,283 | 4,191 | 39 | 108 | 20,072 |
| Description | 21,694 | 2,731 | 0 | 196 | 21,483 |
| Apply link | 24,116 | 505 | 0 | 0 | 23,899 |

- **Core gate total: 17,164 (69.7%).** Previous 16,953. Core plus a known level: 15,782 (previous 15,595). Core at internship, fresher, junior or mid level: 9,216 (previous 9,120), of which 5,710 are verified active (previous 5,691).
- **Missing versus invalid is unchanged.** Nothing is malformed. The 39 invalid are foreign on-site or foreign-restricted jobs. The 4,191 "missing" India eligibility are unclear jobs.
- The 6 new unclear jobs and 211 new eligible jobs are the whole change in eligibility. The 2,731 jobs with no description and the 505 with no apply link did not change (Aster DM Healthcare 2,410 and Manatal 505 are still the cause).
- The weak descriptions rose from 190 to 196 (new short jobs).

## 2. Skill coverage (text skills and employer-listed skills combined)

How it is counted: a job's skills are the union of its text-extracted skills and the recognised terms of its employer-listed skills, joined by the normalised skill id, so a skill found both ways counts once. A job passes with at least one non-soft skill.

| Result | Jobs | Previous audit |
|---|---|---|
| At least one non-soft skill | **17,922 (72.8%)** | 14,827 |
| Only soft skills | 2,498 | 5,271 |
| Only employer-listed names we do not recognise | 19 | not separated |
| No skill at all (missing) | **4,182 (17.0%)** | 4,306 |

**Read the jump carefully, it has two causes.** The previous audit counted only the narrow "technical" kind as a pass. This audit counts every non-soft kind (technical, professional, language, certification). To separate the two causes, I re-ran the old rule on today's data: the strict pass count is 10,562 (previous 9,942), so **+620 comes from the new data** (217 new jobs and the listed skills) and **+1,620 comes from the wider skill rule**.

Where the skills come from, today:

| Source | Jobs |
|---|---|
| Text skills only | 18,849 |
| Both text and employer-listed | 1,449 |
| Employer-listed only | 141 |
| None | 4,182 |

Among the 1,590 jobs with employer-listed skills, de-duplication matters: the two sources share 1,186 skill ids across 701 jobs, which are counted once. Listed skills add at least one new skill to 1,135 jobs.

**Missing skills versus unrecognised names.** These are two different problems:

- **Missing** means the job has no skill from any source: 4,182 jobs, of which 3,069 are Oracle (mostly the 2,410 Aster DM Healthcare jobs with no description) and 587 SmartRecruiters.
- **Unrecognised** means the employer wrote a skill name that our vocabulary does not know. Of 11,811 listed entries (1,448 different names), **4,100 (34.7%) are recognised and 7,711 (65.3%) are not** (1,040 different names). 1,515 of the 1,590 jobs have at least one unrecognised entry. Only 19 jobs depend entirely on unrecognised names.
- A rough keyword split of the unrecognised names (my heuristic, not verified) puts about 98 names (4,069 entries) as soft-skill phrases such as "Working under Pressure" (833) and "Attention To Consistency" (704), and about 942 names (3,642 entries) as other terms. The second group is mostly real subject skills missing from our vocabulary, for example Shell Scripting (67), Medical Coding (66), Cloud Platforms (60), ERP Management (57), Oracle NetSuite ERP (55), Data Pipeline Architecture (55), Data Quality (46), Power Business Intelligence (32).

Skills as a sole blocker (jobs that pass everything else): 2,683 (1,482 at intern to mid level) under the new rule, against 4,742 before. Under the old rule on today's data it would be 4,303.

## 3. Experience coverage and conflicts

| Evidence tier | Jobs | Previous |
|---|---|---|
| Stated years or level hint | 16,326 | 16,173 |
| Level from title or wording only | 3,741 | 3,701 |
| Conflict (ATS field and description disagree) | 731 | 731 |
| Level unclear | 3,823 | 3,799 |

The 731 conflicts did not change (junior 445, mid 125, senior 119, fresher 39, internship 3). Unclear levels rose by 24: mostly new Oracle jobs (Oracle holds 2,157 of the unclear). Run 81 changed the experience data of 6 existing jobs (see the run 81 report); I could not tell whether their level changed, so some movement between tiers may come from them.

## 4. Posted dates, deadlines, status

- **Posted date:** available on 24,110 (97.9%), missing on 511 (Manatal 505, Keka 6), none invalid. Unchanged ratio.
- **Application end date** (only from structured fields, Oracle and SmartRecruiters): present on 1,647 jobs (previous 1,517); 1,461 in the future and **186 passed** (previous 176). Passed: Oracle 180, SmartRecruiters 6. 105 of them are counted verified active and 81 unverified. Whether Oracle's end date is a hard deadline is still not confirmed.
- **Status:**

| Status | Jobs | Previous |
|---|---|---|
| Verified active | 18,538 | 18,487 |
| Unverified | 6,083 | 5,917 |
| Closed | 0 | 0 |

Why unverified: list cannot be proven complete 5,022 (unchanged: Keka, Ashby, Recruitee, Rippling, Personio, Breezy); company's latest collection incomplete 929 (previous 877); **not seen in the latest collection 132 (previous 18)**. The last group is the 114 jobs missing once and the 18 missing twice after run 81.

## 5. Public-ready candidates versus jobs needing review

Each job is placed in exactly one bucket, first match wins. "Ready" is a candidate only: nothing was made public and the override policy is not approved.

| Bucket | Jobs | Verified active | Unverified |
|---|---|---|---|
| **Ready: entry-level feed (internship to mid)** | **8,476** | 5,654 | 2,822 |
| **Ready: senior level** | **6,390** | 5,258 | 1,132 |
| **Ready total** | **14,866 (60.4%)** | 10,912 | 3,954 |
| Review: eligibility unclear | 4,191 | 3,189 | 1,002 |
| Review: experience level unclear | 1,352 | 1,156 | 196 |
| Review: experience conflict | 701 | 19 | 682 |
| Review: application end date passed | 168 | 88 | 80 |
| Review: location only weakly established | 81 | 0 | 81 |
| **Review total** | **6,493 (26.4%)** | | |
| Blocked: no description from source | 2,723 | 2,638 | 85 |
| Blocked: no valid apply link | 500 | 500 | 0 |
| Blocked: not India-eligible | 39 | 36 | 3 |
| **Blocked total** | **3,262 (13.2%)** | | |

Notes:
- The entry-level "ready" figure (8,476) is **stricter** than last audit's "Entry-level feed" figure (9,120, now 9,216 on the same rule): it also removes conflicts, passed end dates and weak locations. The like-for-like change is 9,120 to 9,216.
- 2,822 of the ready entry-level jobs are unverified, mostly Keka (its list cannot be proven complete).
- "Experience conflict": 682 of the 701 are unverified.
- Most "blocked" jobs fail for two known source reasons: Aster DM Healthcare descriptions and Manatal apply links.

## 6. By provider and by experience level

"Strict" = all 8 requirements met, with the new skill rule. "Core" = the Core gate. "Ready" = public-ready candidates (section 5). "Verified" = verified active. Previous values in brackets.

| Provider | Jobs | Strict | Core | Ready | Verified |
|---|---|---|---|---|---|
| Oracle | 8,527 (8,310) | 4,157 (3,237) | 5,683 (5,472) | 4,890 | 7,532 |
| SmartRecruiters | 4,732 | 3,262 (2,692) | 4,513 | 4,329 | 4,666 |
| Greenhouse | 3,890 | 1,123 (1,047) | 1,517 | 1,205 | 3,890 |
| Keka | 3,513 | 1,968 (1,456) | 3,260 | 2,489 | 0 |
| Lever | 1,922 | 1,159 (1,058) | 1,475 | 1,349 | 1,922 |
| Ashby | 919 | 172 (158) | 229 | 207 | 0 |
| Manatal | 505 | 0 | 0 | 0 | 505 |
| Recruitee | 415 | 228 (196) | 345 | 270 | 0 |
| Rippling | 134 | 73 (59) | 88 | 86 | 0 |
| Personio | 36 | 17 (16) | 31 | 18 | 0 |
| Teamtailor | 23 | 23 | 23 | 23 | 23 |
| Breezy | 5 | 0 | 0 | 0 | 0 |

The "Strict" column compares a new skill rule with an old one, so the increases for non-Oracle providers come from the wider rule, not new data. Only Oracle changed in the data.

| Level | Jobs | Strict | Core | Ready | Verified |
|---|---|---|---|---|---|
| Senior | 9,384 (9,291) | 5,184 (4,363) | 6,566 (6,475) | 6,390 | 7,698 |
| Junior | 6,027 (5,984) | 3,635 (2,820) | 5,045 (5,004) | 4,548 | 3,634 |
| Mid | 4,102 (4,055) | 2,696 (2,293) | 3,211 (3,166) | 3,035 | 2,938 |
| Unclear | 3,823 (3,799) | 0 | 1,382 (1,358) | 0 | 3,473 |
| Fresher | 932 (926) | 506 (334) | 716 (710) | 667 | 611 |
| Internship | 353 (349) | 161 (132) | 244 (240) | 226 | 184 |

Internship jobs lose the most to a missing apply link (82 of 353) and unclear eligibility (22).

## 7. The 18 jobs with two missed collections (not closed)

All 18 are Oracle jobs, first seen 2026-12-20, last seen in the first collection (12-20 or early 12-21). They were absent from two completed, list-complete collections of their company that counted for closing, at least 6 hours apart (an earlier run, then run 81 at 21:47). The six companies finished "ok / complete" in run 81. All 18 are still stored as open and none was closed. This audit already treats all 18 as unverified, but they are still inside some "ready" counts.

I looked each one up by id at Oracle, read-only, once: **15 are not found**, and **3 are still served but their stated end date has already passed** (Dell R270616, eClerx 85285 and 85516).

| Company | Job id | Title | Level | Eligibility | Place | End date | Live lookup | In which bucket |
|---|---|---|---|---|---|---|---|---|
| Coherent | 2013074 | Oracle SCM Techno-functional Consultant | senior | eligible | Hyderabad | none | not found | ready, senior |
| DP World | 28704 | Buyer - Buyer Support, Global Service Centre | unclear | eligible | Chennai | none | not found | review, level unclear |
| Dell | 303451 | Senior Analyst, Data Engineering | junior | eligible | Gurugram | 2026-12-21 | not found | review, end date passed |
| Dell | R270616 | Analyst, Financial Analysis | fresher | eligible | Bengaluru | 2026-12-21 | **still served** | review, end date passed |
| Emerson | 26015305 | Information Systems Engineer | senior | eligible | Pune | none | not found | ready, senior |
| Emerson | 26013938 | Head Operations | unclear | eligible | Pune | none | not found | review, level unclear |
| Emerson | 26006264 | Engineer Projects | junior | eligible | Pune | none | not found | ready, entry-level |
| Emerson | 26009398 | Systems Design Engineer 2 | junior | eligible | Pune | none | not found | ready, entry-level |
| Emerson | 26011885 | Senior TB- és Bérszámfejtési Specialista | senior | **ineligible** (Hungary) | Debrecen | none | not found | blocked, not India-eligible |
| Emerson | 26013521 | Software Sales Engineer | junior | **ineligible** (Hungary) | Debrecen | none | not found | blocked, not India-eligible |
| Emerson | 26013540 | Financial Analyst | mid | eligible | Pune, remote | none | not found | ready, entry-level |
| Vertiv | 20286716 | Supplier Quality Engineer | mid | eligible | Ambernath | none | not found | ready, entry-level |
| Vertiv | 20277838 | Purchasing Senior Analyst | mid | eligible | Ambernath | none | not found | ready, entry-level |
| Vertiv | 20291114 | Sr. Engineer Mechanical Engineering XII | senior | eligible | Pune | none | not found | ready, senior |
| Vertiv | 20285817 | Diploma Engineer Trainee - Mechanical | fresher | eligible | Ambernath | none | not found | ready, entry-level |
| eClerx | 85285 | Process Manager | senior | eligible | Mumbai | 2026-12-18 | **still served** | review, end date passed |
| eClerx | 86140 | Process Manager | senior | eligible | Pune | 2027-01-30 | not found | ready, senior |
| eClerx | 85516 | Senior Analyst | senior | eligible | Maharashtra | 2026-11-26 | **still served** | blocked, no description |

What this means for a closing-safety review:

- **10 of the 18 sit inside today's "ready" counts** (6 entry-level, 4 senior). They are the ones that matter, because a person could be sent to a posting that is gone. 8 more are already outside "ready".
- The closing rule did what it was meant to: two complete collections at least 6 hours apart, companies complete. The live lookups agree with it for all 18.
- The 3 "still served" jobs are not contradicting the rule: they are past their own end dates and no longer listed.
- One job (eClerx 86140) was removed before its stated end date (2027-01-30), so an end date alone never proves a posting is still open.
- Only one live lookup was done per job, about a day after the last collection. A posting could come back. The 114 jobs with one miss were not looked up.
- Suggested extra safeguards if closing is ever enabled: close only when the company's list is complete and the id lookup also returns nothing (or the end date has passed), cap closings per company per run, and keep a log that can be reversed.

I did not close, flag or change any of them.

## 8. Comparison with the first audit

| Measure | First audit (24,404) | This audit (24,621) | Change |
|---|---|---|---|
| Jobs | 24,404 | 24,621 | +217 (Oracle) |
| Eligible | 20,180 | 20,391 | +211 |
| Core gate | 16,953 | 17,164 | +211 |
| Core with known level | 15,595 | 15,782 | +187 |
| Core, intern to mid | 9,120 | 9,216 | +96 |
| All 8 met, strict, old skill rule | 9,942 | 10,562 | +620 |
| All 8 met, strict, new skill rule | not measured | 12,182 | +1,620 from the wider rule |
| All 8 met, only missing or invalid fail | 14,395 | 14,678 | +283 |
| Jobs with no skill at all | 4,306 | 4,182 | -124 |
| Jobs with listed skills | 6 | 1,590 | +1,584 |
| Verified active | 18,487 | 18,538 | +51 |
| Unverified | 5,917 | 6,083 | +166 |
| Application end date present / passed | 1,517 / 176 | 1,647 / 186 | +130 / +10 |
| Posted date available | 23,893 | 24,110 | +217 |
| Failing 2 or more of the 8 | 8,054 | 7,650 | -404 (some of this is the new skill rule) |

## 9. Caveats

- The first audit's skill rule was narrower than this one, which is why headline strict counts are not comparable without the like-for-like row above.
- "Public-ready" is a proposal, not a decision. It uses the Core gate and labels from the first audit's recommendation.
- Verified active still depends on the latest collection and on what each provider can prove. It is not a live check.
- Skill relevance is judged by the vocabulary, not by a person. The unrecognised-name split is my keyword guess.
- The 18-job lookup is one check per job.

## 10. What I did not do

No code, schema, data, eligibility, visibility, closing or collection change. No implementation started.

## Next

Waiting for approval before any implementation. Decisions still open: the three-layer gate (Core, entry-level feed, labels), whether to hide jobs past their end date, whether unclear-level jobs stay out of the entry-level feed, a vocabulary update for unrecognised listed skills, and the closing safeguards.
