# India eligibility: strict policy (20 December 2026)

Code: branch `fix/india-filter`, commit b160792. **Not merged.** Workday is excluded from every figure.

**Accuracy figures here come from labels written by the same AI that wrote the rules. Nobody has verified them. Treat them as a consistency check, not as measured accuracy.**

## Policy

| Status | Meaning | Public |
|---|---|---|
| Eligible | The job is physically in India, or is remote and explicitly allows working from India | Yes |
| Ineligible | Foreign on-site or hybrid (also with relocation or visa support), or remote restricted to places without India | No |
| Unclear | Remote without enough evidence, conflicting information, or a place that cannot be told | No, kept for admin review |

## Result

Same 46,128 saved jobs (collected 19 December), before (f26629f) and after.

| | Before | After |
|---|---|---|
| Eligible | 19,239 | 19,512 |
| Ineligible | 22,464 | 25,284 |
| Unclear | 4,425 | 1,332 |
| Public | 19,226 | 19,499 |

Moves: unclear to ineligible 2,854, unclear to eligible 283, ineligible to unclear 40, eligible to ineligible 6, eligible to unclear 4.

The gap between Eligible and Public is placeholder postings, which are hidden.

## What was fixed

- **UK and other foreign towns:** a hand-written list plus UK postcodes. Most of the 2,854 jobs that left Unclear are foreign on-site or hybrid jobs.
- **Worldwide:** "World Wide" and "World-Wide" are read as worldwide. This accounts for most of the 283 newly eligible jobs.
- **Indian names:** former names, other spellings, more cities, and prefixes such as `IN_Bangalore`.
- **No location field:** a "Location: …" line in the description is used.
- **Hybrid, In-Office, Distributed:** treated as a work style, not a place. The job's other listed locations decide.
- **Foreign on-site or hybrid:** ineligible even when the posting says it is open worldwide or offers a visa.
- **Office abroad listed under several countries including India:** no longer eligible from the country list alone.

Each job now carries a status, a reason code, a reason and the quoted evidence. Nothing is stored yet, because there is no jobs table.

| Reason code | Status | Meaning |
|---|---|---|
| IN_LOCATION, IN_COUNTRY, IN_ALTERNATE_LOCATION, IN_DESCRIPTION_LOCATION | Eligible | India named by the location/title, source country, another listed location, or a location line |
| REMOTE_OPEN | Eligible | Remote and explicitly open to India |
| EXCLUDES_INDIA | Ineligible | The posting excludes India |
| FOREIGN_ONSITE | Ineligible | Outside India and not remote |
| FOREIGN_RESTRICTION | Ineligible | Remote or stated restriction that leaves India out |
| CONFLICT | Unclear | Statements disagree |
| REMOTE_NO_EVIDENCE | Unclear | Remote, nothing about India |
| PLACE_UNKNOWN | Unclear | Where the job is done cannot be told |

## Checks

Typecheck passes. Tests: ats 296/296, database 2/2, api 20/20. New regression tests cover conflicting locations, visa sponsorship, relocation, worldwide remote wording, UK towns and Indian spellings.

## Accuracy check

Two samples, both weighted to the full data:

- **Fresh 200:** drawn after the rules were written, excluding earlier samples, weighted towards jobs that changed, and labelled from excerpts without seeing the classifier's answer. After labelling, three fixes were made (below), so these final figures are slightly favourable.
- **Earlier 500:** used to design this change, so **not independent**. One adjustment for the new policy: relocation-only and visa-only jobs labelled Unclear count as Ineligible. The frozen labels were not edited.

| Sample | Version | Agreement | Eligible precision / recall | Ineligible precision / recall | Unclear precision / recall |
|---|---|---|---|---|---|
| Fresh 200 | before | 91.4 | 96.7 / 98.2 | 99.8 / 86.3 | 23.6 / 96.2 |
| Fresh 200 | after | 98.1 | 96.7 / 99.6 | 100 / 97.0 | 82.6 / 99.4 |
| Earlier 500 | before | 92.2 | 100 / 98.4 | 99.0 / 88.0 | 21.3 / 80.3 |
| Earlier 500 | after | 98.9 | 99.9 / 99.8 | 98.9 / 99.4 | 80.2 / 74.9 |

Fixes made after the fresh sample was labelled: the several-countries case, a "Location:" line naming India that disagrees with a foreign location field, and ", in office" being read as the country code IN.

## Remaining false positives (public but should not be)

- **Hudson Manpower, "Android Developer … USC and GC's":** a US hybrid job for US citizens only, but one of its listed locations is Naigaon, India. It is still eligible. Proposed fix: when the main location is foreign and the posting requires US citizenship, mark it Unclear.
- Two other "public" disagreements (BrandStory Bengaluru, The Hans Foundation Ghaziabad) are labelling mistakes: the location line was missing from the excerpt, and the classifier is right.

## Remaining false negatives (hidden but should not be)

- **Wikimedia remote jobs:** the posting lists the countries it hires in, including India ("Countries: …, India, …"). The rule does not read that list. These are Unclear, so they are kept for review. Proposed fix: read an explicit country list.
- **No location field, India only mentioned in prose** (for example Teachmint "on-site role in Bengaluru"): left Unclear.
- **Conflicting listings** (for example Welocalize "United Kingdom" plus "Remote, Worldwide"): Unclear by policy, though an admin may decide they are open.

## Unclear jobs left (1,332)

| Reason | Jobs |
|---|---|
| Conflicting information | 800 |
| Remote, no evidence | 316 |
| Place cannot be told | 216 |

Agency (571) and Welocalize (104) are the largest groups: the same job is listed under one country and also as worldwide remote. **Deciding how to treat this pattern is the single biggest review item.**

## Decisions for you

1. **Remote job tagged with one foreign country and nothing else** ("Remote, United States"). Your policy does not say this outright. It is kept as Ineligible. Of all ineligible jobs, 6,493 are restrictions read from the location field alone, and this group is part of that number.
2. **Binance "Asia" with source country Singapore:** now Ineligible because it is not marked remote.

## Limitations

- SmartRecruiters and Oracle jobs that the old rules ruled out before fetching details were never saved (47,817 in the earlier audit), so their classification cannot be checked.
- The stricter rules will also skip the detail fetch for more jobs in future runs.
- Town lists are hand-written and incomplete. A new foreign town will show up as Unclear, not as public.
- Sample excerpts are not the full posting text.

## Files (`2026-12-20-india-strict-policy-evidence/`)

- `counts-by-provider.csv`: before and after per provider
- `changed-jobs.csv`: every job whose status changed, with reason code and evidence
- `unclear-jobs.csv`: the review queue
- `reason-codes.csv`: counts per code
- `fresh-sample-200.csv`, `fresh-sample-labels.txt`: the fresh sample
- `disagreements.csv`: every disagreement in both samples
