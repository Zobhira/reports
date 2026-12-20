# Skill taxonomy design (20 December 2026)

Design only. No code, database, live dictionary or branch was changed. Workday is excluded. It builds on the [audit](2026-12-20-skill-extraction-audit.md) and assumes the pipeline on branch `fix/skill-extraction` (`a6228cc`), which is not yet in `main`.

**How far to trust this.** Counts are mentions found by pattern in 19,605 saved public jobs. A mention does not prove the job needs the skill. Sample verdicts are AI judgements, not human-verified. No accuracy is claimed.

## In short

- Keep the 159 live skills as they are and give each a permanent ID. Move them into data files without changing results.
- The draft catalogue has **340 skills**: 159 live and 181 proposed, 17 live ones gaining new spellings.
- If every proposed mention counted, jobs with a non-soft skill would rise from **56.7% to at most 78.1%**. This is a ceiling, not a forecast.
- Two things must be built **before** adding skills: a longer name must not hide a shorter skill, and company boilerplate must be skipped.

## Structure

Two separate ideas: a **skill family** (what kind of skill) and a **job category** (what kind of job). A skill has one family and group, and can appear in any job.

| Field | Rule |
|---|---|
| `id` | Lowercase slug such as `accounts-payable`. Permanent, never reused, does not contain the family |
| `name` | Display name. Live names stay exactly as today |
| `type` | tool, technical_skill, domain_knowledge, certification, spoken_language, soft_skill |
| `legacyCategory` | The four values the app already uses |
| `family`, `group` | For browsing and filtering |
| `aliases` | Each with its own case rule and context rules |
| `broader` | One optional parent, for example `azure-devops` under `devops` |
| `related` | For suggestions only; never adds a skill to a job |
| `alsoCounts` | Skills also reported when this one matches, for example SQL Server also counts as SQL |
| `status` | candidate, proposed, live, deprecated (`replacedBy`) |
| `externalRef` | Optional ESCO or O*NET ID, after checking licence terms |

The draft `skill-catalogue.json` fills `broader` only where listed in `relations.csv`; `related`, `alsoCounts` and `externalRef` are not yet filled in it.

## Families

| Family | Groups (examples of skills) |
|---|---|
| software | languages, frameworks, testing, cloud and DevOps, security, embedded (Python, React, Playwright) |
| data | databases, data engineering, analytics (SQL, ETL, Power BI) |
| ai | machine learning, generative AI (PyTorch, LLMs, RAG) |
| sales | selling, sales tools (Lead Generation, CRM) |
| marketing | digital, content and brand (SEO, Google Ads) |
| hr | recruiting, HR operations (Talent Acquisition, Payroll) |
| finance | accounting, tax and audit, analysis, systems (GST, Reconciliation, Tally) |
| healthcare | clinical, allied (Patient Care, Medical Coding) |
| operations | supply chain, process (Procurement, Root Cause Analysis) |
| hospitality | front and guest, rooms and food, retail (Front Office, Housekeeping) |
| engineering | design tools, automation, quality and safety (AutoCAD, PLC) |
| customer-support, design, education, legal, business-systems, cross-functional | Zendesk, Figma, Lesson Planning, Litigation, SAP, languages and soft skills |

## Evidence

The output stays `{ term, category, requirement }`. Two optional fields are added, so current users keep working:

- `id`: the canonical skill ID.
- `evidence`: source (description, title, employer_list), cue (heading, label, sentence, none), the cue text, a short snippet and the taxonomy version.

`required` and `preferred` need a cue other than `none`; otherwise the value is `unspecified`. Employer-listed skills are evidence that a skill is relevant, not that it is required. See `examples.json` and `taxonomy.schema.json`.

## Ambiguous terms

Rules are data on the alias: words required nearby, words that reject the match before or after it, exact case. A named code rule covers the rest (Excel, Spring). `ambiguous-terms.csv` lists the cases.

Short forms such as AP, AR, CA and PR should **not** be aliases on their own.

## Gaps

