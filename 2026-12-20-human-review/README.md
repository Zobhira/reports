# Human review of skill extraction: 40 jobs

2026-12-20. Prepared for a person to judge. **No skill has been judged in this sample.** Code: `fix/skill-extraction` at `616ca5f`. Nothing changed, pushed or merged.

## Files

- `review-sample.csv`: one row per job, with blank `your_...` columns. Opens in Excel.
- `sample-summary.json`: the counts and random seed.

## How the sample was drawn

- Saved dataset of 19,605 public jobs. No Workday.
- 10 companies picked at random (seed `20261220`), at most 2 per provider, from the 170 with 15 to 150 saved jobs. Very large and very small companies are left out so pages load in reasonable time.
- Only saved jobs still listed live on 2026-12-20 were used (303). All 40 have the same title and description live as saved.
- 6 jobs with a Procurement match, 6 with a CRM match, 6 with no skill extracted, and 22 spread across companies and job families. Random within each group.

Procurement, CRM and empty results are over-represented on purpose, so the pass rate of this sample is **not** the accuracy across all jobs.

## Run the admin app on your computer only

The API has no sign-in and **listens on every network interface**. Before starting it, block outside access. In PowerShell run as administrator:

```powershell
New-NetFirewallRule -DisplayName "Zobhira API 4000 block" -Direction Inbound -Protocol TCP -LocalPort 4000 -Action Block
```

Your own browser still reaches it through `localhost`. Do not use port forwarding or a tunnel, and do not run this on the server. Leave `ENABLE_REVIEW_ROUTES` unset.

Then, in the project folder, in two terminals:

```powershell
git switch fix/skill-extraction
npm run dev -w @zobhira/api
```

```powershell
npm run dev -w @zobhira/admin
```

The admin app is at `http://localhost:5173`. These steps were not run end to end while preparing this; the job listings were fetched through the same service function the API uses.

When finished, stop both with Ctrl+C and remove the rule:

```powershell
Remove-NetFirewallRule -DisplayName "Zobhira API 4000 block"
```

## Review each job

1. Open the row's `admin_url`. The page loads that company's whole job list, so give it a moment.
2. Read the description first and note the skills you would expect. Then compare with the skills shown.
3. Fill in the CSV:

| Column | Write |
|---|---|
| `your_wrong_skills` | Shown skills the job does not ask for |
| `your_wrong_labels` | For example `Python: should be preferred` |
| `your_missing_skills` | Skills the description asks for that are not shown |
| `your_page_problems` | Layout, grouping or colour problems |
| `your_notes` | Anything else, or `ok` |

Write `none` when you checked and found nothing, so a blank cell means not reviewed.

**Colours:** green is required, amber is preferred, grey is unspecified. The page groups skills as Technical, Professional, Soft Skills, Languages and Certifications.

In the CSV, `skills`, `skill_groups`, `skill_types` and `labels` are separated by `|` and in the same order.

## If a page says the job was not found

The job has closed since 2026-12-20. Note it in `your_notes`. The saved text of all 40 jobs is on the preparing computer in `scratch/review/descriptions.md`, in row order; it is not published.

## After the review

Send back the filled CSV. Merging waits for your findings.
