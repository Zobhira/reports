# Job Quality Gate, stage 1: pure functions, tests and read-only dry run

Date: 2026-12-22
Code: branch `feat/quality-gate-stage1`, commit `9f8cc17`. **Approved by the owner for Stage 1 only, pushed and merged into main as `d3ce9b494a43bfae645afd91e3ace6613da6f1cd` (local = remote).** See section 9.
Scope kept: no migration, no database row written, no public visibility change, no closing, no UI, no collection.

## 1. What was built

| Piece | File (packages/ats/src) | Purpose |
|---|---|---|
| Quality Gate | `quality/gate.ts` | `classifyJobQuality(input, {today})`: pure and deterministic. Returns status, reason codes, labels, freshness and a skill summary. |
| Search readiness | `quality/readiness.ts` | `searchReadiness(quality, {experienceLevel, experienceConflict})`: a separate pure function. Returns general search, confirmed level feed, entry-level, skill search, and the reason for each "no". |
| Types and codes | `quality/types.ts` | Reason codes (each with a fixed severity), label codes, input and result shapes, `RULES_VERSION = 1`. |
| Description checks | `quality/descriptionChecks.ts` | Visible-text length (tags removed, entities decoded) and the meaningful-content test. |
| Tests | `quality/gate.test.ts`, `quality/readiness.test.ts` | 49 new tests. |
| Dry run | `cli/qualityDryRun.ts` (`npm run quality:dryrun -w @zobhira/ats`) | SELECT queries only, no write mode. Prints the counts. `--out` saves per-job results to a file for comparison. |

