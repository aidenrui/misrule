// Column subtraction, done the right way or by one of the wrong rules in rules.js.
// `o` holds the switches that change the procedure. With no switches it is correct.
// Columns run from the units (0) to the left. Returns the answer as a string, plus a trace.

const digits = (n) => String(n).split('').reverse().map(Number);

export function subtract(top, bottom, o = {}) {
  if (o.add) return { answer: String(top + bottom), steps: [{ col: 0, note: 'Adds instead of subtracting.', wrote: '', top: digits(top) }] };

  const T = digits(top);
  const B = digits(bottom);
  while (B.length < T.length) B.push(null);
  const n = T.length;
  const t = T.slice();          // the top number as the student has rewritten it
  const b = B.slice();
  const paid = new Set();       // columns something was borrowed from
  const out = [];
  const steps = [];
  let borrows = 0;
  let stuck = false;

  function takeFrom(j) {
    if (j >= n) { stuck = true; return 'has nothing left to borrow from'; }
    if (o.noPay) return 'borrows a ten but never takes it from the next column';
    if (o.noPayUntilLast && j < n - 1) return 'borrows a ten but doesn’t take it from the next column';
    if (o.payLeftmost) { t[n - 1] -= 1; paid.add(n - 1); if (t[n - 1] < 0) stuck = true; return 'takes the ten from the leftmost column'; }
    if (o.noPayOverBlank && b[j] === null) return 'doesn’t take the ten, because nothing sits below that column';
    if (o.skipEqual && t[j] === b[j] && j < n - 1) { takeFrom(j + 1); return 'skips the next column because its two digits match'; }
    if (o.payOnlyIfBottomSmaller && b[j] !== null && !(b[j] < t[j])) return 'doesn’t take the ten from the next column';

    if (T[j] === 1 && t[j] === 1 && j < n - 1 && o.one) {
      if (o.one === 'nine') { t[j] = 9; return 'turns the 1 into a 9'; }
      if (o.one === 'ten') { t[j] = 10; return 'turns the 1 into a 10'; }
      t[j] = o.one === 'eleven' ? 11 : 9;
      takeFrom(j + 1);
      return o.one === 'eleven' ? 'turns the 1 into an 11' : 'treats the 1 as if it were a 0';
    }

    if (t[j] === 0) {
      if (o.zero === 'stop') return 'can’t take one from the 0, so takes nothing at all';
      if (o.zero === 'stopMany' && t[j + 1] === 0) return 'meets two zeros and takes nothing at all';
      if (o.zero === 'nine') { t[j] = 9; return 'turns the 0 into a 9 without taking anything from the left'; }
      if (o.zero === 'ten') { t[j] = 10; return 'turns the 0 into a 10 without taking anything from the left'; }
      if (o.zero === 'keepTen') { t[j] = 10; takeFrom(j + 1); return 'turns the 0 into a 10 and leaves it there'; }
      if (o.zero === 'stopOverBlank' && b[j] === null) return 'can’t take one from the 0, so takes nothing at all';
      if (o.zero === 'skip' || (o.zero === 'skipOverZero' && b[j] === 0)) { takeFrom(j + 1); return 'jumps over the 0 and leaves it as a 0'; }
      t[j] = 9;
      takeFrom(j + 1);
      return 'borrows through the 0, which becomes a 9';
    }
    t[j] -= 1;
    paid.add(j);
    return 'takes one from the next column';
  }

  for (let i = 0; i < n && !stuck; i++) {
    let a = t[i];
    const d = b[i];
    let wrote;
    let note;

    if (d === null) {
      if (o.stopAtBlank) { steps.push({ col: i, note: 'Stops, because nothing is left to take away.', wrote: '', top: t.slice() }); break; }
      if (o.dropLeadingOne && i === n - 1 && T[i] === 1) { wrote = ''; note = 'Ignores the 1 at the front.'; }
      else if (o.takeOneOverBlank) { wrote = Math.max(0, a - 1); note = 'Takes 1 away, though nothing sits below.'; }
      else { wrote = a; note = `Brings down the ${a}.`; }
    } else if (o.zeroTake !== undefined && T[i] === 0 && a === 0 && d > 0) {
      wrote = o.zeroTake === 'n' ? d : 0;
      note = `Says 0 − ${d} is ${wrote}.`;
    } else if (o.takeZero && d === 0) {
      wrote = 0; note = `Says ${a} − 0 is 0.`;
    } else if (o.zeroIsTen && T[i] === 0 && a === 0 && d > 0) {
      wrote = 10 - d; note = `Treats the 0 as a 10, without borrowing: 10 − ${d} is ${wrote}.`;
    } else if (o.paidOneTake && paid.has(i) && T[i] === 1 && a === 0 && d > 0 && (o.paidOneTake !== 'same' || d === 1)) {
      wrote = o.paidOneTake === 'n' ? d : 0; note = `Says 0 − ${d} is ${wrote}.`;
    } else if (o.paidEqualIsOne && paid.has(i) && T[i] === d) {
      wrote = 1; note = `Writes 1, because ${a} and ${d} are one apart.`;
    } else if (o.equalIsSame && a === d && d > 0) {
      wrote = a; note = `Says ${a} − ${d} is ${a}.`;
    } else if (a >= d && !(o.equalBorrows && a === d && i < n - 1)) {
      wrote = a - d; note = `${a} − ${d} is ${wrote}.`;
    } else {
      const diff = Math.abs(a - d);
      const flip = `Flips it: ${d} − ${a} is ${diff}.`;
      if (o.flip || (o.flipUntilLast && i + 1 < n - 1) || (o.flipAfterFirst && borrows > 0) || (o.flipIfPaid && paid.has(i))) { wrote = diff; note = flip; }
      else if (o.writeZero) { wrote = 0; note = `Can’t do ${a} − ${d}, so writes 0.`; }
      else if (o.nextZero && t[i + 1] === 0 && o.nextZero !== 'bottom') {
        wrote = o.nextZero === 'flip' ? diff : a;
        note = o.nextZero === 'flip' ? `Can’t borrow from 0, so flips it: ${d} − ${a} is ${diff}.` : `Can’t borrow from 0, so copies the ${a}.`;
      } else {
        const manyZeros = o.allNines && a === 0 && t[i + 1] === 0;
        let how;
        if (o.nextZero === 'bottom' && t[i + 1] === 0 && b[i + 1] > 0) { b[i + 1] -= 1; how = 'takes one from the bottom number instead of the 0'; }
        else how = takeFrom(i + 1);
        borrows++;
        a = manyZeros ? 9 : (o.oneBecomesTen && a === 1 ? 10 : a + 10);
        if (stuck) { steps.push({ col: i, note: 'Gets stuck and leaves it blank.', wrote: '', top: t.slice() }); break; }
        wrote = a - d;
        const s = how[0].toUpperCase() + how.slice(1);
        note = `${s}. ${a} − ${d} is ${wrote}.`;
      }
    }
    if (wrote < 0) { stuck = true; break; }
    out.push(String(wrote));
    steps.push({ col: i, note, wrote: String(wrote), top: t.slice() });
  }

  const answer = stuck ? '' : out.reverse().join('').replace(/^0+(?=\d)/, '') || '0';
  return { answer, steps };
}
