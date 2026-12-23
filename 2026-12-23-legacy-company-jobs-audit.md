# Audit: legacy `GET /companies/:id/jobs` and other open routes

Date: 2026-12-23. Read-only, on main `0a904a3`. No code, schema, data, collection, eligibility or Quality Gate change. No Neon reads at all (code search only). Nothing implemented; waiting for approval.

## 1. The routes that are open to anyone today

The companies router is mounted with no guard, no rate limit and no input bounds beyond the old schemas (CORS only stops browsers of other websites, not other programs).

| Route | What it does | Problem |
|---|---|---|
| `GET /companies/:id/jobs` | **Calls the employer's job board live on every request**, then filters and returns the jobs | Each hit is an outbound request to a third party (Greenhouse, Lever, Oracle and others). Anyone can trigger many, which can get the project blocked and puts load on employers. Failure answers `502` with the provider's error text. Not covered by the new rate limit. Its filter is the older "listable" rule, not the Quality Gate or the India verdict, so it can disagree with the public search. |
| `GET /companies/:id/jobs/review` | Same, but returns every fetched job including ineligible ones | Gated only by `ENABLE_REVIEW_ROUTES=true` (a setting), not by the local-only guard; if that setting were ever on in a deployment it is public. Nothing in the Admin Panel uses it. |
| `GET /companies` | Lists the whole company registry, 200 per page, with search and filters | Exposes internal registry data: board token, careers URL, discovery source, tier, active flag. |
| `GET /companies/:id`, `GET /companies/providers` | One registry row; list of provider names | Same exposure. |

Everything else is safe: `/public/*` is the hardened public API; `/admin/*` (stored jobs, skills, runs, registry health, review decisions) sits behind the local-only guard; `/health` is harmless. **Only one code path in the whole API makes a live employer request: `getCompanyJobs`, used only by the two `/jobs` routes above.** (Collection runs are separate tooling, not API routes.)

## 2. Who depends on `/companies/:id/jobs`

Admin Panel (the only client; no other app, script or package calls it):
1. **Companies page, expanded company row** (`CompanyJobsPanel`): shows the live job list with an experience filter, 2-line description, and links to the job page.
2. **Job page `/companies/:companyId/jobs/:externalId`** (`JobDetail`): loads the company and the same live list, then picks the job by its provider id. Opened only from the Companies page.

Tests: `companyJobs.test.ts` has 10 tests; the 6 for `getCompanyJobs` itself plus the 4 route tests (unknown company 404, bad id 400, total, review route) are all about the legacy route. Docs under `docs/` describe it (history only).

If the route were removed today, these break: the job list inside each Companies row ("Failed to load jobs") and the whole Job page. The Companies list itself, Jobs, Skills, Registry, Review, Runs and Dashboard do not use it.

Separately, these Admin pages use the open `/companies` and `/companies/providers` routes: Companies list, Jobs (company search box and company chip), Registry (provider filter). They would break if those routes were guarded without moving them (see plan).

## 3. Can the existing APIs replace each dependency?

- **Company's jobs list** -> yes: `/admin/stored-jobs?company=<id>` already filters by company (limit up to 200, cursor paging) and can add `country=IN`, quality status and level. It returns stored, gated data (what the product actually shows) with a stored job id. Gaps: the list rows have a skill count and no description snippet, and the data is as fresh as the last collection, not live. A live view of "what the employer lists right now" is the one thing that would be lost; the stored data plus lifecycle dates (first/last seen) is the intended source.
- **Job page** -> yes: the stored job detail (`/admin/stored-jobs/:id`, page `/jobs/:id`) is a superset: description, skills, eligibility with evidence and history, experience, quality, lifecycle. It is keyed by the stored id, so links from the Companies row change from the provider id to the stored id (the list returns it).
- **Companies list, company search, provider filter** -> same data, but they need a guarded home: move them under `/admin` (or put the local-only guard on them in place).
- **Public site** needs none of it: `/public/jobs` (filter `companyId`) and `/public/jobs/:id` cover public company jobs.

## 4. Recommended smallest safe plan (three small steps, each approved and merged separately)

**Step 1, close the exposure (smallest, no UI change):** put the existing local-only guard in front of the whole companies router (`/companies*` keeps its URLs, so the Admin Panel keeps working locally with `ENABLE_ADMIN_ROUTES=true`, like every other Admin page). Also put the `/jobs/review` route behind it. Effect: anything public-facing can no longer read the registry or trigger live employer calls; deployed API answers 404 for all of them. Add tests (404 by default, forwarded and production cases; Admin UI paths still 200 locally); update existing `companies` tests to enable the guard. About a dozen lines of code.

**Step 2, move the two Admin screens to stored data:** Companies row panel reads `/admin/stored-jobs?company=<id>&country=IN`, links to `/jobs/:id`; remove the `JobDetail` page and its route (stored job page replaces it). Add a "stored data, last collected ..." note so the difference from live is visible. Admin build and a manual look.

**Step 3, retire the route:** delete `GET /companies/:id/jobs`, `/jobs/review`, `getCompanyJobs`, `JobFetchError`, `fetchCompanyJobs`, their tests (10 become the tests of the remaining routes only), the `ENABLE_REVIEW_ROUTES` setting and the old docs mentions. After this the API contains no code path that calls an employer live.

Why this order: step 1 fixes the real risk immediately with no loss for the owner; steps 2 and 3 remove the feature only after its replacement exists. Step 1 alone could be done now; steps 2 and 3 are only cleanup.

**Not recommended:** rate-limiting the live route instead (keeps the third-party call risk and still lets visitors choose which employer to hit).

## 5. Open questions for the owner

1. Is a live look at an employer's current board still wanted inside the Admin Panel? If yes, it could stay as an Admin-only button behind the guard (step 3 would then keep it); if no, delete it.
2. Should `/companies*` stay at its URLs behind the guard (smallest) or move to `/admin/companies*` (cleaner, touches the Admin client in 5 places)? Recommendation: stay, move later if wanted.

## Not done

No endpoint removed or changed; no code, schema, data, collection, eligibility or Quality Gate change; no deployment or scheduling.
