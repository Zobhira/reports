# Proposal: narrow Procurement fix

2026-12-20. Read-only: measured with a scratch script on the 19,605 saved jobs. **No code changed. Waiting for approval.**

## Rule

Drop Procurement only when **every** mention in the job meets all of these:

1. It follows an explicit phrase about other people: coordinate, collaborate, liaise, partner, interface or interact with; "in coordination with"; "relationships with"; "work with A, B and C"; "report ... to".
2. Procurement is the team or person there, not the purpose. Keep it when the phrase says "for ... procurement", "regarding procurement" or "address procurement ...".
3. The sentence does not speak of experience, knowledge, understanding, familiarity or modules, and no duty word (manage, handle, lead, support ...) or activity word ("procurement process", "procurement strategy") is attached to it.

And the job title does **not** contain procurement, purchase, sourcing or buyer.

One mention that fails any test keeps the skill.

## What it would preserve

- **Responsibilities:** "manage procurement", "engineering, procurement and construction", "vendors for IT procurement".
- **Experience:** "experience in sales, procurement or AP analytics", ERP module knowledge.
- **Title evidence:** any procurement, purchasing, sourcing or buyer title. This needs the job title passed to the extractor, which today reads only the description. It only protects a match; it never adds one.

## Expected effect

| Measure | Value |
|---|---|
| Jobs with Procurement today | 678 |
| Would be removed (before guard 2) | 34 |
| Of those, judged right | 29 |
| Judged wrong, all covered by guard 2 | 5 |

Guard 2 was written after reading those 34, so "29 of 29" is **not** a tested result. It needs a fresh sample after implementation.

## Why not a broader rule

A first try, dropping Procurement whenever it sits in a list of departments, would remove it from 99 jobs. Only 11 of 30 sampled removals were right. It lost "engineering, procurement and construction" duties and domain experience.

## Limit: this will probably not reach 9 in 10

The rule touches about 34 of 678 jobs. Of the 7 wrong matches in the last sample of 20, it would catch 2. It misses clients described as procurement people, "reviews with Procurement and the vendors", and product names.

So the choice is:

1. **Implement this rule.** A small, safe gain; keep the flag.
2. **Count Procurement only with stronger evidence** (a title match, or an experience or duty phrase). Likely far more accurate, but it would drop genuine mentions. It needs its own measurement first.
3. **Leave it as it is** until a person has labelled a sample.

Recommended: **1**, and treat the 9-in-10 bar as still unmet.

## If approved

Tests for removals and for each preserved case, a before-and-after list of every removed match, a fresh sample of 20 remaining and all removals reviewed. Nothing pushed or merged without approval.
