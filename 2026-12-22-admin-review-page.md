# Admin Eligibility Review page

2026-12-22. Branch `feat/admin-review-page` (commit `d068bf3`), built on main `a412f54`. **Local only: not pushed or merged.** Admin app only: no API, database, collection or public-visibility change, no authentication, no scheduling or deployment.

## What was built

**Eligibility review** (`/review`, new sidebar item), using the existing review endpoints:

- **Tiles:** unclear jobs, internship/fresher/junior (the priority group, "listed first"), not reviewed, reviewed (with eligible and ineligible counts). Not reviewed and Reviewed are links that set the filter.
- **List of unclear jobs**, internship, fresher and junior first, then the rest, 50 at a time with "Load more" and a total ("4,185 unclear jobs · showing 50"). Columns: job (title, company, provider), level, the automatic reason in words (for example "US remote, India not confirmed"), location, and the human decision ("Not reviewed" or "Reviewed: Eligible/Ineligible").
- **Filters**, all kept in the address (Back, Forward, reload and bookmarks work): title text, **reason code** (with counts), level, and review state (all, not reviewed, reviewed, reviewed eligible, reviewed ineligible).
- **Opening a job** (expandable row) shows two clearly separated halves:
  - *Automatic verdict (not changed by review)*: unclear, its code and reason, **the evidence the judgement recorded**, location, countries, workplace type, company, provider, level; links to the full job page (description, experience, skills) and the employer's posting.
  - *Human decision (does not change what the public sees)*: the current decision with reviewer, time and reason; a form to **record or revise** it (Eligible or Ineligible, a reason of at least 3 characters, the reviewer's name, remembered in the browser); a warning when the automatic verdict has changed since the decision; and the **history of earlier decisions** (decision, reviewer, when made, when replaced, reason).
- A saved decision shows in its row at once, and the tiles refresh. A refusal from the server (job no longer unclear, unknown job, bad input) is shown as a plain message.

**Separation kept:** the page never writes the automatic verdict; it calls only the review endpoints, which write only the review tables. The page text says a decision does not change what the public sees. Public visibility was not touched.

**Reuse:** Table, Select, Badge, Breadcrumbs, DisclosureToggle and Panel, `StatTile`, and the address-filter and load-more pattern of the Jobs and Registry pages. New small file `lib/reviewMeta.ts` (reason and decision labels). The "reviewer name" is typed text, since there is no sign-in yet.

## Verification (real Neon data, real Edge browser)

- Sidebar opens `/review`: **4,185 unclear, 789 priority, 4,185 not reviewed**, matching the API. The first rows are junior and internship jobs.
- Filters: reason CONFLICT **801** (API 801); level fresher **94** (API 94); CONFLICT plus internship 0 (the API agrees); direct address `code=PLACE_UNKNOWN&level=junior&review=no` sets all three dropdowns (93 jobs); title "intern" 40; Back restores the previous filter; reload keeps it.
- Opening a job showed its evidence, location, countries and links. The save button stays disabled until a decision, a reason of 3 or more characters and a name are given.
- **Recorded, revised and revised again** on one real job (an internship job at a US-remote posting): the row badge and the tiles updated, history grew in the right order (eligible, then ineligible, then eligible), and the job's **automatic verdict stayed unclear (US remote, not confirmed)**. The review state filters found the job under the right decision. A direct request to review a job that is not unclear is refused with 409.
- No page errors and no server errors. A screenshot was viewed; the layout is clean.
- **My test decisions were removed afterwards** (1 decision, 2 history rows); the review tables are empty again (0 and 0). The servers I started were stopped.
- **Tests:** ATS 484, database 2, API 46 pass; typecheck passes; admin build passes (output removed). The admin app has no automated tests, as before.

## Notes

- The browser test script had to be corrected twice (my own timing and text matching), not the page.
- Reviewing does not hide a job from the list: a reviewed job stays listed (filter by "Not reviewed" to get a queue). It disappears only if its automatic verdict stops being unclear.
- No keyboard shortcuts or bulk actions; one job at a time.

## For your decision

Push and merge `feat/admin-review-page` (`d068bf3`)? Still not started and awaiting your policy decision: whether a human decision should ever change what the public sees.
