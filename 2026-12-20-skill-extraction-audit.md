# Skill extraction audit (20 December 2026)

Read-only. No application code, database or configuration was changed. Workday is excluded.

**How far to trust this.** Counts come from running the current `extractSkills` code on all 19,605 public (India-eligible) jobs of the latest run (738 companies). Every "right / wrong / missed" verdict is an **AI judgement on a sample**, not human-verified. No accuracy, precision or recall figure is claimed.

## In short

1. The extractor finds a non-soft skill in only **59%** of public jobs. 23% get nothing at all, 18% get only soft skills.
2. It is built for software jobs: 87.5% of software/data jobs get a non-soft skill, against 42% in core engineering, 26% in education, 20% in hospitality and 6% in healthcare.
3. Several short or everyday words produce many wrong skills (Unity, Swift, Express, CSM, C, Go, R).
4. The **required / optional label is not reliable**: 18 of 40 sampled "optional" labels were wrong and 4 unclear.
5. Employers' own skill lists (Keka, Personio) show large gaps.

## How it works today

- 159 terms (94 technology, 25 hard skill, 20 soft skill, 20 certification); 26 have aliases. Every term matched at least one job.
- Whole-word matching on the description with HTML tags removed. HTML entities are not decoded.
- Cue words anywhere in the text ("preferred", "a plus", "requirements"...) switch every later match to optional or required. The default is required.
- The title and the employer's own skill list are not read. Skills are computed when requested, not stored.

## Coverage by provider

| Provider | Public jobs | No description % | Any non-soft skill % | Nothing % |
|---|---|---|---|---|
| Oracle | 7,982 | 34 | 46.4 | 42.9 |
| SmartRecruiters | 4,552 | 1.9 | 61.5 | 13.6 |
| Keka | 3,336 | 3.4 | 63.9 | 9.9 |
| Greenhouse | 1,509 | 0 | 80.8 | 1.5 |
| Lever | 1,480 | 3.2 | 79.7 | 8.4 |
| Recruitee | 345 | 0 | 67.2 | 7 |
| Ashby | 224 | 0 | 74.1 | 5.4 |
| Others (5) | 177 | see CSV | see CSV | see CSV |

BreezyHR (4 jobs) has no descriptions, so no skills. "No description" means under 300 characters of text.

## Coverage by job category

Categories are assigned from the title, then the department, by keyword rules. They are approximate; 4,130 jobs (21%) stayed "Other or unclear".

| Category | Public jobs | Any non-soft skill % | Mean non-soft skills |
|---|---|---|---|
| Software and data | 3,694 | 87.5 | 7.1 |
| Product, project and analysis | 1,828 | 73.5 | 2.9 |
| Sales and business development | 1,410 | 57.7 | 1.4 |
| Finance and accounting | 1,400 | 56.7 | 1.2 |
| Core engineering and manufacturing | 1,229 | 42 | 0.9 |
| Operations and supply chain | 1,021 | 51.9 | 1.3 |
| Healthcare | 1,019 | 5.6 | 0.1 |
| Administration | 954 | 62.8 | 2.1 |
| IT and security | 509 | 84.3 | 4.5 |
| Hospitality and retail | 489 | 19.6 | 0.2 |

Healthcare is mainly a **data problem**: 85% of those jobs have no usable description.

## Wrong matches

Two samples, AI-judged:

- 120 random non-soft matches: 12 looked wrong (about 1 in 10). Common words are mostly fine.
- 12 matches each for 24 risky terms:

| Term | Wrong of 12 | What goes wrong |
|---|---|---|
| Unity | 11 | "Unity Catalog" (Databricks) |
| Swift | 10 | "swift resolution", SWIFT payments |
| Express.js | 8 | "Express" logistics, American Express, "we express" |
| Leadership | 8 | "work with engineering leadership" |
| Certified ScrumMaster | 7 | CSM = Customer Success Manager |
| C | 6 | "C-suite", "CI/CD" or "PP&C" split by markup/entities |
| Go | 5 | "go-getter", "Go-to-Market", "go extra mile" |
| R | 5 | "R&D", "Gage R&R", "HVAC/R" |
| Networking | 5 | networking equipment, professional networking |
| Software Testing | 5 | any "quality assurance" or "QA" |

Excel, CPA, Android and Agile had 3 each; REST API ("the rest") and Apache Spark ("a spark", Spark Capital) 2 each. PMP, SAP, Salesforce, Postman, Rust, Snowflake, Spring Boot and Communication had none.

`suspect-matches-by-term.csv` applies simple context rules to all jobs. It shows scale only and the rules over-flag in places (especially Software Testing).

