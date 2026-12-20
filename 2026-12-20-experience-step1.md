# Experience extraction, step 1

2026-12-20. Branch `fix/experience-step1` from `main` (`b5a4019`), two local commits (`d951759` and a range fix). **Not pushed, not merged.** Evaluated on the same 19,605 saved jobs, Workday excluded. All accuracy judgements are **AI judgements, not human-verified**.

## Summary

- Stated experience now decides the level. Title words are used only when no years are stated.
- **2,841 jobs moved from senior to an early-career level**; 589 moved from early-career to senior because they ask for 6 years or more.
- Early-career jobs (internship, fresher, junior, mid): 7,048 → 9,277.
- **Fresher falls from 1,691 to 794**, mostly because jobs asking for 1 year or more no longer count.
- Tests: ats 357, database 2, api 20, all passing. Typecheck passes.

## Before and after

| Level | Before | After |
|---|---|---|
| Internship | 385 | 246 |
| Fresher | 1,691 | 794 |
| Junior | 3,586 | 5,094 |
| Mid | 1,386 | 3,143 |
| Senior | 9,762 | 7,492 |
| Unclear | 2,795 | 2,836 |

5,127 jobs changed. Largest moves: senior → mid 1,464; senior → junior 1,313; fresher → junior 983; junior → senior 422; junior → mid 322; internship → fresher 130 (trainees).

## How it decides now

1. Intern or apprentice in the title → internship. A trainee is internship only if the posting, source label or employment type says so.
2. The source's years field.
3. The minimum years required by the description.
4. Otherwise title, source label and wording, as before.

Buckets are unchanged in name: under 1 year fresher, 1–3 junior, 4–5 mid, 6 or more senior. The one boundary change is that exactly 1 year is now junior.

Reading the description: number words and months are read; the largest required value is taken; preferred years, ages, company history, biographies, contract lengths and degree lengths are skipped. Job titles are not modified, and the API returns the same fields.

## Accuracy

**Audit sample (69 postings where I had read the minimum by hand):** the level matched that minimum in 36 before and 64 after, with no new errors. This sample shaped the rules, so it is **not an independent test**.

The 5 still differing: 4 use the source field, which disagrees with the description; 1 says "3+ / 6+ years".

**Unseen sample of changed jobs (100 random plus 25 moved to senior), judged from the title and years sentences:**

| Verdict | Count |
|---|---|
| Correct under the rules | 116 |
| Uncertain | 8 |
| Wrong | 1 |

The wrong one read "3–6+ Month Horizon" as experience. It is fixed and tested; because the fix came from this sample, the 1 in 125 is what was found before the fix. The sample covers changed jobs only, so it says nothing about errors among unchanged ones.

A range written "2 years to 4 years" was also found taking the upper number. It is fixed and tested; it changed the level of 25 jobs, none in the judged sample.

An earlier sample found two other errors, fixed before this one: headings such as "Desired Candidate" hid real requirements, and a colleague's biography ("over 21 years of banking experience") was read as a requirement.

## Examples

| Job | Posting says | Before → after |
|---|---|---|
| Associate Manager, Operations | "3-5 years of experience in operations" | senior → junior |
| Sales Manager II | "0-2 years in B2B sales" | senior → fresher |
| Collections Executive | "1–3 years of relevant experience" | fresher → junior |
| Senior Business Analyst | "6 Years to 8 Years" | junior → senior |
| Associate Telecom/ICT | "Minimum 10 years of experience" | junior → senior |
| Drafter | years listed under "Preferred Qualifications" | junior → unclear |

## Source and description conflicts

567 jobs differ by a year or more. The source value is used. `diagnoseExperience` returns both values and a conflict flag, and the company health check now counts them. Nothing is stored in the database. The list is in `conflicts.csv`; some entries are misread text rather than real conflicts.

## Remaining uncertainty

- **126 jobs titled Director, Principal, Staff, VP, Chief or Head of are no longer senior**, because they state 5 years or less. This follows the rule as written, but some may surprise users.
- "3-5 years in X or Y environment preferred", with "preferred" far from the number, is still treated as required.
- Alternative routes ("4 years with an associate degree, or 2 with a master's") take the larger number.
- Postings listing several roles take the highest requirement.
- Unstructured wording with no number stays unclear or title-based.
- Speed: classification takes about 1–1.3 ms per job, up from about 0.1 ms. The API classifies at request time, so a company with 1,000 jobs adds about a second.
- The same code would apply to Workday jobs at runtime; they were not evaluated.
- One snapshot of listings, and no human-labelled reference set.

## Not included

Maximum years, database fields and the wider redesign.

## Evidence

In `2026-12-20-experience-step1-evidence/`: `summary.json` (including by provider), `changed-jobs.csv`, `conflicts.csv`, `ai-judged-sample.csv`.
