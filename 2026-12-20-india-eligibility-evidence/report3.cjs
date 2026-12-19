const fs = require('fs');
const R = require('./decide3.json');
const out = process.argv[2];
const count = (a, f) => a.reduce((o, r) => ((o[f(r)] = (o[f(r)] || 0) + 1), o), {});
const table = {};
for (const r of R) {
  const t = (table[r.provider] ??= { inspected: 0, main: 0, prev: 0, listed: 0, eligible: 0, ineligible: 0, unclear: 0 });
  t.inspected++; t.main += r.main ? 1 : 0; t.prev += r.prev ? 1 : 0; t.listed += r.listed ? 1 : 0; t[r.status]++;
}
const total = {};
for (const t of Object.values(table)) for (const [k, v] of Object.entries(t)) total[k] = (total[k] || 0) + v;
const cols = ['inspected', 'main', 'prev', 'listed', 'eligible', 'ineligible', 'unclear'];
const rows = [...Object.entries(table).sort((a, b) => b[1].inspected - a[1].inspected), ['TOTAL', total]];
const csv = (rs) => rs.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""').replace(/\s+/g, ' ')}"`).join(',')).join('\n') + '\n';
fs.writeFileSync(out + '/counts-by-provider.csv', csv([['provider', ...cols], ...rows.map(([p, t]) => [p, ...cols.map((c) => t[c])])]));
// Every job whose public visibility changes, and every job left for review that is listed today.
const head = ['change', 'provider', 'company', 'source_job_id', 'title', 'location', 'source_countries', 'status', 'reason', 'evidence'];
const changes = R.filter((r) => !!r.main !== r.listed).map((r) => [r.listed ? 'added' : r.placeholder ? 'removed (placeholder)' : 'removed', r.provider, r.company, r.id, r.title, r.location, r.countries, r.status, r.reason, r.evidence.slice(0, 400)]);
fs.writeFileSync(out + '/public-changes.csv', csv([head, ...changes]));
for (const [p, t] of rows) console.log(p.padEnd(16), cols.map((c) => t[c]).join('\t'));
console.log('changes', count(changes, (r) => r[0] + ' ' + r[7]));
console.log('added by reason', count(R.filter((r) => !r.main && r.listed), (r) => r.reason));
console.log('removed vs prev', R.filter((r) => r.prev && !r.listed).length, 'added vs prev', R.filter((r) => !r.prev && r.listed).length);
console.log('classdojo', count(R.filter((r) => r.company === 'ClassDojo'), (r) => `${r.status} main=${!!r.main} prev=${!!r.prev} ${r.location}`));
const unclear = R.filter((r) => r.status === 'unclear');
console.log('unclear remote', unclear.filter((r) => /remote/i.test(r.location + ' ' + r.title)).length, 'unclear no location', unclear.filter((r) => !r.location).length);
