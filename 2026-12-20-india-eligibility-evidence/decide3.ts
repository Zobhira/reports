// Three-way India status for every saved non-Workday job, using the checked-out code.
import { writeFileSync, readFileSync } from 'node:fs';
import { companies } from './read.js';
import { classifyIndiaEligibility } from '../../packages/ats/src/discovery/eligibility.js';
import { isListableJob } from '../../packages/ats/src/discovery/listable.js';
import { isPlaceholderPosting } from '../../packages/ats/src/discovery/placeholderPosting.js';
import { addStructuredFields } from '../../packages/ats/src/normalize/structured.js';
const main = JSON.parse(readFileSync('scratch/fields/before.json', 'utf8')).out;
const prev = JSON.parse(readFileSync('scratch/fields/after2.json', 'utf8')).out;
const rows: any[] = [];
for await (const c of companies()) {
  if (c.provider === 'workday') continue;
  for (const j of c.jobs) {
    const { countries, locations, ...base } = j;
    const job: any = addStructuredFields(c.provider, base as any);
    const key = `${c.id}|${j.externalId}`;
    const e = classifyIndiaEligibility(job);
    rows.push({ key, provider: c.provider, company: c.name, id: j.externalId, title: j.title, location: j.location, countries: (job.countries ?? []).join(';'),
      status: e.status, reason: e.reason, evidence: e.evidence.join(' || '), placeholder: isPlaceholderPosting(j.title), listed: isListableJob(job), main: main[key], prev: prev[key] });
  }
}
writeFileSync('scratch/fields/decide3.json', JSON.stringify(rows));
