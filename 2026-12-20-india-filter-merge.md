# India eligibility filter merged to main (20 December 2026)

| | |
|---|---|
| Merge commit | `e3686123df6371b86b9664651f6103279cd605e4` |
| Parents | `9d3d73f` (previous main), `d55173e` (`fix/india-filter`) |
| Pushed to | `main` of the code repository |

## Before merging

`main` had no commits that the branch lacked, and the branch matched its remote copy. The merged files are identical to the branch.

## Final test results, run on the merge commit

| Check | Result |
|---|---|
| Typecheck (all workspaces) | Passed |
| `@zobhira/ats` | 304 of 304 passed |
| `@zobhira/database` | 2 of 2 passed |
| `@zobhira/api` | 20 of 20 passed |

The repository has no CI workflows, so these were run locally.

## What is now on main

- Every job gets Eligible, Ineligible or Unclear, with a reason code and quoted evidence.
- Public results show Eligible jobs only. Unclear jobs are available to the review route, which is off unless `ENABLE_REVIEW_ROUTES=true`. The API has no authentication, so keep it off in production until it does.
- On the 46,128 jobs saved on 19 December (Workday excluded): 19,503 Eligible, 22,857 Ineligible, 3,768 Unclear, 19,490 public.

## Not verified

- No person has checked the classifications.
- No fresh live collection has been run with this code.
- Statuses are not stored yet, because there is no jobs table.

## Workday

Workday is excluded from all figures and from further pipeline work. The merge does not remove or disable the Workday connector. The separate `fix/workday-reliability` branch was not merged.

No new features have been started.
