// Joins the frozen blind labels to the classifier's output; weighted by cellSize / cellSample.
const fs = require('fs');
const S = require('./sample.json');
const P = require('./population.json');
const labels = new Map(fs.readFileSync('labels.txt', 'utf8').trim().split('\n').map((l) => { const [n, t, cat, h, ...rest] = l.split(' '); return [+n, { truth: { E: 'eligible', I: 'ineligible', U: 'unclear' }[t], cat, human: h === 'h', note: h === 'h' ? rest.join(' ') : [h, ...rest].filter(Boolean).join(' ') }]; }));
const J = S.map((r) => ({ ...r, ...labels.get(r.n), w: r.cellSize / r.cellSample }));
if (J.some((r) => !r.truth)) throw new Error('missing label');
const sum = (a, f = () => 1) => a.reduce((s, r) => s + r.w * f(r), 0);
const K = ['eligible', 'ineligible', 'unclear'];
function metrics(a) {
  const m = {};
  const ratio = (num, den) => (sum(den) ? sum(den.filter(num)) / sum(den) : null);
  const predE = a.filter((r) => r.status === 'eligible'), trueE = a.filter((r) => r.truth === 'eligible');
  m.precision = ratio((r) => r.truth === 'eligible', predE);
  m.precisionDefinite = ratio((r) => r.truth === 'eligible', predE.filter((r) => r.truth !== 'unclear'));
  m.recall = ratio((r) => r.status === 'eligible', trueE);
  m.f1 = m.precision && m.recall ? (2 * m.precision * m.recall) / (m.precision + m.recall) : null;
  m.fpr = ratio((r) => r.status === 'eligible', a.filter((r) => r.truth !== 'eligible'));
  m.fnr = m.recall === null ? null : 1 - m.recall;
  m.ineligiblePrecision = ratio((r) => r.truth === 'ineligible', a.filter((r) => r.status === 'ineligible'));
  m.ineligibleRecall = ratio((r) => r.status === 'ineligible', a.filter((r) => r.truth === 'ineligible'));
  m.unclearPrecision = ratio((r) => r.truth === 'unclear', a.filter((r) => r.status === 'unclear'));
  m.unclearRecall = ratio((r) => r.status === 'unclear', a.filter((r) => r.truth === 'unclear'));
  m.agreement = ratio((r) => r.status === r.truth, a);
  return m;
}
// Stratified bootstrap: resample within each cell.
let s = 71422; const rand = () => ((s = (s * 48271) % 2147483647) / 2147483647);
const cells = Object.values(J.reduce((o, r) => ((o[r.cell] ??= []).push(r), o), {}));
const boot = [];
for (let b = 0; b < 2000; b++) boot.push(metrics(cells.flatMap((c) => (c.length === c[0].cellSize ? c : c.map(() => c[Math.floor(rand() * c.length)])))));
const point = metrics(J);
const pct = (v) => (v === null || v === undefined ? '-' : (100 * v).toFixed(1) + '%');
for (const k of Object.keys(point)) { const v = boot.map((x) => x[k]).filter((x) => x !== null).sort((a, b) => a - b); console.log(k.padEnd(20), pct(point[k]), `[${pct(v[Math.floor(v.length * 0.025)])}, ${pct(v[Math.floor(v.length * 0.975)])}]`); }
console.log('\nunweighted confusion (row = classifier, col = reviewer)', K.map((p) => p + ': ' + K.map((t) => J.filter((r) => r.status === p && r.truth === t).length).join('/')).join(' | '));
console.log('weighted confusion', K.map((p) => p + ': ' + K.map((t) => Math.round(sum(J.filter((r) => r.status === p && r.truth === t)))).join('/')).join(' | '));
console.log('reviewer totals weighted', K.map((t) => t + ' ' + Math.round(sum(J.filter((r) => r.truth === t)))).join(', '), '| needs human review', J.filter((r) => r.human).length);
console.log('by stratum', ['eligible', 'ineligible', 'unclear', 'complex'].map((h) => { const a = J.filter((r) => r.stratum === h); return `${h} ${a.filter((r) => r.status === r.truth).length}/${a.length}`; }).join(', '));
console.log('categories', J.reduce((o, r) => ((o[r.cat] = (o[r.cat] || 0) + 1), o), {}));
console.log('category weighted', J.reduce((o, r) => ((o[r.cat] = Math.round((o[r.cat] || 0) + r.w)), o), {}));
for (const p of K) for (const t of K) if (p !== t) { const a = J.filter((r) => r.status === p && r.truth === t); console.log(`\n== classifier ${p}, reviewer ${t}: ${a.length} (weighted ${Math.round(sum(a))})`); a.forEach((r) => console.log(` #${r.n} ${r.provider}/${r.company} | ${r.title.slice(0, 50)} | ${r.location} | w=${r.w.toFixed(0)} | ${r.reason.slice(0, 30)} | ${r.note}`)); }
console.log('\neligible but placeholder-like (classifier eligible, not listed):', J.filter((r) => r.status === 'eligible' && r.placeholder).length);
const cov = {};
for (const c of P.coverage) { const t = (cov[c.provider] ??= { companies: 0, listed: 0, read: 0, returned: 0, pagesFailed: 0, detailFailed: 0, truncated: 0 }); t.companies++; t.listed += c.coverage.listed ?? 0; t.read += c.coverage.read ?? 0; t.returned += c.returned; t.pagesFailed += c.coverage.pagesFailed ?? 0; t.detailFailed += c.coverage.detailFailed ?? 0; t.truncated += c.coverage.truncated ? 1 : 0; }
console.log('coverage', cov);
fs.writeFileSync('joined.json', JSON.stringify({ J, point, boot: Object.fromEntries(Object.keys(point).map((k) => { const v = boot.map((x) => x[k]).filter((x) => x !== null).sort((a, b) => a - b); return [k, [v[Math.floor(v.length * 0.025)], v[Math.floor(v.length * 0.975)]]]; })), cov }));
