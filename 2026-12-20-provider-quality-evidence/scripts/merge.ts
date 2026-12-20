// Fresh run = first pass, with timed-out companies taken from their retry.
// Requests and time from both attempts are kept.
import { createWriteStream } from 'node:fs';
import { companies } from '../fields/read.js';
const retry = new Map<number, any>();
for await (const c of companies('scratch/audit/data/run11.jsonl') as any) retry.set(c.id, c);
for await (const c of companies('scratch/audit/data/run12.jsonl') as any) { const p = retry.get(c.id); retry.set(c.id, { ...c, reqs: [...(p?.reqs ?? []), ...c.reqs], ms: (p?.ms ?? 0) + c.ms }); }
const out = createWriteStream('scratch/audit/data/run10-merged.jsonl');
const still: string[] = [];
let recovered = 0;
for await (const c of companies('scratch/audit/data/run10.jsonl') as any) {
  const r = retry.get(c.id);
  const rec = r ? { ...r, reqs: [...c.reqs, ...r.reqs], ms: c.ms + r.ms, startedAtMs: c.startedAtMs, firstError: c.error } : c;
  if (r?.ok) recovered++; else if (r) still.push(`${r.provider} ${r.name}: ${r.error}`);
  if (!out.write(JSON.stringify(rec) + '\n')) await new Promise((res) => out.once('drain', res));
}
out.end();
console.log('retried', retry.size, 'recovered', recovered, 'still failing', still);
