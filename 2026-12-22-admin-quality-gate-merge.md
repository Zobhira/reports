# Admin Panel Quality Gate visibility: merged into main

Date: 2026-12-22
Approved by the owner. Branch `feat/admin-quality-gate` (`8ced112`) was pushed and merged into main.

**Final main: `4cb08ccdbe6512caec13f76680cb8fc6beadf90c`.** Local and remote match (checked with `git ls-remote`). The merge sits on the previous main `36bf3a5`; the branch already contained it, so there was no conflict. The merged tree equals the tested branch tree, so the earlier checks, including the browser test on real Neon data, apply to main. The branch is also pushed.

## Checks on the merged main

| Check | Result |
|---|---|
| ATS tests | 569 pass |
| API tests | 55 pass |
| Database tests | 2 pass |
| Typecheck, all workspaces | pass |
| Admin build | pass (build output deleted afterwards) |
| Working tree after the checks | clean |

## What is in main now

Read-only Quality Gate visibility in the local Admin Panel: `quality` and `reason` filters on `/admin/stored-jobs`, a quality result on each job, a Quality Checklist on the job page, Quality Gate filters and a badge on the Jobs page (the old Quality column is now "Source markers"), five Dashboard tiles, and run counts where `qualityChanged` is shown as "Quality rows rewritten" and quality-refresh errors appear apart from collection errors. Details are in `2026-12-22-admin-quality-gate-visibility.md`.

## Kept separate

- **Quality status** (is the posting complete and trustworthy), the **automatic eligibility verdict** (is it open to India) and **human review decisions** are three separate things. The quality views say so, the API never merges them, and a test checks that a human decision on a job leaves its quality result and its automatic eligibility as they were.
- A stale, outdated or missing quality result reads as Not computed, never Public-ready, and its stored content is hidden.

## Unchanged

The public API and what the public sees: nothing public reads `job_quality`. The merge changed no file in the ATS or database packages, so collection logic, the schema and the quality rules are as before. Job closing and deletion are off, human eligibility overrides do not exist, and nothing was scheduled or deployed. No collection was run for this merge. The admin endpoints remain local development only, with no sign-in.

## Next

Nothing is in progress. Waiting for the owner's next instructions.
