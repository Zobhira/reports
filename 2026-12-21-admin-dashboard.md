# Admin Dashboard, first version

2026-12-21. Branch `feat/admin-dashboard`, built on main `fc1130c`. **Approved, pushed and merged:** merge commit **`61d2e5a8963c90f87137268c0842d66d9d59dd5d`** is the remote main (local and remote verified equal). Before merging, on the branch: ATS 483, database 2, API 36 tests, typecheck and the admin build all passed. Admin app only: no change to extraction logic, the database schema, collection behaviour or any API; no scheduling or deployment.

## What the Dashboard shows (all from the existing read-only admin APIs)

| Section | Content (real Neon figures seen in the browser) |
|---|---|
| Headline tiles | Total **24,404** (627 companies, all open); eligible **20,180** (82.7%); unclear **4,185** (17.1%); ineligible **39** (0.2%) |
| Experience level | Internship, fresher, junior, mid, senior, unclear as bars with counts and shares, for all stored jobs and, side by side, for eligible jobs only. All: 349 / 926 / 5,984 / 4,055 / 9,291 / 3,799. Eligible: 327 / 831 / 5,308 / 3,274 / 7,557 / 2,883 |
| By ATS provider | One table: jobs, eligible, unclear, ineligible, registry companies and failing companies per provider (oracle 8,310 down to breezyhr 5; workday 0 jobs, 92 companies, kept out) |
| Collection runs | The latest 10 runs: start, status, time, companies, failed, new jobs, updated; a line with the total (80) and how many of the latest 10 were clean (9) or had failed companies (1, run 71) |
| Registry health | 830 companies: healthy 729, failing 0, never collected 92, disabled 9; list completeness in the latest collection (complete 395, incomplete 13, unknown 330, not collected 92); the longest failing or disabled with their reasons |
| Data quality | Missing description **2,731** (11.2%, the employer gave none), unclear eligibility 4,185, missed last collection 18, closed jobs 0, the quality markers, and the main reasons jobs are unclear (US remote unconfirmed 2,854, conflict 801, remote without evidence 297, place unknown 217) |

Each section loads on its own and shows its own error if its API does not answer, so one failure does not blank the page. Like the Jobs page, it needs the API running locally with `ENABLE_ADMIN_ROUTES=true`.

## Reuse

Existing Breadcrumbs, Table and Badge; the shared `jobMeta` labels and colours. Two small shared components were added in `components/ui/stat.tsx` (number tile with card, and a labelled bar) so later pages reuse them rather than make their own. Plain CSS bars, no chart library.

## Checks

- **Real browser** (Edge, headless, against the local API on Neon data): the page loaded with no console errors or failed requests besides a favicon request on the first load; every figure above matches the figures reported earlier from the APIs (totals, eligibility, levels, providers, the 80 runs, the registry tallies and the 2,731 marker count). Screenshots were viewed. Two layout issues found and fixed: the two experience columns had no headings, and the "Never collected" badge wrapped onto two lines.
- **Tests:** ATS 483, database 2, API 36 pass. **Typecheck and admin build pass** (build output removed). The servers I started were stopped. Nothing was written to the database.

## Notes

- Experience counts are computed on the page from the summary's per-status counts, so no API change was needed.
- The tiles do not link into the Jobs page yet (the Jobs page does not read filters from the address); an easy next step.
- "Closed jobs 0" is shown with "closing is not switched on", since closing is simulation only.
- No time-series or trends: the data has only one day of collections.

## Next (not started)

Waiting for your instructions.
