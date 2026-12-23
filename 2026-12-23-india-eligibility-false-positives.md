# Step 2: foreign jobs wrongly judged India-eligible

Date: 2026-12-23
Branch `fix/india-eligibility-false-positives`, commit `f49ffab`. **MERGED to main `d279d5b3551e5e51cbcbb4a73c2215a0965c2a2e` on 2026-12-23 after owner approval, and the 16 stored verdicts were re-judged on Neon development (section 9).**
No freshness work, no eligibility-unrelated change, no Quality Gate or review change.

## 1. Root cause of each of the 15 (plus one more)

The "Kota" idea was right for 7 of them only. There are three separate causes. Each was proved by running the classifier on the stored fields and reading which rule fired.

| Jobs | Place | Cause |
|---|---|---|
| 7 (SmartRecruiters) | Bandung, Indonesia ("KOTA BANDUNG, id") | "Kota" is an Indian city (Rajasthan), but in Indonesian and Malay it is the word for "city". The keyword matched the word. |
| 1 (SmartRecruiters) | Istanbul, Turkey ("Kağıthane") | The word-boundary test in JavaScript (`\b`) knows only ASCII letters, so it saw "thane" (an Indian city) inside "Kağıthane", because ğ and ı are not word characters to it. Not a Kota problem. |
| 6 (SmartRecruiters) | UK offices, hybrid (Glasgow, Bristol, Leeds, Birmingham, London, Manchester) | The location is correctly foreign, but the title ends "Europe & India" (a region the role covers). The rule "India named in the title" ran before the location was judged. |
| 1 (Oracle) | Singapore office | Same: the title says "SEA & India CAO Office". |
| 1 (Greenhouse), **new** | Singapore (Hybrid) | Same: "Senior Partner Sales Manager - India and Southeast Asia". My earlier audit missed it because Greenhouse has no country field, so the country-based guard in the filter could not see it. |

So the real total is **16**, not 15. All 16 were Public-ready.

## 2. Additional errors found in the matcher

By reading the keyword list for names with a real foreign twin: "Surat" (Surat Thani, Thailand), "Patna" (Scotland), "Hisar" (a Turkish place name) and "Kota" as a general word. These are now handled the same way (see below). No other live false positive exists today: the data check found no other India verdict whose own country or place is foreign, apart from the 16.

False negatives: none found. The only jobs stating India as a country that are not eligible are the 16 intentional "India but needs another country's work permit" cases. No non-eligible job names India or a large Indian city in its location or title without an India country. A few jobs stay unclear because their place cannot be read: 160 Keka jobs with an empty location, and two Keka jobs written only as "MP" (possibly Madhya Pradesh). Not changed.

