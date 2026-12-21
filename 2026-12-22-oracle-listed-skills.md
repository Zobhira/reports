# Oracle employer-listed skills and teaser-only marker

2026-12-22. Branch `feat/oracle-listed-skills` (commits `1abb467`, `93b4827`), built on main `a412f54`. **Local only: not pushed or merged. No full Oracle re-collection was run.** Follows `2026-12-22-oracle-honeywell-investigation.md`.

## What was built

1. **Employer-listed skills are fetched.** The Oracle detail request now carries `expand=skills` (Oracle's supported child expansion; it returns the same data as `expand=all` for skills but is lighter). The list of skills stays in the job's raw response.
2. **Stored separately, with source.** New column `jobs.listed_skills` (JSON list, default empty; additive migration `20261222120000_job_listed_skills`, with a reversal script). Each entry: the employer's **original name**, `source` ("oracle"), Oracle's skill id, the section it was listed under, and `terms`. The text-extracted `skills` column is untouched and is still filled only from the description.
3. **Normalised where possible, original kept.** `terms` holds the dictionary skills the name maps to; names the dictionary does not know keep an empty list and stay under their own name. Examples: "Java Programming Language" gives Java; "Javascript Development" gives JavaScript; "ReactJS" gives React; "Git and Gradle/Kotlin" gives Git and Kotlin; "React, JAVA,Hibernet, spring boot. .NET" gives Java, React, Spring Boot, .NET; "Web Development", "JUnit" and "Design and Architecture" stay as listed, with no terms. Entries Oracle sends without a name (id only) are skipped here; the raw response keeps them.
4. **Never marked Required.** Listed skills carry no requirement level at all (the employer's list does not say required or preferred); a test checks that no entry contains "required" or "preferred".
5. **New quality marker `TEASER_ONLY_DESCRIPTION`**, separate from `NO_DESCRIPTION_FROM_SOURCE`: set when the detail request worked but holds no description, responsibilities or qualifications, so the stored description is only the list teaser. A job with no usable description at all keeps the old marker only. A failed detail request is not marked (the job keeps what it had). The Admin Panel has a label for it ("Teaser-only description"), so the existing quality filter and Dashboard counts pick it up.

**How it is wired:** both the listed skills and the marker are worked out from the stored raw response, so a later failed detail call or a partial update keeps what was stored, and the quality backfill can set the marker from stored data without calling Oracle. The employer skills join the job's change fingerprint **only when there are some**, so every job without them (all other providers, and Oracle jobs with no skills) keeps the fingerprint it had. The quality backfill now sets the exact set of markers (it used to know only one) and prints the teaser count.

## Verification

**Tests:** ATS 496 (12 new), database 2, API 46 pass; typecheck and admin build pass. New tests cover: name normalisation, unnamed and repeated entries, no requirement level, the teaser rule (empty, partial, failed, other providers), marker precedence, the connector's request and raw response, storing listed skills apart from text skills, **unchanged eligibility, experience level, text skills, description and history when listed skills are added**, an unchanged fingerprint without skills (and for non-Oracle providers), a quiet marker update that is not counted as an update, clearing the marker when full text arrives, a failed detail request keeping stored skills, the backfill, and the new migration's reversal.

**Live sample (real Oracle, compared with Neon).** 24 jobs from four tenants: Honeywell 10 (the four you named plus six more), eClerx 6, Vertiv 4, DP World 4. For every job the freshly fetched description, **experience level, eligibility verdict, text-extracted skills and experience requirements are identical to what Neon stored** (24 of 24).

The four Honeywell jobs:

| Job | Level / eligibility (unchanged) | Marker | Listed skills stored |
|---|---|---|---|
| Pune 160453 | fresher / eligible | **TEASER_ONLY_DESCRIPTION** | HTML; Java Programming Language (Java); Javascript Development (JavaScript); Object Oriented Software Development |
| Pune 163549 | junior / eligible | none (full text) | Git and Gradle/Kotlin (Git, Kotlin); JUnit; Java; ReactJS (React); Web Development |
| Bangalore 161543 | fresher / eligible | none | Core Java Programming (Java); Design and Architecture; Java Script Programming (Java) |
| Bangalore 162850 | junior / eligible | none | "React, JAVA,Hibernet, spring boot. .NET" (Java, React, Spring Boot, .NET) |

Pune 160453 still has no description text (Oracle has none), but it now carries its 4 employer skills and is marked as teaser-only. The text skills of the other three are as before.

**What changed in Neon (sample only, these 24 jobs, no history rows, no eligibility change):** the dry run and then a write of just the sample through the normal save path: 6 Honeywell jobs updated (those with listed skills) and 4 given the marker quietly; **eClerx, Vertiv and DP World: 14 of 14 unchanged**, because those jobs list no skills. Comparing every field before and after, only `listed_skills` and the quality markers changed. This means I did write to the Neon development database for those jobs (the column migration was applied there too). Nothing was closed or deleted, and no other job was touched. The review tables and everything else are as before.

**Performance (30 Honeywell detail calls, plain versus `expand=skills`, interleaved):** median 408 ms versus 416 ms per call, 90th percentile 453 versus 458 ms, total time equal within noise. The response is **18% larger** (median 8.5 KB to 10.9 KB; about 1.5 KB more per job), so a full Oracle collection would download about **12.6 MB more** across 8,310 jobs, with no extra requests. Storage: the new column costs about 8 bytes per job with an empty list (all 24,404 jobs together are under 200 KB, including the 6 populated ones).

## A correction to my earlier report

I wrote that the teaser marker would apply to "2,563 Oracle jobs". That was wrong. Of those, about 2,535 have no usable description at all (the detail is empty and so is the list teaser) and already carry `NO_DESCRIPTION_FROM_SOURCE`. The **teaser-only** marker applies to **28 jobs** in total on Neon (a dry run of the backfill gives 28; the sample write already set 4, and 24 more would be set), 18 of them Honeywell. The skills gap is the larger part of the fix: 6 of Honeywell's 18 empty-text jobs have employer skills.

## Notes and limits

- Employer-listed skills are recruiter-entered and uneven: some are clean ("JUnit"), some are free text (one Honeywell job lists a whole sentence about managing 7 to 10 people). Original names are kept as they are; only dictionary matches become terms.
- They are **not shown in the Admin Panel yet** and are not counted as the job's skills anywhere: the Jobs detail API and page read only the text skills. Showing them (as an "Employer-listed" group) is a small follow-up if you want it.
- The rest of the Oracle jobs get their listed skills only at their next collection (this is the full re-collection you asked me not to run). Jobs whose Oracle skills are empty stay unchanged and cost nothing extra.
- Other providers list structured skills too in some cases; none was changed.

## For your decision

1. Push and merge `feat/oracle-listed-skills`?
2. After merging: apply the teaser marker to the existing 24 remaining jobs with the quality backfill (`npm run quality:backfill -w @zobhira/ats -- --write`, which only sets markers), and/or run the Oracle collection to fill in listed skills?
3. Show employer-listed skills in the Admin job page?