Two small exports were added to existing files so the gate reuses existing logic instead of copying it: `visibleText` in `normalize/quality.ts` and `skillKindOfId` in `discovery/skillExtraction.ts` (looks a skill's kind up by its permanent id). Neither changes behaviour.

The gate cannot change anything: it takes plain values in and returns a new object. Human review decisions are not an input to either function, so they cannot change a status or a feed (tested).

## 2. Your decisions, as implemented

| Decision | Implementation |
|---|---|
| Once-missed: warning label only | label `MISSED_LAST_COLLECTION`; never changes status, with or without evidence (tested) |
| Twice-missed: Needs review only with reliable complete-collection evidence | reason `CLOSING_CANDIDATE` (review) only when the latest collection is `ok`, complete, has count evidence, and has no failed details, no failed pages, no truncation and no blockers. Otherwise only the label `MISSED_TWICE_UNCONFIRMED`. Each of the seven conditions is tested on its own. |
| Teaser-only: Missing source data | `DESCRIPTION_TEASER_ONLY` (missing) |
| Under 300 characters: Needs review, with meaningful-content checks | `DESCRIPTION_SHORT` (review) at under 300 characters of visible text (299 reviews, 300 passes: tested), plus `DESCRIPTION_NOT_MEANINGFUL` (review) |
| Weak or unverified India location: Needs review | `LOCATION_FROM_DESCRIPTION_ONLY`, `LOCATION_TEXT_MISSING`, and `LOCATION_UNVERIFIED` (any eligible code the gate does not recognise; fires for none of today's jobs) |
| Skills and languages optional and separately identifiable | skills never change status; three states (recognized, unrecognized only, missing); languages counted apart, with labels `SKILLS_SOFT_ONLY`, `SKILLS_LANGUAGE_ONLY`, `SKILLS_HAS_UNRECOGNIZED_LISTED`; readiness has `skillSearch` (languages not counted) and `skillSearchIncludingLanguages` |
| Human review does not override readiness | not an input anywhere (tested) |
| Experience conflicts stay in general search, not in confirmed feeds | label `EXPERIENCE_CONFLICT`; readiness gives `notInFeed: experience_conflict` |
| Repeated descriptions: warning only | label `DESCRIPTION_REPEATED` at 5 or more jobs of one company |
| Earlier decisions | Excluded state, Missing before Review, unclear experience out of feeds only, end date passed is a label (date-only India date), unverified status is a label |

Status order: Closed, then Excluded, then Missing source data, then Needs review, then Public-ready.

"Meaningful content" (new, applied only to descriptions that are not already missing or teaser-only):
- a placeholder phrase ("please visit the careers page", "to be updated", "TBD", and similar), or
- fewer than half the characters are letters, or
- for text already 300 characters or longer: fewer than 15 words (not applied to texts in scripts written without spaces, such as Japanese), or
- the opening 300 words are mostly the same few words repeated (under 15% distinct).

For a text already under 300 characters the word count is skipped, because short text has few words by definition and the length rule already reports it.

## 3. Final counts: dry run over all 24,621 stored Neon jobs

Read-only. India date used: 2026-12-22.

| Quality status | Jobs | Share | Verified active | Unverified |
|---|---|---|---|---|
| Public-ready | **16,790** | 68.2% | 11,959 | 4,831 |
| Needs review | **4,522** | 18.4% | 3,369 | 1,153 |
| Missing source data | **3,270** | 13.3% | 3,174 | 96 |
| Excluded: not India-eligible | **39** | 0.2% | 36 | 3 |
| Total | 24,621 | | 18,538 | 6,083 |

| Search readiness | Jobs |
|---|---|
| General search | **16,790** |
| Confirmed level feeds (total) | **14,779** |
| Entry-level (internship 226, fresher 642, junior 4,512, mid 3,049) | **8,429** (5,611 verified active) |
| Senior | 6,350 |
| In general search but in no confirmed feed | 2,011 (1,328 unclear level, 683 conflicting evidence) |
| Skill search (a recognized technical, professional or certification skill; languages not counted) | **13,368** (79.6% of general search) |
| Entry-level and in skill search | 6,723 (79.8% of entry-level) |
| Skill search if languages were counted | 13,723 |
| Jobs whose only non-soft skills are languages | 355 |

Skill state among Public-ready jobs: recognized 15,663; unrecognized names only 16; missing 1,111. Among all jobs: 20,420 / 19 / 4,182. Public-ready jobs that list at least one unrecognized name: 1,418.

Needs review (4,522) by cause:

| Cause | Jobs |
|---|---|
| Eligibility unclear alone | 4,160 |
| Description under 300 characters alone | 228 |
| Location from description only alone | 66 |
| Location text missing alone | 34 |
| Twice-missed with reliable evidence alone | 14 |
| Description not meaningful alone | 2 |
| More than one cause | 18 |

Reason code totals (a job can carry several): `ELIGIBILITY_UNCLEAR` 4,191; `DESCRIPTION_MISSING` 2,731; `APPLY_URL_MISSING` 505; `DESCRIPTION_SHORT` 246; `LOCATION_FROM_DESCRIPTION_ONLY` 69; `LOCATION_TEXT_MISSING` 39; `NOT_INDIA_ELIGIBLE` 39; `DESCRIPTION_TEASER_ONLY` 34; `CLOSING_CANDIDATE` 18; `DESCRIPTION_NOT_MEANINGFUL` 2. Every other reason code fires for zero jobs today.

Label totals: `END_DATE_UNKNOWN` 22,974; `FRESHNESS_UNPROVABLE` 5,022; `EXPERIENCE_LEVEL_UNCLEAR` 3,823; `LEVEL_FROM_TITLE_ONLY` 3,741; `SKILLS_SOFT_ONLY` 2,498; `SKILLS_HAS_UNRECOGNIZED_LISTED` 1,515; `DESCRIPTION_REPEATED` 1,321; `FRESHNESS_COMPANY_INCOMPLETE` 929; `EXPERIENCE_CONFLICT` 731; `POSTED_DATE_MISSING` 511; `SKILLS_LANGUAGE_ONLY` 404; `END_DATE_PASSED` 139; `MISSED_LAST_COLLECTION` 114; `APPLY_URL_NOT_HTTPS` 110; `TITLE_LONG` 4. `MISSED_TWICE_UNCONFIRMED` fires for none: all 18 twice-missed jobs have reliable evidence.

By provider:

| Provider | Jobs | Ready | Review | Missing | Excluded | Entry-level feed | Skill search |
|---|---|---|---|---|---|---|---|
| Oracle | 8,527 | 5,521 | 348 | 2,619 | 39 | 2,404 | 4,586 |
| SmartRecruiters | 4,732 | 4,481 | 198 | 53 | 0 | 2,346 | 3,223 |
| Greenhouse | 3,890 | 1,517 | 2,373 | 0 | 0 | 515 | 1,315 |
| Keka | 3,513 | 3,125 | 303 | 85 | 0 | 2,077 | 2,436 |
| Lever | 1,922 | 1,430 | 489 | 3 | 0 | 721 | 1,237 |
| Ashby | 919 | 229 | 690 | 0 | 0 | 113 | 180 |
| Manatal | 505 | 0 | 0 | 505 | 0 | 0 | 0 |
| Recruitee | 415 | 345 | 70 | 0 | 0 | 190 | 266 |
| Rippling | 134 | 88 | 46 | 0 | 0 | 37 | 74 |
| Personio | 36 | 31 | 5 | 0 | 0 | 13 | 28 |
| Teamtailor | 23 | 23 | 0 | 0 | 0 | 13 | 23 |
| Breezy | 5 | 0 | 0 | 5 | 0 | 0 | 0 |

By experience level:

| Level | Jobs | Ready | Review | Missing | Excluded | In its feed | Skill search |
|---|---|---|---|---|---|---|---|
| Senior | 9,384 | 6,464 | 1,811 | 1,091 | 18 | 6,350 | 5,229 |
| Junior | 6,027 | 4,925 | 784 | 315 | 3 | 4,512 | 3,796 |
| Mid | 4,102 | 3,170 | 819 | 111 | 2 | 3,049 | 2,742 |
| Fresher | 932 | 674 | 126 | 131 | 1 | 642 | 480 |
| Internship | 353 | 229 | 36 | 88 | 0 | 226 | 159 |
| Unclear | 3,823 | 1,328 | 946 | 1,534 | 15 | 0 | 962 |

## 4. Differences from the v2 baseline

The v2 specification gave Public-ready 16,695, Needs review 4,617, Missing 3,270, Excluded 39. This run gives **16,790 / 4,522 / 3,270 / 39**. The 95-job shift is fully accounted for:

| Step | Ready | Review | Cause |
|---|---|---|---|
| v2 baseline | 16,695 | 4,617 | v2 sent once-missed jobs to review when evidence was reliable |
| Once-missed is now a warning only | +105 | -105 | your decision; 114 jobs carry the label; 105 of them had no other review cause, the other 9 keep the status their other reasons give |
| 8 more "short" | -8 | +8 | the baseline measured length with a simple tag-stripping query; the gate measures visible text (entities decoded, spacing collapsed). All 8 are 266 to 299 characters. |
| 2 "not meaningful" | -2 | +2 | new check; see below |
| **Stage 1 result** | **16,790** | **4,522** | |

Missing source data (3,270) and Excluded (39) are unchanged. Other counts moved only by the same jobs: entry-level feed 8,382 to 8,429 (+47), confirmed feeds 14,696 to 14,779, skill search 13,287 to 13,368 (+81), jobs in general search but in no feed 1,999 to 2,011.

How I checked it: I re-ran the v2 baseline calculation with once-missed set to "label" and compared it with the new function **job by job**. Of 24,621 jobs, 24,572 have identical status, reason codes, feed and skill-search result. The other 49: 39 are the Excluded jobs, which now carry an explicit `NOT_INDIA_ELIGIBLE` code (the baseline had none); 8 are the "short" jobs; 2 are the "not meaningful" jobs. No job changed in any other way.

The 2 "not meaningful" jobs: one is the words "python java c" repeated 100 times; the other is "Test job description" repeated. Both would have been Public-ready under the baseline.

## 5. A flaw I found in my own check, and fixed

My first meaningful-content test compared distinct words against the whole text. The first dry run flagged **112 jobs**, and inspection showed they were genuine long postings (up to 68,000 characters): long real text naturally reuses words. I did not publish those numbers. The test now judges only the opening 300 words and the threshold is 15% distinct. I chose it from the data: the two true filler texts scored 0.01 and 0.08, the eight most repetitive genuine postings scored 0.22 to 0.24, and across the 21,641 descriptions of 300 characters or more the 1st percentile is 0.40 and the median 0.61. The gap is wide, but it rests on only two real filler examples, so the threshold is still a judgement for you (see section 7). Regression tests cover both sides.

## 6. Verification

| Check | Result |
|---|---|
| ATS tests | 545 pass (496 existing + 49 new) |
| API tests | 46 pass |
| Database tests | 2 pass |
| Typecheck (all workspaces) | pass |
| Dry run | read-only: the command contains no create, update, upsert or delete call; it prints counts only |
| Database | no migration, no row written, no job changed or closed |

Tests cover: every reason code; every precedence step (Excluded over Missing over Review over Ready; Closed over everything); both sides of the 300-character boundary (299 and 300, with markup that must not count); entity decoding; teaser-only; once-missed with and without evidence; twice-missed with each of the seven evidence failures; end date yesterday, today and tomorrow; a skill counted once when found twice; unrecognized-only, soft-only and language-only jobs; conflicts and unclear levels in readiness; and that human review and readiness cannot change a result.

Not unit tested: the dry-run command itself (it is a reporting wrapper; its output was checked against the baseline job by job).

## 7. For your decision before stage 2

1. **Meaningful-content rules.** Are these four rules acceptable, and the 15% repetition threshold? They affect only 2 jobs today, so the risk is low either way.
2. **The 8 jobs measured as short.** Visible-text measurement is more accurate than the baseline, and I used it. Say if you would rather match the old measurement.
3. **Stage 2** (migration for a `job_quality` table, backfill command, recompute after collection) needs its own approval. Open items from the v2 specification still unanswered by this request: A10 detail (languages are kept out of the default skill-search count and separately identifiable, as implemented), A11, A13, A14, A15.

## 8. Not done

No push, no merge, no migration, no database write, no UI, no scheduling, no closing, no collection. The comparison scripts are scratch files on this machine and not part of the commit.

## 9. Approval and merge

Owner decisions on this stage: visible-text description length is kept; the 15% meaningful-content threshold is kept; **the meaningful-content check is provisional**. It is not to be used to delete jobs or for any automatic closing, and nothing in the code does either (the gate only reports a reason; no function in this stage writes to the database). Stage 2, a `job_quality` table, public visibility changes and other features were not started.

Checks on branch `feat/quality-gate-stage1` (`9f8cc17`) before merging, rerun: ATS 545 pass, API 46 pass, database 2 pass, typecheck exit 0. The branch was one commit on top of main `bc3467a`, so it merged without conflict. Merge commit `d3ce9b4` (no fast-forward, like earlier merges). The merged tree hash `ba16bb6` equals the tested branch tree, so the results above apply to main. Pushed main and the branch; `git ls-remote` main equals local main: `d3ce9b494a43bfae645afd91e3ace6613da6f1cd`.
