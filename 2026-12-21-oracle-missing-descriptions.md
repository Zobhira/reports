# Oracle jobs with no description: audit

2026-12-21. Main at `d36765b`. **Read-only: no code, no database change.** About 100 public requests to Oracle job-board addresses (the same ones the connector already uses, plus the documented child resources), one at a time, with the crawler's normal identity. Workday excluded.

## Answer in one line

**The descriptions do not exist in Oracle for these jobs.** The employer posted the job with the description, responsibilities and qualifications fields left empty, and every public Oracle resource returns them empty. Our connector reads the right fields; nothing is lost on our side and there is nothing more to extract.

## How many

| | Jobs |
|---|---|
| Oracle jobs stored | 8,285 |
| Description empty | **2,526** (30%) |
| Description only a placeholder (".", "Qualifications .", a bare job title) | 38 |
| Very short (under 150 visible characters) | 72 |
| Other providers with an empty description | 77 of 16,092 |

| Company | Jobs | Empty | Placeholder |
|---|---|---|---|
| **Aster DM Healthcare** | 2,430 | **2,373 (98%)** | 21 |
| eClerx | 350 | 71 | 9 |
| Vertiv | 237 | 36 | 0 |
| EXL | 1,926 | 23 | 1 |
| DP World | 147 | 9 | 0 |
| NMIMS, Amneal, Tata Teleservices, Wesco, SBI Card, Mouser | | 1 to 4 each | |

Aster DM Healthcare alone is 94% of the empty ones. Two others are partly affected: eClerx (20% empty) and Vertiv (15%). The remaining Oracle companies, including JPMorganChase, Oracle and KPMG India, have a description for nearly every job (EXL: 23 of 1,926 empty).

## What I checked

1. **Our stored data:** for all 2,526, the list record and the detail record are both stored. In every one the description, responsibilities, qualifications and short-description fields are empty. None of the 2,526 had a failed detail request (0). The connector is not dropping text.
2. **Live re-check:** I fetched 34 of the empty jobs again (up to 4 per company across all companies). All 34 are still listed and still empty, so this is not stale data or a one-off glitch.
3. **Other documented ways to read a posting**, on Aster's own tenant, for two empty jobs and one with a description:
   - detail by id (what we use), detail with every expansion, and detail by direct key: same empty text fields;
   - child resources the detail record points to (`requisitionFlexFields`, `skills`, `media`, `otherWorkLocations`): all empty; `workLocation` holds only map coordinates;
   - Oracle's public job page is a script-driven page that calls these same resources, so it shows no more than the API does. I did not scrape it.
4. **Only company boilerplate is filled:** 605 of the empty jobs carry a "Corporate description" and an "Organization description". They are one identical text per company (Aster: 1 corporate text, 3 organisation texts across 571 jobs), about the employer, not the role. Using them as the job description would be wrong: every job would look alike and the text would feed false skills and levels.
5. **Internal-only fields:** the records also have "Internal responsibilities/qualifications" fields, all empty, and they are internal by design, so they would not be used anyway.

## What these jobs still have

The 2,526 are real, open, Indian postings with an apply link, location, posted date and employment type; all are `eligible` (the verdict comes from the place, not the text). What they lack is anything to extract skills or experience from:

| Stored field | Effect |
|---|---|
| Skills | none (2,526 jobs) |
| Experience level | 1,432 unclear, 922 senior, 93 junior, 76 fresher, 3 internship (from the title only) |
| Structured fields present | category on 2,427; study level (e.g. "Bachelor's Degree") on 492; years of work, job level and grade on none |

Aster titles follow a fixed pattern, `Level.Department.Facility` (for example `Senior Associate.Revenue Cycle Management.Aster Global Centre - India`, `Resident.Clinical Services.Aster RV Hospital`), so the title itself carries the seniority word, the department and the hospital.

## Conclusion and options

No reliable way exists to obtain the missing descriptions, and I did not find a documented field that holds them. Inventing or borrowing text is not an option. Choices, none of which I have started:

| Option | What it does | Risk |
|---|---|---|
| **A. Leave as is** (recommended base) | Keep these jobs; they simply carry no text | None. Level stays unclear for most. |
| **B. Mark them in our data** (recommended) | Add a clear "employer gave no description" flag from existing fields, so the app can say so instead of showing a blank or a fake summary, and so quality reports separate this from real failures | Small schema or API-shape change; needs your approval |
| **C. Read the Aster title pattern** | Take the level and department from the title (a documented, fixed pattern), for Aster only | Moderate: changes classification; I would test the level words against the 2,373 titles first. You told me earlier not to change experience classification without approval |
| D. Use the boilerplate as the description | Not recommended | Wrong text, false skills |
| E. Scrape the careers page | Not possible: it shows the same data. Not recommended | None to gain |
| F. Hide these jobs | Not recommended: they are valid postings | Loses 2,526 real, eligible jobs |

## Related, not changed

- The 38 placeholder bodies (a single "." or "Qualifications .") are stored as if they were descriptions, so a naive "has description" count says 5,759 rather than 5,721. Option B would treat them the same as empty.
- Other providers have 77 empty descriptions, unrelated to Oracle.
- Stored jobs, collection and eligibility are unchanged; the full-collection and registry results stand.

## For your decision

1. Approve option B (a "no description from employer" marker), or leave everything as is?
2. Approve a separate, tested option C for Aster titles, or keep Aster levels as unclear?
3. Should the employer-boilerplate texts stay in raw storage only (current behaviour)?
