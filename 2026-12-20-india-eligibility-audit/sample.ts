// Stratified sample for the independent audit. Cells are stratum x provider; simple random sampling inside each cell.
import { readFileSync, writeFileSync } from 'node:fs';
import he from 'he';
import { companies } from '../fields/read.js';
import { addStructuredFields } from '../../packages/ats/src/normalize/structured.js';

const SEED = 71422;
let s = SEED;
const rand = () => ((s = (s * 48271) % 2147483647) / 2147483647);
const rows: any[] = JSON.parse(readFileSync('scratch/fields/decide3.json', 'utf8'));
const used = new Set(JSON.parse(readFileSync('scratch/fields/sample30.json', 'utf8')).map((r: any) => `${r.company}|${r.id}`));
const stratum = (r: any) => (r.reason.includes('disagree') || r.evidence.includes('posting:') ? 'complex' : r.status);
const WANT: Record<string, number> = { eligible: 150, ineligible: 150, unclear: 150, complex: 50 };

const frame = rows.filter((r) => !used.has(`${r.company}|${r.id}`));
const cells = new Map<string, any[]>();
for (const r of frame) { const k = `${stratum(r)}|${r.provider}`; (cells.get(k) ?? cells.set(k, []).get(k)!).push(r); }

// Square-root allocation so small providers are represented; at least 2 per cell where possible.
const take = new Map<string, number>();
for (const [h, n] of Object.entries(WANT)) {
  const ks = [...cells.keys()].filter((k) => k.startsWith(h + '|')).sort();
  for (const k of ks) take.set(k, Math.min(2, cells.get(k)!.length));
  let left = n - ks.reduce((a, k) => a + take.get(k)!, 0);
  while (left > 0) {
    const open = ks.filter((k) => take.get(k)! < cells.get(k)!.length);
    if (!open.length) break;
    const best = open.sort((a, b) => Math.sqrt(cells.get(b)!.length) / (take.get(b)! + 0.5) - Math.sqrt(cells.get(a)!.length) / (take.get(a)! + 0.5))[0];
    take.set(best, take.get(best)! + 1);
    left--;
  }
}
const picked: any[] = [];
for (const k of [...cells.keys()].sort()) {
  const pool = [...cells.get(k)!].sort((a, b) => a.key.localeCompare(b.key));
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  for (const r of pool.slice(0, take.get(k))) picked.push({ ...r, stratum: k.split('|')[0], cell: k, cellSize: pool.length, cellSample: take.get(k) });
}
for (let i = picked.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [picked[i], picked[j]] = [picked[j], picked[i]]; }
picked.forEach((r, i) => (r.n = i + 1));

const want = new Map(picked.map((r) => [r.key, r]));
const missing: Record<string, number[]> = {};
const coverage: any[] = [];
for await (const c of companies()) {
  if (c.provider === 'workday') continue;
  if (c.coverage) coverage.push({ provider: c.provider, company: c.name, coverage: c.coverage, returned: c.jobs.length });
  for (const j of c.jobs) {
    const m = (missing[c.provider] ??= [0, 0]); m[0]++; if (!j.description?.replace(/<[^>]+>/g, '').trim()) m[1]++;
    const r = want.get(`${c.id}|${j.externalId}`);
    if (!r) continue;
    const x: any = addStructuredFields(c.provider, j as any);
    Object.assign(r, { applyUrl: j.applyUrl, description: j.description ?? '', locations: x.locations ?? [], workplaceType: x.workplaceType ?? '', employmentType: x.employmentType ?? '' });
  }
}
writeFileSync('scratch/eval/sample.json', JSON.stringify(picked));
writeFileSync('scratch/eval/population.json', JSON.stringify({ seed: SEED, cells: [...cells].map(([k, v]) => ({ cell: k, N: v.length, n: take.get(k) })), missing, coverage }));

// Blind review packets: no classifier status, reason or evidence.
const KEY = /(visa|sponsor|authori[sz]|right to work|citizen|relocat|anywhere|worldwide|regardless of|\bIndia\b|APAC|\bAsia\b|remote|hybrid|on-?site|based (?:in|out)|must (?:be|live|reside)|resid|located)/i;
const WEAK = /(location|office|global|countr|time ?zones?|overlap|travel|we hire|hiring)/i;
const text = (h: string) => he.decode(h.replace(/<\/(p|li|h\d|div)>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ')).replace(/[ \t ]+/g, ' ');
const block = (r: any) => {
  const parts = text(r.description).split(/\n+|(?<=[.!?])\s+/).map((p) => p.trim()).filter(Boolean);
  const cap = /remote/i.test(`${r.location} ${r.title} ${r.workplaceType}`) ? 800 : 420;
  let size = 0; const keep = new Set<number>();
  for (const re of [KEY, WEAK]) parts.forEach((p, i) => { if (!keep.has(i) && re.test(p) && size < cap) { keep.add(i); size += Math.min(p.length, 240); } });
  const quotes = [...keep].sort((a, b) => a - b).map((i) => parts[i].slice(0, 240)).join(' / ');
  return `#${r.n} ${r.company} | ${r.title}\n L: ${r.location ?? '-'}${r.locations.length > 1 ? ` || also: ${r.locations.join('; ').slice(0, 200)}` : ''} | C: ${r.countries || '-'} | ${r.workplaceType || '-'} ${r.employmentType || ''}\n D: ${!parts.length ? '(no description)' : quotes || '(nothing about place, visa or remote work)'}`;
};
for (let i = 0; i < picked.length; i += 50) writeFileSync(`scratch/eval/pack${String(i / 50 + 1).padStart(2, '0')}.txt`, picked.slice(i, i + 50).map(block).join('\n') + '\n');
console.log(picked.length, 'sampled; strata', Object.fromEntries(Object.keys(WANT).map((h) => [h, [frame.filter((r) => stratum(r) === h).length, picked.filter((r) => r.stratum === h).length]])));
console.log('providers', picked.reduce((o: any, r) => ((o[r.provider] = (o[r.provider] ?? 0) + 1), o), {}), 'companies', new Set(picked.map((r) => r.company)).size);
console.log('missing description [jobs, missing]', JSON.stringify(missing));
console.log('coverage records', coverage.length, JSON.stringify(coverage.slice(0, 3)));
