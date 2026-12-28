// Added after the main run. The fixer picks problems using a random half of the rules,
// then we measure the other half, which it never saw. 400 "any three digits" sheets.
import { writeFileSync } from 'node:fs';
import { RULES } from '../web/rules.js';
import { checkSheet, missedShare, repairSheet } from '../web/engine.js';
let s = 99;
const rnd = () => ((s = (s * 48271) % 2147483647) / 2147483647);
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
let before = 0, after = 0;
const N = 400;
for (let i = 0; i < N; i++) {
  const sheet = [];
  while (sheet.length < 10) { const a = int(100, 999), b = int(100, 999); if (b < a) sheet.push([a, b]); }
  const known = RULES.map(() => rnd() < 0.5);
  const hidden = RULES.filter((_, k) => !known[k]);
  const fixed = repairSheet(sheet, { maxSwaps: 3, counts: RULES.map((r, k) => (known[k] ? r.n[0] + r.n[1] : 0)) }).sheet;
  before += missedShare(checkSheet(sheet, 1, hidden));
  after += missedShare(checkSheet(fixed, 1, hidden));
}
const out = { sheets: N, unseen_rules_missed_before: +((100 * before) / N).toFixed(1), unseen_rules_missed_after: +((100 * after) / N).toFixed(1) };
console.log(out);
writeFileSync(new URL('./heldout.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
