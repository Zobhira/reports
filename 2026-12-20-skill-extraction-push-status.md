# Skill extraction branch: push status (20 December 2026)

| Item | Value |
|---|---|
| Repository | Zobhira/core-application |
| Branch | `fix/skill-extraction` (pushed) |
| Remote commit | `a6228ccea9c79d176d47395731423e90cfc48652` (matches local) |
| Remote `main` | `e3686123df6371b86b9664651f6103279cd605e4` (unchanged) |
| Merged / deployed | No |
| Pull request | Not opened |

## Contents (1 commit, 8 files, +279 / -82)

- Skill extraction: `skillContext.ts`, `skillExtraction.ts`, `skillRequirement.ts`, `skillText.ts` and `skillExtraction.test.ts` in `packages/ats/src/discovery/`
- Admin display: `apps/admin/src/lib/api.ts`, `apps/admin/src/pages/JobDetail.tsx`
- One API test updated for the renamed value (`optional` to `preferred`): `apps/api/src/modules/companies/companyJobs.test.ts`

No dictionary, database schema or dependency files changed.

## Checks on this commit

| Check | Result |
|---|---|
| Type check (admin, api, ats, database) | pass |
| ats tests | 315/315 |
| database tests | 2/2 |
| api tests | 20/20 |

Behaviour and limits are described in the [fix report](2026-12-20-skill-extraction-fix.md).
