# Audit evidence verification

Checked 19 December 2026. Audit: `Zobhira job data pipeline audit.pdf` (20 pages).

**Verdict: reliable enough to plan the data-collection and normalization fixes. Not reliable enough to set accuracy targets for location, experience or skills.**

**Independence:** Claude wrote the audit and also did this check. It is a self-review. **No label anywhere is human-verified.** Every existing label is AI-generated.

**Scope:** no code or database changes. New files are under `reports/audit/`. Live provider APIs were queried again, read-only.

## Supporting files

The request mentions 9 supporting files. The audit produced **5**: `providers.csv`, `companies.csv`, `field-availability.csv`, `skills-sample.csv`, `summary.json`. If 4 others exist, they were not checked.

Several audit figures had **no saved file** behind them. They were re-run and saved in `evidence/`.

## Findings

Classes: **V** verified by data or code, **S** sample-based, **U** unverified, **C** contradicted.

| # | Finding in the PDF | Class | Evidence and notes |
|---|---|---|---|
| 1 | 830 registered, 762 attempted, 725 fetched, 37 failed, 68 skipped | V | `companies.csv`, `providers.csv` sums match |
| 2 | 38,247 returned, 12,684 usable, 11,316 India, 4,610 target | V | `evidence/recount.json`. "Usable" is what the filter accepts, not proven eligibility |
| 3 | SmartRecruiters reads only 100 per company | V | `smartrecruiters.ts:44` asks 200, API returns 100. `evidence/live-totals.txt` |
| 4 | SmartRecruiters never reads 33,405 | V | 33,402 on re-run (live drift), 41 companies. `evidence/keka-salary-and-caps.json` |
| 5 | Oracle reads at most 600; 10,985 missed | V | `oracle.ts:17,63`. 10,993 on re-run, 12 companies; 1 company errored |
| 6 | 4,541 SmartRecruiters India postings exist, 1,192 captured | V | `evidence/smartrecruiters-india.txt`. 4,541 is the provider's own country filter |
| 7 | SmartRecruiters job description dropped | V | `smartrecruiters.ts:66-67` keeps two sections; `jobDescription` seen in `live-totals.txt` |
| 8 | Workday: 2 fetched, 22 rate limited, 68 skipped | V, one run | `recount.json`. The skip was the audit collector's own stop rule after repeated limits, not pipeline behaviour |
| 9 | Workday caps at 100 and searches "India" only | V | `workday.ts:17,62`. Missed volume was never measured |
| 10 | 271 remote jobs name a foreign place (false positives) | **C** (undercount) | Pattern missed "U.S." (50 jobs match). 135 remote jobs name a US state in the **title**. Sets overlap with the 271, so no new total is claimed |
| 11 | 860 remote jobs are bare "Remote" or unclear | **C** | Includes clear US roles, e.g. Legion Health `448:71cc299e-…` (state in title) |
| 12 | 47 Indian locations wrongly rejected | **C** (small) | 5 are US "Salem" places. 42 remain. `india-eligibility-sample.csv` |
| 13 | 94 more list India only as a secondary location | S | 92 on recount. Not reviewed job by job |
| 14 | 18 jobs require US work authorization | S | Phrase match; 12 examples in `summary.json` |
| 15 | 17 of 27 location test cases pass | V | `evidence/scenario-tests.txt`. The cases were written by Claude |
| 16 | Skills precision 86% | S | `skills-sample.csv` lists the 18 wrong terms. One AI labeller |
| 17 | Skills recall 26%, F1 40% | **U** | Only a **count** of missed skills was saved, not which skills. It cannot be checked |
| 18 | 80% of jobs have at least one skill; frequency figures | V | `summary.json`. Says nothing about correctness |
| 19 | Named wrong matches ("C", "Go", "REST API", "Agile") | S | Terms in `skills-sample.csv`; rule in `skillExtraction.ts` |
| 20 | Experience distribution (50% senior, 14% unclear) | V | `summary.json`. Pipeline output, not accuracy |
| 21 | Experience accuracy 84% (27 of 32) | **U** | Per-job verdicts were never saved. Do not use this number |
| 22 | 1,585 title and description contradictions | V as defined | Counts senior against fresher/junior only. Examples are mostly senior titles, not proven errors |
| 23 | Experience failures on "25 years in business", "18 years" | V | `scenario-tests.txt`; `experienceLevel.ts:29,51` |
| 24 | Raw fields unused: salary, education, country, skills | V | `summary.json` `rawKeys`; connectors. Salary filled: Ashby 2,860/5,366, Keka 1,305/3,555, Lever 1,124/4,146, Recruitee 251/1,663 |
| 25 | Minimum experience available from Keka and Personio | V with note | The 22% extracted is Keka only. Personio is 0% extracted (`field-availability.csv`) |
| 26 | 388 likely duplicates (3.1%) | **C** | The check could match location and text from two different jobs. Exact recount: 364 (2.9%) |
| 27 | 1,379 same title and location; 0 repeated IDs | V | `summary.json`. Not proof of duplication |
| 28 | Posting-age table; 99% have a date | V | `summary.json`. Whether dates reset on repost is unknown |
| 29 | IDs stable: 2,805 of 2,805 | S | 82 companies, 11 minutes. Says little about days or weeks |
| 30 | 70 of 95 apply links opened | S | 71 on re-run. `evidence/apply-links.txt`. SmartRecruiters and Rippling block the check |
| 31 | Rejected companies are never rechecked; health columns unused | V | `processCandidate.ts:68`; `evidence/registry-counts.txt` |
| 32 | Performance figures (380 s, 6,019 requests) | V, one run | `summary.json`; collector meta in `scratch/audit/data/` |
| 33 | Scale to 50,000 (7 h, 37 GB) | U | Straight-line arithmetic, not tested; excludes reading the missed pages |
| 34 | Improvement-option ratings (ESCO, LLM and so on) | U | General knowledge; the PDF says so |
| 35 | Tests: failures are intermittent | V | This run: API 19/19, database 2/2, pipeline 232/234 with 2 **different** database tests failing. Typecheck 0 errors |

