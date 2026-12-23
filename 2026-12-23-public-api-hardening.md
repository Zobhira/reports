# Public API hardening and structured logging

Date: 2026-12-23
Branch `feat/public-api-hardening` (`82dc37e`), based on main `fcad9f2`. **MERGED to main `0a904a3bb4ffbab62dfcf8db82448cc4d5a650dc` on 2026-12-23 after owner approval (see section 6).**
No schema change, no stored-data change, no collection, closing, scheduling or deployment. No Redis or outside service. No new dependency (the `cors` package was already used).
Public search results, India eligibility and the Quality Gate were not touched (the public search tests pass unchanged, and a live search for "bangalore" still returns 5,496 on Neon).

## 1. What was added

**Rate limit** (`/public/jobs` and `/public/jobs/:id`, one shared budget per client)
- In memory, fixed window. Default 60 requests per 60 seconds. Over the limit: `429 {"error":"rate_limited","retryAfterSeconds":n}` plus `Retry-After`. Every answer carries `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`.
- The client is the connection's address. `X-Forwarded-For` is **not believed** unless `PUBLIC_TRUST_PROXY_HOPS` says how many proxies sit in front (default 0), so a caller cannot forge a fresh budget. Tested both ways.
- Memory is bounded (at most 10,000 clients tracked; expired ones go first, then the oldest).
- Preflight (`OPTIONS`), `/health` and the admin routes do not use the budget.
- Limit: with several API processes each counts on its own (that is the price of no shared store).

**CORS for the public routes**
- Only origins listed in `PUBLIC_ORIGINS` (exact `https://host[:port]`; `http` only for localhost; wildcards, paths, trailing slashes and credentials in the text are ignored with a warning). Default: none, so no other website can read the API from a browser.
- Reading only (`GET, HEAD, OPTIONS`), no credentials, rate headers exposed, preflight answered with 204 for everyone.
- The Admin Panel's CORS (`ADMIN_ORIGIN`, default `http://localhost:5173`) is unchanged and applies only outside `/public`. Public origins get nothing on admin routes; the admin origin gets nothing on the public routes.

**Input checks** (all bounded; unknown parameters still ignored)
- Text (`q`, `company`, `location`, `skill` entries) must be 1 to 100 (skill 60) characters with no control characters (a NUL byte used to reach the database as an error). Skills at most 20, levels at most 6, page 1 to 500, page size 1 to 50, `postedWithinDays` 1 to 365, `postedAfter` a real date from 2000 to 2100, ids whole numbers that fit the database.
- A query string over 2,000 characters or over 30 keys is refused before parsing. Methods other than GET, HEAD, OPTIONS get `405`.
- Invalid searches: `400 {"error":"invalid_query","details":{field: [messages]}}` (no database text).

**Safe errors**
- Any unexpected failure gives `500 {"error":"internal_error","requestId":"..."}` and nothing else: no message, stack, path or database text. A bad address escape gives `400 invalid_request`. A tested fake failure containing a connection string with a password, a host and a file path showed none of it in the response, headers or log.
- `X-Powered-By` removed; `X-Content-Type-Options: nosniff` on public answers.

**Admin isolation**: the local-only guard is unchanged (off by default, never in production, loopback only, never forwarded). Tests confirm 404 for the default, forwarded requests (even with a public origin) and production, and that `/public/...` cannot reach `/admin/...`.

## 2. Structured logging (industry-style, as requested)

One JSON object per line on standard output (what Datadog, ELK, CloudWatch and Loki read directly), `LOG_LEVEL` = debug, info, warn, error (default info; test runs are silent).

Every line: `time` (ISO 8601 UTC), `level`, `service`, `message`.
Every request, public or admin, writes one line when it ends:

`{"time":"...","level":"warn","service":"zobhira-api","message":"request completed","requestId":"...","method":"GET","endpoint":"/public/jobs/:id","status":404,"durationMs":362.17,"code":"JOB_NOT_FOUND","clientId":"c393551ba466","queryParams":0}`

