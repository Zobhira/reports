# Public Job Search API: frontend contract (v1, stage 1)

Date: 2026-12-24. Main `91a1d13`. Checked against the code and tests; a sample of real responses was read from Neon (shapes only, examples below are invented). Read-only: no code, schema, data or visibility change.

Two endpoints, JSON, GET only, no sign-in, no cookies. Data is the stored collection, never a live employer lookup.

## 1. What is a public job

A job appears only if ALL hold: current Quality Gate result is PUBLIC_READY; the automatic India verdict says it is in India (located) or remote and explicitly open to India; not closed; apply link is http or https. Human review decisions do not change visibility. Foreign on-site and hybrid jobs never appear. A job that stops qualifying disappears from the list and its detail becomes 404.

## 2. `GET /public/jobs`

All parameters are optional and combine with AND. Unknown parameters are **silently ignored** (a typo such as `lvl=junior` does nothing; the client must use exact names).

| Parameter | Type and limits | Meaning |
|---|---|---|
| `q` | text, 1-100 chars | Words of the job title; every word must appear (first 6 words used), any case, partial words ok |
| `skill` | repeatable or comma list, up to 8 names, each up to 60 chars | Skills; **the job must have every one (AND)**. Names, aliases and partial names are understood (`js` = JavaScript, `javascr` = JavaScript). A name that matches no skill returns zero jobs; it is never dropped |
| `location` | text, 1-100 chars | A city or part of a location text, matched on the main and all other locations. Whole-text city aliases: Bengaluru = Bangalore (+ common misspellings), Gurugram = Gurgaon, Mumbai = Bombay. Other text is a plain "contains" match (so `bangalore, karnataka` is not an alias match) |
| `workMode` | `remote`, `hybrid`, `onsite` | `remote` = remote and open to India. Jobs whose work mode is unknown are not matched by any of the three |
| `level` | repeatable or comma list of `internship`, `fresher`, `junior`, `mid`, `senior`, `unclear` | Experience level; several values mean OR |
| `company` | text, 1-100 | Part of the company name |
| `companyId` | whole number | Exact company |
| `provider` | letters, digits, `_`, `-`, up to 40 | The employer's hiring platform (greenhouse, lever, ...). Internal; not needed by a normal UI |
| `postedWithinDays` | 1-365 | Posted in the last N days |
| `postedAfter` | `YYYY-MM-DD`, 2000-2100, real date | Posted on or after |
| `page` | 1-500, default 1 | Page number |
| `pageSize` | 1-50, default 20 | Jobs per page |

"Posted" date = the employer's posted date, else the day the job was first seen. Order is fixed: newest first, ties by newest id. There is no other sort. Total query string at most 2,000 characters and 30 keys.

**Response 200**

```json
{
  "jobs": [
    {
      "id": 48213,
      "title": "Junior Data Analyst",
      "company": { "id": 77, "name": "Acme Labs" },
      "location": "Bengaluru, India",
      "locations": ["Bengaluru, India"],
      "indiaBasis": "LOCATED",
      "workMode": "hybrid",
      "experienceLevel": "junior",
      "skills": [{ "id": "python", "name": "Python", "kind": "technical" }, { "id": "sql", "name": "SQL", "kind": "technical" }],
      "summary": "Acme Labs is hiring a Junior Data Analyst to turn product data into decisions. You will build dashboards, ... ",
      "postedAt": "2026-12-22T00:00:00.000Z",
      "lastSeenAt": "2026-12-22T00:01:02.479Z",
      "freshness": { "status": "verified_active", "label": "Verified active" },
      "applyUrl": "<https link to the employer's own page>"
    }
  ],
  "total": 1255,
  "page": 1,
  "pageSize": 20,
  "totalPages": 63,
  "skills": [{ "text": "python", "matches": [{ "id": "python", "name": "Python" }] }]
}
```

- Fields of a list item: `id`, `title`, `company{id,name}`, `location`, `locations[]`, `indiaBasis`, `workMode`, `experienceLevel`, `skills[]`, `summary`, `postedAt`, `lastSeenAt`, `freshness{status,label}`, `applyUrl`. Nothing else is ever returned (no internal reasons, review data, raw source).
- `indiaBasis`: `LOCATED` (in India) or `REMOTE_OPEN` (remote, explicitly open to India).
- `workMode`: `remote`, `hybrid`, `onsite` or **`null` (unknown)**.
- `experienceLevel`: one of the six levels above; `unclear` is a real value.
- `postedAt`: ISO time or `null` (rare). `lastSeenAt`: when the latest collection saw the job.
- `summary`: plain text, about 280 characters, cut at a word with an ellipsis; may be an empty string.
- `skills` (top level) appears only when `skill` was sent: it shows what each typed name was understood as, so a surprising result can be explained or a "did you mean" shown.
- `total` counts all matches; `totalPages = ceil(total / pageSize)`. A page past the end returns `jobs: []` with 200 (not an error).
- Success answers carry `Cache-Control: public, max-age=60`.

