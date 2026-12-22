# Job Quality Gate, stage 2: merged into main

Date: 2026-12-22
Approved by the owner. Branch `feat/quality-gate-stage2` (`9a1f7bb`) was pushed and merged into main.

**Final main: `36bf3a54a4806557dfde7ee9735aa03419c9d33a`.** Local and remote match (checked with `git ls-remote`). The merge commit sits on the previous main `d3ce9b4`. The branch contained remote main, so there was no conflict. The merged tree hash `a5b28ed` equals the tested branch tree, so the earlier checks on the branch apply to main as well. The branch is also pushed.

## Checks on the merged main

| Check | Result |
|---|---|
| ATS tests | 569 pass |
| API tests | 46 pass |
| Database tests | 2 pass |
| Typecheck, all workspaces | pass |
| Admin build | pass (build output deleted afterwards) |
| Working tree after the checks | clean |

## What is in main now

- The `job_quality` table (migration `20261222140000_job_quality`, with `down.sql`). It is already applied to the Neon development database and holds 24,621 rows.
- The shared loader, the store and `npm run quality:compute -w @zobhira/ats` (dry run by default, `--write` to store).
- Recomputation of a company's quality rows after each real collection, and after a re-judge, the quality-marker backfill and a registry correction.
- A failed recomputation marks the rows stale and is recorded in the run (`qualityFailed`, `qualityError`); stale rows, rows with no row, and rows on an old `rules_version` read as NOT COMPUTED and are never in any search. A failed collection (exit code 2) and a failed quality refresh (exit code 3) are kept apart.
- The integration tests described in `2026-12-22-job-quality-gate-stage2-integration-checks.md`.

## What the numbers mean: `qualityChanged`

**`qualityChanged` in a collection's counts currently counts rewritten rows, not rows whose classification changed.** A collection first marks all of a company's quality rows stale and then rewrites them, so after a successful recompute `qualityChanged` equals the number of the company's jobs, even when nothing about any job's quality changed. Evidence: in the controlled run of company 626, run 83 changed no quality content but reported `qualityChanged` 15 for 15 jobs. `qualityComputed` is the number of jobs recomputed.

To see whether quality actually changed, compare with `npm run quality:compute -w @zobhira/ats` (a dry run reports `changed` against the stored rows) or compare rows before and after. Do not read `qualityChanged` as "N jobs changed status".

Related: `computed_at` after a collection is the time of that recompute. Reducing the rewrites (compute first, then mark and rewrite only rows that differ) is possible later but weakens the failure guarantee, so it was not done. No code was changed to rename or fix the counter, because no further implementation was requested.

## Unchanged by this merge

Public API and visibility: nothing under `apps/` changed (no diff in the API or the Admin Panel). Nothing reads `job_quality` publicly. Job closing and deletion are still off, human eligibility overrides are still not implemented, and no scheduling or deployment was added or run. No collection was run for this merge.

## Known and open

- A full collection with the quality hook has not been run. Estimated extra time is minutes (627 companies with jobs, about 1.1 s each, 8 in parallel); this is not measured.
- Failures are in the run counts, the command output and exit codes, and `quality:compute`; they are not shown in the Admin Panel (no UI was built).
- Command argument parsing and printing are not unit-tested; their logic is.

## Next

Nothing is in progress. Waiting for the owner's next instructions.
