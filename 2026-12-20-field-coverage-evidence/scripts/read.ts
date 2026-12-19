import { createReadStream } from 'node:fs';
// Splits on "\n" only: node's readline also splits on U+2028, which job text contains.
async function* lines(file: string) {
  let rest = '';
  for await (const chunk of createReadStream(file, { encoding: 'utf8', highWaterMark: 1 << 22 })) {
    const parts = (rest + chunk).split('\n');
    rest = parts.pop()!;
    for (const line of parts) if (line) yield JSON.parse(line);
  }
  if (rest.trim()) yield JSON.parse(rest);
}
// run9 holds the separate retry of companies that timed out in run8.
export async function* companies(file = 'scratch/audit/data/run8.jsonl') {
  const retried = new Map<number, any>();
  if (file.endsWith('run8.jsonl')) for await (const c of lines('scratch/audit/data/run9.jsonl')) if (c.ok) retried.set(c.id, c);
  for await (const c of lines(file)) yield retried.get(c.id) ?? c;
}