**Empty result:** `{"jobs":[],"total":0,"page":1,"pageSize":20,"totalPages":0}` with 200.

## 3. `GET /public/jobs/:id`

`id` is a whole number from the list. Response 200: the same object as a list item, but with `description` (full text) and `descriptionFormat: "text"` instead of `summary`.

```json
{ "id": 48213, "title": "Junior Data Analyst", "...": "same fields as the list item",
  "description": "About the role\nYou will build dashboards ...\n• Python and SQL\n• Clear communication",
  "descriptionFormat": "text" }
```

- The description is **plain text with line breaks and `•` for list items**. It has no HTML, scripts or links, so render it as text (for example CSS `white-space: pre-line`), never as HTML. It may be an empty string.
- The apply link is the employer's page; open it in a new tab. Users apply there, not on Zobhira.
- 404 `job_not_found` when the job does not exist **or is no longer public**: show "This job is no longer available" and a link back to search (shared and bookmarked links will hit this).

## 4. Errors (all JSON, `{"error": "<code>"}`)

| Status | Code | When | Extra fields |
|---|---|---|---|
| 400 | `invalid_query` | a bad search parameter or an oversized query | `details`: `{ "<param>": ["message"] }` (not shown to users as is) |
| 400 | `invalid_request` | a bad id (0, negative, not a number, too large) or a broken address | |
| 404 | `job_not_found` | job missing or not public | |
| 404 | `not_found` | any other address under `/public` | |
| 405 | `method_not_allowed` | anything but GET, HEAD, OPTIONS (header `Allow`) | |
| 429 | `rate_limited` | too many requests | `retryAfterSeconds`; header `Retry-After` |
| 500 | `internal_error` | unexpected failure | `requestId` (also header `X-Request-Id`); show "Something went wrong" and quote the id if the user reports it |

Every answer has `X-Request-Id`. Errors never contain database text, paths or stack traces.

## 5. Rate limit and CORS (server settings)

- **Limit:** default 60 requests per 60 seconds per client address, one budget for both endpoints (`PUBLIC_RATE_LIMIT_MAX`, `PUBLIC_RATE_LIMIT_WINDOW_SECONDS`). Headers on every answer: `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` (seconds), plus `Retry-After` on 429. Counts are per API process and reset on restart. A page that fires a request per keystroke can use the budget quickly: debounce (300-500 ms) and cancel superseded requests.
- **CORS:** a browser on another website can call the API only if its exact origin is in `PUBLIC_ORIGINS` (default: none, so nothing works from a browser until it is set). Reading only, no credentials. Rate headers are readable from JavaScript.
- Behind a proxy the real client address needs `PUBLIC_TRUST_PROXY_HOPS` set at deployment.

## 6. Freshness

Each job has `freshness.status`: `verified_active` ("Verified active": the latest collection confirmed it is still listed) or `unverified` ("Not recently verified": the check could not confirm). **Unverified jobs are kept and labelled, not hidden.** Suggested UI: a small neutral note on unverified cards ("Not recently verified, check the employer's page"); never claim a job is open. `lastSeenAt` can be shown as "last checked". There is no `expired` state because closing is disabled; a job that left the employer's site can still appear until it is verified missing.

## 7. Frontend integration notes

- **URL-driven filters:** keep every filter in the page address with the same names as the API (`?q=python&skill=sql&location=bangalore&level=junior,mid&page=2`). Drop empty values; reset `page` to 1 whenever a filter changes; keep `pageSize` fixed (20).
- **Loading:** a list request can take 0.3-3.5 s on the current database (first page cold). Show skeleton cards, keep the old results visible while a new page loads, and abort the previous request on a new one.
- **Pagination:** page numbers with `totalPages`; do not offer "last page" jumps (deep pages are slower: page 300 of 50 took 2.7 s). Page limit is 500.
- **Empty state:** on `total: 0` show the active filters with a "clear filters" action; for an unknown skill use the top-level `skills[].matches` (empty `matches` = the name is unknown).
- **Skills chips:** show skill `name`, not `id`; filter by sending `name` or `id`.
- **Work mode:** many jobs have `workMode: null`; show nothing for those, and warn that the work-mode filter does not cover jobs with unknown mode.
- **Experience:** the product's focus is 0-5 years, but the API default includes all levels (about 38% are senior). The frontend should apply an "early career" preset itself: `level=internship,fresher,junior,mid`.
- **Details page:** fetch `/public/jobs/:id`; handle 404 and 429; use the `id` in the page address.
- **Dates:** show `postedAt` as relative time; if null, use `lastSeenAt` labelled as such.
