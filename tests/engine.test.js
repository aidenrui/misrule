import test from 'node:test';
import assert from 'node:assert/strict';
import { RULES, HELP } from '../web/rules.js';
import { subtract } from '../web/subtract.js';
import { checkSheet, diagnose, missedShare, nextProblem, parseSheet, predict, repairSheet, answerFor } from '../web/engine.js';

test('every rule gives the wrong answer printed in the paper', () => {
  assert.equal(RULES.length, 44);
  for (const r of RULES) assert.equal(subtract(r.ex[0], r.ex[1], r.o).answer, r.ex[2], r.id);
});
test('with no wrong rule, subtraction is correct', () => {
  for (let a = 0; a < 1100; a += 3) for (let b = 0; b <= a; b += 7) assert.equal(subtract(a, b).answer, String(a - b));
  for (const [a, b] of [[10000, 1], [90000, 89999], [5005, 5005], [1000, 999]]) assert.equal(subtract(a, b).answer, String(a - b));
});
test('no rule ever crashes or writes a minus sign', () => {
  for (const r of RULES) for (let a = 1; a < 1200; a += 11) for (let b = 1; b <= a; b += 13) assert.match(subtract(a, b, r.o).answer, /^\d*$/);
});
test('every rule has teaching help and plain words', () => { for (const r of RULES) assert.ok(HELP[r.family] && r.name && r.says, r.id); });
test('a no-borrowing sheet misses nearly everything, and three swaps fix it', () => {
  const sheet = [[58, 23], [74, 31], [96, 42], [85, 53], [67, 25], [79, 46], [48, 12], [69, 34], [93, 71], [87, 65]];
  assert.ok(missedShare(checkSheet(sheet)) > 0.9);
  const { sheet: fixed, swaps } = repairSheet(sheet, { maxSwaps: 3 });
  assert.equal(swaps.length, 3);
  assert.equal(fixed.length, sheet.length);
  assert.ok(missedShare(checkSheet(fixed)) < 0.05);
});
test('asking one problem at a time finds common rules', () => {
  for (const id of ['smaller-from-larger', 'stops-borrow-at-zero', 'borrow-across-zero', 'diff-0-n-is-n', 'borrow-no-decrement']) {
    const r = RULES.find((x) => x.id === id);
    const seen = [];
    for (let i = 0; i < 8; i++) { const p = nextProblem(diagnose(seen), seen); seen.push([...p, subtract(p[0], p[1], r.o).answer]); }
    const post = diagnose(seen);
    assert.deepEqual(post[0].h.rules.map((x) => x.id), [id]);
    assert.equal(predict(post, [604, 387])[0].answer, subtract(604, 387, r.o).answer);
    assert.equal(answerFor(post[0].h, [604, 387]), subtract(604, 387, r.o).answer);
  }
});
test('random answers are not given a rule', () => {
  const top = diagnose([[503, 126, '911'], [742, 318, '77'], [600, 245, '4'], [351, 127, '803'], [912, 456, '12']])[0];
  assert.equal(top.h.rules, null);
});
test('reads problems however they are typed', () => {
  assert.deepEqual(parseSheet('503 - 126\n1. 742 − 318 = 424\n600–245=, 91 19').problems, [[503, 126], [742, 318], [600, 245], [91, 19]]);
  assert.deepEqual(parseSheet('12 - 40\nhello').skipped, ['12 - 40', 'hello']);
});
