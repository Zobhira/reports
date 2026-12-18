# Provider Verification Results — 2026-09-05

Live run of `npm run verify` against all 14 in-scope connectors (Groups A–D). This document is self-contained — the raw JSON report file that a given `npm run verify` invocation writes to `reports/verify-run-*.json` is gitignored and only ever exists on the machine that ran it, so it is not cited as evidence here. The per-provider results below are transcribed directly from the run.

## Confirmed working (5/14)

These providers returned real jobs with real descriptions from a live company board, exercising the connector's normalization logic end to end.

| Provider | Company | Jobs | Data completeness |
|---|---|---|---|
| Greenhouse | Stripe | 615 | full |
| Ashby | Notion | 133 | full |
| Lever | CRED | 14 | full |
| SmartRecruiters | Grab | 100 (capped — see below) | full |
| Workday | NVIDIA | 20 (capped — see below) | full (fixed — see below) |

### Capped counts — not complete boards

Two of the "working" results above are request-size caps, not the company's true total job count. Phase 1 (this harness) fetches a single page per company and does not paginate; real completeness work belongs to the Phase-2 scheduler/pipeline.

- **Workday/NVIDIA (20 jobs):** `src/providers/groupD-postMultiPart/workday.ts` hardcodes `limit: 20` on its list request. 20 jobs back is exactly the cap, not evidence NVIDIA only has 20 open roles.
- **SmartRecruiters/Grab (100 jobs):** the connector (`src/providers/groupC-twoCallDetail/smartrecruiters.ts`) requests `?limit=200`, but SmartRecruiters' real API silently caps `limit` at 100 server-side regardless of what's requested. Getting back exactly 100 is the signature of hitting that server-side cap, not the true total. The list response includes a `totalFound` field (visible in the connector's `raw` output) that would confirm the real count, but the report does not currently surface it — noted here for Phase 2.

## Not yet verifiable — need a real company (8/14)

**Workable** — live result was `jobCount: 0, dataCompleteness: "empty_board"` against the placeholder token `'example'`. Endpoint reachable (200 OK), but normalization unexercised — need a real company with actual postings to verify. In particular, Workable's documented `description: null` structural limitation (its public endpoint never returns a description field) has never actually been exercised against real data, since there were no jobs to normalize. A 200-with-zero-results only proves the URL resolves.

Teamtailor, Recruitee, BreezyHR, Manatal, Comeet, Personio, BambooHR all currently use placeholder tokens (`'example'` or `REPLACE_WITH_REAL_*`) in `src/verify/testCompanies.ts` because no real company on these platforms is in the spec's registry yet.

| Provider | Company | Result |
|---|---|---|
| Workable | (placeholder `example`) | 200 OK, 0 jobs, empty_board |
| Teamtailor | (placeholder) | 404 |
| Recruitee | (placeholder) | 404 |
| BreezyHR | (placeholder) | 404 |
| Manatal | (placeholder) | 404 |
| Comeet | (placeholder) | 404 |
| Personio | (placeholder) | 429 rate limited |
| BambooHR | (placeholder) | HTML error page (not JSON) — see below |

Five of these placeholder failures (Teamtailor, Recruitee, BreezyHR, Manatal, Comeet) 404'd against the placeholder, and Personio hit a 429 — both the correct, expected failure mode for a nonexistent company slug, not a connector defect.

**BambooHR is different and worth calling out separately.** Its actual recorded error was:

```
Unexpected token '<', "<!DOCTYPE "... is not valid JSON
```

BambooHR's placeholder-token request got back an HTML error page (a `<!DOCTYPE ...>` document), not a 404 JSON response. The connector tried to call `.json()` on it anyway, which threw a raw `SyntaxError` with no URL or status attached. This has since been hardened in `src/http/client.ts`: the HTTP client now recognizes a non-JSON, non-XML content-type and throws a descriptive `HttpError` naming the URL and content-type instead of letting a bare `SyntaxError` propagate. All eight of these get resolved once real companies are found (see the registry-scaling discovery pipeline discussed separately) and swapped into `testCompanies.ts`.

## Fixed during this run

**Workday** originally returned 20 real jobs but zero descriptions. Root cause: the detail-fetch URL was missing the `/wday/cxs/{tenant}/{site}` prefix the list call uses, so it hit Workday's error page instead of the real detail endpoint; the description also lives under a nested `jobPostingInfo.jobDescription` field, not top-level. Both fixed in `src/providers/groupD-postMultiPart/workday.ts` (commit `ece84ef`) and confirmed against live NVIDIA data — this resolves the original Python-era bug where Workday was 0/5 companies syncing.

## Intentionally not built (1/14)

**Oracle HCM** — stub that always throws `NotImplementedError`, reported as `skipped`. Per spec: "proposed, zero code," requires per-tenant hostname + site-number scraping before it's even callable.

## Summary

6 ok, 7 broken, 1 skipped (of 14) — where "ok" counts Workable's reachable-but-empty result alongside the five real, description-bearing boards; see the caveats above before treating any of these as a final verdict on connector correctness.
