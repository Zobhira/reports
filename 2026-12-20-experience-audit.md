# Experience extraction audit

2026-12-20. Read-only audit of `main` (`b5a4019`). **No code, database or dependency changes.** Workday excluded.

Data: 19,605 India-eligible jobs from the saved 20 December run. Accuracy findings are **AI judgements, not human-verified**.

## Summary

1. **Zobhira produces a level, not experience data.** Each job gets one of six labels. Only 15% of jobs (Keka, Personio) carry minimum years from the source, and 11% a maximum. Nothing is extracted as min, max, required or preferred from descriptions.
2. **The label often contradicts the posting.** In a random sample of 120 jobs, 77 stated years. The label matched in 43 (56%) and contradicted it in 28 (36%).
3. **The biggest cause: title words beat stated years.** "Senior", "Lead" or "Manager" makes a job senior even when it asks for 2 years. **2,473 jobs** are labelled senior while stating a minimum of 5 years or less. That is about a third of the 7,666 jobs stating 0–5 years, the audience Zobhira serves.

## How it works today

One function, `classifyExperienceLevel`, stops at the first rule that applies:

| Order | Rule | Jobs decided |
|---|---|---|
| 1 | Title says intern or trainee | 380 |
| 2 | Title says fresher or graduate | 14 |
| 3 | Title says Director, Principal, Staff, VP, Chief | 1,511 |
| 4 | Source years field | 2,715 |
| 5 | Source level label (SmartRecruiters) | 1,965 |
| 6 | Title says senior, lead, manager, architect | 6,716 |
| 7 | Title says junior or campus | 172 |
| 8 | Smallest "N years" found in the description | 3,150 |
| 9 | Title level suffix (I, II, III) | 161 |
| 10 | "Freshers welcome" wording | 26 |
| 11 | Nothing found | 2,795 |

Buckets: up to 1 year fresher, 2–3 junior, 4–5 mid, 6 or more senior.

Result: senior 9,762, junior 3,586, unclear 2,795, fresher 1,691, mid 1,386, internship 385.

**Limitations:** rules 5 and 6 run before the description is read; no min, max or preference is kept; months and number words are not read; `maxExperienceYears` and Greenhouse's "Experience Range" field (33 jobs) are not used.

## What the data contains

| Measure | Jobs | Share |
|---|---|---|
| Minimum years from a source field | 2,935 | 15.0% |
| Maximum years from a source field | 2,203 | 11.2% |
| Years stated as a requirement in text (approximate) | 10,878 | 55.5% |
| A minimum from either | 11,850 | 60.4% |
| of which a range in the text | 5,635 | |
| of which more than one different minimum | 1,989 | |

## Random sample of 120

| AI verdict | Jobs |
|---|---|
| Label matches the stated years | 43 |
| Label contradicts the stated years | 28 |
| Source field and description disagree | 5 |
| Stated years missed | 1 |
| No years stated; label guessed from title or source label | 20 |
| No years stated; correctly "unclear" | 23 |

Causes of the 28 contradictions: title seniority word 20, source level label 6, reading the wrong number 2.

## Findings by topic

**Minimum, maximum and ranges.** Today the smallest number anywhere is taken. "10 years, including 2 years leading a team" becomes 2. On 68 sampled postings, the minimum I read matched the **largest** required minimum in 65, the first in 63 and the smallest in 56. This comparison uses the same sample it was judged on, so it is not an independent test.

**Missed requirements.** Few in number. 2,795 jobs are unclear: 1,522 have almost no description (mostly Oracle), and only about 40 state months or number words that are not read ("Minimum of three years"). Most of the rest state no number.

**False positives.** Ages, company history and contract lengths are sometimes read as experience: "Age limit: maximum 28 years" gives senior. This affects dozens of jobs, not hundreds.

**Required and preferred.** Not distinguished at all. Explicit preference on the years ("3 years preferred", "preferably 5 years") appears in about 96 jobs. A "preferred" elsewhere in the same sentence usually refers to an industry or certificate: in 15 such cases checked, only 1 was about the years.

