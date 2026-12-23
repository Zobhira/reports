# Legacy API retirement, stage 3: the live company jobs routes are removed

Date: 2026-12-24
Branch `feat/retire-live-company-jobs` (commit `7f5efe1`), based on main `b37924c`. **MERGED to main `91a1d1314fa872c51005f088902d9db17f424c55` on 2026-12-24 after owner approval (see section 7).**
API-only change (6 files, 40 lines added, 323 removed). No schema, data, collection behavior, closing, scheduling or deployment change. `packages/ats` and `packages/database` have **0 changed files**.

## 1. What was removed

- `GET /companies/:id/jobs`, the route that fetched jobs from the employer's site on every request, and `GET /companies/:id/jobs/review`.
- The `ENABLE_REVIEW_ROUTES` setting (also removed from `.env.example`).
- `getCompanyJobs`, `JobFetchError`, `JobListing` and the connector imports in the companies service; the whole `companyJobs.test.ts` (10 tests, all about the removed code).
- Any other address under `/companies` (for example the old `/companies/1/jobs/abc`) now answers a plain JSON `404 {"error":"not_found"}` instead of an HTML error page.

## 2. What stays

- **Registry routes used by the Admin Panel:** `GET /companies`, `/companies/providers`, `/companies/:id`, still behind the local-only guard (unchanged file), same URLs and answers.
- **ATS collectors and every collection command:** untouched; the 600 ATS tests (connectors, collector, CLI, quality, eligibility) pass. `isListableJob` and `notRuledOut` remain; the collector and health checks use them.
- **`/public/jobs` and `/public/jobs/:id`:** unchanged code; their tests pass and a live probe returned the same answers.

## 3. No public or Admin request can fetch from an employer

- The API source no longer imports the connectors: a new test scans every non-test file of `apps/api/src` and fails if `PROVIDERS`, `.fetchJobs(`, `getCompanyJobs` or `ENABLE_REVIEW_ROUTES` appear.
- A new test replaces `fetch` with a trap, calls every registry route, every retired route, `/public/jobs`, `/public/jobs/:id`, three Admin routes and `/health`, and asserts **zero outbound requests**.
- Live check below: browser requests to any host other than my local API and Vite: 0.

Note: the only code that calls employers is now the manual collection tooling in `packages/ats` (command line), which is intended.

## 4. Tests and checks

| Suite | Result |
|---|---|
| ATS | 600 pass |
| API | **125 pass** (133 - 10 removed + 2 new) |
| Database | 2 pass |
| Typecheck, all workspaces | pass |
| Admin production build | pass |

Updated security tests (`companies.guard.test.ts`, 9 tests): registry routes 404 with the switch off, in production, forwarded (five headers) or non-local; retired routes 404 even for the local Admin (also POST/PUT/DELETE) and the old review setting changes nothing; local Admin use unchanged; public routes and `/health` unaffected; no outbound request; no connector code in the API. No CI exists; local runs.

## 5. Local browser test (real Neon data, minimal reads)

My own API (port 4001) and Vite (5174), headless Chrome, both stopped afterwards:
- API probes with the local Admin switch on: `/companies/1/jobs`, `/jobs/review`, `/jobs/abc` all 404 `not_found`; `/companies/1` and `/companies/providers` 200; `/public/jobs` 200; unknown public job 404 `job_not_found`.
- Admin Companies page: list and filters render; company row shows "47 stored jobs open to India (of 169 stored in all)"; level filter Junior gives 2; "See all" opens `/jobs?company=1`; first job opened `/jobs/461`; Back returned to `/companies`.
- 162 browser requests: 0 to any other host, 0 to the legacy route. API log (87 requests): endpoints were health, registry, `/admin/stored-jobs`, `/admin/stored-jobs/:id`, public search and job only. Neon reads: 8 stored-job list reads plus a few registry reads.

## 6. Notes

- The old Admin address `/companies/:id/jobs/:externalId` was already unsupported (stage 2); the API now also answers 404 for it.
- Older documents under `docs/` still describe the live route as history; not edited.
- The "Review" setting named in older reports is gone; the Admin Eligibility review page uses `/admin/review/*`, which is unrelated and unchanged.

## 7. Merge (2026-12-24, owner approved)

Branch (`7f5efe1`) pushed, merged into main with a merge commit, main pushed. Local and remote main agree: `91a1d1314fa872c51005f088902d9db17f424c55` (main was `b37924c`). The merge changed six API files only (`.env.example`, `app.ts`, the companies routes, service, guard test, and the deleted `companyJobs.test.ts`); **0 files in `packages/`, and `localAdminOnly.ts` is unchanged.** On merged main: ATS 600, API 125, database 2 tests pass; typecheck passes; admin build passes (local runs, no CI).

Confirmed on merged main:
- **Legacy live-job and review endpoints are removed.** `GET /companies/:id/jobs` and `/jobs/review` no longer exist; every other address under `/companies` is a JSON 404 (tested for local Admin too, and for POST, PUT, DELETE). `ENABLE_REVIEW_ROUTES` is gone from code and `.env.example`.
- **Registry endpoints remain local-admin-only.** `/companies`, `/companies/providers`, `/companies/:id` answer 404 with the switch off, in production, forwarded (five headers) or non-local; local Admin use is unchanged (tests).
- **Public search works unchanged.** `/public/jobs` and `/public/jobs/:id` code is untouched, their tests pass, and the earlier live probe returned the same answers.
- **ATS collectors and manual collection commands intact.** `packages/ats` has 0 changed files; its scripts (`collect`, `provider-run`, `quality:*`, `rejudge`, `discovery:*` and the others) are as before; the collector still fetches through the connectors; the 600 ATS tests pass. I did not run a collection (not asked).
- **API requests cannot trigger employer fetches.** The API source imports no connectors (a test scans for it) and a test with a trapped `fetch` shows zero outbound requests from every registry, retired, public, Admin and health route.

Nothing further was started.

## Not done

No push, no merge, no schema, data, collection, closing, scheduling or deployment change.
