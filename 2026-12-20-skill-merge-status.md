# Skill extraction merged into main

2026-12-20. Merged on the owner's decision.

| Item | Value |
|---|---|
| Repository | `Zobhira/core-application` |
| Merge commit | `b5a4019` (merge of `fix/skill-extraction` at `616ca5f`) |
| Previous `main` | `e368612` |

## Checks on the merged code

- Typecheck: pass
- Tests: ats 345/345, database 2/2, api 20/20
- One ats database test failed on the first run, while the database and API tests were running against the same dev database. All 345 passed when run alone. Run these suites one after another.

## Human review before merging

10 of the 40 sample jobs. 54 skills shown, none marked wrong. Missing skills noted in 2 jobs (gRPC, Jetpack Compose, marketing strategy, creative design, e-commerce); none is in the skill list yet. This is too few jobs to give an accuracy figure.

## Accepted limits

- Procurement is below the 9-in-10 bar (24 of 30, AI judgement).
- The skill list is incomplete; it is to be expanded later.
- The admin job page has not been checked in a browser as part of this work.

## Undo

`git revert -m 1 b5a4019`. No database change is involved.