| Job category | Today | With P1 | With all |
|---|---|---|---|
| All | 56.7% | 73.4% | 78.1% |
| Software and data | 87.0 | 94.3 | 95.1 |
| Sales and business development | 52.6 | 81.6 | 85.1 |
| Finance and accounting | 54.4 | 73.4 | 79.4 |
| Core engineering and manufacturing | 39.7 | 64.8 | 71.0 |
| Operations and supply chain | 46.8 | 74.2 | 78.1 |
| HR and recruiting | 50.2 | 76.5 | 83.9 |
| Customer support and success | 36.7 | 70.3 | 79.1 |
| Hospitality and retail | 13.1 | 46.6 | 76.3 |
| Education | 15.3 | 44.2 | 61.4 |
| Healthcare | 5.3 | 11.2 | 13.3 |

All "with" figures are ceilings based on mentions. Healthcare stays low because most of those jobs have no usable description; that needs a fetching fix.

**Missed spellings** matter too: "problem-solving" with a hyphen appears in 3,465 jobs where Problem Solving is not extracted today.

## Recommended first wave

`initial-catalogue.csv`: new spellings for 17 live skills, plus 28 skills:

- **Software, data, AI:** SQL Server, NoSQL, ETL, Databricks, Azure DevOps, ServiceNow, Microservices, LLMs, Generative AI, AI Agents, RAG, Prompt Engineering, LangChain
- **Finance:** Accounting, Reconciliation, Accounts Payable, Accounts Receivable, Record to Report, GST
- **Sales, support, operations, engineering, general:** CRM, Business Development, Lead Generation, Customer Service, Procurement, Inventory Management, AutoCAD, Microsoft Office, English

It favours volume and clear meaning over count alone. Some have fewer than 300 mentions and are included to cover a job family. Not every one was sampled.

**Hold back** Talent Acquisition, Logistics and Account Management. In samples only 1 of 6, 2 of 6 and 4 of 6 mentions were about the job; the rest were company descriptions, recruitment-scam warnings or team names. Their counts, and their priority in `skill-catalogue.csv`, are overstated.

Priorities in the catalogue: P1 = new spellings or 300+ mentions, P2 = 100–299, P3 = under 100. `P0-migrate` = live skill that only needs moving.

## Compatibility

1. Files live in `packages/ats/taxonomy/`, one per family.
2. A loader produces the same list `skillDictionary.ts` exports now, so `extractSkills`, the API and the scorer keep their shape.
3. **Containment:** today a longer match hides a shorter one. Adding "SQL Server" would remove SQL, and "Azure DevOps" would remove Azure and DevOps. `containment-conflicts.csv` lists 8 cases; `alsoCounts` resolves them after review.
4. No database change: skills are still computed on request.
5. Performance: the matcher runs one pattern per alias. Measure request time after each wave.

## Phased plan

| Phase | Work | Done when |
|---|---|---|
| 0 | Decide on merging `fix/skill-extraction`. A person labels 200–300 jobs across categories | Labelled file scores with `eval/score.ts` |
| 1 | Move the 159 live skills into files with IDs; add schema and uniqueness tests | Output identical on the saved jobs |
| 2 | Add alias rules, `alsoCounts`, boilerplate skipping, optional `id` and `evidence` | Tests pass; each change to results is listed |
| 3 | First wave | Compared before and after; scored against labels |
| 4 | Sales, marketing, HR, finance, operations, support, engineering | Same, per family |
| 5 | Hospitality, healthcare, education, legal; candidate review loop | Healthcare only after descriptions are fetched |

Gate for making a skill `live` (proposed): a person approves it, it has a test, and a sample of its matches is mostly right (suggested at least 9 in 10).

Candidate loop: unmatched employer-listed skills and frequent phrases become `candidate`; nothing goes live automatically.

## Decisions for you

1. The first-wave list.
2. Whether soft skills and spoken languages are shown separately from job skills (recommended).
3. Who labels the sample.

## Files

In `2026-12-20-skill-taxonomy-design-evidence/`: full and first-wave catalogues, families, relations, ambiguous terms, containment conflicts, gaps by job category, mention samples with verdicts, schema, examples.
