const fs = require('fs');
const he = require('../../node_modules/he');
const { J, point, boot, cov } = require('./joined.json');
const R = require('../fields/decide3.json');
const P = require('./population.json');
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });
const clean = (s) => String(s ?? '').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, '[email removed]').replace(/\s+/g, ' ').trim();
const csv = (head, rows) => [head, ...rows].map((r) => r.map((v) => { let s = clean(v); if (/^[=+@-]/.test(s)) s = "'" + s; return `"${s.replace(/"/g, '""')}"`; }).join(',')).join('\n') + '\n';
const excerpt = {};
for (let i = 1; i <= 10; i++) for (const b of fs.readFileSync(`pack${String(i).padStart(2, '0')}.txt`, 'utf8').split(/^(?=#\d+ )/m)) { const n = b.match(/^#(\d+) /)?.[1]; if (n) excerpt[n] = (b.match(/\n D: ([\s\S]*)/)?.[1] ?? '').replace(/\+?\d[\d ()-]{8,}\d/g, (m) => (m.replace(/\D/g, '').length >= 10 ? '[number removed]' : m)); }
const rationale = (r) => r.note || { E: '', IN: 'Job is located in India (location, country or posting text)', GR: 'Stated geography excludes India: foreign on-site, hybrid or remote location, or a written restriction', UR: 'Nothing states whether India is included', WW: 'Posting or location allows applicants anywhere', RI: 'Posting or location includes India / APAC', NE: 'No usable location evidence', VS: 'Foreign job offering visa sponsorship', RL: 'Foreign job offering relocation help' }[r.cat];
const head = ['n', 'stratum', 'sampling_weight', 'provider', 'company', 'source_job_id', 'title', 'location', 'other_locations', 'source_countries', 'workplace_type', 'employment_type', 'reviewer_label', 'proposed_category', 'needs_human_review', 'reviewer_rationale', 'posting_excerpt_reviewed', 'classifier_status', 'classifier_reason', 'agrees', 'url'];
const row = (r) => [r.n, r.stratum, r.w.toFixed(2), r.provider, r.company, r.id, r.title, r.location, (r.locations || []).join('; ').slice(0, 300), r.countries, r.workplaceType, r.employmentType, r.truth, r.cat, r.human ? 'yes' : '', rationale(r), excerpt[r.n], r.status, r.reason, r.truth === r.status ? 'yes' : 'no', r.applyUrl];
const sorted = [...J].sort((a, b) => a.n - b.n);
const write = (f, h, rows) => fs.writeFileSync(`${OUT}/${f}`, csv(h, rows));
write('eligibility-validation-sample.csv', head, sorted.map(row));
write('false-positive-jobs.csv', head, sorted.filter((r) => r.status === 'eligible' && r.truth !== 'eligible').map(row));
const FN = sorted.filter((r) => r.truth === 'eligible' && r.status !== 'eligible');
write('false-negative-jobs.csv', head, FN.map(row));

const byKey = new Map(J.map((r) => [r.key, r]));
const cause = (r) => {
  const l = r.location || '';
  if (/world wide/i.test(l)) return 'bug: "World Wide" not recognised';
  if (/\bIN_/.test(l)) return 'bug: IN_<city> code not recognised';
  if (r.reason.includes('disagree')) return 'statements disagree';
  if (/^(hybrid|in-office|distributed)$/i.test(l)) return 'location field is only Hybrid / In-Office / Distributed';
  if (!l) return 'no location field';
  if (/^\W*remote\W*$/i.test(l)) return 'bare Remote';
  if (r.company === 'Pulse') return 'UK town not in place list';
  return /remote/i.test(l) ? 'remote with an unrecognised place' : 'place not in list';
};
const unclear = R.filter((r) => r.status === 'unclear' || byKey.get(r.key)?.truth === 'unclear');
write('unclear-jobs-analysis.csv', ['provider', 'company', 'source_job_id', 'title', 'location', 'source_countries', 'classifier_status', 'classifier_reason', 'cause_bucket', 'sampled', 'reviewer_label', 'reviewer_note'],
  unclear.map((r) => { const s = byKey.get(r.key); return [r.provider, r.company, r.id, r.title, r.location, r.countries, r.status, r.reason, r.status === 'unclear' ? cause(r) : 'classified ineligible, reviewer found evidence insufficient', s ? 'yes' : '', s?.truth, s?.note]; }));
const causes = R.filter((r) => r.status === 'unclear').reduce((o, r) => ((o[cause(r)] = (o[cause(r)] || 0) + 1), o), {});

const sum = (a) => a.reduce((s, r) => s + r.w, 0);
const pct = (v) => (v === null || v === undefined || Number.isNaN(v) ? 'n/a' : (100 * v).toFixed(1) + '%');
const ratio = (f, d) => (d.length ? sum(d.filter(f)) / sum(d) : null);
const providers = [...new Set(R.map((r) => r.provider))].sort((a, b) => R.filter((r) => r.provider === b).length - R.filter((r) => r.provider === a).length);
const prov = providers.map((p) => {
  const all = R.filter((r) => r.provider === p), s = J.filter((r) => r.provider === p);
  const pe = s.filter((r) => r.status === 'eligible'), te = s.filter((r) => r.truth === 'eligible'), pi = s.filter((r) => r.status === 'ineligible');
  return { p, jobs: all.length, eligible: all.filter((r) => r.status === 'eligible').length, ineligible: all.filter((r) => r.status === 'ineligible').length, unclear: all.filter((r) => r.status === 'unclear').length, noDesc: P.missing[p][1], n: s.length, agree: s.filter((r) => r.status === r.truth).length,
    pen: pe.length, prec: ratio((r) => r.truth === 'eligible', pe), ten: te.length, rec: ratio((r) => r.status === 'eligible', te), pin: pi.length, iprec: ratio((r) => r.truth === 'ineligible', pi), listed: cov[p]?.listed, returned: cov[p]?.returned };
});
write('ats-provider-accuracy-report.csv', ['provider', 'jobs', 'classified_eligible', 'classified_ineligible', 'classified_unclear', 'jobs_without_description', 'sampled', 'sample_agreement', 'sampled_predicted_eligible', 'eligible_precision_weighted', 'sampled_truly_eligible', 'eligible_recall_weighted', 'sampled_predicted_ineligible', 'ineligible_precision_weighted', 'jobs_listed_by_provider', 'jobs_returned_after_prefilter'],
  prov.map((x) => [x.p, x.jobs, x.eligible, x.ineligible, x.unclear, x.noDesc, x.n, `${x.agree}/${x.n}`, x.pen, pct(x.prec), x.ten, pct(x.rec), x.pin, pct(x.iprec), x.listed ?? '', x.returned ?? '']));

const count = (f) => J.filter(f).length;
const num = (v) => Math.round(v).toLocaleString('en-US');
const ci = (k) => `${pct(boot[k][0])} – ${pct(boot[k][1])}`;
const policy = J.filter((r) => r.status === 'ineligible' && r.truth === 'unclear' && (r.cat === 'VS' || r.cat === 'RL'));
const ineligible = J.filter((r) => r.status === 'ineligible');
const altIneligiblePrecision = (sum(ineligible.filter((r) => r.truth === 'ineligible')) + sum(policy)) / sum(ineligible);
const dist = (f) => Object.entries(J.reduce((o, r) => ((o[f(r)] = (o[f(r)] || 0) + 1), o), {})).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ');
const conf = ['eligible', 'ineligible', 'unclear'].map((p) => `| ${p} | ${['eligible', 'ineligible', 'unclear'].map((t) => `${count((r) => r.status === p && r.truth === t)} (${num(sum(J.filter((r) => r.status === p && r.truth === t)))})`).join(' | ')} |`).join('\n');
const catw = (c) => num(sum(J.filter((r) => r.cat === c)));
const cell = P.cells.filter((c) => c.n).map((c) => `| ${c.cell.replace('|', ' / ')} | ${num(c.N)} | ${c.n} |`).join('\n');
const dropped = Object.entries(cov).map(([p, c]) => `| ${p} | ${c.companies} | ${num(c.listed)} | ${num(c.returned)} | ${num(c.listed - c.returned)} |`).join('\n');

fs.writeFileSync(`${OUT}/INDIA-ELIGIBILITY-AUDIT.md`, `# India eligibility audit (20 December 2026)

Baseline: branch \`fix/india-filter\`, commit \`f26629f\`. Nothing was changed, merged, deleted or scraped. Workday is excluded.

## Summary

- **No wrong job was found in the public list.** 150 of 150 sampled eligible jobs were confirmed. With zero errors in 150, the true error rate could still be up to about 2%.
- **A few eligible jobs are missed:** estimated recall ${pct(point.recall)} (95% interval ${ci('recall')}), *among jobs that were collected*.
- **"Unclear" is mostly not unclear.** Only ${count((r) => r.status === 'unclear' && r.truth === 'unclear')} of ${count((r) => r.status === 'unclear')} sampled unclear jobs lacked evidence. ${count((r) => r.status === 'unclear' && r.truth === 'ineligible')} were clearly ineligible (mostly foreign towns the rules do not know) and ${count((r) => r.status === 'unclear' && r.truth === 'eligible')} were eligible.
- **The largest blind spot is outside this dataset.** SmartRecruiters and Oracle listed ${num(cov.smartrecruiters.listed + cov.oracle.listed)} jobs and only ${num(cov.smartrecruiters.returned + cov.oracle.returned)} were kept for reading. The other ${num(cov.smartrecruiters.listed + cov.oracle.listed - cov.smartrecruiters.returned - cov.oracle.returned)} have never been checked.

## How much to trust this

This is **not a human-verified accuracy figure**.

- The reviewer was Claude, the same AI that wrote the classification rules. The classifier's status and reason were hidden during labelling and labels were frozen before comparison, but the reviewer knows the rules. Shared blind spots would not show up.
- The reviewer read title, locations, countries, workplace type and **filtered excerpts** of each description (sentences about place, visa, authorization and remote work, capped in length), not whole postings. A full-text phrase search afterwards found no contradiction in the labels.
- One label (#418) was corrected after comparison because it was a typing slip.
- ${count((r) => r.human)} jobs are marked as needing human review.

## Sampling

- Frame: ${num(R.length)} jobs minus the 30 used to develop the rules. Seed **71422**.
- Strata: "complex" (statements disagree, or the decision came from posting text) is separated first; the rest is split by classifier status. Targets 150 / 150 / 150 / 50.
- Inside each stratum, jobs are split by provider with square-root allocation (at least 2), then drawn at random without replacement. No company cap.
- Each job's weight is (jobs in its cell) / (jobs sampled from its cell). Intervals are 2,000 stratified bootstrap resamples.
- Coverage: 500 jobs, ${new Set(J.map((r) => r.company)).size} companies, ${new Set(J.map((r) => r.provider)).size} providers. Employment type: ${dist((r) => r.employmentType || 'not stated')}. Workplace type: ${dist((r) => r.workplaceType || 'not stated')}.

| Cell | Jobs | Sampled |
|---|---|---|
${cell}

## Labelling rules (fixed before review)

- **Eligible:** a job at a place in India, or the posting or location explicitly allows India, APAC or anywhere.
- **Ineligible:** an explicit restriction excludes India: foreign on-site or hybrid, a remote job tied to a foreign place, or required foreign residence or work authorization.
- **Unclear:** nothing says either way, statements disagree, only a time zone, pay, benefit or hiring-system country suggests a place, or a foreign job offers visa or relocation help without saying who may apply.

## Results

Rows are the classifier, columns the reviewer. Numbers are sampled jobs, with the dataset estimate in brackets.

| Classifier \\ Reviewer | Eligible | Ineligible | Unclear |
|---|---|---|---|
${conf}

| Metric (positive = eligible) | Estimate | 95% interval |
|---|---|---|
| Precision | ${pct(point.precision)} | see rule-of-three note above |
| Recall | ${pct(point.recall)} | ${ci('recall')} |
| F1 | ${pct(point.f1)} | ${ci('f1')} |
| False-positive rate | ${pct(point.fpr)} | 0 errors observed |
| False-negative rate | ${pct(point.fnr)} | ${ci('fnr')} |
| Ineligible precision | ${pct(point.ineligiblePrecision)} | ${ci('ineligiblePrecision')} |
| Ineligible recall | ${pct(point.ineligibleRecall)} | ${ci('ineligibleRecall')} |
| Unclear precision | ${pct(point.unclearPrecision)} | ${ci('unclearPrecision')} |
| Unclear recall | ${pct(point.unclearRecall)} | ${ci('unclearRecall')} |
| Three-way agreement | ${pct(point.agreement)} | ${ci('agreement')} |

**Classification coverage** (share given a definite answer): ${pct((R.length - R.filter((r) => r.status === 'unclear').length) / R.length)}.

**One policy choice moves the ineligible figure.** ${policy.length} sampled "ineligible" jobs offer visa sponsorship or relocation and were labelled unclear (about ${num(sum(policy))} jobs). If the decision is that such offers do not make a job open to India, ineligible precision becomes ${pct(altIneligiblePrecision)}.

## Error analysis

**False positives:** none found.

**False negatives:** ${FN.length} sampled jobs, about ${num(sum(FN))} in the dataset (\`false-negative-jobs.csv\`).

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

**All ${num(R.filter((r) => r.status === 'unclear').length)} unclear jobs by cause:** ${Object.entries(causes).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${num(v)}`).join('; ')}.

**Conflicting geography:** employers list a country and also "Worldwide - Remote" (Agency, Welo Global), or say "100% Remote, Worldwide" in the title and tag single countries (Tether). Welo's text often has a "Based in: <countries>" line (76 unclear) that the rules do not read.

**Provider-specific parsing**

- Greenhouse: the location field can be a work style rather than a place; agency boards add the head-office address as a second location.
- Personio: codes such as "IN_Bangalore" and "DE_Walldorf"; ${num(P.missing.personio[1])} of ${num(P.missing.personio[0])} jobs have no description.
- Lever: generic "Remote, Worldwide" tags sit beside country-specific text.
- Keka: many Indian jobs have no location field.

**Missing descriptions:** Oracle ${num(P.missing.oracle[1])} of ${num(P.missing.oracle[0])}, personio ${P.missing.personio[1]} of ${P.missing.personio[0]}, breezyhr ${P.missing.breezyhr[1]} of ${P.missing.breezyhr[0]}, smartrecruiters ${P.missing.smartrecruiters[1]}, keka ${P.missing.keka[1]}, lever ${P.missing.lever[1]}. For these, eligibility rests on location alone.

**Prematurely dropped jobs**

| Provider | Companies | Listed | Kept | Never read |
|---|---|---|---|---|
${dropped}

These were skipped under main's rule from title and location only. No false-negative rate can be given for them. Recall above does **not** include them. Oracle also had ${cov.oracle.truncated} companies with truncated lists.

## Should there be more categories?

Estimates from the sample (rough: small numbers with large weights). Not approved requirements.

| Proposed category | Sampled | Estimated jobs | Worth separating? |
|---|---|---|---|
| India-based | ${count((r) => r.cat === 'IN')} | ${catw('IN')} | Yes. It is nearly all of the public list |
| Remote, explicitly open to India | ${count((r) => r.cat === 'RI')} | ${catw('RI')} | Yes, as a label users can filter |
| Worldwide remote | ${count((r) => r.cat === 'WW')} | ${catw('WW')} | Yes, but settle the conflicting-tag rule first |
| International with relocation | ${count((r) => r.cat === 'RL')} | ${catw('RL')} | Store as a flag, not a status |
| International with visa sponsorship | ${count((r) => r.cat === 'VS')} | ${catw('VS')} | Store as a flag, not a status |
| Geographically restricted | ${count((r) => r.cat === 'GR')} | ${catw('GR')} | Already "ineligible" |
| Unverified remote | ${count((r) => r.cat === 'UR')} | ${catw('UR')} | Yes, as the admin review queue |

A phrase search finds 1,329 non-public jobs mentioning visa sponsorship or relocation help, from 8 companies. These are mentions, not verified offers to candidates in India.

## Architectural recommendations (for review)

1. **Keep three statuses, and add separate facts beside them:** work country, remote scope, visa sponsorship, relocation help, evidence. A single seven-value category would mix different questions.
2. **Turn location text into places first, then decide.** Use a free place list such as GeoNames, and every location the provider gives (including office lists), in place of growing word patterns.
3. **Store reviewer decisions separately** from the classifier's result, so re-running the rules never overwrites a human decision.
4. **Keep a fixed human-labelled test set** and report precision and recall on it for every rule change.
5. **Stop dropping jobs before they are recorded.** Keep at least title, location and status for skipped jobs.

Proposed changes, in order, are in \`recommended-classification-improvements.md\`.

## Limitations

- AI review, not human review; see above.
- Saved data of 19 December, not live. Closed or changed jobs are not reflected.
- Per-provider figures rest on small samples and should not be compared closely.
- Rare groups (worldwide remote, visa, relocation) have wide uncertainty.
- Employer intent can differ from posting text. Legal work eligibility was not assessed.
`);

fs.writeFileSync(`${OUT}/recommended-classification-improvements.md`, `# Recommended classification improvements

Proposals only. Nothing has been changed. Counts are exact matches in the 46,128 saved jobs; the effect of a fix must be re-measured after implementing it.

## A. Clear fixes

| # | Change | Affects | Expected direction | Risk |
|---|---|---|---|---|
| 1 | Recognise "World Wide" and "World-Wide" | 198 | unclear to eligible | Low |
| 2 | Read "IN_<city>" (and "DE_<city>") location codes | 11 India, plus German codes | unclear to eligible / ineligible | Low |
| 3 | Use a place list for towns and cities, including UK towns | about 1,700 Pulse plus others | unclear to ineligible | Medium: names shared with Indian places must be checked |
| 4 | When the location is only Hybrid / In-Office / Distributed, use the provider's office list | 517 | unclear to ineligible or eligible | Low |
| 5 | When there is no location field, read an explicit "Location:" line | 54 India matches | unclear to eligible | Medium: needs tests against company head-office lines |
| 6 | Read "Based in: <countries>" lines | 76 | unclear to ineligible or eligible | Medium |

## B. Decisions needed from you

1. **Visa sponsorship or relocation offered, US or other foreign office.** Ineligible (today) or unclear? The reviewer used unclear.
2. **A country plus "Worldwide - Remote"** (Agency). Unclear (today) or eligible?
3. **A remote job tagged with one foreign country and no other statement.** Ineligible (today and in this review) or unclear? This decides many labels.
4. **Open to candidates worldwide with relocation, on-site abroad** (Agoda). Eligible today.
5. **US work-authorization boilerplate on a job located in India** (Vertiv). Eligible today.

## C. Before trusting the numbers

1. A person labels the jobs marked \`needs_human_review\`, plus a random 50 of the rest, without seeing either existing label. This measures how far the AI review can be trusted.
2. With your approval, fetch details for a random sample (for example 300) of the never-read SmartRecruiters and Oracle jobs, to estimate how many eligible jobs are being dropped. This needs live requests.
3. Re-run this audit's sample after any rule change, and draw a fresh sample too, so rules are not tuned to these 500.

## Suggested order

B (decisions), then A1, A2 and A4, then C2, then A3 with the place list, then A5 and A6.
`);
console.log('FN', FN.length, 'unclear rows', unclear.length, 'policy', policy.length, pct(altIneligiblePrecision)); console.log(causes);