One rule I left alone and want you to know about: when a source states India as the only country for a job whose city is plainly abroad (for example London), the verdict is "India" (`IN_COUNTRY`, the source's word is believed). Only 49 jobs carry this code today, and none of the checks found a foreign one among them, so I did not change it.

## 3. The change (one file of rules, one of names, tests)

`discovery/indiaRelevance.ts`:
- Names that are also a foreign place or word ("kota", "surat", "patna", "hisar") are marked ambiguous. They count only when the job's own data does not point abroad. "Kota" also counts only when no other name follows it ("Kota", "Kota, Rajasthan" yes; "Kota Bandung", "Kota Kinabalu" no).
- City names must stand alone by Unicode rules, not ASCII `\b`. "Thane" still matches; "Kağıthane" does not.

`discovery/eligibility.ts`:
- "Points abroad" means: a stated country that is not India, a foreign country code such as ", gb", or a foreign place in the text. It is used for the ambiguous names, for the location, and for alternate locations.
- The title can still make a job India, but not when the job is non-remote and in a concrete foreign office (a foreign place, or only foreign countries stated). Remote jobs titled India stay eligible.

Not hard-coded: no job id, no company, no provider name in the rules.

## 4. Tests

New file `eligibility.foreign.test.ts`: 13 tests covering Bandung and the Kota ambiguity, Kota in Rajasthan, Kağıthane, other namesakes, UK offices, Singapore, a foreign office with no country, remote India-titled jobs, Indian cities in every spelling, lower and upper case codes, missing countries, multiple locations, global remote versus remote open to India, and conflicting evidence. One existing test (a Singapore hybrid job titled India that needs Singapore work authorisation) still ends ineligible but with the code `FOREIGN_ONSITE` instead of `WORK_AUTHORIZATION`; I updated its assertion and said why in the test.

| Check | Result |
|---|---|
| ATS tests | **593 pass**, 0 fail (580 before; 13 new) |
| API tests | 73 pass |
| Database tests | 2 pass |
| Typecheck, all workspaces | pass |
| Admin production build | pass |

## 5. Impact on Neon (read-only; descriptions read only for the 16 changed jobs)

I ran the old classifier (copied from main) and the new one over all 20,896 jobs whose verdict could depend on the changed matcher (every India-located verdict plus the work-permit conflicts).

| Measure | Before | After correction |
|---|---|---|
| Jobs whose verdict changes | | **16** (all: eligible, India location -> ineligible, outside India and not remote) |
| By provider | | SmartRecruiters 14, Oracle 1, Greenhouse 1 |
| Eligible jobs (India-open) | 20,391 | 20,375 |
| Public-ready | 16,790 | 16,774 (the 16 become Excluded) |
| Excluded (Quality Gate) | 39 | 55 |
| Needs review, Missing source data | 4,522 and 3,270 | unchanged |
| Public-ready India jobs through the Admin India filter | 16,775 | 16,774 |
| Foreign-only false positives | 16 (the filter hid 15) | 0 |

The stored verdict equals the old classifier's verdict on all 16 (so nothing else drifted), and no other job changes: 20,880 of 20,896 compared jobs are identical. The previous 20,376 count is a historical figure; the new number follows from the rules.

## 6. Is public search India-only or global?

Not decided by this change. This change only fixes "is this job India-eligible", the verdict that feeds the India filter and the Quality Gate. The 16 jobs are not deleted: when the verdict becomes `ineligible` the Quality Gate marks them Excluded (as it already does for all other foreign on-site jobs, 39 today), which hides them from a Public-ready list. If public search is meant to be a **global** catalog, foreign jobs would need a different rule from "Public-ready means India-eligible". That is your product decision; please tell me which before I build the public search. I did not remove or hide anything on the global side.

## 7. Production data change: needs your approval (not run)

Stored verdicts are written when a job is collected or re-judged. This change does not rewrite them. The existing re-judge command is a dry run by default.

- **Affected records:** exactly 16 jobs (ids are in the dry-run output; no secrets involved).
- **Dry run done on Neon (read-only, nothing written):** all 16 would change from `eligible/IN_LOCATION` to `ineligible/FOREIGN_ONSITE`. The Quality Gate rows of those 16 would be recomputed by the same command (Public-ready to Excluded).
- **Proposed backfill:** run the re-judge command for the 16 ids with `--write`: one small write, one verdict and one quality row per job. A normal collection would otherwise correct them only if it re-judges them.
- **Public visibility:** these 16 stop being Public-ready (16,790 to 16,774). No public API reads stored jobs yet, so no user-visible change today.
- **Rollback:** the old verdicts are listed in the dry-run output (`eligible/IN_LOCATION`, evidence the location text). Reverting the code and re-running the re-judge with `--write` on the same 16 ids restores them; no schema change is involved. I would save the before-state of the 16 rows (verdict, code, reason, evidence, quality status) to the reports repo before writing.
- **Review decisions:** human review decisions are separate and are not touched.

## 8. Remaining risks

1. The Greenhouse "India and Southeast Asia, hybrid in Singapore" job and the UK and Singapore ones are now "ineligible because the office is abroad". Someone could argue an India-market job based in Singapore might still be reachable from India; the existing rule for foreign hybrid and on-site jobs says no, so I followed it.
2. A remote job whose title names India but sits in a foreign city is still eligible (title wins when remote). I found no live example.
3. The list of ambiguous names is short (four). Other homonyms may exist; they would show up in the same audit if they appear in real data.
4. 160 Keka jobs have an empty location and stay unclear; nothing was changed for them.
5. No CI exists; all results above are local runs.

## 9. Merge and data change (done 2026-12-23, owner approved)

1. Main was still `14ca871`; the branch was based on it and its diff was exactly the 4 intended files. Merged with a merge commit and pushed: main `d279d5b3551e5e51cbcbb4a73c2215a0965c2a2e`. (The PR was opened by the owner; I could not click merge, so the merge was done locally and pushed.)
2. Rollback snapshot saved before writing: `2026-12-23-rejudge-16-rollback-snapshot.md` (verdict, evidence, location of the 16, plus fingerprints of everything else).
3. `rejudge --write` ran for exactly those 16 ids on Neon development: all 16 `eligible/IN_LOCATION` -> `ineligible/FOREIGN_ONSITE`; "Quality recomputed for 16 job(s)".

Verification after the write (before and after snapshots compared):

| Check | Result |
|---|---|
| Eligibility history | 16 new rows, one per job, each holding the old `eligible/IN_LOCATION` verdict with its evidence (history 39 -> 55) |
| Quality Gate of the 16 | all now EXCLUDED_NOT_ELIGIBLE, current (rules version 1, not stale); before: all PUBLIC_READY |
| Quality counts | Public-ready 16,790 -> 16,774; Excluded 39 -> 55; Needs review 4,522 and Missing source data 3,270 unchanged |
| Eligibility counts | eligible 20,391 -> 20,375; ineligible 39 -> 55; unclear 4,191 unchanged |
| All other jobs (fingerprint of every other row) | identical |
| All other quality rows | identical |
| Experience requirements (24,759 rows; the 16 jobs' 10 rows too) | identical |
| Review decisions and review history | none exist; unchanged |
| The 16 jobs' title, location, countries, experience level, closed state | unchanged |
| Admin India filter after | India-open 20,375, Public-ready India 16,774 (260 remote open to India); `in`, `IND`, `India` agree; the filter's foreign-country guard now finds 0 jobs to exclude |
| Tests on merged main | ATS 593, API 73, database 2 pass; typecheck pass |

Nothing was deleted, closed or hidden by hand; the 16 jobs are still stored with their original data.

## Public catalog policy (owner decision, 2026-12-23)

Public jobs = India-based jobs and remote jobs explicitly open to India. Foreign on-site and hybrid jobs stay excluded. This matches what the Quality Gate and the India filter do now. No public API was built.

## Not done

No public API, no freshness work, no job closing or deletion, no scheduling, no deployment.
