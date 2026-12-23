# City aliases for job search

Date: 2026-12-23
Branch `feat/city-aliases` (`3685b88`), based on main `ce12581`. **MERGED to main `fcad9f2745c0c28b862c71dec4bf710bdde8ee6c` on 2026-12-23 after owner approval (see section 8).**
No schema change, no change to stored job data, no collection, closing, scheduling or deployment. The Admin UI was not edited (its location box sends the same text; only the matching behind it changed).

## 1. What changed

One shared rule for all three places that take a location:

- Public Job Search (`/public/jobs`, `location`)
- Admin Jobs list (`/admin/stored-jobs`, `location`)
- Admin Skills counts (`/admin/skills`, `location`)

**Rule.** A typed city that is exactly one of the known spellings matches every spelling of that city, as a whole word:

- Bengaluru, Bangalore (also Bengalooru, Bangaluru, Banglore, Banagalore; the last is the only extra one that occurs in the data today, once)
- Gurugram, Gurgaon
- Mumbai, Bombay

Any other text (for example "pune", "beng", "navi mumbai", "bangalore, india") keeps matching as a case-insensitive part of the text, exactly as before. The match looks at the main location **and every other location** of the job.

**Safeguards against false matches:**
- Only the whole typed text is expanded. A part of a name ("bang", "beng") is not.
- Spellings match as whole words, never inside another word: "Mangalore" is not Bangalore, "West Bengal" is not Bengaluru, "Mumbaikar Nagar" is not Mumbai, "Gurgaonwala" is not Gurgaon.
- Groups never share a name, so two cities are never merged.
- The typed text never reaches the database pattern; only the fixed spellings do.
- "Navi Mumbai" still matches Mumbai (it did before, as a substring, and is still the word "Mumbai"); this is the behavior of the existing filter, not a new alias.

**Employer locations are untouched.** Each job still shows its own spelling ("Bangalore, India" stays that when found by "bengaluru"), in the database and in every response. A test compares the stored rows and quality results before and after the searches.

## 2. Files

- `packages/ats/src/normalize/cityAliases.ts`: the alias groups and the matching rule (pure; tested alone).
- `apps/api/src/modules/storedJobs/storedJobs.location.ts`: the one SQL condition used by all three, and the id lookup the admin Jobs list needs (its filters are built with Prisma conditions, which cannot search inside a list of locations).
- `storedJobs.service.ts`, `storedJobs.skills.ts`, `publicJobs.service.ts`: use it (one line each); the routes map a too-broad location to a clear 400.

## 3. A real defect found and fixed during the work

My first version put the city condition and the India filter in the same place of the Prisma query, and both limit job ids, so one **overwrote** the other: `country=IN` plus a city silently ignored the city. An existing test (India filter combined with location) caught it. The city condition now goes in the `AND` list, and a new fixture (a foreign job with an India verdict whose location is "Bangalore") checks that city and India filters both apply on the Jobs list and the Skills counts.

## 4. Behavior changes to know about (admin)

1. The admin **Jobs** and **Skills** location filters used to read only the main location; they now read other locations too, as the public search already did. Counts for any city (including cities with no alias, such as Pune) rise slightly for that reason.
2. A location text that matches more than 20,000 jobs (it is not a city, for example "a") is refused with a 400 in the admin Jobs list rather than half answered. Real cities are far below that (the largest, Bengaluru, is about 5,800).

## 5. Tests

| Suite | Result |
|---|---|
| ATS | **600 pass** (593 + 7 new for the alias rule) |
| API | **98 pass** (90 + 8 new, `storedJobs.location.test.ts`) |
| Database | 2 pass |
| Typecheck, all workspaces | pass |
| Admin production build | pass |

New tests cover: each name finding every other name (and the reverse), on all three searches; additional locations; unrelated cities and substrings (Mangalore, West Bengal, Mumbaikar, Pune, Delhi); plain text unchanged; combined filters (skill, level, work mode, provider, quality, country); stored data and responses keeping the employer's spelling; the too-broad refusal. No CI exists; these are local runs.

## 6. Counts on Neon, before and after (read-only; about 60 small queries)

