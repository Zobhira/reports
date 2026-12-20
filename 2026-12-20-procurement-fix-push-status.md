# Push status: Procurement fix

2026-12-20. Approved for push only.

| Item | Value |
|---|---|
| Repository | `Zobhira/core-application` |
| Branch | `fix/skill-extraction` |
| Remote commit | `616ca5fbd8dc58415bc19d85d2d3ff4254b6ba97` (matches local) |
| `main` | `e3686123df6371b86b9664651f6103279cd605e4`, unchanged |
| Merged into `main` | No |

## Checks on `616ca5f`

- Typecheck: pass
- Tests: ats 345/345, database 2/2, api 20/20
- Admin production build: pass

## Procurement stays enabled, with limits

- **24 correct, 5 wrong, 1 ambiguous** in a sample of 30 (AI judgement, not human-verified). Below the 9-in-10 bar. Matched in 654 jobs.
- Still counted wrongly: teams named in long lists, "coordinate inputs from ... Procurement", clients or buyers who work in procurement.
- Can be missed: procurement work described only as coordinating with others.
- The job-title safeguard changed no result on the saved jobs; only tests cover it.
- No further wording changes are planned.

The [implementation report](2026-12-20-procurement-fix.md) has the detail; its "not pushed" status is superseded here.
