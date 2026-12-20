const fs = require('fs');
const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
const H = require('./historical.json'), F = require('./fresh.json');
const csv = (name, head, rows) => fs.writeFileSync(`${out}/${name}`, [head, ...rows].map((r) => r.map((v) => `"${String(v ?? '').replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '[email removed]').replace(/\s+/g, ' ').replace(/"/g, '""')}"`).join(',')).join('\n') + '\n');
const sum = (a, k) => a.reduce((s, r) => s + (r[k] || 0), 0);
const pct = (a, b) => (b ? Math.round((1000 * a) / b) / 10 : null);
const div = (a, b, d = 2) => (b ? Math.round((a / b) * 10 ** d) / 10 ** d : null);
const q = (a, p) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0; };
const empty = (r) => r.ok && r.jobs === 0 && !r.listed;
const nothingRead = (r) => r.ok && r.jobs === 0 && r.listed > 0;

function duplicates(run) {
  const by = {};
  const count = (keyOf) => { const m = new Map(); for (const k of run.jobKeys) { const key = keyOf(k); if (key === null) continue; (m.get(key) ?? m.set(key, []).get(key)).push(k); } return [...m.values()].filter((v) => v.length > 1); };
  const groups = {
    same_id_in_company: count((k) => `${k[1]}|${k[2]}`),
    same_title_location_text_in_company: count((k) => (k[3] ? `${k[1]}|${k[3]}` : null)),
    same_text_across_companies: count((k) => k[3]).filter((v) => new Set(v.map((k) => k[1])).size > 1),
    same_apply_url: count((k) => k[5]),
  };
  for (const [kind, gs] of Object.entries(groups)) for (const g of gs) {
    const seen = new Set();
    g.forEach((k, i) => {
      const p = (by[k[0]] ??= {}); const x = (p[kind] ??= { extra: 0, extraPublic: 0 });
      if (i > 0) { x.extra++; if (k[7]) x.extraPublic++; }
    });
  }
  return { by, groups };
}

const summaries = {};
for (const [name, run] of [['fresh', F], ['historical', H]]) {
  const d = duplicates(run);
  const providers = [...new Set(run.rows.map((r) => r.provider))];
  const table = {};
  for (const p of [...providers, 'TOTAL']) {
    const rs = run.rows.filter((r) => p === 'TOTAL' || r.provider === p);
    const all = (k) => sum(rs, k);
    const dup = (kind, field) => (p === 'TOTAL' ? Object.values(d.by).reduce((s, x) => s + (x[kind]?.[field] || 0), 0) : d.by[p]?.[kind]?.[field] || 0);
    const jobs = all('jobs'), pub = all('public'), reqs = all('requests'), ms = rs.map((r) => r.ms);
    const starts = rs.filter((r) => r.start);
    table[p] = {
      companies_attempted: rs.length, companies_successful: rs.filter((r) => r.ok).length, companies_failed: rs.filter((r) => !r.ok).length,
      companies_empty: rs.filter(empty).length, companies_listed_but_none_read: rs.filter(nothingRead).length,
      companies_incomplete: rs.filter((r) => r.ok && (r.detailFailed || r.pagesFailed || r.truncated)).length,
      companies_with_public_jobs: rs.filter((r) => r.public > 0).length,
      listed_by_provider: rs.some((r) => r.listed !== null) ? all('listed') : null,
      jobs_fetched: jobs, eligible: all('eligible'), ineligible: all('ineligible'), unclear: all('unclear'), public: pub, early_career_public: all('early'),
      unique_ids: all('uniqueIds'), repeat_id: jobs - all('uniqueIds'),
      potential_dup_same_text: dup('same_title_location_text_in_company', 'extra'), potential_dup_same_text_public: dup('same_title_location_text_in_company', 'extraPublic'),
      dup_apply_url: dup('same_apply_url', 'extra'),
      ...Object.fromEntries([['desc', 'complete_description'], ['apply', 'valid_apply_url'], ['location', 'location'], ['skills', 'skills_extracted'], ['sourceSkills', 'skills_from_source'], ['expStated', 'experience_stated_by_source'], ['expKnown', 'experience_level_known']].flatMap(([k, label]) => [[`${label}_pct_all`, pct(all(k), jobs)], [`${label}_pct_public`, pct(all('pub_' + k), pub)]])),
      requests: reqs, http_429: all('r429'), http_4xx_other: all('r4xx'), http_5xx: all('r5xx'), network_errors: all('netErr'), detail_failed: all('detailFailed'),
      megabytes: div(all('bytes'), 1048576, 1), company_seconds: Math.round(all('ms') / 1000), median_company_sec: div(q(ms, 0.5), 1000), p95_company_sec: div(q(ms, 0.95), 1000),
      wall_span_sec: starts.length ? Math.round((Math.max(...starts.map((r) => r.start + r.ms)) - Math.min(...starts.map((r) => r.start))) / 1000) : null,
      public_per_company: div(pub, rs.length, 1), public_per_request: div(pub, reqs), early_career_per_request: div(all('early'), reqs),
      public_with_posted_date_pct: pct(all('pubDated'), pub), public_posted_last_7_days: name === 'fresh' ? all('recent7') : null,
    };
  }
  summaries[name] = table;
  if (name === 'fresh') {
    const mixed = d.groups.same_text_across_companies;
    const names = new Map(run.rows.map((r) => [r.id, `${r.company} (${r.provider})`]));
    const pairs = {};
    for (const g of mixed) { const key = [...new Set(g.map((k) => names.get(k[1])))].sort().join(' + '); pairs[key] = (pairs[key] || 0) + g.length - 1; }
    csv('cross-company-duplicates.csv', ['companies', 'extra_copies'], Object.entries(pairs).sort((a, b) => b[1] - a[1]));
    csv('duplicates-by-provider.csv', ['provider', 'kind', 'extra_copies', 'extra_copies_public'], Object.entries(d.by).flatMap(([p, x]) => Object.entries(x).map(([k, v]) => [p, k, v.extra, v.extraPublic])));
  }
}