## Missed skills

In 49 of 51 sampled jobs (3 per category) at least one central skill was missing. This is a loose bar, judged by AI; examples are in `review-missed-skills.csv`.

**Spelling variants** confirmed by direct test: ReactJS, Postgres, K8s, "Google Cloud", GenAI, LLM are not recognised.

**Topics absent from the dictionary**, by number of public jobs that mention them. A mention is not proof the job requires it (company boilerplate counts too).

| Topic | Jobs | Topic | Jobs |
|---|---|---|---|
| Recruiting | 2,034 | Generative AI | 907 |
| CRM | 1,224 | Supply chain | 786 |
| Reconciliation | 1,174 | Microservices | 741 |
| Customer service | 1,156 | Business development | 655 |
| Large language models | 1,137 | Payroll | 506 |
| Root cause analysis | 978 | AutoCAD | 386 |

**Employer-listed skills** (708 Keka/Personio jobs, 3,752 entries): only 13% are in the dictionary. Of 1,613 entries whose words also appear in the description, 350 (22%) were extracted. This check is a plain text match on a small, uneven set of companies.

## Required vs preferred

| Problem | Evidence |
|---|---|
| "Preferred Qualifications" heading gives **required**, because "qualifications" comes after "preferred" | Direct test; 1,462 jobs use "preferred qualifications/requirements" |
| A sentence such as "degree preferred" or "Hindi preferred" makes all later skills optional | 18 of 40 sampled optional labels wrong |
| "Docker is a plus" marks the skills **after** it, not Docker | Direct test |
| Negation is ignored ("No Python experience needed" extracts Python) | Direct test |
| Skills with no cue are reported as required | By design; better called "unspecified" |

## HTML entities

Running the same code on entity-decoded text changes 420 jobs: it removes 124 "C" and 27 "R" matches created by text such as `&amp;`, and adds skills that entities had hidden.

## Proposed taxonomy

Structure and examples: `proposed-taxonomy.json`.

- **Three levels:** family → group → skill, with an optional parent skill.
- **A type** that separates tools, technical skills, domain knowledge, certifications, spoken languages and soft skills, so soft skills stop inflating coverage.
- **Aliases carry their own rules** (case, words required nearby, blocking words). This is what fixes "Express", "Unity" and "CSM".
- **Each result keeps evidence** (snippet, source, taxonomy version) and uses three states: required, preferred, unspecified.
- **Stored as versioned files in the code repository.** No database change is needed to start.
- ESCO (European Commission) and O*NET are free public taxonomies that can seed non-technical names; check their licence terms before copying entries.
- **Growth loop:** frequent unmatched terms (employer lists, topic scan) become `candidate`; a person approves them before they are `active`.

## Recommendations, in order

| Priority | Action | Why |
|---|---|---|
| P0 | A person labels 200–300 jobs across categories and providers. `eval/score.ts` already scores skills against human-filled rows | Without it no change can be proven better |
| P0 | Decode HTML entities before extraction | Small change, removes false C/R |
| P0 | Fix sections: read headings, handle "Preferred Qualifications", keep sentence cues to their own sentence, add "unspecified" | Labels are wrong too often to show users |
| P0 | Add context rules for Unity, Swift, Express, CSM, C, Go, R, QA, Excel, CPA | Largest source of visible errors |
| P1 | Add aliases and missing software/AI terms | Cheap; affects the largest category |
| P1 | Also read the title and the employer's skill list, keeping the source | Helps thin descriptions |
| P1 | Skip company-introduction and benefits text | Stops boilerplate becoming skills |
| P2 | Move to the taxonomy files, then add families: finance, sales, operations, engineering, HR, support | Non-technical coverage |
| P2 | Healthcare and hospitality after descriptions are fetched | Taxonomy alone cannot help empty descriptions |

Until P0 is done, avoid showing "optional" to users as fact.

**Track after each change:** agreement with the human labels, share of jobs with a non-soft skill per category, and suspect matches per risky term.

## Limits

- One snapshot of one run; categories are keyword-based.
- Samples are small (seed 4242); per-term figures from 12 matches are indications only.
- Topic counts use my own search patterns (`missing-skill-patterns.json`).
- Contact details are removed from excerpts where detected.

## Files

In `2026-12-20-skill-extraction-audit-evidence/`: coverage by provider and category, dictionary usage, missing-topic candidates, employer-listed skills not in the dictionary, four review samples with verdicts, suspect matches, entity-decoding effect, summary, patterns and the proposed taxonomy.
