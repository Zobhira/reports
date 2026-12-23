# Legacy API retirement, stage 1: Admin guard on all /companies routes

Date: 2026-12-23
Branch `feat/guard-companies-routes` (`68030c9`), based on main `0a904a3`. **MERGED to main `cd05fbc646bdc18ad6110d8b356d16dd1ef20689` on 2026-12-23 after owner approval (see section 5).**
No Admin page migrated, no route deleted, no schema or data change, no collection, closing, scheduling or deployment. Neon was read by the Admin Panel during the browser smoke test only (normal page loads).

## 1. The change

One line of wiring in `apps/api/src/app.ts`: the existing local-only guard (`localAdminOnly`, unchanged) now runs in front of every `/companies*` route:
`GET /companies`, `/companies/providers`, `/companies/:id`, `/companies/:id/jobs` (the legacy route that calls an employer live) and `/companies/:id/jobs/review`.

URLs, parameters and response formats are unchanged. The routes now answer only when ALL hold: `ENABLE_ADMIN_ROUTES=true`, not production, the connection comes from this machine, no proxy header. Otherwise the answer is the same plain `404 {"error":"not_found"}` as a route that does not exist, so nothing shows that they are there. The review route needs both the guard and its own `ENABLE_REVIEW_ROUTES` setting (before, only the setting).

Unaffected: `/public/jobs`, `/public/jobs/:id` (still with rate limit, CORS allow-list, bounds, safe errors), `/health`, and every `/admin/*` route.

## 2. Tests

| Suite | Result |
|---|---|
| ATS | 600 pass |
| API | **133 pass** (126 + 7 new in `companies.guard.test.ts`) |
| Database | 2 pass |
| Typecheck, all workspaces | pass |
| Admin production build | pass |

New regression tests: every company route (8 URLs including bad ids) is a plain 404 with the switch off or `false`; the review route stays closed without the guard even with `ENABLE_REVIEW_ROUTES=true`; production refuses even with the switch on; each of five forwarding headers refuses every route, also with a public origin; non-local addresses (public, private, IPv4-mapped) are refused by the guard itself (a test client is always local); local Admin use unchanged (same URLs, keys, CORS for the Admin origin, `company_not_found`, `invalid_id`); `/public/*` and `/health` unaffected, `/public/companies` does not exist.

Two existing test files had to run "as the Admin Panel" (they set `ENABLE_ADMIN_ROUTES=true` at the top). One existing assertion encoded the old open behavior ("the live company endpoints still work without the admin switch", expecting 200); it now expects 404, which is the point of this change.

## 3. Local browser smoke test

My own servers (API port 4001 with the Admin switch on from the local settings, Vite port 5174), headless Chrome, both stopped afterwards (no listeners left):
- Companies page: renders the company table (rows such as the first company), provider filter filled (15 providers), no error text.
- Jobs page (`?company=1`, uses `/companies/:id`): renders with its filters, provider list filled, no error.
- Registry page (provider filter): renders (830 companies, 24,621 stored jobs), no error.
- Direct calls: `/companies?limit=1` and `/companies/providers` answered 200 locally.
I did not click a company row (that triggers the legacy live employer call); its behavior is unchanged and covered by the existing tests.

## 4. What this means for the owner

- A deployed API (production, or any request through a proxy) no longer exposes the company registry (tokens, careers URLs, tiers) or the live employer route, and visitors can no longer make the API call employers.
- Locally nothing changes as long as `ENABLE_ADMIN_ROUTES=true` is in `apps/api/.env`. Without it the Companies page, the Jobs company search and the Registry provider filter show "did not answer", like every other Admin page.
- Not done yet (as instructed): stage 2 (move Companies row list and Job page to stored data) and stage 3 (delete the live route, `getCompanyJobs`, `ENABLE_REVIEW_ROUTES`).

## 5. Merge (2026-12-23, owner approved)

Branch pushed, merged into main with a merge commit, main pushed. Local and remote main agree: `cd05fbc646bdc18ad6110d8b356d16dd1ef20689` (main was `0a904a3`). The merge changed 5 files: `app.ts` (the guard line), the new `companies.guard.test.ts` and three existing test files. **The guard file `localAdminOnly.ts` is not among them: it is unchanged.** `app.ts` on main holds `app.use('/companies', localAdminOnly)` in front of the companies router, so all `/companies*` routes (list, providers, one company, `/jobs`, `/jobs/review`) are protected; `/public` and `/health` are outside it.

On merged main: ATS 600, API 133, database 2 tests pass; typecheck passes; admin build passes (local runs, no CI).

Stage 2 (move the Admin Companies row list and Job page to stored data) and stage 3 (delete the live route, `getCompanyJobs`, `ENABLE_REVIEW_ROUTES`) are **not started**, as instructed.

## Not done

No push, no merge, no deployment, scheduling, collection, schema or data change.
