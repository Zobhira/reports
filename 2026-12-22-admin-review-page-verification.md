# Eligibility Review page: re-check on the latest main

Date: 2026-12-22
Branch: `feat/admin-review-page` (`d068bf3`), not pushed, not merged.
Checked against: main `64de042`.

## Result in plain words

The branch is compatible with the latest main and works in a real browser against the Neon development data. I found no problems, so I changed nothing on the branch.

## 1. Compatibility

- The branch was cut from `a412f54`. Main has since moved to `64de042` (the Oracle listed-skills merge).
- The branch touches 5 admin files only (`App.tsx`, `Sidebar.tsx`, `lib/api.ts`, `lib/reviewMeta.ts`, `pages/Review.tsx`). The Oracle merge touched none of them.
- A trial merge into a throw-away local branch had no conflicts. I tested that merged result, then deleted the throw-away branch. The pending branch was not changed.

## 2. Tests and builds (on the merged result)

| Check | Result |
|---|---|
| ATS tests | 496 pass |
| API tests | 46 pass |
| Database tests | 2 pass |
| Typecheck | passes |
| Admin build | passes (the build folder was deleted afterwards) |

The admin app has no unit tests, so the page is covered by the browser run below.

## 3. Real browser run (Edge, Neon development data)

I used my own API and admin on ports 4001 and 5174, with the local admin switch on. No console errors and no server errors during the run.

- **List:** 4,185 unclear jobs, 789 in the priority group. The first rows are junior, internship and fresher jobs, as designed.
- **Filters:** reason filter (US remote: 2,854), level filter (internship: 22, matches the API), title search ("engineer": 993), review state filter. Each is kept in the web address and survives a page reload.
- **Evidence:** opening a row shows the automatic verdict (code, reason, evidence lines), location, company and level, and links to the full job and the employer posting. It is labelled as not changed by review.
- **Decision form:** Save stays disabled with no choice, and with a reason under 3 characters. It enables with a choice, a reason and a reviewer name.
- **Record and revise:** saving an Ineligible decision showed "Reviewed: Ineligible" on the row. Revising to Eligible moved the first decision into "Earlier decisions" with who, when and why. The API agreed (current decision Eligible, 1 history entry), and the summary moved from 0 to 1 reviewed.
- **Review-state filters:** eligible 1, ineligible 0, not reviewed 4,184.
- **Rule check:** trying to review a job that is not unclear is refused with 409.
- **Load more:** 50 rows became 100. The sidebar link "Eligibility review" is present.

## 4. Public visibility and classification

- The test job's stored row was identical before and after: automatic status `unclear`, code `US_REMOTE_UNCONFIRMED`, level `internship`, update time, closed time and content hash.
- There is no public jobs API yet (only the admin routes and the companies route exist), so there is nothing public that a decision could change today.

## 5. Data left behind

None. My one test decision and its one history row were removed. Review tables on Neon are back to 0 and 0. No job rows changed.

## 6. Housekeeping

- My test servers on 4001 and 5174 were stopped by their process ids.
- At the end, nothing was listening on 4000 or 5173. Those were the owner's servers earlier in this session. I did not stop them (I only stopped the ids on my own ports). They may need starting again, and the API must be started after the local admin switch is set.

## Open points (unchanged)

- The override policy (whether a human decision may ever change public visibility) is not approved, so decisions stay separate.
- The admin and review APIs have no sign-in. They are local only.

## Next

Waiting for approval before pushing or merging `feat/admin-review-page`.
