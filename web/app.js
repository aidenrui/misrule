import { RULES, HELP } from './rules.js';
import { subtract } from './subtract.js';
import { answerFor, checkSheet, diagnose, missedShare, nextProblem, parseSheet, practiceFor, predict, repairSheet, POOL } from './engine.js';
import { RESULTS } from './results.js';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const byId = (id) => RULES.find((r) => r.id === id);
const COLS = ['Ones', 'Tens', 'Hundreds', 'Thousands', 'Ten thousands'];
const plural = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;

// A subtraction written in squares, one digit each
function sum([top, bottom], answer) {
  const a = String(answer ?? '');
  const w = Math.max(String(top).length, String(bottom).length + 1, a.length);
  const row = (s, cls = '') => String(s).padStart(w).split('').map((c) => `<span class="${cls}">${c === ' ' ? '' : esc(c)}</span>`).join('');
  return `<div class="sum" role="img" aria-label="${top} minus ${bottom}${a ? `, answered ${esc(a)}` : ''}" style="grid-template-columns:repeat(${w},auto)">${row(top)}${row('−' + String(bottom).padStart(w - 1))}${row(a || ' ', 'a')}</div>`;
}
const steps = (list) => `<ol class="steps">${list.map((s) => `<li><b>${COLS[s.col] || ''}</b><span>${esc(s.note)}</span></li>`).join('')}</ol>`;

// ---- Maya
const MAYA = [[52, 27], [63, 38], [81, 46], [74, 29], [95, 57], [342, 118], [563, 247], [781, 356], [452, 228], [694, 375]];
const mayaRule = byId('stops-borrow-at-zero');
const TRAP = [503, 126];
const paper = $('maya');
paper.innerHTML = `<span class="name">Maya</span><span class="mark">10/10</span><div class="grid">${MAYA.map((p) => sum(p, subtract(...p, mayaRule.o).answer)).join('')}</div>`;

function reveal(said) {
  const r = subtract(...TRAP, mayaRule.o);
  $('ask').textContent = said === 'no' ? 'Right. She has a rule that breaks at zero.' : 'Not quite. She has a rule that breaks at zero.';
  $('verdict').textContent = `Give her ${TRAP[0]} − ${TRAP[1]} and she writes ${r.answer}. The answer is ${TRAP[0] - TRAP[1]}.`;
  $('maya-steps').innerHTML = steps(r.steps);
  const n = checkSheet(MAYA).filter((c) => !c.seen).length;
  $('maya-more').textContent = `Her worksheet never asked her to borrow from a 0. ${n} of the 44 wrong rules on record get full marks on it.`;
  $('choice').hidden = true;
  $('reveal').hidden = false;
  paper.classList.add('after');
  paper.insertAdjacentHTML('beforeend', `<div class="new">${sum(TRAP, r.answer)}<p>should be ${TRAP[0] - TRAP[1]}</p></div>`);
  $('ask').tabIndex = -1;
  $('ask').focus({ preventScroll: true });
}
$('yes').onclick = () => reveal('yes');
$('no').onclick = () => reveal('no');

// ---- Check a worksheet
const text = (sheet) => sheet.map(([a, b]) => `${a} - ${b}`).join('\n');
const SAMPLES = {
  'Maya’s worksheet': MAYA,
  'Two digits': [[58, 23], [74, 36], [96, 42], [85, 57], [67, 29], [79, 46], [48, 19], [61, 34], [93, 71], [82, 65]],
  'Three digits': [[745, 312], [628, 419], [853, 267], [964, 538], [571, 284], [436, 152], [789, 456], [342, 175], [917, 643], [655, 298]],
};
let before = null; // the sheet before "Fix it"

function readSheet() {
  const got = parseSheet($('sheet').value);
  const extra = got.problems.length > 60;
  if (extra) got.problems = got.problems.slice(0, 60);
  $('sheet-msg').textContent = got.skipped.length ? `Couldn’t read: ${got.skipped.slice(0, 3).join(', ')}. Use the form 503 - 126, bigger number first.` : extra ? 'Only the first 60 problems are checked.' : '';
  return got.problems;
}

function ruleRow(c) {
  const [a, b, w] = c.rule.ex;
  return `<div class="rule"><p><b>${esc(c.rule.name)}</b></p><p>“${esc(c.rule.says)}”</p><p class="ex">${a} − ${b} = <s>${w}</s></p></div>`;
}

