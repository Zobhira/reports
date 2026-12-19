// Exact whole-dataset counts for the failure patterns seen in the sample.
import { readFileSync } from 'node:fs';
import he from 'he';
import { companies } from '../fields/read.js';
const rows: any[] = JSON.parse(readFileSync('scratch/fields/decide3.json', 'utf8'));
const by = new Map(rows.map((r) => [r.key, r]));
const c: Record<string, any> = {};
const hit = (name: string, r: any) => { const t = (c[name] ??= { eligible: 0, ineligible: 0, unclear: 0, companies: new Set<string>() }); t[r.status]++; t.companies.add(r.company); };
const CITY = /(Bangalore|Bengaluru|Mumbai|Delhi|Pune|Hyderabad|Chennai|Gurgaon|Gurugram|Noida|Kolkata|Ahmedabad|Indore|Jaipur|\bIndia\b)/i;
for await (const co of companies()) {
  if (co.provider === 'workday') continue;
  for (const j of co.jobs) {
    const r = by.get(`${co.id}|${j.externalId}`); if (!r) continue;
    const loc = j.location ?? '';
    const d = he.decode((j.description ?? '').replace(/<\/(p|li|div)>|<br\s*\/?>/gi, '. ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
    if (/world[ -]wide/i.test(loc) && !/worldwide/i.test(loc)) hit('location written "World Wide"', r);
    if (/\bIN_/.test(loc)) hit('location code IN_<city>', r);
    if (!loc && CITY.test(d.match(/location\s*[:\-–]\s*.{0,50}/i)?.[0] ?? '')) hit('no location field, description has "Location: <Indian place>"', r);
    if (/^(hybrid|in-office|distributed)$/i.test(loc)) hit('location is only Hybrid / In-Office / Distributed', r);
    if (co.name === 'Pulse' && r.status === 'unclear') hit('Pulse: UK town not recognised', r);
    if (/\bBased in\s*:/i.test(d)) hit('posting has a "Based in:" line', r);
    if (/we do sponsor (and take over sponsorship of employment )?visas|we offer relocation (support|assistance)|offer relocation assistance|relocation (package|provided)/i.test(d + ' ' + j.title) && r.status !== 'eligible') hit('mentions visa sponsorship or relocation help (phrase match)', r);
    if (!d.trim()) hit('no description', r);
    if (/general application|initiativbewerbung|don.?t see|open application|talent (pool|community)|not listed here|keep in touch/i.test(j.title ?? '') && r.status === 'eligible' && r.listed) hit('public listing that is an open application, not a job', r);
  }
}
for (const [k, v] of Object.entries(c)) console.log(k, '| eligible', v.eligible, 'ineligible', v.ineligible, 'unclear', v.unclear, '| companies', v.companies.size, [...v.companies].slice(0, 4).join(', '));
