// Seeded random sample of 30 from the two doubtful groups, with full text and source location fields.
import { readFileSync, writeFileSync } from 'node:fs';
import he from 'he';
import { companies } from './read.js';
const R = JSON.parse(readFileSync('scratch/fields/remote356.json', 'utf8')).filter((r: any) =>
  (r.verdict.startsWith('likely limited') || r.verdict === 'does not say') && !(r.company === 'permitflow' && /International/.test(r.title)));
const pool = R.sort((a: any, b: any) => `${a.company}|${a.id}`.localeCompare(`${b.company}|${b.id}`));
let seed = 20261220;
const rand = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
const pick = pool.slice(0, 30);
const want = new Map<string, any>(pick.map((r: any) => [`${r.company}|${r.id}`, r]));
for await (const c of companies()) for (const j of c.jobs) {
  const r = want.get(`${c.name}|${j.externalId}`);
  if (!r) continue;
  const x = j.raw ?? {};
  Object.assign(r, { applyUrl: j.applyUrl, location: j.location, workplaceType: x.workplaceType ?? '', isRemote: x.isRemote ?? '',
    address: x.address?.postalAddress?.addressCountry ?? x.country ?? '',
    secondary: (x.secondaryLocations ?? []).map((s: any) => `${s.location} (${s.address?.postalAddress?.addressCountry ?? '?'})`).join('; '),
    pay: x.compensation?.compensationTierSummary ?? '',
    text: he.decode(j.description.replace(/<\/(p|li|h\d|div|ul)>|<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, ' ')).replace(/[ \t ]+/g, ' ') });
}
writeFileSync('scratch/fields/sample30.json', JSON.stringify(pick));
const seen = new Map<string, number>();
let out = '', part = 1;
pick.forEach((r: any, i: number) => {
  const paras = r.text.split('\n').map((p: string) => p.trim()).filter(Boolean);
  const body: string[] = [];
  let skipped = 0;
  for (const p of paras) {
    if (p.length > 60 && seen.has(p)) { skipped++; continue; }
    if (skipped) { body.push(`[${skipped} paragraphs repeated from an earlier job of this company]`); skipped = 0; }
    seen.set(p, i + 1); body.push(p);
  }
  if (skipped) body.push(`[${skipped} paragraphs repeated from an earlier job]`);
  const block = `\n=== #${i + 1} ${r.company} | ${r.title} | group=${r.verdict.slice(0, 14)} | loc="${r.location}" type=${r.workplaceType} countries=${r.countries} secondary=${r.secondary} pay=${r.pay} chars=${r.text.length}\n${body.join('\n')}\n`;
  if (out.length + block.length > 27000 && out) { writeFileSync(`scratch/fields/part${part++}.txt`, out); out = ''; }
  out += block;
});
writeFileSync(`scratch/fields/part${part}.txt`, out);
console.log('pool', pool.length, 'parts', part, pick.map((r: any, i: number) => `${i + 1}:${r.company}(${r.verdict[0]},${r.text.length})`).join(' '));
