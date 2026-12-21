# Job Quality Gate audit (read-only)

Date: 2026-12-22
Main at the time: `bc3467a`
Data: all 24,404 stored jobs in the Neon development database (all open, none closed, none ever closed because closing is not switched on).

Nothing was changed. Only read queries ran: no code, schema, job rows, review rows, public visibility, closing or collection. The scripts are in my scratch folder and are not committed.

## The short answer

- **All 8 requirements met, strictly: 9,942 jobs (40.7%).** "Strictly" means a thin or doubtful value counts as a fail.
- **All 8 met, counting only missing or invalid as fails: 14,395 (59.0%).**
- **Strictly, and also verified active: 7,439.**
- **Recommended practical gate ("Core"): 16,953 jobs (69.5%).** It needs title, company, India-eligible, Indian or India-eligible-remote location, job-specific apply link and a description that exists. Of these, 12,123 are verified active, and 9,120 are internship, fresher, junior or mid level.
- Two of the proposed requirements would throw away useful jobs if they were hard rules: **skills** (4,742 jobs fail only that) and **experience** (1,241 fail only that). I recommend labels for them, not rejection.

## 1. How each requirement was tested

"Missing" means the data is not there. "Invalid" means the data is there and wrong. "Weak" means present but doubtful.

| # | Requirement | Pass | Missing | Invalid | Weak |
|---|---|---|---|---|---|
| 1 | Title valid | 24,399 | 0 | 0 | 5 |
| 2 | Company valid (named, enabled) | 24,404 | 0 | 0 | 0 |
| 3 | India eligibility = Eligible | 20,180 | 4,185 (unclear) | 39 (foreign) | 0 |
| 4 | Location Indian, or remote open to India | 20,072 | 4,185 | 39 | 108 |
| 5 | Description is meaningful | 21,483 | 2,731 | 0 | 190 |
| 6 | At least one skill | 14,827 | 4,306 (no skill at all) | 0 | 5,271 (soft skills only) |
| 7 | Experience level reliable | 19,874 | 3,799 (level unclear) | 0 | 731 (conflict) |
| 8 | Apply link valid and job-specific | 23,899 | 505 (no link) | 0 | 0 |

What the words mean here:

- **1 Title.** No title is empty, a placeholder or without letters. My first rule wrongly flagged 8 titles written in Korean or in styled Unicode letters; I corrected it. The 5 weak ones are 4 titles over 150 characters (for example long university and WNS postings) and one 2-letter title ("BM").
- **2 Company.** Every job has a named, enabled company.
- **3 and 4.** These use the same evidence, so they fail together. Of the 4,185 unclear jobs the reasons are: US remote with India not confirmed 2,854, conflicting signals 801, remote with no evidence 297, place unknown 217, work-authorisation conflict 16. The 39 invalid ones are foreign on-site (38) or foreign-restricted (1). So almost nothing is genuinely wrong, it is mostly "cannot tell". The 108 weak location jobs are eligible, but 39 have only a country field and no location text, and 69 were placed from the description text only.
- **5 Description.** Missing means the source gave no description. Weak means a teaser only (28) or under 300 characters (162). **Aster DM Healthcare alone has 2,410 of the 2,731 missing descriptions (88%)**, because Oracle returns no text for those jobs. The rest are spread thin (eClerx 82, Vertiv 37, PhonePe 25, EXL 24).
- **6 Skills.** "Relevant" was read as at least one technical skill or at least one employer-listed skill. Soft skills only ("Communication", "Negotiation") is counted weak. Of 4,306 with no skill, 3,193 are Oracle, mostly the jobs with no description.
- **7 Experience.** Level comes from stated years first, and from title or wording only when no years are stated. Of the 19,874 passing: 16,173 have stated years or a hint, and 3,701 have a level from title or wording only (for example "Intern", "Senior", "Fresher"). I counted both as reliable. 731 are weak because the ATS field and the description disagree. 3,799 have an unclear level.
- **8 Apply link.** All 505 missing links are Manatal (Cloud Counselage 493 and others), which stay empty by decision. No link is malformed or generic. 110 links are plain `http` rather than `https`; they are valid but worth knowing.

### Not counted as requirements

- **9 Posted date.** Available on 23,893 (97.9%). Missing on 511: Manatal 505, Keka 6. None is invalid. Posted date is not used for rejection.
- **10 Job status.** Definition I used: *verified active* = open, the company's latest collection finished OK with the job list verified complete, and the job was seen in it. *Unverified* = open but any of those fails. *Closed* = has a closed time.
  - Verified active **18,487** (75.8%), unverified **5,917**, closed **0**. Stored "open" is everything, so it proves nothing.
  - Why unverified: the list cannot be proven complete 5,022 (Keka 3,513, Ashby 919, Recruitee 415, Rippling 134, Personio 36, Breezy 5); the company's latest collection was incomplete 877 (Oracle 811, SmartRecruiters 66); not seen in the latest collection 18 (Oracle).
  - So "unverified" mostly means *the provider gives no way to prove completeness*, not that the job is gone.
  - The latest collection was 2026-12-21, so even "verified" is about one day old.
