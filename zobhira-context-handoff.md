# Zobhira: context handoff

Last updated 2026-12-21. Read this first in a fresh conversation. No earlier handoff existed; this is the first.

## Product

A job board for **interns to mid level (0–5 years)**, India-focused. Senior jobs are shown but are not the focus. Users apply directly on the employer's page; aggregator links are not a source.

## Repositories

| Repository | Holds |
|---|---|
| `Zobhira/core-application` (private) | Code. npm workspaces: `apps/api`, `apps/admin`, `packages/ats`, `packages/database` |
| `Zobhira/reports` (public) | Reports and evidence only. Never secrets, connection strings or personal data |

Plan for hosting: frontends on Cloudflare or Vercel, backend and `postgres:18` on a VPS; Neon for local development. Nothing from this work is deployed.

## Code state

| Branch | State |
|---|---|
| `main` (`523b6a0`) | Live behaviour: jobs are fetched on each request, none stored. Includes the experience-level and experience-extraction work |
| `feat/job-storage-phase1` (`aef2c11`) | Phases 1–3. **Local only: not pushed, not merged** |
| `feat/experience-step2b1` (`35108c9`) | Pushed. **Superseded by Phase 1; do not merge** |

## Six-phase plan

| Phase | Work | State |
|---|---|---|
| 1 | Jobs schema and experience persistence (`71d6386`) | Provisionally approved |
| 2 | Manual collector (`71f1167`) | Approved |
| 3 | Completeness and closing simulation (`aef2c11`) | Approved |
| 4 | Controlled daily trial | **Plan written, waiting for approval. Nothing built or run** |
| 5 | Production: back up, migrate, schedule on the VPS | Not started |
| 6 | API reads stored jobs behind `JOBS_SOURCE=live\|db` | Not started |

## Verified results

**Phase 2** (30 companies, throwaway database): 1,901 jobs stored; a second run created and rewrote none; no rate limiting; about 11 KB per job. Tests: ATS 408, database 2, API 20.

**Phase 3**: of 738 companies, 395 boards verified complete, 325 unknown, 4 incomplete, 14 not found. Manatal pagination bug fixed on the branch (still in `main`). Sample run stored 2,373 jobs. Tests: ATS 428, database 2, API 20. "Would close" is proven by tests, not yet seen on real data.

Reports: `2026-12-21-job-storage-architecture.md`, `2026-12-21-job-collector-phase2.md`, `2026-12-21-completeness-closing-phase3.md`.

## Rules that still apply

- Do not push, merge, deploy, migrate or write to Neon without the owner's approval.
- Closing and deletion stay off; no scheduling yet; the API keeps fetching live.
- Workday is excluded. No paid services. Do not add companies unasked.
- Keep the review API (`ENABLE_REVIEW_ROUTES`) off in production; the API has no sign-in.
- Do not get around rate limits or disguise the crawler. Do not guess missing values.
- Explain things in plain language. Approve each phase before the next.

## Working notes

```
npm test                                   # uses a throwaway in-memory Postgres (PGlite)
npm run typecheck
npm run collect -w @zobhira/ats -- --company 12,34     # dry run
```

- `--write` needs the migration `20261221000000_jobs`, applied so far only to throwaway databases. It may still be edited in place until a real database has it.
- Another test database is used only when `ZOBHIRA_TEST_DATABASE_URL` is set.
- On Windows, `prisma generate` can report a locked engine file while the API dev server runs; the client is still generated.

## Open issues

- 325 companies (Ashby, Keka, Recruitee, Personio and others) cannot be verified, so their jobs would never close.
- Jobs that disappear stay public in the new tables until closing exists. Do not serve the API from them yet.
- Large boards can exceed the 10-second request timeout during concurrent collection.
- 14 companies return "not found".
- Three Oracle boards report one or two more jobs than they return.
- Stored-job persistence has not been tested on a real `postgres:18` server.
- Company moves between providers leave old jobs open.

## Next step

Wait for approval of `2026-12-21-phase4-trial-plan.md`. Then, in order: build the local-only guard, settings, report additions, summary and backup scripts; install native PostgreSQL 18 on the laptop; apply the migration to that database only; run the 7-day manual trial on 65 companies.

Still not approved: running any collection for the trial, applying a migration, writing to Neon or production, enabling closing, scheduling, push or merge.

Open questions for the owner: native PostgreSQL or Docker; who checks "would close" jobs; sample size and length.

Also found: Manatal, Workable and Comeet jobs carry no apply link, which conflicts with the direct-apply requirement.
