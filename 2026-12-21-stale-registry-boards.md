# The 14 companies that returned 404 in both full collection runs: merged

2026-12-21. **Merged into main and pushed.** Branch `fix/stale-registry-boards` (`3e69acf`, `3ff9c2f`); merge commit **`d36765b1633202659ca772e4249c25e4dc537230`**, which is the remote main. Extraction rules, job closing and stored jobs are untouched. Workday stays excluded.

## Result in one line

Each of the 14 was checked against the company's careers page and the provider's public job-board API. **Five had moved to a new Ashby board** and now collect (36 jobs). **Eight have no board we can read** and are switched off. **One (Instabase) is now disabled too** (approved adjustment).

## What I found

| Company | Was | Finding | Action |
|---|---|---|---|
| Amplitude | Greenhouse | Careers page links to its Ashby board (49 jobs) | Moved to Ashby |
| Apollo.io | Greenhouse | Careers page links to its Ashby board (29 jobs) | Moved to Ashby |
| Cribl | Greenhouse | Ashby board with 66 jobs, all 66 describing Cribl products. **Not independently confirmed: the official careers page does not link to this board** (also recorded in the code) | Moved to Ashby |
| Tempo | Ashby `tempo` | Careers page at tempo.io links to Ashby `tempo-io` (11 jobs) | Token corrected |
| Verge Genomics | Ashby `verge-genomics` | Website now redirects to vergelabs.com, whose careers page links to Ashby `verge-labs` (1 job, not open to India) | Token corrected, **renamed Verge Labs** (same id and history) |
| Dispatch | Greenhouse | Same company is already collected from its Ashby board (entry 391) | Disabled (duplicate) |
| Postman | Greenhouse | Careers page now uses Workday | Disabled (Workday excluded) |
| Udemy | Greenhouse | The only board left, `udemybedi`, lists no jobs | Disabled |
| 3Pillar Global | Lever | Careers moved to its own site | Disabled |
| Lago | Ashby | Jobs listed on its own page and Y Combinator only | Disabled |
| Finvest | Ashby | No board on any supported provider found | Disabled |
| Solva | Ashby | Website is a parked domain | Disabled |
| Valve | Personio | Lists jobs on its own site | Disabled |
| Instabase | Greenhouse | The board exists publicly, but its job-feed address returns 404, so we cannot read it without scraping, which we do not do | Disabled (approved), record and history kept |

How I checked: careers pages fetched with our crawler's identity, the provider job-board APIs (Ashby, Greenhouse, Lever, Workable, SmartRecruiters and others, one polite request each), and web searches for companies with no visible link. No scraping and no guessed URLs: a new address was used only if the company's own page linked to it or its jobs clearly named the company.

## What changed

- **Registry (Neon, development only):** the five moved entries keep their id, so their run history stays attached (4 run records each); they now start with a clean failure count. The eight disabled entries keep their rows, run history and a note in the error field (`Disabled 2026-12-21: <reason>`). Nothing was deleted. Re-enabling one is a single switch.
- **Code (committed locally):** `registryCorrections.ts` holds the list of 13 corrections with the evidence for each. It checks each row still looks as it did when checked before touching it, so running it twice, or after a manual edit, does nothing. `npm run registry:correct -w @zobhira/ats` is a dry run; add `-- --write` to apply.
- **Source lists:** `data/by-ats/` now lists Amplitude, Apollo.io and Cribl under Ashby and carries the corrected Tempo and Verge tokens, so a later discovery sync does not bring the old entries back.
- **Production:** the production registry is a separate database and has **not** been corrected. The same command would need to be run there.

## Verification on Neon

| | Result |
|---|---|
| First collection of the 5 moved companies | 5 ok, 36 jobs created (Apollo.io 17, Amplitude 7, Cribl 7, Tempo 5, Verge 0), 0 failed |
| Repeat (all 13 selected) | 0 created, 0 updated, 36 unchanged; the 8 disabled are skipped by the collector |
| Jobs stored before | 24,341 jobs: no status, reason, evidence or level changed, 0 rewritten |
| Jobs now | 24,377; all reproduce their stored verdict; 0 history rows |
| New jobs' eligibility | 4 eligible (Apollo.io, in an Indian place), 32 unclear (US remote with no India statement) |
| Database size | 275.1 MB to 275.6 MB |
| Failing companies | 14 down to 1 (Instabase) |
| Rate limits / closing | none; closing "would close" simulation 0 |

The list completeness of the five is "unknown" (Ashby gives no total), like every Ashby company.

## Tests

ATS 459 (5 new), database 2, API 20; typecheck passes. The new tests cover: a move keeps the id and clears the failure count; a dry run writes nothing; a disable keeps the row and reason; a second run changes nothing; rows that no longer match are left alone; a move onto a board another entry owns is refused; Workday is never touched.

## Decisions for you

1. **Push and merge** `fix/stale-registry-boards` (`3e69acf`)?
2. **Instabase:** leave failing (it fails harmlessly, once per run), or disable it? Collecting it would need reading its public Greenhouse web page, which I did not do.
3. **Verge Genomics** is now Verge Labs with one job; keep the name as it is?
4. **Production** registry: run the same correction there when you next deploy?
5. Side finding: the Greenhouse entry named "Tempo" (collecting fine) is Tempo Energy, a different company from tempo.io. Both are named "Tempo" in the registry.

## Final adjustments (approved) and merge

1. **Instabase disabled**, record and run history kept, reason saved; no scraping.
2. **Verge Genomics renamed Verge Labs**, same company id and history (slug now `ashby-verge-labs`).
3. **Cribl** stays on Ashby; the code and this report state the careers-page link is not independently confirmed.
4. **Tempo Energy (Greenhouse) and Tempo.io (Ashby) stay separate**; nothing changed on either name.

Verified on Neon: all 14 corrections report "already done" on a second run; 9 companies are disabled in total, none failing among the active ones; 24,377 jobs, none changed (0 rewritten, 0 status, reason or level changes), all reproduce their stored verdict; nothing deleted; closing off. Tests: ATS 460, database 2, API 20; typecheck passes (run on the branch, whose files are identical to main after the merge, as main had no other new commits).

Remote main is `d36765b`. Not done: the **production** registry still needs `npm run registry:correct -w @zobhira/ats -- --write`; no deployment or scheduling.
