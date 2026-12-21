# Merge: Oracle listed skills and teaser-only marker

2026-12-22. Branch `feat/oracle-listed-skills` (`1abb467`, `93b4827`) pushed and merged into main. Merge commit **`64de042a6d656ba904168ab4940dad39e1d47ed4`** is the remote main (local and remote verified equal). Feature report: `2026-12-22-oracle-listed-skills.md`.

## Final checks (before merging)

- The branch changed 14 files: the Oracle connector, the new listed-skills module, the quality rule and backfill, the job store, tests, the schema with its additive migration and reversal, and one Admin label. A scan of the diff for connection strings, passwords and keys found nothing, and no settings file is tracked.
- Tests: ATS 496, database 2, API 46 pass. Typecheck and the admin build pass. (main had no other changes, so the merged tree is the tested one.)

## Quality-marker backfill on the Neon development database

Run once with `--write` after the merge (the dry run before it said 24 jobs would change).

| | Before | After |
|---|---|---|
| `NO_DESCRIPTION_FROM_SOURCE` | 2,731 | 2,731 (unchanged) |
| `TEASER_ONLY_DESCRIPTION` | 4 (from the sample write) | **28**: Honeywell 18, eClerx 7, Vertiv 2, Aster DM Healthcare 1 |
| Jobs carrying both | 0 | 0 |
| Jobs with listed skills | 6 | 6 (unchanged; no collection was run) |

- **Only the markers changed:** a hash over every other column of all 24,404 jobs (description, text skills, listed skills, experience level, eligibility verdict, content and derived hashes, updated time, closed time) is **identical before and after**. The backfill does not touch the update time.
- **Repeatable:** a second dry run reports 0 jobs would change.
- **No Oracle collection** (full or partial) was run; nothing was closed or deleted.

## Status

Waiting for your next instructions. Nothing else was started.
