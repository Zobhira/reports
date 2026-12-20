# Fix: missed experience requirements

2026-12-20. Branch `fix/experience-missed-patterns` from `main` (`212b6f2`), local commits `87eb8ee` and `acbfc42`. **Not pushed, not merged.** Before and after on the same 19,605 saved jobs, Workday excluded. All judgements are **AI judgements, not human-verified**.

## Summary

- All three patterns are fixed. The **9 known misses are now all read**.
- **97 jobs change** (0.5%); **44 change level**.
- Classification rules, precedence, the step 2A record format, evidence text, database, API and filtering are unchanged.
- Tests: ats 373, database 2, api 20, all passing. Typecheck passes.

## What changed

| Pattern | Before | After |
|---|---|---|
| Education length in the same sentence | Whole sentence dropped | Only the study or contract figure is skipped |
| Sounds like company history | "years of business analysis" and "established customers" dropped | Read; "20 years in business" is still history |
| Lost spaces | "3–5 YearsEmployment", "production10+ years" not read | Read; the quoted text stays as posted |

A rate such as "3 years of experience in lieu of every year of education" is skipped.

## Results

| Measure | Before → after |
|---|---|
| Jobs with at least one record | 13,170 → 13,195 |
| Records | 20,140 → 20,193 |
| Jobs with a field and description conflict | 698 → 701 |

Years used for the level changed for 84 jobs: 42 newly read, 5 removed, 9 raised, 28 lowered.

The lowered ones are mostly a larger correction than the known patterns. Text such as "Required3–5 years" or "Education7–10 years" used to skip the first number and **take the upper end of the range**.

The 5 removed are postings where only "15 Yrs of Education" had been read as 15 years of experience.

## Level changes (44)

| Before → after | Jobs |
|---|---|
| Senior → junior | 13 |
| Senior → mid | 10 |
| Senior → unclear | 5 |
| Junior → senior | 5 |
| Unclear → junior | 4 |
| Mid → junior | 3 |
| Junior → mid | 2 |
| Fresher → mid | 1 |
| Unclear → senior | 1 |

## Review of every changed job

Because only 97 jobs change, all were read, from the sentence around each figure.

| Verdict | Jobs |
|---|---|
| Correct | 94 |
| Uncertain | 3 |
| Wrong, still present | 0 |

The 3 uncertain postings give alternative or conflicting figures.

**This is not an independent test.** The review found problems in my first version, which I then fixed:

- "5 years of program management experience" was treated as a study programme (a regression).
- "12 years in school" and "a diploma of three years" were read as experience.
- The education exchange rate above was read as a requirement.

There was no separate unseen sample left after that, since the whole changed set had been read. Jobs that did not change were not reviewed.

## Possible regressions and limits

- Lost spaces are only repaired in specific shapes: after a full stop, before a "+" or a range, or between "Years" and a capitalised word. Other glued text is still missed.
- The company-history rule now lets through "years of business" or "growth" followed by another noun. History phrased that way could be read as a requirement.
- "Established" followed by customers, clients, accounts, processes and similar is no longer treated as history.
- Alternative routes still take the larger number.
- There is no human-labelled reference set.

## Performance

Reading experience is about **35% slower**: in the final run, level classification went from 0.42 to 0.56 ms per job, and extraction from 0.41 to 0.57 ms. In a quieter run it was 0.27 to 0.37 ms. For a company with 1,865 jobs this adds roughly 0.2–0.3 s to the existing level classification.

## Evidence

In `2026-12-20-experience-missed-patterns-evidence/`: `summary.json`, `changed-jobs.csv` (all 97 with before, after, verdict and sentences).