// Change between the two runs: public jobs that appeared or disappeared.
const ids = (run) => new Map(run.jobKeys.map((k) => [`${k[1]}|${k[2]}`, k]));
const hi = ids(H), fi = ids(F);
const okBoth = new Set(F.rows.filter((r) => r.ok).map((r) => r.id).filter((id) => H.rows.some((r) => r.id === id && r.ok)));
const churn = {};
for (const [a, b, field] of [[fi, hi, 'new_public'], [hi, fi, 'gone_public']]) for (const [key, k] of a) {
  if (!okBoth.has(k[1]) || !k[7] || b.has(key)) continue;
  (churn[k[0]] ??= { new_public: 0, gone_public: 0 })[field]++;
}

const cols = Object.keys(summaries.fresh.TOTAL);
const order = Object.keys(summaries.fresh).sort((a, b) => (a === 'TOTAL') - (b === 'TOTAL') || summaries.fresh[b].public - summaries.fresh[a].public);
csv('provider-metrics-fresh.csv', ['provider', ...cols], order.map((p) => [p, ...cols.map((c) => summaries.fresh[p][c])]));
csv('provider-metrics-historical.csv', ['provider', ...cols], order.map((p) => [p, ...cols.map((c) => summaries.historical[p]?.[c])]));
const cc = Object.keys(F.rows[0]).filter((k) => !['start', 'error'].includes(k));
csv('company-metrics-fresh.csv', [...cc, 'public_per_request', 'error'], F.rows.map((r) => [...cc.map((k) => r[k]), div(r.public, r.requests), r.error.slice(0, 200)]));
csv('company-metrics-historical.csv', [...cc, 'public_per_request', 'error'], H.rows.map((r) => [...cc.map((k) => r[k]), div(r.public, r.requests), r.error.slice(0, 200)]));
csv('failures.csv', ['run', 'provider', 'company_id', 'company', 'ok', 'http_404_or_other_4xx', 'http_5xx', 'network_errors', 'detail_failed', 'error'],
  [['fresh', F], ['historical', H]].flatMap(([n, run]) => run.rows.filter((r) => !r.ok || r.r4xx || r.r5xx || r.netErr || r.detailFailed || r.truncated).map((r) => [n, r.provider, r.id, r.company, r.ok, r.r4xx, r.r5xx, r.netErr, r.detailFailed, r.error.slice(0, 200)])));
fs.writeFileSync(`${out}/summary.json`, JSON.stringify({ fresh: summaries.fresh, historical: summaries.historical, changeBetweenRuns: churn }, null, 1));
const show = ['companies_attempted', 'companies_successful', 'companies_failed', 'companies_empty', 'companies_listed_but_none_read', 'companies_incomplete', 'companies_with_public_jobs', 'jobs_fetched', 'eligible', 'ineligible', 'unclear', 'public', 'early_career_public', 'requests', 'http_429', 'http_4xx_other', 'http_5xx', 'network_errors', 'detail_failed', 'public_per_request', 'early_career_per_request', 'public_per_company', 'company_seconds', 'wall_span_sec', 'median_company_sec', 'p95_company_sec', 'megabytes', 'public_posted_last_7_days', 'public_with_posted_date_pct', 'potential_dup_same_text', 'potential_dup_same_text_public', 'repeat_id', 'dup_apply_url', 'complete_description_pct_public', 'valid_apply_url_pct_public', 'location_pct_public', 'skills_extracted_pct_public', 'skills_from_source_pct_public', 'experience_stated_by_source_pct_public', 'experience_level_known_pct_public', 'listed_by_provider'];
for (const m of show) console.log(m, order.map((p) => `${p.slice(0, 6)}=${summaries.fresh[p][m]}${['jobs_fetched', 'public', 'requests', 'eligible', 'unclear'].includes(m) ? `/${summaries.historical[p]?.[m]}` : ''}`).join(' '));
console.log('churn', JSON.stringify(churn));