**Fresher.** 530 jobs state a minimum of 0. **770 jobs are labelled fresher although they ask for 1 year**, which a new graduate may not have. 116 jobs with fresher-friendly wording are labelled mid or senior, often because of the title ("0–3 years" under "Senior Associate").

**Internships.** 385 labelled, from the title only. 169 of them say "trainee" or "apprentice" without "intern"; many may be paid entry jobs.

**Contradictions.** 235 jobs have a source field and description differing by 2 years or more (approximate; some are misread text). Example: field says 8, description says "6+ years".

**Ambiguous wording.** "Experienced", "relevant experience" and similar with no number. These should stay "not stated".

## By provider

| Provider | Jobs | Source years | Years in text | Unclear | Senior |
|---|---|---|---|---|---|
| oracle | 7,982 | 0% | 38.6% | 25.9% | 56.0% |
| smartrecruiters | 4,552 | 0% | 66.2% | 4.0% | 51.8% |
| keka | 3,336 | 87.1% | 66.5% | 1.0% | 19.9% |
| greenhouse | 1,509 | 0% | 65.9% | 19.2% | 63.3% |
| lever | 1,480 | 0% | 72.6% | 8.4% | 63.5% |
| recruitee | 345 | 0% | 59.7% | 20.3% | 39.7% |
| ashby | 224 | 0% | 67.4% | 9.8% | 57.6% |
| others | 177 | | | | see `by-provider.json` |

## By job family (from the title, approximate)

| Family | Jobs | Years from either | Unclear |
|---|---|---|---|
| Software and data | 3,694 | 73.9% | 11.1% |
| Product, project and analysis | 1,828 | 64.4% | 12.5% |
| Sales and business development | 1,410 | 70.6% | 6.0% |
| Finance and accounting | 1,400 | 58.8% | 13.9% |
| Core engineering and manufacturing | 1,229 | 60.6% | 18.7% |
| Operations and supply chain | 1,021 | 62.5% | 14.2% |
| Healthcare | 1,019 | 13.8% | 49.8% |
| Administration | 954 | 56.5% | 4.4% |

The rest are in `by-family.json`.

## Recommended strategy for the first version

Keep it rule-based, with no AI service.

**Keep a small record per job:** minimum years, maximum years, required or preferred, fresher eligible (yes, no, unknown), internship, where it came from, the source sentence, and a conflict flag.

**Order of trust:**
1. The source's years field. Flag it when the text differs.
2. Years in the description: skip age, company history and contract sentences; read months and number words; keep both ends of a range; take the largest required minimum.
3. Clear fresher wording.
4. Title and source level labels only when no number exists, marked as a guess.
5. Otherwise "not stated". Never invent a number.

**Level:** derive it from the minimum years. A title word must not override a stated number. Director, VP and Principal can still mean senior.

**Preferred:** only when the wording is attached to the years or sits under a preferred heading.

**Suggested order of work**
1. Let stated years outrank soft title words and source labels. This addresses most of the contradictions found, and is a small change. About 2,300 jobs would leave "senior".
2. Extract min and max with the source sentence.
3. Add fresher, preferred and conflict flags.

Each step needs before-and-after results and a fresh sample. Step 1 alone relies on today's smallest-number reading for jobs without a source field, so it should use the largest-minimum rule at the same time.

## Decisions for you

- **Is "1 year required" a fresher job?** I recommend no: fresher means 0 years.
- **Are "trainee" jobs internships?** I recommend counting them as fresher unless the posting says internship.
- **Source field or description when they differ?** I recommend the source field, with the conflict flagged.

## Limits of this audit

- The sample was judged from titles and sentences containing years or months, not full descriptions. Misses phrased another way are undercounted.
- Text counts come from a measurement script that is itself imperfect.
- One snapshot of listings; no human-labelled reference set.

## Evidence

In `2026-12-20-experience-audit-evidence/`: `summary.json`, `by-provider.json`, `by-family.json`, `random-sample.csv` (120 rows with verdicts), `issue-examples.csv` (candidate examples by issue; not all confirmed).