- **11 Apply deadline.** There is no deadline column. Reading the stored raw responses: only **1,517 jobs (6.2%)** carry a structured end date: Oracle 1,342 (`ExternalPostedEndDate`) and SmartRecruiters 175 (`unpublishOn`). The Greenhouse and Recruitee deadline fields exist but are empty on every job. **176 of the 1,517 have an end date already passed** (Oracle 170, SmartRecruiters 6), yet all are still stored as open, and 138 of them are counted verified active. Whether Oracle's end date is a hard deadline is not confirmed.

## 2. Failures by number of requirements (strict, requirements 1 to 8)

| Requirements failed | Jobs |
|---|---|
| 0 | 9,942 |
| 1 | 6,408 |
| 2 | 4,751 |
| 3 | 3,033 |
| 4 | 265 |
| 5 | 5 |

So **8,054 jobs fail two or more.** The most common combinations:

| Combination | Jobs |
|---|---|
| Eligibility + location (the same evidence) | 2,454 |
| Description + skills + experience (no description means no skills and no experience text) | 1,513 |
| Description + skills | 1,354 |
| Eligibility + location + skills | 798 |
| Skills + experience | 756 |
| Eligibility + location + experience | 702 |

## 3. Which requirement alone excludes jobs (jobs that pass everything else)

| Requirement | Fail only this | Of them, intern/fresher/junior/mid level |
|---|---|---|
| Skills (technical or listed) | 4,742 | 2,811 |
| Experience | 1,241 | 372 |
| Apply link | 351 | 300 |
| Location | 50 | 40 |
| Description | 22 | 14 |
| Title | 2 | 1 |
| Company, eligibility | 0 | 0 |

## 4. By provider (all 24,404 jobs)

"Strict" = all 8 met strictly. "Core" = the recommended gate. "Verified" = verified active.

| Provider | Jobs | Strict | Core | Verified |
|---|---|---|---|---|
| Oracle | 8,310 | 3,237 | 5,472 | 7,481 |
| SmartRecruiters | 4,732 | 2,692 | 4,513 | 4,666 |
| Greenhouse | 3,890 | 1,047 | 1,517 | 3,890 |
| Keka | 3,513 | 1,456 | 3,260 | 0 |
| Lever | 1,922 | 1,058 | 1,475 | 1,922 |
| Ashby | 919 | 158 | 229 | 0 |
| Manatal | 505 | 0 | 0 | 505 |
| Recruitee | 415 | 196 | 345 | 0 |
| Rippling | 134 | 59 | 88 | 0 |
| Personio | 36 | 16 | 31 | 0 |
| Teamtailor | 23 | 23 | 23 | 23 |
| Breezy | 5 | 0 | 0 | 0 |

Providers to look at: Manatal passes nothing (no apply link by decision). Greenhouse and Ashby pass few because most of their jobs are outside India or unclear (Agency 817 jobs, Databricks 169). Keka has no verified jobs only because its list cannot be proven complete.

## 5. By experience level (all jobs)

| Level | Jobs | Strict | Core | Verified |
|---|---|---|---|---|
| Senior | 9,291 | 4,363 | 6,475 | 7,671 |
| Junior | 5,984 | 2,820 | 5,004 | 3,624 |
| Mid | 4,055 | 2,293 | 3,166 | 2,922 |
| Unclear | 3,799 | 0 | 1,358 | 3,471 |
| Fresher | 926 | 334 | 710 | 609 |
| Internship | 349 | 132 | 240 | 190 |

Levels the strict gate cannot pass: Unclear (by definition). The product's own focus levels (internship, fresher, junior, mid) hold 9,120 Core jobs, of which 5,691 are verified active.

## 6. By company (the 25 largest)

| Company (provider) | Jobs | Strict | Core | Verified |
|---|---|---|---|---|
| Aster DM Healthcare (Oracle) | 2,430 | 3 | 10 | 2,430 |
| EXL (Oracle) | 1,926 | 1,096 | 1,687 | 1,926 |
| Agency (Greenhouse) | 817 | 7 | 22 | 817 |
| Accor (SmartRecruiters) | 806 | 207 | 754 | 806 |
| Bosch (SmartRecruiters) | 659 | 488 | 643 | 659 |
| Cloud Counselage (Manatal) | 493 | 0 | 0 | 493 |
| Oracle (Oracle) | 482 | 345 | 445 | 0 |
| KPMG India (Oracle) | 470 | 232 | 384 | 470 |
| AECOM (SmartRecruiters) | 441 | 210 | 416 | 441 |
| Emerson (Oracle) | 369 | 188 | 274 | 362 |
| eClerx (Oracle) | 358 | 128 | 193 | 355 |
| Eurofins (SmartRecruiters) | 347 | 260 | 323 | 347 |
| Finnable (Keka) | 304 | 74 | 281 | 0 |
| JPMorganChase (Oracle) | 260 | 173 | 217 | 0 |
| Honeywell (Oracle) | 252 | 170 | 225 | 252 |
| Nagarro (SmartRecruiters) | 251 | 32 | 183 | 251 |
| NewSpace (Keka) | 245 | 86 | 211 | 0 |
| Vertiv (Oracle) | 239 | 118 | 170 | 235 |
| NMIMS (Oracle) | 231 | 84 | 214 | 231 |
| Zensar Technologies (Oracle) | 208 | 144 | 159 | 208 |
| PhonePe Limited (SmartRecruiters) | 188 | 93 | 155 | 188 |
| Paytm (Lever) | 184 | 86 | 161 | 184 |
| SolarSquare (Keka) | 181 | 70 | 162 | 0 |
| Welo Global / Welocalize (Lever) | 177 | 8 | 12 | 177 |
| Databricks (Greenhouse) | 169 | 45 | 45 | 169 |

