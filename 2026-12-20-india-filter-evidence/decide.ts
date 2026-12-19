// Prints the India decision for every saved job, using whatever code is checked out.
import { writeFileSync } from 'node:fs';
import { companies } from './read.js';
import { isListableJob } from '../../packages/ats/src/discovery/listable.js';
import { addStructuredFields } from '../../packages/ats/src/normalize/structured.js';
const out: Record<string, number> = {};
const info: Record<string, any> = {};
for await (const c of companies()) {
  if (c.provider === 'workday') continue;
  for (const j of c.jobs) {
    // Recompute the structured fields from the raw payload, as a fresh fetch would.
    const { countries, locations, ...base } = j;
    const job = addStructuredFields(c.provider, base as any);
    const key = `${c.id}|${j.externalId}`;
    out[key] = isListableJob(job as any) ? 1 : 0;
    info[key] = [c.provider, c.name, j.title, j.location, ((job as any).countries ?? []).join(';')];
  }
}
writeFileSync(process.argv[2], JSON.stringify({ out, info }));
console.log(Object.values(out).filter(Boolean).length, 'of', Object.keys(out).length);
