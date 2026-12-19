import { writeFileSync } from 'node:fs';
import { companies } from './read.js';
const P: Record<string, { jobs: number; companies: number; ok: number; keys: Record<string, { n: number; ex: string[] }> }> = {};
const filled = (v: unknown) => !(v === null || v === undefined || v === '' || (Array.isArray(v) && !v.length) || (typeof v === 'object' && !Object.keys(v as object).length));
function walk(v: any, path: string, out: Map<string, string>, depth: number) {
  if (!filled(v)) return;
  if (Array.isArray(v)) { if (depth < 5) for (const x of v.slice(0, 30)) walk(x, path + '[]', out, depth + 1); if (typeof v[0] !== 'object') out.set(path, String(v.slice(0, 3)).slice(0, 80)); return; }
  if (typeof v === 'object') { if (depth < 5) for (const [k, x] of Object.entries(v)) walk(x, path ? `${path}.${k}` : k, out, depth + 1); return; }
  if (path) out.set(path, String(v).replace(/\s+/g, ' ').slice(0, 80));
}
for await (const c of companies()) {
  if (c.provider === 'workday') continue;
  const p = (P[c.provider] ??= { jobs: 0, companies: 0, ok: 0, keys: {} });
  p.companies++; if (c.ok) p.ok++;
  for (const j of c.jobs) {
    p.jobs++;
    const out = new Map<string, string>();
    walk(j.raw, '', out, 0);
    for (const [k, ex] of out) {
      const e = (p.keys[k] ??= { n: 0, ex: [] });
      e.n++; if (e.ex.length < 3 && !e.ex.includes(ex)) e.ex.push(ex);
    }
  }
}
writeFileSync('scratch/fields/census.json', JSON.stringify(P, null, 1));
for (const [n, p] of Object.entries(P).sort()) {
  console.log(`\n## ${n} companies ${p.ok}/${p.companies} jobs ${p.jobs}`);
  console.log(Object.entries(p.keys).map(([k, e]) => `${k}=${Math.round((100 * e.n) / p.jobs)}`).join(' ; '));
}
