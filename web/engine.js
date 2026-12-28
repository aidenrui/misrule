import { subtract } from './subtract.js';
import { RULES } from './rules.js';

const share = (r) => r.n[0] + r.n[1];
export const TOTAL = RULES.reduce((s, r) => s + share(r), 0);

// One hypothesis per rule, plus pairs of rules, because most rules turned up in combination.
// Weights come from the counts in the paper. A pair's weight is our estimate, since the
// paper doesn't say which rules went together.
export function makeHypotheses(rules = RULES) {
  const list = rules.map((r) => ({ rules: [r], o: r.o, w: r.n[0] + 0.5 + r.n[1] * 0.3 }));
  const mixers = rules.filter((r) => r.n[1] >= 2 && !r.o.add);
  const mass = mixers.reduce((s, r) => s + r.n[1], 0) || 1;
  for (let i = 0; i < mixers.length; i++) {
    for (let j = i + 1; j < mixers.length; j++) {
      const [a, b] = [mixers[i], mixers[j]];
      if (Object.keys(a.o).some((k) => k in b.o)) continue;
      list.push({ rules: [a, b], o: { ...a.o, ...b.o }, w: (0.7 * 2 * a.n[1] * b.n[1]) / mass });
    }
  }
  const sum = list.reduce((s, h) => s + h.w, 0);
  for (const h of list) h.prior = (h.w / sum) * 0.5;
  return [{ rules: [], o: {}, prior: 0.35 }, ...list, { rules: null, prior: 0.15 }];
}

const HYPS = makeHypotheses();
const memo = new Map();
export function answerFor(h, [top, bottom]) {
  let m = memo.get(h);
  if (!m) memo.set(h, (m = new Map()));
  const k = top * 100000 + bottom;
  if (!m.has(k)) m.set(k, subtract(top, bottom, h.o).answer);
  return m.get(k);
}

export const UNKNOWN = { near: 8, far: 60 };
const oneDigitOff = (x, y) => x.length === y.length && [...x].filter((c, i) => c !== y[i]).length === 1;

function likelihood(h, p, given) {
  if (h.rules === null) { // no rule we know: often right, otherwise anything
    const right = String(p[0] - p[1]);
    return given === right ? 0.4 : oneDigitOff(given, right) ? 0.6 / UNKNOWN.near : 0.6 / UNKNOWN.far;
  }
  const want = answerFor(h, p);
  if (given === want) return 0.92;
  return oneDigitOff(given, want) ? 0.08 / 30 : 0.08 / 500; // a slip
}

// answers: [[top, bottom, 'given'], ...]. Returns hypotheses with p, most likely first.
export function diagnose(answers, hyps = HYPS) {
  const post = hyps.map((h) => ({ h, p: answers.reduce((s, a) => s * likelihood(h, a, String(a[2])), h.prior) }));
  const sum = post.reduce((s, x) => s + x.p, 0);
  for (const x of post) x.p /= sum;
  return post.sort((a, b) => b.p - a.p);
}

// What will this student write next?
export function predict(post, p) {
  const by = new Map();
  for (const { h, p: w } of post) {
    if (w < 1e-6 || h.rules === null) continue;
    const a = answerFor(h, p);
    by.set(a, (by.get(a) || 0) + w);
  }
  return [...by].map(([answer, w]) => ({ answer, w })).sort((a, b) => b.w - a.w);
}

// A worksheet against every single rule. "Seen" means at least `need` answers come out wrong.
export function checkSheet(problems, need = 1, rules = RULES) {
  return rules.map((r) => {
    const rows = problems.map((p) => {
      const given = subtract(p[0], p[1], r.o).answer;
      return { p, given, ok: given === String(p[0] - p[1]) };
    });
    const wrong = rows.filter((x) => !x.ok).length;
    return { rule: r, rows, wrong, score: problems.length - wrong, seen: wrong >= need };
  }).sort((a, b) => share(b.rule) - share(a.rule));
}

export const missedShare = (checks) => checks.filter((c) => !c.seen).reduce((s, c) => s + share(c.rule), 0) / checks.reduce((s, c) => s + share(c.rule), 0);

// Three-digit problems, plus a few four-digit ones with two zeros in a row.
export const POOL = (() => {
  const pool = [];
  let seed = 7;
  const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  while (pool.length < 520) {
    const top = 100 + Math.floor(rnd() * 900);
    const bottom = rnd() < 0.3 ? 11 + Math.floor(rnd() * 88) : 100 + Math.floor(rnd() * 900);
    if (bottom < top) pool.push([top, bottom]);
  }
  const zeros = [];
  for (let h = 2; h <= 9; h++) for (const b of [47, 158, 206, 389, 60, 8]) zeros.push([h * 100 + (b % 9) + 1, b], [h * 100, b], [h * 1000 + (b % 7), b + 100]);
  return pool.concat(zeros.filter(([a, b]) => b < a));
})();

const wrongFor = (r, p) => subtract(p[0], p[1], r.o).answer !== String(p[0] - p[1]);
const has = (list, p) => list.some((q) => q[0] === p[0] && q[1] === p[1]);

const tables = new Map();
function hitTable(pool) {
  if (!tables.has(pool)) tables.set(pool, pool.map((p) => ({ p, hits: RULES.map((r) => (wrongFor(r, p) ? 1 : 0)) })));
  return tables.get(pool);
}

