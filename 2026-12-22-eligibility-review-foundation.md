# Eligibility Review foundation

2026-12-22. Branch `feat/eligibility-review` (commit `23719c8`), built on main `142cf0d`. **Approved, pushed and merged:** merge commit **`6d52e04f31057227958860d6abad5098193fd2f6`** is the remote main (local and remote verified equal). Before merging, the branch contents were checked (9 files: review code, the migration and tests; no public, collection or live-endpoint code touched) and ATS 484, database 2, API 44 tests, typecheck and the admin build all passed. Human decisions stay separate from automatic eligibility, public visibility is unchanged and no authentication was added. No collection logic, extraction, public endpoint or admin page changed. One additive migration, applied to the Neon development database only.

## What was built

**1. Database (two new tables, nothing existing changed).**
- `job_review_decisions`: one current decision per job: decision (`eligible` or `ineligible`, enforced by the database), reason, reviewer, when it was recorded, and **what the automatic verdict was at that moment** (status and code).
- `job_review_history`: every earlier version of a decision, with when it was replaced. A revision copies the old version here, then updates the current one, in one transaction.
- The migration has a reversal script (`down.sql`), covered by the existing down-script test.

**2. Automatic eligibility and human decisions stay separate.** The job's own verdict columns are never written by review. A decision records the automatic verdict it was made against, so a later change of the automatic verdict is visible: the detail shows `automaticChangedSinceDecision`.

**3. Decisions survive re-collection.** Collection and re-judging never read or write the review tables. A new ATS test saves a job, records a decision, collects the same job again, then collects a changed job whose automatic verdict moves to eligible: the decision is untouched and still says what the automatic verdict was when it was made. (Decisions go only when their job is deleted, which cascades, as with the job's other history.)

**4. Local-only admin APIs** (`/admin/review/...`, same guard as the other admin endpoints: switch on, not production, this machine, not forwarded; otherwise 404). These are the first admin endpoints that write, and they write only to the two review tables.
- `GET /admin/review/summary`: unclear jobs by reason code and by level, how many are internship/fresher/junior ("priority"), reviewed and not reviewed, decisions by value.
- `GET /admin/review/jobs`: unclear jobs only, with filters: reason code, level, reviewed yes/no, decision, company, title text; cursor paging; each row has the automatic verdict and any decision.
- `GET /admin/review/jobs/:id`: the job's automatic verdict with evidence, its decision and the full decision history.
- `PUT /admin/review/jobs/:id`: record or revise a decision. Needs decision, reason (3 to 1000 characters) and reviewer (free text, as there is no sign-in). Refuses (400) bad input, (404) unknown job, **(409) a job whose automatic verdict is not unclear**, writing nothing.

**5. Priority.** The list returns internship, fresher and junior jobs first, then everything else, each in id order; every unclear job is reachable by paging, and filters work across both groups.

**6. Public visibility unchanged.** Nothing public reads the review tables. A test shows an unclear job with an "eligible" decision is not in the public listing. The override policy is left for your separate approval.

## Verification

- **Tests:** ATS 484 (one new), database 2, API 44 (8 new: guard, ordering and paging across the two groups, each filter and bad values, record/revise/history, flagged change, refused input, summary, removal with the job). Typecheck passes. The admin app was not changed.
- **Neon (development):** the migration was applied (the only one pending). Summary: **4,185 unclear, 789 priority (22 internship + 94 fresher + 673 junior), 0 reviewed**, the same figures as the audit; by code 2,854 / 801 / 297 / 217 / 16. Listing by code CONFLICT gave 801, internship 22. Walking every page returned all 4,185 rows once, priority group first and the switch to the rest at row 790. Summary took about 3 s on Neon.
- **Write check on one real job (id 1):** recorded a decision, revised it (history 1), summary showed 1 reviewed, the job's automatic verdict stayed `unclear/PLACE_UNKNOWN`. **I then deleted the two rows this check created**; the review tables are empty again (0 and 0).

## Notes and choices

- Only jobs that are unclear now can be reviewed. If a job becomes eligible or ineligible by itself later, its old decision is kept and flagged, not deleted.
- The decision is a separate record, not a new eligibility status, so "reviewed eligible" cannot be mistaken for "automatically eligible" anywhere.
- No sign-in: the reviewer name is typed, so it is a label, not proof of identity. Fine for local development.
- The production database does not have this migration (nor the earlier ones; unchanged open item).
- No admin page yet: the API is the foundation only.

## Next (not started)

Waiting for your instructions. Not started: the Review UI, the override policy, authentication.
