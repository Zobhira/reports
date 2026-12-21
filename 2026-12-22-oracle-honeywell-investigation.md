# Oracle connector: Honeywell "Software Engr I" jobs with missing description and skills

2026-12-22, main `a412f54`. **Read-only investigation. No code and no database data changed.** Live Oracle calls were a handful of single requests to Honeywell's public candidate-experience API, through the project's own HTTP client.

## Short answer

1. **The collector does fetch each job's full details**, not only the list preview. It calls Oracle's per-job detail resource for every job (Neon shows detail stored for all 8,310 Oracle jobs, none missing) and builds the description from the detail's Description, Responsibilities and Qualifications.
2. **For the jobs you saw, Oracle's own API returns no description text at all**, even when asked again live today. The collector then falls back to the short list teaser, which is all we can store. So the text is lost **at the Oracle API**, not in our extraction or storage.
3. **One real gap is ours: skills.** Oracle returns a structured "skills" list per job, but only when the request carries `expand=all`; the connector does not send it. For the Pune job 160453 that list holds 4 skills (HTML, Java, JavaScript, Object Oriented Software Development) that we never receive.
4. Our own extraction and storage lose nothing that Oracle's text fields carry (checked on 4 jobs). Details below.

## Honeywell "Software Engr I" (Honeywell stores abbreviated titles; none is titled "Software Engineer I")

| | Pune | Pune | Bangalore | Bangalore |
|---|---|---|---|---|
| Oracle id / stored job | 160453 / #23630 | 163549 / #23546 | 161543 / #23681 | 162850 / #23728 |
| Oracle Description / Responsibilities / Qualifications (characters, live and as stored in raw) | **0 / 0 / 0** | 504 / 2,683 / 800 | 0 / 1,468 / 1,752 | 533 / 795 / 81 |
| Stored description | **366 chars: only the list teaser** | 4,035 | 3,268 | 1,457 |
| Stored skills (ours, from the text) | **0** | 11 | 7 | 6 |
| Oracle structured skills (`expand=all`) | **4**, all named | 5 named, 11 unnamed | 3 | 1 |
| Verdict | text empty at Oracle; skills available but not requested | complete | complete | complete |

So of the four, **only Pune 160453 is incomplete**, and the other Pune job and both Bangalore jobs are complete. The two Pune jobs differ because Oracle holds text for one and none for the other; the location is not the cause. (Honeywell's other Pune and Bangalore jobs show the same pattern: complete or empty, per job.)

**What the stored teaser for 160453 says:** "As a Software Engr I here at Honeywell, you will develop and maintain software solutions ... You will report directly to our [Title] and you'll work out of our [City, State] location on a [Hybrid, On-site, Remote] work schedule." This is Honeywell's template with unfilled placeholders, which Oracle returns as the job's short description. Because it is not empty, it is **not** marked `NO_DESCRIPTION_FROM_SOURCE`, so nothing in the Admin Panel says the description is only a teaser.

## Where each field is lost

| Field | Oracle API | Connector | Database |
|---|---|---|---|
| Description, Responsibilities, Qualifications | **Empty for 160453 (and 17 other Honeywell jobs)**; full for the rest | Reads all three correctly, with headings; falls back to the teaser when empty | Stored in full: for 163549 the 504 + 2,683 + 800 characters appear in the 4,035-character description; raw detail kept |
| Required skills (text) | Not a field; only inside the text | Extracted from the stored text by our skill dictionary | 0 skills when the text is empty |
| **Structured skills list** | **Present** (Skill Center names) but only with `expand=all` | **Not requested** | Not stored |
| Work location, coordinates | Present with `expand=all` | Not requested (location comes from the list; fine) | Not needed |
| Internal responsibilities/qualifications | Same text as the external fields | Not used (duplicates) | In raw |
| Company boilerplate (690 chars) | Present | Not used (same for every job; correct to leave out) | In raw |

Honeywell-wide: 252 stored jobs, **18 with no text in Oracle's detail** (all fetched without error; asking again today still returns none), so 22 have no skills and 19 have a description under 600 characters. Six of the 18 have structured skills in Oracle (for example 160453: 4; "Mech Design Engr III": Piping Material); several others carry placeholder skill entries with no name.

## Skills: our extraction versus Oracle's structured list (jobs with text)

- 163549: ours 11 (Java, HTML, React, jQuery, Git, Jira, Agile, Scrum ...), Oracle 5 named (Git and Gradle/Kotlin, JUnit, Java, ReactJS, Web Development). Only 2 of Oracle's 5 names appear verbatim in the text, so JUnit, Gradle/Kotlin and Web Development are **not** in our list.
- 161543: ours 7, Oracle 3 (Core Java Programming, Design and Architecture, Java Script Programming).
- 162850: Oracle's single entry is a free-text line ("React, JAVA, Hibernet, spring boot. .NET").
The two lists overlap but differ; Oracle's list is recruiter-entered, ours comes from the posting text.

## Wider picture (all Oracle companies in Neon)

- **2,563 of 8,310 Oracle jobs (31%) have detail fetched but no text fields**: Aster DM Healthcare 2,376 of 2,430 (so 2,420 of its jobs have no skills), eClerx 83, Vertiv 38, EXL 24, Honeywell 18, DP World 10, others a few. The wide Aster pattern suggests that employer simply does not fill these fields, which is the same cause as Honeywell's 18.
- The Oracle connector comment already notes that the list's short description exists "for the relevance check, not for display".

## What I could not confirm

- **What the Oracle job page shows.** I opened Honeywell's public job pages in a headless browser: they rendered only the site frame, without the job content, so I could not see the page text, and I did not try to get around it. The page is built on the same detail resource, so for 160453 it most likely shows the teaser and the **structured skills**, which would match "more information" and "skills" in your observation. Please tell me what exactly the page shows for 160453 (sections and wording) so I can confirm it against the API.
- That `expand=all` skills are what the page shows. It is the only extra data the API offers for these jobs.

## Options for a fix (none applied; your decision)

1. **Ask Oracle for the skills list** (`expand=all` or the specific child `skills`), store the named skills with the raw detail, and merge them into extracted skills as their own source ("employer-listed"). Fixes the real gap for jobs like 160453; does not recover missing text. Needs a small connector change, a stored-data decision (raw only, or a skills source flag) and a re-collection of Oracle companies (about 8,300 jobs; the detail call is already made per job, so the cost is the heavier response).
2. **Flag teaser-only descriptions.** Extend the existing marker so that a description that is only the list teaser (detail empty) is flagged, so the Admin Panel and the quality view show it instead of looking like a short real description. Read-only against Neon: 2,563 Oracle jobs would be marked after a backfill.
3. Leave text as is: the text does not exist in Oracle's API for these jobs, and we do not scrape pages.

Recommended: 2 first (cheap, honest), then 1 for skills. Questions: (a) what does the 160453 page show; (b) should employer-listed skills count as skills for the product (they are not in the posting text); (c) the marker name and scope for option 2.

Waiting for your approval before changing anything.