function showSheet() {
  const sheet = readSheet();
  $('fix').disabled = $('copy').disabled = !sheet.length;
  if (!sheet.length) {
    $('count').textContent = 'Add a problem to start.';
    for (const id of ['dots', 'dots-note', 'missed', 'missed-title']) $(id).textContent = '';
    return;
  }
  const checks = checkSheet(sheet);
  const missed = checks.filter((c) => !c.seen);
  $('count').textContent = missed.length ? `${missed.length} of 44 wrong rules get full marks` : 'Every one of the 44 wrong rules gets caught';
  $('dots').innerHTML = checks.map((c) => `<i class="${c.seen ? '' : 'miss'}">${c.seen ? '✓' : ''}</i>`).join('');
  $('dots-note').textContent = missed.length ? `Each red dot is a wrong rule this worksheet can’t see. Counting how many students had each one, that’s ${Math.max(1, Math.round(100 * missedShare(checks)))}% of the cases on record.` : 'A student using any of them would get at least one problem wrong.';
  $('missed-title').textContent = missed.length ? 'What it misses, commonest first' : '';
  const rest = missed.slice(5);
  $('missed').innerHTML = missed.slice(0, 5).map(ruleRow).join('') + (rest.length ? `<details><summary>Show ${plural(rest.length, 'more rule')}</summary>${rest.map(ruleRow).join('')}</details>` : '');
  $('missed').hidden = !missed.length;
  $('undo').hidden = !before;
  $('fix').disabled = !missed.length;
}

function setSheet(sheet) { $('sheet').value = text(sheet); showSheet(); }
$('sheet').oninput = () => { before = null; $('fix-note').textContent = ''; pressed('samples', ''); showSheet(); };
$('fix').onclick = () => {
  const sheet = readSheet();
  const { sheet: fixed, swaps } = repairSheet(sheet, { maxSwaps: 3 });
  if (!swaps.length) { $('fix-note').textContent = 'No swap from our list helps. Add another problem and try again.'; return; }
  before = $('sheet').value;
  setSheet(fixed);
  $('fix-note').textContent = `Swapped ${plural(swaps.length, 'problem')}: ${swaps.map((s) => `${s.from.join(' − ')} became ${s.to.join(' − ')}`).join(', ')}.`;
};
$('undo').onclick = () => { $('sheet').value = before; before = null; $('fix-note').textContent = ''; showSheet(); };
$('copy').onclick = async () => {
  try { await navigator.clipboard.writeText(text(readSheet())); $('fix-note').textContent = 'Copied.'; }
  catch { $('sheet').select(); $('fix-note').textContent = 'Couldn’t copy. The problems are selected, so press Ctrl or Cmd and C.'; }
};
function pressed(box, name) { for (const b of $(box).children) b.setAttribute('aria-pressed', b.textContent === name); }
function choices(box, names, pick) {
  $(box).innerHTML = names.map((n) => `<button type="button" class="plain small" aria-pressed="false">${esc(n)}</button>`).join('');
  for (const b of $(box).children) b.onclick = () => { pressed(box, b.textContent); pick(b.textContent); };
}
choices('samples', Object.keys(SAMPLES), (n) => { before = null; $('fix-note').textContent = ''; setSheet(SAMPLES[n]); });

// ---- Find a student's rule
const GOOD = repairSheet(MAYA, { maxSwaps: 5 }).sheet.slice(0, 6).concat([[623, 95], [840, 276]]);
const KIDS = {
  'Student A': byId('diff-0-n-is-n').o,
  'Student B': byId('smaller-from-larger').o,
  'Student C': { ...byId('borrow-across-zero').o, ...byId('ignore-leftmost-one-over-blank').o },
};

