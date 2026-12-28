import { writeFileSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { RULES } from '../web/rules.js';
import { subtract } from '../web/subtract.js';
import { checkSheet, diagnose, makeHypotheses, missedShare, nextProblem, predict, repairSheet, answerFor, POOL } from '../web/engine.js';

// node eval/run.js [seed] [quick]   runs four workers and writes results.json (full runs only)
const SEED = Number(process.argv[2] || 20261228);
const quick = process.argv[3] === 'quick';
const job = process.env.JOB; // which part this worker does
let seed = SEED * 1000 + Number(job || 0);
const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const W = 4;
const scale = quick ? 0.1 : 1;
const borrows = (a, b) => { let c = 0, n = 0; while (b || c) { const d = (a % 10) - (b % 10) - c; c = d < 0 ? 1 : 0; n += c; a = Math.floor(a / 10); b = Math.floor(b / 10); } return n; };
const make = (ok, lo, hi) => () => { const s = []; while (s.length < 10) { const a = int(lo, hi), b = int(lo, hi); if (b < a && ok(a, b)) s.push([a, b]); } return s; };
const KINDS = {
  'Two digits, no borrowing': make((a, b) => borrows(a, b) === 0, 11, 99),
  'Two digits, with borrowing': make((a, b) => borrows(a, b) === 1, 11, 99),
  'Three digits, borrowing in the ones': make((a, b) => borrows(a, b) === 1 && a % 10 < b % 10, 100, 999),
  'Any three digits': make(() => true, 100, 999),
  'Three digits, 0 on top': make((a) => String(a).slice(1).includes('0'), 100, 999),
};
const any3 = KINDS['Any three digits'];
const slip = (ans) => [...ans].map((c) => (rnd() < 0.03 ? String((+c + [1, 2, 8, 9][int(0, 3)]) % 10) : c)).join('').replace(/^0+(?=\d)/, '');
const right = (p) => String(p[0] - p[1]);

// Each part returns plain sums, so workers can be added together.
function fullMarks() {
  const sums = {};
  for (const [kind, gen] of Object.entries(KINDS)) {
    const s = (sums[kind] = { sheets: 0, original: 0, random3: 0, swap1: 0, swap2: 0, swap3: 0 });
    for (let i = 0; i < (500 * scale) / W; i++) {
      const sheet = gen();
      const { swaps } = repairSheet(sheet, { maxSwaps: 3 });
      s.sheets++;
      s.original += missedShare(checkSheet(sheet));
      s.random3 += missedShare(checkSheet(sheet.slice(0, 7).concat(any3().slice(0, 3))));
      const now = sheet.slice();
      for (const k of [1, 2, 3]) { if (swaps[k - 1]) now[swaps[k - 1].at] = swaps[k - 1].to; s[`swap${k}`] += missedShare(checkSheet(now)); }
    }
  }
  return sums;
}

function naming() {
  const hyps = makeHypotheses().filter((h) => h.rules && h.rules.length);
  const mass = hyps.reduce((s, h) => s + h.prior, 0);
  const draw = () => { let u = rnd() * mass; for (const h of hyps) if ((u -= h.prior) < 0) return h; return hyps[0]; };
  const sit = (h, sheet) => sheet.map((p) => [...p, slip(answerFor(h, p))]);
  const conditions = {
    original: (h) => sit(h, any3()),
    swapped: (h) => sit(h, repairSheet(any3(), { maxSwaps: 3 }).sheet),
    adaptive: (h) => { const a = []; for (let i = 0; i < 10; i++) { const p = nextProblem(diagnose(a), a); a.push([...p, slip(answerFor(h, p))]); } return a; },
  };
  const sums = {};
  for (let i = 0; i < (2000 * scale) / W; i++) {
    const h = draw();
    const fresh = [];
    for (let t = 0; fresh.length < 5 && t < 500; t++) for (const p of any3()) if (fresh.length < 5 && answerFor(h, p) !== right(p)) fresh.push(p);
    for (const [name, take] of Object.entries(conditions)) {
      const s = (sums[name] ||= { students: 0, named: 0, all: 0, tested: 0, hit: 0, baseNamed: 0, baseHit: 0 });
      const post = diagnose(take(h));
      const top = post[0].h.rules || [];
      const shared = top.filter((r) => h.rules.includes(r)).length;
      s.students++;
      s.named += shared > 0;
      s.all += shared === h.rules.length && top.length === shared;
      s.baseNamed += h.rules.includes(RULES[0]);
      for (const p of fresh) { const want = answerFor(h, p); s.tested++; s.hit += predict(post, p)[0]?.answer === want; s.baseHit += subtract(p[0], p[1], RULES[0].o).answer === want; }
    }
  }
  return sums;
}

function unknown() {
  const s = { runs: 0, alarms: 0, harmless: 0 };
  RULES.forEach((r, n) => {
    if (n % W !== Number(job)) return;
    const known = makeHypotheses(RULES.filter((x) => x !== r));
    for (let i = 0; i < Math.max(2, 20 * scale); i++) {
      const a = [];
      for (let k = 0; k < 10; k++) { const p = nextProblem(diagnose(a, known), a); a.push([...p, slip(subtract(p[0], p[1], r.o).answer)]); }
      const top = diagnose(a, known)[0];
      s.runs++;
      if (!top.h.rules?.length || top.p < 0.9) continue;
      s.alarms++;
      const fresh = POOL.filter((p) => subtract(p[0], p[1], r.o).answer !== right(p));
      if (fresh.filter((p) => answerFor(top.h, p) === subtract(p[0], p[1], r.o).answer).length >= 0.8 * fresh.length) s.harmless++;
    }
  });
  return s;
}

const add = (a, b) => { for (const k in b) if (typeof b[k] === 'object') add((a[k] ||= {}), b[k]); else a[k] = (a[k] || 0) + b[k]; return a; };
const pct = (x, n) => +((100 * x) / n).toFixed(1);

if (job !== undefined) {
  const only = process.env.ONLY;
  console.log(JSON.stringify({ A: only && only !== 'A' ? {} : fullMarks(), B: only && only !== 'B' ? {} : naming(), C: only && only !== 'C' ? {} : unknown() }));
} else {
  const parts = await Promise.all(Array.from({ length: W }, (_, i) => new Promise((ok, no) => execFile(process.execPath, process.argv.slice(1), { env: { ...process.env, JOB: String(i) }, maxBuffer: 1e8 }, (e, so) => (e ? no(e) : ok(JSON.parse(so)))))));
  const t = parts.reduce(add, {});
  const out = { seed: SEED, full_marks: {}, naming: {} };
  for (const [k, s] of Object.entries(t.A || {})) out.full_marks[k] = { sheets: s.sheets, ...Object.fromEntries(['original', 'random3', 'swap1', 'swap2', 'swap3'].map((m) => [m, pct(s[m], s.sheets)])) };
  for (const [k, s] of Object.entries(t.B || {})) out.naming[k] = { students: s.students, named_a_right_rule: pct(s.named, s.students), named_every_rule: pct(s.all, s.students), predicted_next_wrong_answer: pct(s.hit, s.tested), always_guess_commonest_named: pct(s.baseNamed, s.students), always_guess_commonest_predicted: pct(s.baseHit, s.tested) };
  if (t.C?.runs) out.unknown = { runs: t.C.runs, false_alarm: pct(t.C.alarms, t.C.runs), false_alarm_that_still_predicts_80pct: pct(t.C.harmless, t.C.runs) };
  console.log(JSON.stringify(out, null, 2));
  if (!quick) writeFileSync(new URL('./results.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
}
