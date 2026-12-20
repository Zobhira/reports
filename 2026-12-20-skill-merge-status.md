# Merge report: skill extraction into main

2026-12-20. Merged on the owner's decision.

| Item | Value |
|---|---|
| Repository | `Zobhira/core-application` |
| Final `main` | `b5a4019c459704fff8360c25001fb63eb11ed42f` (local matches remote) |
| Merged | `fix/skill-extraction` at `616ca5f` |
| Previous `main` | `e368612` |

**Order of events:** the merge was pushed first, after tests and typecheck. The admin build and the admin smoke test below were run on the merged commit afterwards.

## Checks on `b5a4019`

| Check | Result |
|---|---|
| Merged tree | Identical to the branch; 18 expected files changed |
| Database schema and dependencies | No changes |
| Typecheck | Pass |
| Tests | ats 345/345, database 2/2, api 20/20 |
| Admin production build | Pass |
| Admin smoke test (local, headless browser) | Pass, see below |

On the first test run after merging, one ats database test failed while the database and API tests were using the same dev database. All 345 passed alone, and again in this run with the database suites one after another.

## Admin smoke test

- The company list loads.
- Four job pages load with skills grouped as Technical, Professional and Soft Skills.
- Required (green), preferred (amber) and unspecified (grey) labels show correctly.
- **Not covered:** expanding a company in the list, and the Languages and Certifications groups.

## Remaining limitations

- **No human-verified accuracy figure.** Accuracy checks are AI judgements on samples, and the rules were written from the same saved jobs.
- **Procurement false positives.** 24 of 30 sampled matches were correct, below the 9-in-10 bar.
- **Missing skills.** The skill list is incomplete, for example gRPC, Jetpack Compose and e-commerce.
- **Other false positives** remain from team, product and company names and some degree wording.
- **Admin interface** has had a smoke test only, not a full review.

## Human review sample, kept for later

`2026-12-20-human-review/` stays in this repository. 10 of its 40 jobs were reviewed before the decision to merge: 54 skills shown, none marked wrong, missing skills noted in 2 jobs. Too few for an accuracy figure.

## Undo

`git revert -m 1 b5a4019`. Nothing was deployed by this merge.
