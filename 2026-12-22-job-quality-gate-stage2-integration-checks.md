# Job Quality Gate, stage 2: integration checks before merging

Date: 2026-12-22
Branch: `feat/quality-gate-stage2`, now `9a1f7bb` (was `1b95018`), on main `d3ce9b4`. **Committed locally only. Not pushed, not merged.**
Done on the Neon development database: one single-company collection, run twice. No full collection, no closing, no deletion, no public API change, no Admin UI.

## Result in one paragraph

All six checks pass. I found no defect in the quality code. I found two things you should know before merging: the quality step adds about 1.1 to 1.2 seconds to every company (mostly database round trips), and every collection rewrites all of a company's quality rows even when their content is identical. Both are explained in section 5. I also made small changes so the three commands could be tested through their real path.

## 1. Integration tests for re-judge, backfill and registry correction

The three commands each did their change and then recomputed quality inside top-level script code, which a test cannot call. I moved that logic into three functions in `quality/afterChange.ts` (the commands now just call them), so the tests run the real path. The backfill now also reports which jobs it changed, so only their companies are recomputed.

Six tests (`quality/afterChange.test.ts`):

| Test | What it proves |
|---|---|
| Re-judge | A dry run changes nothing and recomputes nothing. A real one changes the verdict, moves the job to Excluded and out of general search, writes one eligibility-history row, leaves a human review decision exactly as it was, and recomputes nothing when a second run finds nothing to change. A job that was not re-judged keeps its stored fields and its quality content (its row is recomputed to identical content), and another company is untouched. |
| Backfill | A dry run writes nothing. A real run sets the teaser marker, the job's quality becomes Missing source data, other companies are untouched, and a repeat does nothing. |
| Registry correction | Disabling a company moves its jobs to Needs review (reason `COMPANY_INVALID`) while an excluded job stays Excluded. Moving a company keeps its jobs as they were. A repeat does nothing. A dry run writes nothing. Nothing is closed. |
| Failure after a re-judge | The re-judge is kept, its rows are marked stale, the failure is returned (not thrown) with a plain message, and a retry restores current quality. |
| Failure after a correction | The correction is kept, the company is named in the failure, and a retry restores current quality. |
| Start state | Every job has a current row before any change. |

## 2. Controlled single-company collection on Neon

Company 626 (Lever, 15 stored jobs, 8 of them with unclear eligibility). A dry run first (no writes), then two real runs: run 82 and run 83.

| | Run 82 | Run 83 |
|---|---|---|
| Result | ok, list complete | ok, list complete |
| Postings fetched | 42 | 42 |
| Jobs new / updated / unchanged | 0 / 2 / 12 (1 job not listed) | 0 / 0 / 14 (1 job not listed) |
| Quality failed | 0 | 0 |
| Quality step | **1,099 ms** for 15 jobs | **1,223 ms** for 15 jobs |
| Company duration | 6,124 ms | 4,668 ms |
| Fetching | 2,725 ms | 2,582 ms |

Overhead: the quality step is **18% of the company's time in run 82 and 26% in run 83**. A separate timing of the three database phases for the same company: mark stale 201 ms, load 745 ms, write 321 ms, so it is almost all database round trips, not computation.

Estimate for a full collection (not measured, and no full collection was run): 627 companies have stored jobs. At roughly 1.1 s each that is about 12 minutes of added work, spread over the collector's 8 parallel workers, plus a part that grows with job count (the 24,621-job backfill took 86 seconds in one process). Large companies will cost more than this 15-job one.

The evidence the hook uses (taken from the run in memory) matches what the database holds afterwards: recomputing company 626 from the stored run record gave **15 of 15 rows identical** to what the collection stored.

## 3. Jobs, eligibility, experience and review decisions behave as before

I fingerprinted company 626's jobs by column group, and everything outside the company, before and after.

Inside the company (run 82):
- 12 jobs changed only `last_seen_at`.
- 2 jobs changed content (text and hashes, `updated_at`): legitimate source updates. Their eligibility, experience level, skills, experience requirements and history did not change.
- 1 job was not listed: its missed counter went from 0 to 1 and its quality gained the warning label `MISSED_LAST_COLLECTION`, which is the decided behaviour.
- No eligibility status changed, no history row was added, none of the 15 jobs was closed.

