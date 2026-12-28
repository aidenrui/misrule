// Added after the main run. 400 simulated classes of 25 take a random "any three digits" sheet,
// then the same sheet after three swaps. 40% of students have a wrong rule (our assumption),
// the rest subtract correctly, and everyone slips in 3% of columns.
import { writeFileSync } from 'node:fs';
import { answerFor, groupClass, makeHypotheses, repairSheet } from '../web/engine.js';
let s = 2026;
const rnd = () => ((s = (s * 48271) % 2147483647) / 2147483647);
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const hyps = makeHypotheses().filter((h) => h.rules && h.rules.length);
const mass = hyps.reduce((t, h) => t + h.prior, 0);
const draw = () => { let u = rnd() * mass; for (const h of hyps) if ((u -= h.prior) < 0) return h; return hyps[0]; };
const slip = (a) => [...a].map((c) => (rnd() < 0.03 ? String((+c + [1, 2, 8, 9][int(0, 3)]) % 10) : c)).join('').replace(/^0+(?=\d)/, '');
const N = 400;
const none = { rules: [], o: {} };
const zero = () => ({ withRule: 0, grouped: 0, fullMarks: 0, without: 0, wronglyGrouped: 0 });
const t = { ordinary: zero(), fixed: zero() };
for (let i = 0; i < N; i++) {
  const ordinary = [];
  while (ordinary.length < 10) { const a = int(100, 999), b = int(100, 999); if (b < a) ordinary.push([a, b]); }
  const kids = Array.from({ length: 25 }, () => (rnd() < 0.4 ? draw() : none));
  for (const [k, sheet] of [['ordinary', ordinary], ['fixed', repairSheet(ordinary, { maxSwaps: 3 }).sheet]]) {
    const out = groupClass(sheet, kids.map((h) => ({ h, answers: sheet.map((p) => slip(answerFor(h, p))) })));
    const got = new Map(out.groups.flatMap((g) => g.students.map((x) => [x, g.rules])));
    for (const x of [...got.keys(), ...out.correct, ...out.unsure]) {
      const named = got.get(x);
      if (x.h.rules.length) { t[k].withRule++; if (named?.some((r) => x.h.rules.includes(r))) t[k].grouped++; if (out.correct.includes(x)) t[k].fullMarks++; }
      else { t[k].without++; if (named) t[k].wronglyGrouped++; }
    }
  }
}
const pct = (a, b) => +((100 * a) / b).toFixed(1);
const out = { classes: N, ...Object.fromEntries(Object.entries(t).map(([k, v]) => [k, { students_with_a_rule: v.withRule, grouped_by_a_right_rule: pct(v.grouped, v.withRule), got_full_marks: pct(v.fullMarks, v.withRule), correct_students_wrongly_grouped: pct(v.wronglyGrouped, v.without) }])) };
console.log(out);
writeFileSync(new URL('./class.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
