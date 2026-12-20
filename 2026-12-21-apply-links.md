# Missing apply links: Manatal and Workable

2026-12-21. Branch `fix/apply-links`, from `main` (`c353593`). Committed locally. **Not pushed or merged.**

## Workable: fixed

The live response carries three link fields, `application_url` (the apply form), `url` and `shortlink`, and a `shortcode`. The connector read none of them.

Two further faults showed up, both in the same mapping:

- **No `id` field exists.** The connector read `id`, so every job would have been stored under the id "undefined" and collapsed into one.
- **One posting is listed once per place** (same shortcode, same link). Future plc: 37 entries, 31 distinct postings.

| | Before | Now |
|---|---|---|
| Job id | `id` (absent live) | `shortcode`, falling back to `id` |
| Apply link | none | first valid web link the provider gives: apply form, then job page, then short link |
| Invalid link (empty, not a web address, not text) | n/a | ignored; next field tried; otherwise empty |
| Repeated postings | one job per entry | one job, all places joined with "; " |
| Place | read a field absent live | `city`/`country` as sent |

No link is built or guessed. A company page or other generic address is never used.

Live sample (Future plc, read only): 31 jobs, 31 distinct ids, 31 with an apply-form link, all on one Workable host.

No Workable company is in the registry, so no stored job is affected.

## Manatal: no link exists to recover

- The API response has no link field of any kind (checked every field on every job).
- Job-detail and company routes on the API return 404.
- The public career page does link each job, but by a short code that appears nowhere in the API response. The only way to pair a page link with an API job is to match titles, which can pair the wrong job when titles repeat. That is a guess, so I did not do it.
- A job page built from the API id returns 404.

So Manatal jobs keep an empty apply link, and a test now pins that. Options if you want links: read each career page's HTML and accept only unambiguous matches (extra request per company, depends on page layout), or wait until a company asks for it.

## Nothing else changed

- Manatal, Cloud Counselage on the development database, dry run: 493 fetched, 493 unchanged, 0 new, 0 updated. Stored jobs before and after: 843 and 843, none changed.
- Typecheck passed. ATS 441 of 441, database 2, API 20. Five new tests cover link order, invalid links, merged places, shortcode ids and the Manatal pin.

## Merge

- Merge commit `e48e2cc`; the remote `main` matches it, and the merged tree is identical to the tested branch.
- On `main`: typecheck passed; ATS 441 of 441, database 2, API 20.
- **Manatal apply links stay empty** by decision: no HTML scraping and no guessed addresses.
