// Per-company metrics from a saved run, using the checked-out (merged main) code. Workday excluded.
import { writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import he from 'he';
import { companies } from '../fields/read.js';
import { addStructuredFields } from '../../packages/ats/src/normalize/structured.js';
import { classifyIndiaEligibility } from '../../packages/ats/src/discovery/eligibility.js';
import { isListableJob } from '../../packages/ats/src/discovery/listable.js';
import { classifyExperienceLevel } from '../../packages/ats/src/discovery/experienceLevel.js';
import { extractSkills } from '../../packages/ats/src/discovery/skillExtraction.js';

const [file, out] = process.argv.slice(2);
const sha = (s: string) => createHash('sha1').update(s).digest('base64').slice(0, 16);
const norm = (s: unknown) => String(s ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const plain = (s: string | null) => norm(he.decode(he.decode(s ?? '')).replace(/<[^>]+>/g, ' '));
const validUrl = (u: unknown) => { try { const x = new URL(String(u)); return x.protocol === 'https:' && x.hostname.includes('.'); } catch { return false; } };
const rows: any[] = [];
const jobKeys: any[] = [];
for await (const c of companies(file) as any) {
  if (c.provider === 'workday') continue;
  const reqs: any[] = c.reqs ?? [];
  const n = (f: (r: any) => boolean) => reqs.filter(f).length;
  const row: any = {
    id: c.id, company: c.name, provider: c.provider, ok: c.ok, error: c.error ?? '', listed: c.coverage?.listed ?? null,
    detailFailed: c.coverage?.detailFailed ?? 0, pagesFailed: c.coverage?.pagesFailed ?? 0, truncated: c.coverage?.truncated ? 1 : 0,
    requests: reqs.length, r429: n((r) => r.s === 429), r4xx: n((r) => r.s >= 400 && r.s < 500 && r.s !== 429), r5xx: n((r) => r.s >= 500),
    netErr: n((r) => r.s === 0), firstPassError: c.firstError ?? '', bytes: reqs.reduce((a, r) => a + r.bytes, 0), ms: c.ms, start: c.startedAtMs ?? null,
    jobs: c.jobs.length, eligible: 0, ineligible: 0, unclear: 0, public: 0, early: 0, uniqueIds: 0, dupContent: 0,
  };
  for (const k of ['desc', 'apply', 'location', 'skills', 'sourceSkills', 'expStated', 'expKnown']) { row[k] = 0; row['pub_' + k] = 0; }
  const ids = new Set<string>(); const contents = new Set<string>();
  for (const j of c.jobs) {
    const { countries, locations, indiaEligibility, ...base } = j;
    const job: any = addStructuredFields(c.provider, base);
    const status = classifyIndiaEligibility(job).status;
    const pub = isListableJob(job);
    const level = classifyExperienceLevel(job);
    const text = plain(job.description);
    row[status]++; if (pub) row.public++;
    if (pub && ['internship', 'fresher', 'junior', 'mid'].includes(level)) row.early++;
    // Posted within 7 days of the request for this company.
    const posted = Date.parse(job.postedAt ?? '');
    if (pub && Number.isFinite(posted)) { row.pubDated = (row.pubDated ?? 0) + 1; if (c.startedAtMs && c.startedAtMs - posted <= 7 * 86_400_000) row.recent7 = (row.recent7 ?? 0) + 1; }
    const has: Record<string, boolean> = {
      desc: text.length >= 300, apply: validUrl(job.applyUrl), location: Boolean(job.location || job.locations?.length),
      skills: extractSkills(job.description).length > 0, sourceSkills: Boolean(job.sourceSkills?.length),
      expStated: typeof job.minExperienceYears === 'number', expKnown: level !== 'unclear',
    };
    for (const [k, v] of Object.entries(has)) if (v) { row[k]++; if (pub) row['pub_' + k]++; }
    // Same title, place and text: a likely repeat. Without text the three cannot be compared.
    const content = text.length >= 300 ? sha(`${norm(job.title)}|${norm(job.location)}|${text}`) : null;
    const id = String(job.externalId);
    const repeatedId = ids.has(id); ids.add(id);
    if (content) { if (!repeatedId && contents.has(content)) row.dupContent++; contents.add(content); }
    jobKeys.push([c.provider, c.id, id, content, sha(`${norm(c.name)}|${norm(job.title)}|${norm(job.location)}`), validUrl(job.applyUrl) ? sha(String(job.applyUrl)) : null, status[0], pub ? 1 : 0]);
  }
  row.uniqueIds = ids.size;
  rows.push(row);
}
writeFileSync(out, JSON.stringify({ rows, jobKeys }));
console.log(file, rows.length, 'companies', jobKeys.length, 'jobs');
