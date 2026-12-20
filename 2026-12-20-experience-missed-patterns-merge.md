# Missed experience patterns: merge report

2026-12-20. `fix/experience-missed-patterns` is merged into `main` and pushed.

| Item | Commit |
|---|---|
| `main` before | `212b6f24147ec34ee50894ce538324a3b64c6ba0` |
| Branch head (pushed) | `acbfc429c8045d2c5c72a65ce8994ce58325ed16` |
| `main` after, verified on the remote | `523b6a0f575ae71b35eea972819b74c3bdccdd0d` |

## Checks before merging

| Check | Result |
|---|---|
| Files changed | 2: the shared years reader and the experience tests |
| Tests | ats 373/373, database 2/2, api 20/20 |
| Typecheck | passes |
| API, admin, database schema, dependencies | no changes |
| Step 2A extractor, classifier rules and exports | files unchanged |
| Step 2A evidence | every new record quotes a description sentence; no ATS field record was removed |
| Merged tree | identical to the tested tree |

The saved-job comparison was rerun and matches the implementation report: 97 jobs change, 44 change level.

Because step 2A shares the reader, its records change for the affected jobs: jobs with a record go from 13,170 to 13,195, and jobs with a field and description conflict from 698 to 701. Conflicting values are still not treated as verified.

Nothing was deployed, and the running app was not tested.

## Remaining limitations

- **Unusual glued text** is still missed. Only these shapes are repaired: after a full stop, before a "+" or a range, and between "Years" and a capitalised word.
- **Company-history false positives are possible.** "Years of business" or "growth" followed by another noun is now read, as is "established" before customers, clients, accounts or processes.
- **No human-verified accuracy.** The 94 correct and 3 uncertain verdicts are AI judgements. They are not an independent test: the same review found the errors that were then fixed. Jobs that did not change were not reviewed.
- Alternative routes still take the larger number.
- Postings with no stated figure stay unclear or are guessed from the title.

## Performance regression

Reading experience is about 35–45% slower. Across three runs, classification went from 0.27–0.42 to 0.37–0.56 ms per job, and extraction similarly. For a company with 1,865 jobs that is roughly 0.2–0.3 s more when the API serves the list. Timings were taken on a development laptop and vary with load.

This adds to the earlier step 1 cost. The open optimisation task remains: compute experience once when jobs are collected, or cache it.

## Not started

Step 2B and any other implementation.