Public search is Public-ready India jobs; Admin Jobs is all stored jobs; Skills pool is Public-ready jobs.

| Typed | Public before -> after | Admin Jobs before -> after | Skills pool before -> after |
|---|---|---|---|
| bengaluru | 3,470 -> **5,496** | 3,411 -> **5,815** | 3,357 -> **5,496** |
| bangalore | 2,129 -> **5,496** | 2,261 -> **5,815** | 1,998 -> **5,496** |
| gurugram | 1,182 -> **1,434** | 1,237 -> **1,513** | 1,170 -> **1,434** |
| gurgaon | 263 -> **1,434** | 256 -> **1,513** | 246 -> **1,434** |
| mumbai | 1,636 -> 1,636 | 2,073 -> 2,145 | 1,564 -> 1,636 |
| bombay | 0 -> 1,636 | 0 -> 2,145 | 0 -> 1,636 |
| pune (control, no alias) | 1,776 -> 1,776 | 1,830 -> 1,885 | 1,722 -> 1,776 |

Reading it:
- Each pair now returns the same numbers. Bengaluru and Bangalore overlap by about 100 jobs that list both, so the union (5,496 public) is less than the sum (3,470 + 2,129).
- Mumbai's public count did not change: no stored job says "Bombay", so the pair adds nothing today but will when one does.
- The Pune control shows the other-locations change: the public search already read other locations (no change); the admin Jobs and Skills rise 1,830 to 1,885 and 1,722 to 1,776, which equals the public figure.
- Admin Jobs figures are higher than public ones because Admin Jobs counts every stored job, including those that are not Public-ready.

**Independent check:** every after-figure (public, admin Jobs, Skills pool, and admin Jobs combined with the India filter) was compared with a separate SQL statement that unions the spellings (whole word, main or other locations). All 6 comparisons matched exactly. Stored spellings found (main or other location): Bengaluru 3,526; Bangalore 2,381; Banagalore 1; Gurugram 1,251; Gurgaon 273; Mumbai 2,145; Bombay 0; the other listed spellings 0. Jobs and quality rows were not changed.

## 7. Limits

- Only the three requested city groups. Other pairs (for example Kolkata/Calcutta, Chennai/Madras, Kochi/Cochin) are easy to add to the one list, but were not requested and are not included.
- A typed text with a state or country after the city ("Bangalore, Karnataka") is a plain substring match, not an alias match.
- Location is still matched as text; there is no city table or geocoding.

## 8. Merge (2026-12-23, owner approved)

The branch was pushed and merged into main with a merge commit, then main was pushed. Local and remote main agree: `fcad9f2745c0c28b862c71dec4bf710bdde8ee6c` (main was still `ce12581` before the merge; 8 files, 299 lines added, 9 removed). On merged main: ATS 600, API 98, database 2 tests pass; typecheck passes; admin build passes. No CI exists; these are local runs.

Preserved as merged: the shared city alias rule (one list, one SQL condition for the public search, admin Jobs and admin Skills), additional-location matching, the city plus India filter regression fix (both conditions in AND, with its regression fixture), the employer's spelling in data and responses.

**Broad location text, checked on real data through the real routes:**

| Request | Result |
|---|---|
| admin Jobs, location "a" (matches over 20,000 jobs) | **400 `location_too_broad`**, no list |
| admin Jobs, location "e" and "," (under 20,000 matches) | 200, answered in full and correctly, but slow: about 4 and 7 seconds |
| admin Jobs, location "bangalore" | 200, total 5,815 |
| admin Skills and public search, location "a" | 200, 16,464 Public-ready jobs, a plain substring answered in full (counting runs in the database, so no cap is needed there) |

So a broad text is either refused clearly or answered completely; it is never a silently shortened list. Known limit: very broad texts under the cap are slow in the admin Jobs list only, because the list first collects the matching job ids. This is an admin-only screen and real cities are fast; if it matters later, the list can be moved to a database-side condition (more work, not started).

## Not done

No schema change, no stored-data change, no collection, closing, scheduling or deployment. No additional implementation started.
