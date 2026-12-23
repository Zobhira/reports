# India country and location filtering: audit and fix

Date: 2026-12-23
Branch `fix/india-country-filter`, on main `2e0e959`. **Committed locally only. Not pushed, not merged.**
Admin filters only. No public API, closing, scheduling or deployment change, no schema change, and **no data was written**: the stored countries, locations, eligibility, Quality Gate results and review decisions are exactly as before.

## 1. How each provider represents country (Neon audit, aggregate reads only)

173 distinct raw country values exist. They fall into four forms:

| Form | Example | Providers |
|---|---|---|
| Upper case code | `IN` (13,163 values) | Oracle, Lever, Keka, Recruitee, Teamtailor, Breezy |
| Lower case code | `in` (4,553), `us` | SmartRecruiters |
| Country name | `India` (678), `United States`, `USA`, `United Kingdom` | Ashby, Manatal |
| Nothing | empty list | all of Greenhouse (3,890), Rippling (134), Personio (36), some Keka (432), Ashby (81) |

**Correction to the earlier audit:** I wrote that all SmartRecruiters jobs had no country. That was wrong: they have a lower case code (`in`), which the old filter did not match because it compared exact upper case `IN`. The effect is the same (they were missed), but the cause is case, not an empty field.

Location text is free text in every provider. The automatic eligibility verdict already combines the location, the title, the countries and the description, so it is the reliable India signal.

## 2. What was wrong

The old `country=IN` filter matched only the exact code `IN`: 10,241 of the 16,790 Public-ready jobs. It missed SmartRecruiters (`in`), Ashby and Manatal (`India`), and Greenhouse, Rippling and Personio (no country).

The audit also found the opposite problem: **15 foreign jobs have an India verdict that their own country contradicts** (7 in Bandung, Indonesia, probably because "Kota" is also an Indian city name; 6 in the United Kingdom; 1 in Istanbul; 1 in Singapore; I did not investigate the causes of the last three groups). All are Public-ready today. This is a flaw in the automatic eligibility rule, which I was told to leave unchanged. The filter keeps them out instead.

## 3. The rule now

`country=IN` (also `in`, `IND`, `India`) means: **the automatic verdict puts the job in India**, that is, eligible with an India code (located there, India named in the location or title, India as one of several places, or the description gives an Indian location), **or** remote and explicitly open to India. Then one guard: a job whose verdict came from the location or title text, whose location is a concrete place, and whose stated countries are all known and foreign, is not India.

The guard does not remove: multi-place jobs where India is one of the places (verdict "alternate location") even if the first country is foreign; a remote job whose title says India although the company's country is the United States; or a job whose country is a name the list does not know (not guessed).

Other countries (`US`, `United States`, `gb`, `id`...) match any spelling of the country in the stored list. Codes and names are normalized by one shared function (`normalizeCountryCode`, about 60 countries; an unknown name returns nothing and is never guessed).

Jobs the verdict does not put in India stay out even when `IN` is in their countries (16 jobs with a work-authorisation conflict). Human review decisions do not affect the filter.

**Remote jobs open to India** are included in `country=IN` and marked: the list and detail now carry `india` = `LOCATED`, `REMOTE_OPEN` or nothing, and the Jobs page shows "remote, open to India" next to the location.

## 4. What changed

- `packages/ats/src/normalize/country.ts`: the shared normalizer and the India rule (one place, tested).
- Admin API: one condition for the job list and for the skill counts (`/admin/stored-jobs` and `/admin/skills`), replacing the exact-code match. The country parameter accepts a code or a name.
- Admin Jobs page: the country filter reads `IN`, `in` or `India` from the address as the same country; the India option is labelled "India (located, or remote and open to India)"; remote-open jobs are tagged.
- The Skills page itself has no country box; its API accepts the same filter.

## 5. Neon verification (a handful of aggregate queries)

| Measure | Result |
|---|---|
| Eligible jobs (verdict) | 20,391 |
| India verdicts kept out by the guard | 15 |
| **India-open jobs** (`country=IN`) | **20,376** (= 20,391 minus 15) |
| Same total for `in`, `IND`, `India` | 20,376 each |
| **Public-ready India jobs** | **16,775** (was 10,241 with the old filter; 16,790 minus the 15) |
| Of these, remote and open to India | 260 |
| SmartRecruiters India-open | 4,553 (4,467 Public-ready); before, 0 matched |
| Greenhouse India-open | 1,517 (all Public-ready); before, 0 matched |
| `country=US` / `country=United States` | 1,411 each |
| Skill counts, India (top three) | Communication 9,956, Leadership 4,868, Problem Solving 4,670 (all jobs: 9,964, 4,874, 4,670) |
| Jobs and quality rows after | 24,621 and 24,621, unchanged |

Manatal (500) and Breezy (4) are India-open but have no Public-ready jobs (no apply link, and so on).

## 6. Tests

New: 11 ATS tests for the normalizer and the rule, and 8 API tests (`storedJobs.india.test.ts`) with fixtures that copy each provider's form: upper and lower case codes, a name, no country, remote-open, multi-place, the foreign jobs the verdict caught, and unclear or ineligible jobs that carry `IN`. They check that the database filter agrees with the shared function for every fixture, the alternative spellings, other countries, combinations with other filters, skill counts with the India filter (each job once), and that the original countries, eligibility, quality rows and review decisions are unchanged after the queries.

| Check | Result |
|---|---|
| ATS tests | 580 pass (569 + 11) |
| API tests | 73 pass (65 + 8) |
| Database tests | 2 pass |
| Typecheck, all workspaces | pass |
| Admin typecheck and build | pass |

The admin page changes were checked by typecheck and build only, to save Neon use; the filter itself was verified through the same code the page calls.

## 7. Things to know

1. **The 15 contradicted jobs are an eligibility defect.** They remain "eligible" in the verdict and Public-ready in the Quality Gate; only the India filter excludes them. Fixing the rule would change automatic eligibility, which was out of scope, and the causes still need investigating. A public search that does not use this filter would still show them.
2. **For the public search, "India" should reuse this rule.** It does not depend on the provider's country field.
3. **Country names beyond the list** (about 60) are not recognized for non-India filters; they are not guessed.
4. A job that lists several countries, one of them India, is always treated as India by the guard.

## Not done

No push, no merge, no public API change, no schema or data change, no change to closing, scheduling or deployment.

Waiting for approval before pushing or merging.
