# Zobhira: context handoff

Last updated 2026-12-22, after merging Oracle listed skills (`main` = `64de042`). Read this first in a fresh conversation.

## Product

A job board for **interns to mid level (0–5 years)**, India-focused. Senior jobs are shown but are not the focus. Users apply directly on the employer's page; aggregator links are not a source.

## Repositories

| Repository | Holds |
|---|---|
| `Zobhira/core-application` (private) | Code. npm workspaces: `apps/api`, `apps/admin`, `packages/ats`, `packages/database` |
| `Zobhira/reports` (public) | Reports and evidence only. Never secrets, connection strings or personal data |

## Current direction (owner's latest instruction)

- Backend pipeline **plus local-only admin tooling** (Admin Panel and `/admin` API). Use the existing **Neon** development database.
- **Install no Docker, PostgreSQL or other infrastructure.** No scheduling, deployment, VPS setup or production optimisation. No paid services.
- Merge only tested, working code into `main`, **after the owner's approval**; after each merge wait for the next instruction and start no additional work.
- Workday stays excluded. Do not scrape pages or guess URLs (Manatal apply links stay empty). Do not disguise the crawler or get around rate limits.
- Admin endpoints are local development only (`ENABLE_ADMIN_ROUTES=true`, not production, this machine, not forwarded) and have no sign-in. The review API (`ENABLE_REVIEW_ROUTES`) likewise. Do not expose either publicly.
- Human review decisions are kept apart from automatic eligibility and **do not change public visibility**; an override policy is not approved yet.
- Never print or store connection strings, passwords or API keys in reports or logs.

## Code state

`main` = `64de042` (pushed, local = remote). Everything below is merged. Nothing is waiting except what is listed as unmerged.

| Area | State |
|---|---|
| Pipeline | Job storage, manual collector (dry run by default, `--write`), completeness checks, closing **simulation only**, Oracle paging fix, apply-link fixes, retry, stored countries, quality markers, `rejudge`, registry corrections |
| Admin API (`/admin`, local only) | stored jobs, collection runs, registry health, eligibility review (the only endpoints that write, and only to the review tables) |
| Admin Panel | Dashboard (counts link to Jobs), Jobs (+ detail), Collection runs (+ detail), Registry health, **Companies (legacy live view)**, Settings (stub) |
| Eligibility review | Tables `job_review_decisions` and `job_review_history`, local API, merged |
| Oracle | Detail request uses `expand=skills`; employer-listed skills stored in `jobs.listed_skills` apart from text skills, no requirement level; marker `TEASER_ONLY_DESCRIPTION` |

**Unmerged:** `feat/admin-review-page` (`d068bf3`): the Eligibility Review page in the Admin Panel (built, browser-tested, awaiting approval to push and merge; reports `2026-12-22-admin-review-page.md` and `2026-12-22-admin-review-page-verification.md`; re-checked 2026-12-22 against main `64de042`: merges cleanly, no changes needed). `feat/experience-step2b1` is superseded: never merge.

## Database state

Neon **development** database only; the **production database has none of the migrations or data corrections** (jobs, countries, quality flags, review tables, listed skills, registry corrections, backfills, rejudge). Migrations applied on Neon: `20261221000000_jobs`, `20261221120000_job_countries`, `20261221180000_job_quality_flags`, `20261222100000_job_review_decisions`, `20261222120000_job_listed_skills`. Do not edit an applied migration; add a new one.

Content: **24,404 stored jobs** (20,180 eligible, 4,185 unclear, 39 ineligible), 627 companies with jobs, 80 collection runs (all completed; 24 with failures). Registry 830 companies: 729 healthy, 0 failing, 92 never collected (all Workday, excluded), 9 disabled. Completeness: 395 complete, 13 incomplete, 330 unknown, 92 none. Quality markers: 2,731 `NO_DESCRIPTION_FROM_SOURCE`, 28 `TEASER_ONLY_DESCRIPTION` (backfill run 2026-12-22; a second run changes 0). Employer-listed skills are stored for only **6 jobs** (the test sample): the rest fill in at the next Oracle collection. Review tables are empty (test rows were removed).

## Verified results

