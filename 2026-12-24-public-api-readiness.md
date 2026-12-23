# Public Job Search API: readiness audit

Date: 2026-12-24. Main `91a1d13`. Read-only. Code and tests read; about 12 small Neon reads (list, filter counts, one aggregate), no writes. The contract is in `2026-12-24-public-api-contract.md`.

## 1. Contract versus code and tests

The contract was written from the code (`publicJobs.routes.ts`, `.service.ts`, `.text.ts`, the skill and city-alias modules, the security middleware) and each behavior has a test: eligibility and visibility rules, title words, skill AND with aliases, partial names and unknown names, company, provider, location and level filters, work mode, posted date and its fallback, stable pagination without repeats or gaps, exact safe field set, freshness labels, plain-text descriptions, no outbound requests, invalid inputs, rate limit, CORS, error sanitization, admin isolation. The shape was also seen on real data (list item and detail keys exactly as documented; summary 278 characters; description 2,973 characters; cache and rate headers present). Claims not covered by a test: `HEAD` requests (allowed by the method check; untested), the 2,000-character cap against real browsers.

## 2. Real-data picture (public set: 16,774 jobs)

- Freshness: 11,943 verified (71%), 4,831 unverified (29%). The newest `lastSeenAt` is 2026-12-22; the oldest 2026-12-20. No collection is scheduled, so this snapshot ages every day.
- Levels: senior 6,457 (38%), junior 4,922, mid 3,168, unclear 1,328, fresher 674, internship 225. Early career (internship to mid) is 8,989 (54%).
- Work mode: known for only 5,714 (34%): remote 1,241, hybrid 3,103, onsite 1,370. **11,281 (67%) have no work mode**, so the work-mode filter silently leaves most jobs out.
- `postedAt` missing for 5 jobs only; descriptions all at least 50 characters.
- Speed (Neon, cold): first page 3.5 s, typical filtered queries 0.3-0.8 s, page 300 at 50 per page 2.7 s. The default list is the slowest because it counts and sorts the whole set without an index (an index was deferred by the owner and needs a schema change).
- Sample queries: skills python AND sql 1,255; Bengaluru/Bangalore junior 1,447; posted in 7 days 1,121.

## 3. Remaining MVP blockers (ranked)

1. **Data freshness without scheduling.** The data is a two-day-old snapshot; 29% unverified; closing is disabled, so jobs removed by employers can stay visible and their apply links can die. For a public launch, scheduled collection (and a closing rule) is needed. Not started, per standing instructions.
2. **Work mode coverage (34%).** The filter and the field are unreliable for two thirds of jobs. Options: improve extraction in the collection, or hide the filter until coverage improves.
3. **No frontend exists yet** for the public site (the Admin Panel is the only UI), and no public origin is configured (`PUBLIC_ORIGINS` empty), no proxy hop count, no hosting.
4. **List speed.** 3.5 s for an unfiltered first page is too slow for a landing page. Fixes, each needing approval: an index on the sort date (schema change), caching the default page, or a cheaper total.
5. **Single in-memory rate limit** (per process, resets on restart): fine for one server; shared limit or proxy limits needed when scaled.
6. **Early-career default is not in the API:** the frontend must pass the levels (see contract); results are otherwise 38% senior.

## 4. Missing public search capabilities (not blockers, in order of value)

- Sort options (only newest first today), such as most recent first versus best match.
- Suggestions: a skill list for autocomplete (the skill dictionary is not exposed), a city list, company search/list; counts per filter value (facets).
- Employment type (full-time, internship, contract) and department, salary, and years of experience required: stored but not returned or filterable.
- More city aliases (Kolkata/Calcutta, Chennai/Madras, Kochi/Cochin, Delhi/New Delhi), state or region search.
- Cursor pagination and a cheaper total for deep pages; ETag/conditional requests; `HEAD` tests.
- "Similar jobs", saved jobs and alerts (need users, out of scope).
- Machine-readable API description (OpenAPI) generated from the schemas, to stop the contract drifting from code.

## 5. Recommendation

The API is functionally ready for a first frontend against a staging copy: the contract is stable, safe and tested. It is not ready for public launch until blockers 1-4 are decided. Smallest next steps (each needs approval): (a) frontend builds against this contract with the early-career preset; (b) decide the freshness plan (scheduled collection and closing) as its own stage; (c) decide on the sort-date index or default-page caching; (d) decide whether to hide work mode until coverage improves.

## Not done

No code, schema, data or visibility change; no collection, closing, scheduling or deployment; waiting for approval.