## Contradictions between the PDF and its files

1. PDF: `skills-sample.csv` has "full descriptions". **17 of 99 are cut at 6,000 characters.**
2. Duplicates: 388 in PDF and `summary.json`; 364 on an exact recount.
3. Location: the 271, 860 and 47 figures (rows 10 to 12).
4. Provider table: Workday 92 companies, 2 fetched, 22 failed. The 68 skipped have no column.
5. "Fetch reliability 95%, confidence High" covers attempted companies only. Of all registered it is 87% (725 of 830).

## Are the job-level samples sufficient?

**Skills: no.** The 99-job sample has these problems:
- Only an 800-character excerpt was labelled, often company boilerplate.
- 60 of 99 are senior, though the product targets 0 to 5 years.
- 5 are US psychiatry roles from one company that should not be eligible.
- Sampling was by provider only, not by role or level.
- Missed skill names were not recorded.

**India eligibility: the audit had none.** No supporting file listed jobs for review.

## New samples for human review

All in `evidence/`. **Every human column is blank. No AI labels are included.** The pipeline's own output is shown where useful, so label before reading it.

| File | Rows | What to fill |
|---|---|---|
| `india-eligibility-sample.csv` | up to 25 in each of 8 categories | eligible yes, no or unclear |
| `experience-sample.csv` | 100 | correct level |
| `skills-sample-full-text.csv` | 100, full text (up to 32,000 characters) | skills present, wrong terms, missed terms |

The India sample is stratified, not proportional. To estimate overall accuracy, weight each category by `categoryCounts` in `recount.json`.

| Category | Jobs in run | Example sample ID |
|---|---|---|
| Remote, US state in title | 135 | `448:3d7b3314-…` (Legion Health) |
| Remote, written "U.S." | 50 | `319:2ca7fa94-…` (Clipboard) |
| Remote, bare | 356 | `497:4474439009` (Feanix) |
| Remote, other | 827 | `568:428505ba-…` (Metabase) |
| India-located | 11,316 | `1860:147223` (Ugaoo) |
| Rejected, Indian place | 42 | `1852:173626` (The Hans Foundation) |
| Rejected, US "Salem" type | 5 | `614:3cf1696f-…` (IDT) |
| Rejected, India secondary | 92 | `52:8223480` (Cloudflare) |

The four remote rows add to 1,368. These categories are pattern-based and are not verdicts.

## To investigate, in order

1. **Human-label the India sample.** It decides what users see.
2. **Fix collection first** (rows 3 to 7). The evidence is strong and needs no labels.
3. **Human-label skills and experience** before choosing any extraction method.
4. Measure what Workday and Oracle miss **for India**, not only in total.
5. Check ID stability and closed jobs over several days.
6. Run Workday slowly from the server.
7. Find the cause of the intermittent database tests.
8. Keep `reports/audit/` out of git; it is not ignored.

## Final assessment

| Area | Good enough to plan? |
|---|---|
| Pagination, dropped description, unused fields, registry health | **Yes** |
| Location rules: that they are wrong | **Yes** |
| Location rules: how often they are wrong | No, needs human labels |
| Skills: that coverage is thin | Probably; direction only |
| Skills: precision, recall or a target | No |
| Experience accuracy | No |
| Scale plan for 50,000 | Rough direction only |