- `code`: the error code of the response, upper case (RATE_LIMITED, INVALID_QUERY, JOB_NOT_FOUND, INTERNAL_ERROR, and so on); absent on success. Start-up and failures outside a request carry their own: STARTUP, CONFIG_INVALID, UNHANDLED_REJECTION, UNCAUGHT_EXCEPTION, SHUTDOWN, PUBLIC_SEARCH_FAILED, PUBLIC_JOB_FAILED.
- `endpoint`: the route pattern (`/public/jobs/:id`), never the raw address, so lines group by endpoint and no id or search text is logged. A request no route answered says `unmatched` (this includes rate-limited requests, which are stopped before routing; they still carry `code: RATE_LIMITED`).
- Level: info for 1xx to 3xx, warn for 4xx, error for 5xx.
- `requestId`: the caller's `X-Request-Id` if it looks like an id, else a new UUID; returned in the `X-Request-Id` header and in the body of a 500 so a user can quote it.
- Errors add `error {name, message, stack (8 lines)}` with passwords, tokens, API keys, bearer values and `user:password@` in addresses hidden.
- **Never logged:** query text or values (only the count), request bodies, headers, IP addresses (only a 12-character one-way `clientId` that changes at each start), connection strings, keys.
- The process also logs and handles unhandled rejections, uncaught exceptions (then exits so it restarts clean) and SIGINT/SIGTERM.

A defect in my first scrubber was caught by its test: for `Authorization: Bearer <token>` it hid the word "Bearer" and left the token. Fixed (the scheme and its credential are hidden together) and tested.

## 3. Settings (all optional, in `apps/api/.env`, documented in `.env.example`)

`PUBLIC_RATE_LIMIT_MAX` (60), `PUBLIC_RATE_LIMIT_WINDOW_SECONDS` (60), `PUBLIC_ORIGINS` (none), `PUBLIC_TRUST_PROXY_HOPS` (0), `LOG_LEVEL` (info). An invalid value falls back to the default with a `CONFIG_INVALID` warning that does not repeat the value.

## 4. Tests

| Suite | Result |
|---|---|
| ATS | 600 pass |
| API | **126 pass** (98 + 28 new: logger 6, config 3, rate limiter 3, public security 16) |
| Database | 2 pass |
| Typecheck, all workspaces | pass |
| Admin production build | pass |

New tests cover: limit, headers, 429, window reopening, forged forwarded address, trusted proxy, per-client counting, bounded memory; approved, unapproved, look-alike and local-admin origins, no-origin list, preflight, admin CORS kept; admin guard cases; 25 invalid searches, bad ids, broken escapes, oversized queries, write methods; error sanitization with a planted password, host and path; log fields, endpoint pattern, codes, levels, no query text or address, request id handling. Existing public and location tests pass unchanged (they only raise the limit for themselves). No CI exists; these are local runs.

**Live check** (my own API on port 4001, stopped afterwards; a handful of read-only Neon requests): search "bangalore" 200 with total 5,496 (unchanged), CORS header for the approved origin only, rate headers present; `pageSize=0` 400; missing job 404; fifth request over a limit of 4 gave 429; log lines as shown above.

## 5. Limits and notes

- Rate limiting is per process and in memory; behind several processes or a restart the counts reset. Real abuse protection at scale (a shared store, or the proxy's own limits) belongs to deployment, not started.
- Real client addresses behind a proxy need `PUBLIC_TRUST_PROXY_HOPS` set correctly at deployment; wrong values either merge all callers into the proxy's address or let a caller choose their own.
- The old open route `/companies/:id/jobs` is still outside these protections (the owner chose to keep it for now); it is the first thing to retire before a public launch.
- Admin routes log like all others (endpoint pattern and code, no query values).

## 6. Merge (2026-12-23, owner approved)

Branch pushed, merged into main with a merge commit, main pushed. Local and remote main agree: `0a904a3bb4ffbab62dfcf8db82448cc4d5a650dc` (main was `fcad9f2`; 16 files, 813 lines added, 35 removed). None of the admin guard, schema, quality or eligibility files were changed by the merge. On merged main: ATS 600, API 126, database 2 tests pass; typecheck passes; admin build passes (local runs, no CI).

**Rate limit is per process and resets on restart (documented):** the counts live in the memory of one API process. Restarting the API clears them, and if several API processes run each has its own counts, so the real ceiling is the limit times the number of processes. A shared limit (or the proxy's own) is a deployment decision, not started. This is also stated in `rateLimit.ts` and section 5 above.

**Sensitive data check on merged main.** A live run on Neon (my own API on port 4001, stopped afterwards) sent search, bad input, missing job, over-limit and admin requests. The responses and the log lines were then searched for the database host, user name and password taken from the local settings: **0 found**. No IP address appears in any log line (only the one-way clientId). Query text is not logged. The test suite additionally plants a password, host and file path in a fake database failure: none reaches the response, headers or log. Results unchanged (search "bangalore" 5,496).

Preserved as merged: public rate limit with headers and 429, configurable CORS allow-list, safe errors with request id, structured logging, input bounds, and the unchanged Admin guard and Admin CORS.

## Not done

No push, no merge, no deployment, scheduling, collection, schema or data change.
