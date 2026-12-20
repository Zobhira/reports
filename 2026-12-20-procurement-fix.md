# Narrow Procurement fix: implementation

2026-12-20. Implements the [proposal](2026-12-20-procurement-fix-proposal.md). Workday excluded.

**Status: waiting for approval.** Local commit `616ca5f` on `fix/skill-extraction`. **Not pushed, not merged.** No new skill, database change or AI service.

Before = `c2ba747`. After = `616ca5f`. Same 19,605 saved public jobs.

## Result

| Measure | Count |
|---|---|
| Jobs with Procurement | 678 before, 654 after |
| Removed | 26 |
| Added back | 2 |
| Procurement labels changed | 3 (unspecified to required) |
| Jobs where any other skill changed | 0 |

**Procurement does not meet the 9-in-10 bar.** A fresh sample of 30 remaining matches: **24 correct, 5 wrong, 1 ambiguous** (AI judgement, not human-verified). Keep it flagged.

This is not directly comparable with the earlier 13 of 20: it is a different draw, and the judging is not independent. The fix removes only 26 of 678 matches, so it cannot account for a large change.

## The rule

A mention is dropped when it follows a phrase about dealing with people ("coordinate with", "relationships with", "report ... to" and similar), Procurement is not the purpose ("vendors for IT procurement"), and the sentence has no experience, knowledge or duty wording. The job loses the skill only if every mention fails.

The job title is now passed to the extractor. It is used only for Procurement: a procurement, purchasing, sourcing or buyer title keeps a match that would otherwise be dropped, without giving it a required or preferred label. It never adds a skill that the description does not mention. Recruiting "talent sourcing" and media buyers are excluded. The title argument is optional, so existing callers work unchanged.

101 matched jobs have such a title. **On these saved jobs the safeguard changed no result**: every one of them would have kept Procurement anyway. It is covered by tests only.

## Differences from the proposal

- **Experience wording now also overrides the two older team rules.** One of them dropped "Experience working with procurement teams is required". This adds back 2 matches and explains the 3 label changes.
- "on", "about" and "around" count as purpose words, as well as "for", "regarding" and "address".
- The title safeguard also covers the older removals, including degree-only mentions.

## Removed matches and possible false negatives

All 26 removals were read: 23 judged correct and 3 borderline. None was judged clearly wrong.

| Borderline removal | Why it could be a loss |
|---|---|
| Hub Coordinator | Supply chain role that works with procurement teams |
| Senior Controllership Associate | Resolves purchase-order bottlenecks with Procurement |
| Incoming Materials Engineer | Coordinates qualification of new components with procurement |

- Procurement work described only through a "coordinate with" sentence, with no duty or experience word, will be dropped.
- Wording such as purchase orders, tenders or vendor selection does not protect a match. `removed-matches.csv` shows where those words appear.
- The five removals judged wrong in the proposal are now kept, and each has a test. The rule was adjusted to them, so this is not independent evidence.

## Remaining false positives in the sample

| Type | Example |
|---|---|
| Teams in a "coordinate ... from" or plain list | "Coordinate cross-functional inputs from Engineering, Projects, Procurement" |
| "Coordinate with A, B, procurement" followed by a long list | A senior technical role naming eight teams |
| "Partner with Procurement" kept by another mention | An accounts payable analyst |
| Clients or buyers | "B to B clients including procurement, meeting planners"; ads that "target procurement buyers" |

## Checks

Typecheck passes. Tests: ats 345/345 (6 new), database 2/2, api 20/20. The API and the two command-line scripts now pass the title; no page was viewed in a browser.

## Recommendation

Push this as a small, safe gain and stop tuning Procurement by wording. Getting to 9 in 10 needs a person to label a sample first.

## Evidence

In `2026-12-20-procurement-fix-evidence/`: `summary.json`, `removed-matches.csv`, `added-matches.csv`, `label-changes.csv`, `remaining-sample.csv`.
