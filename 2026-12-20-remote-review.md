# Review of 30 removed remote jobs

Date: 20 December 2026. No code was changed and nothing was merged.

## Result

| Verdict | Jobs | Share | From "likely limited" | From "unclear" |
|---|---|---|---|---|
| Eligible | 2 | 7% | 2 | 0 |
| Ineligible | 12 | 40% | 7 | 5 |
| Unclear | 16 | 53% | 7 | 9 |
| **Total** | **30** | | **16** | **14** |

* **2 jobs were wrongly removed.** Both are at ClassDojo, whose postings say they hire regardless of location. The current exception misses that wording.
* **A sample of 30 is small.** 2 of 30 suggests roughly 2% to 21% of the 158 jobs (95% interval), that is, about 3 to 33 jobs.
* **Over half cannot be decided from the posting.** Publishing them would be a guess; so is removing them.
* Of the 105-job "likely limited" group, pay, benefits and hours alone did not show a US-only rule. Where a job is marked ineligible, the posting states or implies a place requirement.

## Method

* 30 jobs drawn at random (fixed seed, `sample30.ts`) from the 158 jobs: 105 "likely limited" and 53 "unclear".
* Each full description was read, plus the source's location fields. Paragraphs repeated across one company's postings were read once, and decisive phrases were then confirmed by search in each job's own text.
* **Eligible:** the posting says people may work from anywhere, or otherwise includes India.
* **Ineligible:** the posting requires a place, region or presence that India does not meet.
* **Unclear:** neither.
* US pay, US benefits and US working hours were not treated as a limit.
* The source's country field alone was not treated as a limit either; it is recorded in the CSV.

## Eligible

| # | Company | Job | Evidence | Note |
|---|---|---|---|---|
| 20 | ClassDojo | Principal Enterprise Onboarding Manager | "We are a distributed company, so we hire regardless of location, as long as you are willing to have significant hours overlap with one of the Americas time zones." | Night hours from India; at least one trip a year to visit US districts; pay is given only for US states |
| 27 | ClassDojo | Head of Accounting (Controller) | "we hire regardless of location, as long as you are willing to have significant hours overlap with one of the Americas time zones." | Night hours from India; pay is given only for US states; 12+ years role |

## Ineligible

"Implied" means the requirement follows from the posting but is not stated as a country rule.

| # | Company | Job | Evidence | Strength |
|---|---|---|---|---|
| 4 | Pylon | Account Manager | "Location: Remote, anywhere in the U.S." | Explicit |
| 5 | runway-ml | Support Specialist, Creative Enterprise Tier 3 | "Open to hiring remote across the west coast" | Explicit |
| 12 | Bree | Machine Learning Engineer, Underwriting | "Remote-first during the winter", "Free lunch provided in office daily". Built for Canadians. | Implied |
| 13 | Vitalize | Solutions Engineer, Clinical & EHR Systems | "Location: Anywhere in the US with ad hoc travel to customer sites." | Explicit |
| 14 | Kalshi | State (Regional, West) | "be the person on the ground in your region... across CA, OR, WA, ID, MT, WY, AK, and HI" | Explicit |
| 15 | Vetcove | Senior Software Engineer | "100% remote within the USA" | Explicit |
| 17 | Vetcove | Clinic Sales Manager | "100% remote within the USA" | Explicit |
| 21 | Lemonade | Agency Partner Manager-Midwest Region | "Based in the Midwest, with a working knowledge of the P&C market." | Explicit |
| 23 | Vitalize | Enterprise Solutions Consultant, WFM | "Location: Anywhere in the US with 40-50% travel to customer sites." | Explicit |
| 24 | Lemonade | CLX Car Advocate, File Owner | "we cannot consider applicants from these states: ..."; needs a claims adjuster licence; "unable to sponsor applicants for work visas". | Implied |
| 26 | runway-ml | Scaled Success Account Manager | "Open to hiring remote across the US" | Explicit |
| 28 | Vetcove | Associate Account Manager | "100% remote within the USA" | Explicit |

## Unclear

| # | Company | Job | Evidence | Note |
|---|---|---|---|---|
| 1 | Reacher | Social Media Marketer | "Our team of 35 works across the US, Europe, and Asia." No location limit or permission stated for the role. | Leans open |
| 2 | Vetcove | Associate Product Manager | Pay "across the U.S."; "we are unable to sponsor work visas". No stated location limit in this posting. | Other Vetcove postings say "within the USA"; this one does not |
| 3 | runway-ml | Sr./Staff Product Designer, Growth | "the provided range is the expected salary for candidates in the U.S. Outside of those regions, there may be a change in the range". No countries named. | Allows candidates outside the US, but not stated which |
| 6 | Verse Medical | Medical Review Nurse | No location statement. Work concerns US Medicare rules. |  |
| 7 | runway-ml | Research, Motion Designer | Same pay paragraph as #3; source also lists Seattle, New York and San Francisco. |  |
| 8 | AIOS | Product Manager - Engagement | "fully remote... work async in the timezone of your choice, provided you have sufficient overlap with European and US time zones". Source lists US, EU and UK locations only. | Leans open; needs late-night overlap |
| 9 | Pylon | Technical Oversight - Underwriting | No location statement. Requires US mortgage underwriting experience. |  |
| 10 | Eloquent AI | Senior Software Engineer, Full-Stack | "Headquartered in San Francisco with a global footprint". Nothing on where the role can be done. |  |
| 11 | Tavus | Software Engineer, Infrastructure | No location statement. Source marks the role Hybrid and lists San Francisco. | Hybrid flag suggests office attendance |
| 16 | Bloom | Sr. Performance Marketing Manager / Uresta | No location statement. Source country is Canada; recruiter-placed role for a Canadian-founded company. |  |
| 18 | runway-ml | Member of Technical Staff, Applied Research Scientist | Same pay paragraph as #3. No location limit stated. |  |
| 19 | AIOS | Head of Performance Creative at AIOS | "work async in the timezone of your choice - as long as you're around until midday Pacific Time for calls". Source lists US and UK locations only. | Leans open; needs late-night overlap |
| 22 | Vetcove | Controller | Pay "across the U.S."; requires US GAAP. No stated location limit in this posting. |  |
| 25 | Harvey | GTM Technology Product Owner - Quote to Cash | No location statement. Pay in USD. |  |
| 29 | runway-ml | Research Science Manager, Foundation Models | Same pay paragraph as #3. No location limit stated. |  |
| 30 | Bloom | Creative Strategist (Paid Creative & Brand Cohesion) / Uresta | No location statement. Source country is Canada. |  |

## What this means for the filter

* All 11 ClassDojo jobs among the 356 removed contain the same sentence ("we hire regardless of location"), checked by search. Only 2 of them were read in full here.
* A possible addition to the exception: "we hire regardless of location". Its time-zone condition ("Americas") would need thought, because the current rule treats time-zone limits as overriding. **Not implemented.**
* The "unclear" jobs need a product decision: hide them, show them, or show them marked "location not confirmed".

## Limitations

* One reviewer (an AI), not checked by a person.
* Based on the descriptions saved on 19 December. The live pages and application forms were not opened, and they may state limits the description does not.
* Visa, tax and employment-law ability to hire in India was not assessed.

Evidence: `2026-12-20-remote-review-evidence/review30.csv`.
