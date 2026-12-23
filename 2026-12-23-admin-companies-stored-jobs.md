# Legacy API retirement, stage 2: Admin Companies page reads stored jobs

Date: 2026-12-23
Branch `feat/admin-companies-stored-jobs`, based on main `cd05fbc`. **Committed locally only (commit `8f6dac4`). Not pushed, not merged.**
Admin-only change (3 files). The backend legacy routes are NOT deleted (stage 3). No collection, schema, data, closing, scheduling or deployment change.

## 1. What changed

- **Companies page, expanded company row** used to call the employer live (`/companies/:id/jobs`). It now reads the stored data: `/admin/stored-jobs?company=<id>&country=IN` (stored jobs the automatic India rule accepts: located in India or remote and explicitly open to India), 50 at a time with **Load more**, and a server-side **experience level filter** (so the count follows the filter).
- **Counts and empty states:** the header says `N stored jobs open to India (of M stored in all) · See all M in Jobs` (the link opens Jobs filtered to that company). A line says it is stored data from the last collection, not a live look. Empty states: no stored jobs ("appear after a collection run has saved its jobs"); stored jobs but none open to India ("None of this company's M stored jobs are open to India"); level filter with no match.
- **Links** go to the existing stored job page `/jobs/:id`. The old page `/companies/:companyId/jobs/:externalId`, its route and its client code (`JobDetail.tsx`, `fetchCompanyJobs`, the live job types) are removed. An old bookmark of that address now shows an empty page, like any unknown address.
- **Unchanged:** the Companies list, search, provider/tier/active filters, row toggles, breadcrumbs and sidebar entry; Jobs, Registry and the other pages.
- A row shows title, level badge, location, skill count and last-seen date. The live view's two-line description preview is gone (the stored list does not carry descriptions); the full description is one click away on the job page.

## 2. Verification

Tests: ATS 600, API 133, database 2 pass; typecheck passes; admin build passes. (No Admin component tests exist; the browser run below is the check of the page.)

**Real-browser test on real Neon data** (headless Chrome driven through the DevTools protocol; my own API on port 4001 and Vite on 5174, both stopped afterwards, no listeners left):
- Companies list renders with rows; provider, tier and active filters are populated (16, 4, 3 options).
- A company with jobs (47 stored jobs open to India of 169 stored): header and rows correct; counts match the API; level filter "Junior" gave 2; "See all" link `/jobs?company=1`; clicking the first job opened `/jobs/461` (the stored job page with title, company, eligibility); browser back returned to `/companies`.
- A company with more than 50 (184 open to India): 50 rows, **Load more** gave 100.
- A company with no stored jobs: "0 stored jobs open to India" and the clear empty message.
- **No employer requests:** the browser made 248 requests, **0 to any host other than my local API and Vite**; **0 to the legacy `/companies/:id/jobs` route**. The API's own request log for the session (138 requests) shows 0 hits on `/companies/:id/jobs`; endpoints used were health, `/companies`, `/companies/providers`, `/admin/stored-jobs` and `/admin/stored-jobs/:id` only. (Opening a company makes two stored-jobs reads; the second only counts the company's total.)

Neon use: about 140 small reads from the Admin pages and company checks; no writes.

## 3. Limits

- The page now shows only what was collected and stored; the live "what does the employer list right now" view is gone, as the owner's plan intended (the open question on an Admin-only live button is not needed unless the owner wants it).
- The old live route still exists on the API behind the Admin guard until stage 3.

## Not done

No push, merge, stage 3, backend route deletion, collection, schema or data change, closing, scheduling or deployment.
