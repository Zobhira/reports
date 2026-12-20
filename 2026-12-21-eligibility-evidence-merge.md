# Source countries stored with each job: merge report

2026-12-21. Branch `fix/eligibility-evidence` (fix commit `af2b8cb`) **pushed and merged into `main`. Final commit: `1084784c3e106b2839688be96a08485d00a59024`.** The remote `main` matches it, and the merged tree is identical to the tested branch.

## The 17 jobs

17 stored jobs (ElevenLabs 5, Tether 12) gave a different reason code when their verdict was worked out again from stored fields: `IN_COUNTRY` against `IN_ALTERNATE_LOCATION`. All 17 had the same status.

The cause: the country list the source states is an input to the India verdict, but it was not stored with the job. The collection itself was correct. The evidence was kept only inside the raw source data.

## What changed

- New column `jobs.countries` (a list, never empty-null, default empty), with migration `20261221120000_job_countries` and a down script.
- The list is saved with the job. A job that loses its details keeps its stored countries while its place is unchanged and drops them if it moves.
- An empty list is left out of the content fingerprint, so jobs whose source states no countries are not rewritten.
- **The India eligibility rules are not changed.**

## Development database

The migration was applied to the Neon development database (approved).

| Step | Companies | Created | Updated | Unchanged | Failed |
|---|---|---|---|---|---|
| Run 1 | the 30 | 0 | 1,292 | 526 | 0 |
| Run 2 | the 30 | 0 | 0 | 1,818 | 0 |
| Run 3 | the other 4 (Cloud Counselage, Verisk, LinkedIn, Drivetrain) | 0 | 571 | 5 | 0 |
| Run 4 | the other 4 | 0 | 0 | 576 | 0 |

- Updated jobs are exactly those whose source states countries (1,863 of 2,394). The rest are untouched.
- **Eligibility:** status, reason code, reason, evidence and experience level are identical for all 2,394 jobs before and after. 0 history rows, 0 hidden, 0 closed.
- **Reproducible:** re-running the classifier on each stored job reproduces its stored verdict, reason and evidence for all 2,394. Before: 2,377 of 2,394.
- **Repeat runs wrote nothing.**
- **The two Keka jobs** (Medhavi, no location) that were rewritten in an offline replay were not rewritten in any real run. Both have a salary, and the replay database re-ordered the salary's fields, which changed the fingerprint there only.

## Checks on `main`

Typecheck passed. ATS 454 of 454, database 2, API 20. Six new tests cover storing the countries, reproducing the verdict from the stored job, no rewrite on a repeat, a changed list, partial updates, and the down script.

## Notes

- The generated database client now expects the new column. A database without the migration fails on any job read or write until `prisma migrate deploy` is run. The development database has it.
- The production database will need the same migration before this code runs there.
