const fs = require('fs');
const B = require('./before.json'), A = require('./after.json');
const rows = ['change,provider,company,source_job_id,title,location,source_countries'];
const by = {};
const q = (v) => '"' + String(v ?? '').replace(/\s+/g, ' ').replace(/"/g, "'").slice(0, 120) + '"';
for (const [key, was] of Object.entries(B.out)) {
  const is = A.out[key];
  if (was === is) continue;
  const [provider, company, title, location, countries] = A.info[key];
  const change = is ? 'now listed' : 'now removed';
  (by[provider] ??= { 'now listed': 0, 'now removed': 0 })[change]++;
  rows.push([change, provider, q(company), q(key.split('|').slice(1).join('|')), q(title), q(location), q(countries)].join(','));
}
fs.writeFileSync(__dirname + '/india-filter-changes.csv', rows.join('\n') + '\n');
console.log(by);
const pick = (c, n) => rows.filter((r) => r.startsWith(c)).filter((r, i, a) => i % Math.max(1, Math.floor(a.length / n)) === 0).slice(0, n);
console.log([...pick('now listed', 8), ...pick('now removed', 25)].map((r) => r.replace(/,"[0-9a-f-]{8,}"/, '')).join('\n'));
