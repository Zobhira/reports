# Skill-based Search, stage 1: read-only Admin APIs

Date: 2026-12-22
Branch `feat/admin-skill-search`, commit on main `4cb08cc`. **Committed locally only. Not pushed, not merged.**
API only. No Admin UI change, no public API change, no schema change, no collection, no change to job visibility. The feature only reads.

## What was built

1. **`GET /admin/skills`**: normalized skills with the number of Public-ready jobs that have each. Options: `q` (name, alias or part of a name), `kind` (technical, professional, certification, language, soft), `limit` (default 100, max 500), `includeEmpty`, and the job filters `company`, `provider`, `eligibility`, `level`, `location`, `country`. The answer also says how many Public-ready jobs the counts were taken from and how each skill matched the lookup (exact, alias or partial). Each skill says whether it is counted in the technical/professional totals.
2. **Skill filter on `GET /admin/stored-jobs`**: `skill=python`, repeatable (`skill=python&skill=sql` means a job must have all of them). The response says how each typed name was understood, so a surprising result can be explained. A name that matches no skill returns no jobs; it is never silently ignored. New filters `location` (part of the location text) and `country` (a two-letter code) were added so skills can be combined with location. They also work without a skill.
3. **Combinations**: skill filters combine with location, country, experience level, company, provider, eligibility, quality status, reason code, title search and the source-marker filters, because they are all conditions on the same query.

## How each requirement is met

| # | Requirement | How |
|---|---|---|
| 3 | Both sources | The skill lists in `job_quality` were built by the Quality Gate from the description-extracted skills and the employer-listed skills the dictionary recognized. |
| 4 | Once per skill | Each list holds a skill id once per job, and counts use `count(distinct job)`. In the real data 670 Public-ready jobs have the same skill in both sources and are counted once. |
| 5 | Current Public-ready only | Counts read rows with today's rules version, not stale, status Public-ready. In the list filter, a stale or outdated job matches no skill, because it has no trusted skill list. |
| 7 | Partial names and aliases | An exact name or alias wins and is the only answer (`java` is Java, not JavaScript). Otherwise every skill whose name or alias contains the text (2+ characters) matches. Aliases are the dictionary's own plus a short lookup-only list (JS, TS, py, mongo, node, reactjs, OOP, DSA, powerbi and a few more); a test checks every one points at a real skill. |
| 8 | Languages apart | Technical, professional and certification skills and the language/soft skills are stored in two lists, and the API marks language and soft skills `counted: false`. `kind=language` lists only languages. A language is searchable by name. |
| 9 | Unrecognized text | Not in any list, so never counted or matched. The original employer-listed data on the job is untouched (a test checks it). |

The JS alias is lookup-only on purpose: I did not add it to the text extractor, because that would change collection and risk false matches on the word "js".

## Tests

10 new API tests (`storedJobs.skills.test.ts`). The fixture runs the real quality code on seeded jobs, so the stored skill lists are what production would hold. They cover: both-source deduplication (Python in both lists counts once), unrecognized text left out and kept on the job, aliases, partial names, exact-wins, language and soft skills separate from counted ones, Needs review, Missing source data, stale and old-rules-version jobs left out of counts and filters, and returning once the result is current again, several skills at once, unknown names, and combinations with location, country, level, provider, company, eligibility and quality. They also check invalid requests are refused (400) and nothing is written.

| Check | Result |
|---|---|
| ATS tests | 569 pass |
| API tests | 65 pass (55 + 10) |
| Database tests | 2 pass |
| Typecheck, all workspaces | pass |
| Admin build | pass |

## Real Neon data

I recounted every skill independently from the raw job columns (the extracted skills and the employer-listed skills of each current Public-ready job, not the stored skill lists) and compared with the endpoint:

- 16,790 Public-ready jobs (the Stage 1 and 2 baseline); 187 skills recounted and 187 returned; **0 differences**.
- The list filter agrees with the counts: Python 2,792 and JavaScript 758 (found as `js`) both give the same totals in the job list.
- 7,132 employer-listed entries have no recognized skill and are excluded from the counts.
- Skills with jobs by kind: 126 technical, 20 professional, 20 certification, 20 soft, 1 language. No language or soft skill id is in the counted list (0 found).
- Lookups: `js` finds JavaScript (alias, 758 jobs); `java` finds only Java (1,165); `postgres` finds PostgreSQL (526); `k8s` finds Kubernetes (1,061); `script` finds JavaScript and TypeScript (partial). Most common skills: Communication 9,964 (soft), Leadership 4,874, Problem Solving 4,670, Python 2,792, SQL 2,628, Excel 2,527.
- Example combinations: Python, fresher, eligible, India, Public-ready: 23 jobs; SQL in Bengaluru from the Oracle provider, Public-ready: 235 jobs.

## Performance (Neon development, from this machine)

| Query | Time |
|---|---|
| `/admin/skills`, all skills | about 220 to 670 ms warm (first call 1.1 s) |
| `/admin/skills` with a lookup or filters | about 190 to 480 ms |
| `/admin/stored-jobs` with a skill filter | about 400 to 1,700 ms |
| `/admin/stored-jobs` with no filter, for comparison | about 660 ms |

The timings vary a lot from one run to the next, which is mostly the network round trip to Neon, not the query. A skill filter costs roughly the same as the unfiltered list. At 24,621 jobs the work is small. I did not inspect the query plans, so I do not know whether the existing index on the skill list is used. No schema change or index was needed. If the job count grows by an order of magnitude, the list query's `total` count is the first thing to look at.

## Things to know

1. **The list filter matches current results of any quality status.** Combine it with `quality=PUBLIC_READY` for the search-ready view. Only the counts endpoint is limited to Public-ready.
2. **A name that matches no skill gives no jobs**, and the response shows how each typed name was read.
3. **Short partial names are broad** (`ai` matches several skills); an exact name or alias avoids that.
4. **Dictionary coverage:** only 1 spoken language (English) exists in the skill dictionary, so language search is limited until more are added.
5. Skills for a job whose quality result is stale or missing cannot be searched until it is recomputed (by design).

## Not done

No push, no merge, no Admin UI, no public API change, no collection, no job visibility change, no schema change.

Waiting for approval before pushing or merging.
