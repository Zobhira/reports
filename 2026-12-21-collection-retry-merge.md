# Retry for temporary collection timeouts: merge report

2026-12-21. Branch `fix/collection-retry` (fix commit `562e49b`) **pushed and merged into `main`. Final commit: `e82d0115ef8cabd51c2efaa5652530be7515a5ae`.** The remote `main` matches it, and the merged tree is identical to the tested branch.

## Why

In the 30-company collection, HighLevel failed once with "This operation was aborted": a normal request passed the 10-second limit while other companies were being read in parallel. Read alone it took 2.5 seconds. The company lost a whole run until the next one.

## What changed

One place, the shared HTTP client, so every provider gets it.

| | Behaviour |
|---|---|
| Retried | A request that hits our 10-second limit or loses its connection (reset, timeout, dropped socket), up to **2** more tries. Waits of 1 s, then 2 s. The caller's `maxRetries` still caps it. 502 and 504 (gateway timeouts) join 429 and 503. |
| Not retried | A name that does not resolve, a refused connection, 403, 404, 500, a wrong content type. |
| Rate limits | Each retry waits for its host slot and pacing like any request, so the per-host and shared-domain limits hold. Retry-After handling for 429 is unchanged. |
| Final error | "Timed out after 3 attempts" instead of "This operation was aborted". |
| Database | Unchanged. A company is fetched fully before anything is saved, so a retry cannot duplicate or rewrite a job, and a company that still fails writes nothing. |

Scheduling, closing, eligibility rules and unrelated code were not touched.

## Checks on `main`

- Typecheck passed. ATS 448 of 448, database 2, API 20. Seven new tests cover retry then success, giving up, `maxRetries`, dropped connections, gateway timeouts, non-retried errors, and the host limit holding during retries.

## Development database test (before merge)

- **Injected timeouts:** the first attempt of every request timed out for HighLevel, Welo, Elastic, Finnable, Chubb, QAD and OpenAI. All recovered with full lists; 0 created, 0 updated, 717 unchanged.
- **Always timing out (Netomi):** failed after exactly 3 attempts, nothing written.
- **Forced 404 (ASAPP):** failed after 1 request, not retried.
- **Stored jobs:** 2,394 before and 2,394 after, none changed.
- **Plain real run of the 30 companies:** 44 s, 680 requests, 0 failed, 0 rate-limited, nothing written.
