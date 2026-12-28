import test from 'node:test';
import assert from 'node:assert/strict';
import { RULES, HELP } from '../web/rules.js';
import { subtract } from '../web/subtract.js';
import { checkSheet, diagnose, missedShare, nextProblem, parseSheet, predict, repairSheet, answerFor, groupClass, parseClass } from '../web/engine.js';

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

test('a pasted class is read from spaces, tabs or commas', () => {
  for (const line of ['Ana Lee 25 - 106', 'Ana Lee\t25\t\t106', 'Ana Lee, 25, , 106']) {
    const { students, skipped } = parseClass(line, 3);
    assert.deepEqual([students, skipped], [[{ name: 'Ana Lee', answers: ['25', '', '106'] }], []], line);
  }
  assert.deepEqual(parseClass('Bo 1 2', 3).skipped, ['Bo']);
});
test('a class is grouped by wrong rule, and correct students are left alone', () => {
  const sheet = [[300, 206], [911, 19], [146, 26], [81, 46], [95, 57], [342, 118], [563, 247], [781, 356], [452, 228], [694, 375]];
  const sit = (name, id) => ({ name, answers: sheet.map((p) => subtract(...p, id ? RULES.find((r) => r.id === id).o : {}).answer) });
  const { groups, correct, unsure } = groupClass(sheet, [sit('a', 'stops-borrow-at-zero'), sit('b'), sit('c', 'stops-borrow-at-zero'), sit('d', 'smaller-from-larger'), sit('e', 'diff-0-n-is-n')]);
  assert.deepEqual(groups.map((g) => [g.rules[0].id, g.students.length]), [['stops-borrow-at-zero', 2], ['smaller-from-larger', 1]]);
  assert.deepEqual(correct.map((s) => s.name), ['b']);
  // One wrong answer isn't enough to name a rule, so it asks for another problem.
  assert.equal(unsure[0].name, 'e');
  assert.equal(unsure[0].next.length, 2);
});
