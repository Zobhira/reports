// Read-only collector for the provider audit: merged main code, Workday excluded.
// Reads the company registry and the public job boards. Writes only the output file.
import { createWriteStream, writeFileSync } from 'node:fs';
import { prisma } from '@zobhira/database';
import { PROVIDERS } from '../../packages/ats/src/providers/index.js';
import { notRuledOut } from '../../packages/ats/src/discovery/listable.js';

const out = createWriteStream(process.argv[2] ?? 'scratch/audit/data/run10.jsonl');
const ONLY = process.argv[3] ? new Set(process.argv[3].split(',').map(Number)) : null;
let companies = await prisma.companyRegistry.findMany({ where: { isActive: true, atsProvider: { not: 'workday' } }, orderBy: { id: 'asc' } });
if (ONLY) companies = companies.filter((c) => ONLY.has(Number(c.id)));
const queue = [...companies];
const active: Record<string, number> = {};
let running = 0, done = 0, peakRss = 0, wdRateLimited = 0, wdStopped = false;
const started = Date.now();
const mem = setInterval(() => (peakRss = Math.max(peakRss, process.memoryUsage().rss)), 500);

async function one(c: (typeof companies)[number]) {
  const reqs: { s: number; ms: number; bytes: number; err?: string }[] = [];
  const fetchFn = async (url: string, init?: RequestInit) => {
    const t = Date.now();
    try {
      const res = await fetch(url, init);
      const body = await res.clone().arrayBuffer().catch(() => new ArrayBuffer(0));
      reqs.push({ s: res.status, ms: Date.now() - t, bytes: body.byteLength });
      return res;
    } catch (e) {
      reqs.push({ s: 0, ms: Date.now() - t, bytes: 0, err: (e as Error).name });
      throw e;
    }
  };
  const rec: any = { id: Number(c.id), name: c.name, provider: c.atsProvider, token: c.atsToken, ok: false, attempted: true, reqs, jobs: [] };
  const t0 = Date.now();
  rec.startedAtMs = t0;
  if (c.atsProvider === 'workday' && wdStopped) {
    rec.attempted = false;
    rec.error = 'not attempted: stopped after repeated Workday rate limits';
  } else {
    try {
      const p = PROVIDERS[c.atsProvider];
      if (!p) throw new Error('no connector');
      let timer: NodeJS.Timeout;
      const r = await Promise.race([
        p.fetchJobs(c.atsToken, { fetchFn: fetchFn as any, shouldFetchDetail: notRuledOut }),
        new Promise<never>((_, rej) => (timer = setTimeout(() => rej(new Error('company timeout 600s')), 600_000))),
      ]);
      clearTimeout(timer!);
      rec.ok = true;
      rec.jobs = r.jobs;
      rec.coverage = (r as any).coverage ?? null;
    } catch (e) {
      rec.error = (e as Error).message;
    }
    if (c.atsProvider === 'workday') {
      wdRateLimited = !rec.ok && reqs.some((x) => x.s === 429) ? wdRateLimited + 1 : 0;
      // no stop rule: every Workday company is tried once
    }
  }
  rec.ms = Date.now() - t0;
  out.write(JSON.stringify(rec) + '\n');
}

await new Promise<void>((resolve) => {
  const pump = () => {
    while (running < 8) {
      const i = queue.findIndex((c) => (active[c.atsProvider] ?? 0) < 2);
      if (i === -1) break;
      const [c] = queue.splice(i, 1);
      active[c.atsProvider] = (active[c.atsProvider] ?? 0) + 1;
      running++;
      one(c).finally(() => {
        active[c.atsProvider]--; running--; done++;
        if (done % 50 === 0 || done === companies.length) console.log(`${done}/${companies.length} ${Math.round((Date.now() - started) / 1000)}s`);
        if (!queue.length && !running) resolve(); else pump();
      });
    }
  };
  pump();
});
clearInterval(mem);
out.end();
writeFileSync((process.argv[2] ?? 'scratch/audit/data/run10.jsonl') + '.meta.json', JSON.stringify({ startedAt: new Date(started).toISOString(), durationSec: Math.round((Date.now() - started) / 1000), peakRssMB: Math.round(peakRss / 1048576), companies: companies.length }));
await prisma.$disconnect();
process.exit(0);
