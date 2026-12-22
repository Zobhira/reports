# Skill-based Search stage 1: merged into main

Date: 2026-12-22
Approved by the owner. Branch `feat/admin-skill-search` (`b0283f8`) was pushed and merged into main.

**Final main: `06415951ca63edd659eb28b1db556802ab70cabe`.** Local and remote match (checked with `git ls-remote`). The merge sits on the previous main `4cb08cc`; the branch already contained it, so there was no conflict. The merged tree equals the tested branch tree, so the earlier checks, including the independent recount on real Neon data (187 skills, 0 differences), apply to main. The branch is also pushed.

## Checks on the merged main

| Check | Result |
|---|---|
| ATS tests | 569 pass |
| API tests | 65 pass |
| Database tests | 2 pass |
| Typecheck, all workspaces | pass |
| Admin build | pass (build output deleted afterwards) |
| Working tree after the checks | clean |

## What is in main now

Read-only admin APIs for skill-based search: `GET /admin/skills` (normalized skills with counts of current Public-ready jobs) and the `skill`, `location` and `country` filters on `GET /admin/stored-jobs`. Details are in `2026-12-22-skill-search-stage1.md`.

## Semantics preserved (not changed by the merge)

- **Counting:** a job counts once per skill, whichever source or sources hold it; only current, non-stale, Public-ready quality results are counted; language and soft skills are marked not counted and kept apart from technical, professional and certification skills.
- **Aliases:** an exact name or alias wins and is the only answer; otherwise partial matches (2+ characters). The lookup-only alias list does not touch the text extractor.
- **Stale or outdated quality** matches no skill and is never Public-ready. Unrecognized employer text is excluded from counts and the original data is kept.

## Unchanged

The merge changed files only in the stored-jobs API module. No public API visibility change, no schema change, no collection logic, closing, scheduling or deployment change. Nothing public reads these endpoints (they are local development only, with no sign-in). No collection was run.

## Next

Nothing is in progress. Waiting for the owner's next instructions.
