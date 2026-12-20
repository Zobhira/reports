# Push status: skill overlap and boilerplate fix

2026-12-20. Approved for push only.

| Item | Value |
|---|---|
| Repository | `Zobhira/core-application` |
| Branch | `fix/skill-extraction` |
| Remote commit | `61671425fb481747ff7232f669da6671cfe2b096` (matches local) |
| `main` | `e3686123df6371b86b9664651f6103279cd605e4`, unchanged |
| Merged into `main` | No |

The branch is two commits ahead of `main`: `a6228cc` (text cleanup, ambiguous names, required/preferred) and `6167142` (overlapping names, boilerplate). The new commit changes three files in `packages/ats/src/discovery/`: `skillBoilerplate.ts` (new), `skillExtraction.ts`, `skillOverlapBoilerplate.test.ts` (new).

## Checks on `6167142`

- Typecheck: pass (admin, api, ats, database)
- Tests: ats 324/324, database 2/2, api 20/20

## Certificates and skills

Certificate names and the skills behind them are separate entries. No code change was needed.

| Text | Reported |
|---|---|
| PMP certification | PMP (certification) |
| Project Management experience | Project Management (skill) |
| Project Management Professional | PMP (certification) and Project Management (skill) |

The first-wave skills have not been added and no other work has been started.

Results and limits of the fix: [2026-12-20-skill-overlap-boilerplate.md](2026-12-20-skill-overlap-boilerplate.md). Its "not pushed" status line is superseded by this report.
