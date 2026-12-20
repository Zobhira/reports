# Experience step 2A: merge report

2026-12-20. `feat/experience-step2a` is merged into `main` and pushed.

| Item | Commit |
|---|---|
| `main` before | `a0ebbcee704746581f09ef6bf31de243e61db5d5` |
| Branch head (pushed) | `3bb254a288be6ddc219fc381774e47b00e363bdb` |
| `main` after, verified on the remote | `212b6f24147ec34ee50894ce538324a3b64c6ba0` |

## Checks before merging

| Check | Result |
|---|---|
| Files changed | 4, all under `packages/ats/src`: the new extractor and its tests, the shared years reader, one export |
| Tests | ats 365/365, database 2/2, api 20/20 |
| Typecheck | passes |
| Database schema and dependencies | no changes |
| API and admin code, public filtering | no changes |
| Experience classifier | file unchanged; description reading identical on all 19,605 saved jobs |
| Callers of `extractExperience` | none; it is exported but not used |
| Merged tree | identical to the tested tree |

The saved-job comparison shows one level different from the step 1 evaluation file. That file was produced without the employment type, so it is not a change from `main`. Nothing was deployed and the running app was not tested.

## Conflicts are not verified values

698 saved jobs have an ATS field that disagrees with the description. Each conflict keeps both values and both texts. **Neither value is verified**, and nothing chooses between them for step 2A. Step 1 levels still use the source field first, as before.

## Open: missed requirements (step 1 and 2A), for a separate fix

| Pattern | Example |
|---|---|
| Education or degree length in the same sentence drops the whole sentence | "2-3 years of experience … 15 years of education" |
| Read as company history | "5+ years of business systems analysis"; "established enterprise customers" |
| Text glued together | "3–5 YearsEmployment Type" |

Found as 9 of 30 sampled possible misses; roughly 30 jobs on the saved set, by AI judgement, not human-verified. Fixing them changes experience levels, so it needs its own before-and-after results.

## Not done

Step 2A is not connected to the API or database. No further implementation was started.
