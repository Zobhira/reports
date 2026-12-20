# Push status: Wave 1 follow-up

2026-12-20. Approved for push only.

| Item | Value |
|---|---|
| Repository | `Zobhira/core-application` |
| Branch | `fix/skill-extraction` |
| Remote commit | `c2ba747f208ce0e3b99821065c6e1579eb17e1bc` (matches local) |
| `main` | `e3686123df6371b86b9664651f6103279cd605e4`, unchanged |
| Merged into `main` | No |

## Checks on `c2ba747`

- Typecheck: pass
- Tests: ats 339/339, database 2/2, api 20/20

## Open risk: Procurement is enabled and still often wrong

**13 of 20** sampled Procurement matches were correct (AI judgement, not human-verified), below the 9-in-10 bar. It is matched in 678 jobs. Common errors: another department named in passing, buyers or clients described as procurement people, and product names. The flag is in the reports only; the code does not mark it.

See the [follow-up report](2026-12-20-skill-wave1-followup.md), whose "not pushed" status is superseded here, and the [Procurement proposal](2026-12-20-procurement-fix-proposal.md).
