# Merge: persistent job storage and manual collection

2026-12-21. Merged into `main` and pushed.

**Final commit: `a97c7c2b8fef74470b1e48ac8f710a3fa2288c57`**

## Why Manatal read 492 of 493

A fault in Manatal's paging, which the connector now works around.

- The provider said 493 and returned 493 rows, but one job appeared twice, so only 492 were different jobs.
- The job closing page 1 was repeated at the end of later pages. With 20 a page only 482 different jobs came back; with 100, 492; with 150 or more, all 493 (one board, measured today).

**Fix (`9cf3ecc`):** ask for 250 a page (500 is refused). If the different jobs are still fewer than the stated total, read again with other page boundaries and combine. Anything still missing is reported as incomplete, as before.

## Checks

| Check | Result |
|---|---|
| Typecheck, on `main` | Passed |
| Tests on `main`: ATS / database / API | 430 / 2 / 20, all passed |
| New tests | Reproduce the repeat, and a board that stays short |

## Manatal run on Neon, twice

| | First | Second |
|---|---|---|
| Fetched | 493 | 493 |
| New / updated / unchanged | 1 / 0 / 492 | 0 / 0 / 493 |
| Completeness | Complete | Complete |
| Requests | 2 | 2 |

A comparison of every stored job before and after: 754 unchanged, none removed, 1 added (755 now). Nothing closed, none ineligible. Only the "last seen" time moves on unchanged jobs.

## What is in `main` now

Job tables, the manual `collect` command (a dry run unless `--write`), completeness checks for all connectors, closing as a simulation only, and tests that use a throwaway database.

The API still fetches jobs live. Nothing is scheduled or deployed. The migration is applied to the Neon development database only; any other database needs it before `--write`.

## Kept for later

- **Apply links:** Manatal jobs have none. Workable provides one that the connector discards.
- 325 companies cannot be verified complete.
- Oracle boards short by one or two jobs were not investigated; they may have a similar paging fault.
- Large boards can exceed the 10-second request timeout.
