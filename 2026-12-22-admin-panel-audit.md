# Admin Panel and management capabilities: read-only audit

2026-12-22, main `142cf0d`. Nothing was changed: no code, no database data. A few read-only counts were taken from Neon. No scheduling, deployment or production work.

## Bottom line

The Admin Panel can now **see** the whole pipeline, but it can **change nothing**. Every admin page and every admin endpoint is read-only, and all management actions (collect, correct a company, re-judge a job, back-fill, discovery) exist only as command-line tools. For a functional development-stage panel the missing pieces are, in order: **eligibility review**, **data-quality views**, **registry actions**, and **starting a collection from the panel**. Production, sign-in and scheduling stay out of scope.

## What exists

| Area | In the Admin Panel | Behind it |
|---|---|---|
| Overview | Dashboard: job totals by eligibility, level and provider, latest runs, registry health, data quality; counts link to Jobs | Summary endpoints |
| Jobs | List with filters (eligibility, level, provider, company, quality marker, title) in the address, paging; detail with description, evidence, history, requirements, skills | `/admin/stored-jobs` |
| Collection | Run history and run detail with per-company errors, completeness evidence, counts, closing blockers | `/admin/collection-runs` |
| Registry | Company list with health, last success, failure streak, completeness, last error; filters; detail with the latest result | `/admin/registry-health` |
| Management actions | **None.** The admin app makes no write calls. | CLI only: `collect` (dry run by default, `--write`), `rejudge`, `registry:correct`, `quality:backfill`, `discovery:*`, `health-check`, `provider-run`, `evaluate` |
| Access | Local-only guard on all admin endpoints (switch, not production, loopback, not forwarded). No sign-in. | Fine for development |

Also present but weak: the older **Companies** page still reads each company's jobs **live from the employer's site** (not the stored data), duplicating the Jobs page and slow; **Settings** is a stub; the **review route** (`/companies/:id/jobs/review`) is live-fetch only and off by default; the admin app has **no automated tests** (it was checked by hand in a browser each time).

## What is missing, by area (real Neon figures)

### 1. Eligibility review (highest value)
- **4,185 unclear jobs are hidden from users** (only eligible, open jobs are public): US remote, unconfirmed 2,854; conflict 801; remote without evidence 297; place unknown 217; work-authorisation conflict 16. Of these, about **790 are internship, fresher or junior** (22, 94, 673), which is the product's focus.
- The Jobs page filters by status but **cannot filter by reason code**, so a reviewer cannot pick "conflict" or "place unknown".
- There is **no way to record a human decision**: no table for it, no override that survives the next collection (the verdict is recomputed from the rules each time), no review queue, no "reviewed" state.
- Rules fixes exist only as code changes (as with Hajdu-Bihar); the stored-job `rejudge` command is CLI-only.

### 2. Data quality
Only one quality marker exists (`NO_DESCRIPTION_FROM_SOURCE`, 2,731 jobs). Known problems with no view or filter:
- **505 Manatal jobs with no apply link** and **511 jobs with no posted date**;
- **731 jobs with an experience conflict** (employer field versus description) and **3,799 with level "unclear"**;
- **4,118 eligible jobs with no skills extracted**;
- **102 active (non-Workday) companies with no stored jobs** (healthy but empty; unreviewed);
- **18 open jobs that missed the last collection** (closing is simulation only; the Dashboard shows the count but not which jobs).
A single "Quality" view listing each issue with its count and a link to the matching jobs would cover most of this; some need a filter or marker added to the API.

### 3. Registry management
- No enabling or disabling of a company, no editing of provider/token/board, no adding a company, no "collect this company now", no retry of failed ones. Today these need `registry:correct` (a list written in code) or a database edit.
- The candidate queue (`registry_candidates`: 830 promoted, 144 rejected, **1 needs review**) has no view; with one item it can stay on the command line.
- Registry changes leave no **audit trail** (who, when, why) beyond the free-text last error.

### 4. Collection control
- A run cannot be **started, previewed or stopped** from the panel. The CLI does this well (dry run by default, one company, a provider, or all), so this is convenience, not a blocker, for a developer.
- **Dry runs leave no record**, so their results cannot be looked at afterwards.
- A run that is in progress shows only its heartbeat; stuck runs are marked abandoned by the next run.
- **Closing** is not switched on. There is no view of what closing *would* do across runs (the data exists: "would close" per company), and the rule for the 271 companies whose lists cannot prove completeness is undecided.

### 5. Foundation gaps
- No admin automated tests; no audit log of admin actions (needed once actions exist).
- The Companies page and live job detail are legacy: repoint to the stored data or retire.
- Settings: nothing (could show the API switch state, database reachability, counts, versions).
- Neon list queries were slow at times (4 to 9 s, an earlier open issue) and the database was unreachable for a long stretch (this machine's network); worth timing the list count separately.
- The production database still lacks every migration and correction made on the development database.

## Recommended priorities (development stage only)

**Must have**
1. **Eligibility review, step one (read-only, no schema change):** a reason-code filter in the API and Jobs page, plus a review shortcut for unclear jobs at the 0 to 5 year levels, so the ~790 can be worked through.
2. **Eligibility review, step two (needs your decision and a schema change):** store a human decision per job (eligible or ineligible, a note, when), show it on the job, make it **win over the automatic verdict** on every later collection, and keep history. Without this, reviewing is wasted effort.
3. **Data quality view (mostly read-only):** one page of issue counts with links (no apply link, no posted date, level unclear, conflicts, eligible without skills, empty companies, missed last collection).
4. **Registry actions:** enable or disable a company with a reason, collect one company now (dry run first), and an audit entry for each change. These are the first write endpoints and would use the same local-only guard.

**Next**
5. Start a collection from the panel (company, provider or all; dry run shown, `--write` confirmed), with progress from the run heartbeat; keep dry-run results.
6. A closing preview (what would close, per company and run), to support the decision on closing.
7. Replace the Companies page with the registry view; a useful Settings page; a few browser tests for the admin app.

**Not now:** sign-in and roles, scheduling, deployment and production database work, the discovery pipeline in the panel, export, analytics and trends.

## Decisions needed from you

1. **May the admin API get write endpoints** (still local only, same guard) for review decisions and registry actions?
2. **Human review decisions:** allowed to override the automatic eligibility? Should an override also survive a re-collection when the employer changes the posting?
3. **Review scope:** only the ~790 junior-and-below unclear jobs first, or all 4,185?
4. Still open from before: Manatal jobs without an apply link (505), closing rule for incomplete lists, experience policy points.

## Suggested order of work (each small, with its own approval)

A. Reason-code filter and the Quality page (read-only). B. Review decisions (schema change, approval needed). C. Registry actions with an audit log. D. Start a collection from the panel.

Waiting for your instructions.
