# Public Job Search API, stage 1

Date: 2026-12-23
Branch `feat/public-job-search` (`0331698`), based on main `d279d5b`. **MERGED to main `ce1258176b19ec2d4284b62a7c7416706c375423` on 2026-12-23 after owner approval (see section 8).**
No change to the Admin UI, the database schema, collection, eligibility decisions, job closing, scheduling or deployment. New files plus one line in `app.ts` that mounts the router.

## 1. What it is

Two read-only routes under `/public`, with no sign-in:

- `GET /public/jobs`: search and list.
- `GET /public/jobs/:id`: one job with its full description.

Everything is read from the stored jobs in the database. No request calls an employer or any outside service (a test makes any network call fail and the requests still work).

## 2. Who is public (the rule, in one place)

A job is returned only when all of these hold:

1. It has a current Quality Gate result (today's rules version, not stale) with status PUBLIC_READY. A stale or old result hides the job at once; when the result is current again, it returns.
2. Its automatic eligibility verdict puts it in India: located there (the four India location codes) or remote and explicitly open to India (`REMOTE_OPEN`). This is the corrected eligibility, so jobs from every provider count, whatever the country column holds (`IN`, `in`, `India`, empty).
3. It is not closed, and its apply link is an http or https address (a `javascript:` or `data:` link would hide the job).

Human review decisions are never read. A job a person marked "eligible" that the automatic verdict calls unclear is **not** public (the owner's rule: review does not change public visibility). Foreign on-site and hybrid jobs stay out, as decided.

## 3. Search and filters

| Parameter | Meaning |
|---|---|
| `q` | words of the job title; every word must appear; any case; `%` and `_` are ordinary characters |
| `skill` | normalized skills: repeat (`skill=python&skill=sql`) or comma separated; names, aliases (`js`) and partial names work; every skill must match; a name that matches no skill returns nothing, never everything. The response says what each typed name was understood as |
| `company`, `companyId` | part of the company name, or an exact company |
| `location` | a city or any part of a location, checked against the main location and the other locations of a multi-location job |
| `workMode` | `remote` (remote and open to India), `hybrid`, `onsite` |
| `level` | `internship`, `fresher`, `junior`, `mid`, `senior`, `unclear`; repeat or comma separated |
| `provider` | the source system |
| `postedWithinDays`, `postedAfter` | posted date. A job with no posted date from the employer counts from the day it was first seen |
| `page`, `pageSize` | page from 1 to 500, size 1 to 50 (default 20) |

Unknown parameters (for example admin filters such as `eligibility`, `quality`, `state`) are ignored: they cannot widen the result. Wrong values give a 400.

**Order and pages:** newest first (posted date, else first seen), then newest id. The list is the same on every request, so pages never repeat or skip a job. The response has `total`, `page`, `pageSize` and `totalPages`.

## 4. What the public sees

List item: id, title, company (id, name), location, locations, `indiaBasis` (`LOCATED` or `REMOTE_OPEN`), `workMode` (`remote`, `hybrid`, `onsite` or null when the source does not say), `experienceLevel`, skills (normalized id, name, kind), `summary` (about 280 characters), `postedAt`, `lastSeenAt`, `freshness` (status and label), `applyUrl`.
Detail: the same, with `description` (full) and `descriptionFormat: "text"` instead of the summary.

**Choice to confirm:** the brief lists "description" in the response. I return a short `summary` in the list and the full description in the detail route, to keep list pages small (a page of 50 would otherwise carry up to several hundred kilobytes). If you want the full description in the list, it is a one-line change.

Never returned (a test checks the whole response text): eligibility verdict, code, reason or evidence, review decisions or history, quality flags or reason codes, raw employer data, external ids, content hashes, provider tokens, company registry details, collection data, experience conflicts.

**Descriptions are plain text, never HTML.** Scripts, styles, comments, tags, event handlers and links are removed, entities are decoded (including double-escaped text), and the escaped markup that appears after decoding is stripped too; paragraphs and list items keep their line breaks (list items start with "• "). A client must show this as text. Apply links are only ever http or https.

**Freshness:** each job carries `freshness`: `verified_active` ("Verified active", the latest collection confirmed it) or `unverified` ("Not recently verified"), plus `lastSeenAt`. Unverified jobs are kept and labelled, not excluded. Today: 11,943 verified and 4,831 unverified.

## 5. Tests

17 new API tests (`publicJobs.test.ts`) on a throwaway database: the public rule, every way a job stops being public (not eligible, unclear, short description, no link, stale result, old rules version, closed, unsafe link, human decision only), India cases (upper and lower case code, no country, remote open), title, skills (name, alias, partial, several, unknown, normalized output), company, provider, city (including a job's other locations), level, work mode, posted date (including no posted date), pagination (stable, joined pages equal one long list, past the end), safe fields (exact key lists, no internal text anywhere), freshness labels, plain-text descriptions (script, style, handlers, comments, entities, lists), apply link safety, no outbound requests, invalid parameters, and the public routes working while admin routes stay closed.

| Check | Result |
|---|---|
| API tests | **90 pass** (73 + 17) |
| ATS tests | 593 pass |
| Database tests | 2 pass |
| Typecheck, all workspaces | pass |

Admin build was not re-run: no admin file changed. No CI exists; these are local runs.

## 6. Query performance on Neon (read-only, about 25 small queries)

My laptop to Neon round trip is about 200 ms, so every figure below includes that. Each case ran twice (first, then second).

| Request | First / second | Total found |
|---|---|---|
| default list, page 1 | 3,284 ms (cold start) / 563 ms | 16,774 |
| page 400 of 839 | 6,196 ms / 1,123 ms | 16,774 |
| title "engineer" | 428 / 302 ms | 4,036 |
| title "software engineer intern" | 384 / 376 ms | 7 |
| skill python | 533 / 415 ms | 2,791 |
| skills python + sql | 403 / 340 ms | 1,255 |
| location bengaluru | 581 / 464 ms | 3,470 |
| remote open to India | 349 / 268 ms | 1,241 |
| level internship + fresher | 306 / 278 ms | 899 |
| company search (no match in data) | 448 / 379 ms | 0 |
| posted within 30 days | 413 / 227 ms | 5,704 |
| python + three levels + pune + 30 days | 288 / 296 ms | 19 |
| detail by id | 207 ms | |

The total, 16,774, equals the Public-ready jobs exactly (nothing is lost to the apply-link or closed checks). Typical filtered requests take 0.3 to 0.6 seconds from here, roughly 70 to 270 ms above a bare round trip. Deep pages are the slowest (1.1 s warm at page 400), because each request sorts the whole matching set; page numbers are capped at 500 for that reason. The 3 to 6 second first calls were the database waking up and a cold connection.

No index or schema change was made. If search speed matters later, an index on the sort date would help the deep pages, but that is a schema change for you to approve.

## 7. Known limits and decisions for you

1. **No rate limit and no public CORS setting yet.** The server's cross-origin setting still allows only the admin origin, so a separate public website would be blocked by browsers until a public origin is configured. Both belong to the hardening and deployment step, which was not started.
2. **Offset pages, not cursors.** Simple and stable for now; new jobs arriving between two requests can shift a page by a row. A cursor is the alternative if that matters.
3. **Posted date:** jobs without an employer date are filtered by the day first seen but still show `postedAt: null`.
4. **Work mode** is only what the source and the eligibility verdict say; a job with no stated mode has `workMode: null` and is found only without a work-mode filter.
5. **Title search is a plain contains-match,** not ranked by relevance; there is no company-name text search inside `q`. Use `company`.
6. **Old route:** the existing live-fetch route `/companies/:id/jobs` is still there and still ignores the Quality Gate. It was not touched (outside this stage); the audit asked for it to be retired before any public launch.
7. The public numeric job id is the internal id. Only public jobs can be fetched by it, so nothing else is revealed; a different public id can be introduced later if wanted.

## 8. Merge (2026-12-23, owner approved)

Design decisions confirmed by the owner: short summary in search results, full sanitized description only in the detail route, the old live company route stays for now, no pagination index yet. The real-data smoke test (`2026-12-23-public-search-smoke-test.md`) found no defect.

The branch was pushed, then merged into main with a merge commit and pushed. Local and remote main agree: `ce1258176b19ec2d4284b62a7c7416706c375423` (main was still `d279d5b` before the merge; the merge adds exactly the 5 intended files, 547 lines). On merged main: ATS 593, API 90, database 2 tests pass; typecheck passes; admin build passes. No CI exists; these are local runs.

All safeguards are preserved as merged: current non-stale PUBLIC_READY only, automatic India eligibility (human review never read), not closed, http(s) apply link, exact safe fields, plain-text sanitized descriptions, stable newest-first pagination with totals, unverified jobs labelled, no outbound requests.

## Pending search improvement (recorded, not implemented)

City aliases: "Bengaluru" and "Bangalore" are matched as typed, so each finds only its own spelling (3,470 and 2,129 jobs). A small alias step (for example Bengaluru/Bangalore, Gurugram/Gurgaon, Mumbai/Bombay) is to be added later. Not started.

## Not done

No schema change, no collection change, no job closing, scheduling or deployment. Not started: hardening (rate limit, public CORS), retiring the old live company route, cursor pages, the sort-date index, freshness rule.
