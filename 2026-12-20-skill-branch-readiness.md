# Skill branch readiness: `fix/skill-extraction`

2026-12-20. Read-only summary of `616ca5f` against `main` (`e368612`). Nothing merged.

## Verdict

**Technically ready for a controlled merge. Accuracy is not yet verified by a person.** I recommend the short review below first.

## Changes since main

| Commit | Change |
|---|---|
| `a6228cc` | Cleans description text, rejects ambiguous matches, requires evidence for required/preferred |
| `6167142` | Keeps separate words inside longer skill names; skips company boilerplate |
| `89b057f` | Wave 1: 28 new skills, new spellings for 17; skills typed and grouped into five kinds |
| `c2ba747` | Skips other-team, product and degree-only mentions; labels stated language requirements |
| `616ca5f` | Narrow Procurement fix; job title passed to the extractor |

- 18 files, about 1,220 lines added and 310 removed, mostly in `packages/ats`.
- API: each skill now also carries `id`, `type` and `kind`. Existing fields stay.
- Admin job page: skills grouped by kind instead of category.
- No database schema or dependency changes. Skills are worked out when jobs are requested, not stored, so reverting the merge undoes everything.

## Test status

Typecheck passes in all packages. Tests: ats 345/345, database 2/2, api 20/20. Admin production build passes. The branch is 0 commits behind `main` and a trial merge has no conflicts. There is no automated CI, so these were run locally.

## Known risks

| Risk | Evidence |
|---|---|
| No human-labelled accuracy figure | All accuracy checks are AI judgements on samples |
| Rules were written from the same 19,605 jobs | New postings may do worse |
| Procurement below 9 in 10 | 24 of 30 |
| CRM and Inventory Management | 18 of 20 and 20 of 20, before the Procurement change |
| Team, product or vendor names counted as skills | For example Databricks or ServiceNow in their own postings |
| Some degree wording still counted | "Post graduate qualifications in accounting" |
| Language requirement sometimes unlabelled | 142 jobs had English unspecified beside a word like "required" |
| Thin healthcare coverage | 8.6% of jobs had a non-soft skill at Wave 1 |
| Admin page never viewed in a browser | Type check and build only |
| Speed | About 1.3 ms per job at Wave 1; not measured since |

## Minimal human review, using the existing admin app

The admin app cannot record verdicts, so keep them in a spreadsheet. Run it locally: the API has no sign-in.

1. Check out the branch. Start `npm run dev -w @zobhira/api` and `npm run dev -w @zobhira/admin`.
2. On **Companies**, pick about 10 companies from different providers (leave out Workday). Open about 4 jobs each, mixing job families and experience levels. Include some that show Procurement, CRM or Inventory Management.
3. First check the page itself: groups appear, and colours are green (required), amber (preferred), grey (unspecified).
4. For each job, record: link, title, shown skills that are wrong, wrong colours, and skills the description asks for that are missing.
5. Pass if at least 9 in 10 shown skills are right. Look into any skill that is wrong in 3 or more jobs.

About 40 jobs is a smoke test, not a precise accuracy figure. These are live jobs, so most will be new to the rules.

For a repeatable score later, the existing scorer (`packages/ats/src/eval/score.ts`) reads a CSV with `title`, `full_description` and `human_skills_present`, and reports precision and recall.

## Merge, when approved

Merge with a merge commit so it can be reverted in one step, then rerun typecheck and tests on `main`.
