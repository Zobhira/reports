# Job Quality Gate, stage 2: technical plan (read-only)

Date: 2026-12-22
Based on: main `d3ce9b4` (stage 1 merged)
Status: **plan only. No code, schema or data changed. Stage 2 is not approved.**

Goal: store each job's quality status, reason codes, labels and search readiness in the Neon development database, keep them up to date, and make them cheap to filter. Simplest reliable way: **one new table, one shared loader, one command, one hook.**

## 1. Schema: one table, `job_quality`

One row per job. Primary key `job_id`, deleted with the job. No `jobs` column changes, so the content fingerprint and collection are untouched.

| Group | Columns |
|---|---|
| Identity | `job_id`, `rules_version`, `computed_at` |
| Quality | `status` (database check: PUBLIC_READY, NEEDS_REVIEW, MISSING_SOURCE_DATA, EXCLUDED_NOT_ELIGIBLE, CLOSED), `freshness`, `skill_state` |
| Codes | `reason_codes text[]`, `label_codes text[]`, `details jsonb` (code to its plain sentence or value) |
| Readiness | `general_search`, `level_feed` (null or the confirmed level), `skill_search`, `skill_search_with_languages`, `not_in_feed`, `not_skill_search` |
| Search skills | `skill_ids text[]` (technical, professional, certification: counted in totals), `other_skill_ids text[]` (soft and language: searchable, not counted) |

Entry-level is `level_feed` in internship, fresher, junior, mid, so it needs no column. Indexes: `status`; partial on `level_feed` where `general_search`; GIN on `skill_ids` where `skill_search`; GIN on `reason_codes`. Label filtering can scan, at about 25,000 rows.

Deliberately not added: a `job_skills` table, a history table, a queue, a worker, a scheduler.

## 2. Initial backfill

- New command `npm run quality:compute -w @zobhira/ats`: dry run by default, `--write` to store, optional `--company` and `--provider`.
- The stage 1 dry run's loader moves into one shared function used by the command, the dry run and the collection hook, so they cannot disagree.
- Batches of about 500 using `INSERT ... ON CONFLICT DO UPDATE ... WHERE the row differs`. A repeat run changes nothing and leaves `computed_at` alone.
- Run once on Neon dev after the migration. Acceptance: it reproduces **16,790 / 4,522 / 3,270 / 39**, general search 16,790, entry-level 8,429 and skill search 13,368 exactly.
- The stage 1 read took about 90 seconds, mostly the raw-payload join for end dates. Only Oracle and SmartRecruiters have a structured end date, so the join is limited to them.

## 3. Recompute when a job is collected or updated

- **Collection:** at the end of `collectCompany`, after `saveCompanyJobs` and `trackMissing`, recompute the company's jobs (not on a dry run). The whole company, not only changed jobs, because company completeness, missed counts and repeated-description counts affect every job in it.
- **Evidence:** taken from the in-memory result of that collection. The run's per-company row is written only after the company finishes, so reading it from the database would be one run behind.
- **Failure isolation:** a recompute error is caught and counted; it never fails or alters the collection. The command repairs any gap.
- **Other writers:** the same call after `rejudge --write`, `quality:backfill --write` and registry corrections (a disabled company makes `COMPANY_INVALID`).
- **Never** called by human review writes.

## 4. Safe handling of changes

- **Eligibility:** a re-judged job is recomputed in the same pass; the gate reads the automatic verdict only.
- **Company completeness:** an incomplete collection makes jobs unverified with a label. It cannot create a closing candidate, which needs all seven evidence conditions from stage 1.
- **Missed collections:** the existing counters move only on qualifying collections. The gate reads them and never closes anything.
- **Staleness:** `END_DATE_PASSED` depends on today's date, so it can age between runs. Rows carry `computed_at`, the Admin Panel will show it, and the command can be re-run. No scheduler.
- **Rules changes:** `rules_version` is stored. The command reports and fixes rows on an older version.
- A job without a row is shown as "not computed", never as ready.

## 5. Eligibility and human review stay separate

`job_quality` is written only by the quality code, which never writes `jobs.eligibility_*` or the review tables. Quality reads the automatic verdict; human decisions are not an input. A test will confirm that saving or revising a review decision changes no quality row.

## 6. Filtering for the Admin Panel and public skill search

- **Admin:** join `jobs` to `job_quality` on the key. Filter by `status`, `reason_codes`, `label_codes`, `level_feed`, `freshness`.
- **Public skill search, later:** `skill_search AND skill_ids @> {python}`, plus `level_feed` in the entry-level set for entry-level.
- **Skill counts:** unnest `skill_ids` over rows where `skill_search`, grouped. No extra table.
- Public visibility remains a separate decision; nothing reads this table publicly.

## 7. Tests, migration safety and rollback

- **Migration:** one `CREATE TABLE` and its indexes. Additive, reversible with `DROP TABLE job_quality`.
- **Database tests** on a temporary schema built from the real migrations: constraints, cascade delete, dry run writes nothing, repeat changes nothing.
- **Behaviour tests:** eligibility change; incomplete company; once and twice missed with and without evidence; review decision changes no quality row; collection hook fills rows; hook failure does not fail collection; stale `rules_version` detected.
- **Real-run safety:** fingerprint `jobs` and the review tables before and after the backfill; they must be identical.
- **Rollback:** revert the merge and drop the table. The collection hook is the only new path into collection and is wrapped so it cannot fail it.
- Neon development database only. No collection, scheduling or deployment.

## Needs your approval before stage 2 starts

1. The single-table design with `skill_ids` arrays.
2. Hooking rejudge, quality backfill and registry corrections as well as collection.
3. Accepting that the end-date label can age between manual runs.

Still open from the v2 specification: A10 (languages in totals; stage 1 keeps them separate and out of the default count), A11, A13, A14 (this plan proposes the table), A15.

I will not implement anything until you approve.
