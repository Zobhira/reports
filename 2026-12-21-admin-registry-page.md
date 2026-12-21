# Admin Registry Health page

2026-12-21. Branch `feat/admin-registry-page` (commit `c367b9a`), built on main `5ecb1ad`. **Approved, pushed and merged:** merge commit **`142cf0d998c383947338c08b9bea1976b4cbc71f`** is the remote main (local and remote verified equal). Before merging, on the branch: ATS 483, database 2, API 36 tests, typecheck and the admin build all passed. Admin app only; no API, schema, extraction, collection, scheduling or deployment change.

## What was built

**Registry health** (`/registry`, new sidebar item): the 830 registry companies, 50 at a time with "Load more" (the line above the table shows the total and how many are loaded).

- **Columns:** company, provider, **health** (healthy, failing, never collected, disabled), **last successful collection**, **failed in a row** (the failure streak), **completeness** of its job list in the latest collection, stored jobs (a link to that company's jobs), and the **last error** (shortened; the full text shows on hover and in the detail).
- **Tiles** on top (all companies with the stored job total, healthy, failing, never collected, disabled) come from the summary endpoint; the health tiles are links that apply the filter.
- **Filters:** name search, provider, health, completeness, tier. All are kept in the address (`/registry?provider=oracle&completeness=incomplete`), like the Jobs page, so Back, Forward, reload and bookmarks work; unknown values are ignored.
- **Company detail (expandable row):** the last error, or for a disabled company "Why it is disabled" (the reason recorded when it was disabled); last successful collection, failure streak, tier, stored jobs and a link to its latest run. It also loads the company's **own result from its latest run** (error, list completeness with its recorded evidence, every job count above zero, what would block closing, link to its stored jobs) by reusing the run page's company panel. This needed no new API: the run endpoint pages by company, so asking for one row after (id - 1) returns that company's row.

**Reuse:** Table, Select, Badge, Breadcrumbs, DisclosureToggle and Panel, `StatTile`, the Jobs page's address-filter pattern, and the run page's company panel (now exported). The health and completeness labels and colours that were private to the Dashboard moved to `lib/registryMeta.ts`, which the Dashboard and this page share (the Dashboard looks the same).

## Verification (real Neon data, real Edge browser; figures compared with the API)

- Sidebar opens `/registry`: **830 companies**, 50 shown; "Load more" 16 times reaches 830 rows. The API gives 830 unique ids, so there are no repeated rows (six company names are shared by different registry entries, such as a company listed under two providers; that is the data, not a paging fault).
- Tiles match the API: 729 healthy, 0 failing, 92 never collected, 9 disabled. The Disabled tile opens `/registry?health=disabled` with the 9 companies (Instabase, Postman, Finvest...), the dropdown set to Disabled.
- Disabled company detail: "Why it is disabled" with the recorded reason, "never collected successfully, 2 failed in a row", latest run link. **Finvest** also shows its latest result from run #71: error "Request failed with status 404", completeness incomplete ("the collection failed"), closing blocked by "collection failed".
- Provider filter oracle: 29 companies (the API says 29); plus completeness incomplete: 3 companies. Opening one (JPMorganChase) shows "Oracle states 6219 postings but returns 6218 (read 6218 of 6219 listed): 1 counted and never returned", its counts and the closing blocker; Back restores the previous filter. A direct address (`provider=ashby&health=healthy&tier=2`) gives 45 companies with all three dropdowns set. Name search "emerson" gives 1 company, whose detail shows "complete: read 1309, the provider states 1309" with 369 stored jobs.
- A never-collected Workday company shows "Never collected successfully ... has not been in a collection run".
- No page errors and no server errors. Screenshots were viewed; layout is clean.
- **Issue found and fixed:** the same error text appeared twice in an opened row (once as "Last error", once in the latest result); it now shows once.
- **Tests:** ATS 483, database 2, API 36 pass; typecheck and the admin build pass (build output removed). The servers I started were stopped. Nothing was written to the database.

## Health and completeness stay separate (your instruction)

They are two different statuses and the page keeps them apart everywhere: **health** says how the company's collection is doing (healthy, failing, never collected, disabled); **completeness** says whether the job list read in the latest collection was complete (complete, incomplete, unknown, not collected yet). They are separate columns with their own badges and colours, separate filters (`health=` and `completeness=` in the address) and separate counts (health tiles on the page; completeness counts on the Dashboard). Neither is derived from the other: for example three Oracle companies are healthy and also "list incomplete", and a disabled company can show a completeness from its last run. Nothing was changed for this; it already worked that way.

## Notes

- "Last error" can be set on a healthy company: the API keeps the note from a collection that succeeded but could not prove the list complete (for example the three Oracle companies above). It is shown as it is stored.
- The latest-result view in a row reads only that company's row in its latest run; there is no per-company run history yet (it would need an API addition).
- No sorting by column; companies are in id order.

## Next (not started)

Waiting for your instructions.
