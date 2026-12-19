# India eligibility audit (20 December 2026)

Baseline: branch `fix/india-filter`, commit `f26629f`. Nothing was changed, merged, deleted or scraped. Workday is excluded.

## Summary

- **No wrong job was found in the public list.** 150 of 150 sampled eligible jobs were confirmed. With zero errors in 150, the true error rate could still be up to about 2%.
- **A few eligible jobs are missed:** estimated recall 98.4% (95% interval 97.6% – 99.1%), *among jobs that were collected*.
- **"Unclear" is mostly not unclear.** Only 51 of 180 sampled unclear jobs lacked evidence. 109 were clearly ineligible (mostly foreign towns the rules do not know) and 20 were eligible.
- **The largest blind spot is outside this dataset.** SmartRecruiters and Oracle listed 60,582 jobs and only 12,765 were kept for reading. The other 47,817 have never been checked.

## How much to trust this

This is **not a human-verified accuracy figure**.

- The reviewer was Claude, the same AI that wrote the classification rules. The classifier's status and reason were hidden during labelling and labels were frozen before comparison, but the reviewer knows the rules. Shared blind spots would not show up.
- The reviewer read title, locations, countries, workplace type and **filtered excerpts** of each description (sentences about place, visa, authorization and remote work, capped in length), not whole postings. A full-text phrase search afterwards found no contradiction in the labels.
- One label (#418) was corrected after comparison because it was a typing slip.
- 91 jobs are marked as needing human review.

## Sampling

- Frame: 46,128 jobs minus the 30 used to develop the rules. Seed **71422**.
- Strata: "complex" (statements disagree, or the decision came from posting text) is separated first; the rest is split by classifier status. Targets 150 / 150 / 150 / 50.
- Inside each stratum, jobs are split by provider with square-root allocation (at least 2), then drawn at random without replacement. No company cap.
- Each job's weight is (jobs in its cell) / (jobs sampled from its cell). Intervals are 2,000 stratified bootstrap resamples.
- Coverage: 500 jobs, 212 companies, 12 providers. Employment type: not stated 244, full_time 223, contract 19, part_time 6, other 4, internship 4. Workplace type: not stated 313, remote 109, onsite 39, hybrid 39.

| Cell | Jobs | Sampled |
|---|---|---|
| ineligible / ashby | 4,716 | 33 |
| eligible / ashby | 213 | 6 |
| complex / ashby | 240 | 11 |
| unclear / ashby | 179 | 19 |
| ineligible / greenhouse | 13,204 | 54 |
| eligible / greenhouse | 1,311 | 16 |
| eligible / lever | 1,479 | 17 |
| eligible / smartrecruiters | 4,549 | 29 |
| ineligible / lever | 2,406 | 23 |
| unclear / greenhouse | 2,783 | 74 |
| ineligible / personio | 56 | 4 |
| ineligible / teamtailor | 6 | 2 |
| unclear / personio | 76 | 12 |
| complex / personio | 3 | 2 |
| complex / greenhouse | 997 | 23 |
| eligible / teamtailor | 23 | 2 |
| eligible / personio | 21 | 2 |
| eligible / breezyhr | 4 | 2 |
| ineligible / breezyhr | 8 | 2 |
| unclear / breezyhr | 1 | 1 |
| eligible / recruitee | 349 | 8 |
| ineligible / manatal | 1 | 1 |
| eligible / manatal | 31 | 2 |
| unclear / lever | 154 | 18 |
| complex / lever | 115 | 8 |
| eligible / oracle | 7,894 | 38 |
| ineligible / smartrecruiters | 248 | 7 |
| eligible / rippling | 88 | 4 |
| ineligible / recruitee | 1,282 | 17 |
| unclear / recruitee | 5 | 3 |
| complex / recruitee | 27 | 4 |
| ineligible / oracle | 73 | 4 |
| eligible / keka | 3,257 | 24 |
| unclear / keka | 250 | 22 |
| ineligible / keka | 46 | 3 |
| complex / keka | 2 | 2 |
| unclear / oracle | 1 | 1 |

## Labelling rules (fixed before review)

- **Eligible:** a job at a place in India, or the posting or location explicitly allows India, APAC or anywhere.
- **Ineligible:** an explicit restriction excludes India: foreign on-site or hybrid, a remote job tied to a foreign place, or required foreign residence or work authorization.
- **Unclear:** nothing says either way, statements disagree, only a time zone, pay, benefit or hiring-system country suggests a place, or a foreign job offers visa or relocation help without saying who may apply.

## Results

Rows are the classifier, columns the reviewer. Numbers are sampled jobs, with the dataset estimate in brackets.

| Classifier \ Reviewer | Eligible | Ineligible | Unclear |
|---|---|---|---|
| eligible | 150 (19,219) | 0 (0) | 0 (0) |
| ineligible | 0 (0) | 157 (20,494) | 13 (2,119) |
| unclear | 20 (308) | 109 (2,964) | 51 (993) |

| Metric (positive = eligible) | Estimate | 95% interval |
|---|---|---|
| Precision | 100.0% | see rule-of-three note above |
| Recall | 98.4% | 97.6% – 99.1% |
| F1 | 99.2% | 98.8% – 99.6% |
| False-positive rate | 0.0% | 0 errors observed |
| False-negative rate | 1.6% | 0.9% – 2.4% |
| Ineligible precision | 90.6% | 84.9% – 95.6% |
| Ineligible recall | 87.4% | 86.4% – 88.2% |
| Unclear precision | 23.3% | 18.3% – 28.6% |
| Unclear recall | 31.9% | 21.2% – 51.2% |
| Three-way agreement | 88.3% | 85.5% – 90.8% |

**Classification coverage** (share given a definite answer): 90.4%.

**One policy choice moves the ineligible figure.** 9 sampled "ineligible" jobs offer visa sponsorship or relocation and were labelled unclear (about 1,896 jobs). If the decision is that such offers do not make a job open to India, ineligible precision becomes 99.0%.

## Error analysis

**False positives:** none found.

**False negatives:** 20 sampled jobs, about 308 in the dataset (`false-negative-jobs.csv`).

| Pattern | Exact count in dataset | Note |
|---|---|---|
| Location written "World Wide" (Agency) | 198 unclear | Bug: only "worldwide" is recognised |
| No location field, but the text says "Location: <Indian place>" | 54 unclear (25 companies) | Phrase match, not all verified |
| Location code "IN_<city>" (Evora, Personio) | 11 unclear | Bug: India not recognised |
| Indian town not in the city list (e.g. Rishikesh) | not countable | Found in sample |

**Wrongly left unclear (should be ineligible)**

| Pattern | Exact count in dataset |
|---|---|
| Pulse: UK towns not in the place list | 1,707 unclear |
| Location is only "Hybrid", "In-Office" or "Distributed" (mainly Cloudflare; real offices are in another field) | 517 unclear |
| Other foreign cities and country tags | see cause buckets |

**All 4,425 unclear jobs by cause:** UK town not in place list 1,703; statements disagree 760; place not in list 640; location field is only Hybrid / In-Office / Distributed 517; bare Remote 242; no location field 241; bug: "World Wide" not recognised 198; remote with an unrecognised place 113; bug: IN_<city> code not recognised 11.

**Conflicting geography:** employers list a country and also "Worldwide - Remote" (Agency, Welo Global), or say "100% Remote, Worldwide" in the title and tag single countries (Tether). Welo's text often has a "Based in: <countries>" line (76 unclear) that the rules do not read.

**Provider-specific parsing**

- Greenhouse: the location field can be a work style rather than a place; agency boards add the head-office address as a second location.
- Personio: codes such as "IN_Bangalore" and "DE_Walldorf"; 44 of 156 jobs have no description.
- Lever: generic "Remote, Worldwide" tags sit beside country-specific text.
- Keka: many Indian jobs have no location field.

**Missing descriptions:** Oracle 2,528 of 7,968, personio 44 of 156, breezyhr 13 of 13, smartrecruiters 52, keka 19, lever 16. For these, eligibility rests on location alone.

**Prematurely dropped jobs**

| Provider | Companies | Listed | Kept | Never read |
|---|---|---|---|---|
| smartrecruiters | 97 | 38,604 | 4,797 | 33,807 |
| oracle | 28 | 21,978 | 7,968 | 14,010 |

These were skipped under main's rule from title and location only. No false-negative rate can be given for them. Recall above does **not** include them. Oracle also had 2 companies with truncated lists.

## Should there be more categories?

Estimates from the sample (rough: small numbers with large weights). Not approved requirements.

| Proposed category | Sampled | Estimated jobs | Worth separating? |
|---|---|---|---|
| India-based | 162 | 19,326 | Yes. It is nearly all of the public list |
| Remote, explicitly open to India | 5 | 91 | Yes, as a label users can filter |
| Worldwide remote | 24 | 711 | Yes, but settle the conflicting-tag rule first |
| International with relocation | 4 | 466 | Store as a flag, not a status |
| International with visa sponsorship | 8 | 1,514 | Store as a flag, not a status |
| Geographically restricted | 270 | 23,508 | Already "ineligible" |
| Unverified remote | 19 | 401 | Yes, as the admin review queue |

A phrase search finds 1,329 non-public jobs mentioning visa sponsorship or relocation help, from 8 companies. These are mentions, not verified offers to candidates in India.

## Architectural recommendations (for review)

1. **Keep three statuses, and add separate facts beside them:** work country, remote scope, visa sponsorship, relocation help, evidence. A single seven-value category would mix different questions.
2. **Turn location text into places first, then decide.** Use a free place list such as GeoNames, and every location the provider gives (including office lists), in place of growing word patterns.
3. **Store reviewer decisions separately** from the classifier's result, so re-running the rules never overwrites a human decision.
4. **Keep a fixed human-labelled test set** and report precision and recall on it for every rule change.
5. **Stop dropping jobs before they are recorded.** Keep at least title, location and status for skipped jobs.

Proposed changes, in order, are in `recommended-classification-improvements.md`.

## Limitations

- AI review, not human review; see above.
- Saved data of 19 December, not live. Closed or changed jobs are not reflected.
- Per-provider figures rest on small samples and should not be compared closely.
- Rare groups (worldwide remote, visa, relocation) have wide uncertainty.
- Employer intent can differ from posting text. Legal work eligibility was not assessed.
