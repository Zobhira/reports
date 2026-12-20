# Skill extraction: Wave 1 follow-up

2026-12-20. Workday excluded.

**Status: waiting for approval.** Local commit `c2ba747` on `fix/skill-extraction`. **Not pushed, not merged.** No database change, new skill or AI service.

Before = `89b057f` (pushed Wave 1). After = `c2ba747`. Same 19,605 saved public jobs.

## Result

| Measure | Count |
|---|---|
| Matches removed | 258 |
| of which degree subjects only | 173 |
| of which other teams or the employer's product | 85 |
| Matches added | 0 |
| Required/preferred labels changed | 193 |
| English: unspecified to required | 151 |
| English: unspecified to preferred | 19 |

## What changed

1. **Teams and products** (CRM, Inventory Management, Procurement): a mention is skipped when it is plainly another team ("work with Product and CRM teams", "IT, procurement, legal and compliance") or a feature in a list describing the employer's product. It is kept when the sentence speaks of experience, knowledge or duties.
2. **Degree subjects**: "Bachelor's degree in Accounting" no longer counts. The skill stays when the description also mentions it as experience or work. Certifications are not affected.
3. **Languages**: "required", "mandatory", "a must", "preferred" and similar apply when they are about the language itself. "Languages other than English are a plus" and "Hindi (preferred)" do not label English.

## Accuracy of what remains (AI judgement, not human-verified)

20 remaining matches sampled per skill:

| Skill | Correct | Wave 1 sample (10 each) |
|---|---|---|
| Inventory Management | 20 of 20 | 7 of 10 |
| CRM | 18 of 20 | 8 of 10 |
| **Procurement** | **13 of 20** | 8 of 10 |

**Procurement still misses the 9-in-10 bar.** The samples are different draws, so 13 of 20 does not mean it got worse; the change only removes matches. It does mean the problem is larger than the first sample showed. Typical misses: "Work with Engineering, Procurement, Planning and Suppliers", "report shortages to vendors and procurement", clients or buyers described as procurement people, and product names.

Changed labels: of 40 sampled, 39 correct and 1 ambiguous ("Languages Preferred: English & Hindi (Mandatory)", labelled preferred).

## Legitimate matches lost

- **12 removed matches are in jobs whose title points to that skill**, mostly Accounting in accounts payable or receivable roles. The description names it only as a degree subject, so the rule does what was asked, but a reader might expect the skill. They are marked in `removed-matches.csv`.
- One team-rule removal is doubtful: "Partner with CRM, External Teams to design solutions and integrate Data Cloud", in a CRM-related role.
- The team and product removals were reviewed by distinct excerpt, and the degree removals in part (all other skills, a sample of Accounting). This was not every row.

## Remaining false-positive risks

- **Degree wording the rule misses**, such as "post graduate qualifications in accounting".
- **Team mentions** without a "collaborate with" style phrase or a department list, especially Procurement.
- **Product descriptions** written as ordinary sentences.
- **142 jobs** still have English unspecified in a sentence with a word like "required" or "preferred". Some are rightly unspecified ("additional languages are a plus"); others are requirements in wording the rule does not read ("you will be required to speak and write in English").
- The rules were written by looking at these same jobs. New postings may do worse.

Some required/preferred labels on other skills moved too. This happens where the dropped degree or team mention was the one in a requirement section.

## Checks

Typecheck passes. Tests: ats 339/339 (7 new, including cases that must keep matching), database 2/2, api 20/20.

## Recommendation

The degree and language changes are ready to merge with the risks above. Procurement needs a decision: accept it with the flag, switch it off, or approve one more narrow rule for "work with ..., Procurement" lists.

## Evidence

In `2026-12-20-skill-wave1-followup-evidence/`: `summary.json`, `removed-matches.csv`, `label-changes.csv`, `remaining-match-review.csv`, `label-review.csv`.
