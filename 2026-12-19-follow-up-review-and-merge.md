# Follow-up: code review and merge (19 December 2026)

The work is now on GitHub in `Zobhira/core-application` (private), merged into `main` at `9d3d73f`.
Earlier reports that say the code is only local are out of date.

## Review findings fixed before the merge (commit `f8bd3a4`)
* Requests already queued are no longer sent once a Workday company is paused.
* Remote Workday postings are no longer skipped by the early location check.
* Company discovery skips detail calls for jobs it would not list, and uses the same rule as the job list.
* "Campus" no longer outranks seniority; months are no longer read as years.
* "Global" or "International" in a title no longer opens a foreign-only remote job.
* Incomplete reads are recorded in the API log and health check (not yet shown in admin).
* postgres:18 container volume path corrected (not tested with Docker).
* Duplicate-company check now handles non-Latin names.

Tests: ats 268/268, api 19/19, database 2/2, no type errors.

## Still open
* Large Workday companies are slow to open live and can exceed the health-check time limit. A background worker is needed.
* Most Workday companies refuse requests; the cause is not confirmed.
* The sample files have no human labels, so there is no accuracy figure.

## Counts not re-measured
The live collection was not repeated after these fixes. Usable-job and experience-level counts in earlier reports may differ slightly.