Note: in this table "Core" is the Core gate plus a known experience level (15,595 jobs in total), so it is slightly stricter than the 16,953 headline. The Core-only figure per company is not broken out here.

Eligible jobs that fail Core, by company: Aster DM Healthcare 2,420, Cloud Counselage 489, Agency 224, EXL 170, eClerx 163, KPMG India 86, Vertiv 53, Accor 52. **Two companies (Aster DM Healthcare and Cloud Counselage) cause 2,909 of the 3,227 eligible Core failures**, for two known reasons: no description from Oracle, and no apply link from Manatal.

## 7. Requirements that would unnecessarily exclude useful jobs

1. **Skills as a hard gate.** It alone removes 4,742 otherwise-complete jobs (2,811 at internship to mid level). Many are roles where skill vocabulary is thin (HR, sales, operations, healthcare) or where the description is short. Skills are better as a label and a search aid.
2. **Experience as a hard gate.** It alone removes 1,241 jobs. 1,358 jobs pass everything in Core but have no stated level. They may be useful, but they should not appear in an entry-level feed, so exclude them from that feed, not from storage.
3. **Verified active as a hard gate.** It would drop 4,830 Core jobs; 3,953 of those are from Keka, Ashby, Recruitee, Rippling and Personio, whose lists cannot be proven complete. That says nothing about the jobs. Use it as a label.
4. **"Meaningful description" with a 300-character floor.** Only 22 jobs fail this alone, so it is cheap. The costly part is the 2,731 with no description at all, which is a source problem.
5. **Weak experience conflicts (731).** 612 are at focus levels (junior 445, mid 125, fresher 39, internship 3). They are better sent to human review than rejected.

I did not treat repeated description text as a failure: 3,874 jobs (3,635 eligible) share identical text with 4 or more other jobs of the same company, mostly Oracle (2,831). That is usually one role posted for many cities, but it was not checked job by job.

## 8. Recommended practical Quality Gate

Three layers, so no hard rule throws away data we may want, and the entry-level feed stays clean.

**Layer 1: Core gate (a job may be shown at all).** All of:

1. Title present with letters in any script.
2. Company named and enabled.
3. India eligibility is Eligible. (A reviewed Eligible does not count until the override policy is approved.)
4. Location is an Indian place, or remote explicitly open to India.
5. Apply link present, valid, and job-specific.
6. Description present from the source (a teaser or a short text is allowed but labelled).

Result today: **16,953 jobs (69.5%)**; 1,358 of them have no stated level.

**Layer 2: Entry-level feed (what the product's main audience sees).** Core, plus level is internship, fresher, junior or mid. Today: **9,120 jobs**; 5,691 of them verified active. Jobs with a conflict between the ATS field and the description (up to 612 of these) are shown with a label until reviewed.

**Layer 3: Labels, never gates.**

- Skills: none, soft only, technical or employer-listed.
- Description: full, short, teaser only.
- Status: verified active, unverified, closed, with the reason.
- Posted date: available or missing.
- Deadline: none, future, passed. Hide a job whose structured end date has passed only after we confirm what Oracle's end date means. That affects 176 jobs.

Do not add any rule for the Manatal jobs or the Aster description gap; they will fail Core for their known source reasons and rejoin when their source data improves.

## 9. Caveats

- **Verified active** depends on the latest collection (2026-12-21) and on what each provider can prove about its list. It is not a live check of the posting.
- **Experience reliability** reflects how the level was derived. Title-derived levels such as "Intern" or "Senior" are reasonable but not confirmed by the posting text.
- **Skills** reflect the skill vocabulary, not a human judgement of relevance. Employer-listed skills exist on only 6 jobs until the Oracle collection is rerun, so Oracle skill counts will improve after that.
- **Deadline** counts come from raw fields that I found by name. Other providers may carry dates inside the description text, which I did not read.
- I did not use any human review decisions (there are none).

## 10. What I did not do

No code, schema, data, visibility, closing, reclassification or collection change. No implementation was started.

## Next

Waiting for approval before any implementation. Decisions needed from you: whether to adopt the three layers, whether to hide jobs whose end date has passed, and whether unclear-level jobs stay out of the entry-level feed.
