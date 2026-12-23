# Public Job Search API: real-data smoke test on Neon

Date: 2026-12-23
Branch `feat/public-job-search`, commit `0331698` (unchanged: **no defect was found, so no code change was needed**). Not pushed, not merged.
Design decisions applied as approved: short summary in search results, full sanitized description only in the detail route, old live company route left in place, no pagination index.

## How it was tested

The real Express app (the same routes and checks the server uses) was driven against the Neon development database, through three scripts. Each result was compared with an **independent SQL statement** written separately from the service. About 130 small read-only requests in total; nothing was written. The scripts are in the local scratch folder, not in the repository.

## Results

| # | Check | Result |
|---|---|---|
| 1 | Total public jobs | **16,774** from the API, and 16,774 from the independent SQL rule. Responses carry `Cache-Control: public, max-age=60` |
| 2 | Python | API 2,791 = SQL 2,791; all 50 rows checked list Python |
| 2 | JavaScript | 758 = 758 |
| 2 | `js` (alias) | 758 = 758, the same as JavaScript |
| 2 | Python + SQL (two `skill` parameters) | 1,255 = 1,255; every row lists both |
| 2 | Python + JavaScript (comma form) | 316 = 316 |
| 2 | City: Bengaluru / Pune | 3,470 = 3,470 / 1,776 = 1,776; every row's location or other locations holds the city |
| 2 | Remote (open to India) | 1,241 = 1,241; every row is `remote` |
| 2 | Experience: internship + fresher / mid | 899 = 899 / 3,168 = 3,168 |
| 2 | Posted within 30 days | 5,700 = 5,700 |
| 2 | Python + three levels + 30 days | 246 = 246 |
| 3 | Pagination (internship + fresher, 18 pages of 50) | 899 jobs walked = total = SQL; **no job twice**; the walk equals the database order exactly (newest first, then newest id); the same page twice is identical; three pages of 7 equal the first 21 of the long list; a page past the end is empty with the same total |
| 4 | Internal fields | List and detail responses have **exactly** the approved keys at every level (envelope, items, company, freshness, skills); checked on a 50-item page and on one detail per provider (10 providers). The skill explanation block holds only the typed text and the matched id and name. A missing job returns only `{"error":"job_not_found"}`; a bad request returns only the error and which parameter was wrong |
| 5 | Description sanitization | 34 real stored descriptions fetched through the detail route (risky markup of every kind found, plus one per provider): no tags left, no script-like text, no undecoded entities, and the content of style blocks did not reach the output; the detail has no summary |
| 6 | Cannot appear | By id, all return 404: the 16 foreign jobs that once had a wrong India verdict, 4 foreign on-site, 4 unclear, 4 needs-review and 4 missing-source-data jobs. The 50 listed jobs of page 1 are all in the independent public set |
| 7 | No employer requests | The app code made **0** outbound connections while serving the whole run (JavaScript-level watch on fetch, http, https, net and tls). The public module contains no fetch or network imports and no provider code (only express, zod, the database client, and the country, quality and skill helpers) |

Real descriptions with risky markup found among the 16,774 public jobs: style blocks 52, iframe/object/embed 19, event-handler attributes 2, HTML comments 11, escaped markup 5, links 3,165, images 192, tables 751, lists 12,737. Script tags and `javascript:` links: 0. All handled.

## Two things that need a careful reading

**Stale and closed jobs.** There are **no** stale quality rows, no rows on an old rules version, no closed jobs and no job without a quality result in the live data today, so these cases cannot be shown with live rows. They are covered by the automated tests, which create each case in a throwaway database: a stale result hides the job from the list and the detail at once and it returns when the result is current; an old rules version, a closed job, a missing or unsafe apply link and a human-only decision all stay out. The live check above proves the public set equals the independent rule, which excludes them by definition.

**Network watch limit.** The watch sees what the application's JavaScript does. The database driver itself is a native component and cannot be watched this way; it connects only to the configured database. The code-level check (no networking imports in the module) covers the rest.

**Self-correction during the run:** the first runs of two checks reported failures because my check treated the key name `status` as forbidden; it is the legitimate `freshness.status` field. I replaced it with an exact comparison of allowed keys (all pass). The product was not at fault.

## Other observations (not defects)

- `location=bengaluru` (3,470) and `location=bangalore` (2,129) are different spellings and are matched as typed; a user typing one does not see the other's jobs. A small city-alias step could be added later; I did not add it.
- The 16 earlier wrong-verdict jobs and all foreign jobs are absent from every list and return 404 by id.

## Test suites (on the unchanged commit)

| Suite | Result |
|---|---|
| API | 90 pass |
| ATS | 593 pass |
| Database | 2 pass |
| Typecheck, all workspaces | pass |

No CI exists; these are local runs.

## Status

The branch is ready for your merge decision. I did not push or merge, and made no deployment or unrelated change.
