// Compact label entry: ranges of one label, plus individually noted jobs.
const fs = require('fs');
const [from, to, lists, notes] = require('./' + process.argv[2]);
const out = {};
const expand = (s) => s.split(',').flatMap((p) => { const [a, b] = p.split('-').map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a]; });
for (const [label, s] of Object.entries(lists)) for (const n of expand(s)) out[n] = label;
for (const [n, v] of Object.entries(notes)) out[n] = v;
const gaps = [], lines = [];
for (let n = from; n <= to; n++) out[n] ? lines.push(n + ' ' + out[n]) : gaps.push(n);
if (gaps.length) throw new Error('unlabelled ' + gaps);
fs.appendFileSync('labels.txt', lines.join('\n') + '\n');
console.log('added', lines.length);