Run 83: 14 jobs changed only `last_seen_at`; one changed nothing. The missed job's counter did not rise again because closing's minimum 6-hour gap between misses applies (nothing closes either way).

Outside company 626: stored jobs, **every other company's quality rows**, eligibility history, experience requirements, the company registry, human review decisions (0) and review history (0) were **identical** before and after both runs. The only database changes are: 2 new run records (82, 83), the company's own registry bookkeeping, company 626's job and quality rows as above.

## 4. A failed recomputation marks quality stale and is never search-ready

On real PostgreSQL, for company 626, forcing the quality write to fail (as a lost connection would):

| | Before | Failed recomputation | After a successful retry |
|---|---|---|---|
| Rows stale | 0 | **15 of 15** | 0 |
| Rows whose stored content still says "general search" | 7 | 7 (stale) | 7 (current) |
| General search, counted from current rows | 16,790 | **16,783** | 16,790 |
| Not computed | 0 | 15 | 0 |
| Rows' content | | | identical to before the failure |

So the stale rows still hold their old content, but nothing that reads through the current-rows rule counts them: general search dropped by exactly the 7 they had claimed. The retry restored current rows with identical content. This is also tested for the three commands and for collection.

## 5. Successful retry

Covered in section 4 on real data, and by tests for the collection path (the next collection after a failure repairs the rows), the re-judge path and the registry-correction path.

## 6. Collection failure versus quality failure

Collection and quality outcomes are separate fields: a failed collection sets the company `status` and `error`; a failed quality refresh sets `qualityFailed` and `qualityError`. Run totals count them apart (`failed` and `qualityFailed`). A new tested function, `collectExitCode`, gives the command's exit code: **2** if any company failed to collect, otherwise **3** if only quality failed. If both happen, 2 wins and the quality notice is still printed.

One test runs all four combinations: both fine; collection fails and quality succeeds (the rows are current, now showing the jobs as unverified); collection succeeds and quality fails; both fail (two different messages, two counters, exit 2). The both-fail run is also read back from the stored run record.

## 7. What I changed

- `quality/afterChange.ts`: the three commands' logic as functions that return a quality result instead of throwing; the three commands call them. Only changed jobs' or companies' rows are recomputed.
- `db/qualityBackfill.ts`: the result also lists the changed job ids.
- `db/collector.ts`: records `qualityMs`; adds `collectExitCode`. `cli/collect.ts` uses it.
- `quality/store.ts`: removed an unused function.
- Tests: 6 integration tests and 2 collector tests added.

## 8. Verification

| Check | Result |
|---|---|
| ATS tests | 569 pass (561 before, 8 new) |
| API tests | 46 pass |
| Database tests | 2 pass |
| Typecheck, all workspaces | pass |
| Admin build | pass (build output deleted) |

## 9. Things to know before merging

1. **Overhead** is about 1.1 to 1.2 s per company, mostly round trips. A full collection will take noticeably longer; I estimate minutes, not hours, but I did not measure it.
2. **Every collection rewrites all of a company's quality rows**, because they are marked stale first and then rewritten. Run 83 changed no quality content but rewrote 15 of 15 rows. `qualityChanged` therefore counts rows rewritten, not rows whose content changed. This is the price of the stale-first safeguard. It could be reduced later (compute first, then mark and rewrite only the rows that differ) at the cost of a weaker guarantee if the computation itself fails.
3. **`computed_at` is therefore the time of the last recompute**, normally the last collection. This corrects a sentence in the stage 2 report that said unchanged rows are not rewritten: that is true of `quality:compute`, not of collection.
4. **Not unit-tested:** the commands' argument parsing and printing. Their logic is tested through the functions above. The notice the collect command prints for a quality failure is covered only by reading the code.
5. **If marking rows stale itself fails** (database unreachable), nothing is marked and the run record usually cannot be written either. `quality:compute` (without `--write`) always shows rows that differ from the rules.
6. The one real collection was a single company on Lever. Other providers use the same hook, but I did not run them.

## 10. Not done

No push, no merge, no full collection, no closing, no deletion, no public API change, no Admin UI, no scheduling, no deployment.

Waiting for your approval before pushing or merging.
