# Admin Panel: Quality Gate visibility

Date: 2026-12-22
Branch `feat/admin-quality-gate`, on main `36bf3a5`. **Committed locally only. Not pushed, not merged.**
Read-only. No change to the public API, collection logic, job closing, scheduling or deployment. No database writes by the feature itself.

## What was added

1. **Admin API (read-only, local development only, same guard as the other admin routes).**
   - `GET /admin/stored-jobs` accepts `quality` (Public-ready, Needs review, Missing source data, Excluded, Closed, or Not computed) and `reason` (one reason code). Bad values get a 400. They combine with the existing filters.
   - Each job in the list carries a `quality` block (state, why it is not computed, reason codes).
   - The job detail carries the full result: freshness, reasons with their plain detail, labels, and a checklist of seven requirements (title, company, automatic eligibility, location, apply link, description, still open), each met or not met with its reason codes.
   - The summary carries counts for every state, a breakdown of Not computed (no result, older rules version, stale), counts per reason code and the number of companies with stale results.
2. **Jobs page.** A Quality Gate filter and a reason-code filter (in the address, so dashboard tiles and bookmarks link to them), and a Quality Gate badge with its reason count. The old "Quality" column and filter were renamed **Source markers** so the two are not confused.
3. **Job detail.** A **Quality Checklist** section (ticks and crosses with reason codes and their detail, freshness, labels, last written time and rules version), and a "Quality: …" badge at the top.
4. **Dashboard.** A Quality Gate card with five tiles (Public-ready, Needs review, Missing source data, Excluded, Not computed), each linking to the matching jobs, a line explaining any Not computed jobs, and the most common reason codes as links. The older "Data quality" card was renamed to "Source markers and unclear eligibility".
5. **Run detail.** Quality counts are shown as "Quality results recomputed", **"Quality rows rewritten"** (the `qualityChanged` count, labelled for what it is) and "Quality refresh failed", and a quality-refresh error is shown in its own block, apart from the collection error.

Existing components were reused (Badge, StatTile, Card, Select, Table, Breadcrumbs, DisclosureToggle). The only new UI file is a wording file (`lib/qualityMeta.ts`).

## How the safeguards are met

- **Quality is not eligibility or a review decision.** Every place that shows it says so; the API never merges a human decision into quality (a test checks that a job with a human decision keeps its quality result and that no decision appears in the job or its quality block); the Eligibility section on the job page says it is the automatic verdict.
- **Stale or outdated results read as Not computed, never Public-ready.** Same "current" rule as the pipeline: today's rules version and not stale. The filters, counts and reason filter ignore rows that are not current. A job page for such a result shows only why it is not computed and hides the stored checklist, reasons and labels, because they could be wrong.
- **`qualityChanged`** appears only as "Quality rows rewritten".

## Tests

New: 9 API tests (`storedJobs.quality.test.ts`) covering status and Not computed filters, the reason filter (current results only), the checklist, stale / outdated / missing detail pages, independence from eligibility and review decisions, summary counts, every reason code mapped to exactly one requirement, and no writes.

| Check | Result |
|---|---|
| ATS tests | 569 pass |
| API tests | 55 pass (46 + 9) |
| Database tests | 2 pass |
| Typecheck, all workspaces | pass |
| Admin typecheck and build | pass |

## Browser test on real Neon data

My own servers on ports 4001 and 5174 (stopped afterwards), a headless Chromium, no page errors.

- **Dashboard** tiles on the real data: Public-ready 16,790, Needs review 4,522, Missing source data 3,270, Excluded 39, Not computed 0. These equal the Stage 1 and Stage 2 baseline. Reason-code links work (for example Eligibility unclear 4,191, Description missing 2,731, Apply link missing 505).
- **Jobs**: the Needs review tile opens `/jobs?quality=NEEDS_REVIEW` with 4,522 jobs; adding the reason Description short gives 246 (matches the dashboard count).
- **Job detail** of a Needs review job: the checklist shows description as not met ("103 characters of text, under 300"), the other six met, freshness, and three labels.
- **Stale test on Neon** (company 626, 15 jobs): I marked its rows stale. The dashboard changed to Public-ready 16,783 and Not computed 15, with a note naming the stale company. The Not computed filter listed those 15 jobs; the Public-ready filter for that company showed 0 (it showed 7 before). The job page said the last recomputation did not finish and hid the stored result. I then restored the company with a normal refresh: Public-ready 16,790, Not computed 0, 7 Public-ready jobs for the company again.
- **Run 83** (the earlier controlled run) shows "Quality results recomputed 15" and "Quality rows rewritten 15".

## Notes

- The Neon test left company 626's quality rows rewritten (only `computed_at` differs); nothing else was written.
- The "Not computed" tile shows 0 today, so its explanatory note appears only when there is something to explain (seen during the stale test).
- Reason-code and label wording is my own plain-language text for the codes. The "description not meaningful" check is labelled provisional.
- Not done, as instructed: no push, no merge, no public API change, no collection logic change, no closing, no scheduling, no deployment. Review decisions are not shown on the quality views.

Waiting for approval before pushing or merging.
