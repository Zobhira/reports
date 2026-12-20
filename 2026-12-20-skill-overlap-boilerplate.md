# Skill extraction: overlapping names and company boilerplate

2026-12-20. Prepares the engine for the proposed taxonomy. Workday excluded.

**Status: waiting for approval.** Code commit `6167142` is on the local `fix/skill-extraction` branch. It is **not pushed and not merged**. No skills were added and the database schema is unchanged.

## What changed

**Overlapping names.** Before, any match inside a longer match was dropped. Now it is dropped only when symbols glue it into the longer name.

| Text | Reported |
|---|---|
| SQL Server | SQL Server and SQL |
| Azure DevOps | Azure DevOps, Azure and DevOps |
| React Native | React Native and React |
| C++ | C++ only |
| NoSQL, QA/QC | the longer name only |

SQL Server and Azure DevOps are not in the live dictionary yet, so they are tested with a small test-only dictionary. This replaces the `alsoCounts` field the taxonomy design proposed for this problem.

**Boilerplate.** Skills are no longer read from:
- company sections ("About us", "Who we are", "Our values") and benefits sections ("What we offer", "Perks");
- equal-opportunity, privacy and recruitment-fraud notices;
- single sentences with clear company, legal or fraud wording, wherever they appear.

When an "About …" section opens a posting, it ends at the first line that no longer talks about the company. Many postings go straight from the intro into the duties with no heading.

## Before and after (same 19,605 saved public jobs)

| Measure | Before (`a6228cc`) | After (`6167142`) |
|---|---|---|
| Skill matches | 82,422 | 80,555 |
| Jobs with any skill | 76.4% | 76.1% |
| Jobs with a non-soft skill | 56.7% | 56.2% |
| Jobs whose results changed | | 1,587 |
| Skills removed / added | | 1,915 / 48 |
| Jobs that lost every non-soft skill | | 91 |
| Time per job | about 0.8 ms | about 1.0 ms |

Coverage falls because matches from company text are gone. Most removed: Leadership 400, Collaboration 324, Creativity 204, Communication 193, Machine Learning 141, Agile 119.

All 48 additions come from the overlap fix (CSS 17, React 13, Ruby 12, AWS 2, Project Management 2, Kubernetes 1, Azure 1). 61 skills changed label, 56 of them from unspecified to preferred.

## How accurate (AI judgement, not human-verified)

- **Removals:** a fresh random sample of 100, drawn after the rules were finished: **98 company, benefits or notice text, 2 wrong**. Both wrong ones are job duties (`review-removed.csv`, rows 46 and 90).
- **Additions:** 40 of the 48 were read; all were real mentions.
- Earlier samples were used to tune the rules, so they are not counted as accuracy.
- The sample does not show how much company text is still being read.

## Known limits

- **Company text still gets through.** Seen in repeated lines: two founder biographies at one company, one "global team" paragraph repeated in 473 jobs, and several intros with no recognisable wording.
- **Some job text is still skipped.** For example a duty under a heading that looks like a company topic (diversity, benefits).
- **Text with no line breaks or punctuation** is left as it is, so its boilerplate is still read.
- **Rules are tied to English wording** and to the postings saved here.
- 263 jobs have more than 60% of their text skipped. In the ones checked, mostly KPMG, a long company intro and policy sit around a short job description. Not all 263 were read.

## One decision for you

Certification titles now also report their subject: "Project Management Professional" gives Project Management, and "AWS Certified Solutions Architect" gives AWS. It affects 6 matches. I recommend keeping it.

## Checks

Typecheck passes for all four packages. Tests: ats 324/324 (9 new), database 2/2, api 20/20.

## Evidence

In `2026-12-20-skill-overlap-boilerplate-evidence/`: `summary.json`, `test-results.json`, `coverage-by-provider.csv`, `changed-terms.csv`, `changed-jobs.csv`, `review-removed.csv`, `review-added.csv`, `repeated-lines-still-read.csv` (repeated lines that are still read; includes genuine job lines).
