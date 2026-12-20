# Skill extraction fixes (20 December 2026)

Follows the [skill extraction audit](2026-12-20-skill-extraction-audit.md). Workday is excluded. No skills were added to the dictionary, no AI service was introduced and the database schema is unchanged.

**Status:** commit `a6228cc` on the local branch `fix/skill-extraction`. Not pushed, merged or deployed.

**How far to trust this.** Before/after counts come from running old (`main`) and new code on the same 19,605 saved public jobs. Sample verdicts are AI judgements, not human-verified. No accuracy figure is claimed.

## What changed

1. **Text cleanup.** HTML entities are decoded (including twice-escaped markup) before matching. Words split by formatting tags are rejoined, and block tags become line breaks.
2. **Ambiguous names** count only when the surrounding text supports them: Go, C, R, Swift, CSM, and also Express, Unity, Excel, REST, Spark, Spring and CPA.
3. **Required / preferred** is set only from a clear heading ("Requirements", "Must have", "Nice to have", "Preferred Qualifications"...), an inline label ("Nice to have: ...") or a clear sentence ("Docker is a plus"). Otherwise it is **unspecified**. The value `optional` is renamed `preferred`.
4. **Admin app** shows required in green, preferred in amber, unspecified in gray.
5. **Tests** added for each case. Some older tests expected "required" with no evidence, or "a plus" to have no effect; they now expect the new behaviour.

## Checks

Type check passes for all four workspaces. Tests: ats 315/315, database 2/2, api 20/20.

## Before and after (same jobs)

| Measure | Before | After |
|---|---|---|
| Skill matches | 83,945 | 82,422 |
| Jobs with any skill | 76.7% | 76.4% |
| Jobs with a non-soft skill | 59.0% | 56.7% |
| Jobs whose skill list changed | - | 2,112 |
| Matches removed / added | - | 2,004 / 481 |

**Coverage fell on purpose:** jobs that only had a false match now show none. In the jobs checked for Ashby and Rippling, the lost skills came from text such as "Go To Market", "C-level", "Swift Ventures", "swift resolutions" and "the rest of the team".

| Term | Jobs before | Jobs after |
|---|---|---|
| C | 896 | 382 |
| REST API | 1,458 | 1,036 |
| Excel | 2,478 | 2,300 |
| Go | 618 | 428 |
| Unity | 179 | 11 |
| Apache Spark | 515 | 392 |
| R | 257 | 152 |
| Express.js | 133 | 36 |
| Swift | 102 | 16 |
| Certified ScrumMaster | 103 | 40 |

The added matches are skills that entities or split words had hidden.

## Required / preferred

| Label | Matches after |
|---|---|
| required | 13,400 |
| preferred | 7,949 |
| unspecified | 61,073 |

Before, every match was "required" or "optional". Now about three in four are "unspecified". That is the intended trade: fewer labels, each tied to something written in the posting. Transitions are in `requirement-transitions.csv`.

## Sample checks

| Sample | Size | Result |
|---|---|---|
| Removed matches | 115 | 110 correctly removed, 1 wrongly removed ("(Py)Spark"), 4 not judged (no excerpt) |
| Added matches | 30 | 30 plausible |
| "required" labels | 30 | all had a visible cue; 1 was on a wrongly matched skill ("Electronics & Communication") |
| "preferred" labels | 30 | all had a visible cue |

A visible cue does not prove the label is right. Samples are small.

## Still open

- A required or preferred section continues until the next recognised heading. A plain-text heading that is not recognised lets the label run into unrelated lines.
- Unrecognised headings such as "Qualifications" or "What you'll need" give "unspecified", even where a reader would infer "required".
- Context rules can reject a real mention that has no supporting words nearby.
- Other wrong senses remain (for example "Networking", "Leadership", "Android phone", "quality assurance", "agile").
- Negation ("no Python experience needed") is still extracted.
- A person still needs to label a set of jobs before accuracy can be measured.
- API consumers must accept the new values `preferred` and `unspecified`; only the admin app uses them today.
