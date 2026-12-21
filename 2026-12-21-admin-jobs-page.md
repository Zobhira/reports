# Admin Jobs page connected to the Stored Jobs API

2026-12-21. Branch `feat/admin-jobs-page`, built on main `0480531`. **Local only: not pushed or merged.** No API, schema, collection or scheduling change; the rest of the admin panel is not redesigned.

## What changed (admin app only)

- **Jobs page** (`/jobs`, was "coming soon"): a table of stored jobs from `/admin/stored-jobs` with title (link to the job), company and provider, location, eligibility badge (the reason shows on hover), experience level badge, skill count and quality markers. Shows "N stored jobs · showing M". **Paging** with "Load more" (cursor), as on the Companies page.
- **Filters:** title search, eligibility, experience level, provider, quality marker (has / does not have `NO_DESCRIPTION_FROM_SOURCE`) and **company** (type to search the registry, pick one, clear with ×). Changing a filter restarts the list; a late answer from an older request is ignored.
- **Job detail** (`/jobs/:id`, new page): company, place, eligibility, level and quality badges, apply link; **eligibility** (code, reason, every evidence line, countries, earlier verdicts); **experience** (level, employer field, hint, each requirement with years, required/preferred, source and the quoted evidence); **skills** grouped by kind; the **description** (sanitised, with a clear note when the employer gave none).
- **Reuse, no one-offs:** the existing Table, Select, Badge, Breadcrumbs and API-client patterns. Two shared pieces were pulled out so both job pages use them: `SkillGroups` (the Company-job detail page now uses it too) and `jobMeta` (level and eligibility labels and colours; the Companies page now imports it). The Company pages behave as before.
- **Local-only access:** the page calls the same guarded endpoints. If the API is not running with `ENABLE_ADMIN_ROUTES=true` on this machine, the page shows "The admin API did not answer. Start the API locally with ENABLE_ADMIN_ROUTES=true (local development only)".

## Checks

- **Typecheck passes** (all workspaces) and the **admin app builds** (build output removed afterwards). **Tests: ATS 483, database 2, API 36, all pass.** The admin app has no test setup; I did not add one.
- **Against Neon**, with the API running locally and the browser's origin header, I replayed the requests the page makes: the browser origin is allowed; no filter 24,404 jobs; unclear + fresher 94; Keka + no-description marker 85; "engineer" without the marker 5,081; one company (Emerson) 369; each returns 50 rows and a next cursor. A detail request returned evidence, 4 skills (soft and language), one requirement and a 6,580-character description. Company search works for the picker. The API was stopped afterwards; nothing was written.
- **Not done:** I did not drive the page in a real browser (that would need a browser automation tool installed, which I did not add). The page is checked by typecheck, build and the replayed requests; please look at it once in your browser (`npm run dev` in the admin app, API with `ENABLE_ADMIN_ROUTES=true`).

## Limits

Sorted newest stored first only; no sorting by column, date range or reason-code filter. The title search matches part of the title. Dashboard is still a stub.

## For your decision

Push and merge `feat/admin-jobs-page`?