// Swap in the fewest problems that let the sheet catch more. Keeps its length.
export function repairSheet(problems, { need = 1, maxSwaps = problems.length, pool = POOL, counts = RULES.map(share) } = {}) {
  let sheet = problems.map((p) => p.slice());
  const swaps = [];
  const table = hitTable(pool);
  const W = counts.map((c) => (c === 0 ? 0 : c + 0.5)); // a count of 0 hides that rule from the fixer
  let rows = sheet.map((p) => RULES.map((r) => (wrongFor(r, p) ? 1 : 0)));
  const value = (hits) => hits.reduce((s, c, i) => s + W[i] * Math.min(c, need) + 0.0005 * Math.min(c, 4), 0);
  const total = () => RULES.map((_, i) => rows.reduce((s, r) => s + r[i], 0));
  while (swaps.length < maxSwaps) {
    const now = total();
    let best = { gain: 0.4 };
    for (let k = 0; k < sheet.length; k++) {
      if (swaps.some((s) => s.at === k)) continue;
      const left = now.map((c, i) => c - rows[k][i]);
      for (const cand of table) {
        const gain = value(left.map((c, i) => c + cand.hits[i])) - value(now);
        if (gain > best.gain && !has(sheet, cand.p)) best = { gain, at: k, cand };
      }
    }
    if (best.at === undefined) break;
    swaps.push({ at: best.at, from: sheet[best.at], to: best.cand.p });
    sheet[best.at] = best.cand.p;
    rows[best.at] = best.cand.hits;
  }
  return { sheet, swaps };
}

// Adaptive choice: the problem whose answer we can guess least well right now.
export function nextProblem(post, asked = [], pool = POOL) {
  const live = post.filter((x) => x.p > 0.002 && x.h.rules !== null).slice(0, 60);
  let best = null;
  for (const p of pool) {
    if (has(asked, p)) continue;
    const by = new Map();
    for (const { h, p: w } of live) { const a = answerFor(h, p); by.set(a, (by.get(a) || 0) + w); }
    const sum = [...by.values()].reduce((s, w) => s + w, 0);
    let e = 0;
    for (const w of by.values()) e -= (w / sum) * Math.log(w / sum);
    if (!best || e > best.e + 1e-9) best = { p, e };
  }
  return best.p;
}

// Problems this rule gets wrong, easiest first.
export function practiceFor(rule, count = 3) {
  const size = ([a, b]) => a + b / 10;
  return POOL.filter((p) => wrongFor(rule, p)).sort((a, b) => size(a) - size(b)).filter((_, i, l) => i % Math.max(1, Math.floor(l.length / (count + 1))) === 0).slice(0, count);
}

// "503 - 126", "503−126=", "503 126", one per line or split by commas. Returns problems and what couldn't be read.
export function parseSheet(text) {
  const problems = [];
  const skipped = [];
  const answers = [];
  for (const raw of text.split(/[\n,;]+/)) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.match(/^(?:\d{1,2}[.)]\s+)?(\d{1,5})\s*(?:[-−–—]|\s)\s*(\d{1,5})\s*(?:=\s*(\d{0,6}))?$/);
    if (!m || +m[1] < +m[2]) { skipped.push(line); continue; }
    problems.push([+m[1], +m[2]]);
    answers.push(m[3] || '');
  }
  return { problems, answers, skipped };
}

// A class, one student per line: a name, then the answers in worksheet order.
// Works with cells pasted from a spreadsheet. A dash or an empty cell is a blank answer.
export function parseClass(text, count) {
  const students = [];
  const skipped = [];
  for (const raw of text.split('\n')) {
    if (!raw.trim()) continue;
    const m = raw.trim().match(/^([^\d\t,]*[^\d\t,\s-])[\s,]*?(?:[\t,]|\s|$)(.*)$/);
    const cells = m && (/[\t,]/.test(m[2]) ? m[2].split(/[\t,]/) : m[2].trim().split(/\s+/)).map((c) => c.trim());
    if (!cells || cells.length !== count || cells.some((c) => !/^(\d{1,6}|-|)$/.test(c))) { skipped.push(raw.trim().split(/[\t,\s]/)[0]); continue; }
    students.push({ name: m[1].trim(), answers: cells.map((c) => c.replace('-', '').replace(/^0+(?=\d)/, '')) });
  }
  return { students, skipped };
}

// Sorts a class into groups that need the same lesson, biggest first.
export function groupClass(sheet, students) {
  const rules = new Map();
  const correct = [];
  const unsure = [];
  for (const s of students) {
    const data = sheet.map((p, i) => [...p, s.answers[i]]).filter((d) => d[2] !== '');
    const wrong = data.filter((d) => d[2] !== String(d[0] - d[1])).length;
    if (data.length && !wrong) { correct.push(s); continue; }
    const post = data.length ? diagnose(data) : [];
    const top = post[0];
    if (!top || top.p < 0.5 || !top.h.rules || !top.h.rules.length) {
      unsure.push({ ...s, next: post.length ? nextProblem(post, sheet) : null });
      continue;
    }
    const id = top.h.rules.map((r) => r.id).join('+');
    if (!rules.has(id)) rules.set(id, { rules: top.h.rules, h: top.h, students: [] });
    rules.get(id).students.push(s);
  }
  return { groups: [...rules.values()].sort((a, b) => b.students.length - a.students.length), correct, unsure };
}
