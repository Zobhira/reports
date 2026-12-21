# Eligibility Review page: merged into main

Date: 2026-12-22

## Result

`feat/admin-review-page` (`d068bf3`) was pushed and merged into main with an explicit merge commit.

- Previous main: `64de042a6d656ba904168ab4940dad39e1d47ed4`
- **Final main: `bc3467aa60c4b412e038c69185e02a85165c66a9`**
- Local main, `origin/main` and the remote branch tip are the same commit.

## Checks

- The merged tree is identical (same tree hash) to the trial merge I tested in the previous re-check, so those browser results apply to what is now on main.
- Run again on the final main: ATS 496, API 46 and database 2 tests pass. Typecheck and the admin build pass. The build folder was deleted afterwards.

## What is now in main

The Admin Panel page `/review` ("Eligibility review"): unclear jobs with internship, fresher and junior first, filters (reason, level, review state, title), automatic verdict and evidence, record or revise an Eligible or Ineligible decision with a reason, and decision history. It uses only the local-only review APIs.

## Unchanged by this merge

- Automatic eligibility and human decisions stay separate. Collection never touches review tables, and no job column is written by a review.
- No public visibility change. The override policy is not implemented and not approved.
- No sign-in was added. The admin and review APIs stay local development only.
- No database change and no migration. Neon review tables hold 0 decisions and 0 history rows.

## Still open

- Override policy (whether a human decision may ever change public visibility).
- The production database has none of the migrations or corrections.

No further work was started. Waiting for the next instructions.