- Tests on `main`: ATS 496, database 2, API 46 pass; `npm run typecheck` and the admin build pass. Admin app has no automated tests (checked by hand in a browser each time).
- Oracle sample (24 live jobs, four tenants): eligibility, experience level, text skills and experience requirements identical to stored; only listed skills and markers changed. Detail calls median 408 ms plain vs 416 ms with skills; responses +18% (about 12.6 MB over a full Oracle run).
- Reports are in this repository, one per feature, named `2026-12-2x-<topic>.md`; the per-feature lines below list the latest.

## How to run

```
npm test                                  # throwaway in-memory Postgres, never Neon (run -w @zobhira/ats|database|api)
npm run typecheck
cd apps/admin && npx vite build           # then delete apps/admin/dist (not gitignored)
npm run collect -w @zobhira/ats -- --company 12,34            # dry run
npm run collect -w @zobhira/ats -- --company 12,34 --write    # writes to the Neon database in .env
npm run quality:backfill -w @zobhira/ats [-- --write]         # sets quality markers only
npm run rejudge -w @zobhira/ats -- --job 1,2 [--write]        # judges stored jobs again
```
Admin Panel: set `ENABLE_ADMIN_ROUTES=true` in `apps/api/.env` (the API reads that file **only at start**, so restart it), start the API (port 4000) and `apps/admin` (port 5173). Closing is simulation only: nothing sets `closedAt`, nothing deletes.

## Open issues

