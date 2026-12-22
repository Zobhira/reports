# End-to-end audit before Public Job Search

Date: 2026-12-22
Scope: main `2e0e959`. **Read-only.** No code, schema, data, visibility or collection setting was changed. Neon use: three small aggregate reads (a few dozen numbers each). Everything else comes from the code, the existing reports and the tests, which all pass on main (ATS 569, API 65, database 2, typecheck and admin build).

## Verdict

The pipeline and the Admin Panel are consistent and trustworthy. **The public side does not exist yet**, and there are four things to decide or fix before a public India job search is reliable. None needs a redesign.

## What is sound (checked)

- **Pipeline order** works as designed: collection, eligibility, experience, skills, then the Quality Gate result stored in `job_quality`, recomputed after each collection. Failures are kept apart from collection failures and stale results read as Not computed.
- **Counts agree everywhere.** Quality statuses are 16,790 Public-ready, 4,522 Needs review, 3,270 Missing source data, 39 Excluded, 0 Not computed, out of 24,621 jobs. The level groups of the Public-ready jobs add up to 16,790 (642 fresher, 226 internship, 4,512 junior, 3,049 mid, 6,350 senior, 2,011 unclear). An independent recount of all 187 skills earlier today had 0 differences, and the Dashboard, Jobs and Skills pages showed the same totals as the API in the browser.
- **Separation holds:** quality, automatic eligibility and human review decisions are separate in the data, the API and the screens.
- **Admin safety:** admin routes answer only on this machine with the switch on, outside production, and not when forwarded. Tests cover it.
- **Freshness today:** every Public-ready job was seen in the last 3 days; 738 companies were collected in the last 7 days.

## Blockers for a simple, reliable MVP

1. **There is no public search over the stored jobs.** The only public job route (`/companies/:id/jobs`) fetches live from the employer's system on every request, one company at a time. It uses the older eligibility-only filter, so it ignores the Quality Gate, has no search, filters or pagination across companies, is slow, and lets anyone make our server call employers repeatedly. The public search must be a new read of the stored, Public-ready jobs, with its own fields (the admin list exposes internal fields such as eligibility evidence, missed counts and external ids). The old live route should be retired or limited.
2. **The `country` data is inconsistent, so an India filter built on it would hide about 39% of the India jobs.** Of 16,790 Public-ready jobs, only 10,241 carry the code `IN` in `countries`. The rest have the full name ("India" from some providers), or nothing (all 4,481 SmartRecruiters jobs and others), although each was judged open to India from its location. **This also affects the `country` filter I added to the Admin Jobs and Skills screens**: it matches only the code `IN` and undercounts. For the public search, "India" should mean Public-ready (open to India), or the countries must be normalized first. This is a defect in my last stage; I have not fixed it because this audit is read-only.
3. **Freshness has no safeguard once collection stops.** Job closing is off and nothing is scheduled, so a job that disappears from the employer stays Public-ready for ever (106 Public-ready jobs missed the last collection today, none is closed). A public site needs two decisions: how often to collect (even a manual routine), and a visibility rule such as "not seen for N days is not shown", which can be applied at query time without enabling closing. Related: 4,832 Public-ready jobs (29%) are only "unverified" freshness (the latest list could not prove them). Show or hide them is your call.
4. **The public surface needs hardening before it is exposed.** No rate limiting, no response-size or timeout protection, a single allowed browser origin (the admin one), the registry list returns internal fields (`atsToken`, `discoverySource`), the live route returns upstream error text, and job descriptions are employer HTML that the Admin screen sanitizes in the browser but the API returns raw. A public page must sanitize them (or the API must). The review route is switched by an environment flag and has no sign-in; it must stay off in production.

## Needed for launch, but not design problems

- **A full collection with the quality hook has never been run** (only single companies). The estimate is minutes of extra time; it should be run once, in a controlled way, before launch. With the Neon free plan near its limits, plan where that run happens.
- **Production database:** the earlier decision was a PostgreSQL container on the VPS. Neon is for development only, so the free-plan limits (1 GB storage, 100 compute hours; the database is 290 MB) do not block launch, but they limit how much more checking we can do on Neon.
- **Ordering and paging:** the admin list pages by internal id, not by posted date. A public list should sort by posted or last-seen date with a stable cursor, and avoid counting the whole result on each page.
- **Text search** is a title substring match with no ranking and no description search (the trigram extension is installed but no index uses it). Fine at 24,621 jobs; not "good search".
- **Admin screens have no automated tests**; the Dashboard, Jobs and Skills pages were checked in the browser today. Eligibility Review, Collection Runs and Registry Health are covered by API tests and earlier browser checks, and were not re-opened in this audit.

## Not blockers (decisions to make later)

- 2,011 Public-ready jobs have an unclear experience level and belong to no level feed; only the general search shows them. About half of Public-ready jobs (8,429) are fresher to mid level, the stated focus.
- 4,522 jobs need review (4,191 of them because eligibility is unclear, mostly US remote). Human review decisions do not change visibility until you approve an override policy, so review work has no public effect yet.
- 3,270 jobs lack source data (2,731 no description, 505 no apply link): left out by design.
- Location is free text; city search is a substring match with no normalization.
- Salary and posted date: posted date is missing on only 5 Public-ready jobs.

## Suggested order (for your approval; nothing started)

1. Decide the India definition and the freshness rule (items 2 and 3), then fix the `country` filter or retire it in the Admin screens.
2. Public read API over stored Public-ready jobs: list, filters (level, skill, location, company, provider), date-based cursor paging, job detail, public-safe fields, sanitized descriptions.
3. Hardening: rate limit, timeouts, public CORS origin, retire the live route.
4. One controlled full collection with the quality hook, and a regular collection routine.

## Not done

No code, schema, data, visibility or collection change, and no push or merge. Waiting for your approval before any implementation.
