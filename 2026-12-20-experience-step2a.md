# Experience extraction, step 2A: structured requirements

2026-12-20. Branch `feat/experience-step2a` from `main` (`a0ebbce`), local commit `3bb254a`. **Not pushed, not merged.** Evaluated on the same 19,605 saved jobs, Workday excluded. All quality judgements are **AI judgements, not human-verified**.

## Summary

- Each job can now be turned into a list of experience requirements: minimum, maximum, required / preferred / unspecified, source (ATS field or description) and the exact field value or sentence.
- **13,170 jobs (67.2%)** yield at least one requirement. A maximum is found for 38.0%.
- **698 jobs** have an ATS field that disagrees with the description.
- **Nothing changes for users.** No schema, filter, classification or API change; the new function is not called by the API yet.
- Tests: ats 365, database 2, api 20, all passing. Typecheck passes.

## What it returns

`extractExperience(provider, job)` gives:

- `requirements`: one entry per statement. Separate statements stay separate.
- `conflicts`: ATS field against description, with both texts.
- `unreadFieldValues`: field values it could not read.

| Posting says | Min | Max |
|---|---|---|
| "0–2 years" | 0 | 2 |
| "3+ years" | 3 | none |
| "at least 2 years" | 2 | none |
| "up to 3 years" | none | 3 |
| "5-10+ years" | 5 | none |
| "2 years preferred" | 2 | none, preferred |

A bare "4 years" is recorded as a minimum of 4.

**Required** means the sentence says so (minimum, at least, must, required), or it sits under a requirements heading or an "Experience:" label. **Preferred** means the preference is attached to the years or they sit under a preferred heading. Everything else is **unspecified**, including ATS fields, which do not say how firm they are.

**ATS fields used:** Keka `experience`, Personio `yearsOfExperience`, Greenhouse custom "Experience Range" (several bands stay separate).

## Coverage

| Measure | Jobs |
|---|---|
| Any requirement | 13,170 (67.2%) |
| From an ATS field | 2,965 (15.1%) |
| From the description | 12,476 (63.6%) |
| From both | 2,271 (11.6%) |
| With a minimum | 13,150 |
| With a maximum | 7,449 |
| Maximum only | 20 |
| Has a "required" statement | 10,139 |
| Description statements all "unspecified" | 2,070 |
| Only preferred | 244 |
| More than one description statement | 3,433 |
| Nothing found | 6,435 |

Of the 6,435 with nothing, 2,773 have almost no description. Only 108 of the others have a figure followed by "years" anywhere in the text.

| Provider | Jobs | With a requirement | With conflicts |
|---|---|---|---|
| Oracle | 7,982 | 3,619 | 0 (no field) |
| SmartRecruiters | 4,552 | 3,397 | 0 (no field) |
| Keka | 3,336 | 3,252 | 666 |
| Greenhouse | 1,509 | 1,112 | 19 |
| Lever | 1,480 | 1,221 | 0 (no field) |
| Others | 746 | see `summary.json` | 13 (Personio) |

## Conflicts

A conflict means the field differs by a year or more from the description's largest non-preferred minimum, or from that statement's maximum.

| Type | Count | Of which another sentence agrees with the field |
|---|---|---|
| Minimum | 582 | 52 |
| Maximum | 311 | 15 |

About one in four Keka jobs with a field value has one, so **neither source should be treated as certain**. This count differs from step 1's 567, which compared minimums only.

## Quality review

Samples were drawn at random with a fixed seed.

**Records, 100 jobs:** 97 correct, 1 uncertain, 2 wrong. The wrong ones (a company anniversary read as experience, and a preference about a different experience) are fixed and tested. Judged from the first 100 characters or so of each sentence.

**Conflicts, 30 jobs:** 27 genuine; 3 compare the field with a narrower sub-requirement.

**Possible misses, 30 of the 108:** 9 real misses, 3 unclear bare figures, 18 correctly ignored.

| Cause of the 9 misses | Count |
|---|---|
| A degree or education length in the same sentence drops the whole sentence | 4 |
| Read as company history ("years of business analysis", "established customers") | 3 |
| Text glued together ("3–5 YearsEmployment") | 2 |

This suggests roughly 30 missed jobs among the 108. It does not measure misses written without a figure and "years".

**These nine causes also affect step 1, which is already on `main`.** They sit in the shared reading logic. I did not fix them here, because that would change experience levels.

## Performance

| | Result |
|---|---|
| Effect on the API today | none, it is not called |
| Extraction if it were enabled | about 0.3–0.4 ms per job |
| Largest company measured (2,430 Oracle jobs, short text) | 6 ms |
| Company with 1,865 jobs and full descriptions | about 0.46 s |
| Same company: skill extraction, which already runs | about 2 s |

In this run classification took about 0.4 ms per job, lower than the 1–1.3 ms reported after step 1; timings on this laptop vary. Calling extraction and classification separately reads each description twice. Computing once at collection time remains the better design.

## Step 1 check

The refactored reader gives the same minimum as before for all 19,605 jobs. One level differs from the step 1 report: a "Trainee" posting whose employment type is internship is classed as internship by the real code; the step 1 comparison had not passed the employment type. So the internship count there should read 247, not 246.

## Limitations

- Bands for different roles or degrees are listed, not linked to the role or degree.
- A record does not say whether it is total experience or experience in one skill.
- "Preferred" written far from the number gives "unspecified".
- Eight unusual field values were not read.
- Fresher wording without a number creates no record.
- No human-labelled reference set.

## Suggested next steps (not started)

1. Fix the three miss causes, with a before-and-after on levels, since it affects step 1.
2. Decide how conflicts should be shown.
3. Design storage, then compute once per job.

## Evidence

In `2026-12-20-experience-step2a-evidence/`: `summary.json`, `conflicts.csv`, `ai-judged-records.csv`, `ai-judged-conflicts.csv`, `ai-judged-possible-misses.csv`.
