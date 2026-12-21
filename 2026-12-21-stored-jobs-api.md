# Stored Jobs API, first version (read-only)

2026-12-21. Branch `feat/stored-jobs-api`, commit `9b9e47b`, built on main `f77e43a`. **Approved, pushed and merged:** merge commit **`729ea517de927611509b05880e0a4de5afe9477b`** is the remote main (local and remote verified equal). Before merging, ATS 483, database 2, API 31 tests and typecheck all passed on the branch; the branch was level with main, so main has the same code. No schema change, no scheduling or deployment, and the existing live endpoints are unchanged.

## What was added

Three read-only endpoints under `/admin`, served from the stored jobs (never from the employers' sites):

| Endpoint | Returns |
|---|---|
| `GET /admin/stored-jobs` | A page of jobs, newest stored first, with the total that matches the filters |
| `GET /admin/stored-jobs/:id` | One job in full |
| `GET /admin/stored-jobs/summary` | Counts for the dashboard's first screen |

**List filters:** `eligibility` (eligible, unclear, ineligible), `level` (internship, fresher, junior, mid, senior, unclear), `company` (id), `provider`, `flag` (job carries a quality marker, e.g. `NO_DESCRIPTION_FROM_SOURCE`), `withoutFlag`, `state` (open or closed), `q` (part of the title). Paging: `limit` (1 to 200, default 50) and `cursor` (the `nextCursor` of the previous page). Anything invalid gets a 400.

**A list row** has what a table needs (company name, provider, title, place, countries, workplace and employment type, apply link, posted date, eligibility status, code and reason, experience level, skill count, quality flags, first and last seen, closed time, missed collections). It has **no description and no raw source**, so a page of 50 is about 35 KB.

**The detail** adds the description, the eligibility evidence, the full eligibility history, the experience (level, level hint, source years, ATS-versus-description conflicts, every requirement with its evidence), the skills, the quality flags, locations, salary and the whole lifecycle. The raw source payload is returned only with `?include=raw`.

**The summary** has: total, open, closed and "missed the last collection" counts; companies with jobs; counts by eligibility status; by reason code within each status; by experience level within each status; by provider (total, eligible, unclear, ineligible); by quality flag; and the last collection run (status, times, totals).

## Local development only

These endpoints hold sensitive admin data and the API has no sign-in, so a request is answered only when **all** of the following hold; otherwise the reply is the same 404 as for a route that does not exist:

1. `ENABLE_ADMIN_ROUTES=true` is set (off by default; documented in `apps/api/.env.example`).
2. `NODE_ENV` is not `production`.
3. The request comes straight from this machine (the socket address is loopback) and carries no forwarding header (`X-Forwarded-For`, `X-Real-IP`, `Forwarded` and similar). Behind a reverse proxy the socket address is always loopback, so any forwarded request is refused.

The existing live company endpoints and the health check are unchanged and tested without the switch. The review route keeps its own switch.

## Verified against Neon

I started the API locally on a spare port with the switch on, queried it, and stopped it afterwards (the process was mine).

| Check | Result |
|---|---|
| Summary | 2.3 s: 24,404 jobs, 24,404 open, 0 closed; eligible 20,180, unclear 4,185, ineligible 39; 627 companies; `NO_DESCRIPTION_FROM_SOURCE` 2,731; the last run is the most recent collection; every figure agrees with the figures in the earlier reports |
| List (eligible fresher jobs, 3 per page) | 0.55 s: total 831 (the same 831 fresher eligible jobs counted before), next cursor returned |
| Flag filter (`NO_DESCRIPTION_FROM_SOURCE` and Oracle) | total 2,585, rows carry the flag |
| Detail | all sections present; description 3,778 characters, 3 skills, 1 requirement |
| Corrected Emerson job 19085 | ineligible, on-site abroad, history shows the earlier wrong verdict, not closed |
| Forwarded request | 404 |
| `limit=999` | 400 |
| Live `/companies` | 200, unchanged |

Nothing was written to the database.

## Tests

11 new API tests; **API 31, ATS 483, database 2; typecheck passes.** They cover: the endpoints answer 404 unless switched on, in production, from another address, or when forwarded; the live endpoints work without the switch; list shape (no description or raw), order and total; paging by cursor without repeats; every filter and the total following the filters; 400 for bad queries (limit, cursor, enum values, flag text, state, empty search); detail content including history, requirements and flags; raw only on request; 404 and 400 for bad ids; and the summary counts agree with the database.

## Notes and limits

- **Not public, not production-ready as is.** It is a development tool until sign-in exists; the guard is deliberately strict.
- The list counts the total on every request; fine at 24,000 rows (0.5 s over Neon). Sorting is by id only; sorting by posted date or filtering by date range, by skills or by eligibility code is not in this version.
- The summary does five grouped queries; 2.3 s over Neon, faster on a local database. It can be cached later if needed.
- The admin web app is unchanged and still uses the live endpoints. Switching its pages to these endpoints is the next step.

## Next (not started)

Waiting for your instructions. Candidates: switch the admin Jobs and Dashboard pages to these endpoints, or add collection-run and registry-health endpoints. The admin app is unchanged.
