# Push status: skill taxonomy Wave 1

2026-12-20. Approved for push only.

| Item | Value |
|---|---|
| Repository | `Zobhira/core-application` |
| Branch | `fix/skill-extraction` |
| Remote commit | `89b057f6880f3e17a11fdf70f87b9aa16c9808d3` (matches local) |
| `main` | `e3686123df6371b86b9664651f6103279cd605e4`, unchanged |
| Merged into `main` | No |

The branch is three commits ahead of `main`: `a6228cc`, `6167142`, `89b057f`.

## Checks on `89b057f`

- Typecheck: pass (admin, api, ats, database)
- Tests: ats 332/332, database 2/2, api 20/20

## Kept on, with known false-positive risk

These are enabled and fell short of the design's 9-in-10 bar in a sample of 10 each (AI judgement). The flag is in this report only; the code does not mark them.

| Skill | Correct | Risk | Jobs matched |
|---|---|---|---|
| Inventory Management | 7 of 10 | Software vendors describing their own product | 364 |
| CRM | 8 of 10 | A team name; a product description | 1,204 |
| Procurement | 8 of 10 | Other teams and organisation charts | 696 |

See the [Wave 1 report](2026-12-20-skill-wave1.md). Its "not pushed" status line is superseded by this report.

## Follow-up before merging (plan only, not started)

The sizes below come from rough pattern counts on the 19,605 saved jobs. They say where to look, not how many matches are wrong.

### 1. Product descriptions and other teams

- **Teams:** extend the "named as a team to work with" rule, now used for Accounting, Procurement and Business Development, to CRM, Customer Service and Accounts Receivable. Cover lists such as "work with A, B and C teams" and organisation charts.
- **Products:** skip a match inside a sentence that describes the employer's own product ("our platform offers ... inventory management").
- **Done when:** a fresh sample of each affected skill reaches at least 9 in 10, and no sampled job requirement is lost.
- **Risk:** a product sentence and a job duty can read the same. Some cases will remain.

### 2. Degree-only mentions

- About **336 matches in 294 jobs** appear only as a degree subject; Accounting is 128 of them.
- Drop a match when every mention is the subject of a degree ("Bachelor's in Accounting"). Keep it when the skill is also named elsewhere, or in "degree in X **and experience in** Accounting".
- Applies to technical and professional skills and languages, not certifications.
- **Done when:** tests cover both cases and a sample of the dropped matches is at least 9 in 10 correct drops.

### 3. Language requirements

- English is matched in 1,930 jobs: 348 required, 77 preferred, 1,505 unspecified. **312** of the unspecified have a line with a word such as "required" or "preferred".
- Cause: a sentence that mentions a language is treated as possibly not about a skill. Let the cue apply when the skill being labelled **is** the language.
- Keep "unspecified" when the cue is about something else in the same sentence ("English-medium degree required"), or is negated.
- **Done when:** a sample of relabelled jobs is at least 9 in 10 correct and no other skill's label changes.

### Checks for the follow-up

Same 19,605 jobs before and after, every changed label and removed match listed, fresh samples drawn after the rules are final.

**Waiting for separate approval before any of this is implemented.**