- **Neon list queries were slow at times** (4 to 9 s, once 18 s) and the database was unreachable for a stretch (that time, this machine's internet). Not investigated further.
- **The API has no sign-in**, so admin and review routes are local only. Production needs a separate decision.
- **Companies page** reads jobs live from employers' sites (legacy, slow); Settings is a stub.
- **Employer-listed skills** are recruiter-entered and uneven (some are free text) and are not shown in the Admin Panel yet.
- **Teaser-only descriptions** exist only where the Oracle detail is empty (28 jobs); 2,731 jobs have no usable description at all.
- Three Oracle boards (JPMorgan, Oracle, DTCC) stay **incomplete** by decision: Oracle counts 1–3 postings it never returns. Their jobs never close; do not change this without the owner's approval.
- Manatal jobs have no apply link by decision: the provider exposes none; no HTML scraping, no guessed URLs (see `2026-12-21-apply-links.md`). Workable links are fixed and merged.
- Data quality audit of the 843 stored jobs (read only; see `2026-12-21-data-quality-audit.md`): main findings are Manatal links (decided), leadership/"Senior" titles graded by years alone, thin skill coverage outside software (Keka 3.3 skills a job), and 59 jobs with unclear level. Stored jobs match live providers 843/843. Awaiting the owner to choose what, if anything, to fix.
- Thirty-company controlled collection into the development database (see `2026-12-21-thirty-company-collection.md`): 843 -> 2,394 jobs (33 companies), 3 runs of 55/42/44 s, third run wrote nothing (idempotent), no critical issue. One transient timeout (HighLevel) recovered next run. Database 19.3 -> 50.0 MB (about 20 KB a job). Closing still off; no code changed.
- Timeout retry merged: temporary timeouts and dropped connections are retried at most twice in the shared HTTP client (see `2026-12-21-collection-retry-merge.md`); permanent errors are not retried. The HighLevel timeout in that run is resolved.
- Source countries are now stored (`jobs.countries`, migration `20261221120000_job_countries`, applied to the development database, NOT yet to any production database). Verdicts reproduce from stored fields for all 2,394 jobs; no eligibility changes (see `2026-12-21-eligibility-evidence-merge.md`). The development database holds 2,394 jobs from 33 companies; migrations applied: baseline, jobs, job_countries.
- Full manual collection of all 738 active non-Workday companies into the development database, run twice (see `2026-12-21-full-collection.md` and the per-company CSV): 24,341 jobs from 623 companies (20,188 eligible, 4,153 unclear), 275 MB, 31.8 and 29.4 min. Repeat created 0 and changed no eligibility. No critical issue. 14 companies return 404 (stale boards, not removed). 3 Oracle boards stay incomplete. Closing, deletion, scheduling and the public API untouched. Assumed storage limit 500 MB (the real limit is not known); about 225 MB headroom remains.
- Stale boards: **merged**, remote main = `d36765b1633202659ca772e4249c25e4dc537230` (branch `fix/stale-registry-boards`; see `2026-12-21-stale-registry-boards.md`). Of the 14 companies with 404s: 5 moved to new Ashby boards (Cribl mapping not independently confirmed; Verge Genomics renamed Verge Labs), 9 disabled with the reason kept (incl. Instabase, whose feed is unreadable). Tempo Energy and Tempo.io stay separate. Neon: 24,377 jobs, 275.6 MB, no failing active companies. Applied to the development database only; production still needs `npm run registry:correct -w @zobhira/ats -- --write`. Tests ATS 483, database 2, API 20.
- Oracle missing descriptions (read-only audit, `2026-12-21-oracle-missing-descriptions.md`): 2,526 Oracle jobs (30%; 2,373 of them Aster DM Healthcare) have no description because the employer left the fields empty; every public Oracle resource, detail variant and child resource returns them empty, confirmed by a live re-check of 34 jobs. Only identical company boilerplate is filled (not usable). Nothing is lost by the connector. Options A to F listed in the report; no code or data changed; awaiting approval.
- NO_DESCRIPTION_FROM_SOURCE marker (Option B): **merged**, remote main = `443204307255339d1010f2a651b3750b1eadb200` (see `2026-12-21-no-description-marker.md`). Column `jobs.quality_flags` + migration `20261221180000_job_quality_flags` **applied to Neon dev, NOT production**; backfill run on Neon (2,730 of 24,377 marked: Oracle 2,584, Aster 2,410), repeat 0 changes, every other field fingerprint-identical. Neon now 24,391 jobs, 263 MB. Production needs the migration plus `npm run quality:backfill -w @zobhira/ats -- --write`. Tests ATS 483, database 2, API 20.
- Backend readiness audit (read-only, `2026-12-21-backend-readiness-audit.md`): collection, storage, eligibility, skills, experience, quality flags are ready; closing is simulation only. Essential next: a read API over stored jobs (today `/companies/:id/jobs` calls employers live; admin Jobs, Dashboard and Settings are stubs), run and registry-health endpoints, a basic guard. Confirmed bug B1: "Hajdú-Bihar" read as Bihar makes 44 Hungary/Romania jobs eligible. Open decisions: Manatal jobs without apply link (500 eligible), review path for 4,185 unclear jobs, closing rule for 271 "unknown completeness" companies (5,022 jobs), experience policy points. Awaiting your instructions.
- Eligibility fix: **merged**, remote main = `f77e43a858dfff6e21fa58dcc9a3e9a4337f741e` (see `2026-12-21-foreign-region-names.md`). "Hajdú-Bihar" (Hungary) and US towns named Delhi/Madras/Calcutta/Baroda no longer read as India. On Neon all 39 wrongly eligible Emerson jobs are corrected (37 by recollecting, 2 stale ones by the new `npm run rejudge -w @zobhira/ats -- --job <ids> [--write]`, which keeps history and never closes or deletes). Neon: 24,404 jobs, 20,180 eligible, 39 ineligible. Tests ATS 483, database 2, API 20.
- Stored Jobs API: **merged**, remote main = `729ea517de927611509b05880e0a4de5afe9477b` (feature commit `9b9e47b`; see `2026-12-21-stored-jobs-api.md`): read-only `/admin/stored-jobs` (list with filters and paging), `/admin/stored-jobs/:id` (detail, raw only with `?include=raw`) and `/admin/stored-jobs/summary`, served from stored data. Local development only: needs `ENABLE_ADMIN_ROUTES=true`, refuses production, non-loopback and forwarded requests (404). Live company endpoints unchanged. Verified on Neon; no schema change. Tests API 31, ATS 483, database 2. Next: switch admin pages to it; then run and registry-health endpoints.
- Runs and registry API: **merged**, remote main = `04805318cda08b0cd54228b4c97a1fdba3299e92` (feature commit `9a9390e`; see `2026-12-21-runs-registry-api.md`): read-only `/admin/collection-runs` (history, duration, job counts, failures; `:id` detail with per-company errors and completeness) and `/admin/registry-health` (+ `/summary`: by provider, health, last success, failure streak, list completeness). Same local-only guard; no schema or collection change. Verified on Neon (jobs created across 80 runs = 24,404 stored). Tests API 36, ATS 483, database 2.
- Admin Jobs page: **merged**, remote main = `fc1130cb448416ab9f3012589d7fba535c1d35a8` (browser smoke-tested in Edge against Neon; one label fix); see `2026-12-21-admin-jobs-page.md`): `/jobs` reads the stored jobs API (paging, filters for eligibility, level, company, provider, quality marker, title) and `/jobs/:id` shows description, skills, experience requirements, eligibility evidence and history. Shared SkillGroups and jobMeta extracted. Needs the API with ENABLE_ADMIN_ROUTES=true locally. Typecheck and build pass; tests ATS 483, database 2, API 36. Dashboard page still a stub.
- Admin Dashboard: **merged**, remote main = `61d2e5a8963c90f87137268c0842d66d9d59dd5d` (feature commit `2c920f0`; see `2026-12-21-admin-dashboard.md`): `/` shows job totals by eligibility, experience level (all and eligible), by provider with registry companies, the latest 10 collection runs, registry health and completeness, and data quality (2,731 missing descriptions, unclear reasons). Admin app only; browser-tested on Neon data; tests ATS 483, database 2, API 36; typecheck and build pass.
- Dashboard links: **merged**, remote main = `1cd06590f3769cb9310578b3706f77ec984f8c86` (feature commit `7d162a8`; see `2026-12-21-dashboard-links.md`): Dashboard tiles, experience bars, provider counts and quality badges link to `/jobs` with filters; the Jobs page reads and writes eligibility, level, provider, flag, withoutFlag, q and company in the URL (Back/Forward, reload, bookmark work). Admin app only; browser-tested; tests ATS 483, database 2, API 36; typecheck and build pass. **Open issue, not investigated:** Neon list calls took 4-9 s (once 18 s) during the test against about 0.5 s earlier, while `/companies` stayed 0.6 s; details and hypotheses in the report.
- Admin Collection runs pages: **merged**, remote main = `5ecb1ad28586ac0ab6639e8bce7fe8442d367dea` (feature commit `0c4cf68`; see `2026-12-21-admin-runs-page.md`): `/runs` (history, status filter, paging) and `/runs/:id` (per-company results, errors, completeness evidence, counts, link to the company's jobs). Admin app only. Smoke-tested in a browser on the real Neon data (80 runs; created counts add up to 24,404; Finvest 404 shown in run 71) and on synthetic data for detail paging. Tests ATS 483, database 2, API 36; typecheck and build pass. The long "can't reach database" outage was this machine's internet, not Neon.
- Admin Registry health page: **merged**, remote main = `142cf0d998c383947338c08b9bea1976b4cbc71f` (feature commit `c367b9a`; see `2026-12-21-admin-registry-page.md`): `/registry` lists the 830 companies with provider, health, last success, failure streak, completeness and last error; filters (name, provider, health, completeness, tier) live in the URL; paging; expandable row shows the error or disabled reason and the company's own latest-run result. **Health and completeness are kept as separate statuses** (separate columns, filters and counts). Admin app only; browser-tested on real Neon data; tests ATS 483, database 2, API 36; typecheck and build pass.
- Admin Panel audit (read-only, 2026-12-22, main `142cf0d`; see `2026-12-22-admin-panel-audit.md`): the panel is read-only (Dashboard, Jobs, Runs, Registry); all management actions are CLI-only. Missing for a dev-stage panel, in priority order: (1) eligibility review: reason-code filter, then stored human decisions that override the automatic verdict (schema change; 4,185 unclear jobs, about 790 at junior level or below); (2) a data-quality view (505 Manatal jobs without apply link, 511 without posted date, 731 experience conflicts, 4,118 eligible without skills, 102 active companies with no stored jobs); (3) registry actions (enable/disable, collect one company, audit log); (4) start a collection from the panel. Decisions needed: write endpoints (local only), whether human decisions override, review scope. Nothing changed.
- Eligibility Review foundation: **merged**, remote main = `6d52e04f31057227958860d6abad5098193fd2f6` (feature commit `23719c8`; see `2026-12-22-eligibility-review-foundation.md`): tables `job_review_decisions` and `job_review_history` (additive migration `20261222100000_job_review_decisions`, **applied to the Neon dev database only, not production**); local-only admin API `/admin/review/summary`, `/jobs`, `/jobs/:id`, `PUT /jobs/:id` (only unclear jobs; revisions keep history). Human decisions are separate from automatic eligibility and survive re-collection; public visibility unchanged; no authentication yet. Neon: 4,185 unclear, 789 priority, 0 reviewed. Tests ATS 484, database 2, API 44; typecheck and admin build pass. Not started: Review UI, override policy.
- Admin Panel errors fix: **merged**, remote main = `a412f54ef2cce15668e1fa0fb29dbe89256724a0` (feature commit `2296bbb`; see `2026-12-22-admin-panel-errors.md`): root cause was the running API process having the admin guard closed (the admin switch not in its environment; the dev command reads its settings file only at start), so every /admin request was 404; code and Neon were fine. Fix: API start-up log line saying whether admin routes are on, clearer panel message; guard unchanged. To use the panel: set the admin switch in the local API settings file and restart the API. Tests ATS 484, database 2, API 46; typecheck and build pass.
- Admin Eligibility Review page (branch `feat/admin-review-page`, `d068bf3`, local only, awaiting approval; see `2026-12-22-admin-review-page.md`): `/review` lists unclear jobs (internship, fresher, junior first) with filters (reason code, level, review state, title) kept in the URL, paging, an expandable row showing the automatic verdict and its evidence separately from the human decision, a form to record or revise Eligible/Ineligible with a reason, and decision history. Uses only the review APIs; automatic verdict and public visibility untouched. Browser-tested on Neon (4,185 unclear, 789 priority); test decisions removed afterwards. Tests ATS 484, database 2, API 46; typecheck and build pass. Open: override policy (whether a decision may ever change public visibility). Re-check on main `64de042`: tests ATS 496, database 2, API 46, typecheck and build pass; browser run on Neon found no problems; test decision removed (review tables 0 and 0).
- Oracle/Honeywell investigation (read-only, 2026-12-22, main `a412f54`; see `2026-12-22-oracle-honeywell-investigation.md`): the collector does fetch full per-job detail for Oracle. For Honeywell "Software Engr I" Pune 160453 Oracle itself returns no description, responsibilities or qualifications (also live today), so only the list teaser is stored (366 chars, template placeholders, not flagged); the other Pune job and both Bangalore jobs are complete. Real connector gap: Oracle returns a structured skills list only with `expand=all`, which the connector does not request (160453 has 4). Scope: 2,563 of 8,310 Oracle jobs have empty detail text (Honeywell 18 of 252). Options: flag teaser-only descriptions, then merge employer-listed skills; nothing changed, awaiting approval.
- Oracle listed skills + teaser marker: **merged**, remote main = `64de042a6d656ba904168ab4940dad39e1d47ed4` (feature commits `1abb467`, `93b4827`; see `2026-12-22-oracle-listed-skills.md` and `2026-12-22-oracle-listed-skills-merge.md`): connector requests `expand=skills`; `jobs.listed_skills` (employer-listed skills: original name, source, id, section, normalised terms; no requirement level) apart from text skills; marker `TEASER_ONLY_DESCRIPTION` (28 jobs). Migration applied to the Neon dev database only. Quality backfill run on Neon: only quality markers changed (hash of every other column identical before and after), repeat run changes 0. **No full Oracle collection has been run.**
- 325 companies cannot be verified complete, so their jobs would never close.
- Jobs that disappear stay public in the new tables. Do not serve the API from them yet.
- Large boards can exceed the 10-second request timeout when many are read at once.
- 14 companies return "not found".
- The collect command has no option for concurrency or timeout yet (8 companies, 10 s).

## Rules that still apply

- Do not push or merge without approval. No scheduling, deployment or unrelated features. Keep the review API off in production; the API has no sign-in.
- Do not get around rate limits or disguise the crawler. Do not guess missing values.
- Explain things in plain language.

## Next step

**Wait for the owner's next instructions.** Candidates already discussed, none started: approve and merge `feat/admin-review-page`; run the Oracle collection to fill in listed skills (the owner said "not yet"); show employer-listed skills on the Admin job page; the eligibility override policy; registry actions and starting a collection from the panel (see `2026-12-22-admin-panel-audit.md`); a data-quality page; closing rule for incomplete lists; Manatal jobs with no apply link (505).