function showStudent() {
  const got = parseSheet($('answers').value);
  const data = got.problems.map((p, i) => [...p, got.answers[i].replace(/^0+(?=\d)/, '')]).filter((d) => d[2] !== '').slice(0, 40);
  $('ans-msg').textContent = got.skipped.length ? `Couldn’t read: ${got.skipped.slice(0, 3).join(', ')}. Use the form 503 - 126 = 387.` : '';
  const box = $('found');
  if (!data.length) { box.innerHTML = '<h3>Waiting for answers</h3><p>Write each one like 503 - 126 = 387.</p>'; return; }
  const post = diagnose(data);
  const top = post[0];
  const ask = nextProblem(post, data);
  const wrong = data.filter((d) => d[2] !== String(d[0] - d[1])).length;
  const askLine = `<p>Give them this one next: <b>${ask[0]} − ${ask[1]}</b>. Their answer will tell you the most.</p>`;

  if (!wrong) { box.innerHTML = `<h3>All correct so far</h3><p>That doesn’t rule out a wrong rule these problems never test.</p>${askLine}`; return; }
  if (top.h.rules === null || !top.h.rules.length) {
    box.innerHTML = `<h3>${top.h.rules ? 'Looks like a slip' : 'No rule we know fits'}</h3><p>${top.h.rules ? 'Most answers are right, and no wrong rule explains the rest.' : 'The mistakes may be careless, or follow a rule that isn’t on our list. Ask the student to talk through one.'}</p>${askLine}`;
    return;
  }
  const sure = top.p >= 0.9 ? 'Strong match' : top.p >= 0.5 ? 'Likely, not certain' : 'Best guess so far';
  const fits = data.filter((d) => answerFor(top.h, d) === d[2]).length;
  const r = top.h.rules[0];
  const seen = new Set(data.map((d) => `${d[0]}-${d[1]}`));
  const fresh = POOL.find((p) => p[0] < 1000 && !seen.has(`${p[0]}-${p[1]}`) && answerFor(top.h, p) !== String(p[0] - p[1]) && predict(post, p)[0].answer === answerFor(top.h, p));
  const play = fresh && subtract(...fresh, top.h.o);
  const h = HELP[r.family];
  box.innerHTML = `<p class="msg">${sure}. It explains ${fits} of ${plural(data.length, 'answer')}.</p>
    ${top.h.rules.map((x) => `<h3>${esc(x.name)}</h3><p class="q">“${esc(x.says)}”</p>`).join('')}
    ${fresh ? `<div class="next">${sum(fresh, play.answer)}<div><p><b>On ${fresh[0]} − ${fresh[1]}, they’d write ${play.answer || 'nothing'}</b></p>${steps(play.steps)}</div></div>` : ''}
    ${top.p < 0.9 ? askLine : ''}
    <dl><dt>What’s going on</dt><dd>${esc(h.title)}.</dd><dt>Ask them</dt><dd>“${esc(h.ask)}”</dd><dt>Then try</dt><dd>${esc(h.do)}</dd><dt>Practice that shows the problem</dt><dd>${practiceFor(r).map((p) => p.join(' − ')).join(', ')}</dd></dl>`;
}
$('answers').oninput = () => { pressed('kids', ''); showStudent(); };
choices('kids', Object.keys(KIDS), (n) => { $('answers').value = GOOD.map((p) => [...p, subtract(...p, KIDS[n]).answer]).filter((d) => d[2]).map((d) => `${d[0]} - ${d[1]} = ${d[2]}`).join('\n'); showStudent(); });
for (const f of ['sheet-form', 'ans-form']) $(f).onsubmit = (e) => e.preventDefault();

// ---- Results, all read from the results files
const R = RESULTS.main;
$('bars').innerHTML = `<div class="key"><span>As written</span><span>After three swaps</span></div>` + Object.entries(R.full_marks).map(([k, v]) => `<div class="bar"><span>${esc(k)}</span><div>${[v.original, v.swap3].map((x) => `<div><i style="width:${x * 0.85}%"></i>${Math.round(x)}%</div>`).join('')}</div></div>`).join('');
$('facts').innerHTML = [
  [`${Math.round(R.naming.swapped.named_a_right_rule)}%`, `of ${R.naming.swapped.students.toLocaleString('en-US')} simulated students had a wrong rule named correctly from a fixed worksheet. An ordinary one managed ${Math.round(R.naming.original.named_a_right_rule)}%.`],
  [`${Math.round(R.naming.swapped.predicted_next_wrong_answer)}%`, `of their next wrong answers were predicted exactly. Always guessing the commonest rule gets ${Math.round(R.naming.swapped.always_guess_commonest_predicted)}%.`],
  [`${Math.round(RESULTS.heldout.unseen_rules_missed_after)}%`, `is what slips through for rules hidden from the fixer, down from ${Math.round(RESULTS.heldout.unseen_rules_missed_before)}%. So it isn’t only catching what it was built to catch.`],
].map(([n, t]) => `<div><b>${n}</b><p>${t}</p></div>`).join('');
$('alarm').textContent = `When a student uses a rule it doesn’t know, it confidently names the wrong one ${Math.round(R.unknown.false_alarm)}% of the time.`;

setSheet(MAYA);
pressed('samples', 'Maya’s worksheet');
$('kids').children[0].click();
