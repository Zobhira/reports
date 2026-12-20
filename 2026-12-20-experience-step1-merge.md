# Experience step 1: merge report

2026-12-20. `fix/experience-step1` is merged into `main` and pushed.

| Item | Commit |
|---|---|
| `main` before | `b5a4019c459704fff8360c25001fb63eb11ed42f` |
| Branch head (pushed) | `d6edf6bef5e232d3084a390cf88066bb2f21b2d0` |
| `main` after, verified on the remote | `a0ebbcee704746581f09ef6bf31de243e61db5d5` |

## Checks before merging

Run on the branch head: ats 357/357, database 2/2, api 20/20, typecheck passes. The merged tree is identical to the tested tree. No deployment was done, and the running app was not smoke-tested.

Contents: five files under `packages/ats/src` (experience classifier, new years reader, tests, health check conflict count, one export).

## Decisions recorded

1. Stated experience years take priority over title seniority.
2. Director, Principal, Staff, VP, Chief and Head titles are not forced to senior when stated years say otherwise (126 jobs).
3. Job titles are unchanged. Separating job seniority from experience requirements is a future improvement.
4. The stricter fresher rule is accepted (1,691 → 794 jobs on the saved set).

Full before-and-after results: `2026-12-20-experience-step1.md`.

## Remaining extraction limitations

- "Preferred" written far from the number is still read as required.
- Alternative routes (by degree or role) take the larger number.
- Postings listing several roles take the highest requirement.
- 567 jobs have a source field that differs from the description. The source value is used; some are misreadings.
- Postings with no stated number stay unclear (2,836) or are guessed from the title.
- Maximum years are not extracted, and nothing is stored in the database.
- Accuracy figures are AI judgements. There is no human-labelled reference set.
- Workday jobs use the same rules but were not evaluated.

## Performance risk and future task

Experience is classified when the API serves a company's jobs. It now takes about 1–1.3 ms per job, up from about 0.1 ms, so a company with 1,000 jobs takes roughly 1 second longer. This was measured on a development laptop, on the classifier alone.

**Future optimisation task (not started):** compute experience once, when jobs are collected, and store or cache the result. Caching by job and description would avoid a schema change.

## Not started

Experience extraction step 2 and any other implementation.
