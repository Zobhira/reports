# Job ingestion hardening: results (19 December 2026)

Branch `feat/ats-ingestion-hardening`, not pushed. No companies added, no jobs table, no paid AI.

## How it was measured

The same 20 companies, fetched read-only before the fixes and again after them
(5 SmartRecruiters, 4 Oracle, 5 Workday, 1 each of Greenhouse, Ashby, Lever, Keka, Recruitee, Personio).
This is **not** a run of all 830 companies. Job boards change between runs, but only by a little.
"Listable" means it passes the India / open-to-India filter.

Repeat it with `npm run provider-run -w @zobhira/ats -- --ids <ids> --out <file>`
(ids used: 5,129,8,162,177,653,645,644,662,272,282,121,122,123,64,23,20,1841,1211,110).

## Jobs per provider

| Provider | Companies OK | Jobs returned | Listable | Avg description length |
|---|---|---|---|---|
| SmartRecruiters | 5/5 → 5/5 | 188 → 648 | 188 → 648 | 1,294 → 2,355 |
| Oracle | 4/4 → 4/4 | 543 → 749 | 543 → 749 | 4,516 → 4,766 |
| Workday | 1/5 → 1/5 | 39 → 200 | 21 → 83 | 12,591 → 12,412 |
| Greenhouse | 1/1 | 456 → 456 | 88 → 88 | unchanged |
| Keka | 1/1 | 181 → 181 | 152 → 152 | unchanged |
| Lever | 1/1 | 64 → 64 | 63 → 63 | unchanged |
| Ashby | 1/1 | 45 → 45 | 45 → 45 | unchanged |
| Recruitee | 1/1 | 44 → 44 | 29 → 29 | 2,538 → 3,987 |
| Personio | 1/1 | 36 → 36 | 2 → 2 | unchanged |

## Field completeness (all listable jobs: 1,131 before, 1,859 after)

| Field | Before | After |
|---|---|---|
| Description | 94% | 96% |
| Apply link, posted date | 100% | 100% |
| Employment type | 53% | 70% |
| Department | 63% | 73% |
| All locations (list) | 0% | 100% |
| Workplace type | 0% | 36% |
| Minimum experience (years) | 147 jobs | 149 jobs |
| Maximum experience (years) | 0 | 147 jobs |
| Salary | 0 | 62 jobs (3%) |
| Education | 0 | 51 jobs (3%) |
| Skills given by the source | 0 | 14 jobs |

Blank means the source did not say. Nothing is guessed from description text.

## Partial failures in the after run

* Workday: JLL, BD India, Intel and NVIDIA refused with "Rate limited" (429), before and after.
  Each got 4 tries. Slower pacing did **not** get them through, and the cause is not confirmed.
* SmartRecruiters and Oracle: every listed posting was read; no page or detail call failed.
* Workday Salesforce: all 213 search results read; no failures.

## Tests

| Suite | Before | After |
|---|---|---|
| ats | 233/234 (1 intermittent database test) | 258/258 |
| api | 19/19 | 19/19 on a second run; 2 failed while the provider run was also using the database |
| database | 2/2 | 2/2 |
| typecheck errors | 0 | 0 |

## Changed files (after the starting-point commit 682c0a0)

* Pagination: `providers/groupC-twoCallDetail/smartrecruiters.ts`, `providers/groupD-postMultiPart/oracle.ts`, `providers/coverage.ts`
* Workday and rate limits: `providers/groupD-postMultiPart/workday.ts`, `http/client.ts`
* Fields: `normalize/structured.ts`, `providers/index.ts`, `types.ts`, `providers/groupB-oneCallVaried/recruitee.ts`
* Tools: `cli/providerRun.ts`, `cli/evaluate.ts`, `eval/score.ts`, `cli/healthCheck.ts` (longer timeout), `package.json`
* Tests: the new `*.pagination.test.ts`, `client.family.test.ts`, `structured.test.ts`, `score.test.ts`, `recruitee.description.test.ts`,
  plus small edits to existing SmartRecruiters, Workday and HTTP client tests

(Paths are under `packages/ats/src/`.)

## Evaluation samples

`npm run evaluate -w @zobhira/ats` reads the three CSVs in `reports/audit/evidence/`.
All human columns are still blank, so **no accuracy figure exists**. The samples were picked
to probe weak spots, so even once filled they will not give pipeline-wide accuracy.

## Unresolved limitations

1. Most Workday companies are still likely to fail. The last full audit got 2 of 92.
2. Workday still searches only for the word "India", so roles open to India but not matching it are missed.
3. The India filter still looks at the single `location` field, not the new full `locations` list.
4. Big boards are now slow to open live (Salesforce about 2 minutes, Honeywell 52 seconds), and very large
   Workday boards could exceed the 5-minute health-check timeout. A background worker is the proper answer.
5. More requests than before: SmartRecruiters 193 → 686 and Oracle 555 → 771 in this run.
6. Coverage warnings (`coverage`) are returned by the connectors but not yet shown in the admin app.
7. Salary periods are kept in each provider's own wording and are not converted.
8. Personio's experience years now feed the experience-level classifier.
9. SmartRecruiters "company description" text is kept in the raw data only.
